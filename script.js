const eventConfig = {
  eventStart: '2027-01-09T07:00:00+07:00',
  registrationUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfglBKJW3IXBeExrfIYt5uI-sfTzuSiyWMtEgE1HJI4EshOpQ/formResponse',
  sponsorshipDeckUrl: '',
  schedule: [
    { title: 'Prompt announcement', text: 'The Organizing Committee reveals the theme, problem statement and challenge requirements.' },
    { title: 'Product development', text: 'Research, brainstorm and build your idea into a working product or solution.' },
    { title: 'Lunch break', text: 'Refuel together. Every contestant receives one complimentary lunch from the Organizing Committee.' },
    { title: 'Product submission', text: 'Polish your project and submit it before the official deadline.' },
    { title: 'Pitching & evaluation', text: 'Share your idea, process and practical value with the Judging Panel.' },
    { title: 'Closing & awards', text: 'Celebrate the day as outstanding individuals and teams receive their awards.' },
  ],
  sponsorSlots: ['Lead partner', 'Technology partner', 'Education partner', 'Community partner', 'Supporter', 'Supporter', 'Partner slot', 'Your logo here'],
};

const countdown = document.querySelector('#countdown');
document.querySelectorAll('[data-registration]').forEach((link) => {
  link.href = eventConfig.registrationUrl;
});
const eventStart = new Date(eventConfig.eventStart).getTime();
const twoDigits = (value) => String(value).padStart(2, '0');

function updateCountdown() {
  const remaining = Math.max(0, eventStart - Date.now());
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  if (countdown) {
    countdown.innerHTML = [
      ['days', days], ['hrs', twoDigits(hours)], ['min', twoDigits(minutes)], ['sec', twoDigits(seconds)],
    ].map(([label, value]) => `<span class="countdown-unit"><strong>${value}</strong><small>${label}</small></span>`).join('<i aria-hidden="true">:</i>');
  }
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

const timelineProgress = document.querySelector('#timeline-progress');
const timelineStage = document.querySelector('#timeline-stage');
const timelineCounter = document.querySelector('#timeline-counter');
const previousButton = document.querySelector('#timeline-prev');
const nextButton = document.querySelector('#timeline-next');
let activeStage = 0;

function renderTimeline() {
  const stage = eventConfig.schedule[activeStage];
  timelineCounter.textContent = `${twoDigits(activeStage + 1)} / ${twoDigits(eventConfig.schedule.length)}`;
  timelineStage.setAttribute('aria-label', `Stage ${activeStage + 1} of ${eventConfig.schedule.length}: ${stage.title}`);
  timelineStage.classList.remove('is-changing', 'is-finale');
  timelineStage.innerHTML = `<span class="stage-number">STAGE ${twoDigits(activeStage + 1)}</span><span class="stage-spark" aria-hidden="true">✳</span><h3>${stage.title}</h3><p>${stage.text}</p>${activeStage === eventConfig.schedule.length - 1 ? '<div class="graffiti-pop" aria-label="The dragon says: You built it!">YOU<br>BUILT<br><strong>IT!</strong><i>✦</i></div>' : ''}`;
  requestAnimationFrame(() => timelineStage.classList.add('is-changing', ...(activeStage === eventConfig.schedule.length - 1 ? ['is-finale'] : [])));
  timelineProgress.querySelectorAll('button').forEach((button, index) => {
    const selected = index === activeStage;
    button.classList.toggle('selected', selected);
    if (selected) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  previousButton.disabled = activeStage === 0;
  nextButton.disabled = activeStage === eventConfig.schedule.length - 1;
}

eventConfig.schedule.forEach((stage, index) => {
  const button = document.createElement('button');
  button.className = 'timeline-stop';
  button.type = 'button';
  button.setAttribute('aria-label', `Show stage ${index + 1}: ${stage.title}`);
  button.textContent = twoDigits(index + 1);
  button.addEventListener('click', () => { activeStage = index; renderTimeline(); });
  timelineProgress.appendChild(button);
});

previousButton.addEventListener('click', () => {
  if (activeStage > 0) { activeStage -= 1; renderTimeline(); }
});
nextButton.addEventListener('click', () => {
  if (activeStage < eventConfig.schedule.length - 1) { activeStage += 1; renderTimeline(); }
});
renderTimeline();

document.querySelectorAll('[data-prize-toggle]').forEach((box) => {
  box.addEventListener('click', () => {
    const isRevealed = box.classList.toggle('revealed');
    box.setAttribute('aria-expanded', String(isRevealed));
    box.querySelector('.prize-reveal').setAttribute('aria-hidden', String(!isRevealed));
  });
});

const sponsorGrid = document.querySelector('#sponsor-grid');
eventConfig.sponsorSlots.forEach((label) => {
  const slot = document.createElement('div');
  slot.className = 'sponsor-slot zoom-box';
  slot.innerHTML = `<div class="sponsor-slot-mark" aria-hidden="true">✦</div><span>${label.toUpperCase()}</span>`;
  sponsorGrid.appendChild(slot);
});

const menuToggle = document.querySelector('[data-menu-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');
menuToggle.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  mobileMenu.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}));

document.querySelectorAll('a[href=""]').forEach((link) => link.addEventListener('click', (event) => event.preventDefault()));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (window.lottie && !reduceMotion) {
  document.querySelectorAll('[data-lottie]').forEach((container) => {
    window.lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: container.dataset.lottie,
    });
    container.classList.add('has-lottie');
  });
}

const zoomBoxes = document.querySelectorAll('.info-card, .timeline-experience, .register-panel, .contact-item, .sponsor-slot, .nstc-photo, .about-dragon');
zoomBoxes.forEach((box) => box.classList.add('zoom-box'));
if ('IntersectionObserver' in window && !reduceMotion) {
  const zoomObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('in-view', entry.isIntersecting));
  }, { threshold: 0.18 });
  zoomBoxes.forEach((box) => zoomObserver.observe(box));
} else {
  zoomBoxes.forEach((box) => box.classList.add('in-view'));
}
