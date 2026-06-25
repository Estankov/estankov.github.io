/* =========================================================
   Alex Estankov — Interatividade
   JavaScript puro, sem dependências externas.
   ========================================================= */

(function () {
  'use strict';

  /* ---- Ano no rodapé ---- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---- Menu mobile ---- */
  var navToggle = document.getElementById('navToggle');
  var navMenu = document.getElementById('navMenu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var isOpen = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    });

    // Fecha o menu ao clicar em um link
    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Abrir menu');
      });
    });
  }

  /* ---- Animação suave no scroll (Intersection Observer) ---- */
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealEls.length) {
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    // Fallback: mostra tudo se não houver suporte
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---- Botão de copiar e-mail com feedback visual ---- */
  var EMAIL = 'nogueira116@gmail.com';
  var copyBtn = document.getElementById('copyBtn');
  var copyResetTimer;

  function showCopied() {
    copyBtn.textContent = '✓ Copiado!';
    copyBtn.classList.add('is-copied');
    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(function () {
      copyBtn.textContent = 'Copiar e-mail';
      copyBtn.classList.remove('is-copied');
    }, 2000);
  }

  function fallbackCopy(text) {
    var temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(temp);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(showCopied, function () {
          fallbackCopy(EMAIL);
          showCopied();
        });
      } else {
        fallbackCopy(EMAIL);
        showCopied();
      }
    });
  }

  /* ---- Formulário de contato com validação ---- */
  var form = document.getElementById('contactForm');
  var successMsg = document.getElementById('formSuccess');

  // Regex simples e robusta para validação de e-mail
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(input, errorEl, message) {
    if (message) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
    } else {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      errorEl.textContent = '';
    }
  }

  function validateField(input, errorEl) {
    var value = input.value.trim();

    if (!value) {
      setError(input, errorEl, 'Este campo é obrigatório.');
      return false;
    }
    if (input.type === 'email' && !EMAIL_RE.test(value)) {
      setError(input, errorEl, 'Informe um e-mail válido.');
      return false;
    }
    setError(input, errorEl, '');
    return true;
  }

  if (form) {
    var name = document.getElementById('name');
    var email = document.getElementById('email');
    var message = document.getElementById('message');
    var nameError = document.getElementById('nameError');
    var emailError = document.getElementById('emailError');
    var messageError = document.getElementById('messageError');

    var fields = [
      { input: name, error: nameError },
      { input: email, error: emailError },
      { input: message, error: messageError }
    ];

    // Validação ao sair do campo (após primeira interação)
    fields.forEach(function (f) {
      f.input.addEventListener('blur', function () { validateField(f.input, f.error); });
      f.input.addEventListener('input', function () {
        if (f.input.classList.contains('is-invalid')) validateField(f.input, f.error);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var allValid = true;
      fields.forEach(function (f) {
        if (!validateField(f.input, f.error)) allValid = false;
      });

      if (!allValid) {
        successMsg.hidden = true;
        // Foca no primeiro campo inválido
        var firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Sucesso (sem backend — apenas feedback visual)
      successMsg.hidden = false;
      form.reset();
      fields.forEach(function (f) { setError(f.input, f.error, ''); });
    });
  }
})();
