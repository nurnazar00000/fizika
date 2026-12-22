// Renders one solution record into an element as selectable text.
// Needs on the page: marked (window.marked), KaTeX + auto-render (window.renderMathInElement), katex.min.css.
//   <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/katex.min.css">
//   <script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/katex.min.js"></script>
//   <script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/contrib/auto-render.min.js"></script>
//   <script src="https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js"></script>
// Usage: renderSolution(record, element, {base: ''})  // base = prefix for image paths
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Markdown -> HTML while keeping $...$ and $$...$$ untouched for KaTeX.
  function md(src) {
    const keep = [];
    const hold = s => { keep.push(s); return '\u0000' + (keep.length - 1) + '\u0000'; };
    let t = String(src ?? '')
      .replace(/\$\$[\s\S]+?\$\$/g, m => '\n\n' + hold(m) + '\n\n')
      .replace(/\$[^$\n]+?\$/g, hold);
    let html = window.marked ? window.marked.parse(t, { mangle: false, headerIds: false }) : '<p>' + esc(t) + '</p>';
    return html.replace(/\u0000(\d+)\u0000/g, (_, i) => esc(keep[+i]));
  }

  function math(el) {
    if (window.renderMathInElement) window.renderMathInElement(el, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: false, strict: false
    });
  }

  // One figure: a plain image, or a crop of a sprite sheet given as url#x,y,w,h,W,H,d
  // (crop rectangle, sheet size, display width in px).
  // A drawing kept in the record itself: inline SVG (our own files only; text typed on the page goes through DOMPurify, which drops svg).
  function figHTML(src, n) {
    src = String(src).replace(/^\/_blob\//, (window.SITE || {}).blob || '/_blob/');
    if (/^<svg/.test(src)) return '<figure class="sol-fig sol-svg" role="img" aria-label="Рис. ' + esc(n) + '">' + src + '</figure>';
    const sp = /^(.*)#(\d+),(\d+),(\d+),(\d+),(\d+),(\d+),(\d+)$/.exec(src);
    if (sp) {
      const [x, y, w, h, W, H, d] = sp.slice(2).map(Number);
      const px = W > w ? x / (W - w) * 100 : 0, py = H > h ? y / (H - h) * 100 : 0;
      return '<figure class="sol-fig"><div class="sol-spr" role="img" aria-label="Рис. ' + esc(n) + '" style="width:' + d + 'px;aspect-ratio:' + w + '/' + h +
        ';background-image:url(&quot;' + esc(sp[1]) + '&quot;);background-size:' + (W / w * 100).toFixed(3) + '% ' + (H / h * 100).toFixed(3) +
        '%;background-position:' + px.toFixed(3) + '% ' + py.toFixed(3) + '%"></div></figure>';
    }
    return '<figure class="sol-fig"><img src="' + esc(src) + '" alt="Рис. ' + esc(n) + '" loading="lazy"></figure>';
  }
  window.solFigHTML = figHTML;

  window.renderSolution = function (rec, el, opt = {}) {
    const base = opt.base || '';
    let text = String(rec.text ?? '').replace(/^\s*\[\[fig:([\d.]+)\]\]\s*$/gm, (_, n) => '\n\n\u0001FIG' + n + '\u0001\n\n');
    let html = '';
    if (rec.answer) html += '<div class="sol-answer"><b>Ответ:</b> ' + md(rec.answer).replace(/^<p>|<\/p>\s*$/g, '') + '</div>';
    if (rec.hint) html += '<div class="sol-hint"><b>Подсказка:</b> ' + md(rec.hint).replace(/^<p>|<\/p>\s*$/g, '') + '</div>';
    html += '<div class="sol-text">' + md(text) + '</div>';
    html = html.replace(/(<p>)?\u0001FIG([\d.]+)\u0001(<\/p>)?/g, (_, a, n) => {
      const src = rec.figs && rec.figs[n];
      return src ? figHTML(base + src, n) : '';
    });
    // opt.safe: the text was typed by a person on the page (kept in the shared database), so it goes through DOMPurify
    if (opt.safe) {
      if (!window.DOMPurify) { el.textContent = (rec.answer ? 'Ответ: ' + rec.answer + '\n\n' : '') + String(rec.text ?? ''); return; }
      html = window.DOMPurify.sanitize(html, { FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'option', 'iframe', 'object', 'embed', 'video', 'audio', 'svg', 'math', 'a'],
        FORBID_ATTR: ['style', 'color', 'bgcolor', 'srcset', 'href', 'action', 'formaction'] });
    }
    el.innerHTML = html;
    math(el);
  };
})();
