(() => {
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) return;

  const dismissedKey = 'dumpy-install-dismissed-until';
  const readDismissedUntil = () => {
    try { return Number(localStorage.getItem(dismissedKey) || 0); } catch { return 0; }
  };
  let deferredPrompt = null;

  const style = document.createElement('style');
  style.textContent = `
    .dumpy-install-prompt { position: fixed; z-index: 2147483646; left: 16px; right: 16px; bottom: max(16px, env(safe-area-inset-bottom)); display: flex; align-items: center; gap: 14px; padding: 14px 16px; border: 1px solid rgba(255,255,255,.16); border-radius: 18px; background: rgba(24,24,28,.96); color: #f5f5f7; box-shadow: 0 18px 48px rgba(0,0,0,.45); font: 15px/1.35 system-ui,sans-serif; }
    .dumpy-install-prompt[hidden], .dumpy-install-help[hidden] { display: none; }
    .dumpy-install-prompt p { flex: 1; margin: 0; }
    .dumpy-install-prompt strong { display: block; margin-bottom: 2px; }
    .dumpy-install-prompt small { color: rgba(255,255,255,.7); }
    .dumpy-install-prompt button, .dumpy-install-help button { border: 0; border-radius: 12px; padding: 10px 14px; color: #071510; background: #4fe0b0; font: 650 14px/1 system-ui,sans-serif; white-space: nowrap; cursor: pointer; }
    .dumpy-install-prompt .dumpy-install-dismiss { padding: 8px; color: rgba(255,255,255,.7); background: transparent; font-weight: 500; }
    .dumpy-install-help { position: fixed; z-index: 2147483647; inset: 0; display: grid; place-items: center; padding: 24px; background: rgba(0,0,0,.62); color: #f5f5f7; font: 16px/1.45 system-ui,sans-serif; }
    .dumpy-install-help > div { width: min(100%,420px); padding: 24px; border: 1px solid rgba(255,255,255,.16); border-radius: 22px; background: #18181c; box-shadow: 0 24px 64px rgba(0,0,0,.5); }
    .dumpy-install-help h2 { margin: 0 0 10px; font-size: 22px; }
    .dumpy-install-help p { margin: 0 0 18px; }
    .dumpy-install-help button { width: 100%; }
    @media (max-width: 480px) { .dumpy-install-prompt { align-items: flex-start; } .dumpy-install-prompt button { padding-inline: 11px; } }
  `;
  document.head.append(style);

  const prompt = document.createElement('aside');
  prompt.className = 'dumpy-install-prompt';
  prompt.setAttribute('aria-label', 'Install Dumpy');
  prompt.innerHTML = '<p><strong>Install Dumpy</strong><small>Open it like an app and use it offline.</small></p><button type="button">Install</button><button class="dumpy-install-dismiss" type="button" aria-label="Dismiss">Later</button>';
  document.body.append(prompt);
  prompt.hidden = true;

  const help = document.createElement('div');
  help.className = 'dumpy-install-help';
  help.hidden = true;
  help.setAttribute('role', 'dialog');
  help.setAttribute('aria-modal', 'true');
  help.innerHTML = '<div><h2>Install Dumpy</h2><p></p><button type="button">Got it</button></div>';
  document.body.append(help);

  const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const isAndroid = /Android/i.test(navigator.userAgent);
  const isMacSafari = /Macintosh/i.test(navigator.userAgent) && /Safari/i.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg/i.test(navigator.userAgent);
  const instruction = isIos
    ? 'Tap Share, choose Add to Home Screen, then tap Add.'
    : isAndroid
      ? 'Open the browser menu (⋮), choose Install app or Add to Home screen, then confirm.'
      : isMacSafari
        ? 'Open File in the menu bar, choose Add to Dock, then confirm.'
        : 'Use the install icon at the right of the address bar, or open the browser menu and choose Install Dumpy.';

  const show = () => {
    if (Date.now() < readDismissedUntil() || standalone) return;
    prompt.hidden = false;
  };
  const hide = () => { prompt.hidden = true; help.hidden = true; };
  const showHelp = () => {
    help.querySelector('p').textContent = instruction;
    help.hidden = false;
  };

  prompt.querySelector('.dumpy-install-dismiss').addEventListener('click', () => {
    try { localStorage.setItem(dismissedKey, String(Date.now() + 7 * 24 * 60 * 60 * 1000)); } catch { /* continue without remembering */ }
    hide();
  });
  prompt.querySelector('button:not(.dumpy-install-dismiss)').addEventListener('click', async () => {
    if (!deferredPrompt) { showHelp(); return; }
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    if (choice.outcome === 'accepted') hide();
  });
  help.querySelector('button').addEventListener('click', () => { help.hidden = true; });
  help.addEventListener('click', event => { if (event.target === help) help.hidden = true; });
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    show();
  });
  window.addEventListener('appinstalled', hide);
  window.setTimeout(show, 1400);
})();
