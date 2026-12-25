function setNativeValue(element, value) {
  const proto = element.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : window.HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
  if (descriptor && typeof descriptor.set === 'function') {
    descriptor.set.call(element, value);
  } else {
    element.value = value;
  }
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
  element.dispatchEvent(new Event('blur', { bubbles: true }));
}

window.__foliopressFill = function (profile) {
  const p = profile?.personal || {};
  const exp = profile?.experience?.[0] || {};
  const edu = profile?.education?.[0] || {};
  const map = [
    [/first.?name|given.?name|fname/i, p.firstName],
    [/last.?name|family.?name|surname|lname/i, p.lastName],
    [/full.?name|candidate.?name|\bname\b/i, p.fullName],
    [/email|e-mail/i, p.email],
    [/phone|mobile|tel|contact.?number/i, p.phone],
    [/location|city|address|residence/i, p.location],
    [/linkedin/i, p.linkedin],
    [/github/i, p.github],
    [/website|portfolio|personal.?url|blog/i, p.portfolio],
    [/current.?title|job.?title|role/i, exp.role || p.targetRole],
    [/current.?company|employer|organization/i, exp.company],
    [/school|university|college|institution/i, edu.school],
    [/degree|major|qualification/i, edu.degree],
    [/summary|bio|about.?you|cover.?note|additional.?info/i, p.summary || profile?.summary],
  ];

  let filled = 0;
  for (const input of document.querySelectorAll('input, textarea')) {
    if (
      input.type === 'hidden' ||
      input.type === 'file' ||
      input.type === 'password' ||
      input.disabled ||
      input.readOnly
    ) {
      continue;
    }
    const labelText = input.id
      ? (document.querySelector(`label[for="${CSS.escape(input.id)}"]`)?.textContent || '')
      : '';
    const key = `${input.name} ${input.id} ${input.placeholder} ${input.getAttribute('aria-label') || ''} ${labelText}`;
    for (const [rx, val] of map) {
      if (val && rx.test(key)) {
        input.focus();
        setNativeValue(input, String(val));
        filled += 1;
        break;
      }
    }
  }
  return filled;
};
