/* =========================================================
   shows.js — Lady Zen show listings
   Edit ONLY the `shows` array below to add/update/remove shows.
   Drop this file + index.html into your site folder and zip for Cloudflare.
   ========================================================= */

(function () {

  /* ----------------------------------------------------------
     SHOW DATA — edit here
  ---------------------------------------------------------- */
  var shows = [

    {
      img:   'assets/images/shows/juke-joint-three.jpg',
      alt:   'Lady Z & The Juke Joint Three, weekly Saturday residency at Johnny\'s Piano Bar',
      sub:   'Every Saturday · Johnny\'s Piano Bar, San Miguel de Allende',
      title: 'Lady Z & The Juke Joint Three',
      meta: [
        { label: 'When',      value: 'Every Saturday · Show 6:30 PM' },
        { label: 'Venue',     value: "Johnny's Piano Bar · San Miguel de Allende" },
        { label: 'Cover',     value: '$400 MXN' },
        { label: 'Featuring', value: 'Lady Zen · Osmar Aquino · Aaron Romo · Charly de Aguinaga' }
      ],
      desc: 'Lady Zen\'s Saturday night residency at the Piano Bar. Every week, raw, live, and soulful. The Juke Joint Three brings the groove and Lady Zen brings the fire.',
      ctas: [
        { label: 'Reserve Your Spot', href: 'mailto:cantordelanoche@gmail.com?subject=Juke%20Joint%20Three%20Reservation', primary: true },
        { label: 'WhatsApp', href: 'https://wa.me/524151671418', primary: false }
      ]
    },
    /* Add a show by copying the template below.
       Past listings (Stevie Wonder tribute, Rocky Horror auditions)
       were removed Dec 2026.

    {
      img:   'assets/images/shows/FILE.jpg',
      alt:   'Show name, date, venue',
      sub:   'Date · Venue, San Miguel de Allende',
      title: 'Show name',
      meta: [
        { label: 'Date',  value: 'Day, Month DD, YYYY · Doors 6:00 PM' },
        { label: 'Venue', value: 'Venue · Address' }
      ],
      desc: 'One or two sentences about the show.',
      ctas: [
        { label: 'Get Tickets', href: 'https://buytickets.at/ladyzenevents1/EVENTID', primary: true }
      ]
    },
    */

  ];

  /* ----------------------------------------------------------
     RENDERER — no need to edit below this line
  ---------------------------------------------------------- */
  function render() {
    var section = document.getElementById('shows');
    if (!section) return;

    var container = section.querySelector('.container');
    if (!container) return;

    // Shows grid
    var grid = document.createElement('div');
    grid.className = 'shows-grid';
    grid.style.marginTop = '30px';

    shows.forEach(function (s) {
      var metaRows = s.meta.map(function (m) {
        return '<div><strong>' + m.label + ':</strong> ' + m.value + '</div>';
      }).join('');

      var btns = s.ctas.map(function (c) {
        return '<a class="btn ' + (c.primary ? 'primary' : 'ghost') + '" href="' + c.href + '" target="_blank" rel="noopener noreferrer">' + c.label + '</a>';
      }).join('');

      var article = document.createElement('article');
      article.className = 'card';
      article.innerHTML =
        '<img src="' + s.img + '" alt="' + s.alt + '">' +
        '<div class="card-body">' +
          '<p class="show-sub">' + s.sub + '</p>' +
          '<h3 class="show-title">' + s.title + '</h3>' +
          '<div class="show-meta">' +
            metaRows +
            '<div style="margin-top:10px;color:var(--muted);font-style:italic;font-family:var(--serif);font-size:1.02rem">' + s.desc + '</div>' +
          '</div>' +
          '<div class="btn-row">' + btns + '</div>' +
        '</div>';

      grid.appendChild(article);
    });

    if (shows.length) {
      container.appendChild(grid);
    } else {
      var empty = document.createElement('div');
      empty.className = 'shows-empty';
      empty.innerHTML =
        '<p class="t">New dates are on the way.</p>' +
        '<p>Join the list to hear first when tickets go on sale, or bring Lady Zen to your own stage.</p>' +
        '<div class="btn-row" style="justify-content:center">' +
          '<a class="btn primary" href="https://forms.gle/vQsiu2TUiRXCTkfP8" target="_blank" rel="noopener noreferrer">Join the Mailing List</a>' +
          '<a class="btn ghost" href="#book">Book Lady Zen</a>' +
        '</div>';
      container.appendChild(empty);
      return;
    }

    // Bay Area / follow note
    var note = document.createElement('div');
    note.className = 'bay-area-note';
    note.innerHTML =
      '<p class="bay-area-note-title">Lady Zen is performing in San Miguel de Allende and beyond — more shows coming soon.</p>' +
      '<p class="bay-area-note-sub">Follow on Facebook for upcoming concerts, collaborations, and pop-up performances.</p>' +
      '<a class="btn primary" href="https://www.facebook.com/theladyzen" target="_blank" rel="noopener noreferrer" style="display:inline-flex">Follow Lady Zen on Facebook →</a>';

    container.appendChild(note);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }

})();
