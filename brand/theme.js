(() => {
  const key = 'oddz-theme';
  const root = document.documentElement;
  const readTheme = () => {
    try { return localStorage.getItem(key) === 'midnight'; } catch { return false; }
  };
  const apply = midnight => {
    if (midnight) root.dataset.theme = 'midnight';
    else delete root.dataset.theme;
    document.querySelectorAll('.theme-toggle').forEach(button => button.textContent = midnight ? 'Ivory' : 'Midnight');
    document.dispatchEvent(new Event('oddz-themechange'));
  };
  apply(readTheme());
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.theme-toggle').forEach(button => {
      button.textContent = root.dataset.theme === 'midnight' ? 'Ivory' : 'Midnight';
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
