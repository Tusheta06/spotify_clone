// ── Auth Guard ──
if (sessionStorage.getItem('sp_auth') !== 'true') {
  window.location.href = 'index.html';
}
const userInfo = JSON.parse(sessionStorage.getItem('sp_user') || '{"displayName":"User","username":"user"}');

// ── Songs Data ──
const SONGS = [
  { id:1, title:'Through The Night',     artist:'Blue Deer feat. Devyn Rush',      emoji:'🌙', url:'https://res.cloudinary.com/dzmmp8qao/video/upload/v1778582611/Through_The_Night_feat._Devyn_Rush_-_Blue_Deer_ybgipg.mp3' },
  { id:2, title:'Find My Way',           artist:'Blue Deer feat. Luqman Frank',    emoji:'🛤️', url:'https://res.cloudinary.com/dzmmp8qao/video/upload/v1778582616/Find_My_Way_feat._Luqman_Frank_-_Blue_Deer_mz22ex.mp3' },
  { id:3, title:'Tonight Again',         artist:'Rod Kim feat. Mostly Moss',       emoji:'🔥', url:'https://res.cloudinary.com/dzmmp8qao/video/upload/v1778582615/Tonight_Again_-_Rod_Kim_feat._Mostly_Moss_mj7kzc.mp3' },
  { id:4, title:'Working',               artist:'Cory Barker feat. Jordan King',   emoji:'⚡', url:'https://res.cloudinary.com/dzmmp8qao/video/upload/v1778582619/Working_-_Cory_Barker_feat._Jordan_King_fhxkpe.mp3' },
  { id:5, title:'To The End Of The World', artist:'National Sweetheart',           emoji:'🌍', url:'https://res.cloudinary.com/dzmmp8qao/video/upload/v1778582617/To_The_End_Of_The_World_-_National_Sweetheart_dpted9.mp3' },
  { id:6, title:'Tiny Shell',            artist:'Blue Deer & Nyles Lannon',        emoji:'🐚', url:'https://res.cloudinary.com/dzmmp8qao/video/upload/v1778582627/Tiny_Shell_-_Blue_Deer_Nyles_Lannon_uhl87s.mp3' },
  { id:7, title:'Care Is Heavy',         artist:'Jeremy Korpas & Rick Barry',      emoji:'💙', url:'https://res.cloudinary.com/dzmmp8qao/video/upload/v1778582620/Care_Is_Heavy_-_Jeremy_Korpas_Rick_Barry_mxnnrc.mp3' },
  { id:8, title:'Elysian Fields',        artist:'Jeremy Korpas & Rick Barry',      emoji:'🌿', url:'https://res.cloudinary.com/dzmmp8qao/video/upload/v1778582627/Elysian_Fields_-_Jeremy_Korpas_Rick_Barry_aizrlr.mp3' },
  { id:9, title:'Turn In The Sun',       artist:'Simon Herody',                    emoji:'☀️', url:'https://res.cloudinary.com/dzmmp8qao/video/upload/v1778582627/Turn_In_The_Sun_-_Simon_Herody_zstpda.mp3' },
];

// ── State ──
let currentIdx = -1, isPlaying = false, isShuffle = false, isRepeat = false, isMuted = false;
let volume = 0.7;
let likedIds = new Set(JSON.parse(localStorage.getItem('sp_liked') || '[]'));
let durations = {};
let currentPage = 'home';

// ── DOM refs ──
const audio         = document.getElementById('audio');
const ppBtn         = document.getElementById('playPauseBtn');
const ppIcon        = document.getElementById('ppIcon');
const prevBtn       = document.getElementById('prevBtn');
const nextBtn       = document.getElementById('nextBtn');
const shuffleBtn    = document.getElementById('shuffleBtn');
const repeatBtn     = document.getElementById('repeatBtn');
const muteBtn       = document.getElementById('muteBtn');
const volIcon       = document.getElementById('volIcon');
const progressBar   = document.getElementById('progressBar');
const progressFill  = document.getElementById('progressFill');
const progressThumb = document.getElementById('progressThumb');
const curTime       = document.getElementById('curTime');
const totTime       = document.getElementById('totTime');
const volBar        = document.getElementById('volBar');
const volFill       = document.getElementById('volFill');
const volThumb      = document.getElementById('volThumb');
const npTitle       = document.getElementById('npTitle');
const npArtist      = document.getElementById('npArtist');
const npThumb       = document.getElementById('npThumb');
const likeBtn       = document.getElementById('likeBtn');
const likeIconPath  = document.getElementById('likeIconPath');
const userInitials  = document.getElementById('userInitials');
const userName      = document.getElementById('userName');
const ddUsername    = document.getElementById('ddUsername');
const userPill      = document.getElementById('userPill');
const userDropdown  = document.getElementById('userDropdown');
const logoutBtn     = document.getElementById('logoutBtn');
const globalSearch  = document.getElementById('globalSearch');

// ── Init user ──
const dn = userInfo.displayName;
userInitials.textContent = dn[0].toUpperCase();
userName.textContent     = dn;
if (ddUsername) ddUsername.textContent = dn;

// ── Page switching (show/hide) ──
function showPage(name) {
  if (name === currentPage && name !== 'home') return;
  currentPage = name;
  ['home','search','library'].forEach(p => {
    document.getElementById('page-' + p).classList.toggle('hidden', p !== name);
  });
  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.page === name));
  document.querySelectorAll('.pl-item').forEach(l => l.classList.toggle('active-pl', l.dataset.page === name));

  if (name === 'home')    initHome();
  if (name === 'search')  initSearch();
  if (name === 'library') initLibrary();
}

document.querySelectorAll('.nav-link').forEach(l =>
  l.addEventListener('click', e => { e.preventDefault(); showPage(l.dataset.page); })
);
document.querySelectorAll('.pl-item').forEach(l =>
  l.addEventListener('click', () => showPage(l.dataset.page || 'home'))
);

// Global search → switch to search page
globalSearch.addEventListener('input', () => {
  showPage('search');
  const si = document.getElementById('searchPageInput');
  if (si) { si.value = globalSearch.value; si.dispatchEvent(new Event('input')); }
});

// ────────────────────────────────────────────
// HOME
// ────────────────────────────────────────────
function initHome() {
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning ☀️' : h < 18 ? 'Good afternoon 🌤️' : 'Good evening 🌙';
  document.getElementById('homeGreeting').textContent = greeting;
  document.getElementById('homeTitle').textContent    = `Welcome back, ${dn}!`;

  document.getElementById('playAllBtn').onclick = () => playSong(0);
  syncDisc();
  renderPicks();
  renderSongTable();
}

function renderPicks() {
  const grid = document.getElementById('picksGrid');
  if (!grid) return;
  grid.innerHTML = SONGS.slice(0, 6).map((s, i) => `
    <div class="pick-card" data-idx="${i}">
      <div class="pick-art">
        <span style="font-size:40px">${s.emoji}</span>
        <button class="pick-play" data-idx="${i}">
          <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>
        </button>
      </div>
      <p class="pick-title">${s.title}</p>
      <p class="pick-artist">${s.artist}</p>
    </div>`).join('');

  grid.querySelectorAll('.pick-play').forEach(b =>
    b.addEventListener('click', e => { e.stopPropagation(); playSong(+b.dataset.idx); }));
  grid.querySelectorAll('.pick-card').forEach(c =>
    c.addEventListener('click', () => playSong(+c.dataset.idx)));
}

function renderSongTable() {
  const table = document.getElementById('songTable');
  if (!table) return;
  table.innerHTML = SONGS.map((s, i) => `
    <div class="song-row ${i === currentIdx ? 'is-active' : ''}" data-idx="${i}" role="listitem">
      <div class="s-num">
        <span class="s-num-text">${i + 1}</span>
        <span class="s-play-icon">
          ${i === currentIdx && isPlaying
            ? '<span class="eq"><span></span><span></span><span></span></span>'
            : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'}
        </span>
      </div>
      <div class="s-info">
        <div class="s-thumb">${s.emoji}</div>
        <div class="s-meta">
          <p class="song-title">${s.title}</p>
          <p class="song-sub">${s.artist}</p>
        </div>
      </div>
      <div class="s-artist">${s.artist}</div>
      <div class="s-dur">${durations[s.id] || '—'}</div>
    </div>`).join('');

  table.querySelectorAll('.song-row').forEach(r =>
    r.addEventListener('click', () => playSong(+r.dataset.idx)));
}

function syncDisc() {
  const disc = document.getElementById('heroDisc');
  if (disc) disc.classList.toggle('spinning', isPlaying);
}

// ────────────────────────────────────────────
// SEARCH
// ────────────────────────────────────────────
function initSearch() {
  const input    = document.getElementById('searchPageInput');
  const clearBtn = document.getElementById('clearSearch');
  const browse   = document.getElementById('browseSection');
  const listEl   = document.getElementById('searchSongList');
  const results  = document.getElementById('searchResults');
  if (!input) return;

  // Remove old listeners by cloning
  const newInput = input.cloneNode(true);
  input.parentNode.replaceChild(newInput, input);

  function doSearch(q) {
    clearBtn.classList.toggle('visible', q.length > 0);
    listEl.innerHTML = '';
    results.innerHTML = '';
    if (!q) { browse.style.display = ''; return; }
    browse.style.display = 'none';

    const ql = q.toLowerCase();
    const found = SONGS.filter(s =>
      s.title.toLowerCase().includes(ql) || s.artist.toLowerCase().includes(ql));

    results.innerHTML = `<p class="results-count">${found.length} result${found.length !== 1 ? 's' : ''} for "<em>${q}</em>"</p>`;

    if (!found.length) {
      listEl.innerHTML = `<div class="no-results"><div class="nr-icon">🔍</div><p>No songs found</p></div>`;
      return;
    }
    const hi = t => t.replace(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})`, 'gi'), '<mark>$1</mark>');
    listEl.innerHTML = found.map(s => {
      const idx = SONGS.indexOf(s);
      return `<div class="ss-row ${idx === currentIdx ? 'is-active' : ''}" data-idx="${idx}">
        <span class="ss-num">${SONGS.indexOf(s) + 1}</span>
        <div class="ss-thumb">${s.emoji}</div>
        <div class="ss-meta">
          <p class="ss-title">${hi(s.title)}</p>
          <p class="ss-artist">${hi(s.artist)}</p>
        </div>
        <span class="ss-dur">${durations[s.id] || '—'}</span>
      </div>`;
    }).join('');
    listEl.querySelectorAll('.ss-row').forEach(r =>
      r.addEventListener('click', () => playSong(+r.dataset.idx)));
  }

  newInput.addEventListener('input', () => doSearch(newInput.value.trim()));
  clearBtn.addEventListener('click', () => { newInput.value = ''; doSearch(''); newInput.focus(); });

  document.querySelectorAll('.browse-card').forEach(card =>
    card.addEventListener('click', () => { newInput.value = card.dataset.filter; doSearch(card.dataset.filter); }));
}

// ────────────────────────────────────────────
// LIBRARY
// ────────────────────────────────────────────
function initLibrary() {
  const likedCount = document.getElementById('likedCount');
  const likedPlay  = document.getElementById('likedPlayBtn');
  const libTitle   = document.getElementById('libSecTitle');
  const listEl     = document.getElementById('libSongList');
  const pills      = document.querySelectorAll('.lib-pill');
  let filter = 'all';

  if (likedCount) likedCount.textContent = `${likedIds.size} song${likedIds.size !== 1 ? 's' : ''}`;
  if (likedPlay) likedPlay.onclick = () => {
    const first = SONGS.findIndex(s => likedIds.has(s.id));
    if (first >= 0) playSong(first);
  };

  pills.forEach(p => p.addEventListener('click', () => {
    pills.forEach(x => x.classList.remove('active'));
    p.classList.add('active');
    filter = p.dataset.filter;
    if (libTitle) libTitle.textContent = filter === 'liked' ? 'Liked Songs' : 'All Songs';
    render();
  }));

  function render() {
    const songs = filter === 'liked' ? SONGS.filter(s => likedIds.has(s.id)) : SONGS;
    if (!listEl) return;
    if (!songs.length) {
      listEl.innerHTML = `<div class="lib-empty"><div class="le-icon">💿</div><p>No songs here yet</p></div>`;
      return;
    }
    listEl.innerHTML = songs.map(s => {
      const idx = SONGS.indexOf(s);
      const liked = likedIds.has(s.id);
      return `<div class="lib-row ${idx === currentIdx ? 'is-active' : ''}" data-idx="${idx}">
        <div class="lib-thumb">${s.emoji}</div>
        <div class="lib-meta">
          <p class="lib-song-title">${s.title}</p>
          <p class="lib-song-artist">${s.artist}</p>
        </div>
        <span class="lib-dur">${durations[s.id] || '—'}</span>
        <button class="lib-like-btn ${liked ? 'liked' : ''}" data-id="${s.id}" aria-label="Like">
          <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            fill="${liked ? 'var(--green)' : 'none'}" stroke="${liked ? 'var(--green)' : 'currentColor'}" stroke-width="1.5"/></svg>
        </button>
      </div>`;
    }).join('');

    listEl.querySelectorAll('.lib-row').forEach(r =>
      r.addEventListener('click', e => { if (!e.target.closest('.lib-like-btn')) playSong(+r.dataset.idx); }));
    listEl.querySelectorAll('.lib-like-btn').forEach(b =>
      b.addEventListener('click', e => {
        e.stopPropagation();
        toggleLike(+b.dataset.id);
        if (likedCount) likedCount.textContent = `${likedIds.size} song${likedIds.size !== 1 ? 's' : ''}`;
        render();
      }));
  }
  render();
}

// ────────────────────────────────────────────
// PLAYER
// ────────────────────────────────────────────
function playSong(idx) {
  if (idx < 0 || idx >= SONGS.length) return;
  currentIdx = idx;
  const s = SONGS[idx];
  audio.src = s.url;
  audio.volume = isMuted ? 0 : volume;
  audio.play().catch(() => {});
  isPlaying = true;
  updatePlayerUI();
  refreshPageUI();
}

function updatePlayerUI() {
  const s = currentIdx >= 0 ? SONGS[currentIdx] : null;
  npTitle.textContent  = s ? s.title  : '—';
  npArtist.textContent = s ? s.artist : 'No song selected';
  npThumb.textContent  = s ? s.emoji  : '🎵';
  ppIcon.innerHTML     = isPlaying
    ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" fill="currentColor"/>'
    : '<path d="M8 5v14l11-7z" fill="currentColor"/>';
  if (s && likeIconPath) {
    const liked = likedIds.has(s.id);
    likeIconPath.setAttribute('fill', liked ? 'var(--green)' : 'none');
    likeIconPath.setAttribute('stroke', liked ? 'var(--green)' : 'currentColor');
  }
  syncDisc();
}

function refreshPageUI() {
  if (currentPage === 'home')    renderSongTable();
  if (currentPage === 'search')  initSearch();
  if (currentPage === 'library') initLibrary();
}

// Controls
ppBtn.addEventListener('click', () => {
  if (currentIdx < 0) { playSong(0); return; }
  if (isPlaying) { audio.pause(); isPlaying = false; }
  else           { audio.play().catch(()=>{}); isPlaying = true; }
  updatePlayerUI();
});

prevBtn.addEventListener('click', () => {
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  playSong(isShuffle ? randIdx() : (currentIdx - 1 + SONGS.length) % SONGS.length);
});
nextBtn.addEventListener('click', () =>
  playSong(isShuffle ? randIdx() : (currentIdx + 1) % SONGS.length));

function randIdx() {
  let r; do { r = Math.floor(Math.random() * SONGS.length); } while (r === currentIdx && SONGS.length > 1);
  return r;
}

audio.addEventListener('ended', () => {
  if (isRepeat) { audio.currentTime = 0; audio.play(); }
  else playSong(isShuffle ? randIdx() : (currentIdx + 1) % SONGS.length);
});

audio.addEventListener('play',  () => { isPlaying = true;  updatePlayerUI(); });
audio.addEventListener('pause', () => { isPlaying = false; updatePlayerUI(); });

shuffleBtn.addEventListener('click', () => { isShuffle = !isShuffle; shuffleBtn.classList.toggle('active', isShuffle); });
repeatBtn.addEventListener('click',  () => { isRepeat  = !isRepeat;  repeatBtn.classList.toggle('active', isRepeat); });

// Progress
audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width = pct + '%';
  progressThumb.style.left = pct + '%';
  curTime.textContent = fmt(audio.currentTime);
});
audio.addEventListener('loadedmetadata', () => {
  totTime.textContent = fmt(audio.duration);
  if (currentIdx >= 0) durations[SONGS[currentIdx].id] = fmt(audio.duration);
});

function seekAt(e) {
  const r = progressBar.getBoundingClientRect();
  audio.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (audio.duration || 0);
}
progressBar.addEventListener('click', seekAt);
progressBar.addEventListener('mousedown', () => {
  const mv = e => seekAt(e);
  const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); };
  document.addEventListener('mousemove', mv);
  document.addEventListener('mouseup', up);
});

// Volume
function setVol(e) {
  const r = volBar.getBoundingClientRect();
  volume = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  applyVolume();
}
function applyVolume() {
  audio.volume = isMuted ? 0 : volume;
  const pct = volume * 100 + '%';
  volFill.style.width = pct;
  volThumb.style.left = pct;
}
volBar.addEventListener('click', setVol);
volBar.addEventListener('mousedown', () => {
  const mv = e => setVol(e);
  const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); };
  document.addEventListener('mousemove', mv);
  document.addEventListener('mouseup', up);
});

muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  audio.volume = isMuted ? 0 : volume;
  volIcon.innerHTML = isMuted
    ? '<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" fill="currentColor"/>'
    : '<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" fill="currentColor"/>';
});

// Like
likeBtn.addEventListener('click', () => {
  if (currentIdx < 0) return;
  toggleLike(SONGS[currentIdx].id);
  updatePlayerUI();
  refreshPageUI();
});

function toggleLike(id) {
  if (likedIds.has(id)) likedIds.delete(id); else likedIds.add(id);
  localStorage.setItem('sp_liked', JSON.stringify([...likedIds]));
}

// User dropdown
userPill.addEventListener('click', () => userDropdown.classList.toggle('open'));
userPill.addEventListener('keydown', e => { if (e.key === 'Enter') userDropdown.classList.toggle('open'); });
document.addEventListener('click', e => { if (!userPill.contains(e.target)) userDropdown.classList.remove('open'); });
logoutBtn.addEventListener('click', () => { sessionStorage.clear(); window.location.href = 'index.html'; });

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (['INPUT','TEXTAREA'].includes(e.target.tagName)) return;
  if (e.code === 'Space')       { e.preventDefault(); ppBtn.click(); }
  if (e.code === 'ArrowRight')  audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5);
  if (e.code === 'ArrowLeft')   audio.currentTime = Math.max(0, audio.currentTime - 5);
});

function fmt(s) {
  if (!s || isNaN(s)) return '0:00';
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
}

// ── Boot ──
applyVolume();
showPage('home');
