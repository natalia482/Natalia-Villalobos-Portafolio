document.addEventListener("DOMContentLoaded", () => {
    actualizarAnio();
    configurarNavegacion();
    configurarDesplazamiento();
    iniciarAnimaciones();
});


/* Actualización del año */
function actualizarAnio() {
    const anio = document.querySelector("#anioActual");

    if (anio) {
        anio.textContent = new Date().getFullYear();
    }
}


/* Navegación y sección activa */
function configurarNavegacion() {
    const navegacion = document.querySelector(".navegacion");
    const intro = document.querySelector("#intro");

    const enlaces = Array.from(
        document.querySelectorAll(".nav-link")
    );

    const secciones = enlaces
        .map(enlace => {
            return document.getElementById(
                enlace.hash.slice(1)
            );
        })
        .filter(Boolean);

    if (!navegacion || !secciones.length) return;

    let pendiente = false;

    function actualizarNavegacion() {
        const altura = window.innerHeight;
        const referencia = altura * 0.4;

        /* Oculta el menú durante la introducción */
        if (intro) {
            const limiteIntro = intro.getBoundingClientRect().bottom;

            navegacion.classList.toggle(
                "oculta",
                limiteIntro > altura * 0.4
            );
        }

        let seccionActiva = secciones[0];

        secciones.forEach(seccion => {
            const posicion = seccion.getBoundingClientRect();

            if (posicion.top <= referencia) {
                seccionActiva = seccion;
            }
        });

        /* Activa contacto al llegar al final de la página */
        const alturaDocumento =
            document.documentElement.scrollHeight;

        const finalPagina =
            window.scrollY + altura >= alturaDocumento - 5;

        if (finalPagina) {
            seccionActiva = secciones[secciones.length - 1];
        }

        enlaces.forEach(enlace => {
            const activo =
                enlace.hash === `#${seccionActiva.id}`;

            enlace.classList.toggle("active", activo);

            if (activo) {
                enlace.setAttribute("aria-current", "location");
            } else {
                enlace.removeAttribute("aria-current");
            }
        });

        pendiente = false;
    }

    function solicitarActualizacion() {
        if (pendiente) return;

        pendiente = true;

        requestAnimationFrame(actualizarNavegacion);
    }

    window.addEventListener(
        "scroll",
        solicitarActualizacion,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        solicitarActualizacion
    );

    window.addEventListener(
        "load",
        solicitarActualizacion
    );

    actualizarNavegacion();
}


/* Desplazamiento entre secciones */
function configurarDesplazamiento() {
    const enlaces = document.querySelectorAll('a[href^="#"]');

    enlaces.forEach(enlace => {
        enlace.addEventListener("click", evento => {
            if (
                evento.ctrlKey ||
                evento.metaKey ||
                evento.shiftKey ||
                evento.altKey
            ) return;

            const id = enlace.hash.slice(1);
            const destino = document.getElementById(id);

            if (!destino) return;

            evento.preventDefault();

            const movimientoReducido = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            if (destino.hasAttribute("tabindex")) {
                destino.focus({
                    preventScroll: true
                });
            }

            destino.scrollIntoView({
                behavior: movimientoReducido ? "auto" : "smooth",
                block: "start"
            });

            if (window.location.hash !== enlace.hash) {
                history.pushState(null, "", enlace.hash);
            }
        });
    });
}


/* Inicialización de GSAP */
function iniciarAnimaciones() {
    if (
        typeof gsap === "undefined" ||
        typeof ScrollTrigger === "undefined"
    ) return;

    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();

    media.add({
        escritorio: "(min-width: 992px)",
        alturaSuficiente: "(min-height: 650px)",
        movimiento: "(prefers-reduced-motion: no-preference)"
    }, contexto => {
        const {
            escritorio,
            alturaSuficiente,
            movimiento
        } = contexto.conditions;

        if (!movimiento) return;

        animarIntro(escritorio, alturaSuficiente);
        animarHero();
        animarSobreMi();
        animarProyectos(escritorio);
        animarTecnologias();
        animarContacto();
    });

    /* Recalcula las posiciones cuando las fuentes están listas */
    if (document.fonts) {
        document.fonts.ready.then(() => {
            ScrollTrigger.refresh();
        });
    }

    window.addEventListener("load", () => {
        ScrollTrigger.refresh();
    });
}


/* Introducción cinematográfica */
function animarIntro(escritorio, alturaSuficiente) {
    const intro = document.querySelector(".intro");

    const textos = gsap.utils.toArray(
        ".intro .intro-texto"
    );

    const lineas = gsap.utils.toArray(
        ".intro .intro-linea"
    );

    const progreso = document.querySelector(
        ".intro-progreso span"
    );

    if (!intro || !textos.length) return;

    const puedeFijarse =
        escritorio &&
        alturaSuficiente &&
        intro.offsetHeight <= window.innerHeight + 2;

    /* En móvil se conserva el desplazamiento natural */
    if (!puedeFijarse) {
        gsap.from(textos, {
            opacity: 0,
            y: 25,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "opacity,transform"
        });

        return;
    }

    gsap.set(textos, {
        "--revelado": "0%"
    });

    if (progreso) {
        gsap.set(progreso, {
            scaleX: 0
        });
    }

    const timeline = gsap.timeline({
        scrollTrigger: {
            trigger: intro,
            start: "top top",
            end: () => "+=" + window.innerHeight * 0.85,
            scrub: 0.65,
            pin: true,
            pinSpacing: true,
            invalidateOnRefresh: true
        }
    });

    /* Revelado de las frases */
    timeline.to(textos, {
        "--revelado": "100%",
        duration: 1,
        stagger: 0.45,
        ease: "none"
    });

    /* Salida progresiva de las líneas */
    timeline.to(lineas, {
        yPercent: -25,
        opacity: 0.4,
        duration: 0.7,
        stagger: 0.06,
        ease: "power2.inOut"
    }, "+=0.1");

    /* Indicador del progreso de la introducción */
    if (progreso) {
        const duracion = timeline.duration();

        timeline.to(progreso, {
            scaleX: 1,
            duration: duracion,
            ease: "none"
        }, 0);
    }
}


/* Animación reutilizable de entrada */
function animarEntrada(elementos, activador, opciones = {}) {
    const objetivos = gsap.utils.toArray(elementos);

    const trigger = typeof activador === "string"
        ? document.querySelector(activador)
        : activador;

    if (!objetivos.length || !trigger) return;

    const {
        inicio = "top 88%",
        ...configuracion
    } = opciones;

    return gsap.from(objetivos, {
        opacity: 0,
        y: 30,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        ...configuracion,
        clearProps: "opacity,transform,clipPath",
        scrollTrigger: {
            trigger,
            start: inicio,
            once: true,
            markers: false
        }
    });
}


/* Presentación personal */
function animarHero() {
    const hero = document.querySelector(".hero");

    if (!hero) return;

    animarEntrada(
        ".hero-nombre .mascara-texto > span",
        ".hero-nombre",
        {
            y: 0,
            yPercent: 105,
            opacity: 1,
            duration: 1.1,
            stagger: 0.13,
            ease: "power4.out"
        }
    );

    animarEntrada(
        [
            ".etiqueta-editorial",
            ".hero-profesion",
            ".hero-descripcion",
            ".hero-botones"
        ],
        ".hero-contenido",
        {
            y: 20,
            duration: 0.85,
            stagger: 0.1
        }
    );

    /* Revela el avatar desde la parte inferior */
    animarEntrada(
        ".avatar-marco",
        ".hero-visual",
        {
            y: 0,
            opacity: 1,
            clipPath: "inset(100% 0 0 0)",
            duration: 1.2,
            ease: "power3.inOut"
        }
    );
}


/* Sobre mí */
function animarSobreMi() {
    animarEntrada(
        ".sobre-mi-contenido > *",
        ".sobre-mi-contenido",
        {
            y: 30,
            stagger: 0.15,
            duration: 0.9
        }
    );

    const cualidades = document.querySelectorAll(".cualidad");

    cualidades.forEach(cualidad => {
        animarEntrada(cualidad, cualidad, {
            y: 20,
            duration: 0.65
        });
    });
}


/* Proyectos seleccionados */
function animarProyectos(escritorio) {
    animarEntrada(
        ".proyectos-encabezado > *",
        ".proyectos-encabezado",
        {
            stagger: 0.12,
            duration: 1
        }
    );

    const proyectos = document.querySelectorAll(".proyecto");

    proyectos.forEach(proyecto => {
        const imagen = proyecto.querySelector(".proyecto-imagen");

        const contenido = proyecto.querySelectorAll(
            ".proyecto-contenido > *"
        );

        if (imagen) {
            const invertido = proyecto.classList.contains(
                "proyecto-invertido"
            );

            let mascara = "inset(100% 0 0 0)";

            if (escritorio) {
                mascara = invertido
                    ? "inset(0 0 0 100%)"
                    : "inset(0 100% 0 0)";
            }

            animarEntrada(imagen, imagen, {
                y: 0,
                opacity: 1,
                clipPath: mascara,
                duration: 1.2,
                ease: "power3.inOut",
                inicio: "top 85%"
            });
        }

        animarEntrada(
            contenido,
            proyecto.querySelector(".proyecto-contenido"),
            {
                y: 25,
                stagger: 0.1,
                duration: 0.85
            }
        );
    });
}


/* Tecnologías */
function animarTecnologias() {
    animarEntrada(
        ".tecnologias .titulo-editorial",
        "#tecnologias",
        {
            duration: 1
        }
    );

    const filas = document.querySelectorAll(".tecnologia-fila");

    filas.forEach(fila => {
        animarEntrada(fila, fila, {
            y: 20,
            duration: 0.7,
            inicio: "top 92%"
        });
    });
}


/* Contacto */
function animarContacto() {
    animarEntrada(
        ".contacto-titulo .mascara-texto > span",
        ".contacto-titulo",
        {
            opacity: 1,
            y: 0,
            yPercent: 110,
            duration: 1.1,
            stagger: 0.12,
            ease: "power4.out",
            inicio: "top 95%"
        }
    );

    animarEntrada(
        ".contacto-detalles > *",
        ".contacto-detalles",
        {
            y: 20,
            stagger: 0.15,
            duration: 0.9,
            inicio: "top 95%"
        }
    );
}