// Run in the document head so the loader is active before the first paint.
export const initialLoaderScript = `(function () {
  document.documentElement.setAttribute('data-initial-loading', '');
  // Reveal the prerendered page even if the application bundle fails to start.
  window.__yrlpLoaderTimeout = window.setTimeout(function () {
    document.documentElement.removeAttribute('data-initial-loading');
  }, 5000);
})();`
