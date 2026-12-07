'use strict';

const form = document.getElementById('filters');
const search = document.getElementById('search');
const categorySelect = document.getElementById('category-select');
const dimension = document.getElementById('dimension');
const rerun = document.getElementById('rerun');
const counter = document.getElementById('result-count');
const empty = document.getElementById('empty');
const categoryLinks = [...document.querySelectorAll('.jump-nav a')];

function normalize(value) {
  return value.normalize('NFKC').toLocaleLowerCase('zh-Hant');
}

function setExpanded(record, expanded) {
  record.detail.hidden = !expanded;
  record.toggle.setAttribute('aria-expanded', String(expanded));
  record.toggle.setAttribute('aria-label', `${expanded ? '收合' : '展開'} ${record.name} 詳情`);
}

const categories = [...document.querySelectorAll('.category')].map((section) => ({
  section,
  count: section.querySelector('.count'),
  records: [...section.querySelectorAll('tbody')].map((group) => {
    const record = {
      group,
      detail: group.querySelector('.detail-row'),
      toggle: group.querySelector('.toggle'),
      name: group.querySelector('.method').textContent,
      searchable: normalize(group.textContent),
      dimensions: group.dataset.dimensions.split(' '),
      rerunnable: group.dataset.rerun === 'yes',
    };
    record.toggle.hidden = false;
    setExpanded(record, false);
    record.toggle.addEventListener('click', () => setExpanded(record, record.detail.hidden));
    return record;
  }),
}));

const total = categories.reduce((size, category) => size + category.records.length, 0);

function applyFilters() {
  const terms = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
  let matches = 0;

  for (const { section, count, records } of categories) {
    const categoryMatches = !categorySelect.value || categorySelect.value === section.id;
    let categoryTotal = 0;
    for (const record of records) {
      const visible = categoryMatches
        && (!dimension.value || record.dimensions.includes(dimension.value))
        && (!rerun.checked || record.rerunnable)
        && terms.every((term) => record.searchable.includes(term));
      record.group.hidden = !visible;
      categoryTotal += Number(visible);
    }
    section.hidden = categoryTotal === 0;
    count.textContent = `${categoryTotal} 筆`;
    matches += categoryTotal;
  }

  counter.textContent = `顯示 ${matches}／${total} 筆`;
  empty.hidden = matches > 0;
}

form.addEventListener('submit', (event) => event.preventDefault());
form.addEventListener('input', applyFilters);
form.addEventListener('reset', () => requestAnimationFrame(applyFilters));

for (const link of categoryLinks) {
  link.addEventListener('click', () => {
    const target = document.querySelector(link.hash);
    if (target.hidden) {
      form.reset();
      applyFilters();
    }
  });
}

form.hidden = false;
applyFilters();
