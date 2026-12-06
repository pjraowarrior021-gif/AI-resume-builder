use std::future::Future;
use std::pin::Pin;
use std::time::Duration;
use serde::de::DeserializeOwned;
use serde_json::json;
use thiserror::Error;
use crate::config::Settings;

#[derive(Debug, Error)]
pub enum LlmError {
    #[error("{0}")]
    Config(String),
    #[error("{0}")]
    Invocation(String),
}

pub trait LlmBackend: Send + Sync {
    fn complete_json<'a>(
        &'a self,
        system_prompt: &'a str,
        user_prompt: &'a str,
        provider_override: Option<&'a str>,
        model_override: Option<&'a str>,
    ) -> Pin<Box<dyn Future<Output = Result<String, LlmError>> + Send + 'a>>;
}

pub struct ReqwestLlmClient {
    pub settings: Settings,
    pub http: reqwest::Client,
}

impl ReqwestLlmClient {
    pub fn new(settings: Settings) -> Self {
        let http = reqwest::Client::builder()
            .timeout(Duration::from_secs(60))
            .pool_max_idle_per_host(16)
            .build()
            .expect("reqwest client build");
        Self { settings, http }
    }
}

pub fn strip_code_fences(raw: &str) -> String {
    let trimmed = raw.trim();
    if let Some(rest) = trimmed.strip_prefix("```") {
        let after_lang = rest
            .strip_prefix("json")
            .or_else(|| rest.strip_prefix("JSON"))
            .unwrap_or(rest)
            .trim_start_matches(['\r', '\n']);
        if let Some(body) = after_lang.strip_suffix("```") {
            return body.trim().to_string();
        }
    }
    trimmed.to_string()
}

pub async fn generate_structured<T: DeserializeOwned>(
    backend: &dyn LlmBackend,
    system_prompt: &str,
    user_prompt: &str,
    schema_hint: &str,
    provider_override: Option<&str>,
    model_override: Option<&str>,
) -> Result<T, LlmError> {
    let full_system = format!(
        "{system_prompt}\n\nReturn ONLY valid JSON matching this structure (no markdown fences, no commentary):\n{schema_hint}"
    );
    let raw = backend
        .complete_json(&full_system, user_prompt, provider_override, model_override)
        .await?;
    let cleaned = strip_code_fences(&raw);
    serde_json::from_str::<T>(&cleaned)
        .map_err(|e| LlmError::Invocation(format!("LLM response failed JSON validation: {e}")))
}

impl LlmBackend for ReqwestLlmClient {
    fn complete_json<'a>(
        &'a self,
        system_prompt: &'a str,
        user_prompt: &'a str,
        provider_override: Option<&'a str>,
        model_override: Option<&'a str>,
    ) -> Pin<Box<dyn Future<Output = Result<String, LlmError>> + Send + 'a>> {
        Box::pin(async move {
            let provider = provider_override
                .filter(|s| !s.trim().is_empty())
                .unwrap_or(&self.settings.llm_provider)
                .trim()
                .to_lowercase();
            let model = model_override
                .filter(|s| !s.trim().is_empty())
                .unwrap_or(&self.settings.llm_model)
                .trim()
                .to_string();

            match provider.as_str() {
                "gemini" => self.call_gemini(system_prompt, user_prompt, &model).await,
                "openai" | "openai_compatible" => {
                    self.call_openai_compatible(system_prompt, user_prompt, &model, &provider)
                        .await
                }
                other => Err(LlmError::Config(format!(
                    "Unsupported LLM provider '{other}'. Use 'gemini', 'openai', or 'openai_compatible'."
                ))),
            }
        })
    }
}

impl ReqwestLlmClient {
    async fn call_gemini(
        &self,
        system_prompt: &str,
        user_prompt: &str,
        model: &str,
    ) -> Result<String, LlmError> {
        if self.settings.gemini_api_key.trim().is_empty() {
            return Err(LlmError::Config(
                "GEMINI_API_KEY is not configured in .env.".into(),
            ));
        }

        let url = format!(
            "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        );
        let payload = json!({
            "systemInstruction": { "parts": [{ "text": system_prompt }] },
            "contents": [{ "role": "user", "parts": [{ "text": user_prompt }] }],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json"
            }
        });

        let resp = self
            .http
            .post(&url)
            .query(&[("key", &self.settings.gemini_api_key)])
            .json(&payload)
            .send()
            .await
            .map_err(|e| LlmError::Invocation(format!("Gemini request failed: {e}")))?;

        let status = resp.status();
        let text = resp
            .text()
            .await
            .map_err(|e| LlmError::Invocation(format!("Failed to read Gemini body: {e}")))?;

        if !status.is_success() {
            let snippet: String = text.chars().take(400).collect();
            return Err(LlmError::Invocation(format!(
                "Gemini API error ({status}): {snippet}"
            )));
        }

        let val: serde_json::Value = serde_json::from_str(&text)
            .map_err(|e| LlmError::Invocation(format!("Invalid Gemini JSON: {e}")))?;

        val.pointer("/candidates/0/content/parts/0/text")
            .and_then(|v| v.as_str())
            .map(ToString::to_string)
            .ok_or_else(|| LlmError::Invocation(format!("Unexpected Gemini response shape: {val}")))
    }

    async fn call_openai_compatible(
        &self,
        system_prompt: &str,
        user_prompt: &str,
        model: &str,
        provider: &str,
    ) -> Result<String, LlmError> {
        if provider == "openai" && self.settings.openai_api_key.trim().is_empty() {
            return Err(LlmError::Config(
                "OPENAI_API_KEY is not configured in .env.".into(),
            ));
        }
        let base_url = if self.settings.llm_base_url.trim().is_empty() {
            "https://api.openai.com/v1"
        } else {
            self.settings.llm_base_url.trim_end_matches('/')
        };

        let payload = json!({
            "model": model,
            "temperature": 0.2,
            "response_format": { "type": "json_object" },
            "messages": [
                { "role": "system", "content": system_prompt },
                { "role": "user", "content": user_prompt }
            ]
        });

        let mut req = self.http.post(format!("{base_url}/chat/completions")).json(&payload);
        if !self.settings.openai_api_key.trim().is_empty() {
            req = req.bearer_auth(&self.settings.openai_api_key);
        }

        let resp = req
            .send()
            .await
            .map_err(|e| LlmError::Invocation(format!("LLM request failed: {e}")))?;

        let status = resp.status();
        let text = resp
            .text()
            .await
            .map_err(|e| LlmError::Invocation(format!("Failed to read LLM body: {e}")))?;

        if !status.is_success() {
            let snippet: String = text.chars().take(400).collect();
            return Err(LlmError::Invocation(format!(
                "LLM API error ({status}): {snippet}"
            )));
        }

        let val: serde_json::Value = serde_json::from_str(&text)
            .map_err(|e| LlmError::Invocation(format!("Invalid LLM JSON: {e}")))?;

        val.pointer("/choices/0/message/content")
            .and_then(|v| v.as_str())
            .map(ToString::to_string)
            .ok_or_else(|| LlmError::Invocation(format!("Unexpected LLM response shape: {val}")))
    }
}
