/* =====================================================================
   NICO & BADETTE — SITE SCRIPT
   Guest list and RSVP settings live in guest-list.js.
   ===================================================================== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Opening envelope ---------- */
  const opening = $('opening');
  const envelope = $('envelope');
  let opened = false;

  /* ---------- Our song: official YouTube video, controlled by the floating button ---------- */
  const music = (function () {
    const host = $('ytPlayer');
    const wrap = $('music');
    const btn = $('musicBtn');
    if (!host || !wrap || !btn) return { start() {} };
    const videoId = host.dataset.video;
    const name = (host.dataset.title || 'ang awit') + (host.dataset.artist ? ' ni ' + host.dataset.artist : '');
    // Only play part of the song (seconds). data-end="0" or missing = play to the end.
    const clipStart = parseFloat(host.dataset.start) || 0;
    const clipEnd = parseFloat(host.dataset.end) || 0;
    const VOLUME = 70;
    const FADE = 3; // seconds of fade-out before looping back
    let player = null;
    let ready = false;
    let wantPlay = false;
    let watch = null;

    // Vintage record player in the "Ang Aming Awit" section (spins while the song plays)
    const deck = $('turntable');
    const deckBtn = $('ttBtn');
    const deckRecord = $('ttRecord');
    const deckHint = $('ttHint');

    function setPlaying(on) {
      wrap.classList.toggle('playing', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', (on ? 'I-pause ang ' : 'I-play ang ') + name);
      if (deck) {
        deck.classList.toggle('playing', on);
        deckBtn.setAttribute('aria-pressed', String(on));
        deckBtn.setAttribute('aria-label', (on ? 'I-pause ang ' : 'I-play ang ') + name);
        deckHint.textContent = on ? 'Tumutugtog · Palagi' : 'Pindutin ang plaka upang tumugtog';
      }
    }

    function restart() {
      player.seekTo(clipStart, true);
      player.setVolume(VOLUME);
      player.playVideo();
    }

    // While playing, fade out near the end of the clip and jump back to its start.
    function watchClip(on) {
      clearInterval(watch);
      if (!on || !clipEnd) return;
      watch = setInterval(function () {
        const t = player.getCurrentTime();
        if (t >= clipEnd || t < clipStart - 1) { restart(); return; }
        const left = clipEnd - t;
        player.setVolume(left < FADE ? Math.max(0, Math.round(VOLUME * left / FADE)) : VOLUME);
      }, 200);
    }

    window.onYouTubeIframeAPIReady = function () {
      player = new YT.Player(host, {
        videoId: videoId,
        width: '100%',
        height: '100%',
        playerVars: { rel: 0, playsinline: 1, modestbranding: 1, start: Math.floor(clipStart) },
        events: {
          onReady: function () {
            ready = true;
            player.setVolume(VOLUME);
            if (wantPlay) player.playVideo();
          },
          onStateChange: function (e) {
            const playing = e.data === YT.PlayerState.PLAYING || e.data === YT.PlayerState.BUFFERING;
            setPlaying(playing);
            watchClip(e.data === YT.PlayerState.PLAYING);
            if (e.data === YT.PlayerState.ENDED) restart(); // loop
          },
        },
      });
    };
    const api = document.createElement('script');
    api.src = 'https://www.youtube.com/iframe_api';
    api.async = true;
    document.head.appendChild(api);

    function toggle() {
      wrap.hidden = false;
      if (!ready) { wantPlay = !wantPlay; setPlaying(wantPlay); return; }
      const st = player.getPlayerState();
      if (st === YT.PlayerState.PLAYING || st === YT.PlayerState.BUFFERING) player.pauseVideo();
      else player.playVideo();
    }
    btn.addEventListener('click', toggle);
    if (deckBtn) deckBtn.addEventListener('click', toggle);
    if (deckRecord) deckRecord.addEventListener('click', toggle);

    return {
      start: function () {
        wrap.hidden = false;
        if (ready) player.playVideo(); else wantPlay = true;
      },
    };
  })();

  /* ---------- Prenup film: muted loop that plays only while it is on screen ---------- */
  (function () {
    const film = $('film');
    if (!film) return;
    film.muted = true;
    film.defaultMuted = true;
    const play = () => { const p = film.play(); if (p && p.catch) p.catch(() => {}); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => entries.forEach((e) => (e.isIntersecting ? play() : film.pause())), { threshold: 0.2 }).observe(film);
    } else play();
    // some phones (battery saver) block autoplay until the first tap anywhere
    document.addEventListener('touchstart', play, { once: true, passive: true });
    document.addEventListener('click', play, { once: true });
  })();

  function openInvitation() {
    if (opened) return;
    opened = true;
    music.start(); // started inside the tap, so browsers allow sound
    envelope.classList.add('open');
    setTimeout(() => {
      opening.classList.add('hidden');
      document.body.classList.remove('locked');
      startPetals();
    }, reduceMotion ? 0 : 2600);
  }
  envelope.addEventListener('click', openInvitation);
  $('openInvitation').addEventListener('click', openInvitation);

  /* ---------- Falling petals ---------- */
  function startPetals() {
    if (reduceMotion) return;
    const box = $('petals');
    const count = window.innerWidth < 600 ? 10 : 16;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      const size = 8 + Math.random() * 9;
      p.style.left = Math.random() * 100 + 'vw';
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.opacity = (0.35 + Math.random() * 0.45).toFixed(2);
      p.style.animationDuration = 11 + Math.random() * 10 + 's';
      p.style.animationDelay = -Math.random() * 20 + 's';
      box.appendChild(p);
    }
  }

  /* ---------- Countdown ---------- */
  const weddingTime = new Date('2027-01-23T16:00:00+08:00').getTime();
  const pad = (n, l) => String(n).padStart(l, '0');
  function tick() {
    let diff = Math.max(0, weddingTime - Date.now());
    const d = Math.floor(diff / 86400000); diff %= 86400000;
    const h = Math.floor(diff / 3600000); diff %= 3600000;
    const m = Math.floor(diff / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    $('days').textContent = pad(d, 3);
    $('hours').textContent = pad(h, 2);
    $('minutes').textContent = pad(m, 2);
    $('seconds').textContent = pad(s, 2);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Mobile menu ---------- */
  const nav = $('mainNav');
  const menuBtn = $('menuToggle');
  menuBtn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* =====================================================================
     RSVP — by group
     A guest searches any name in their group (main guest or companion),
     sees everyone in the group, and answers for each person. Companions
     without a name yet can be typed in.
     ===================================================================== */
  const endpoint = typeof RSVP_ENDPOINT !== 'undefined' ? String(RSVP_ENDPOINT).trim() : '';
  const SAVED_KEY = 'nb_my_rsvp_v2';    // v2 = group RSVP; answers saved by the old form are ignored
  const LOCAL_KEY = 'nb_rsvp_local_v2'; // used only when no Google Sheet is connected

  const norm = (s) => String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  const ROLES = typeof GUEST_ROLES !== 'undefined' ? GUEST_ROLES : {}; // Ninong/Ninang, entourage, parents
  const groups = (typeof GUEST_GROUPS !== 'undefined' ? GUEST_GROUPS : []).map((list, gi) => {
    const members = list.map((m, mi) => (typeof m === 'string'
      ? { name: m.trim(), slot: '', key: norm(m), role: ROLES[m.trim()] || '' }
      : { name: '', slot: String((m && m.slot) || 'Kasama'), key: 'slot-' + mi, role: (m && m.role) || '' }));
    const title = members[0].name || 'Grupo ' + (gi + 1);
    return { id: norm(title), title, members };
  });
  const byId = new Map(groups.map((g) => [g.id, g]));
  const index = [];
  groups.forEach((g) => g.members.forEach((m) => { if (m.name) index.push({ name: m.name, n: norm(m.name), group: g, role: m.role }); }));

  const searchInput = $('nameSearch');
  const sugList = $('nameSuggestions');
  const findMsg = $('findMsg');
  const stepFind = $('stepFind');
  const stepRespond = $('stepRespond');
  const stepThanks = $('stepThanks');
  const memberList = $('memberList');
  const respondMsg = $('respondMsg');
  const submitBtn = $('submitBtn');

  let current = null;   // the group being answered
  let currentWho = '';  // the name that was searched
  let activeIndex = -1;
  let matches = [];

  function findMatches(q) {
    const nq = norm(q);
    if (nq.length < 2) return [];
    const words = nq.split(' ');
    return index.filter((e) => {
      const parts = e.n.split(' ');
      return e.n.includes(nq) || words.every((w) => parts.some((p) => p.startsWith(w)));
    }).slice(0, 8);
  }

  function renderSuggestions() {
    sugList.innerHTML = '';
    matches.forEach((m, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === activeIndex));
      const span = document.createElement('span');
      span.textContent = m.name;
      li.appendChild(span);
      const notes = [];
      if (m.role) notes.push(m.role);
      if (m.group.title !== m.name) notes.push('Grupo ni ' + m.group.title);
      if (notes.length) {
        const tag = document.createElement('small');
        tag.textContent = notes.join(' · ');
        li.appendChild(tag);
      }
      li.addEventListener('mousedown', (e) => { e.preventDefault(); chooseGroup(m.group, m.name); });
      sugList.appendChild(li);
    });
    sugList.hidden = matches.length === 0;
    searchInput.setAttribute('aria-expanded', String(matches.length > 0));
  }
  function hideSuggestions() { matches = []; activeIndex = -1; renderSuggestions(); }

  searchInput.addEventListener('input', () => {
    findMsg.textContent = '';
    matches = findMatches(searchInput.value);
    activeIndex = -1;
    renderSuggestions();
  });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && matches.length) { e.preventDefault(); activeIndex = (activeIndex + 1) % matches.length; renderSuggestions(); }
    else if (e.key === 'ArrowUp' && matches.length) { e.preventDefault(); activeIndex = (activeIndex - 1 + matches.length) % matches.length; renderSuggestions(); }
    else if (e.key === 'Enter') { e.preventDefault(); if (activeIndex >= 0) chooseGroup(matches[activeIndex].group, matches[activeIndex].name); else lookUp(); }
    else if (e.key === 'Escape') hideSuggestions();
  });
  searchInput.addEventListener('blur', () => setTimeout(hideSuggestions, 120));
  $('findBtn').addEventListener('click', lookUp);

  function lookUp() {
    const q = norm(searchInput.value);
    if (!q) { findMsg.textContent = 'Pakisulat po ang inyong pangalan.'; return; }
    const exact = index.find((e) => e.n === q);
    if (exact) return chooseGroup(exact.group, exact.name);
    const m = findMatches(searchInput.value);
    if (m.length === 1) return chooseGroup(m[0].group, m[0].name);
    if (m.length > 1) { matches = m; activeIndex = -1; renderSuggestions(); findMsg.textContent = 'Piliin po ang inyong pangalan mula sa listahan.'; return; }
    findMsg.textContent = 'Paumanhin, hindi namin mahanap ang pangalang ito. Subukan ang pangalan ng kasama ninyo sa paanyaya, o makipag-ugnayan po sa amin.';
  }

  // small badge with the person's role (Ninong, Ninang, Bridesmaid, ...)
  function addRole(el, role) {
    if (!role) return;
    const tag = document.createElement('span');
    tag.className = 'member-role' + (/^Nin/.test(role) ? ' sponsor' : '');
    tag.textContent = role;
    el.appendChild(tag);
  }

  // one row per person: name (or a box to type it) + Dadalo / Hindi
  function renderMembers(group, who, previous) {
    memberList.innerHTML = '';
    group.members.forEach((m, i) => {
      const prev = previous && previous[m.key];
      const row = document.createElement('div');
      row.className = 'member';
      const left = document.createElement('div');
      left.className = 'member-name';
      if (m.name) {
        const b = document.createElement('b');
        b.textContent = m.name;
        left.appendChild(b);
        if (norm(m.name) === norm(who)) {
          const me = document.createElement('span');
          me.className = 'member-me';
          me.textContent = 'Kayo';
          left.appendChild(me);
        }
        addRole(left, m.role);
      } else {
        const label = document.createElement('label');
        label.className = 'member-slot';
        label.setAttribute('for', 'slot' + i);
        label.textContent = m.slot;
        const input = document.createElement('input');
        input.type = 'text';
        input.id = 'slot' + i;
        input.maxLength = 120;
        input.placeholder = 'Ilagay ang pangalan (opsyonal)';
        input.dataset.slotInput = String(i);
        if (prev && prev.name) input.value = prev.name;
        addRole(label, m.role);
        left.appendChild(label);
        left.appendChild(input);
      }
      const choice = document.createElement('div');
      choice.className = 'member-choice';
      choice.setAttribute('role', 'radiogroup');
      choice.setAttribute('aria-label', 'Sagot para kay ' + (m.name || m.slot));
      [['yes', 'Dadalo'], ['no', 'Hindi']].forEach(([val, text]) => {
        const lab = document.createElement('label');
        const r = document.createElement('input');
        r.type = 'radio'; r.name = 'm' + i; r.value = val;
        if (prev && prev.attending === val) r.checked = true;
        const span = document.createElement('span');
        span.textContent = text;
        lab.appendChild(r); lab.appendChild(span);
        choice.appendChild(lab);
      });
      row.appendChild(left);
      row.appendChild(choice);
      memberList.appendChild(row);
    });
  }

  function chooseGroup(group, who, previous) {
    current = group;
    currentWho = who || group.title;
    hideSuggestions();
    searchInput.value = currentWho;
    findMsg.textContent = '';
    $('helloName').textContent = currentWho;
    const n = group.members.length;
    $('seatNote').textContent = n === 1
      ? 'Nakalaan para sa inyo ang isang (1) upuan.'
      : 'Kasama ninyo sa paanyayang ito ang ' + (n - 1) + ' pang ' + (n - 1 === 1 ? 'tao' : 'tao') + '. Pakisagot po para sa bawat isa.';
    renderMembers(group, currentWho, previous && previous.byKey);
    $('message').value = (previous && previous.message) || '';
    respondMsg.textContent = '';
    stepFind.hidden = true;
    stepThanks.hidden = true;
    stepRespond.hidden = false;
  }

  $('notMeBtn').addEventListener('click', () => {
    current = null;
    stepRespond.hidden = true;
    stepFind.hidden = false;
    searchInput.value = '';
    searchInput.focus();
  });
  $('allYes').addEventListener('click', () => memberList.querySelectorAll('input[value=yes]').forEach((r) => { r.checked = true; }));
  $('allNo').addEventListener('click', () => memberList.querySelectorAll('input[value=no]').forEach((r) => { r.checked = true; }));

  stepRespond.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!current) return;
    const members = [];
    for (let i = 0; i < current.members.length; i++) {
      const m = current.members[i];
      const picked = stepRespond.querySelector('input[name="m' + i + '"]:checked');
      if (!picked) {
        respondMsg.textContent = 'Pakipili po ng "Dadalo" o "Hindi" para kay ' + (m.name || m.slot) + '.';
        return;
      }
      const typed = m.name ? '' : (stepRespond.querySelector('[data-slot-input="' + i + '"]').value || '').trim();
      members.push({ key: m.key, name: m.name || typed, slot: m.slot, attending: picked.value });
    }
    const payload = { group: current.title, by: currentWho, members, message: $('message').value.trim() };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Ipinapadala...';
    respondMsg.textContent = '';
    try {
      await sendRsvp(payload);
      const saved = { groupId: current.id, by: currentWho, message: payload.message, members };
      localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
      showThanks(saved);
    } catch (err) {
      console.error(err);
      respondMsg.textContent = 'Hindi po naipadala ang inyong tugon. Pakisuri ang inyong internet at subukang muli.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Ipadala ang Tugon';
    }
  });

  async function sendRsvp(payload) {
    if (!endpoint) {
      // Test mode: no Google Sheet connected — keep it in this browser only.
      console.warn('RSVP_ENDPOINT is empty in guest-list.js — response saved only in this browser.');
      const all = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]').filter((r) => norm(r.group) !== norm(payload.group));
      const time = new Date().toISOString();
      payload.members.forEach((m) => all.push({ time, group: payload.group, key: m.key, name: m.name, slot: m.slot, attending: m.attending, message: payload.message, by: payload.by }));
      localStorage.setItem(LOCAL_KEY, JSON.stringify(all));
      return;
    }
    // text/plain body keeps this a "simple" request, so Google Apps Script accepts it without a CORS preflight
    const res = await fetch(endpoint, { method: 'POST', body: JSON.stringify(payload) });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'RSVP failed');
  }

  function showThanks(saved) {
    stepFind.hidden = true;
    stepRespond.hidden = true;
    stepThanks.hidden = false;
    const yes = saved.members.filter((m) => m.attending === 'yes');
    const label = (m) => m.name || m.slot;
    if (yes.length) {
      $('thanksTitle').textContent = 'Kita-kits!';
      $('thanksText').textContent = 'Salamat, ' + saved.by + '. Natanggap na namin ang inyong tugon. ' +
        'Inaasahan namin sa Enero 23, 2027: ' + yes.map(label).join(', ') + '.' +
        (yes.length < saved.members.length ? ' (' + (saved.members.length - yes.length) + ' ang hindi makadadalo.)' : '');
    } else {
      $('thanksTitle').textContent = 'Maraming salamat';
      $('thanksText').textContent = saved.by + ', nakalulungkot na hindi kayo makadadalo, ngunit lubos naming pinahahalagahan ang inyong pagmamahal at mga dasal.';
    }
  }

  $('changeBtn').addEventListener('click', () => {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || 'null');
    const g = saved && byId.get(saved.groupId);
    if (!g) { stepThanks.hidden = true; stepFind.hidden = false; return; }
    const byKey = {};
    saved.members.forEach((m) => { byKey[m.key] = m; });
    chooseGroup(g, saved.by, { byKey, message: saved.message });
  });

  // Returning visitor who already answered on this device
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || 'null');
    if (saved && byId.has(saved.groupId)) showThanks(saved);
  } catch (_) { /* ignore */ }
})();
