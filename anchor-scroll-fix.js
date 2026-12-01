/* invariant: Hydration and font loading can move an anchor after the browser scrolls to it. */
let didUserScrollAway = false;

function markUserScrollAway() {
  didUserScrollAway = true;
}

function anchorIdFromHash() {
  const rawId = window.location.hash.slice(1);
  try {
    return decodeURIComponent(rawId);
  } catch {
    return rawId;
  }
}

function realignAnchor() {
  if (didUserScrollAway) {
    return;
  }
  const target = document.querySelector(`[id="${CSS.escape(anchorIdFromHash())}"]`);
  target?.scrollIntoView();
}

async function settleAnchorScroll() {
  await (document.fonts?.ready ?? Promise.resolve());
  setTimeout(realignAnchor, 150);
}

function initAnchorScrollFix() {
  if (!window.location.hash) {
    return;
  }
  for (const event of ['wheel', 'touchmove', 'keydown']) {
    window.addEventListener(event, markUserScrollAway, { passive: true, once: true });
  }
  if (document.readyState === 'complete') {
    void settleAnchorScroll();
  } else {
    window.addEventListener(
      'load',
      () => {
        void settleAnchorScroll();
      },
      { once: true },
    );
  }
}

initAnchorScrollFix();
