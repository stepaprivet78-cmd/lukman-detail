(() => {
  'use strict';

  const quizForm = document.getElementById('quizForm');
  if (!quizForm) return;

  const steps = Array.from(quizForm.querySelectorAll('.quiz-step'));
  const quizCounter = document.getElementById('quizCounter');
  const quizProgressBar = document.getElementById('quizProgressBar');
  const quizEstimatePrice = document.getElementById('quizEstimatePrice');
  const quizEstimateSummary = document.getElementById('quizEstimateSummary');
  const contactInput = document.getElementById('contactInput');
  const quizError = document.getElementById('quizError');
  const quizSuccess = document.getElementById('quizSuccess');
  const quizSuccessText = document.getElementById('quizSuccessText');
  const quizTgLink = document.getElementById('quizTgLink');
  const quizResetBtn = document.getElementById('quizResetBtn');

  const CAR_CLASSES = {
    sedan: { label: 'Седан / Хэтчбек', mult: 1 },
    crossover: { label: 'Кроссовер', mult: 1.2 },
    suv: { label: 'Внедорожник / Минивэн', mult: 1.35 },
  };

  const SERVICES = {
    pdr: { label: 'Удаление вмятин (PDR)', base: 3500 },
    ppf: { label: 'Оклейка плёнкой', base: 15000 },
    polish: { label: 'Полировка и керамика', base: 12000 },
    interior: { label: 'Химчистка и уход', base: 8000 },
  };

  let currentStep = 1;

  function formatRub(num) {
    return new Intl.NumberFormat('ru-RU').format(Math.round(num / 50) * 50) + ' ₽';
  }

  function getSelectedValues() {
    const carKey = quizForm.querySelector('input[name="carClass"]:checked')?.value || 'sedan';
    const serviceKey = quizForm.querySelector('input[name="service"]:checked')?.value || 'pdr';
    const car = CAR_CLASSES[carKey] || CAR_CLASSES.sedan;
    const service = SERVICES[serviceKey] || SERVICES.pdr;
    const discountedPrice = service.base * car.mult * 0.9;
    return { car, service, discountedPrice };
  }

  function updateEstimate() {
    const { car, service, discountedPrice } = getSelectedValues();
    quizEstimatePrice.textContent = `от ${formatRub(discountedPrice)}`;
    quizEstimateSummary.textContent = `${car.label} · ${service.label}`;
  }

  function goToStep(stepNum) {
    currentStep = Math.min(3, Math.max(1, stepNum));
    steps.forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.step) === currentStep);
    });
    quizCounter.textContent = `0${currentStep} / 03`;
    quizProgressBar.style.width = `${(currentStep / 3) * 100}%`;
    if (currentStep === 3) {
      updateEstimate();
    }
  }

  quizForm.querySelectorAll('.js-quiz-next').forEach((btn) => {
    btn.addEventListener('click', () => goToStep(currentStep + 1));
  });

  quizForm.querySelectorAll('.js-quiz-prev').forEach((btn) => {
    btn.addEventListener('click', () => goToStep(currentStep - 1));
  });

  document.querySelectorAll('.js-pick-service').forEach((btn) => {
    btn.addEventListener('click', () => {
      const radio = quizForm.querySelector(`input[name="service"][value="${btn.dataset.service}"]`);
      if (radio) radio.checked = true;
      quizSuccess.hidden = true;
      goToStep(1);
      document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  quizForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const contact = contactInput.value.trim();
    if (contact.length < 4) {
      quizError.textContent = 'Укажите номер телефона или @username в Telegram';
      contactInput.focus();
      return;
    }

    quizError.textContent = '';
    const { car, service, discountedPrice } = getSelectedValues();
    const priceText = `от ${formatRub(discountedPrice)}`;

    const tgMessage = encodeURIComponent(
      `Здравствуйте! Хочу расчёт со скидкой 10% в «Лукман Детейл»:\n` +
      `• Авто: ${car.label}\n` +
      `• Услуга: ${service.label}\n` +
      `• Ориентир по сайту: ${priceText}\n` +
      `• Контакт: ${contact}`
    );

    quizTgLink.href = `https://t.me/lukman_deteyl?text=${tgMessage}`;
    quizSuccessText.textContent =
      `Ориентир: ${priceText} (${car.label}, ${service.label}). Контакт для связи: ${contact}.`;

    steps.forEach((el) => el.classList.remove('is-active'));
    quizSuccess.hidden = false;
    quizCounter.textContent = 'ГОТОВО';
    quizProgressBar.style.width = '100%';
  });

  quizResetBtn?.addEventListener('click', () => {
    contactInput.value = '';
    quizSuccess.hidden = true;
    goToStep(1);
  });
})();
