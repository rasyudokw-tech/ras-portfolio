/* RASDEV V3 — navigation, listing filters, and WhatsApp contact */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const header = $('.site-header'), toggle = $('.nav-toggle'), menu = $('#nav-menu');

  const setMenu = open => {
    if (!menu || !toggle) return;
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  if (toggle && menu) {
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', e => { if (header && !header.contains(e.target)) setMenu(false); });
    const mq = window.matchMedia('(min-width: 901px)');
    if (mq.addEventListener) mq.addEventListener('change', e => { if (e.matches) setMenu(false); });
  }
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  const navLinks = $$('.nav-links a[href^="#"]:not(.btn)');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(a => a.removeAttribute('aria-current'));
      navLinks.find(a => a.getAttribute('href') === '#' + entry.target.id)?.setAttribute('aria-current', 'true');
    }), { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  $$('[data-stagger]').forEach(group => Array.from(group.children).forEach((child,i) => child.style.setProperty('--d',i)));
  const reveals = $$('.reveal');
  const show = el => { el.classList.add('is-visible'); setTimeout(() => el.style.removeProperty('--d'),1200); };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries,observer) => entries.forEach(entry => {
      if (entry.isIntersecting) { show(entry.target); observer.unobserve(entry.target); }
    }), { threshold:.12 });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(show);

  const searchForm = $('#search-form'), cards = $$('.property-card');
  const countEl = $('#results-count'), emptyEl = $('#empty-state');
  const applyFilter = () => {
    if (!searchForm) return;
    const values = Object.fromEntries(new FormData(searchForm)); let visible = 0;
    cards.forEach(card => {
      const match = (!values.location || card.dataset.location === values.location) &&
        (!values.type || card.dataset.type === values.type) &&
        (!values.status || card.dataset.status === values.status);
      card.hidden = !match; if (match) visible++;
    });
    if (countEl) countEl.textContent = `Showing ${visible} ${visible === 1 ? 'property' : 'properties'}`;
    if (emptyEl) emptyEl.hidden = visible !== 0;
  };
  if (searchForm) {
    searchForm.addEventListener('change',applyFilter);
    searchForm.addEventListener('submit',e => { e.preventDefault(); applyFilter(); $('#properties')?.scrollIntoView({behavior:'smooth'}); });
  }
  $$('[data-reset]').forEach(btn => btn.addEventListener('click',() => { searchForm?.reset(); applyFilter(); }));
  $$('[data-location-filter]').forEach(link => link.addEventListener('click',() => {
    const select = $('#f-location');
    if (select) { select.value = link.dataset.locationFilter; applyFilter(); }
  }));

  const messageEl = $('#message'), form = $('#contact-form'), waBtn = $('#wa-button');
  const waNumber = '6285759547987'; let autoMessage = '';
  const refreshWhatsApp = () => {
    if (!waBtn || !messageEl) return;
    const text = messageEl.value.trim() || 'Hello RASDEV, I would like to ask about your properties.';
    waBtn.href = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
  };
  $$('[data-detail]').forEach(btn => btn.addEventListener('click',() => {
    const card = btn.closest('.property-card'); if (!card || !messageEl) return;
    const name = $('h3',card)?.textContent.trim() || 'a property';
    const place = $('.location',card)?.textContent.trim() || '';
    const text = `Hello RASDEV, I'm interested in "${name}" (${place}). Could you share more details?`;
    if (!messageEl.value.trim() || messageEl.value === autoMessage) { messageEl.value = text; autoMessage = text; refreshWhatsApp(); }
    $('#contact')?.scrollIntoView({behavior:'smooth'}); messageEl.focus({preventScroll:true});
  }));
  messageEl?.addEventListener('input',refreshWhatsApp); refreshWhatsApp();

  form?.addEventListener('submit',e => {
    e.preventDefault(); if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const message = String(data.get('message') || '').trim();
    const lines = ['Hello RASDEV, I would like to ask about your properties.','',`Name: ${name}`,
      ...(email ? [`Email: ${email}`] : []), ...(phone ? [`Phone: ${phone}`] : []),'','Message:',message];
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    const status = $('#form-status');
    if (status) { status.textContent = 'WhatsApp is opening with your message ready. Review it and press Send in WhatsApp.'; status.hidden = false; }
    window.open(url,'_blank','noopener,noreferrer');
  });

  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();
})();
