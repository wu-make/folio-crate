const field = document.querySelector('#search');
const buttons = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('[data-card]')];
let group = 'all';

function filter() {
  const terms = field.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const card of cards) {
    const haystack = (card.dataset.search + ' ' + card.textContent).toLowerCase();
    card.hidden =
      (group !== 'all' && card.dataset.group !== group) || !terms.every((term) => haystack.includes(term));
    if (!card.hidden) count++;
  }
  document.querySelector('#no-tools').hidden = count > 0;
  document.querySelector('#match-count').textContent =
    count + (document.documentElement.lang === 'en' ? ' matching tools' : ' 个匹配工具');
}
field.addEventListener('input', filter);
for (const button of buttons)
  button.addEventListener('click', () => {
    group = button.dataset.filter;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
    filter();
  });
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && document.activeElement !== field) {
    e.preventDefault();
    field.focus();
  }
  if (e.key === 'Escape' && document.activeElement === field) {
    field.value = '';
    filter();
    field.blur();
  }
});
