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
