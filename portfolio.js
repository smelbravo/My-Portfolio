const filters = document.querySelector('#project-filters');
const buttons = [...filters.querySelectorAll('button')];
const toolbar = document.querySelector('#project-toolbar');
const search = document.querySelector('#project-search');
const cards = [...document.querySelectorAll('.card')];
const featured = document.querySelector('.featured');
const archive = document.querySelector('.archive');
const status = document.querySelector('#filter-status');
const empty = document.querySelector('#empty-state');
const picker = document.querySelector('#language-picker');
const languages = [...picker.querySelectorAll('button')];
const languageKey = 'portfolio-language';
const searchText = new Map(cards.map(card => {
  const translations = [...card.querySelectorAll('[data-en]')].map(element => element.dataset.en);
  return [card, normalize([card.textContent, card.dataset.category, ...translations].join(' '))];
}));

const translatedText = [...document.querySelectorAll('[data-en]')].flatMap(element => {
  const node = [...element.childNodes].find(child => child.nodeType === Node.TEXT_NODE && child.data.trim());
  if (!node) return [];
  return [{ node, original: node.data, english: node.data.replace(node.data.trim(), element.dataset.en) }];
});
const translatedAttributes = ['aria-label', 'alt', 'content', 'placeholder'].flatMap(attribute =>
  [...document.querySelectorAll(`[data-en-${attribute}]`)].map(element => ({
    element,
    attribute,
    original: element.getAttribute(attribute),
    english: element.getAttribute(`data-en-${attribute}`),
  }))
);

function normalize(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

function filterProjects() {
  const active = buttons.find(button => button.getAttribute('aria-pressed') === 'true');
  const category = active.dataset.filter;
  const query = normalize(search.value);
  const english = document.documentElement.lang === 'en';
  let count = 0;

  for (const card of cards) {
    card.hidden = (category !== 'Todos' && card.dataset.category !== category) || !searchText.get(card).includes(query);
    if (!card.hidden) count += 1;
  }

  featured.hidden = !featured.querySelector('.card:not([hidden])');
  archive.hidden = !archive.querySelector('.card:not([hidden])');
  if (query || category !== 'Todos') archive.open = true;
  empty.hidden = count > 0;
  status.textContent = english
    ? `${count} ${count === 1 ? 'project' : 'projects'}`
    : `${count} ${count === 1 ? 'projeto' : 'projetos'}`;
}

function setLanguage(language) {
  const english = language === 'en';
  document.documentElement.lang = english ? 'en' : 'pt-PT';
  for (const { node, original, english: translation } of translatedText) {
    node.data = english ? translation : original;
  }
  for (const { element, attribute, original, english: translation } of translatedAttributes) {
    element.setAttribute(attribute, english ? translation : original);
  }
  for (const button of languages) {
    button.setAttribute('aria-pressed', String(button.lang === document.documentElement.lang));
  }
  filterProjects();
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    for (const candidate of buttons) {
      candidate.setAttribute('aria-pressed', String(candidate === button));
    }
    filterProjects();
  });
}
search.addEventListener('input', filterProjects);

let savedLanguage;
try {
  savedLanguage = localStorage.getItem(languageKey);
} catch {
  // The selector still works when storage is unavailable.
}
archive.open = false;
setLanguage(savedLanguage);
filters.hidden = false;
toolbar.hidden = false;
picker.hidden = false;

for (const button of languages) {
  button.addEventListener('click', () => {
    setLanguage(button.lang);
    try {
      localStorage.setItem(languageKey, button.lang);
    } catch {
      // Keep the current language for this visit.
    }
  });
}
