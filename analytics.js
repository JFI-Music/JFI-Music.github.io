// JFI Music web stream. The tour widget has its own unrelated tags.
(() => {
  const id = 'G-WZVDNK1MG0';
  const key = 'jfi-measurement';
  const layer = window.dataLayer = window.dataLayer || [];
  const page = {page_path: location.pathname, page_title: document.title};
  let enabled = false;
  let choice;
  try { choice = localStorage.getItem(key); } catch {}

  function gtag() { layer.push(arguments); }

  function enable() {
    if (enabled) return;
    enabled = true;
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    // Preserve consented visits as fans move from JFI to the merch store.
    gtag('set', 'linker', {domains: ['jfi-shop.fourthwall.com']});
    gtag('js', new Date());
    // The Google tag supplies the single page view on configuration.
    gtag('config', id, {
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }

  // No Google Analytics script, cookies or event requests before a visitor opts in.
  const styles = document.createElement('style');
  styles.textContent = `
    .jfi-privacy, .jfi-consent button {font:500 13px/1.4 Montserrat,Arial,sans-serif;cursor:pointer}
    .jfi-privacy {background:none;border:0;text-decoration:underline;text-underline-offset:4px;color:#dbcaf5;padding:12px}
    .jfi-consent {position:fixed;z-index:110;inset:auto 16px 16px auto;margin:0;
      width:min(360px,calc(100vw - 32px));max-height:85svh;overflow:auto;
      border:1px solid #a07ace87;border-radius:18px;background:#100b19;color:#fff;
      padding:18px;box-sizing:border-box;box-shadow:0 8px 45px #000a;text-align:left;
      font:400 14px/1.5 Montserrat,Arial,sans-serif;letter-spacing:normal;text-transform:none}
    .jfi-consent p {font:inherit;color:#e3dbed;margin:0 0 14px}
    .jfi-consent form {display:flex;gap:12px}
    .jfi-consent button {flex:1;background:#291b39;color:#fff;border:1px solid #ae86df;
      padding:10px;border-radius:30px;min-height:42px}
    @media(max-height:550px) and (min-width:600px) {
      .jfi-consent[open] {display:flex;align-items:center;gap:14px;inset:auto 10px 8px auto;
        width:min(560px,calc(100vw - 20px));padding:10px;font-size:12px}
      .jfi-consent[open] p {margin:0}
      .jfi-consent form {flex:0 0 228px}
      .jfi-consent button {white-space:nowrap;font-size:12px}
    }
    .jfi-consent button:hover,.jfi-consent button:focus-visible {background:#493365}
    @media(max-width:700px) { .jfi-consent {inset:auto 8px 8px auto;width:calc(100vw - 16px);padding:12px;font-size:12px}
      .jfi-consent p {margin-bottom:8px} }
  `;
  document.head.append(styles);
  const settings = document.createElement('button');
  settings.className = 'jfi-privacy';
  settings.textContent = 'Privacy choices';
  document.querySelector('footer').append(settings);
  const prompt = document.createElement('dialog');
  prompt.className = 'jfi-consent';
  prompt.setAttribute('aria-label', 'Optional website analytics');
  prompt.innerHTML = '<p>Allow Google Analytics cookies to measure visits, clicks and merch purchases across JFI and our Fourthwall shop?</p><form method="dialog"><button value="no">Decline</button><button value="yes">Allow analytics</button></form>';
  document.body.append(prompt);
  settings.onclick = () => {
    if (!prompt.open) { prompt.returnValue = ''; prompt.showModal(); }
    else prompt.querySelector('button').focus();
  };
  prompt.onclose = () => {
    const decision = prompt.returnValue;
    if (!decision) return;
    try { localStorage.setItem(key, decision); } catch {}
    if (decision === 'yes') enable();
    else if (enabled) {
      enabled = false;
      window['ga-disable-' + id] = true;
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (name !== '_ga' && name !== '_ga_' + id.slice(2)) continue;
        for (const scope of ['', ';Domain=jfimusic.com']) {
          document.cookie = name + '=;Max-Age=0;Path=/' + scope;
        }
      }
      location.reload();
    }
  };
  layer.push({event: 'page_view', ...page});
  if (choice === 'yes') enable();
  else if (choice !== 'no') prompt.show();

  // Keep the local scroll signal. GA4 enhanced measurement sends its own scroll event.
  function onScroll() {
    const height = document.documentElement.scrollHeight;
    if (height <= innerHeight || scrollY + innerHeight < height * 0.9) return;
    removeEventListener('scroll', onScroll);
    layer.push({event: 'scroll', percent_scrolled: 90});
  }
  addEventListener('scroll', onScroll, {passive: true});
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const url = new URL(link.href);
    const storefront = url.hostname === 'jfi-shop.fourthwall.com';
    // If Google didn't link the session on mousedown, identify the JFI referral.
    if (enabled && storefront && !url.searchParams.has('_gl') && !url.searchParams.has('utm_source')) {
      url.searchParams.set('utm_source', 'jfimusic.com');
      url.searchParams.set('utm_medium', 'referral');
      url.searchParams.set('utm_campaign', 'jfi_merch');
      url.searchParams.set('utm_content', location.pathname);
      link.href = url.href;
    }
    const shop = storefront ||
      (url.origin === location.origin && url.pathname.startsWith('/shop/') && !link.hash);
    const event = shop ? 'shop_click' : link.dataset.event ||
      (url.pathname === '/epk/' ? 'press_kit_click' :
        url.pathname.startsWith('/releases/') ? 'release_click' : '');
    if (!event) return;
    const destination = url.protocol === 'mailto:' ? 'email' : url.hostname + url.pathname;
    layer.push({event, destination});
    if (enabled) gtag('event', event, {destination, send_to: id});
  });
})();
