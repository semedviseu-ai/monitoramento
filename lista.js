'use strict';
// Lista de sugestões igual em todo navegador (o <datalist> não aparece em alguns celulares).
// Basta ter <input list="x"> e <datalist id="x">. Com data-so, só vale o que está na lista. Mesmo arquivo em formacoes, veiculos, arquivo, estoque e monitoramento; nos contratos vai dentro do index.html.
(function () {
  var cx = null, inp = null, sel = -1, eu = false, MAX = 60, toque = matchMedia('(pointer:coarse)').matches;
  if (document.currentScript && document.currentScript.dataset.toque !== undefined && !toque) return;   // <script data-toque>: no computador fica a lista do navegador
  var css = document.createElement('style'); css.textContent = '.sugs{display:block;flex:1 1 100%;order:9;grid-column:1/-1;width:100%;margin-top:6px;border:1px solid #b9c8bc;border-radius:12px;background:#fff;box-shadow:0 10px 26px rgba(11,60,32,.16);max-height:min(290px,42vh);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;text-align:left}.sugs button{display:block;width:100%;min-height:46px;padding:11px 14px;border:0;border-bottom:1px solid #edf2ee;background:none;color:#14251b;font-family:inherit;font-weight:500;font-size:15.5px;line-height:1.3;text-align:left;cursor:pointer;overflow-wrap:anywhere}.sugs button:last-of-type{border-bottom:0}.sugs button:hover,.sugs button.s{background:#e6f3ea}.sugs span{display:block;padding:10px 14px;font-size:13.5px;font-weight:400;color:#53665a}td .sugs{min-width:230px}input[data-lista]{scroll-margin-top:110px}'; document.head.appendChild(css);
  function lim(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim(); }
  function campo(e) { var t = e.target; if (!t || t.tagName !== 'INPUT') return null; if (t.hasAttribute('list')) { t.dataset.lista = t.getAttribute('list'); t.removeAttribute('list'); t.setAttribute('autocomplete', 'off'); t.setAttribute('role', 'combobox'); t.setAttribute('aria-expanded', 'false'); } return t.dataset.lista ? t : null; }
  function fecha() { if (cx) cx.remove(); if (inp) inp.setAttribute('aria-expanded', 'false'); cx = inp = null; sel = -1; }
  function opcoes(t) { var d = document.getElementById(t.dataset.lista); return d ? [].map.call(d.options, function (o) { return o.value; }).filter(Boolean) : []; }
  function abre(t, tudo) {
    var l = opcoes(t), w = tudo ? [] : lim(t.value).split(' ').filter(Boolean), a = l.filter(function (o) { var y = ' ' + lim(o); return w.every(function (x) { return y.indexOf(' ' + x) >= 0; }); });
    if (!a.length && w.length) a = l.filter(function (o) { var y = lim(o); return w.every(function (x) { return y.indexOf(x) >= 0; }); });
    if (inp !== t) fecha(); if (!l.length || (a.length === 1 && a[0] === t.value)) return fecha(); if (!a.length && t.dataset.so === undefined) return fecha();
    if (!cx) { cx = document.createElement('div'); cx.className = 'sugs'; cx.setAttribute('role', 'listbox'); cx.addEventListener('mousedown', function (e) { e.preventDefault(); }); cx.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var b = e.target.closest('button'); if (b) escolhe(b.textContent); }); t.insertAdjacentElement('afterend', cx); inp = t; t.setAttribute('aria-expanded', 'true'); }
    sel = -1; cx.textContent = ''; a.slice(0, MAX).forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.setAttribute('role', 'option'); b.textContent = o; cx.appendChild(b); });
    var s = a.length ? a.length > MAX ? 'Mais ' + (a.length - MAX) + '. Digite parte do nome.' : '' : 'Nada encontrado. Confira o nome digitado.'; if (s) { var p = document.createElement('span'); p.textContent = s; cx.appendChild(p); } cx.scrollTop = 0;
  }
  function escolhe(v) { var t = inp; fecha(); eu = true; t.value = v; t.dispatchEvent(new Event('input', { bubbles:true })); t.dispatchEvent(new Event('change', { bubbles:true })); eu = false; if (toque) t.blur(); }
  document.addEventListener('focusin', function (e) { var t = campo(e); if (inp && t !== inp) fecha(); });
  document.addEventListener('click', function (e) { var t = campo(e); if (t && t !== inp && !t.readOnly && !t.disabled) { abre(t, opcoes(t).indexOf(t.value) >= 0); if (toque) setTimeout(function () { if (inp === t) t.scrollIntoView({ block:'start', behavior:'smooth' }); }, 350); } });
  document.addEventListener('input', function (e) { if (eu) return; var t = campo(e); if (t) abre(t); });
  document.addEventListener('focusout', function (e) { var c = e.target, o; if (c.dataset && c.dataset.so !== undefined && c.dataset.lista && c.value && (o = opcoes(c).find(function (x) { return lim(x) === lim(c.value); })) && o !== c.value) { c.value = o; c.dispatchEvent(new Event('input', { bubbles:true })); } if (e.target === inp) { var t = inp; setTimeout(function () { if (inp === t && document.activeElement !== t) fecha(); }, 180); } });
  document.addEventListener('keydown', function (e) {
    var t = campo(e); if (!t) return; if (e.key === 'ArrowDown' && inp !== t) { abre(t); e.preventDefault(); return; } if (inp !== t) return; var b = cx.querySelectorAll('button');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!b.length) return; if (b[sel]) b[sel].className = ''; sel = (sel + (e.key === 'ArrowDown' ? 1 : b.length + (sel < 0 ? 1 : 0) - 1)) % b.length; b[sel].className = 's'; b[sel].scrollIntoView({ block:'nearest' }); }
    else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); e.stopPropagation(); escolhe(b[sel].textContent); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(); } else if (e.key === 'Tab') fecha();
  }, true);
})();
