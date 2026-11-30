(() => {
  const key = 'oddz-theme';
  const root = document.documentElement;
  const readTheme = () => {
    try { return localStorage.getItem(key) === 'midnight'; } catch { return false; }
  };
  const apply = midnight => {
    if (midnight) root.dataset.theme = 'midnight';
    else delete root.dataset.theme;
    document.querySelectorAll('.theme-toggle').forEach(button => button.setAttribute('aria-pressed', String(midnight)));
    document.dispatchEvent(new Event('oddz-themechange'));
  };
  apply(readTheme());
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.theme-toggle').forEach(button => {
      button.setAttribute('aria-pressed', String(root.dataset.theme === 'midnight'));
      button.addEventListener('click', () => {
        const midnight = root.dataset.theme !== 'midnight';
        try { localStorage.setItem(key, midnight ? 'midnight' : 'ivory'); } catch {}
        apply(midnight);
      });
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(readTheme());
  });
})();
