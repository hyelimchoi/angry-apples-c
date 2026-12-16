/* Small stand-in for the design tool's template runtime, so this page runs on its own.
   Supports: {{holes}} in text and attributes, <sc-if value>, <sc-for list as>, onXxx="{{handler}}",
   <helmet>, and a Component class with state, setState, renderVals and lifecycle hooks. */
(function () {
  'use strict';
  function DCLogic() { this.state = {}; this.props = {}; }
  DCLogic.prototype.setState = function (patch) {
    this.state = Object.assign({}, this.state, patch || {});
    if (this.__update) this.__update();
  };
  window.DCLogic = DCLogic;

  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  function lookup(path, scopes) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    var parts = path.split('.'), v;
    for (var i = scopes.length - 1; i >= 0; i--) {
      if (scopes[i] && Object.prototype.hasOwnProperty.call(scopes[i], parts[0])) { v = scopes[i][parts[0]]; break; }
    }
    for (var j = 1; j < parts.length && v != null; j++) v = v[parts[j]];
    return v;
  }
  function fill(str, scopes) {
    return str.replace(HOLE, function (_, p) { var v = lookup(p, scopes); return v == null ? '' : String(v); });
  }
  function single(str) { var m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(str); return m ? m[1] : null; }
  function dataKey(list) {
    try { return JSON.stringify(list, function (k, v) { return typeof v === 'function' ? undefined : v; }); } catch (e) { return String(Math.random()); }
  }

  function mount(host, Component) {
    var inst = new Component(), binds = [], vals = {};
    var tpl = document.createDocumentFragment();
    while (host.firstChild) tpl.appendChild(host.firstChild);

    // scopes is an array of live objects; the first one always points at the latest renderVals result
    var root = {};
    function build(node, scopes, out, list) {
      if (node.nodeType === 3) {
        var src = node.nodeValue, t = document.createTextNode(src);
        if (src.indexOf('{{') >= 0) { var last = null; list.push(function () { var s = fill(src, scopes); if (s !== last) { last = s; t.nodeValue = s; } }); }
        out.appendChild(t); return;
      }
      if (node.nodeType !== 1) return;
      var tag = node.tagName.toLowerCase();
      if (tag === 'sc-if' || tag === 'sc-for') {
        var anchor = document.createComment(tag), live = [], inner = [], key = null;
        out.appendChild(anchor);
        var clear = function () { live.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); live = []; inner = []; };
        var put = function (sc) {
          var frag = document.createDocumentFragment();
          for (var c = node.firstChild; c; c = c.nextSibling) build(c, sc, frag, inner);
          for (var n = frag.firstChild; n; n = n.nextSibling) live.push(n);
          anchor.parentNode.insertBefore(frag, anchor);
        };
        if (tag === 'sc-if') {
          var expr = single(node.getAttribute('value') || '');
          list.push(function () {
            var on = !!lookup(expr, scopes);
            if (on && key !== true) { key = true; put(scopes); }
            else if (!on && key !== false) { key = false; clear(); }
            inner.forEach(function (f) { f(); });
          });
        } else {
          var lexpr = single(node.getAttribute('list') || ''), as = node.getAttribute('as') || 'item';
          list.push(function () {
            var arr = lookup(lexpr, scopes) || [], k = dataKey(arr);
            if (k !== key) {
              key = k; clear();
              arr.forEach(function (item) { var s = {}; s[as] = item; put(scopes.concat([s])); });
            }
            inner.forEach(function (f) { f(); });
          });
        }
        return;
      }
      var el = node.cloneNode(false);
      [].slice.call(node.attributes).forEach(function (a) {
        var name = a.name, val = a.value;
        if (/^on[a-z]/.test(name) && val.indexOf('{{') >= 0) {
          el.removeAttribute(name);
          var h = single(val);
          el.addEventListener(name.slice(2), function (e) { var fn = lookup(h, scopes); if (typeof fn === 'function') return fn.call(el, e); });
          return;
        }
        if (name === 'data-options') {   // <select data-options="listName">
          var okey = null;
          list.push(function () {
            var arr = lookup(val, scopes) || [], k = dataKey(arr);
            if (k !== okey) { okey = k; el.textContent = ''; arr.forEach(function (o) { var op = document.createElement('option'); op.value = o; op.textContent = o; el.appendChild(op); }); }
          });
          return;
        }
        if (val.indexOf('{{') < 0) return;
        var last = null;
        list.push(function () {
          var s = fill(val, scopes);
          if (s === last) return; last = s;
          if (name === 'value' && 'value' in el) el.value = s; else el.setAttribute(name, s);
        });
      });
      out.appendChild(el);
      for (var c = node.firstChild; c; c = c.nextSibling) build(c, scopes, el, list);
    }

    function render() {
      var v = inst.renderVals ? inst.renderVals() : {};
      Object.keys(root).forEach(function (k) { delete root[k]; });
      Object.assign(root, v);
      binds.forEach(function (f) { f(); });
    }
    inst.__update = function () {
      render();
      if (inst.componentDidUpdate) inst.componentDidUpdate();
    };
    var frag = document.createDocumentFragment();
    for (var c = tpl.firstChild; c; c = c.nextSibling) build(c, [root], frag, binds);
    host.appendChild(frag);
    render();
    if (inst.componentDidMount) inst.componentDidMount();
    window.addEventListener('pagehide', function () { if (inst.componentWillUnmount) inst.componentWillUnmount(); });
    return inst;
  }
  window.DCLite = { mount: mount };
})();
