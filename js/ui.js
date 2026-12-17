/* EWI — shared UI layer: notifications, profile menu, home cards, link handling */
(function () {
  'use strict';

  var STUDENT = {
    name: 'ALI AHMED ALI ABDULAZIZ AL-FADHLI',
    short: 'ALI AHMED ALI ABDULA..',
    id: '220513095',
    dept: 'Software Engineering',
    gpa: '2.48'
  };

  /* ---------- notifications ---------- */
  var NOTIFS = [
    { id: 'n01', kind: 'news',   text: 'New News: Final Exam Schedule — 2026-2027 Fall Semester', date: '01.12.2026 09:15' },
    { id: 'n02', kind: 'warn',   text: 'Attendance notice: your absence in DISCRETE MATHEMATICS reached %20 (limit %30).', date: '24.11.2026 17:00' },
    { id: 'n03', kind: 'result', text: 'Your Midterm exam result for your NUMERICAL ANALYSIS course has been published.', date: '18.11.2026 09:41' },
    { id: 'n04', kind: 'result', text: 'Your Midterm exam result for your DISCRETE MATHEMATICS course has been published.', date: '16.11.2026 10:12' },
    { id: 'n05', kind: 'result', text: 'Your Midterm exam result for your SOFTWARE CONSTRUCTION course has been published.', date: '13.11.2026 14:05' },
    { id: 'n06', kind: 'result', text: 'Your Midterm exam result for your TECHNICAL REPORT WRITING course has been published.', date: '11.11.2026 11:32' },
    { id: 'n07', kind: 'news',   text: 'New News: Regarding Double Major and Minor Applications for the 2025-2026 Spring Semester', date: '29.01.2026 16:39' },
    { id: 'n08', kind: 'result', text: 'Your Final exam result for your DIFFERENTIAL AND INTEGRAL MATHEMATICS I course has been published.', date: '19.01.2026 14:38' },
    { id: 'n09', kind: 'news',   text: 'New News: Make-up Exam Schedule is Out Now', date: '13.01.2026 16:54' },
    { id: 'n10', kind: 'news',   text: 'New News: Final Approval of Your Course and Section Choices', date: '30.09.2025 15:02' }
  ];
  // already-read before first launch (older items)
  var DEFAULT_READ = ['n05', 'n06', 'n07', 'n08', 'n09', 'n10'];

  function readList() {
    try {
      var raw = localStorage.getItem('ewi_read_notifs');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return DEFAULT_READ.slice();
  }
  function saveReadList(list) {
    try { localStorage.setItem('ewi_read_notifs', JSON.stringify(list)); } catch (e) {}
  }
  function markRead(id) {
    var list = readList();
    if (list.indexOf(id) === -1) { list.push(id); saveReadList(list); }
  }
  function unreadCount() {
    var list = readList();
    return NOTIFS.filter(function (n) { return list.indexOf(n.id) === -1; }).length;
  }
  function notifIcon(n) {
    // use the template's own pastel icon palette (yoo-icon-color1..3)
    if (n.kind === 'result') return { icon: 'spellcheck', cls: 'yoo-icon-color2', hex: '#34c759' };
    if (n.kind === 'warn')   return { icon: 'warning_amber', cls: 'yoo-icon-color1', hex: '#ff3b30' };
    return { icon: 'volume_up', cls: 'yoo-icon-color3', hex: '#007aff' };
  }
  function notifTarget(n) {
    if (n.kind === 'result') return 'exam_results.html';
    if (n.kind === 'warn') return 'absences.html';
    return 'notifications.html';
  }

  function renderBell() {
    var lists = document.querySelectorAll('.yoo-notify-dropdown .yoo-nofify-list');
    if (!lists.length) return;
    var read = readList();
    var top = NOTIFS.slice(0, 5);
    lists.forEach(function (ul) {
      ul.innerHTML = top.map(function (n) {
        var ic = notifIcon(n);
        var isUnread = read.indexOf(n.id) === -1;
        return '<li><a href="' + notifTarget(n) + '" class="yoo-nofify-list-in" data-ewi-notif="' + n.id + '"' + (isUnread ? ' style="font-weight:700;"' : '') + '>' +
          '<div class="yoo-nofify-icon ' + ic.cls + '"><i class="material-icons-outlined">' + ic.icon + '</i></div>' +
          '<div class="yoo-nofify-text"><h3 class="yoo-nofify-text-head">' + n.text + '</h3><span class="yoo-notify-time">' + n.date + '</span></div>' +
          '</a></li>';
      }).join('');
    });
    // badge
    var count = unreadCount();
    document.querySelectorAll('.yoo-notice-area .yoo-ex-nav-label').forEach(function (b) {
      b.textContent = count;
      b.style.display = count > 0 ? '' : 'none';
    });
    // mark-all-read link
    document.querySelectorAll('.yoo-notify-dropdown .yoo-nofify-title-right a').forEach(function (a) {
      a.setAttribute('href', '#');
      a.onclick = function (e) {
        e.preventDefault();
        saveReadList(NOTIFS.map(function (n) { return n.id; }));
        renderBell();
      };
    });
    // mark single as read on click (navigation continues)
    document.querySelectorAll('.yoo-notify-dropdown a[data-ewi-notif]').forEach(function (a) {
      a.addEventListener('click', function () { markRead(a.getAttribute('data-ewi-notif')); });
    });
  }

  /* ---------- profile dropdown ---------- */
  function renderProfile() {
    document.querySelectorAll('.yoo-profile-nav .yoo-dropdown').forEach(function (ul) {
      var img = ul.closest('.yoo-toggle-body').querySelector('.yoo-profile-nav-img img');
      var src = img ? img.getAttribute('src') : '';
      ul.innerHTML =
        '<li class="ewi-profile-head">' +
          '<img src="' + src + '" alt="">' +
          '<div><h4>' + STUDENT.name + '</h4>' +
          '<div>' + STUDENT.dept + ' &middot; ID ' + STUDENT.id + '</div>' +
          '<div>GPA ' + STUDENT.gpa + ' &middot; Advisor approved</div></div>' +
        '</li>' +
        '<li><a href="my_courses.html">My Courses</a></li>' +
        '<li><a href="exam_results.html">Exam Results</a></li>' +
        '<li><a href="absences.html">Absences</a></li>' +
        '<li><a href="transcript.html">Transcript</a></li>' +
        '<li><a href="notifications.html">Notifications</a></li>';
      var li = document.createElement('li');
      li.innerHTML = '<a href="#" data-ewi-logout>Logout</a>';
      ul.appendChild(li);
    });
  }

  /* ---------- home cards ---------- */
  var WEEK_PLAN = {
    1: [ // Monday
      { code: 'SWE216', name: 'SOFTWARE CONSTRUCTION', time: '09:00–11:30', room: 'MAHMUTBEY TECHNOLOGY CAMPUS / A403' },
      { code: 'MATH317', name: 'NUMERICAL ANALYSIS', time: '12:30–15:00', room: 'MAHMUTBEY TECHNOLOGY CAMPUS / D601' }
    ],
    3: [ // Wednesday
      { code: 'SWE204', name: 'TECHNICAL REPORT WRITING', time: '09:00–11:30', room: 'ONLINE' },
      { code: 'MATH211', name: 'DISCRETE MATHEMATICS', time: '12:30–15:00', room: 'MAHMUTBEY TECHNOLOGY CAMPUS / A201' }
    ],
    4: [ // Thursday
      { code: 'SWE301', name: 'SOFTWARE ENGINEERING PRACTICE II', time: '11:00–13:30', room: 'MAHMUTBEY TECHNOLOGY CAMPUS / A403' },
      { code: 'MATH317', name: 'NUMERICAL ANALYSIS (Problem Session)', time: '13:45–15:00', room: 'MAHMUTBEY TECHNOLOGY CAMPUS / D601' }
    ]
  };
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var UPCOMING_EXAMS = [
    { code: 'SWE216', name: 'SOFTWARE CONSTRUCTION', date: '25.12.2026 09:30' },
    { code: 'SWE204', name: 'TECHNICAL REPORT WRITING', date: '28.12.2026 09:30' },
    { code: 'MATH211', name: 'DISCRETE MATHEMATICS', date: '06.01.2027 09:30' },
    { code: 'MATH317', name: 'NUMERICAL ANALYSIS', date: '08.01.2027 09:30' }
  ];

  function renderHomeCards() {
    var statsRow = document.querySelector('.stat-row');
    if (!statsRow) return; // not the home page
    var today = new Date();
    var day = today.getDay();
    var dd = String(today.getDate()).padStart(2, '0');
    var mm = String(today.getMonth() + 1).padStart(2, '0');
    var dateStr = dd + '.' + mm + '.' + today.getFullYear();
    var lessons = WEEK_PLAN[day] || [];

    var lessonRows = lessons.length
      ? lessons.map(function (l) {
          return '<div class="row mt-0 mb-0 dp-row" style="border-bottom:1px solid #DEDEDE;">' +
            '<div class="col-md-8 mt-2 mt-md-2"><span class="course-code">' + l.code + '</span> ' + l.name + '</div>' +
            '<div class="col-md-4 mt-0 mt-md-2"><span class="sched-time">' + l.time + '</span><br><span class="exam-date">' + l.room + '</span></div></div>';
        }).join('')
      : '<div style="color:#888;padding:10px 2px;">No classes today. Next lectures: ' + nextDayName(day) + '.</div>';

    var examRows = UPCOMING_EXAMS.map(function (x) {
      return '<div class="row mt-0 mb-0 dp-row" style="border-bottom:1px solid #DEDEDE;">' +
        '<div class="col-md-8 mt-2 mt-md-2"><span class="course-code">' + x.code + '</span> ' + x.name + '</div>' +
        '<div class="col-md-4 mt-0 mt-md-2" style="color:#333;font-weight:600;">' + x.date + '</div></div>';
    }).join('');

    var read = readList();
    var notifRows = NOTIFS.slice(0, 5).map(function (n) {
      var ic = notifIcon(n);
      var isUnread = read.indexOf(n.id) === -1;
      return '<a href="' + notifTarget(n) + '" data-ewi-notif="' + n.id + '" style="display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #eee;padding:9px 2px;color:inherit;' + (isUnread ? 'font-weight:700;' : '') + '">' +
        '<span><i class="material-icons-outlined" style="font-size:16px;vertical-align:-3px;color:' + ic.hex + ';margin-right:6px;">' + ic.icon + '</i>' + n.text + '</span>' +
        '<span style="color:#999;font-size:.8rem;white-space:nowrap;">' + n.date + '</span></a>';
    }).join('');

    var html =
      '<div class="row">' +
        '<div class="col-lg-6"><div class="yoo-card yoo-style1">' +
          '<div class="yoo-card-heading"><div class="yoo-card-heading-left"><h2 class="yoo-card-title">Today\u2019s Schedule</h2></div>' +
          '<div class="yoo-card-heading-right"><span style="color:#888;font-size:.85rem;">' + DAY_NAMES[day] + ', ' + dateStr + '</span></div></div>' +
          '<div class="yoo-card-body">' + lessonRows + '</div>' +
        '</div></div>' +
        '<div class="col-lg-6"><div class="yoo-card yoo-style1">' +
          '<div class="yoo-card-heading"><div class="yoo-card-heading-left"><h2 class="yoo-card-title">Upcoming Final Exams</h2></div>' +
          '<div class="yoo-card-heading-right"><a class="yoo-btn yoo-style1 yoo-small" href="schedules.html">Details</a></div></div>' +
          '<div class="yoo-card-body">' + examRows + '</div>' +
        '</div></div>' +
      '</div>' +
      '<div class="yoo-height-b30 yoo-height-lg-b30"></div>' +
      '<div class="row"><div class="col-lg-12"><div class="yoo-card yoo-style1">' +
        '<div class="yoo-card-heading"><div class="yoo-card-heading-left"><h2 class="yoo-card-title">Recent Notifications</h2></div>' +
        '<div class="yoo-card-heading-right"><a class="yoo-btn yoo-style1 yoo-small" href="notifications.html">View All</a></div></div>' +
        '<div class="yoo-card-body">' + notifRows + '</div>' +
      '</div></div></div>' +
      '<div class="yoo-height-b30 yoo-height-lg-b30"></div>';

    statsRow.insertAdjacentHTML('afterend', html);
  }

  function nextDayName(day) {
    for (var i = 1; i <= 7; i++) {
      var d = (day + i) % 7;
      if (WEEK_PLAN[d]) return DAY_NAMES[d];
    }
    return '';
  }

  /* ---------- external portal links: modal instead of dead navigation ---------- */
  function ensurePortalModal() {
    if (document.getElementById('ewiPortalModal')) return;
    var m = document.createElement('div');
    m.className = 'modal fade';
    m.id = 'ewiPortalModal';
    m.innerHTML =
      '<div class="modal-dialog modal-dialog-centered" role="document"><div class="modal-content">' +
      '<div class="modal-header"><h5 class="modal-title">University EWI Portal</h5>' +
      '<button type="button" class="close" data-dismiss="modal"><span>&times;</span></button></div>' +
      '<div class="modal-body"><p>This section opens in the live university portal.</p>' +
      '<p style="word-break:break-all;color:#888;font-size:.8rem;" id="ewiPortalUrl"></p></div>' +
      '<div class="modal-footer">' +
      '<button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>' +
      '<button type="button" class="btn btn-primary" id="ewiPortalOpen">Open EWI Portal</button>' +
      '</div></div></div>';
    document.body.appendChild(m);
    m.querySelector('#ewiPortalOpen').addEventListener('click', function () {
      var url = m.querySelector('#ewiPortalUrl').textContent;
      if (url) window.open(url, '_blank');
    });
  }
  function showPortalModal(url) {
    ensurePortalModal();
    document.getElementById('ewiPortalUrl').textContent = url;
    window.jQuery('#ewiPortalModal').modal('show');
  }
  function interceptPortalLinks() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('a[href*="ewi.altinbas.edu.tr"], [onclick*="ewi.altinbas.edu.tr"], tr[onclick*="window.location"]');
      if (!el) return;
      var url = el.getAttribute('href') || '';
      if (!url) {
        var oc = el.getAttribute('onclick') || '';
        var m = oc.match(/https?:\/\/[^'"]+/);
        if (m) url = m[0];
        else {
          var m2 = oc.match(/window\.location\s*=\s*'([^']+)'/);
          if (m2) url = m2[1];
        }
      }
      if (!url || url.indexOf('http') !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      showPortalModal(url);
    }, true);
  }

  /* ---------- boot ---------- */
  function boot() {
    renderBell();
    renderProfile();
    renderHomeCards();
    interceptPortalLinks();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
