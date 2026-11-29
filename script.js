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

    function setPlaying(on) {
      wrap.classList.toggle('playing', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', (on ? 'I-pause ang ' : 'I-play ang ') + name);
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

    btn.addEventListener('click', function () {
      if (!ready) { wantPlay = !wantPlay; setPlaying(wantPlay); return; }
      const st = player.getPlayerState();
      if (st === YT.PlayerState.PLAYING || st === YT.PlayerState.BUFFERING) player.pauseVideo();
      else player.playVideo();
    });

    return {
      start: function () {
        wrap.hidden = false;
        if (ready) player.playVideo(); else wantPlay = true;
      },
    };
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
     RSVP
     ===================================================================== */
  const guests = (typeof GUEST_LIST !== 'undefined' ? GUEST_LIST : []).map((g) => {
    const role = ['ninong', 'ninang'].includes(String(g.role).toLowerCase()) ? String(g.role).toLowerCase() : 'guest';
    const listed = Math.max(1, Math.min(20, parseInt(g.seats, 10) || 1));
    return {
      name: String(g.name).trim(),
      role,
      // Ninong/ninang always count as 2: themselves + 1 companion (or the couple itself)
      seats: role === 'guest' ? listed : 2,
      couple: role !== 'guest' && listed > 1,
      title: g.title ? String(g.title).trim() : '',
    };
  });
  const NUM_WORDS = ['', 'isang', 'dalawang', 'tatlong', 'apat na', 'limang', 'anim na', 'pitong', 'walong', 'siyam na', 'sampung'];
  const seatsText = (n) => (NUM_WORDS[n] ? NUM_WORDS[n] + ' (' + n + ')' : String(n)) + ' upuan';
  const endpoint = typeof RSVP_ENDPOINT !== 'undefined' ? String(RSVP_ENDPOINT).trim() : '';
  const SAVED_KEY = 'nb_my_rsvp';
  const LOCAL_KEY = 'nb_rsvp_local'; // used only when no Google Sheet is connected

  const norm = (s) => String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();

  const isSponsor = (g) => g.role === 'ninong' || g.role === 'ninang';
  const roleLabel = (g) => (g.role === 'ninong' ? 'Ninong' : g.role === 'ninang' ? 'Ninang' : '');
  const tagFor = (g) => (isSponsor(g) ? (g.title || roleLabel(g)) : g.title);

  const searchInput = $('nameSearch');
  const sugList = $('nameSuggestions');
  const findMsg = $('findMsg');
  const stepFind = $('stepFind');
  const stepRespond = $('stepRespond');
  const stepThanks = $('stepThanks');
  const plusOneBox = $('plusOneBox');
  const plusOneName = $('plusOneName');
  const countBox = $('countBox');
  const guestCount = $('guestCount');
  const respondMsg = $('respondMsg');
  const submitBtn = $('submitBtn');

  let current = null; // selected guest
  let activeIndex = -1;
  let matches = [];

  function findMatches(q) {
    const nq = norm(q);
    if (nq.length < 2) return [];
    const words = nq.split(' ');
    return guests.filter((g) => {
      const n = norm(g.name);
      const parts = n.split(' ');
      return n.includes(nq) || words.every((w) => parts.some((p) => p.startsWith(w)));
    }).slice(0, 6);
  }

  function renderSuggestions() {
    sugList.innerHTML = '';
    matches.forEach((g, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === activeIndex));
      const span = document.createElement('span');
      span.textContent = g.name;
      li.appendChild(span);
      if (tagFor(g)) {
        const tag = document.createElement('small');
        tag.textContent = tagFor(g);
        li.appendChild(tag);
      }
      li.addEventListener('mousedown', (e) => { e.preventDefault(); chooseGuest(g); });
      sugList.appendChild(li);
    });
    const show = matches.length > 0;
    sugList.hidden = !show;
    searchInput.setAttribute('aria-expanded', String(show));
  }

  function hideSuggestions() {
    matches = []; activeIndex = -1; renderSuggestions();
  }

  searchInput.addEventListener('input', () => {
    findMsg.textContent = '';
    matches = findMatches(searchInput.value);
    activeIndex = -1;
    renderSuggestions();
  });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && matches.length) {
      e.preventDefault(); activeIndex = (activeIndex + 1) % matches.length; renderSuggestions();
    } else if (e.key === 'ArrowUp' && matches.length) {
      e.preventDefault(); activeIndex = (activeIndex - 1 + matches.length) % matches.length; renderSuggestions();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0) chooseGuest(matches[activeIndex]); else lookUp();
    } else if (e.key === 'Escape') {
      hideSuggestions();
    }
  });
  searchInput.addEventListener('blur', () => setTimeout(hideSuggestions, 120));
  $('findBtn').addEventListener('click', lookUp);

  function lookUp() {
    const q = norm(searchInput.value);
    if (!q) { findMsg.textContent = 'Pakisulat po ang inyong pangalan.'; return; }
    const exact = guests.find((g) => norm(g.name) === q);
    if (exact) return chooseGuest(exact);
    const m = findMatches(searchInput.value);
    if (m.length === 1) return chooseGuest(m[0]);
    if (m.length > 1) {
      matches = m; activeIndex = -1; renderSuggestions();
      findMsg.textContent = 'Piliin po ang inyong pangalan mula sa listahan.';
      return;
    }
    findMsg.textContent = 'Paumanhin, hindi namin mahanap ang pangalang ito sa aming listahan. Pakisulat ito ayon sa nakasaad sa inyong imbitasyon, o makipag-ugnayan po sa amin.';
  }

  function chooseGuest(g) {
    current = g;
    hideSuggestions();
    searchInput.value = g.name;
    findMsg.textContent = '';

    $('helloName').textContent = g.name;
    const badge = $('roleBadge');
    badge.textContent = isSponsor(g) ? tagFor(g) + ' · Pangunahing Sponsor' : g.title;
    badge.hidden = !badge.textContent;

    let note;
    if (isSponsor(g)) {
      const word = g.title ? g.title.toLowerCase().replace('&', 'at') : roleLabel(g).toLowerCase();
      note = 'Lubos naming ikinararangal na kayo ay maging ' + word + ' namin. ' + (g.couple
        ? 'Nakalaan para sa inyong dalawa ang dalawang (2) upuan.'
        : 'Nakalaan para sa inyo ang dalawang (2) upuan — para sa inyo at sa inyong kasama.');
    } else if (g.seats > 1) {
      note = 'Nakalaan para sa inyo ang ' + seatsText(g.seats) + '. Ipaalam lamang po sa amin kung ilan sa inyo ang makadadalo. Dahil sa limitadong espasyo, hindi na po kami makatatanggap ng karagdagang bisita.';
    } else {
      note = 'Nakalaan para sa inyo ang isang (1) upuan. Dahil sa limitadong espasyo, hindi po kami makatatanggap ng karagdagang kasama. Maraming salamat sa pag-unawa.';
    }
    $('seatNote').textContent = note;

    guestCount.innerHTML = '';
    for (let n = g.seats; n >= 1; n--) {
      const opt = document.createElement('option');
      opt.value = n;
      opt.textContent = n === g.seats ? n + ' — lahat kami' : String(n);
      guestCount.appendChild(opt);
    }

    stepRespond.reset();
    countBox.hidden = true;
    plusOneBox.hidden = true;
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

  stepRespond.addEventListener('change', (e) => {
    if (e.target.name === 'attending') {
      const yes = e.target.value === 'yes';
      plusOneBox.hidden = !(yes && current && isSponsor(current) && !current.couple);
      countBox.hidden = !(yes && current && !isSponsor(current) && current.seats > 1);
      respondMsg.textContent = '';
    }
  });

  stepRespond.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!current) return;
    const choice = stepRespond.querySelector('input[name=attending]:checked');
    if (!choice) { respondMsg.textContent = 'Pakipili po kung kayo ay makadadalo.'; return; }

    const attending = choice.value;
    // Ninong/ninang: companion name is optional — they always count as 2.
    const plusOne = attending === 'yes' && isSponsor(current) && !current.couple ? plusOneName.value.trim() : '';

    const payload = {
      name: current.name,
      role: current.role,
      attending,
      count: attending !== 'yes' ? 0 : isSponsor(current) ? 2 : (current.seats > 1 ? Number(guestCount.value) : 1),
      plusOne,
      message: $('message').value.trim(),
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Ipinapadala...';
    respondMsg.textContent = '';
    try {
      await sendRsvp(payload);
      localStorage.setItem(SAVED_KEY, JSON.stringify(payload));
      showThanks(payload);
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
      // Test mode: no Google Sheet connected yet — keep it in this browser only.
      console.warn('RSVP_ENDPOINT is empty in guest-list.js — response saved only in this browser.');
      const all = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]').filter((r) => norm(r.name) !== norm(payload.name));
      all.push(Object.assign({ time: new Date().toISOString() }, payload));
      localStorage.setItem(LOCAL_KEY, JSON.stringify(all));
      return;
    }
    // text/plain body keeps this a "simple" request so Google Apps Script accepts it without CORS preflight.
    const res = await fetch(endpoint, { method: 'POST', body: JSON.stringify(payload) });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'RSVP failed');
  }

  function showThanks(p) {
    stepFind.hidden = true;
    stepRespond.hidden = true;
    stepThanks.hidden = false;
    if (p.attending === 'yes') {
      const who = p.plusOne ? 'kayo at si ' + p.plusOne
        : p.count === 2 ? 'kayong dalawa'
        : p.count > 1 ? 'kayong ' + p.count : 'kayo';
      $('thanksTitle').textContent = 'Kita-kits!';
      $('thanksText').textContent = 'Salamat, ' + p.name + '. Natanggap na namin ang inyong tugon. Inaasahan namin ' + who +
        ' sa Enero 23, 2027 sa Kawayan Eco Park.';
    } else {
      $('thanksTitle').textContent = 'Maraming salamat';
      $('thanksText').textContent = p.name + ', nakalulungkot na hindi kayo makadadalo, ngunit lubos naming pinahahalagahan ang inyong pagmamahal at mga dasal.';
    }
  }

  $('changeBtn').addEventListener('click', () => {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || 'null');
    const g = saved && guests.find((x) => norm(x.name) === norm(saved.name));
    if (!g) {
      stepThanks.hidden = true; stepFind.hidden = false; return;
    }
    chooseGuest(g);
    const radio = stepRespond.querySelector('input[name=attending][value=' + saved.attending + ']');
    if (radio) { radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true })); }
    if (saved.count > 1) guestCount.value = String(saved.count);
    if (saved.plusOne) {
      plusOneName.value = saved.plusOne;
    }
    $('message').value = saved.message || '';
  });

  // Returning visitor who already answered on this device
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || 'null');
    if (saved && guests.some((g) => norm(g.name) === norm(saved.name))) showThanks(saved);
  } catch (_) { /* ignore */ }
})();
