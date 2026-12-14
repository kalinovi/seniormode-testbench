/* Inline-SVG-Icons, bewusst abstrakt gehalten wie im Original.
   Keine externe Bibliothek, damit die Anwendung offline läuft. */
const Icons = (() => {
  const P = {
    home:      'M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5',
    payments:  'M3 7h13l-3-3M21 17H8l3 3',
    accounts:  'M3 10 12 4l9 6M5 10v9h14v-9M3 21h18',
    cards:     'M2 6h20v12H2zM2 10h20',
    more:      'M5 12h.01M12 12h.01M19 12h.01',
    scan:      'M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4M7 12h10',
    exchange:  'M4 8h13l-3-3M20 16H7l3 3',
    cardpay:   'M2 7h20v10H2zM2 11h20M16 15h3',
    users:     'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20c0-3 3-5 6-5s6 2 6 5M17 8a2.5 2.5 0 1 0 0-5M18 20c0-2 .5-3.5-1-5',
    pin:       'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
    globe:     'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18',
    shield:    'M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Z',
    qr:        'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z',
    eye: '<circle cx="12" cy="12" r="3"/><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/>',
  lock:      'M6 11h12v9H6zM9 11V7a3 3 0 0 1 6 0v4'
  };
  const svg = (name) => {
    if (!P[name]) return '';
    return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true" focusable="false"><path d="${P[name]}"/></svg>`;
  };
  return { svg, has: n => !!P[n] };
})();
