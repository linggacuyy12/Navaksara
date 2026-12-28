export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function scrollWindowInstant(top) {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, top);
  root.style.scrollBehavior = previous;
}

let cvUnlockTimer = null;

export function scrollToSectionById(targetId, behavior = "smooth") {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  // Temporarily expand content-visibility sections so scrollIntoView lands accurately.
  root.dataset.cvUnlock = "1";
  if (cvUnlockTimer !== null) {
    window.clearTimeout(cvUnlockTimer);
  }
  const target = document.getElementById(targetId);
  target?.scrollIntoView({ behavior });
  cvUnlockTimer = window.setTimeout(() => {
    delete root.dataset.cvUnlock;
    cvUnlockTimer = null;
  }, 1600);
}
