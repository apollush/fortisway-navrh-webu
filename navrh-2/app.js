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

// Odkaz z inej stránky (napr. /#recenzie): po načítaní posunie na sekciu,
// aj keď sa medzitým načítali obrázky a video a stránka sa natiahla.
if (location.hash.length > 1) {
  const ciel = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (ciel) {
    const posun = () => ciel.scrollIntoView({ behavior: 'instant', block: 'start' });
    posun();
    addEventListener('load', posun);
  }
}

// Galéria: klik zväčší fotku, šípky/klávesy/potiahnutie prstom listujú, video sa prehrá.
(() => {
  const lb = document.querySelector('dialog.lightbox');
  const polozky = [...document.querySelectorAll('[data-galeria]')];
  if (!lb || !polozky.length) return;
  const media = lb.querySelector('.lightbox__media');
  const popis = lb.querySelector('.lightbox__popis');
  let i = 0;
  const ukaz = (n) => {
    i = (n + polozky.length) % polozky.length;
    const a = polozky[i];
    media.innerHTML = '';
    if (a.dataset.typ === 'video') {
      const v = document.createElement('video');
      v.src = a.getAttribute('href'); v.controls = true; v.playsInline = true; v.autoplay = true;
      v.poster = a.querySelector('img').getAttribute('src');
      media.appendChild(v);
    } else {
      const img = document.createElement('img');
      img.src = a.getAttribute('href'); img.alt = a.querySelector('img').alt;
      media.appendChild(img);
    }
    popis.textContent = `${a.dataset.popis} · ${i + 1} / ${polozky.length}`;
  };
  polozky.forEach((a, n) => a.addEventListener('click', (e) => { e.preventDefault(); ukaz(n); lb.showModal(); }));
  lb.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lb]');
    if (b) { b.dataset.lb === 'zavriet' ? lb.close() : ukaz(i + Number(b.dataset.lb)); return; }
    if (e.target === lb) lb.close();
  });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') ukaz(i + 1);
    if (e.key === 'ArrowLeft') ukaz(i - 1);
  });
  lb.addEventListener('close', () => { media.innerHTML = ''; polozky[i].focus(); });
  let x0 = null;
  lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) ukaz(i + (dx < 0 ? 1 : -1));
  });
})();
