(() => {
  'use strict';
  const commercialMenu = document.querySelector('.main-nav .nav-panel.commercial-mega:not(.residential-mega):not(.clean-spaces-mega):not(.contact-mega) .commercial-mega-featured');
  if (commercialMenu && document.currentScript) {
    const root = new URL('../', document.currentScript.src);
    const services = [
      ['commercial-carpet-cleaning', 'Commercial Carpet Cleaning'],
      ['commercial-deep-cleaning', 'Commercial Deep Cleaning']
    ];
    for (const [slug, label] of services) {
      const card = document.createElement('a');
      card.className = 'commercial-mega-card';
      card.href = new URL(`${slug}.html`, root).href;
      const image = document.createElement('img');
      image.src = new URL(`assets/images/${slug}-20261127.jpg`, root).href;
      image.alt = '';
      image.width = 1536;
      image.height = 1024;
      image.decoding = 'async';
      image.setAttribute('style',commercialMenu.querySelector('img').getAttribute('style')||'');
      const title = document.createElement('strong');
      title.textContent = label;
      card.append(image, title);
      commercialMenu.append(card);
    }
  }
  // Decode the existing menu photographs before a visitor opens a panel.
  // Their eager HTML requests begin during parsing; this does not delay opening.
  document.querySelectorAll('.site-header .nav-panel img').forEach(image => {
    const prepare = () => { if (image.naturalWidth && image.decode) image.decode().catch(() => {}); };
    if (image.complete) prepare();
    else image.addEventListener('load', prepare, {once: true});
  });
  const nav = document.querySelector('.main-nav');
  const menu = document.querySelector('.menu-button');
  const compact = window.matchMedia('(max-width: 600px)');
  const closeGroups = () => document.querySelectorAll('.nav-group').forEach(group => {
    group.classList.remove('expanded');
    group.querySelector(':scope > a').setAttribute('aria-expanded', 'false');
  });
  const closeMenu = () => {
    nav?.classList.remove('open');
    menu?.setAttribute('aria-expanded', 'false');
    menu?.setAttribute('aria-label', 'Open menu');
    closeGroups();
  };
  menu?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (!open) closeGroups();
  });
  document.querySelectorAll('.nav-group').forEach(group => {
    const link = group.querySelector(':scope > a');
    let commercialTabletTap = false;
    const setOpen = open => {
      group.classList.toggle('expanded', open);
      link.setAttribute('aria-expanded', String(open));
    };
    group.addEventListener('pointerenter', event => {
      if (!compact.matches && event.pointerType !== 'touch') { closeGroups(); setOpen(true); }
    });
    group.addEventListener('pointerleave', () => {
      if (!compact.matches && !group.contains(document.activeElement)) setOpen(false);
    });
    link.addEventListener('pointerdown', event => {
      commercialTabletTap = !compact.matches && event.pointerType === 'touch' && link.getAttribute('href')?.endsWith('commercial.html');
    });
    group.addEventListener('focusin', () => {
      if (!compact.matches && !commercialTabletTap) setOpen(true);
    });
    group.addEventListener('focusout', event => {
      if (!compact.matches && !group.contains(event.relatedTarget)) setOpen(false);
    });
    // On touch screens the first tap reveals the menu; a second tap follows the overview link.
    link.addEventListener('click', event => {
      const touch = commercialTabletTap;
      commercialTabletTap = false;
      if ((touch || compact.matches || window.matchMedia('(hover: none)').matches) && !group.classList.contains('expanded')) {
        event.preventDefault();
        closeGroups();
        // On mobile, collapsing the previously-open section can leave the nav's
        // scrollTop stranded halfway down the menu. Reset the menu BEFORE opening
        // the new section so Home, About, Residential and Commercial stay visible
        // and the Commercial label has the same breathing room as Residential.
        if (compact.matches && nav) nav.scrollTop = 0;
        setOpen(true);
        if (compact.matches && nav) requestAnimationFrame(() => { nav.scrollTop = 0; });
      }
    });
    group.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' && event.target === link) {
        event.preventDefault(); closeGroups(); setOpen(true);
        group.querySelector('.nav-panel a')?.focus();
      }
      if (event.key === 'Escape') {
        event.preventDefault(); event.stopPropagation();
        link.focus(); setOpen(false);
      }
    });
  });
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.body.classList.contains('chat-open')) {
      closeMenu();
      if (compact.matches) menu?.focus();
    }
  });
  compact.addEventListener('change', closeMenu);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Mobile-only one-card-at-a-time carousel treatment for visual card groups.
  const mobileCardMode = window.matchMedia('(max-width: 600px)');

  // On mobile, keep the Home video clean and place the service buttons immediately below it.
  const homeHero = document.querySelector('.home-page-hero');
  // Start a fresh Home navigation at the hero once. Never reset the user's
  // scroll position after loading media or while they are already browsing.
  if (homeHero && !window.location.hash) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo({top: 0, left: 0, behavior: 'instant'});
  }
  const mobileCarouselSelectors = ['.hub-grid', '.panel-grid', '.clean-question-grid', '.story-grid', '.service-static-grid', '.county-cards'];

  function setupMobileCardCarousel(container) {
    if (!container || container.dataset.mobileCarouselReady === 'true') return;
    container.dataset.mobileCarouselReady = 'true';
    container.classList.add('mobile-card-carousel');
    const cards = [...container.children].filter(el => !el.classList.contains('mobile-card-nav'));
    if (cards.length < 2) return;
    const nav = container.nextElementSibling?.classList.contains('mobile-card-nav') ? container.nextElementSibling : document.createElement('div');
    nav.className = 'mobile-card-nav';
    nav.innerHTML = `<button type="button" class="mobile-card-prev" aria-label="Previous item">←</button><span class="mobile-card-count" aria-live="polite">1 of ${cards.length}</span><button type="button" class="mobile-card-next" aria-label="Next item">→</button>`;
    container.insertAdjacentElement('afterend', nav);
    const count = nav.querySelector('.mobile-card-count');
    const go = direction => {
      const index = Math.round(container.scrollLeft / Math.max(container.clientWidth, 1));
      const next = Math.max(0, Math.min(cards.length - 1, index + direction));
      container.scrollTo({left: next * container.clientWidth, behavior: reducedMotion.matches ? 'auto' : 'smooth'});
    };
    nav.querySelector('.mobile-card-prev').addEventListener('click', () => go(-1));
    nav.querySelector('.mobile-card-next').addEventListener('click', () => go(1));
    const update = () => {
      const index = Math.max(0, Math.min(cards.length - 1, Math.round(container.scrollLeft / Math.max(container.clientWidth, 1))));
      count.textContent = `${index + 1} of ${cards.length}`;
    };
    container.addEventListener('scroll', () => requestAnimationFrame(update), {passive:true});
    window.addEventListener('resize', update);
    update();
  }

  function initializeMobileCardCarousels() {
    if (!mobileCardMode.matches) return;
    document.querySelectorAll(mobileCarouselSelectors.join(',')).forEach(setupMobileCardCarousel);

  }
  initializeMobileCardCarousels();
  mobileCardMode.addEventListener('change', initializeMobileCardCarousels);

  document.querySelectorAll('.hero > video').forEach(video => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    const isHomeHero = !!video.closest('.home-page-hero');
    const control = video.parentElement.querySelector('.video-toggle');
    if (isHomeHero) {
      // Native autoplay starts loading with the HTML, before this script arrives.
      video.autoplay = true;
      video.loop = true;
      video.classList.remove('video-show-poster');
      control?.remove();
      const play = () => {
        if (document.hidden || !video.paused) return;
        video.play().catch(() => {});
      };
      video.addEventListener('loadeddata', play);
      video.addEventListener('canplay', play);
      window.addEventListener('pageshow', play);
      document.addEventListener('visibilitychange', play);
      ['touchstart','pointerdown','keydown'].forEach(event => document.addEventListener(event,play,{passive:true}));
      play();
      return;
    }
    if (reducedMotion.matches) video.pause();
    else video.play().catch(() => {});
    const sync = () => {
      if (!control) return;
      control.textContent = video.paused ? 'Play video' : 'Pause video';
      control.setAttribute('aria-label',video.paused ? 'Play background video' : 'Pause background video');
    };
    control?.addEventListener('click',()=>{
      if(video.paused)video.play().catch(()=>{});else video.pause();
    });
    video.addEventListener('play',sync);
    video.addEventListener('pause',sync);
    sync();
  });
  // Service photos move only when the visitor scrolls, swipes, or uses controls.
  document.querySelectorAll('.service-carousel').forEach(carousel => {
    carousel.querySelectorAll('img').forEach(img => { img.draggable = false; });
    const track = carousel.querySelector('.carousel-track');
    const cards = [...(track?.children || [])];
    if (cards.length > 1) {
      const frame = document.createElement('div');
      frame.className = 'service-carousel-frame';
      carousel.before(frame);
      frame.append(carousel);
      const makeArrow = (direction, label, points) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'service-carousel-arrow service-carousel-' + direction;
        button.setAttribute('aria-label', label);
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        const chevron = document.createElementNS(svg.namespaceURI, 'polyline');
        chevron.setAttribute('points', points);
        svg.append(chevron);
        button.append(svg);
        frame.append(button);
        return button;
      };
      const previous = makeArrow('previous', 'Previous service', '15 5 8 12 15 19');
      const next = makeArrow('next', 'Next service', '9 5 16 12 9 19');
      const compact = matchMedia('(max-width:1700px)');
      const scrollbar = document.createElement('input');
      scrollbar.className = 'service-carousel-scrollbar';
      scrollbar.type = 'range';
      scrollbar.min = '0';
      scrollbar.setAttribute('aria-label', 'Scroll through services');
      frame.append(scrollbar);
      const images = [...track.querySelectorAll('img')];
      let originalImageStyles;
      const header = document.querySelector('.site-header');
      const sizeCards = () => {
        if (!compact.matches) {
          if (!originalImageStyles) return;
          images.forEach((image, i) => {
            if (originalImageStyles[i] === null) image.removeAttribute('style');
            else image.setAttribute('style', originalImageStyles[i]);
          });
          originalImageStyles = undefined;
          return;
        }
        originalImageStyles ??= images.map(image => image.getAttribute('style'));
        const cardWidth = Math.min(560, carousel.clientWidth);
        frame.style.setProperty('--service-card-width', cardWidth + 'px');
        const tallestBody = Math.max(...cards.map(card => card.querySelector('.card-body').getBoundingClientRect().height));
        const viewportHeight = window.visualViewport?.height || window.innerHeight;
        const freeHeight = viewportHeight - (header?.getBoundingClientRect().height || 0);
        const photoRatio = cards[0].querySelector('.slide-collage') ? 0.4 : 0.75;
        const photoHeight = Math.max(88, Math.min(Math.floor(cardWidth * photoRatio), Math.floor(freeHeight - tallestBody - 48)));
        for (const image of images) {
          image.style.setProperty('height', photoHeight + 'px', 'important');
          image.style.setProperty('object-fit', 'contain', 'important');
        }
        frame.toggleAttribute('data-overlay-scrollbar', carousel.offsetHeight - carousel.clientHeight < 4);
      };
      scrollbar.addEventListener('focus', () => frame.setAttribute('data-scrollbar-active', ''));
      scrollbar.addEventListener('blur', () => frame.removeAttribute('data-scrollbar-active'));
      scrollbar.addEventListener('input', () => { carousel.scrollLeft = Number(scrollbar.value); });
      const maximum = () => carousel.scrollWidth - carousel.clientWidth;
      const updateArrows = () => {
        previous.disabled = carousel.scrollLeft <= 1;
        next.disabled = carousel.scrollLeft >= maximum() - 1;
        scrollbar.max = String(maximum());
        scrollbar.value = String(carousel.scrollLeft);
      };
      const move = direction => {
        const limit = maximum();
        const first = cards[0].getBoundingClientRect().left;
        const stops = cards.map(card => Math.min(limit, card.getBoundingClientRect().left - first));
        const position = carousel.scrollLeft;
        const target = direction > 0
          ? stops.find(stop => stop > position + 1) ?? limit
          : stops.findLast(stop => stop < position - 1) ?? 0;
        carousel.scrollTo({left: target, behavior: reducedMotion.matches ? 'auto' : 'smooth'});
      };
      previous.addEventListener('click', () => move(-1));
      next.addEventListener('click', () => move(1));
      carousel.addEventListener('scroll', updateArrows, {passive: true});
      const photo = cards[0].querySelector('.slide-collage, img') || cards[0];
      const resize = new ResizeObserver(() => {
        sizeCards();
        const photoBox = photo.getBoundingClientRect();
        const arrowTop = photoBox.top - carousel.getBoundingClientRect().top + photoBox.height / 3;
        frame.style.setProperty('--service-arrow-top', arrowTop + 'px');
        updateArrows();
      });
      resize.observe(carousel);
      resize.observe(photo);
      if (header) resize.observe(header);
      const refit = () => { sizeCards(); updateArrows(); };
      window.addEventListener('resize', refit);
      window.visualViewport?.addEventListener('resize', refit);
      compact.addEventListener('change', refit);
      document.fonts.ready.then(refit);
      refit();
      updateArrows();
    }
    carousel.addEventListener('keydown', event => {
      if (event.target !== carousel) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        carousel.scrollBy({
          left: (event.key === 'ArrowRight' ? 1 : -1) * carousel.clientWidth * .8,
          behavior: reducedMotion.matches ? 'auto' : 'smooth'
        });
      }
    });
  });

  const PORTAL = '247103073';
  // Both entry points use the existing chat form, whose fields are contact properties.
  const QUOTE_FORM = 'b90d8e3d-5896-4bc1-b73a-69cdb94e51ec';
  const SUBMIT_URL = `https://api.hsforms.com/submissions/v3/integration/submit/${PORTAL}/${QUOTE_FORM}`;
  function applyTranscript() {
    // The transcript is intentionally never rendered to the visitor.
    // It is submitted to HubSpot in the background as the Message property.
  }

  const config = window.PARADIGM_PAGE_CHAT || {source: location.pathname.split('/').pop() || 'contact.html', title: document.title, questions: []};
  // One approved quote flow everywhere on the site.
  config.questions = [
    'What type of property do you have?',
    'What are you looking to have done?',
    'What city is the property in?'
  ];
  const universalChoices = {
    'What type of property do you have?': ['Estate', 'Apartment Building', 'Office', 'Medical / Dental', 'Retail / Storefront', 'Restaurant', 'Warehouse / Industrial', 'Learning Facility', 'Construction Site', 'Other'],
    'What are you looking to have done?': ['Janitorial Cleaning', 'Porter Service', 'Power Washing', 'Window Cleaning', 'Floor Care', 'Move-In / Move-Out Cleaning', 'Post-Construction Cleaning', 'Other']
  };
  const multiSelectQuestions = new Set();
  const overlay = document.createElement('div');
  overlay.className = 'chat-overlay';
  overlay.innerHTML = `<div class="chat-panel ai-chat-panel" role="dialog" aria-modal="true" aria-labelledby="chat-brand" tabindex="-1">
    <div class="chat-top"><div class="chat-brand-lockup"><img class="chat-brand-logo" src="assets/images/paradigm-logo.png" alt="Paradigm Janitorial Services"><p class="chat-brand-name" id="chat-brand">Paradigm Janitorial Services</p></div><button type="button" class="chat-close" aria-label="Close chat">×</button></div>
    <div class="ai-chat-log" aria-live="polite"></div>
    <div class="ai-chat-composer"></div>
  </div>`;
  document.body.appendChild(overlay);
  const panel = overlay.querySelector('.chat-panel');
  const log = overlay.querySelector('.ai-chat-log');
  const composer = overlay.querySelector('.ai-chat-composer');
  let answers = [], step = 0, returnFocus = null, submitted = false;
  let contactName = '', contactPhone = '', contactEmail = '';
  let contactStep = 0;
  const background = [...document.querySelectorAll('body > header,body > main,body > footer,body > .skip-link')];

  const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const canonical = () => document.querySelector('link[rel="canonical"]')?.href || location.href.split('#')[0].split('?')[0];
  const buildTranscript = () => [`Page: ${config.title}`, `Source: ${canonical()}`, '', ...config.questions.flatMap((question, index) => [question, answers[index] || '', ''])].join('\n').trim();
  const scrollBottom = () => requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  const addBubble = (kind, text) => {
    const item = document.createElement('div');
    item.className = `ai-bubble ${kind}`;
    item.innerHTML = `<div class="ai-bubble-label">${kind === 'assistant' ? 'Paradigm' : 'You'}</div><div class="ai-bubble-text">${esc(text)}</div>`;
    log.appendChild(item); scrollBottom();
  };
  const resetLog = () => { log.innerHTML = ''; };
  const rebuildLog = () => {
    resetLog();
    for (let i = 0; i < step; i++) {
      addBubble('assistant', config.questions[i]);
      if (answers[i]) addBubble('user', answers[i]);
    }
  };
  const focusFirst = () => composer.querySelector('textarea,input,button')?.focus();

  const close = () => {
    overlay.classList.remove('open');
    document.body.classList.remove('chat-open');
    background.forEach(element => {element.inert = false;});
    returnFocus?.focus();
  };
  overlay.querySelector('.chat-close').addEventListener('click', close);
  overlay.addEventListener('click', event => {if (event.target === overlay) close();});
  overlay.addEventListener('keydown', event => {
    if (overlay.classList.contains('chat-embedded')) return;
    if (event.key === 'Escape') {event.preventDefault();close();return;}
    if (event.key !== 'Tab') return;
    const focusable = [...overlay.querySelectorAll('button,a,input,textarea,select,[tabindex="0"]')].filter(x => x.getClientRects().length && !x.disabled);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {event.preventDefault();last?.focus();}
    else if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first?.focus();}
  });

  function renderQuestion(shouldFocus = true) {
    rebuildLog();
    addBubble('assistant', config.questions[step]);
    const question = config.questions[step];
    const choices = universalChoices[question];
    if (choices) {
      const isMulti = multiSelectQuestions.has(question);
      composer.innerHTML = `<div class="ai-choice-grid">${choices.map(choice => `<button type="button" class="button ai-choice" data-value="${esc(choice)}" aria-pressed="false">${esc(choice)}</button>`).join('')}</div><div class="ai-other-wrap" hidden><input class="ai-contact-input ai-other-input" type="text" maxlength="200" placeholder="Please specify"></div>${isMulti ? '<button type="button" class="button ai-choice-continue">Continue</button>' : ''}${step ? '<button type="button" class="chat-back ai-back">Back</button>' : ''}`;
      const otherWrap = composer.querySelector('.ai-other-wrap');
      const otherInput = composer.querySelector('.ai-other-input');
      if (isMulti) {
        const selected = new Set((answers[step] || '').split(', ').filter(Boolean));
        composer.querySelectorAll('.ai-choice').forEach(button => {
          if (selected.has(button.dataset.value)) { button.classList.add('selected'); button.setAttribute('aria-pressed','true'); }
          button.addEventListener('click', () => {
            const value = button.dataset.value;
            if (selected.has(value)) selected.delete(value); else selected.add(value);
            button.classList.toggle('selected', selected.has(value)); button.setAttribute('aria-pressed', selected.has(value) ? 'true' : 'false');
            if (value === 'Other') otherWrap.hidden = !selected.has('Other');
          });
        });
        composer.querySelector('.ai-choice-continue').addEventListener('click', () => {
          if (!selected.size) return;
          let vals = [...selected];
          if (selected.has('Other') && otherInput.value.trim()) vals = vals.map(v => v === 'Other' ? `Other: ${otherInput.value.trim()}` : v);
          const value = vals.join(', '); answers[step] = value; addBubble('user', value); step++;
          if (step < config.questions.length) renderQuestion(); else renderContact();
        });
      } else {
        composer.querySelectorAll('.ai-choice').forEach(button => button.addEventListener('click', () => {
          const value = button.dataset.value;
          if (value === 'Other') {
            // Other is the only choice that needs a typed detail before advancing.
            composer.innerHTML = `<label class="ai-other-question" for="ai-other-detail">What do you need cleaned?</label><input id="ai-other-detail" class="ai-contact-input ai-other-input" type="text" maxlength="200"><button type="button" class="button ai-other-next">Next</button><button type="button" class="chat-back ai-other-cancel">Back</button>`;
            const detailInput = composer.querySelector('#ai-other-detail');
            const submitOther = () => {
              const detail = detailInput.value.trim();
              if (!detail) { detailInput.focus(); return; }
              answers[step] = `Other: ${detail}`;
              addBubble('user', answers[step]);
              step++;
              if (step < config.questions.length) renderQuestion(); else renderContact();
            };
            composer.querySelector('.ai-other-next').addEventListener('click', submitOther);
            composer.querySelector('.ai-other-cancel').addEventListener('click', renderQuestion);
            detailInput.addEventListener('keydown', event => {
              if (event.key === 'Enter') { event.preventDefault(); submitOther(); }
            });
            detailInput.focus();
            return;
          }
          answers[step] = value; addBubble('user', value); step++;
          if (step < config.questions.length) renderQuestion(); else renderContact();
        }));
      }
    } else {
      composer.innerHTML = `<div class="ai-composer-row"><textarea class="chat-input ai-chat-input" rows="2" maxlength="4000" placeholder="Type your answer…"></textarea><button type="button" class="button ai-send">Send</button></div><p class="chat-form-error" role="status" hidden></p>${step ? '<button type="button" class="chat-back ai-back">Back</button>' : ''}`;
      const input = composer.querySelector('.ai-chat-input');
      input.value = answers[step] || '';
      const send = () => {
        const value = input.value.trim();
        if (!value) {
          const error = composer.querySelector('.chat-form-error'); error.textContent = 'Add a few details so we can keep going.'; error.hidden = false; input.focus(); return;
        }
        answers[step] = value; addBubble('user', value); step++;
        if (step < config.questions.length) renderQuestion(); else renderContact();
      };
      composer.querySelector('.ai-send').addEventListener('click', send);
      input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(); } });
    }
    composer.querySelector('.ai-back')?.addEventListener('click', () => { if (step > 0) { step--; renderQuestion(); } });
    if (shouldFocus) focusFirst();
  }

  let contactMethod = '';
  function isValidQuotePhone(value) {
    const digits = value.replace(/\D/g, '');
    return /^[+()\d\s.\-]+$/.test(value) && digits.length >= 10 && digits.length <= 15;
  }

  function renderContact() {
    resetLog();
    config.questions.forEach((question, index) => { addBubble('assistant', question); addBubble('user', answers[index] || ''); });
    if (contactName) { addBubble('assistant', "Great. What's your name?"); addBubble('user', contactName); }
    if (contactStep >= 1 && !contactName) contactStep = 0;

    if (contactStep === 0) {
      addBubble('assistant', "Great. What's your name?");
      composer.innerHTML = `<div class="ai-composer-row"><input class="ai-contact-input" type="text" autocomplete="name" placeholder="Your name" value="${esc(contactName)}"><button type="button" class="button ai-send">Continue</button></div><p class="chat-form-error" role="status" hidden></p><button type="button" class="chat-back ai-back">Back</button>`;
      const input = composer.querySelector('.ai-contact-input');
      const next = () => {
        const value = input.value.trim();
        if (!value) { const error=composer.querySelector('.chat-form-error'); error.textContent='Please add your name to continue.'; error.hidden=false; input.focus(); return; }
        contactName = value; contactStep = 1; renderContact();
      };
      composer.querySelector('.ai-send').addEventListener('click', next);
      input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); next(); } });
      composer.querySelector('.ai-back').addEventListener('click', () => { step = config.questions.length - 1; renderQuestion(); });
      focusFirst(); return;
    }

    addBubble('assistant', "What's the best way for us to get back to you?");
    if (contactStep === 1) {
      composer.innerHTML = `<div class="ai-choice-grid"><button type="button" class="button ai-choice" data-contact="phone">Phone</button><button type="button" class="button ai-choice" data-contact="email">Email</button></div><button type="button" class="chat-back ai-back">Back</button>`;
      composer.querySelectorAll('[data-contact]').forEach(button => button.addEventListener('click', () => { contactMethod = button.dataset.contact; contactStep = 2; renderContact(); }));
      composer.querySelector('.ai-back').addEventListener('click', () => { contactName=''; contactStep=0; renderContact(); });
      focusFirst(); return;
    }

    addBubble('user', contactMethod === 'phone' ? 'Phone' : 'Email');
    const isPhone = contactMethod === 'phone';
    const prompt = isPhone ? "What's the best phone number to reach you?" : "What's the best email address to reach you?";
    addBubble('assistant', prompt);
    const current = isPhone ? contactPhone : contactEmail;
    composer.innerHTML = `<div class="ai-composer-row"><input class="ai-contact-input" type="${isPhone ? 'tel' : 'email'}" autocomplete="${isPhone ? 'tel' : 'email'}" placeholder="${isPhone ? 'Phone number' : 'Email address'}" value="${esc(current)}"><button type="button" class="button ai-send">Submit</button></div><p class="chat-form-error" role="status" hidden></p><button type="button" class="chat-back ai-back">Back</button>`;
    const input = composer.querySelector('.ai-contact-input');
    const send = async () => {
      const value = input.value.trim();
      if (!value) { const error=composer.querySelector('.chat-form-error'); error.textContent=`Please add your ${isPhone ? 'phone number' : 'email address'} to continue.`; error.hidden=false; input.focus(); return; }
      if (!isPhone && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { const error=composer.querySelector('.chat-form-error'); error.textContent='Please enter a valid email address.'; error.hidden=false; input.focus(); return; }
      if (isPhone && !isValidQuotePhone(value)) { const error=composer.querySelector('.chat-form-error'); error.textContent='Please enter a valid phone number with at least 10 digits.'; error.hidden=false; input.setAttribute('aria-invalid','true'); input.focus(); return; }
      input.removeAttribute('aria-invalid');
      if (isPhone) { contactPhone=value; contactEmail=''; } else { contactEmail=value; contactPhone=''; }
      await submitChatRequest();
    };
    composer.querySelector('.ai-send').addEventListener('click', send);
    input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); send(); } });
    composer.querySelector('.ai-back').addEventListener('click', () => { contactStep=1; renderContact(); });
    focusFirst();
  }

  async function submitChatRequest() {
    if (submitted) return;
    const sendButton = composer.querySelector('.ai-send');
    if (sendButton?.disabled) return;
    if (sendButton) { sendButton.disabled = true; sendButton.textContent = 'Sending…'; }
    const names = contactName.trim().split(/\s+/);
    // Only submit the contact method the visitor actually chose. Sending an
    // empty email/phone value can be rejected by HubSpot field validation.
    const fields = [
      {objectTypeId:'0-1', name:'firstname', value:names.shift() || ''},
      {objectTypeId:'0-1', name:'lastname', value:names.join(' ')},
      {objectTypeId:'0-1', name:'message', value:buildTranscript()}
    ];
    if (contactMethod === 'phone' && contactPhone.trim()) {
      fields.push({objectTypeId:'0-1', name:'phone', value:contactPhone.trim()});
    }
    if (contactMethod === 'email' && contactEmail.trim()) {
      fields.push({objectTypeId:'0-1', name:'email', value:contactEmail.trim()});
    }
    const context = {pageUri: canonical(), pageName: document.title};
    try {
      const response = await fetch(SUBMIT_URL, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({fields, context, submittedAt:String(Date.now())})});
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        const errors = Array.isArray(result.errors) ? result.errors : [];
        const invalidEmail = errors.some(item => /email/i.test(JSON.stringify(item)));
        if (contactMethod === 'email' && invalidEmail) {
          throw new Error('Please check the email address and try again.');
        }
        throw new Error('We couldn’t send that just yet. Please try again or call 818-746-5432.');
      }
      submitted = true; resetLog();
      addBubble('assistant', `Thanks, ${contactName.split(/\s+/)[0] || 'there'}. We have your cleaning details and will be in touch soon.`);
      composer.innerHTML = `<div class="ai-chat-finished"><a class="button" href="tel:+18187465432" aria-label="Call Paradigm Janitorial at 818-746-5432" title="Call 818-746-5432">Call 818-746-5432</a><button type="button" class="chat-back ai-close-finished">Close</button></div>`;
      composer.querySelector('.ai-close-finished').addEventListener('click', close);
    } catch (error) {
      const msg = composer.querySelector('.chat-form-error');
      if (msg) { msg.textContent = error.message; msg.hidden = false; }
      if (sendButton) { sendButton.disabled=false; sendButton.textContent='Submit'; }
    }
  }
  // On the Contact/Get a Quote page, replace the old form area with the same chat already open.
  const quoteSection = document.querySelector('#quote-form');
  if (quoteSection && document.body.classList.contains('page-contact')) {
    const wrap = quoteSection.querySelector('.form-wrap');
    if (wrap) {
      wrap.innerHTML = '';
      overlay.classList.add('open', 'chat-embedded');
      panel.querySelector('.chat-close')?.remove();
      wrap.appendChild(overlay);
      panel.removeAttribute("aria-modal");
      panel.setAttribute("role", "region");
      renderQuestion(false);
    }
  }

  document.querySelectorAll('.open-page-chat').forEach(button => {
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => {
      returnFocus = button;
      closeMenu();
      overlay.classList.add('open');document.body.classList.add('chat-open');
      background.forEach(element => {element.inert = true;});
      if (submitted) {
        resetLog();
        addBubble('assistant', `Thanks, ${contactName.split(/\s+/)[0] || 'there'}. We have your cleaning details and will be in touch soon.`);
        composer.innerHTML = `<div class="ai-chat-finished"><a class="button" href="tel:+18187465432" aria-label="Call Paradigm Janitorial at 818-746-5432" title="Call 818-746-5432">Call 818-746-5432</a><button type="button" class="chat-back ai-close-finished">Close</button></div>`;
        composer.querySelector('.ai-close-finished').addEventListener('click', close);
      } else if (step >= config.questions.length) {
        renderContact();
      } else {
        renderQuestion();
      }
      panel.focus();
    });
  });
  // Hide fallback instructions only after quote handlers initialize.
  document.documentElement.classList.add('quote-flow-ready');
})();

// Measure the header for dropdowns; CSS reserves hero geometry from first paint.
(() => {
 const fitHeroHeights = () => {
  const header=document.querySelector('.site-header');
  const headerHeight=header?header.getBoundingClientRect().height:0;
  document.documentElement.style.setProperty('--visible-window-height',window.innerHeight+'px');
  document.documentElement.style.setProperty('--measured-header-height',headerHeight+'px');
  document.querySelectorAll('.hero,.page-hero').forEach(hero=>{

   if(hero.classList.contains('home-page-hero')){
    const ratio=parseFloat(getComputedStyle(hero).getPropertyValue('--hero-ratio'))||16/9;
    const bounds=hero.getBoundingClientRect();
    const sideGap=Math.max(0,(bounds.width-bounds.height*ratio)/2);
    hero.style.setProperty('--video-side-gap',sideGap+'px');
   }
  });
 };
 fitHeroHeights();
 window.addEventListener('resize',fitHeroHeights);
 window.addEventListener('pageshow',fitHeroHeights);
 if(window.visualViewport)window.visualViewport.addEventListener('resize',fitHeroHeights);
})();

// Fit each dropdown to its cards and anchor it below its own trigger.
(() => {
 const placeDropdowns=()=>{
  if(window.innerWidth<=600)return;
  document.querySelectorAll('.main-nav .nav-panel.commercial-mega').forEach(panel=>{
   const count=panel.querySelectorAll('.commercial-mega-card').length;
   const trigger=panel.parentElement.querySelector(':scope > a');
   const triggerBounds=trigger.getBoundingClientRect();
   const anchorCenter=triggerBounds.left+triggerBounds.width/2;
   const availableWidth=window.innerWidth-48;
   const columnLimit=Math.min(5,Math.max(1,Math.floor((availableWidth-22)/220)));
   const columns=Math.min(count||1,columnLimit);
   const viewportBottom=window.visualViewport
    ?window.visualViewport.offsetTop+window.visualViewport.height
    :window.innerHeight;
   const availableHeight=Math.max(0,viewportBottom-triggerBounds.bottom-12);
   const photoHeight=Math.max(66,Math.floor((availableHeight-32)/Math.ceil(12/columnLimit))-66);
   const compact=window.innerWidth<=1440||viewportBottom<=950;
   const shortViewport=viewportBottom<680;
   const cardWidth=compact?Math.max(shortViewport?116:130,Math.min(204,Math.floor(photoHeight*1.5))):204;
   const width=Math.min((compact?26:38)+columns*cardWidth+(columns-1)*(compact?10:16),availableWidth);
   const groupLeft=panel.parentElement.getBoundingClientRect().left;
   const viewportLeft=Math.max(24,Math.min(anchorCenter-width/2,window.innerWidth-width-24));
   panel.style.setProperty('--dropdown-columns',columns);
   panel.style.setProperty('--dropdown-width',width+'px');
   panel.style.setProperty('--dropdown-left',(viewportLeft-groupLeft)+'px');
   {
    panel.toggleAttribute('data-compact-service-menu',compact);
    panel.style.setProperty('--commercial-menu-height',availableHeight+'px');
    panel.style.setProperty('--service-menu-font-cap',shortViewport?'14px':'17px');
   }
  });
 };
 placeDropdowns();window.addEventListener('resize',placeDropdowns);
 window.visualViewport?.addEventListener('resize',placeDropdowns);
 window.addEventListener('pageshow',placeDropdowns);
 document.querySelectorAll('.nav-group').forEach(group=>group.addEventListener('pointerenter',placeDropdowns));
 if(document.fonts)document.fonts.ready.then(placeDropdowns);
})();

// One click opens Google Voice on computers; phones keep the native dialer.
(() => {
 const phoneMode=()=>window.matchMedia('(max-width: 600px)').matches || navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || !window.matchMedia('(hover: hover) and (pointer: fine)').matches;
 const prepare=link=>{
  const number=link.dataset.callNumber || link.getAttribute('href').slice(4);
  link.dataset.callNumber=number;
  if(phoneMode()){
   link.href='tel:'+number;
   link.removeAttribute('target');link.removeAttribute('rel');
   link.setAttribute('aria-label','Call Paradigm Janitorial at 818-746-5432');
   link.title='Call 818-746-5432';
  }else{
   link.href='https://voice.google.com/u/0/calls?a=nc,'+encodeURIComponent(number);
   link.target='_blank';link.rel='noopener noreferrer';
   link.setAttribute('aria-label','Open Google Voice to call 818-746-5432');
   link.title='Open Google Voice';
  }
 };
 const update=()=>document.querySelectorAll('a[href^="tel:"],a[data-call-number]').forEach(prepare);
 update();window.addEventListener('resize',update);
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="tel:"],a[data-call-number]');
  if(link)prepare(link);
 });
})();
