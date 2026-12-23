// Site header: phone menu. Used on every page.
const toggle = document.querySelector('.nav-toggle');
const label = toggle.textContent;
export const nav = document.querySelector('.nav');
function setNav(open) {
  nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open);
  toggle.textContent = open ? toggle.dataset.close : label; document.body.style.overflow = open ? 'hidden' : '';
}
toggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));
document.querySelectorAll('#nav-links a').forEach(a => a.addEventListener('click', () => setNav(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); toggle.focus(); } });
