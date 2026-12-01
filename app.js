// Prototyp: formuláre sa neodosielajú, len ukážu potvrdenie.
document.querySelectorAll('form[data-prototyp]').forEach((f) => {
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    f.querySelector('.formular__ok').style.display = 'block';
  });
});
// Zavrie mobilné menu po kliknutí na odkaz.
document.querySelectorAll('.mobil-menu__panel a').forEach((a) =>
  a.addEventListener('click', () => a.closest('details').removeAttribute('open')));
// Intro video v okne: otvorí sa a spustí, pri zatvorení sa zastaví.
document.querySelectorAll('[data-video-otvor]').forEach((b) => b.addEventListener('click', () => {
  const d = document.getElementById(b.dataset.videoOtvor);
  d.showModal();
  d.querySelector('video').play().catch(() => {});
}));
document.querySelectorAll('dialog.video-dialog').forEach((d) => {
  d.addEventListener('close', () => d.querySelector('video').pause());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.querySelector('[data-video-zavri]').addEventListener('click', () => d.close());
});
