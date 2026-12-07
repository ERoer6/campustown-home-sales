const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const integer = new Intl.NumberFormat('en-US');

const state = { data: null, metric: 'price', query: '', selected: 'Champaign, IL' };
const byId = (id) => document.getElementById(id);
const featuredLabels = ['Champaign, IL', 'Urbana, IL', 'Davis, CA', 'Ann Arbor, MI'];
const compactCurrency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 });

function orderedCities() {
  return [...state.data.cities].sort((a, b) =>
    (state.metric === 'price' ? b.medianPrice - a.medianPrice : b.sales - a.sales) || a.label.localeCompare(b.label));
}

function renderSpotlightPreview(label) {
  const city = state.data.cities.find((item) => item.label === label);
  if (!city) return;
  const featuredCities = state.data.cities.filter((item) => featuredLabels.includes(item.label));
  const scale = Math.ceil(Math.max(state.data.overallMedianPrice, ...featuredCities.map((item) => item.q3Price)) / 100_000) * 100_000;
  const percent = (value) => `${Math.min(value / scale * 100, 100)}%`;
  byId('preview-city').textContent = city.city;
  byId('preview-university').textContent = city.university;
  byId('preview-price').textContent = currency.format(city.medianPrice);
  byId('preview-sales').textContent = integer.format(city.sales);
  byId('preview-distance').textContent = `${city.medianMilesToCampus} mi`;
  byId('preview-range-label').textContent = `Middle 50%: ${currency.format(city.q1Price)}–${currency.format(city.q3Price)}`;
  byId('preview-scale-max').textContent = compactCurrency.format(scale);
  byId('preview-benchmark').textContent = `↕ Overall median: ${currency.format(state.data.overallMedianPrice)}`;
  byId('preview-range').style.left = percent(city.q1Price);
  byId('preview-range').style.width = `${(city.q3Price - city.q1Price) / scale * 100}%`;
  byId('preview-median-marker').style.left = percent(city.medianPrice);
  byId('preview-overall-marker').style.left = percent(state.data.overallMedianPrice);
  byId('spotlight-preview').querySelector('.preview-scale').setAttribute('aria-label', `${city.label}: middle 50% ${currency.format(city.q1Price)} to ${currency.format(city.q3Price)}, median ${currency.format(city.medianPrice)}; overall median ${currency.format(state.data.overallMedianPrice)}`);
  byId('spotlight-preview').querySelector('.preview-kicker').textContent = `PRICE LENS · CITY ${String(orderedCities().findIndex((item) => item.label === city.label) + 1).padStart(2, '0')} / ${state.data.cities.length}`;
  for (const button of byId('spotlight-cities').querySelectorAll('.spotlight-city')) {
    button.classList.toggle('is-previewed', button.dataset.city === label);
  }
}

function selectCity(label, scrollToProfile = false, direction = 0) {
  const commit = () => {
    state.selected = label;
    if (scrollToProfile) {
      state.query = '';
      byId('city-search').value = '';
    }
    renderBars();
    renderProfile();
    renderSpotlight();
    if (scrollToProfile) byId('explore').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  if (label !== state.selected && typeof window.onSelectCity === 'function') {
    const order = orderedCities();
    const currentIndex = order.findIndex((city) => city.label === state.selected);
    const nextIndex = order.findIndex((city) => city.label === label);
    window.onSelectCity(commit, direction || Math.sign(nextIndex - currentIndex));
  } else {
    commit();
  }
}

function renderSpotlight() {
  const container = byId('spotlight-cities');
  container.replaceChildren();
  for (const label of featuredLabels) {
    const city = state.data.cities.find((item) => item.label === label);
    if (!city) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.city = city.label;
    button.className = 'spotlight-city' + (city.label === state.selected ? ' is-selected' : '');
    button.setAttribute('aria-pressed', String(city.label === state.selected));
    button.setAttribute('aria-label', `Explore ${city.label}, median sale price ${currency.format(city.medianPrice)}`);
    const name = document.createElement('strong');
    name.textContent = city.city;
    const meta = document.createElement('span');
    meta.textContent = `${city.state} · ${integer.format(city.sales)} sales`;
    const arrow = document.createElement('i');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    button.append(name, meta, arrow);
    button.addEventListener('pointerenter', () => renderSpotlightPreview(city.label));
    button.addEventListener('pointerleave', () => renderSpotlightPreview(featuredLabels.includes(state.selected) ? state.selected : featuredLabels[0]));
    button.addEventListener('focus', () => renderSpotlightPreview(city.label));
    button.addEventListener('blur', () => renderSpotlightPreview(featuredLabels.includes(state.selected) ? state.selected : featuredLabels[0]));
    button.addEventListener('click', () => selectCity(city.label, true));
    container.append(button);
  }
  renderSpotlightPreview(featuredLabels.includes(state.selected) ? state.selected : featuredLabels[0]);
}

function renderBars() {
  const list = byId('chart-list');
  const { data, metric, query, selected } = state;
  if (!data) return;
  const cities = orderedCities().filter((city) => city.label.toLowerCase().includes(query));
  byId('chart-summary').textContent = query ? `${cities.length} matching ${cities.length === 1 ? 'town' : 'towns'}` : `${cities.length} towns · scroll to browse the full list`;
  const maxValue = Math.max(...data.cities.map((city) => metric === 'price' ? city.medianPrice : city.sales));

  list.replaceChildren();
  if (!cities.length) {
    const empty = document.createElement('p');
    empty.className = 'loading';
    empty.textContent = 'No towns found. Try another search.';
    list.append(empty);
    return;
  }
  for (const city of cities) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'bar-row' + (city.label === selected ? ' is-selected' : '');
    button.style.viewTransitionName = `town-${city.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    button.setAttribute('aria-label', `${city.label}, ${metric === 'price' ? 'median sale price ' + currency.format(city.medianPrice) : integer.format(city.sales) + ' completed sales'}. Show city profile.`);
    button.setAttribute('aria-pressed', String(city.label === selected));

    const label = document.createElement('span');
    label.className = 'bar-label';
    label.textContent = city.city + ', ';
    const stateLabel = document.createElement('small');
    stateLabel.textContent = city.state;
    label.append(stateLabel);

    const track = document.createElement('span');
    track.className = 'bar-track';
    const fill = document.createElement('span');
    fill.className = 'bar-fill';
    fill.style.width = `${(metric === 'price' ? city.medianPrice : city.sales) / maxValue * 100}%`;
    track.append(fill);

    const value = document.createElement('span');
    value.className = 'bar-value';
    value.textContent = metric === 'price' ? currency.format(city.medianPrice) : integer.format(city.sales);
    button.append(label, track, value);
    button.addEventListener('click', () => {
      selectCity(city.label);
      if (window.matchMedia('(max-width: 760px)').matches) {
        document.querySelector('.detail-card').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
      }
    });
    list.append(button);
  }
}

function renderProfile() {
  const city = state.data.cities.find((item) => item.label === state.selected);
  if (!city) return;
  const index = orderedCities().findIndex((item) => item.label === state.selected);
  byId('detail-position').textContent = `${index + 1} / ${state.data.cities.length}`;
  byId('detail-heading').textContent = city.label;
  byId('detail-campus').textContent = city.university;
  byId('detail-price').textContent = currency.format(city.medianPrice);
  byId('detail-range-label').textContent = `${currency.format(city.q1Price)}–${currency.format(city.q3Price)}`;
  byId('detail-sales').textContent = integer.format(city.sales);
  byId('detail-distance').textContent = `${city.medianMilesToCampus} mi`;
  byId('detail-days').textContent = city.medianDaysToContract === null ? 'Unavailable' : `${city.medianDaysToContract} days`;
  byId('detail-caveat').textContent = `Days to contract uses ${integer.format(city.daysSample)} sales with both listing and contract dates; missing dates are excluded.`;
  // A shared $0–$1m scale makes the central price ranges comparable across towns.
  const rangeScale = 1_000_000;
  const q1 = Math.min(city.q1Price / rangeScale * 100, 100);
  const q3 = Math.min(city.q3Price / rangeScale * 100, 100);
  byId('range-fill').style.left = `${q1}%`;
  byId('range-fill').style.width = `${Math.max(q3 - q1, 0)}%`;
  byId('range-median').style.left = `${Math.min(city.medianPrice / rangeScale * 100, 100)}%`;
}

function initialize(summary) {
  state.data = summary;
  byId('stat-sales').textContent = integer.format(summary.sourceRows);
  byId('stat-cities').textContent = integer.format(summary.cityCount);
  byId('stat-median').textContent = currency.format(summary.overallMedianPrice);
  const champaign = summary.cities.find((city) => city.label === 'Champaign, IL');
  const urbana = summary.cities.find((city) => city.label === 'Urbana, IL');
  byId('compare-champaign').textContent = currency.format(champaign.medianPrice);
  byId('compare-urbana').textContent = currency.format(urbana.medianPrice);
  renderBars();
  renderProfile();
  renderSpotlight();
}

function moveCity(direction) {
  if (!state.data) return;
  const cities = orderedCities();
  const index = cities.findIndex((city) => city.label === state.selected);
  state.query = '';
  byId('city-search').value = '';
  selectCity(cities[(index + direction + cities.length) % cities.length].label, false, direction);
}

byId('previous-city').addEventListener('click', () => moveCity(-1));
byId('next-city').addEventListener('click', () => moveCity(1));

for (const button of document.querySelectorAll('[data-metric]')) {
  button.addEventListener('click', () => {
    state.metric = button.dataset.metric;
    for (const other of document.querySelectorAll('[data-metric]')) {
      other.classList.toggle('is-active', other === button);
      other.setAttribute('aria-pressed', String(other === button));
    }
    byId('chart-title').textContent = state.metric === 'price' ? 'Median sale price' : 'Completed sales';
    byId('chart-unit').textContent = state.metric === 'price' ? 'USD · sales ≥ $10,000' : 'All completed sales';
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(() => renderBars());
    } else {
      renderBars();
    }
  });
}
byId('city-search').addEventListener('input', (event) => {
  state.query = event.target.value.trim().toLowerCase();
  renderBars();
});

try {
  if (!window.CAMPUS_DATA) throw new Error('city_summary.js did not load');
  initialize(window.CAMPUS_DATA);
} catch (error) {
    const list = byId('chart-list');
    list.replaceChildren();
    const message = document.createElement('p');
    message.className = 'loading error-state';
    message.textContent = 'The course data could not load. Please check that data/city_summary.js is next to this page.';
    list.append(message);
}
