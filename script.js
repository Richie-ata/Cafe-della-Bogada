(() => {
  document.querySelectorAll('.logo-cafe').forEach(imagen => {
    imagen.addEventListener('error', () => {
      imagen.hidden = true;
      const alternativa = imagen.nextElementSibling;
      if (alternativa && alternativa.classList.contains('marca-sello')) {
        alternativa.classList.add('logo-alternativo');
      }
    }, { once: true });
  });
  const boton = document.querySelector('.menu-boton');
  const menu = document.querySelector('#menu-principal');

  if (boton && menu) {
    const cerrarMenu = () => {
      boton.setAttribute('aria-expanded', 'false');
      boton.setAttribute('aria-label', 'Abrir menú de navegación');
      menu.classList.remove('abierto');
    };

    boton.addEventListener('click', () => {
      const abierto = boton.getAttribute('aria-expanded') === 'true';
      boton.setAttribute('aria-expanded', String(!abierto));
      boton.setAttribute('aria-label', abierto ? 'Abrir menú de navegación' : 'Cerrar menú de navegación');
      menu.classList.toggle('abierto', !abierto);
    });

    menu.querySelectorAll('a').forEach(enlace => enlace.addEventListener('click', cerrarMenu));
    document.addEventListener('keydown', evento => {
      if (evento.key === 'Escape') cerrarMenu();
    });
    document.addEventListener('click', evento => {
      if (!menu.contains(evento.target) && !boton.contains(evento.target)) cerrarMenu();
    });
  }

  document.querySelectorAll('[data-anio]').forEach(elemento => {
    elemento.textContent = String(new Date().getFullYear());
  });

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const elementos = document.querySelectorAll('.aparecer');
    const observador = new IntersectionObserver((entradas, obs) => {
      entradas.forEach(entrada => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visible');
          obs.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px 20px 0px' });
    elementos.forEach(elemento => observador.observe(elemento));
    document.body.classList.add('js-animacion');
  }
})();
