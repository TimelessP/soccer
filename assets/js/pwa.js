// Registers the service worker and applies updates as soon as they arrive.
// Keys and message types carry a "soccer" prefix: IdleGames lives on the same origin (timelessp.github.io),
// so localStorage and Cache Storage are shared with it.
const VERSION_KEY = 'soccer-sw-version';
const NOTIFIED_KEY = 'soccer-last-notified-version';
const versionModulePromise = import(`./version.js?cache-bust=${Date.now().toString(36)}`).catch(() => ({}));

function notice(message, ms = 5000) {
  if (document.getElementById('soccer-update-notice')) return;
  const el = document.createElement('div');
  el.id = 'soccer-update-notice';
  el.textContent = message;
  Object.assign(el.style, {
    position: 'fixed', left: '50%', bottom: '20px', transform: 'translateX(-50%)', zIndex: 100000,
    background: 'rgba(0,0,0,.85)', color: '#fff', padding: '10px 16px', borderRadius: '8px',
    font: '14px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', boxShadow: '0 6px 24px rgba(0,0,0,.4)',
    transition: 'opacity .3s ease',
  });
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 350); }, ms);
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const { APP_VERSION } = await versionModulePromise;
      const url = new URL('./sw.js', window.location.href);
      if (APP_VERSION) url.searchParams.set('version', APP_VERSION);
      // sw.js only exists in a build (dist/): running from the sources there is nothing to register
      const head = await fetch(url, { method: 'HEAD', cache: 'no-store' }).catch(() => null);
      if (!head || !head.ok) { console.info('Soccer: no service worker here, so no offline play.'); return; }
      const registration = await navigator.serviceWorker.register(url, { scope: './', updateViaCache: 'none' });
      const apply = (worker) => { if (worker) worker.postMessage({ type: 'soccer-skip-waiting' }); };
      const track = (worker) => worker && worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) apply(worker);
      });
      if (registration.waiting) apply(registration.waiting);
      track(registration.installing);
      registration.addEventListener('updatefound', () => track(registration.installing));
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'soccer-sw-version') {
          try { localStorage.setItem(VERSION_KEY, event.data.appVersion || 'unknown'); } catch { }
        }
      });
      try {
        const v = localStorage.getItem(VERSION_KEY);
        if (v && v !== localStorage.getItem(NOTIFIED_KEY)) { notice('Procedural Cup Final updated'); localStorage.setItem(NOTIFIED_KEY, v); }
      } catch { }
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    } catch (error) {
      console.error('Soccer: service worker registration failed', error);
    }
  });
}

// A launch from the OS opens the URL it was given, not always start_url
if ('launchQueue' in window && typeof window.launchQueue.setConsumer === 'function') {
  window.launchQueue.setConsumer((params) => {
    const target = params?.targetURL;
    if (target && target !== window.location.href) window.location.href = target;
  });
}
