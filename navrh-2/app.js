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
    if (suma) {
      const ina = hod === 'Ľubovoľná suma';
      suma.hidden = !ina;
      const pole = suma.querySelector('input');
      pole.disabled = !ina;
      pole.required = ina;
      if (!ina) pole.value = '';
    }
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

// Galéria: klik zväčší fotku; šípky, náhľady, klávesy a potiahnutie prstom listujú; video sa prehrá.
(() => {
  const lb = document.querySelector('dialog.lightbox');
  const polozky = [...document.querySelectorAll('[data-galeria]')];
  if (!lb || !polozky.length) return;
  const media = lb.querySelector('.lightbox__media');
  const popis = lb.querySelector('.lightbox__popis');
  const nahlady = [...lb.querySelectorAll('[data-lb-ide]')];
  let i = 0;
  const ukaz = (n) => {
    i = (n + polozky.length) % polozky.length;
    const a = polozky[i];
    media.innerHTML = '';
    if (a.dataset.typ === 'video') {
      const v = document.createElement('video');
      v.src = a.getAttribute('href'); v.controls = true; v.playsInline = true; v.autoplay = true;
      v.poster = a.dataset.nahlad;
      media.appendChild(v);
    } else {
      const img = document.createElement('img');
      img.src = a.getAttribute('href'); img.alt = a.dataset.popis;
      media.appendChild(img);
    }
    popis.textContent = `${a.dataset.popis} · ${i + 1} / ${polozky.length}`;
    nahlady.forEach((b, j) => b.setAttribute('aria-current', j === i));
    nahlady[i]?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  polozky.forEach((a, n) => a.addEventListener('click', (e) => {
    e.preventDefault();
    lb.showModal();
    ukaz(n);
  }));
  lb.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lb-ide]');
    if (t) { ukaz(Number(t.dataset.lbIde)); return; }
    const b = e.target.closest('[data-lb]');
    if (b) { if (b.dataset.lb === 'zavriet') lb.close(); else ukaz(i + Number(b.dataset.lb)); return; }
    if (e.target === lb) lb.close();
  });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { ukaz(i + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { ukaz(i - 1); e.preventDefault(); }
  });
  lb.addEventListener('close', () => {
    media.innerHTML = '';
    const p = polozky[i];
    (p.offsetParent ? p : polozky[0]).focus({ preventScroll: true });
  });
  let x0 = null;
  lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (x0 === null || e.target.closest('.lightbox__nahlady, video')) { x0 = null; return; }
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) ukaz(i + (dx < 0 ? 1 : -1));
  });
})();

// Mobilné menu: celoobrazovkový panel pod hlavičkou, zablokuje posúvanie stránky.
(() => {
  const menu = document.querySelector('.mobil-menu');
  const hlavicka = document.querySelector('.hlavicka');
  if (!menu || !hlavicka) return;
  const nastavVysku = () => document.documentElement.style.setProperty('--vyska-hlavicky', `${hlavicka.getBoundingClientRect().bottom}px`);
  menu.addEventListener('toggle', () => {
    nastavVysku();
    document.documentElement.classList.toggle('menu-otvorene', menu.open);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) menu.open = false; });
  menu.querySelectorAll('.mobil-menu__panel a').forEach((a) => a.addEventListener('click', () => { menu.open = false; }));
})();

// Spodná lišta Zavolať / Rezervovať: na úvodnej stránke sa ukáže, až keď zmiznú tlačidlá v úvode.
(() => {
  const lista = document.querySelector('.mobil-lista');
  const cta = document.getElementById('hero-cta');
  if (!lista || !cta || !('IntersectionObserver' in window)) return;
  lista.classList.add('mobil-lista--skryta');
  new IntersectionObserver(([z]) => lista.classList.toggle('mobil-lista--skryta', z.isIntersecting)).observe(cta);
})();

// Prepínač procedúr: aktuálna procedúra je vždy viditeľná.
document.querySelectorAll('.prepinac__pas').forEach((pas) => {
  const a = pas.querySelector('[aria-current]');
  if (a) pas.scrollLeft = a.offsetLeft - (pas.clientWidth - a.offsetWidth) / 2;
});

// Cenové karty na mobile: posun prstom, začína sa na odporúčaných 90 minútach, bodky ukazujú polohu.
document.querySelectorAll('.dlzky').forEach((pas) => {
  const body = pas.nextElementSibling?.classList.contains('dlzky__body') ? pas.nextElementSibling : null;
  const karty = [...pas.querySelectorAll('.dlzka')];
  if (!body || getComputedStyle(pas).overflowX !== 'auto') return;
  karty.forEach((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.addEventListener('click', () => pas.scrollTo({ left: k.offsetLeft - (pas.clientWidth - k.offsetWidth) / 2, behavior: 'smooth' }));
    body.appendChild(b);
  });
  const aktualizuj = () => {
    const stred = pas.scrollLeft + pas.clientWidth / 2;
    let i = 0, min = Infinity;
    karty.forEach((k, j) => { const d = Math.abs(k.offsetLeft + k.offsetWidth / 2 - stred); if (d < min) { min = d; i = j; } });
    [...body.children].forEach((b, j) => b.setAttribute('aria-current', j === i));
  };
  const tip = pas.querySelector('.dlzka--odporucane');
  if (tip) pas.scrollLeft = tip.offsetLeft - (pas.clientWidth - tip.offsetWidth) / 2;
  pas.addEventListener('scroll', () => requestAnimationFrame(aktualizuj), { passive: true });
  aktualizuj();
});

// Kompaktné menu: zavrie sa po ťuknutí mimo neho alebo pri posúvaní stránky.
(() => {
  const menu = document.querySelector('.mobil-menu');
  if (!menu) return;
  document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  let y0 = 0;
  menu.addEventListener('toggle', () => { y0 = scrollY; });
  addEventListener('scroll', () => { if (menu.open && Math.abs(scrollY - y0) > 40) menu.open = false; }, { passive: true });
})();
