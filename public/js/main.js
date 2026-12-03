/* The Fine Print — main.js (vanilla JS, no frameworks) */
'use strict';

// ═══════════════════════════════════════════════════════
// TOAST SYSTEM
// ═══════════════════════════════════════════════════════
function showToast(message, type = 'default') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  toast.setAttribute('role', 'status');
  container.appendChild(toast);

  // Trigger transition
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { toast.classList.add('toast--visible'); });
  });

  setTimeout(() => {
    toast.classList.remove('toast--visible');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ═══════════════════════════════════════════════════════
// MOBILE NAV / HAMBURGER
// ═══════════════════════════════════════════════════════
function initMobileNav() {
  const toggleBtns = document.querySelectorAll('[data-action="toggle-nav"]');
  const drawer = document.getElementById('mobile-drawer');
  const overlay = document.querySelector('.mobile-drawer__overlay');
  const hamburger = document.querySelector('.hamburger');

  if (!drawer) return;

  function openNav() {
    drawer.setAttribute('aria-hidden', 'false');
    if (hamburger) hamburger.setAttribute('aria-expanded', 'true');
    if (overlay) overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
    // Focus first link
    const firstLink = drawer.querySelector('a, button');
    if (firstLink) firstLink.focus();
  }

  function closeNav() {
    drawer.setAttribute('aria-hidden', 'true');
    if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
    if (overlay) overlay.classList.remove('visible');
    document.body.style.overflow = '';
    if (hamburger) hamburger.focus();
  }

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const isOpen = drawer.getAttribute('aria-hidden') === 'false';
      isOpen ? closeNav() : openNav();
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.getAttribute('aria-hidden') === 'false') {
      closeNav();
    }
  });
}

// ═══════════════════════════════════════════════════════
// PANEL NAVIGATION (comic reader)
// ═══════════════════════════════════════════════════════
function initPanelNav() {
  const viewer = document.querySelector('.panel-viewer');
  if (!viewer) return;

  const panelCount = parseInt(viewer.dataset.panelCount || '0', 10);
  if (panelCount === 0) return;

  let currentPanel = 0;

  const frames = viewer.querySelectorAll('.panel-frame');
  const dots = viewer.querySelectorAll('.panel-dot');
  const prevBtn = document.getElementById('panel-prev');
  const nextBtn = document.getElementById('panel-next');
  const panelImage = viewer.querySelector('.panel-image');

  function goToPanel(index) {
    if (index < 0 || index >= panelCount) return;

    // Update frames
    frames.forEach((f, i) => {
      f.classList.toggle('panel-frame--active', i === index);
      f.setAttribute('aria-hidden', i !== index ? 'true' : 'false');
    });

    // Update dots
    dots.forEach((d, i) => {
      d.classList.toggle('panel-dot--active', i === index);
      d.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });

    // Update buttons
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === panelCount - 1;

    // Sync lightbox
    syncLightbox(index);

    currentPanel = index;
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToPanel(currentPanel - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToPanel(currentPanel + 1));

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goToPanel(i));
  });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (document.getElementById('lightbox')?.getAttribute('aria-hidden') !== 'false') {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goToPanel(currentPanel - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); goToPanel(currentPanel + 1); }
    }
  });

  // Click panel to open lightbox
  viewer.querySelector('.panel-stage')?.addEventListener('click', () => {
    openLightbox(currentPanel);
  });

  // Initialize
  goToPanel(0);
}

// ═══════════════════════════════════════════════════════
// LIGHTBOX
// ═══════════════════════════════════════════════════════
let lightboxCurrentPanel = 0;
let lightboxFocusTrap = null;

function openLightbox(panelIndex) {
  const lightbox = document.getElementById('lightbox');
  const backdrop = document.getElementById('lightbox-backdrop');
  if (!lightbox) return;

  lightbox.setAttribute('aria-hidden', 'false');
  backdrop?.classList.add('visible');
  document.body.style.overflow = 'hidden';

  syncLightbox(panelIndex);
  lightboxCurrentPanel = panelIndex;

  // Focus close button
  document.getElementById('lightbox-close')?.focus();

  // Focus trap
  const focusable = lightbox.querySelectorAll('button, [tabindex]:not([tabindex="-1"])');
  lightboxFocusTrap = function(e) {
    if (e.key !== 'Tab') return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  document.addEventListener('keydown', lightboxFocusTrap);
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  const backdrop = document.getElementById('lightbox-backdrop');
  if (!lightbox) return;
  lightbox.setAttribute('aria-hidden', 'true');
  backdrop?.classList.remove('visible');
  document.body.style.overflow = '';
  if (lightboxFocusTrap) {
    document.removeEventListener('keydown', lightboxFocusTrap);
    lightboxFocusTrap = null;
  }
}

function syncLightbox(panelIndex) {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  const panels = lightbox.querySelectorAll('.lightbox__panel');
  panels.forEach((p, i) => {
    p.classList.toggle('lightbox__panel--active', i === panelIndex);
  });

  const counter = document.getElementById('lightbox-current');
  if (counter) counter.textContent = String(panelIndex + 1);

  lightboxCurrentPanel = panelIndex;
}

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  const panels = lightbox.querySelectorAll('.lightbox__panel');
  const panelCount = panels.length;

  document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lightbox-backdrop')?.addEventListener('click', closeLightbox);

  document.getElementById('lightbox-prev')?.addEventListener('click', () => {
    syncLightbox(Math.max(0, lightboxCurrentPanel - 1));
  });
  document.getElementById('lightbox-next')?.addEventListener('click', () => {
    syncLightbox(Math.min(panelCount - 1, lightboxCurrentPanel + 1));
  });

  document.addEventListener('keydown', e => {
    if (lightbox.getAttribute('aria-hidden') === 'false') {
      if (e.key === 'Escape') { closeLightbox(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); syncLightbox(Math.max(0, lightboxCurrentPanel - 1)); }
      if (e.key === 'ArrowRight') { e.preventDefault(); syncLightbox(Math.min(panelCount - 1, lightboxCurrentPanel + 1)); }
    }
  });
}

// ═══════════════════════════════════════════════════════
// FAQ ACCORDION
// ═══════════════════════════════════════════════════════
function initAccordion() {
  const triggers = document.querySelectorAll('.accordion__trigger');

  triggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = document.getElementById(panelId);

      trigger.setAttribute('aria-expanded', !expanded);
      if (panel) {
        panel.hidden = expanded;
      }
    });
  });
}

// ═══════════════════════════════════════════════════════
// MEMO ARCHIVE EXPAND/COLLAPSE
// ═══════════════════════════════════════════════════════
function initMemoArchive() {
  const triggers = document.querySelectorAll('.memo-row__trigger');

  triggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = document.getElementById(panelId);

      trigger.setAttribute('aria-expanded', !expanded);
      if (panel) panel.hidden = expanded;
    });
  });
}

// ═══════════════════════════════════════════════════════
// SUBSCRIBE FORM (AJAX)
// ═══════════════════════════════════════════════════════
function initSubscribeForms() {
  const forms = document.querySelectorAll('[data-form="subscribe"]');

  forms.forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const emailInput = form.querySelector('input[name="email"]');
      const msgDiv = form.querySelector('.subscribe-form__message');
      const submitBtn = form.querySelector('button[type="submit"]');

      if (!emailInput) return;

      submitBtn && (submitBtn.disabled = true);

      try {
        const res = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailInput.value }),
        });
        const data = await res.json();

        if (res.ok && data.ok) {
          if (msgDiv) {
            msgDiv.className = 'subscribe-form__message subscribe-form__message--success';
            msgDiv.textContent = data.message || "You've been filed. The Department memos you weekly.";
          }
          emailInput.value = '';
        } else {
          if (msgDiv) {
            msgDiv.className = 'subscribe-form__message subscribe-form__message--error';
            msgDiv.textContent = data.error || "That address wouldn't survive the mail sorter. Check it and resubmit.";
          }
        }
      } catch (err) {
        if (msgDiv) {
          msgDiv.className = 'subscribe-form__message subscribe-form__message--error';
          msgDiv.textContent = 'The Department is experiencing difficulties. Please try again.';
        }
      } finally {
        submitBtn && (submitBtn.disabled = false);
      }
    });
  });
}

// ═══════════════════════════════════════════════════════
// ORDER INTENT FORM (AJAX)
// ═══════════════════════════════════════════════════════
const LS_KEY = 'fp_order_pending';

function initOrderForm() {
  const form = document.getElementById('order-form');
  if (!form) return;

  const confirmDiv = document.getElementById('order-confirmation');
  const errorStateDiv = document.getElementById('order-error-state');
  const retryBtn = document.getElementById('order-retry');
  const globalError = document.getElementById('order-global-error');

  // Restore saved form data
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      const nameField = form.querySelector('#order-name');
      const emailField = form.querySelector('#order-email');
      const notesField = form.querySelector('#order-notes');
      if (nameField && data.requester_name) nameField.value = data.requester_name;
      if (emailField && data.requester_email) emailField.value = data.requester_email;
      if (notesField && data.notes) notesField.value = data.notes;
    }
  } catch {}

  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      if (errorStateDiv) errorStateDiv.hidden = true;
      form.closest('#order-form-wrap').style.display = '';
    });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const nameInput = form.querySelector('#order-name');
    const emailInput = form.querySelector('#order-email');
    const notesInput = form.querySelector('#order-notes');
    const itemSlugInput = form.querySelector('[name="item_slugs[]"]');
    const submitBtn = form.querySelector('button[type="submit"]');

    // Clear errors
    document.querySelectorAll('.form-error').forEach(el => { el.textContent = ''; });

    const payload = {
      item_slugs: itemSlugInput ? [itemSlugInput.value] : [],
      requester_name: nameInput?.value.trim() || '',
      requester_email: emailInput?.value.trim() || '',
      notes: notesInput?.value.trim() || '',
    };

    submitBtn && (submitBtn.disabled = true);

    try {
      const res = await fetch('/api/order-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.status === 201 && data.ok) {
        // Success — show confirmation
        try { localStorage.removeItem(LS_KEY); } catch {}
        form.closest('#order-form-wrap').style.display = 'none';
        if (confirmDiv) confirmDiv.hidden = false;
      } else if (res.status === 400 && data.errors) {
        // Field-level errors
        Object.entries(data.errors).forEach(([field, msg]) => {
          const errEl = document.getElementById(`order-${field}-error`);
          if (errEl) errEl.textContent = msg;
        });
        submitBtn && (submitBtn.disabled = false);
      } else if (res.status === 422) {
        if (globalError) globalError.textContent = data.error || "That item isn't in the catalog. Refresh and try again.";
        submitBtn && (submitBtn.disabled = false);
      } else {
        // 500 — save to localStorage, show retry state
        try { localStorage.setItem(LS_KEY, JSON.stringify(payload)); } catch {}
        form.closest('#order-form-wrap').style.display = 'none';
        if (errorStateDiv) errorStateDiv.hidden = false;
      }
    } catch (err) {
      // Network error — save and show retry
      try { localStorage.setItem(LS_KEY, JSON.stringify(payload)); } catch {}
      form.closest('#order-form-wrap').style.display = 'none';
      if (errorStateDiv) errorStateDiv.hidden = false;
    }
  });
}

// ═══════════════════════════════════════════════════════
// CREDIT LINE COPY TO CLIPBOARD
// ═══════════════════════════════════════════════════════
function initCreditCopy() {
  const btns = document.querySelectorAll('.credit-copy-btn');

  btns.forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copyText;
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        showToast('Credit line copied.', 'success');
      } catch {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Credit line copied.', 'success');
      }
    });
  });
}

// ═══════════════════════════════════════════════════════
// CATEGORY FILTER CHIPS (client-side filter)
// ═══════════════════════════════════════════════════════
function initCategoryFilter() {
  const filterGroups = document.querySelectorAll('[data-filter-group]');

  filterGroups.forEach(group => {
    const chips = group.querySelectorAll('.filter-chip');
    const targetContainer = document.querySelector('[data-episodes]');

    if (!targetContainer) return;

    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('filter-chip--active'));
        chip.classList.add('filter-chip--active');

        const category = chip.dataset.category;
        const cards = targetContainer.querySelectorAll('[data-category]');

        cards.forEach(card => {
          if (category === 'all' || card.dataset.category === category) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  });
}

// ═══════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initPanelNav();
  initLightbox();
  initAccordion();
  initMemoArchive();
  initSubscribeForms();
  initOrderForm();
  initCreditCopy();
  initCategoryFilter();
});
