// Local-only reveal study: the graded data and answer logic remain in part2.js.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const targets = document.querySelectorAll('.chapter-heading,.question-card,.control-panel,.kpi-grid,.surface,.insight-card,.methods-grid > div');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('study-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08, rootMargin: '0px 0px 60px 0px' });
  for (const target of targets) { target.classList.add('study-reveal'); observer.observe(target); }
  document.documentElement.classList.add('study-motion');
}

// Local preview only: scroll changes the city illustration from dusk to night.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const hero = document.querySelector('.lab-hero');
  let scrollQueued = false;
  const updateScene = () => {
    scrollQueued = false;
    const rect = hero.getBoundingClientRect();
    const distance = Math.max(1, rect.height - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -rect.top / distance));
    hero.style.setProperty('--scene-progress', progress.toFixed(3));
  };
  const queueScene = () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScene); }
  };
  window.addEventListener('scroll', queueScene, { passive:true });
  window.addEventListener('resize', queueScene, { passive:true });
  updateScene();

  // Animate the cards without changing the data text rendered by part2.js.
  const overview = document.querySelector('.workbench-section');
  let updateId = 0;
  let clearTimer;
  function queueRefresh() {
    const token = ++updateId;
    requestAnimationFrame(() => {
      if (token !== updateId) return;
      overview.classList.remove('refreshing');
      void overview.offsetWidth;
      overview.classList.add('refreshing');
      clearTimeout(clearTimer);
      clearTimer = setTimeout(() => overview.classList.remove('refreshing'), 1250);
    });
  }
  const isDataControl = target => target.closest('.controls,.compare-selects,#sales-map');
  document.addEventListener('input', event => { if (isDataControl(event.target)) queueRefresh(); }, true);
  document.addEventListener('change', event => { if (isDataControl(event.target)) queueRefresh(); }, true);
  document.addEventListener('click', event => {
    if (event.target.closest('#reset-filters,#sales-map,[data-sort]')) queueRefresh();
  }, true);
}
