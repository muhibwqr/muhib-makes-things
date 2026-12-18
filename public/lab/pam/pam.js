// Tiny runtime for the Pam concept page: renders the <x-dc> template and patches the DOM in place on each state change,
// so running animations, hover and focus survive updates.
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(o, cb) { this.state = Object.assign({}, this.state, typeof o === 'function' ? o(this.state) : o); schedule(); if (cb) cb(); }
    forceUpdate() { schedule(); }
  }
  window.DCLogic = DCLogic;

  var WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/, ANY = /\{\{\s*([^}]+?)\s*\}\}/g;
  var EV = { onclick: 'click', onchange: 'input', oninput: 'input', onsubmit: 'submit', onfocus: 'focus', onmouseenter: 'mouseenter', onmouseleave: 'mouseleave' };
  function get(scope, path) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
    if (/^'.*'$/.test(path)) return path.slice(1, -1);
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, scope);
  }
  function fill(str, scope) { return str.replace(ANY, function (_, p) { var v = get(scope, p); return v == null ? '' : v; }); }
  function dispatch(e) { var f = this.__ev && this.__ev[e.type]; if (f) f.call(this, e); }
  function listen(el, types) { el.__on = el.__on || {}; types.forEach(function (t) { if (!el.__on[t]) { el.__on[t] = 1; el.addEventListener(t, dispatch); } }); }

  function build(node, scope, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(fill(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'sc-for') {
      var list = get(scope, WHOLE.exec(node.getAttribute('list'))[1]) || [], as = node.getAttribute('as');
      list.forEach(function (it, i) { var s = Object.create(scope); s[as] = it; s.$index = i; node.childNodes.forEach(function (c) { build(c, s, out); }); });
      return;
    }
    if (tag === 'sc-if') { if (get(scope, WHOLE.exec(node.getAttribute('value'))[1])) node.childNodes.forEach(function (c) { build(c, scope, out); }); return; }
    var el = document.createElementNS(node.namespaceURI, node.localName);
    var ev = {};
    Array.prototype.forEach.call(node.attributes, function (a) {
      var n = a.name;
      if (n.indexOf('hint-') === 0) return;
      var m = WHOLE.exec(a.value);
      if (EV[n.toLowerCase()]) { if (m) { var fn = get(scope, m[1]); if (fn) ev[EV[n.toLowerCase()]] = fn; } return; }
      if (m) {
        var v = get(scope, m[1]);
        if (v === false || v == null) { if (/^aria-/.test(n)) el.setAttribute(n, 'false'); return; }
        el.setAttribute(n, v === true ? (/^aria-/.test(n) ? 'true' : '') : v);
        return;
      }
      el.setAttribute(n, fill(a.value, scope));
    });
    el.__ev = ev; listen(el, Object.keys(ev));
    node.childNodes.forEach(function (c) { build(c, scope, el); });
    out.appendChild(el);
  }

  function same(a, b) { return a.nodeType === b.nodeType && (a.nodeType !== 1 || (a.localName === b.localName && a.namespaceURI === b.namespaceURI)); }
  function patch(a, b) {
    if (a.nodeType === 3) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    var i, at;
    var cvs = a.localName === 'canvas';
    for (i = a.attributes.length - 1; i >= 0; i--) { at = a.attributes[i]; if (cvs && (at.name === 'width' || at.name === 'height')) continue; if (!b.hasAttribute(at.name)) a.removeAttribute(at.name); }
    for (i = 0; i < b.attributes.length; i++) { at = b.attributes[i]; if (cvs && (at.name === 'width' || at.name === 'height')) continue; if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); }
    if (a.localName === 'input' && b.hasAttribute('value') && document.activeElement !== a && a.value !== b.getAttribute('value')) a.value = b.getAttribute('value');
    a.__ev = b.__ev; listen(a, Object.keys(b.__ev || {}));
    morph(a, b);
  }
  function morph(a, b) {
    var ak = Array.prototype.slice.call(a.childNodes), bk = Array.prototype.slice.call(b.childNodes), i;
    for (i = 0; i < bk.length; i++) {
      if (i >= ak.length) a.appendChild(bk[i]);
      else if (same(ak[i], bk[i])) patch(ak[i], bk[i]);
      else a.replaceChild(bk[i], ak[i]);
    }
    for (i = bk.length; i < ak.length; i++) a.removeChild(ak[i]);
  }

  var root, tpl, comp, pending = false;
  function schedule() { if (pending || !comp) return; pending = true; requestAnimationFrame(function () { pending = false; paint(); }); }
  function paint() {
    var frag = document.createElement('div'), vals = comp.renderVals();
    tpl.childNodes.forEach(function (c) { build(c, vals, frag); });
    morph(root, frag);
  }
  document.addEventListener('DOMContentLoaded', function () {
    root = document.querySelector('x-dc');
    tpl = document.getElementById('dc').content;
    var src = document.querySelector('script[data-dc-script]').textContent;
    var Component = new Function('DCLogic', src + '; return Component;')(DCLogic);
    comp = new Component({});
    paint();
    if (comp.componentDidMount) comp.componentDidMount();
    window.addEventListener('pagehide', function () { if (comp.componentWillUnmount) comp.componentWillUnmount(); });
  });
})();
