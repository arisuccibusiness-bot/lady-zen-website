/* =========================================================
   shows.js — Lady Zen upcoming shows + popup
   1. Ticket Tailor events load automatically (Netlify function /.netlify/functions/shows).
   2. Add shows NOT sold on Ticket Tailor (residencies, door-only nights) to `manualShows`.
   3. A "See all events" Ticket Tailor card always shows last.
   ========================================================= */

(function () {

  var BOX_OFFICE = 'https://www.tickettailor.com/events/ladyzenevents1';

  /* ----------------------------------------------------------
     MANUAL SHOWS — edit here (not on Ticket Tailor)
  ---------------------------------------------------------- */
  var manualShows = [
    {
      img:   'assets/images/shows/juke-joint-three.jpg',
      alt:   'Lady Z & The Juke Joint Three, weekly Saturday residency at Johnny\'s Piano Bar',
      pos:   'center 22%',   // which part of the image to show in the wide card
      when:  'Every Saturday · 6:30 PM',
      title: 'Lady Z & The Juke Joint Three',
      venue: "Johnny's Piano Bar · San Miguel de Allende",
      desc:  'Lady Zen\'s Saturday night residency. Raw, live, and soulful, with Osmar Aquino, Aaron Romo, and Charly de Aguinaga. Cover $400 MXN.',
      cta:   { label: 'Reserve Your Spot', href: 'mailto:cantordelanoche@gmail.com?subject=Juke%20Joint%20Three%20Reservation' },
      cta2:  { label: 'WhatsApp', href: 'https://wa.me/524151671418' }
    }
    /* Template:
    ,{
      img: 'assets/images/shows/FILE.jpg', alt: 'Show name',
      when: 'Fri, Jan 16 · 7:00 PM', title: 'Show name', venue: 'Venue · San Miguel de Allende',
      desc: 'One or two sentences.',
      cta: { label: 'Get Tickets', href: 'https://...' }
    }
    */
  ];

  /* ----------------------------------------------------------
     No need to edit below this line
  ---------------------------------------------------------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(label, href, primary) {
    var a = el('a', 'btn ' + (primary ? 'primary' : 'ghost'), label);
    a.href = href;
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }
  function fmtDate(iso, fallback) {
    try {
      var d = new Date(iso);
      return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'America/Mexico_City' }) +
        ' · ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Mexico_City' });
    } catch (e) { return fallback || ''; }
  }

  // Normalize both sources into one card shape
  function fromTT(e) {
    return {
      img: e.image, alt: e.name, title: e.name, venue: e.venue,
      when: fmtDate(e.start, e.startFormatted) + (e.dates > 1 ? ' · ' + e.dates + ' dates' : ''),
      desc: '',
      cta: { label: e.onSale ? 'Get Tickets' : 'Details', href: e.url }
    };
  }

  function card(s) {
    var art = el('article', 'card show-card');
    if (s.img) { var img = el('img'); img.src = s.img; img.alt = s.alt || s.title; img.loading = 'lazy'; if (s.pos) img.style.objectPosition = s.pos; art.appendChild(img); }
    var body = el('div', 'card-body');
    body.appendChild(el('p', 'show-sub', s.when));
    body.appendChild(el('h3', 'show-title', s.title));
    var meta = el('div', 'show-meta');
    if (s.venue) meta.appendChild(el('div', null, s.venue));
    if (s.desc) meta.appendChild(el('div', 'show-desc', s.desc));
    body.appendChild(meta);
    var row = el('div', 'btn-row');
    row.appendChild(btn(s.cta.label, s.cta.href, true));
    if (s.cta2) row.appendChild(btn(s.cta2.label, s.cta2.href, false));
    body.appendChild(row);
    art.appendChild(body);
    return art;
  }

  function boxOfficeCard() {
    var art = el('article', 'card show-card box-office');
    var body = el('div', 'card-body');
    body.appendChild(el('p', 'show-sub', 'Lady Zen Events'));
    body.appendChild(el('h3', 'show-title', 'Every upcoming show, in one place.'));
    body.appendChild(el('div', 'show-meta', 'Tickets for all Lady Zen productions are sold through our Ticket Tailor box office. New dates appear there first.'));
    var row = el('div', 'btn-row');
    row.appendChild(btn('See All Events', BOX_OFFICE, true));
    row.appendChild(btn('Join the List', 'https://forms.gle/vQsiu2TUiRXCTkfP8', false));
    body.appendChild(row);
    art.appendChild(body);
    return art;
  }

  function loadTT() {
    if (!window.fetch) return Promise.resolve([]);
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 5000);
    return fetch('/.netlify/functions/shows', ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { return r.ok ? r.json() : { events: [] }; })
      .then(function (j) { clearTimeout(t); if (j.boxOffice) BOX_OFFICE = j.boxOffice; return (j.events || []).map(fromTT); })
      .catch(function () { clearTimeout(t); return []; });
  }

  function renderSection(list) {
    var section = document.getElementById('shows');
    var container = section && section.querySelector('.container');
    if (!container) return;
    var grid = el('div', 'shows-grid');
    grid.style.marginTop = '30px';
    list.forEach(function (s) { grid.appendChild(card(s)); });
    grid.appendChild(boxOfficeCard());
    container.appendChild(grid);
  }

  /* Popup: once per browser session, a few seconds after load */
  function popup(list) {
    var KEY = 'ladyzen_shows_popup_seen';
    try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}
    var overlay = document.getElementById('showsOverlay');
    if (!overlay) return;
    var slot = overlay.querySelector('.popup-list');
    list.slice(0, 3).forEach(function (s) {
      var row = el('a', 'popup-show');
      row.href = s.cta.href;
      if (/^https?:/.test(s.cta.href)) { row.target = '_blank'; row.rel = 'noopener noreferrer'; }
      if (s.img) { var i = el('img'); i.src = s.img; i.alt = ''; row.appendChild(i); }
      var txt = el('div');
      txt.appendChild(el('strong', null, s.title));
      txt.appendChild(el('span', null, s.when + (s.venue ? ' · ' + s.venue : '')));
      row.appendChild(txt);
      slot.appendChild(row);
    });
    overlay.querySelector('.popup-all').href = BOX_OFFICE;
    function close() {
      overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true');
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    }
    overlay.addEventListener('click', function (e) { if (e.target === overlay || e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    overlay.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }); });
    setTimeout(function () { overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false'); }, 3500);
  }

  function init() {
    loadTT().then(function (tt) {
      var list = tt.concat(manualShows);
      renderSection(list);
      popup(list);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
