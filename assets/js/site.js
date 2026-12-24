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

// Aurora background toggle. The choice is remembered in this browser;
// a small script in the page head applies it before the first paint.
(function () {
  var button = document.getElementById("aurora-toggle");
  if (!button) return;
  var root = document.documentElement;

  function sync() {
    button.setAttribute("aria-pressed", String(root.dataset.aurora === "on"));
  }

  button.addEventListener("click", function () {
    var next = root.dataset.aurora === "on" ? "off" : "on";
    root.dataset.aurora = next;
    try { localStorage.setItem("aurora", next); } catch (e) {}
    sync();
  });

  sync();
  button.hidden = false;
})();
