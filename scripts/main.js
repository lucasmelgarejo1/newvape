const mensajes = [
  "📱 Seguinos en Instagram @vapezrt_",
  "🕒 Horarios: lunes a lunes de 10 AM a 00:00"
];

const imagenesHero = [
  "/assets/2023_1120_Ignite_Lifestyle_MikeKirschbaum_016_1_1000x.webp",
  "assets/Imagen de WhatsApp 2025-07-17 a las 22.23.09_bf985f76.webp.jpg",
  "/assets/Imagen de WhatsApp 2025-07-18 a las 01.27.53_af5c1526.jpg"
];

let indexMensaje = 0;
let indexHero = 0;

document.addEventListener("DOMContentLoaded", () => {
  const mensajeEl = document.getElementById("mensaje-rotativo");
  if (mensajeEl) {
    const actualizarMensaje = () => {
      mensajeEl.textContent = mensajes[indexMensaje];
      mensajeEl.style.animation = "none";
      void mensajeEl.offsetWidth;
      mensajeEl.style.animation = "slide 16s linear infinite";
      indexMensaje = (indexMensaje + 1) % mensajes.length;
    };

    actualizarMensaje();
    setInterval(actualizarMensaje, 16000);
  }

  const heroImg = document.getElementById("hero-imagen");
  if (heroImg) {
    setInterval(() => {
      indexHero = (indexHero + 1) % imagenesHero.length;
      heroImg.src = imagenesHero[indexHero];
    }, 5000);
  }

  const headerVideo = document.querySelector(".header-video");
  if (headerVideo instanceof HTMLVideoElement) {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleMotionPreference = () => {
      if (motionQuery.matches) {
        headerVideo.pause();
        headerVideo.removeAttribute("autoplay");
        headerVideo.currentTime = 0;
        headerVideo.load();
      } else {
        headerVideo.setAttribute("autoplay", "autoplay");
        const playPromise = headerVideo.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise.catch(() => {});
        }
      }
    };

    handleMotionPreference();

    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", handleMotionPreference);
    } else if (typeof motionQuery.addListener === "function") {
      motionQuery.addListener(handleMotionPreference);
    }
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const prevBtn = document.querySelector('.hero-control-prev');
  const nextBtn = document.querySelector('.hero-control-next');
  const dotsContainer = document.querySelector('.hero-dots');
  const AUTOPLAY_DELAY = 5000;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let autoplayId = null;

  if (!slides.length) {
    return;
  }

  const dots = [];

  slides.forEach((slide, index) => {
    slide.id = `hero-slide-${index}`;
    slide.dataset.index = String(index);
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${index + 1} de ${slides.length}`);
    slide.setAttribute('aria-hidden', index === current ? 'false' : 'true');

    if (dotsContainer) {
      const dot = document.createElement('button');
      dot.className = 'hero-dot';
      dot.type = 'button';
      dot.dataset.slide = String(index);
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-controls', slide.id);
      dot.setAttribute('aria-label', `Mostrar imagen ${index + 1} de ${slides.length}`);
      dot.setAttribute('aria-selected', index === current ? 'true' : 'false');
      dot.setAttribute('tabindex', index === current ? '0' : '-1');
      dotsContainer.appendChild(dot);
      dots.push(dot);
    }
  });

  function goToSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, idx) => {
      const isActive = idx === current;
      slide.classList.toggle('active', isActive);
      slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    });

    dots.forEach((dot, idx) => {
      const isActive = idx === current;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
      dot.setAttribute('tabindex', isActive ? '0' : '-1');
    });
  }

  function showNext() {
    goToSlide(current + 1);
  }

  function showPrev() {
    goToSlide(current - 1);
  }

  function stopAutoplay() {
    if (autoplayId !== null) {
      clearInterval(autoplayId);
      autoplayId = null;
    }
  }

  function startAutoplay() {
    if (prefersReducedMotion.matches || slides.length < 2) {
      return;
    }

    stopAutoplay();
    autoplayId = window.setInterval(showNext, AUTOPLAY_DELAY);
  }

  function restartAutoplay() {
    stopAutoplay();
    startAutoplay();
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      showPrev();
      restartAutoplay();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      showNext();
      restartAutoplay();
    });
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = Number(dot.dataset.slide || 0);
      goToSlide(target);
      restartAutoplay();
    });

    dot.addEventListener('keydown', (event) => {
      const key = event.key;
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        const target = Number(dot.dataset.slide || 0);
        goToSlide(target);
        restartAutoplay();
      }

      if (key === 'ArrowRight' || key === 'ArrowLeft') {
        event.preventDefault();
        const delta = key === 'ArrowRight' ? 1 : -1;
        const currentIndex = Number(dot.dataset.slide || 0);
        const targetIndex = (currentIndex + delta + slides.length) % slides.length;
        const targetDot = dots[targetIndex];
        if (targetDot) {
          targetDot.focus();
          goToSlide(targetIndex);
          restartAutoplay();
        }
      }
    });
  });

  const handleMotionChange = (event) => {
    if (event.matches) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  };

  if (typeof prefersReducedMotion.addEventListener === 'function') {
    prefersReducedMotion.addEventListener('change', handleMotionChange);
  } else if (typeof prefersReducedMotion.addListener === 'function') {
    prefersReducedMotion.addListener(handleMotionChange);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  });

  goToSlide(current);
  startAutoplay();
});
