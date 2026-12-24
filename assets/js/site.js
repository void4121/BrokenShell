// Pages CMS saves underlined text as ++text++, which Jekyll's Markdown
// doesn't understand. Turn it into real underlines, skipping code blocks.
(function () {
  var PATTERN = /\+\+(?=\S)([^\n]*?\S)\+\+/g;
  var SKIP = { CODE: 1, PRE: 1, SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };

  function underline(root) {
    // Gather the whole text of each block so ++ that spans <em>/<strong> still pairs up.
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        for (var el = node.parentNode; el && el !== root; el = el.parentNode) {
          if (SKIP[el.nodeName]) return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue.indexOf("++") === -1 ? NodeFilter.FILTER_SKIP : NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(function (node) {
      var text = node.nodeValue;
      if (!PATTERN.test(text)) return;
      PATTERN.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var last = 0, m;
      while ((m = PATTERN.exec(text))) {
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var u = document.createElement("u");
        u.textContent = m[1];
        frag.appendChild(u);
        last = PATTERN.lastIndex;
      }
      frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".single-content, .hero-intro").forEach(underline);
  });
})();

// Blink the cursor in the browser tab icon, like the one in the header.
// Both frames are data URIs, so blinking never goes back to the network.
(function () {
  var link = document.querySelector('link[rel="icon"]');
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!link) return;

  function frame(cursor) {
    return "data:image/svg+xml," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">' +
      '<rect x=".5" y=".5" width="15" height="15" rx="3" fill="#0d1117" stroke="#2d3748"/>' +
      '<path d="M3 4l4 4-4 4" fill="none" stroke="#00ff41" stroke-width="2"/>' +
      (cursor ? '<rect x="9" y="4" width="4" height="8" fill="#00ff41"/>' : "") +
      "</svg>");
  }
  var ON = frame(true), OFF = frame(false);
  var timer = null, lit = true;

  function show(on) {
    lit = on;
    link.href = on ? ON : OFF;
  }

  // Hold the cursor steady in background tabs and for people who prefer less motion.
  function update() {
    clearInterval(timer);
    show(true);
    if (!document.hidden && !calm.matches) {
      timer = setInterval(function () { show(!lit); }, 500);
    }
  }

  document.addEventListener("visibilitychange", update);
  if (calm.addEventListener) calm.addEventListener("change", update);
  update();
})();
