window.__foliopressFill = function (profile) {
  const p = profile?.personal || {};
  const map = [
    [/first.?name|given.?name/i, p.firstName],
    [/last.?name|family.?name|surname/i, p.lastName],
    [/full.?name|\bname\b/i, p.fullName],
    [/email/i, p.email],
    [/phone|mobile|tel/i, p.phone],
    [/location|city|address/i, p.location],
    [/linkedin/i, p.linkedin],
    [/github/i, p.github],
    [/website|portfolio|url/i, p.portfolio],
  ];
  let filled = 0;
  for (const input of document.querySelectorAll('input, textarea')) {
    if (input.type === 'hidden' || input.disabled || input.readOnly) continue;
    const key = `${input.name} ${input.id} ${input.placeholder} ${input.getAttribute('aria-label') || ''}`;
    for (const [rx, val] of map) {
      if (val && rx.test(key)) {
        input.focus();
        input.value = val;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        filled += 1;
        break;
      }
    }
  }
  return filled;
};
