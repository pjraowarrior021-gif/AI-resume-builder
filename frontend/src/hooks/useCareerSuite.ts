import { useState } from 'react';
import {
  generateCoverLetter,
  generateExecutiveBrief,
  generateInterviewPrep,
  optimizeLinkedIn,
} from '../api/client';
import type {
  CoverLetterResponse,
  ExecutiveBriefResponse,
  InterviewPrepResponse,
  JobApplicationItem,
  JobApplicationStatus,
  LinkedInOptimizeResponse,
  ResumeData,
  TailoringPreferences,
} from '../types/resume';
import { useLocalStorageState } from './useLocalStorageState';

export type CareerTab = 'cover' | 'interview' | 'linkedin' | 'executive' | 'jobs';

interface UseCareerSuiteParams {
  activeResume: ResumeData | null;
  jobDescription: string;
  preferences: TailoringPreferences;
  missingKeywords: string[];
  llmProvider: string;
  llmModel: string;
  onError: (msg: string | null) => void;
  onStatus: (msg: string) => void;
}

export function useCareerSuite({
  activeResume,
  jobDescription,
  preferences,
  missingKeywords,
  llmProvider,
  llmModel,
  onError,
  onStatus,
}: UseCareerSuiteParams) {
  const [careerTab, setCareerTab] = useState<CareerTab>('cover');
  const [coverLetter, setCoverLetter] = useState<CoverLetterResponse | null>(null);
  const [isGeneratingCover, setIsGeneratingCover] = useState(false);
  const [executiveBrief, setExecutiveBrief] = useState<ExecutiveBriefResponse | null>(null);
  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);
  const [interviewPrep, setInterviewPrep] = useState<InterviewPrepResponse | null>(null);
  const [isGeneratingPrep, setIsGeneratingPrep] = useState(false);
  const [linkedinData, setLinkedinData] = useState<LinkedInOptimizeResponse | null>(null);
  const [isOptimizingLinkedin, setIsOptimizingLinkedin] = useState(false);
  const [jobs, setJobs] = useLocalStorageState<JobApplicationItem[]>('foliopress_jobs_v1', []);

  const providerOverride = llmProvider.trim() || undefined;
  const modelOverride = llmModel.trim() || undefined;

  const handleGenerateCoverLetter = async () => {
    if (!activeResume) return;
    onError(null);
    setIsGeneratingCover(true);
    try {
      const res = await generateCoverLetter({
        resume: activeResume,
        jobDescription,
        preferences,
        llmProvider: providerOverride,
        llmModel: modelOverride,
      });
      setCoverLetter(res);
      onStatus('Cover letter generated.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Cover letter generation failed.');
    } finally {
      setIsGeneratingCover(false);
    }
  };

  const handleGenerateExecutiveBrief = async () => {
    if (!activeResume) return;
    onError(null);
    setIsGeneratingBrief(true);
    try {
      const res = await generateExecutiveBrief({
        resume: activeResume,
        jobDescription,
      });
      setExecutiveBrief(res);
      onStatus('Executive positioning brief ready.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Executive brief generation failed.');
    } finally {
      setIsGeneratingBrief(false);
    }
  };

  const handleGenerateInterviewPrep = async () => {
    if (!activeResume) return;
    onError(null);
    setIsGeneratingPrep(true);
    try {
      const res = await generateInterviewPrep({
        resume: activeResume,
        jobDescription,
        missingKeywords,
        llmProvider: providerOverride,
        llmModel: modelOverride,
      });
      setInterviewPrep(res);
      onStatus('Interview prep questions generated.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Interview prep failed.');
    } finally {
      setIsGeneratingPrep(false);
    }
  };

  const handleOptimizeLinkedin = async () => {
    if (!activeResume) return;
    onError(null);
    setIsOptimizingLinkedin(true);
    try {
      const res = await optimizeLinkedIn({
        resume: activeResume,
        jobDescription,
        preferences,
        llmProvider: providerOverride,
        llmModel: modelOverride,
      });
      setLinkedinData(res);
      onStatus('LinkedIn profile copy generated.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'LinkedIn optimization failed.');
    } finally {
      setIsOptimizingLinkedin(false);
    }
  };

  const handleAddJob = (job: JobApplicationItem) => {
    setJobs((prev) => [job, ...prev]);
  };

  const handleUpdateJobStatus = (id: string, status: JobApplicationStatus) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status } : j)));
  };

  const handleDeleteJob = (id: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
  };

  return {
    careerTab,
    setCareerTab,
    coverLetter,
    isGeneratingCover,
    executiveBrief,
    isGeneratingBrief,
    interviewPrep,
    isGeneratingPrep,
    linkedinData,
    isOptimizingLinkedin,
    jobs,
    handleGenerateCoverLetter,
    handleGenerateExecutiveBrief,
    handleGenerateInterviewPrep,
    handleOptimizeLinkedin,
    handleAddJob,
    handleUpdateJobStatus,
    handleDeleteJob,
  };
}
