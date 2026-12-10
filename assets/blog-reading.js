// Apply preferences only to the reflection, so figures and code retain their formatting.
(() => {
  const article = document.querySelector('#reflection article.paper');
  const controls = document.querySelector('.pf-reader');
  if (!article || !controls) return;
  const defaults = { size: 19, spacing: false, emphasis: false, background: 'default' };
  const key = 'rv-blog-reading-v1';
  let state = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(key)) || {};
    if (Number.isInteger(saved.size)) state.size = Math.min(29, Math.max(15, saved.size));
    state.spacing = saved.spacing === true;
    state.emphasis = saved.emphasis === true;
    if (['white','cream','mint'].includes(saved.background)) state.background = saved.background;
  } catch { /* Use defaults when storage is unavailable. */ }
  const emphasisNodes = new Map();
  function setEmphasis(enabled) {
    if (!enabled) {
      for (const [holder, original] of emphasisNodes) holder.replaceWith(original);
      emphasisNodes.clear();
      return;
    }
    if (emphasisNodes.size) return;
    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const text = walker.currentNode;
      if (text.parentElement.closest('p') &&
          !text.parentElement.closest('a,button,code,pre,figure,details,aside,svg,output,label,select,script,style') &&
          /\p{L}{2}/u.test(text.data)) nodes.push(text);
    }
    for (const original of nodes) {
      const holder = document.createElement('span');
      let start = 0;
      for (const word of original.data.matchAll(/\p{L}[\p{L}\p{M}]*/gu)) {
        holder.append(original.data.slice(start, word.index));
        const split = Math.ceil(word[0].length / 2);
        const bold = document.createElement('b');
        bold.textContent = word[0].slice(0, split);
        holder.append(bold, word[0].slice(split));
        start = word.index + word[0].length;
      }
      holder.append(original.data.slice(start));
      original.replaceWith(holder);
      emphasisNodes.set(holder, original);
    }
  }
  const get = name => controls.querySelector('[data-choice="' + name + '"]');
  function render() {
    article.classList.add('pf-reading-target');
    article.style.setProperty('--pf-reading-size', state.size + 'px');
    article.classList.toggle('pf-wide-spacing', state.spacing);
    article.dataset.pfBackground = state.background;
    setEmphasis(state.emphasis);
    get('size').textContent = state.size + ' px';
    get('spacing').setAttribute('aria-pressed', String(state.spacing));
    get('emphasis').setAttribute('aria-pressed', String(state.emphasis));
    get('background').value = state.background;
    get('smaller').disabled = state.size <= 15;
    get('larger').disabled = state.size >= 29;
  }
  function save() {
    render();
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Optional storage. */ }
  }
  controls.addEventListener('click', event => {
    const choice = event.target.closest('button')?.dataset.choice;
    if (!choice) return;
    if (choice === 'reset') state = { ...defaults };
    if (choice === 'spacing' || choice === 'emphasis') state[choice] = !state[choice];
    if (choice === 'smaller') state.size = Math.max(15,state.size - 2);
    if (choice === 'larger') state.size = Math.min(29,state.size + 2);
    save();
  });
  get('background').addEventListener('change', event => { state.background = event.target.value; save(); });
  controls.hidden = false;
  render();
})();
