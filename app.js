import {homeContent, studio, projects, projectURL, desktopImage, wa, tg, carePlans} from './home-content.mjs?v=locale1';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

const systemDark = matchMedia('(prefers-color-scheme: dark)');
const themes = ['dark', 'light', 'auto'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function preference(key, options) {
  try {
    const value = localStorage.getItem('somon-' + key);
    if (options.includes(value)) return value;
  } catch {}
  return options[0];
}
function save(key, value) {
  try { localStorage.setItem('somon-' + key, value); } catch {}
}

const lang = document.documentElement.lang;
const {t, tr, projectAlt, projectCards, quote, carePrice} = homeContent(lang);
let theme = preference('theme', themes);
let slide = 0;
let filter = 0;
let plan = 0;
const extras = new Set();

const showcaseColors = {
  velora: ['#c7a1ff', '#97b5ff'],
  florea: ['#80eac3', '#ffabce'],
  aurum: ['#f8cf7f', '#ffe4b0'],
  fabric: ['#ffb696', '#ffefc5'],
  merve: ['#ff8ba7', '#ffa698'],
  denta: ['#85ebfb', '#99baff'],
  'coffee-luxe': ['#e9b37d', '#fbe0a9'],
  barber: ['#e9bf59', '#e9d9aa']
};
const hero = $('#home');
const slideScreen = $('.screen-view');
const stepGroup = $('.showcase-steps');
const play = $('#showcasePlay');
let paused = reduced.matches;
let visible = true;
let progress;
let requested = 0;
let requestId = 0;
const sceneLayers = [$('.hero-light'), $('.demo-light')].map(parent =>
  projects.map(project => {
    const layer = document.createElement('i');
    const [key, fill] = showcaseColors[project.img];
    layer.style.setProperty('--scene-key', key);
    layer.style.setProperty('--scene-fill', fill);
    parent.append(layer);
    return layer;
  })
);
const steps = projects.map((project, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', project.name);
  button.style.setProperty('--scene-key', showcaseColors[project.img][0]);
  button.innerHTML = '<span class="showcase-segment" aria-hidden="true"><i></i></span>';
  button.addEventListener('click', () => displaySlide(index));
  stepGroup.append(button);
  return button;
});

function syncShowcase() {
  const playing = visible && !document.hidden && !paused;
  if (progress && progress.playState !== 'finished') {
    if (playing) progress.play();
    else progress.pause();
  }
  hero.classList.toggle('showcase-idle', !playing);
  play.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  play.setAttribute('aria-label', paused
    ? t('Запустить слайдер|Оғози слайдер|Play slideshow')
    : t('Приостановить слайдер|Таваққуфи слайдер|Pause slideshow'));
}

function startProgress() {
  progress?.cancel();
  progress = steps[slide].querySelector('i').animate(
    [{transform:'scaleX(0)'}, {transform:'scaleX(1)'}],
    {duration:5000, easing:'linear', fill:'forwards'}
  );
  progress.onfinish = () => displaySlide(slide + 1);
  syncShowcase();
}

function updateSlide() {
  const project = projects[slide];
  $('#screen').href = projectURL(project);
  $('#current').textContent = project.name;
  $('#number').textContent = String(slide + 1).padStart(2, '0');
  $('#projectTotal').textContent = String(projects.length).padStart(2, '0');
  $('#projectCount').textContent = projects.length + '+';
  sceneLayers.forEach(layers => layers.forEach((layer, index) => {
    layer.classList.toggle('is-active', index === slide);
  }));
  steps.forEach((button, index) => {
    button.setAttribute('aria-current', String(index === slide));
  });
  startProgress();
}

async function displaySlide(index) {
  const id = ++requestId;
  requested = (index + projects.length) % projects.length;
  if (requested === slide) {
    startProgress();
    return;
  }
  progress?.cancel();
  progress = undefined;
  const project = projects[requested];
  const image = new Image();
  image.src = desktopImage(project);
  image.alt = projectAlt(project);
  try {
    await image.decode();
  } catch {
    if (id === requestId) {
      requested = slide;
      startProgress();
    }
    return;
  }
  if (id !== requestId) return;
  const previous = slideScreen.lastElementChild;
  slideScreen.replaceChildren(previous, image);
  previous.alt = '';
  if (reduced.matches) previous.remove();
  else image.animate([{opacity:0}, {opacity:1}], {duration:900, easing:'ease'}).onfinish = () => previous.remove();
  slide = requested;
  updateSlide();
}

const careBilling = $('#care-billing');
const careGrid = $('#care-plans');

function updateQuote() {
  const {total, whatsapp, telegram} = quote(plan, extras);
  $('#sum').textContent = total;
  $('#quote').href = whatsapp;
  $('#quoteTelegram').href = telegram;
}
function updateCare() {
  const yearly = careBilling.querySelector(':checked').value === 'year';
  carePlans.forEach((plan, index) => {
    const card = careGrid.children[index];
    const {total, period, previous, whatsapp, telegram} = carePrice(plan, yearly);
    const price = card.querySelector('.care-price');
    price.querySelector('strong').textContent = total;
    price.querySelector('span').textContent = period;
    price.querySelector('s').textContent = previous;
    price.querySelector('s').hidden = !yearly;
    const [whatsappLink, telegramLink] = card.querySelectorAll('.care-links a');
    whatsappLink.href = whatsapp;
    telegramLink.href = telegram;
  });
}

function applyTheme() {
  const effective = theme === 'auto' ? (systemDark.matches ? 'dark' : 'light') : theme;
  document.documentElement.dataset.theme = effective;
  $('meta[name="theme-color"]').content = effective === 'dark' ? '#09090b' : '#faf9f8';
  $('#theme').value = theme;
  $('#themeIcon').setAttribute('href', '#' + (theme === 'auto' ? 'auto' : theme === 'light' ? 'sun' : 'moon'));
}

const form = $('#brief');
const submit = form.querySelector('[data-t="send"]');
const status = form.querySelector('output');
let sending = false;
let formState = '';

function updateFormStatus() {
  submit.textContent = tr(sending ? 'pending' : 'send');
  status.textContent = formState ? tr(formState) : '';
}
$('#lang').addEventListener('change', event => {
  location.assign(event.target.value + location.hash);
});
$('#theme').addEventListener('change', event => {
  theme = event.target.value;
  save('theme', theme);
  applyTheme();
});
systemDark.addEventListener('change', applyTheme);

const menu = $('.menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
$('#nav').addEventListener('click', event => {
  if (event.target.closest('a')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
  toggleMenu(false);
  menu.focus();
});

$('#prev').addEventListener('click', () => displaySlide(requested - 1));
$('#next').addEventListener('click', () => displaySlide(requested + 1));
play.addEventListener('click', () => {
  paused = !paused;
  syncShowcase();
});
document.addEventListener('visibilitychange', syncShowcase);
reduced.addEventListener('change', () => {
  paused = reduced.matches;
  syncShowcase();
});
const stage = $('.stage');
let startX = null;
let swipeAt = -Infinity;
stage.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') startX = event.clientX;
});
stage.addEventListener('pointercancel', () => { startX = null; });
stage.addEventListener('pointerup', event => {
  if (event.pointerType !== 'touch' || startX === null) return;
  const distance = event.clientX - startX;
  startX = null;
  if (Math.abs(distance) > 44) {
    swipeAt = performance.now();
    displaySlide(requested + (distance < 0 ? 1 : -1));
  }
});
stage.addEventListener('click', event => {
  if (event.detail && performance.now() - swipeAt < 350) event.preventDefault();
});
stage.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || reduced.matches) return;
  const rect = stage.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  stage.style.setProperty('--laptop-tilt', `rotateX(${-y * 8}deg) rotateY(${x * 12}deg)`);
});
stage.addEventListener('pointerleave', () => stage.style.removeProperty('--laptop-tilt'));
const keyRows = [
  'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ⏻',
  '` 1 2 3 4 5 6 7 8 9 0 - = ⌫',
  'tab Q W E R T Y U I O P [ ] \\',
  'caps A S D F G H J K L ; ’ enter',
  'shift Z X C V B N M , . / shift',
  'fn ctrl alt ⌘ space ⌘ alt ← ↑ ↓ →'
];
$('.keys').innerHTML = keyRows.map(row => '<div>' + row.split(' ').map(key => {
  const size = key === 'space' ? ' class="key-space"' : key.length > 1 ? ' class="key-wide"' : '';
  return '<span' + size + '>' + (key === 'space' ? '' : key) + '</span>';
}).join('') + '</div>').join('');

const hoverCards = '.project, .plan, .care-card, #compare .panel, #people .role';
const main = $('#main');
main.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  const card = event.target.closest(hoverCards);
  if (!card) return;
  card.classList.add('card-hover');
  if (reduced.matches) return;
  const {left, top, width, height} = card.getBoundingClientRect();
  const x = (event.clientX - left) / width - .5;
  const y = (event.clientY - top) / height - .5;
  card.style.setProperty('--card-tilt', `rotateX(${-y * 7}deg) rotateY(${x * 7}deg)`);
});
main.addEventListener('pointerout', event => {
  const card = event.target.closest(hoverCards);
  if (!card || card.contains(event.relatedTarget)) return;
  card.classList.remove('card-hover');
  card.style.removeProperty('--card-tilt');
});

$('#filters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  filter = Number(button.dataset.filter);
  const {filters, cards} = projectCards(filter);
  $('#filters').innerHTML = filters;
  $('#projects').innerHTML = cards;
  $('#filters [data-filter="' + filter + '"]').focus();
});
$('#plans').addEventListener('change', event => {
  plan = Number(event.target.value);
  updateQuote();
});
careBilling.addEventListener('change', updateCare);
$('#extras').addEventListener('change', event => {
  const index = Number(event.target.value);
  if (event.target.checked) extras.add(index);
  else extras.delete(index);
  updateQuote();
});

form.querySelectorAll('.channels button').forEach(button => {
  button.disabled = false;
  button.addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const message = ['Somon Digital', ...['name', 'contact', 'message'].map((key, index) =>
      tr(['name','reply','message'][index]) + ': ' + data.get(key).trim())].join('\n');
    window.open(button.value === 'wa' ? wa(message) : tg(message), '_blank', 'noopener');
  });
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending) return;
  const data = new FormData(form);
  sending = true;
  formState = 'pending';
  submit.disabled = true;
  updateFormStatus();
  const fields = all('#brief input, #brief textarea');
  fields.forEach(field => { field.readOnly = true; });
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: data,
      headers: {Accept: 'application/json'}
    });
    if (!response.ok) throw new Error('Form submission rejected');
    form.reset();
    formState = 'sent';
  } catch {
    formState = 'error';
  } finally {
    sending = false;
    fields.forEach(field => { field.readOnly = false; });
    submit.disabled = false;
    updateFormStatus();
  }
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncShowcase();
  }).observe($('.showcase'));
  new IntersectionObserver(([entry]) => {
    $('.quick').classList.toggle('hide', entry.isIntersecting);
  }, {threshold: .12}).observe($('#contact'));
}

applyTheme();
$('#reviews').hidden = !studio.reviews.length;
for (const review of studio.reviews) {
  const card = document.createElement('article');
  card.className = 'panel';
  const author = document.createElement('h3');
  author.textContent = review.author;
  const content = document.createElement(review.image ? 'img' : 'p');
  if (review.image) {
    content.src = review.image;
    content.alt = review.text || tr('reviews');
    content.loading = 'lazy';
  } else {
    content.textContent = review.text;
  }
  card.append(author, content);
  $('#messages').append(card);
}
$('#lang').selectedIndex = [...$('#lang').options].findIndex(option => option.defaultSelected);
$('#prev').setAttribute('aria-label', tr('prev'));
$('#next').setAttribute('aria-label', tr('next'));
stepGroup.setAttribute('aria-label', tr('work'));
slideScreen.lastElementChild.alt = projectAlt(projects[slide]);
updateQuote();
updateSlide();
