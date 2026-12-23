(() => {
  const scriptURL = document.currentScript.src;
  const launcher = document.getElementById('consult-launcher');
  const status = document.getElementById('consult-load');
  let widget;
  let stylesheet;
  launcher.addEventListener('click', async () => {
    if (widget) {
      widget.toggle();
      return;
    }
    const language = document.documentElement.lang;
    const copy = language === 'tg' ? ['Боркунӣ…','Чат дастрас нест. Боз кӯшиш кунед.']
      : language === 'en' ? ['Loading…','Chat unavailable. Please try again.']
      : ['Загрузка…','Чат недоступен. Попробуйте ещё раз.'];
    launcher.disabled = true;
    status.textContent = copy[0];
    stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('widget.css',scriptURL).href;
    const styled = new Promise((resolve, reject) => {
      stylesheet.onload = resolve;
      stylesheet.onerror = reject;
    });
    document.head.append(stylesheet);
    try {
      const [module] = await Promise.all([import('./widget.mjs?v=offers1'), styled]);
      widget = module.mount(launcher);
      status.textContent = '';
      widget.toggle();
    } catch {
      stylesheet.remove();
      status.textContent = copy[1];
    } finally {
      launcher.disabled = false;
      if (widget) document.getElementById('consult-panel').querySelector('[data-close]').focus();
    }
  });
})();
