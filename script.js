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

  // Filtros y vista ampliada de la galería.
  const gridGaleria = document.getElementById('grid-galeria');
  const botonesFiltro = document.querySelectorAll('.galeria-filtro-btn');
  const tarjetasGaleria = document.querySelectorAll('#grid-galeria .tarjeta');

  if (gridGaleria && botonesFiltro.length && tarjetasGaleria.length) {
    botonesFiltro.forEach(btn => {
      btn.addEventListener('click', () => {
        const filtro = btn.dataset.filtro;
        botonesFiltro.forEach(b => {
          b.classList.remove('activo');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('activo');
        btn.setAttribute('aria-pressed', 'true');

        tarjetasGaleria.forEach(tarjeta => {
          const mostrar = filtro === 'todas' || tarjeta.dataset.categoria === filtro;
          tarjeta.hidden = !mostrar;
        });
      });
    });
  }

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitulo = document.getElementById('lightbox-titulo');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const btnCerrarLightbox = document.getElementById('lightbox-cerrar');
  const tarjetasBtn = document.querySelectorAll('.galeria-card-btn');

  if (lightbox && lightboxImg && lightboxTitulo && lightboxDesc && btnCerrarLightbox && tarjetasBtn.length) {
    let botonAnterior;
    const abrirLightbox = (btn) => {
      botonAnterior = btn;
      lightboxImg.src = btn.dataset.src;
      lightboxImg.alt = btn.dataset.titulo;
      lightboxTitulo.textContent = btn.dataset.titulo;
      lightboxDesc.textContent = btn.dataset.desc;
      lightbox.classList.add('abierto');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('galeria-ampliada');
      btnCerrarLightbox.focus();
    };

    const cerrarLightbox = () => {
      lightbox.classList.remove('abierto');
      lightbox.setAttribute('aria-hidden', 'true');
      lightboxImg.removeAttribute('src');
      document.body.classList.remove('galeria-ampliada');
      botonAnterior.focus();
    };

    tarjetasBtn.forEach(btn => {
      btn.addEventListener('click', () => abrirLightbox(btn));
    });

    btnCerrarLightbox.addEventListener('click', cerrarLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) cerrarLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && lightbox.classList.contains('abierto')) {
        e.preventDefault();
        btnCerrarLightbox.focus();
      }
      if (e.key === 'Escape' && lightbox.classList.contains('abierto')) cerrarLightbox();
    });
  }

  botonesFiltro.forEach(btn => btn.setAttribute('aria-pressed', String(btn.classList.contains('activo'))));

  // El formulario prepara un correo; el usuario confirma el envío en su aplicación.
  const formulario = document.getElementById('formulario-contacto');
  if (formulario) {
    const campos = Array.from(formulario.querySelectorAll('input, select, textarea'));
    const estado = document.getElementById('estado-contacto');
    const resultado = document.getElementById('resultado-contacto');
    const abrirCorreo = document.getElementById('abrir-correo');
    const descargarConsulta = document.getElementById('descargar-consulta');
    let urlDescarga;
    let validacionIniciada = false;

    const validarCampo = campo => {
      const valor = campo.value.trim();
      let error = '';
      if (!valor) error = 'Completa este campo.';
      else if (campo.type === 'email' && campo.validity.typeMismatch) error = 'Escribe un correo válido, como nombre@ejemplo.com.';
      else if (campo.minLength > 0 && valor.length < campo.minLength) error = `Escribe al menos ${campo.minLength} caracteres.`;
      else if (campo.maxLength > 0 && valor.length > campo.maxLength) error = `El máximo es de ${campo.maxLength} caracteres.`;
      const idError = campo.getAttribute('aria-describedby').split(' ').find(id => id.startsWith('error-'));
      document.getElementById(idError).textContent = error;
      campo.setAttribute('aria-invalid', String(Boolean(error)));
      return !error;
    };

    const limpiarResultado = () => {
      resultado.hidden = true;
      abrirCorreo.removeAttribute('href');
      descargarConsulta.removeAttribute('href');
      if (urlDescarga) {
        URL.revokeObjectURL(urlDescarga);
        urlDescarga = undefined;
      }
    };

    formulario.noValidate = true;
    document.getElementById('preparar-contacto').disabled = false;
    campos.forEach(campo => {
      campo.addEventListener('input', () => {
        limpiarResultado();
        estado.textContent = '';
        if (validacionIniciada) validarCampo(campo);
      });
      campo.addEventListener('blur', () => {
        if (validacionIniciada) validarCampo(campo);
      });
    });

    formulario.addEventListener('submit', evento => {
      evento.preventDefault();
      validacionIniciada = true;
      limpiarResultado();
      const resultados = campos.map(validarCampo);
      const primerError = resultados.indexOf(false);
      if (primerError !== -1) {
        estado.textContent = 'Revisa los campos indicados antes de preparar el mensaje.';
        campos[primerError].focus();
        return;
      }
      const datos = new FormData(formulario);
      const asunto = `Consulta de Café Della Bogada: ${datos.get('asunto')}`;
      const texto = `Nombre: ${datos.get('nombre').trim()}\nCorreo: ${datos.get('correo').trim()}\nAsunto: ${datos.get('asunto')}\n\n${datos.get('mensaje').trim()}`;
      try {
        urlDescarga = URL.createObjectURL(new Blob([texto], { type: 'text/plain;charset=utf-8' }));
        descargarConsulta.href = urlDescarga;
        abrirCorreo.href = `mailto:cafedellabogada@yahoo.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}`;
        resultado.hidden = false;
        estado.textContent = 'Tu mensaje está preparado. Todavía no se ha enviado al café. Abre tu aplicación de correo para enviarlo o descarga una copia.';
      } catch {
        limpiarResultado();
        estado.textContent = 'No se pudo preparar la consulta. Inténtalo otra vez o escribe directamente a cafedellabogada@yahoo.com.';
      }
    });
  }
  
})();
