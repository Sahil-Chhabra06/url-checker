'use strict';

const form = document.querySelector('#checker-form');
const input = document.querySelector('#url-input');
const errorMessage = document.querySelector('#error-message');
const results = document.querySelector('#results');
const resultsTitle = document.querySelector('#results-title');
const resultCount = document.querySelector('#result-count');
const reviewedUrl = document.querySelector('#reviewed-url');
const indicatorList = document.querySelector('#indicator-list');

const BRANDS = ['googlepay', 'google', 'apple', 'amazon', 'microsoft', 'netflix', 'facebook', 'instagram', 'whatsapp', 'linkedin'];
const BRAND_VARIANTS = {
  googlepay: ['g00glepay', 'goog1epay', 'googlepa1', 'goooglepay'],
  google: ['g00gle', 'gooogle', 'googIe'],
  apple: ['app1e', 'appIe'],
  amazon: ['amaz0n', 'amazonn'],
  microsoft: ['micros0ft', 'rnicrosoft'],
  netflix: ['netfIix', 'netf1ix'],
  facebook: ['faceb00k', 'faceboook'],
  instagram: ['instagrarn', 'lnstagram'],
  whatsapp: ['whatsappp', 'whats-app'],
  linkedin: ['linkedln', 'linkedi n'.replace(' ', '')]
};

function parseUserUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) throw new Error('Enter a URL to analyze.');
  // URL() needs a scheme for unambiguous parsing. Add HTTPS only for parsing
  // bare domains; the original text still determines the HTTP warning.
  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed;
  try { parsed = new URL(candidate); }
  catch { throw new Error('That doesn’t look like a complete URL. Try including a domain, such as example.com.'); }
  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
    throw new Error('Enter a web address that starts with http:// or https://.');
  }
  return { parsed, original: trimmed, explicitScheme: /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) };
}

function isIpAddress(hostname) {
  const host = hostname.replace(/^\[|\]$/g, '');
  if (host.includes(':')) return true; // URL parser has already validated IPv6.
  const parts = host.split('.');
  return parts.length === 4 && parts.every(part => /^\d{1,3}$/.test(part) && Number(part) <= 255);
}

function findBrandLookalikes(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  const labels = host.split('.');
  const matches = [];
  for (const brand of BRANDS) {
    const variants = BRAND_VARIANTS[brand] || [];
    const suspicious = labels.find(label => label !== brand && variants.some(variant => label.includes(variant)));
    if (suspicious) matches.push({ brand, label: suspicious });
  }
  return matches;
}

function inspectUrl({ parsed, original, explicitScheme }) {
  const findings = [];
  if (isIpAddress(parsed.hostname)) findings.push({ title: 'IP address', explanation: `The host is ${parsed.hostname}. Number-only addresses can be harder to recognize.` });
  if (original.length > 100) findings.push({ title: 'Long URL', explanation: `This link is ${original.length} characters long, so it may be harder to read.` });
  if (original.includes('@')) findings.push({ title: 'Has an @ sign', explanation: 'Check the website name after the @ sign carefully.' });
  if (parsed.protocol === 'http:' || (!explicitScheme && !/^https:/i.test(original))) findings.push({ title: 'No HTTPS', explanation: 'This URL does not specify HTTPS. HTTPS still does not prove a site is trustworthy.' });
  const lookalikes = findBrandLookalikes(parsed.hostname);
  for (const match of lookalikes) findings.push({ title: `Possible ${match.brand} typo`, explanation: `“${match.label}” looks similar to ${match.brand}. Check the spelling before you continue.` });
  return findings;
}

function addIndicator({ title, explanation }, clean = false) {
  const article = document.createElement('article');
  article.className = `indicator${clean ? ' clean' : ''}`;
  const mark = document.createElement('span');
  mark.className = 'indicator-mark';
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = clean ? '✓' : '!';
  const content = document.createElement('div');
  const heading = document.createElement('h3');
  heading.textContent = title;
  const detail = document.createElement('p');
  detail.textContent = explanation;
  content.append(heading, detail);
  article.append(mark, content);
  indicatorList.append(article);
}

function analyze(value) {
  errorMessage.hidden = true;
  errorMessage.textContent = '';
  let result;
  try { result = parseUserUrl(value); }
  catch (error) {
    results.hidden = true;
    errorMessage.textContent = error.message;
    errorMessage.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  input.removeAttribute('aria-invalid');
  const findings = inspectUrl(result);
  results.classList.toggle('has-warnings', findings.length > 0);
  results.classList.toggle('no-warnings', findings.length === 0);
  reviewedUrl.textContent = result.original;
  indicatorList.replaceChildren();
  resultsTitle.textContent = findings.length ? 'Warnings' : 'No warnings found';
  resultCount.textContent = findings.length ? `${findings.length} ${findings.length === 1 ? 'indicator' : 'indicators'}` : '0 indicators';
  if (findings.length) findings.forEach(finding => addIndicator(finding));
  else {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.innerHTML = '<strong>No warnings found.</strong>This only checks a few things. It does not mean the site is safe.';
    indicatorList.append(empty);
  }
  results.hidden = false;
  results.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

form.addEventListener('submit', event => { event.preventDefault(); analyze(input.value); });
document.querySelectorAll('[data-example]').forEach(button => button.addEventListener('click', () => {
  input.value = button.dataset.example;
  analyze(input.value);
}));
