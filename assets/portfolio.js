// The links remain available on smaller screens when scripting is unavailable.
(() => {
  const button = document.querySelector('.pf-toggle');
  const links = document.getElementById('portfolio-links');
  if (button && links) {
    const small = window.matchMedia('(max-width: 940px)');
    const expand = open => {
      button.setAttribute('aria-expanded', String(open));
      links.hidden = small.matches && !open;
    };
    const update = () => {
      button.hidden = !small.matches;
      expand(false);
    };
    button.addEventListener('click', () => expand(links.hidden));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && small.matches && !links.hidden) {
        expand(false);
        button.focus();
      }
    });
    small.addEventListener('change', update);
    update();
  }
  // Remember the same reading choices across the three case studies.
  const article = document.querySelector('main article');
  document.querySelectorAll('.prefs [data-mode]').forEach(control => {
    const mode = control.dataset.mode;
    const key = 'rv-reading-' + mode;
    if (!article) return;
    try {
      const enabled = localStorage.getItem(key) === 'true';
      article.classList.toggle(mode, enabled);
      control.setAttribute('aria-pressed', String(enabled));
      control.addEventListener('click', () => {
        localStorage.setItem(key, control.getAttribute('aria-pressed'));
      });
    } catch { /* Reading controls also work with local storage disabled. */ }
  });
})();
(() => {
  const explorer = document.getElementById('checkpoint-explorer');
  if (!explorer) return;
  const descriptions = {
    navigation: 'Seven of eight records showed prompted or partial navigation. One was recorded as not demonstrated.',
    testing: 'Four records showed prompted or partial testing. The other four had no observation recorded, so I still needed to watch those students test a link.'
  };
  explorer.hidden = false;
  explorer.addEventListener('click', event => {
    const selected = event.target.closest('button[data-skill]');
    if (!selected) return;
    for (const button of explorer.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    explorer.querySelector('[role=status]').textContent = descriptions[selected.dataset.skill];
  });
})();
