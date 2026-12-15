import { analytics } from './analytics-config.js';

if (location.hostname === 'pipeghost.co.kr' && /^G-[A-Z0-9]+$/.test(analytics.measurementId)) {
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + analytics.measurementId;
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }

  gtag('js', new Date());
  gtag('config', analytics.measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname,
  });
  document.head.append(tag);

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="tel:"]');
    if (link) gtag('event', 'phone_click', { send_to: analytics.measurementId });
  });
}
