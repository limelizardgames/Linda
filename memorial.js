'use strict';
const $ = selector => document.querySelector(selector);
const viewer = $('#viewer');
const theater = $('#theater');
const library = $('#library');
const seek = $('#seek');
const toggle = $('#toggle');
const caption = $('#caption');
const guestbook = $('#guestbook');
const slideDuration = 6500;
const path = item => 'photos/' + String(item.id).padStart(3,'0') + '.jpg';
const dateLabel = value => !value ? '' : value.length === 4 ? value :
  new Date(value + 'T12:00:00').toLocaleDateString('en-US', {dateStyle:'long'});
const describe = item => item.alt || 'Photograph from Linda’s family album';
let position = 0;
let timer;
let playing = false;
let visible = false;
let touchStart;

function render() {
  const item = album[position];
  const total = album.length;
  $('#photo').alt = describe(item);
  $('#photo').src = path(item);
  $('#frame').style.setProperty('--photo', 'url("' + path(item) + '")');
  $('.before img').src = path(album[(position + total - 1) % total]);
  $('.after img').src = path(album[(position + 1) % total]);
  seek.max = total;
  seek.value = position + 1;
  const number = (position + 1) + ' of ' + total;
  seek.setAttribute('aria-valuetext', number);
  $('#count').textContent = number;
  caption.replaceChildren();
  if (item.date) {
    const date = document.createElement('small');
    date.textContent = dateLabel(item.date);
    caption.append(date);
  }
  caption.append(item.caption || describe(item));
}
function schedule() {
  clearTimeout(timer);
  if (playing && (visible || theater.open) && !document.hidden && !library.open && !guestbook.open) {
    timer = setTimeout(() => move(1), slideDuration);
  }
}
function play(on) {
  playing = on;
  $('#toggle use').setAttribute('href', on ? '#pause' : '#play');
  $('#toggle span').textContent = on ? 'Pause' : 'Play';
  caption.setAttribute('aria-live', on ? 'off' : 'polite');
  schedule();
}
// Once started, the slideshow loops until someone presses Pause or plays the video.
// Changing photos by hand only restarts the timer for the photo on screen.
function goTo(index) {
  position = (index + album.length) % album.length;
  render();
  schedule();
}
const move = step => goTo(position + step);
function showViewer() {
  viewer.focus({preventScroll:true});
  viewer.scrollIntoView({block:'center'});
}
function expand(on) {
  const button = $('.expand');
  if (on) {
    theater.append(viewer);
    theater.showModal();
  } else {
    if (theater.open) theater.close();
    $('#slideshow').append(viewer);
    showViewer();
  }
  $('.expand use').setAttribute('href', on ? '#close' : '#expand');
  button.title = on ? 'Close expanded slideshow' : 'Expand slideshow';
  button.setAttribute('aria-label',button.title);
  button.focus({preventScroll:true});
  schedule();
}
$('.expand').onclick = () => expand(!theater.open);
theater.oncancel = event => {event.preventDefault(); expand(false);};
$('.prev').onclick = () => move(-1);
$('.next').onclick = () => move(1);
toggle.onclick = () => {
  if (!playing) $('#player').pause();
  play(!playing);
};
$('#watch').onclick = event => {
  event.preventDefault();
  $('#player').pause();
  showViewer();
  play(true);
};
seek.oninput = () => goTo(Number(seek.value) - 1);
viewer.addEventListener('keydown', event => {
  if (event.metaKey || event.altKey || event.ctrlKey || event.target === seek) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  } else if (event.code === 'Space' && event.target === viewer) {
    event.preventDefault();
    play(!playing);
  }
});
$('.film').addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
},{passive:true});
$('.film').addEventListener('touchend', event => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX - touchStart.clientX;
  const dy = event.changedTouches[0].clientY - touchStart.clientY;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.6)) move(dx < 0 ? 1 : -1);
  touchStart = null;
},{passive:true});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  schedule();
},{threshold:0.12}).observe(viewer);
document.addEventListener('visibilitychange', schedule);
render();

function fillGallery() {
  const tiles = $('#tiles');
  tiles.replaceChildren();
  album.forEach((item,i) => {
    const tile = document.createElement('button');
    const image = new Image();
    image.loading = 'lazy';
    image.src = path(item).replace("photos/", "thumbs/");
    image.alt = describe(item);
    tile.setAttribute('aria-label', [i+1,dateLabel(item.date),item.alt].filter(Boolean).join('. '));
    if (i === position) tile.setAttribute('aria-current','true');
    tile.append(image);
    tile.onclick = () => {
      goTo(i);
      library.close();
      showViewer();
    };
    tiles.append(tile);
  });
  const current = tiles.children[position];
  tiles.scrollTop = current.offsetTop - tiles.offsetTop - 6;
}
$('#album-count').textContent = album.length + ' photos';
$('#browse').setAttribute('aria-label','Browse all photos');
$('#browse').onclick = () => {
  library.showModal();
  schedule();
  fillGallery();
};
library.addEventListener('close', schedule);
guestbook.addEventListener('close', schedule);
document.querySelectorAll('.dismiss').forEach(btn => {
  btn.onclick = () => btn.closest('dialog').close();
});

// The memorial video is stored as one file per song and plays straight through.
const player = $('#player');
const parts = [...document.querySelectorAll('#parts button')];
let part = 0;
function loadPart(index) {
  const captionsOn = player.textTracks[0]?.mode === 'showing';
  part = index;
  const file = 'video/' + parts[index].dataset.part;
  const track = document.createElement('track');
  Object.assign(track, {kind:'captions', srclang:'en', label:'English', src:file + '.vtt'});
  player.querySelector('track').replaceWith(track);
  player.src = file + '.mp4';
  if (captionsOn) track.track.mode = 'showing';
  parts.forEach((button,i) => button.setAttribute('aria-pressed', i === index));
}
function playVideo() {
  // Browsers may refuse to start playback; the player's own controls still work.
  player.play().catch(() => {});
}
parts.forEach((button,i) => {
  button.onclick = () => {loadPart(i); playVideo();};
});
player.onplay = () => play(false);
player.onended = () => {
  const last = part === parts.length - 1;
  loadPart(last ? 0 : part + 1);
  if (!last) playVideo();
};
$('#watch-video').onclick = event => {
  event.preventDefault();
  player.scrollIntoView({block:'center'});
  player.focus({preventScroll:true});
  playVideo();
};

const nav = [...document.querySelectorAll('nav a')];
function indicateSection() {
  let current = nav.filter(link => $(link.hash).getBoundingClientRect().top <= innerHeight*.35).pop() || nav[0];
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = nav.at(-1);
  nav.forEach(link => link === current ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
}
window.addEventListener('scroll', indicateSection, {passive:true});
indicateSection();

// This private guestbook never sends messages over the network.
const storageKey = 'linda-autry-memorial-v1';
let messages = [];
function warnStorage() {
  $('#notice').textContent = $('#privacy').textContent = 'Browser storage is unavailable. Messages last only until this page closes or reloads.';
}
try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(stored)) messages = stored;
  localStorage.setItem(storageKey, JSON.stringify(messages));
} catch {warnStorage();}
function drawMessages() {
  const area = $('#messages');
  area.replaceChildren();
  messages.forEach(({author,memory},i) => {
    const note = document.createElement('article');
    const body = document.createElement('p');
    body.textContent = memory;
    const name = document.createElement('strong');
    name.textContent = author;
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label','Remove tribute by ' + author);
    remove.onclick = () => {
      if (confirm('Remove this tribute from this browser?')) {
        messages.splice(i,1);
        saveMessages();
      }
    };
    note.append(body,name,remove);
    area.append(note);
  });
}
function saveMessages() {
  try {localStorage.setItem(storageKey, JSON.stringify(messages));}
  catch {warnStorage();}
  drawMessages();
}
document.querySelectorAll('.write').forEach(button => {
  button.onclick = () => {player.pause(); guestbook.showModal(); schedule();};
});
$('form').onsubmit = event => {
  event.preventDefault();
  const form = event.currentTarget;
  const author = form.elements.author.value.trim();
  const memory = form.elements.memory.value.trim();
  if (!author || !memory) {
    form.elements[!author ? 'author' : 'memory'].focus();
    return;
  }
  messages.unshift({author,memory});
  saveMessages();
  form.reset();
  guestbook.close();
  $('#messages').scrollIntoView({block:'center'});
};
drawMessages();
