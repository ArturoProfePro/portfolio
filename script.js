(() => {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('menu-toggle');
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  if (nav && toggle) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('click', (e) => {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.07, rootMargin: '0px 0px -36px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // Diagnostic checklist
  const list = document.getElementById('diag-list');
  const countEl = document.getElementById('diag-count');
  const result = document.getElementById('diag-result');
  const fill = document.getElementById('diag-bar-fill');
  const titleEl = document.getElementById('diag-title');
  const descEl = document.getElementById('diag-desc');
  const copyBtn = document.getElementById('diag-copy');
  const boxes = list ? Array.from(list.querySelectorAll('input[type="checkbox"]')) : [];

  const zones = {
    low: {
      title: 'Пока выглядит неплохо',
      desc: '0–2 флага: похоже, база в порядке. Можно точечно проверить ключевые места — пришлите ссылку, посмотрю, что внутри.',
    },
    mid: {
      title: 'Жёлтая зона',
      desc: '3–5 флагов: есть риски, которые лучше закрыть до запуска рекламы или роста нагрузки. Начните с доступов, данных и платежей.',
    },
    high: {
      title: 'Красная зона',
      desc: '6+ флагов: не запускайте на реальных пользователях без аудита — под угрозой данные, оплаты или репутация. Напишите, подскажу, что чинить первым.',
    },
  };

  function updateDiag() {
    if (!list) return;
    const checked = boxes.filter((b) => b.checked);
    const n = checked.length;
    if (countEl) countEl.textContent = String(n);
    if (fill) fill.style.width = `${n * 10}%`;
    const state = n <= 2 ? 'low' : n <= 5 ? 'mid' : 'high';
    if (result) result.dataset.state = state;
    if (titleEl) titleEl.textContent = zones[state].title;
    if (descEl) descEl.textContent = zones[state].desc;
    if (copyBtn) copyBtn.disabled = n === 0;
  }

  if (list) {
    boxes.forEach((b) => b.addEventListener('change', updateDiag));
    updateDiag();
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }

  if (copyBtn) {
    const label = copyBtn.textContent;
    let timer = null;
    copyBtn.addEventListener('click', async () => {
      const checked = boxes.filter((b) => b.checked);
      if (!checked.length) return;
      const zone = titleEl ? titleEl.textContent : '';
      const lines = [
        `Мой чек-лист AI-приложения: ${checked.length} из 10 флагов (${zone})`,
        ...checked.map((b) => `— ${b.value}`),
        '',
        'Проверить проект: https://artur-portfolio-ecru.vercel.app',
      ];
      try {
        await copyText(lines.join('\n'));
        copyBtn.textContent = 'Скопировано ✓';
        clearTimeout(timer);
        timer = setTimeout(() => { copyBtn.textContent = label; }, 1800);
      } catch {
        copyBtn.textContent = 'Не удалось скопировать';
      }
    });
  }

  const copyContact = document.getElementById('copy-contact');
  if (copyContact) {
    const label = copyContact.textContent;
    let timer = null;
    copyContact.addEventListener('click', async () => {
      try {
        await copyText(copyContact.dataset.copy || '@ArturoPro346');
        copyContact.textContent = 'Telegram скопирован ✓';
        clearTimeout(timer);
        timer = setTimeout(() => { copyContact.textContent = label; }, 1800);
      } catch {
        copyContact.textContent = '@ArturoPro346';
      }
    });
  }
})();
