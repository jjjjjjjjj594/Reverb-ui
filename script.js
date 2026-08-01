// ===== Fictional catalog =====
const TRACKS = [
  { id:1,  title:'Amber Skyline',        artist:'Coral Static',    duration:198, hue:14,  genre:'Indie Pop' },
  { id:2,  title:'Low Tide Blues',       artist:'Harbor Lights',   duration:221, hue:200, genre:'Acoustic' },
  { id:3,  title:'Neon Rainfall',        artist:'Midnight Arcade', duration:184, hue:265, genre:'Synthwave' },
  { id:4,  title:'Glass Horizon',        artist:'Paper Moons',     duration:212, hue:180, genre:'Lo-fi' },
  { id:5,  title:'Midnight Static',      artist:'Neon Choir',      duration:167, hue:250, genre:'Electronic' },
  { id:6,  title:'Velvet Hours',         artist:'Velvet Radio',    duration:203, hue:330, genre:'Indie Pop' },
  { id:7,  title:'Foglight Drive',       artist:'Solstice Drive',  duration:229, hue:20,  genre:'Synthwave' },
  { id:8,  title:'Slow Bloom',           artist:'Glass Horizon',   duration:176, hue:150, genre:'Lo-fi' },
  { id:9,  title:'Kite String Serenade', artist:'Amber Tides',     duration:194, hue:35,  genre:'Acoustic' },
  { id:10, title:'Echo Chamber Pop',     artist:'Kite String',     duration:158, hue:300, genre:'Electronic' },
  { id:11, title:'Driftwood',            artist:'Foglight',        duration:241, hue:190, genre:'Acoustic' },
  { id:12, title:'Solstice Loop',        artist:'Static Bloom',    duration:187, hue:45,  genre:'Synthwave' },
  { id:13, title:'Paper Moons',          artist:'Paper Moons',     duration:205, hue:280, genre:'Lo-fi' },
  { id:14, title:'Coral Static',         artist:'Coral Static',    duration:171, hue:10,  genre:'Indie Pop' },
];

const PLAYLISTS = [
  { id:'p1', name:'Rainy Day Lo-fi', desc:'Soft beats for a slow, grey afternoon.', hue:190, trackIds:[4,8,13,2,11] },
  { id:'p2', name:'Indie Mornings', desc:'Bright, unhurried indie pop to start the day.', hue:14, trackIds:[1,6,14,9] },
  { id:'p3', name:'Night Drive Synth', desc:'Neon-lit synthwave for long drives after dark.', hue:265, trackIds:[3,7,12,5] },
  { id:'p4', name:'Acoustic Sundays', desc:'Unplugged, warm, and easy to sit with.', hue:35, trackIds:[2,9,11,6] },
  { id:'p5', name:'Focus Electronic', desc:'Steady electronic textures for deep work.', hue:300, trackIds:[5,10,3,12] },
];

// ===== State =====
let likedIds = new Set();
let currentView = { type:'home' };
let queue = [];
let currentIndex = -1;
let isPlaying = false;
let elapsed = 0;
let tickTimer = null;
let shuffleOn = false;
let repeatOn = false;
let searchQuery = '';

function trackById(id){ return TRACKS.find(t=>t.id===id); }
function formatTime(s){
  const m = Math.floor(s/60);
  const sec = Math.floor(s%60);
  return m + ':' + String(sec).padStart(2,'0');
}
function gradientFor(hue){
  return `linear-gradient(135deg, hsl(${hue},70%,42%), hsl(${(hue+50)%360},65%,18%))`;
}
function initials(name){
  return name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
}

// ===== Sidebar =====
function renderSidebar(){
  const el = document.getElementById('sidePlaylists');
  const items = [{ id:'liked', name:'Liked Songs', hue:340 }, ...PLAYLISTS];
  el.innerHTML = items.map(p=>`
    <button class="side-playlist-item" data-playlist="${p.id}">
      <span class="mini-cover" style="background:${gradientFor(p.hue)}"></span>
      ${escapeHtml(p.name)}
    </button>
  `).join('');
  el.querySelectorAll('[data-playlist]').forEach(btn=>{
    btn.addEventListener('click', ()=> showPlaylist(btn.dataset.playlist));
  });
}
document.querySelectorAll('.side-link').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.side-link').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    if(btn.dataset.view === 'home') showHome();
    if(btn.dataset.view === 'search') showSearchView();
    if(btn.dataset.view === 'library') showLibrary();
    closeSidebarMobile();
  });
});

function escapeHtml(str){
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ===== Views =====
function showHome(){
  currentView = { type:'home' };
  const main = document.getElementById('mainContent');
  main.innerHTML = `
    <div class="greeting">Good listening</div>
    <div class="section">
      <div class="section-head"><h2>Made for you</h2></div>
      <div class="tile-grid" id="homeGrid1"></div>
    </div>
    <div class="section">
      <div class="section-head"><h2>Recently played</h2></div>
      <div class="tile-grid" id="homeGrid2"></div>
    </div>
  `;
  renderPlaylistTiles(document.getElementById('homeGrid1'), PLAYLISTS.slice(0,3));
  renderPlaylistTiles(document.getElementById('homeGrid2'), PLAYLISTS.slice(2));
  main.scrollTop = 0;
}

function renderPlaylistTiles(container, playlists){
  container.innerHTML = playlists.map(p=>`
    <div class="tile" data-playlist="${p.id}">
      <div class="tile-cover" style="background:${gradientFor(p.hue)}">${escapeHtml(p.name)}</div>
      <div class="tile-name">${escapeHtml(p.name)}</div>
      <div class="tile-sub">${escapeHtml(p.desc)}</div>
      <div class="tile-play" data-play="${p.id}">&#9654;</div>
    </div>
  `).join('');
  container.querySelectorAll('.tile').forEach(t=>{
    t.addEventListener('click', (e)=>{
      if(e.target.closest('[data-play]')){
        playPlaylist(t.dataset.playlist);
        return;
      }
      showPlaylist(t.dataset.playlist);
    });
  });
}

function showSearchView(){
  currentView = { type:'search' };
  const main = document.getElementById('mainContent');
  main.innerHTML = `
    <div class="greeting">Search</div>
    <div class="section">
      <div class="section-head"><h2>Sab tracks</h2><span id="searchCount"></span></div>
      <div class="track-list" id="searchResults"></div>
    </div>
  `;
  renderSearchResults();
  main.scrollTop = 0;
}

function renderSearchResults(){
  const q = searchQuery.trim().toLowerCase();
  const results = TRACKS.filter(t=>{
    if(!q) return true;
    return t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q) || t.genre.toLowerCase().includes(q);
  });
  const listEl = document.getElementById('searchResults');
  const countEl = document.getElementById('searchCount');
  if(!listEl) return;
  if(countEl) countEl.textContent = results.length + ' tracks';
  if(!results.length){
    listEl.innerHTML = '<div class="empty-msg">Kuch nahi mila. Kisi aur naam se search karo.</div>';
    return;
  }
  renderTrackRows(listEl, results, results);
}

function showLibrary(){
  currentView = { type:'library' };
  const main = document.getElementById('mainContent');
  const items = [{ id:'liked', name:'Liked Songs', hue:340, desc:likedIds.size + ' liked songs' }, ...PLAYLISTS.map(p=>({...p}))];
  main.innerHTML = `
    <div class="greeting">Your Library</div>
    <div class="tile-grid" id="libraryGrid"></div>
  `;
  const grid = document.getElementById('libraryGrid');
  grid.innerHTML = items.map(p=>`
    <div class="tile" data-playlist="${p.id}">
      <div class="tile-cover" style="background:${gradientFor(p.hue)}">${escapeHtml(p.name)}</div>
      <div class="tile-name">${escapeHtml(p.name)}</div>
      <div class="tile-sub">${escapeHtml(p.desc || 'Playlist')}</div>
      <div class="tile-play" data-play="${p.id}">&#9654;</div>
    </div>
  `).join('');
  grid.querySelectorAll('.tile').forEach(t=>{
    t.addEventListener('click', (e)=>{
      if(e.target.closest('[data-play]')){
        playPlaylist(t.dataset.playlist);
        return;
      }
      showPlaylist(t.dataset.playlist);
    });
  });
  main.scrollTop = 0;
}

function playlistTracks(playlistId){
  if(playlistId === 'liked') return TRACKS.filter(t=>likedIds.has(t.id));
  const p = PLAYLISTS.find(x=>x.id===playlistId);
  return p ? p.trackIds.map(trackById).filter(Boolean) : [];
}

function showPlaylist(playlistId){
  currentView = { type:'playlist', id:playlistId };
  const isLiked = playlistId === 'liked';
  const meta = isLiked
    ? { name:'Liked Songs', desc:'Songs you have liked', hue:340 }
    : PLAYLISTS.find(p=>p.id===playlistId);
  if(!meta) return;
  const tracks = playlistTracks(playlistId);
  const main = document.getElementById('mainContent');
  main.innerHTML = `
    <div class="playlist-header">
      <div class="playlist-header-cover" style="background:${gradientFor(meta.hue)}">${escapeHtml(meta.name)}</div>
      <div class="playlist-header-text">
        <div class="kicker">Playlist</div>
        <h1>${escapeHtml(meta.name)}</h1>
        <p>${escapeHtml(meta.desc || '')} &middot; ${tracks.length} songs</p>
      </div>
    </div>
    <button class="playlist-play-btn" id="playlistPlayBtn">&#9654;</button>
    <div class="track-list" id="playlistTrackList"></div>
  `;
  const listEl = document.getElementById('playlistTrackList');
  if(!tracks.length){
    listEl.innerHTML = '<div class="empty-msg">Abhi koi gaana nahi hai yahan. Kisi track ka heart icon tap karke "Liked Songs" me add karo.</div>';
  } else {
    renderTrackRows(listEl, tracks, tracks);
  }
  document.getElementById('playlistPlayBtn').addEventListener('click', ()=> playPlaylist(playlistId));
  main.scrollTop = 0;
}

function renderTrackRows(container, tracks, queueForThese){
  container.innerHTML = tracks.map((t,i)=>`
    <div class="track-row ${currentIndex>=0 && queue[currentIndex] && queue[currentIndex].id===t.id ? 'playing':''}" data-id="${t.id}">
      <span class="track-index">${i+1}</span>
      <span class="track-row-cover" style="background:${gradientFor(t.hue)}"></span>
      <div class="track-row-meta">
        <div class="track-title">${escapeHtml(t.title)}</div>
        <div class="track-artist">${escapeHtml(t.artist)}</div>
      </div>
      <span class="track-genre">${escapeHtml(t.genre)}</span>
      <span class="track-heart ${likedIds.has(t.id)?'liked':''}" data-heart="${t.id}">${likedIds.has(t.id) ? '&#9829;' : '&#9825;'}</span>
      <span class="track-duration">${formatTime(t.duration)}</span>
    </div>
  `).join('');
  container.querySelectorAll('.track-row').forEach(row=>{
    row.addEventListener('click', (e)=>{
      if(e.target.closest('[data-heart]')) return;
      const id = Number(row.dataset.id);
      const idx = tracks.findIndex(t=>t.id===id);
      queue = queueForThese.slice();
      playAtIndex(tracks.findIndex(t=>t.id===id) >=0 ? queueForThese.findIndex(t=>t.id===id) : 0);
    });
  });
  container.querySelectorAll('[data-heart]').forEach(h=>{
    h.addEventListener('click', (e)=>{
      e.stopPropagation();
      toggleLike(Number(h.dataset.heart));
    });
  });
}

function toggleLike(id){
  if(likedIds.has(id)) likedIds.delete(id); else likedIds.add(id);
  refreshCurrentView();
  updateNowPlayingLike();
}
function refreshCurrentView(){
  if(currentView.type === 'home') showHome();
  else if(currentView.type === 'search') renderSearchResults();
  else if(currentView.type === 'library') showLibrary();
  else if(currentView.type === 'playlist') showPlaylist(currentView.id);
}

function playPlaylist(playlistId){
  const tracks = playlistTracks(playlistId);
  if(!tracks.length) return;
  queue = tracks.slice();
  playAtIndex(0);
  if(currentView.type !== 'playlist' || currentView.id !== playlistId) showPlaylist(playlistId);
}

// ===== Playback simulation (no real audio — this is a UI clone) =====
function playAtIndex(idx){
  if(idx < 0 || idx >= queue.length) return;
  currentIndex = idx;
  elapsed = 0;
  isPlaying = true;
  updateNowPlayingUI();
  startTick();
  refreshCurrentView();
}
function startTick(){
  clearInterval(tickTimer);
  tickTimer = setInterval(()=>{
    if(!isPlaying) return;
    const t = queue[currentIndex];
    if(!t) return;
    elapsed += 1;
    if(elapsed >= t.duration){
      if(repeatOn){ elapsed = 0; }
      else { goNext(true); return; }
    }
    updateProgressUI();
  }, 1000);
}
function goNext(auto){
  if(!queue.length) return;
  let nextIdx;
  if(shuffleOn) nextIdx = Math.floor(Math.random() * queue.length);
  else nextIdx = currentIndex + 1;
  if(nextIdx >= queue.length){
    if(!auto){ nextIdx = 0; } else { isPlaying = false; elapsed = 0; updateNowPlayingUI(); return; }
  }
  playAtIndex(nextIdx);
}
function goPrev(){
  if(!queue.length) return;
  if(elapsed > 3){ elapsed = 0; updateProgressUI(); return; }
  let prevIdx = currentIndex - 1;
  if(prevIdx < 0) prevIdx = 0;
  playAtIndex(prevIdx);
}

function updateNowPlayingUI(){
  const t = queue[currentIndex];
  const art = document.getElementById('npArt');
  const title = document.getElementById('npTitle');
  const artist = document.getElementById('npArtist');
  const playBtn = document.getElementById('playBtn');
  if(!t){
    title.textContent = 'Kuch bhi play nahi ho raha';
    artist.textContent = 'Ek gaana chuno shuru karne ke liye';
    art.style.background = 'linear-gradient(135deg, var(--panel-2), var(--line))';
    playBtn.innerHTML = '&#9654;';
    document.getElementById('npDuration').textContent = '0:00';
    return;
  }
  title.textContent = t.title;
  artist.textContent = t.artist;
  art.style.background = gradientFor(t.hue);
  playBtn.innerHTML = isPlaying ? '&#10073;&#10073;' : '&#9654;';
  document.getElementById('npDuration').textContent = formatTime(t.duration);
  document.getElementById('npSeek').max = t.duration;
  updateNowPlayingLike();
  updateProgressUI();
}
function updateProgressUI(){
  const t = queue[currentIndex];
  document.getElementById('npCurrentTime').textContent = formatTime(elapsed);
  document.getElementById('npSeek').value = t ? elapsed : 0;
}
function updateNowPlayingLike(){
  const t = queue[currentIndex];
  const btn = document.getElementById('npLikeBtn');
  if(!t){ btn.classList.remove('liked'); btn.innerHTML = '&#9825;'; return; }
  const liked = likedIds.has(t.id);
  btn.classList.toggle('liked', liked);
  btn.innerHTML = liked ? '&#9829;' : '&#9825;';
}

// ===== Now playing bar controls =====
document.getElementById('playBtn').addEventListener('click', ()=>{
  if(currentIndex === -1){
    if(!TRACKS.length) return;
    queue = TRACKS.slice();
    playAtIndex(0);
    return;
  }
  isPlaying = !isPlaying;
  updateNowPlayingUI();
});
document.getElementById('nextBtn').addEventListener('click', ()=> goNext(false));
document.getElementById('prevBtn').addEventListener('click', goPrev);
document.getElementById('shuffleBtn').addEventListener('click', (e)=>{
  shuffleOn = !shuffleOn;
  e.currentTarget.classList.toggle('active', shuffleOn);
});
document.getElementById('repeatBtn').addEventListener('click', (e)=>{
  repeatOn = !repeatOn;
  e.currentTarget.classList.toggle('active', repeatOn);
});
document.getElementById('npSeek').addEventListener('input', (e)=>{
  elapsed = Number(e.target.value);
  updateProgressUI();
});
document.getElementById('npLikeBtn').addEventListener('click', ()=>{
  const t = queue[currentIndex];
  if(!t) return;
  toggleLike(t.id);
});
document.getElementById('npVolume').addEventListener('input', ()=>{ /* visual only — no real audio */ });

// ===== Search input =====
document.getElementById('searchInput').addEventListener('input', (e)=>{
  searchQuery = e.target.value;
  if(currentView.type !== 'search'){
    document.querySelectorAll('.side-link').forEach(b=>b.classList.remove('active'));
    document.querySelector('[data-view="search"]').classList.add('active');
    showSearchView();
  } else {
    renderSearchResults();
  }
});

// ===== Mobile sidebar toggle =====
function closeSidebarMobile(){
  document.getElementById('sidebar').classList.remove('open');
}
document.getElementById('menuBtn').addEventListener('click', ()=>{
  document.getElementById('sidebar').classList.toggle('open');
});

// ===== Init =====
renderSidebar();
showHome();
updateNowPlayingUI();
