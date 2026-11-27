import { vi } from "vitest";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.IntersectionObserver = class {
  observe() {}
  disconnect() {}
  unobserve() {}
};
window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();
document.head.innerHTML = '<meta name="theme-color" content="#ffffff">';
