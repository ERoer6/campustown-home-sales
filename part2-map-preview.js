// Local preview map: a schematic mainland outline gives the city points context.
// The outline is illustrative; point positions use the source sale coordinates.
const mapSvgNS = 'http://www.w3.org/2000/svg';
const mapNode = (tag, attributes = {}) => {
  const node = document.createElementNS(mapSvgNS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
};
const projectSalePoint = ([lon, lat]) => [35 + (lon + 125) / 59 * 730, 365 - (lat - 24) / 26 * 320];
const mainlandOutline = [
  [-124.7,48.5],[-123.3,46.8],[-124.3,44],[-124.4,41.8],[-123.7,39.8],
  [-122.6,37.8],[-121,36],[-119.8,34.5],[-117.1,32.5],[-114.7,32.7],
  [-111,31.3],[-108.2,31.3],[-106.5,31.8],[-104.4,29.6],[-102.9,29.1],
  [-100,29],[-97.7,25.9],[-96,26],[-94.7,29.2],[-91,29.2],[-89,30.1],
  [-85,30.4],[-82.1,25.1],[-80.3,25.5],[-81.1,29.8],[-80.4,32],
  [-78.4,34.7],[-76.1,36],[-75.2,38.4],[-73.8,40.7],[-71.8,41.3],
  [-70,42],[-69.1,44],[-71.5,45],[-73.3,45],[-76.5,43.2],[-79.2,43],
  [-80.5,41.7],[-83.3,41.8],[-86.2,42],[-87.8,42.6],[-88.5,45],
  [-90.7,46.8],[-93,48.7],[-97,49],[-110,49],[-117,49],[-122,49]
];
function renderPreviewMap(overview, filters) {
  const svg = document.getElementById('sales-map');
  const empty = document.getElementById('map-empty');
  svg.replaceChildren(mapNode('rect', { x: 0, y: 0, width: 800, height: 400, rx: 18, class: 'map-frame' }));

  const land = mapNode('path', {
    d: mainlandOutline.map((point, index) => `${index ? 'L' : 'M'}${projectSalePoint(point).map(n => n.toFixed(1)).join(' ')}`).join(' ') + ' Z',
    class: 'map-land'
  });
  svg.append(land);
  for (const longitude of [-120, -110, -100, -90, -80, -70]) {
    const [x] = projectSalePoint([longitude, 30]);
    svg.append(mapNode('line', { x1: x, y1: 30, x2: x, y2: 380, class: 'map-graticule' }));
  }
  for (const latitude of [30, 35, 40, 45]) {
    const [, y] = projectSalePoint([-100, latitude]);
    svg.append(mapNode('line', { x1: 22, y1: y, x2: 778, y2: y, class: 'map-graticule' }));
  }

  const matching = byGroup(overview, 'c');
  const all = byGroup(source.records.filter(valid), 'c');
  for (const [city, rows] of all) {
    const lat = median(values(rows, 'la'));
    const lon = median(values(rows, 'lo'));
    if (lat == null || lon == null) continue;
    const n = (matching.get(city) || []).length;
    const [x, y] = projectSalePoint([lon, lat]);
    const marker = mapNode('g', {
      class: `map-point ${n ? '' : 'is-empty'} ${filters.city === city ? 'is-selected' : ''}`,
      tabindex: 0,
      role: 'button',
      'aria-label': `${city}, ${count(n)} matching sales. Filter to city.`
    });
    marker.append(mapNode('circle', { cx: x, cy: y, r: n ? Math.max(7, Math.min(26, Math.sqrt(n) * .55)) : 5 }));
    const title = mapNode('title');
    title.textContent = `${city}: ${count(n)} matching sales`;
    marker.append(title);
    const selectCity = () => {
      document.getElementById('filter-city').value = city;
      document.getElementById('filter-campus').value = 'all';
      renderDynamic();
    };
    marker.addEventListener('click', selectCity);
    marker.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectCity(); }
    });
    svg.append(marker);
  }
  empty.hidden = overview.length !== 0;
  document.getElementById('map-legend').textContent = `${count(overview.length)} matching sales · Schematic mainland outline; city points use median property coordinates · Select a point with click or Enter`;
}

renderMap = renderPreviewMap;
document.getElementById('map-reset').addEventListener('click', () => document.getElementById('reset-filters').click());
renderDynamic();
