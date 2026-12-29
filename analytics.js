// Set only IDs verified in JFI's accounts. The tour widget owns its own tags.
(() => {
  const ids = { ga4: '', ads: '', pixel: '' };
  const layer = window.dataLayer = window.dataLayer || [];
  const configured = ids.ga4 || ids.ads || ids.pixel;
  const load = src => {
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = src;
    document.head.append(tag);
  };
  let enabled = false;
  const gtag = function () { layer.push(arguments); };
  const track = (event, data = {}) => {
    layer.push({event, ...data});
    if (!enabled) return;
    if (ids.ga4) gtag('event', event, {...data, send_to: ids.ga4});
    if (ids.ads && event === 'page_view') gtag('event', event, {send_to: ids.ads});
    if (ids.pixel) {
      if (event === 'page_view') window.fbq('track', 'PageView');
      else window.fbq('trackCustom', event, data);
    }
  };
  function enable() {
    if (enabled) return;
    enabled = true;
    if (ids.ga4 || ids.ads) {
      window.gtag = gtag;
      gtag('js', new Date());
      for (const id of [ids.ga4, ids.ads].filter(Boolean)) gtag('config', id, {send_page_view: false});
      load('https://www.googletagmanager.com/gtag/js?id=' + (ids.ga4 || ids.ads));
    }
    if (ids.pixel) {
      const fbq = window.fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      };
      Object.assign(fbq, {queue: [], loaded: true, version: '2.0', push: fbq});
      window._fbq = fbq;
      fbq('init', ids.pixel);
      load('https://connect.facebook.net/en_US/fbevents.js');
    }
  }
  const page = {page_path: location.pathname, page_title: document.title};
  if (configured) {
    let choice;
    try { choice = localStorage.getItem('jfi-measurement'); } catch {}
    if (choice === 'yes') enable();
    const settings = document.createElement('button');
    settings.textContent = 'Privacy choices';
    settings.style.cssText = 'background:#130c20;color:white;padding:10px;border:1px solid #9877b1;cursor:pointer';
    document.querySelector('footer').append(settings);
    const prompt = document.createElement('dialog');
    prompt.style.cssText = 'max-width:min(90vw,420px);padding:24px;color:white;background:#150f20;border:1px solid #9775b1';
    prompt.innerHTML = '<form method="dialog"><strong>Optional measurement</strong><p>Allow JFI to use analytics and advertising cookies from Google and Meta to measure visits and interactions? Change this anytime under Privacy choices.</p><button value="no">Decline</button> <button value="yes">Allow</button></form>';
    document.body.append(prompt);
    settings.onclick = () => { prompt.returnValue = ''; prompt.showModal(); };
    prompt.onclose = () => {
      if (!prompt.returnValue) return;
      try { localStorage.setItem('jfi-measurement', prompt.returnValue); } catch {}
      if (prompt.returnValue === 'yes' && !enabled) { enable(); track('page_view', page); }
      if (prompt.returnValue === 'no' && enabled) location.reload();
    };
    if (!choice) prompt.show();
  }
  track('page_view', page);
  function onScroll() {
    const range = document.documentElement.scrollHeight - innerHeight;
    if (range <= 0 || scrollY < range * 0.9) return;
    removeEventListener('scroll', onScroll);
    track('scroll', {percent_scrolled: 90});
  }
  addEventListener('scroll', onScroll, {passive: true});
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const url = new URL(link.href);
    const shop = url.hostname === 'jfi-shop.fourthwall.com' ||
      (url.origin === location.origin && url.pathname.startsWith('/shop/') && !link.hash);
    const event = shop ? 'shop_click' : link.dataset.event ||
      (url.pathname === '/epk/' ? 'press_kit_click' : '');
    if (event) track(event, {destination: url.protocol === 'mailto:' ? 'email' : url.hostname + url.pathname});
  });
})();
