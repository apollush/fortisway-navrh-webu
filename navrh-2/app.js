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

// Prehliadka štúdia: tlačidlo (aj v hero) posunie k videu a spustí ho so zvukom.
document.querySelectorAll('[data-prehrat]').forEach((b) => b.addEventListener('click', (e) => {
  const v = document.getElementById(b.dataset.prehrat);
  if (!v) return;
  e.preventDefault();
  v.controls = true;
  v.closest('.prehliadka')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  v.play().catch(() => {});
}));
document.querySelectorAll('.prehliadka video').forEach((v) => {
  const s = v.closest('.prehliadka');
  v.addEventListener('play', () => { v.controls = true; s.classList.add('hra'); });
});

// Výber procedúry (záložky): klik aj šípky na klávesnici.
document.querySelectorAll('.vyber').forEach((sekcia) => {
  const taby = [...sekcia.querySelectorAll('[role="tab"]')];
  const zvol = (t) => {
    taby.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  };
  taby.forEach((t, i) => {
    t.addEventListener('click', () => zvol(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const n = taby[(i + d + taby.length) % taby.length];
      zvol(n); n.focus();
    });
  });
});

// Tlačidlo „Rezervovať“ pri odporúčanej procedúre ju rovno predvyplní vo formulári.
document.querySelectorAll('[data-volba]').forEach((a) => a.addEventListener('click', () => {
  const sel = document.querySelector('#rezervacia select[name="procedura"]');
  if (!sel) return;
  const o = [...sel.options].find((x) => x.text === a.dataset.volba);
  if (o) sel.value = o.value || o.text;
}));

// Poukážky: výber hodnoty kliknutím na kartu, prepojený s formulárom.
document.querySelectorAll('.hodnoty').forEach((skupina) => {
  const karty = [...skupina.querySelectorAll('[data-hodnota]')];
  const sel = document.querySelector('select[name="poukazka"]');
  const vypis = document.querySelector('[data-vybrana]');
  const suma = document.querySelector('.suma-pole');
  const nastav = (hod) => {
    karty.forEach((k) => {
      const on = k.dataset.hodnota === hod;
      k.setAttribute('aria-checked', on);
      k.querySelector('.hodnota__txt').textContent = on ? 'Vybrané' : 'Vybrať';
    });
    if (sel) sel.value = hod;
    if (vypis) vypis.textContent = hod;
    if (suma) suma.hidden = hod !== 'Ľubovoľná suma';
  };
  karty.forEach((k) => k.addEventListener('click', () => nastav(k.dataset.hodnota)));
  if (sel) sel.addEventListener('change', () => nastav(sel.value));
  nastav(karty.find((k) => k.getAttribute('aria-checked') === 'true')?.dataset.hodnota || karty[0].dataset.hodnota);
});

// Posúvač recenzií: šípky, bodky, potiahnutie prstom (natívny scroll so snapom).
document.querySelectorAll('.recenzie-sekcia').forEach((sek) => {
  const pas = sek.querySelector('.posuvnik');
  const sipky = [sek.querySelector('[data-posun="-1"]'), sek.querySelector('[data-posun="1"]')];
  const body = sek.querySelector('.posuvnik__body');
  const karty = [...pas.children];
  const krok = () => karty[0].getBoundingClientRect().width + parseFloat(getComputedStyle(pas).columnGap || 20);
  const naStranu = () => Math.max(1, Math.round(pas.clientWidth / krok()));
  const kresliBody = () => {
    const stran = Math.ceil(karty.length / naStranu());
    body.innerHTML = '';
    if (stran < 2) return;
    for (let i = 0; i < stran; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.addEventListener('click', () => pas.scrollTo({ left: i * naStranu() * krok() }));
      body.appendChild(b);
    }
  };
  const aktualizuj = () => {
    const max = pas.scrollWidth - pas.clientWidth - 2;
    sipky[0].disabled = pas.scrollLeft <= 2;
    sipky[1].disabled = pas.scrollLeft >= max;
    const i = Math.round(pas.scrollLeft / (naStranu() * krok()));
    [...body.children].forEach((b, j) => b.setAttribute('aria-current', j === i || (pas.scrollLeft >= max && j === body.children.length - 1)));
  };
  sipky.forEach((b) => b.addEventListener('click', () => pas.scrollBy({ left: Number(b.dataset.posun) * naStranu() * krok() })));
  pas.addEventListener('scroll', () => requestAnimationFrame(aktualizuj), { passive: true });
  pas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { pas.scrollBy({ left: krok() }); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { pas.scrollBy({ left: -krok() }); e.preventDefault(); }
  });
  addEventListener('resize', () => { kresliBody(); aktualizuj(); });
  kresliBody(); aktualizuj();
});

// Odkazy na sekcie (Galéria, Recenzie…):
// – na tej istej stránke len plynulo posunú, bez nového načítania stránky,
// – z inej stránky posunú po načítaní a fotky v cieľovej sekcii načítajú hneď.
const cesta = (p) => p.replace(/index\.html$/, '');
const naSekciu = (id, plynulo) => {
  const ciel = document.getElementById(id);
  if (!ciel) return false;
  ciel.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
  ciel.scrollIntoView({ behavior: plynulo ? 'smooth' : 'instant', block: 'start' });
  return true;
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href*="#"]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || cesta(url.pathname) !== cesta(location.pathname) || url.hash.length < 2) return;
  if (naSekciu(decodeURIComponent(url.hash.slice(1)), true)) {
    e.preventDefault();
    history.replaceState(null, '', url.hash);
    a.closest('details')?.removeAttribute('open');
  }
});
if (location.hash.length > 1) {
  const id = decodeURIComponent(location.hash.slice(1));
  if (naSekciu(id, false)) addEventListener('load', () => naSekciu(id, false));
}
