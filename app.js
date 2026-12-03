(() => {
  'use strict';
  const consentKey = 'focus-atlas-consent-v2';
  const gaId = window.FOCUS_ATLAS_GA_ID || '';
  const validId = /^G-[A-Z0-9]+$/.test(gaId);
  const query = new URLSearchParams(location.search);
  const preview = query.get('ab_preview');
  const previewVariant = preview === 'A' || preview === 'B' ? preview : null;
  const blocked = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1' || query.get('fa_internal') === '1' || query.has('ab_preview') || navigator.webdriver === true;
  const allowedSources = ['wechat', 'xiaohongshu', 'linkedin'];
  const rawSource = (query.get('utm_source') || '').toLowerCase();
  const source = allowedSources.includes(rawSource) ? rawSource : 'direct_other';
  const journeyId = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let state = { tracking: false, initialized: false, arrived: false, chart: false, note: false };
  let storedChoice = null;
  try { storedChoice = localStorage.getItem(consentKey); } catch (_) {}
  const experimentId = 'note_cta_v1';
  const variantKey = 'focus-atlas-note-cta-v1';
  let variant = 'A';
  if (previewVariant) variant = previewVariant;
  else if (validId && !blocked) {
    let saved;
    try { if (storedChoice === 'allow') saved = localStorage.getItem(variantKey); } catch (_) {}
    if (saved === 'A' || saved === 'B') variant = saved;
    else {
      const randomValue = window.crypto?.getRandomValues ? window.crypto.getRandomValues(new Uint8Array(1))[0] : Math.floor(Math.random() * 256);
      variant = randomValue % 2 === 0 ? 'A' : 'B';
    }
    if (storedChoice === 'allow') { try { localStorage.setItem(variantKey, variant); } catch (_) {} }
  }
  document.getElementById('note-button-label').textContent = variant === 'B' ? 'Why does the curve flatten?' : 'Read the research note';
  const banner = document.getElementById('consent');
  const status = document.getElementById('privacy-status');
  const setChoice = choice => { try { localStorage.setItem(consentKey, choice); } catch (_) {} };
  function sendEvent(name) {
    if (!state.tracking) return;
    window.gtag('event', name, { journey_id: journeyId, campaign_source: source, experiment_id: experimentId, variant });
  }
  function startAnalytics() {
    if (state.tracking || blocked || !validId) return;
    window[`ga-disable-${gaId}`] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    if (!state.initialized) window.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    if (!state.initialized) {
      window.gtag('js', new Date());
      window.gtag('config', gaId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);
      state.initialized = true;
    }
    state.tracking = true;
    if (!state.arrived) { state.arrived = true; sendEvent('fa_arrival'); }
  }
  function showPrivacy() {
    banner.hidden = false;
    status.textContent = blocked ? 'A privacy or internal-testing signal is active. Analytics will not run in this visit.' : !validId ? 'Analytics is not configured on this site yet; no usage events are sent.' : '';
  }
  document.getElementById('accept').addEventListener('click', () => {
    setChoice('allow');
    if (validId && !blocked) { try { localStorage.setItem(variantKey, variant); } catch (_) {} }
    startAnalytics();
    banner.hidden = true;
  });
  document.getElementById('decline').addEventListener('click', () => {
    setChoice('decline');
    try { localStorage.removeItem(variantKey); } catch (_) {}
    state.tracking = false;
    if (validId) window[`ga-disable-${gaId}`] = true;
    banner.hidden = true;
  });
  document.getElementById('privacy-settings').addEventListener('click', showPrivacy);
  document.getElementById('footer-privacy').addEventListener('click', showPrivacy);
  if (storedChoice === 'allow') startAnalytics();
  else if (storedChoice !== 'decline') showPrivacy();
  const chart = document.getElementById('chart-section');
  const chartButton = document.getElementById('explore-button');
  chartButton.addEventListener('click', () => {
    chart.hidden = false;
    chartButton.setAttribute('aria-expanded', 'true');
    if (state.arrived && !state.chart && state.tracking) { state.chart = true; sendEvent('fa_chart_open'); }
    chart.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  const note = document.getElementById('note-section');
  const noteButton = document.getElementById('note-button');
  noteButton.addEventListener('click', () => {
    note.hidden = false;
    noteButton.setAttribute('aria-expanded', 'true');
    if (state.chart && !state.note && state.tracking) { state.note = true; sendEvent('fa_note_open'); }
    note.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
