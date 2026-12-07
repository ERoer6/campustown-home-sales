const detailCard = document.querySelector('.detail-card');
const summary = window.CAMPUS_DATA;
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const whole = new Intl.NumberFormat('en-US');
const maxSales = Math.max(...summary.cities.map((city) => city.sales));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentMetric = 'price';
let startTimer;
let swapTimer;
let endTimer;
let cityRevealTimer;
let cityEndTimer;

for (let index = 0; index < 18; index += 1) {
  const shard = document.createElement('span');
  const angle = index * Math.PI * 2 / 18;
  const radius = 120 + index % 3 * 35;
  shard.style.setProperty('--dx', `${Math.cos(angle) * radius}px`);
  shard.style.setProperty('--dy', `${Math.sin(angle) * radius}px`);
  shard.style.setProperty('--rot', `${index * 47}deg`);
  shard.style.setProperty('--size', `${8 + index % 4 * 5}px`);
  shard.style.setProperty('--color', ['#f3c571', '#a8e1ba', '#f6f0df', '#6fae9a'][index % 4]);
  detailCard.querySelector('.metric-burst').append(shard);
}

function selectedCity() {
  return summary.cities.find((city) => city.label === document.getElementById('detail-heading').textContent);
}

function applyMetricView(metric) {
  const city = selectedCity();
  if (!city) return;
  detailCard.dataset.metric = metric;
  const priceMode = metric === 'price';
  document.getElementById('detail-kicker').textContent = `CITY PROFILE · ${priceMode ? 'PRICE' : 'SALES'} VIEW`;
  document.getElementById('detail-primary-label').textContent = priceMode ? 'Median sale price' : 'Completed sales';
  document.getElementById('detail-price').textContent = priceMode ? money.format(city.medianPrice) : whole.format(city.sales);
  document.getElementById('detail-primary-help').textContent = priceMode
    ? 'Half of qualifying sales are above this price; half are below.'
    : `${(city.sales / summary.sourceRows * 100).toFixed(1)}% of all ${whole.format(summary.sourceRows)} completed sales in the dataset.`;
  document.getElementById('detail-range-title').textContent = priceMode ? 'Middle 50% of prices' : 'Compared with the most active town';
  document.getElementById('detail-range-label').textContent = priceMode
    ? `${money.format(city.q1Price)}–${money.format(city.q3Price)}`
    : `${whole.format(city.sales)} / ${whole.format(maxSales)}`;
  document.getElementById('detail-range').setAttribute('aria-label', priceMode ? 'Price middle 50 percent' : 'Sales volume compared with the largest city count');
  document.getElementById('range-start').textContent = priceMode ? '$0' : '0';
  document.getElementById('range-end').textContent = priceMode ? '$1m+' : whole.format(maxSales);
  document.getElementById('range-fill').style.left = priceMode ? `${Math.min(city.q1Price / 1_000_000 * 100, 100)}%` : '0%';
  document.getElementById('range-fill').style.width = priceMode
    ? `${Math.max(Math.min(city.q3Price / 1_000_000 * 100, 100) - Math.min(city.q1Price / 1_000_000 * 100, 100), 0)}%`
    : `${city.sales / maxSales * 100}%`;
  document.getElementById('range-median').style.left = `${Math.min(city.medianPrice / 1_000_000 * 100, 100)}%`;
  document.getElementById('detail-fact-label').textContent = priceMode ? 'Completed sales' : 'Median sale price';
  document.getElementById('detail-sales').textContent = priceMode ? whole.format(city.sales) : money.format(city.medianPrice);
}

function stopTransition() {
  clearTimeout(startTimer);
  clearTimeout(swapTimer);
  clearTimeout(endTimer);
  detailCard.classList.remove('is-transitioning');
}

function finishCityTransition() {
  clearTimeout(cityRevealTimer);
  clearTimeout(cityEndTimer);
  detailCard.classList.remove('is-city-changing', 'is-city-settling');
  detailCard.removeAttribute('aria-busy');
  detailCard.querySelector('.city-preview-layer')?.remove();
  detailCard.querySelector('.city-reveal-edge')?.remove();
}

window.onSelectCity = (commit, direction) => {
  finishCityTransition();
  stopTransition();
  if (reducedMotion.matches) {
    commit();
    applyMetricView(currentMetric);
    return;
  }
  commit();
  applyMetricView(currentMetric);
  const previewLayer = document.createElement('div');
  previewLayer.className = 'city-preview-layer';
  previewLayer.setAttribute('aria-hidden', 'true');
  previewLayer.inert = true;
  previewLayer.style.height = `${detailCard.scrollHeight}px`;
  previewLayer.style.backgroundColor = '#2d3d3a';
  for (const child of [...detailCard.children]) {
    if (child.classList.contains('metric-burst')) continue;
    const copy = child.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
    previewLayer.append(copy);
  }
  const edge = document.createElement('span');
  edge.className = 'city-reveal-edge';
  edge.setAttribute('aria-hidden', 'true');
  detailCard.dataset.cityDirection = direction < 0 ? 'up' : 'down';
  detailCard.style.setProperty('--city-sweep-height', `${detailCard.scrollHeight}px`);
  detailCard.append(previewLayer, edge);
  void detailCard.offsetWidth;
  detailCard.setAttribute('aria-busy', 'true');
  detailCard.classList.add('is-city-changing');
  cityRevealTimer = setTimeout(() => {
    detailCard.classList.remove('is-city-changing');
    detailCard.classList.add('is-city-settling');
    detailCard.removeAttribute('aria-busy');
  }, 720);
  cityEndTimer = setTimeout(finishCityTransition, 930);
};

function beginMetricTransition(metric) {
  if (metric === currentMetric) return;
  finishCityTransition();
  stopTransition();
  currentMetric = metric;
  if (reducedMotion.matches) {
    applyMetricView(metric);
    return;
  }
  const play = () => {
    void detailCard.offsetWidth;
    detailCard.classList.add('is-transitioning');
    swapTimer = setTimeout(() => applyMetricView(metric), 410);
    endTimer = setTimeout(() => detailCard.classList.remove('is-transitioning'), 1060);
  };
  if (window.matchMedia('(max-width: 760px)').matches) {
    detailCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    startTimer = setTimeout(play, 340);
  } else {
    play();
  }
}

document.addEventListener('click', (event) => {
  const metricButton = event.target.closest('[data-metric]');
  if (metricButton) {
    beginMetricTransition(metricButton.dataset.metric);
    return;
  }
});
applyMetricView('price');

// Reveal each reading block as it enters the viewport. Content remains visible
// when IntersectionObserver is unavailable or the visitor reduces motion.
function initializeScrollReveals() {
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const groups = [
    ['.hero-copy > *', 'hero-copy'],
    ['.hero-art', 'hero-art'],
    ['.stats-grid > div', 'stat'],
    ['.spotlight-intro > *', 'spotlight-copy'],
    ['.spotlight-preview', 'spotlight-lens'],
    ['.spotlight-hint, .spotlight-city, .spotlight-all', 'spotlight-index'],
    ['.section-heading > *', 'explore-heading'],
    ['.chart-card', 'explore-chart'],
    ['.detail-card', 'explore-profile'],
    ['.insight-number', 'insight-number'],
    ['.insight-grid > div:nth-child(2) > *', 'insight-heading'],
    ['.insight-copy > p', 'insight-copy'],
    ['.comparison > div', 'insight-figure'],
    ['.method-grid > div:first-child > *', 'method-heading'],
    ['.method-list > div', 'method-step'],
    ['.footer-grid > *', 'footer'],
  ];

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in-view');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  for (const [selector, kind] of groups) {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.dataset.scrollReveal = kind;
      element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 75}ms`);
      observer.observe(element);
    });
  }

  const list = document.getElementById('chart-list');
  const rowObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in-view');
      rowObserver.unobserve(entry.target);
    }
  }, { root: list, rootMargin: '0px 0px -12px 0px', threshold: 0.15 });

  const registerRows = () => {
    list.querySelectorAll('.bar-row:not([data-scroll-reveal])').forEach((row, index) => {
      row.dataset.scrollReveal = 'row';
      row.style.setProperty('--reveal-delay', `${Math.min(index % 5, 4) * 35}ms`);
      rowObserver.observe(row);
    });
  };
  registerRows();
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.removedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE && node.matches('.bar-row')) rowObserver.unobserve(node);
      });
    }
    registerRows();
  }).observe(list, { childList: true });
  document.documentElement.classList.add('page-motion-ready');
}

initializeScrollReveals();
