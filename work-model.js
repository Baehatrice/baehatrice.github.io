window.workModel = {
  textNodes(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.textContent.trim() && !n.parentElement.closest('script,style,svg,h1,.slick-cloned,.image-gallery-navigation,[data-ignore-changes]')) nodes.push(n);
    }
    return nodes;
  },
  element(tag, value, className) {
    const e=document.createElement(tag);
    if (value != null) e.textContent=value;
    if (className) e.className=className;
    return e;
  },
  url(p) { return p.url || ('Project.html?id='+encodeURIComponent(p.id)); }
};
