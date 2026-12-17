import "@testing-library/jest-dom/vitest";

// jsdom lacks matchMedia; Motion and our reduced-motion helpers read it.
if (!window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

if (!("scrollTo" in Element.prototype)) {
  Element.prototype.scrollTo = () => {};
}
