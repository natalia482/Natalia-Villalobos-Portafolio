
document.addEventListener("DOMContentLoaded", () => {

    const menu = document.querySelector("#menuPrincipal");
    const enlacesMenu = document.querySelectorAll(
        ".navbar-nav .nav-link"
    );

    const secciones = document.querySelectorAll(
        "main section[id], footer[id]"
    );

    const elementosAnimados = document.querySelectorAll(".reveal");

    const anioActual = document.querySelector("#anioActual");

    // Actualiza el año del footer.
    if (anioActual) {
        anioActual.textContent = new Date().getFullYear();
    }

    // Cierra el menú de Bootstrap al seleccionar una sección.
    enlacesMenu.forEach(enlace => {

        enlace.addEventListener("click", () => {

            if (!menu || !window.bootstrap) return;

            const instancia = bootstrap.Collapse.getInstance(menu);

            if (instancia && menu.classList.contains("show")) {
                instancia.hide();
            }

        });

    });

    // Marca en la navegación la sección que está visible.
    if ("IntersectionObserver" in window) {

        const observadorNavegacion = new IntersectionObserver(
            entradas => {

                entradas.forEach(entrada => {

                    if (!entrada.isIntersecting) return;

                    const id = entrada.target.id;

                    enlacesMenu.forEach(enlace => {

                        const activo = enlace.getAttribute("href") === `#${id}`;

                        enlace.classList.toggle("active", activo);

                        if (activo) {
                            enlace.setAttribute("aria-current", "location");
                        } else {
                            enlace.removeAttribute("aria-current");
                        }

                    });

                });

            },
            {
                rootMargin: "-20% 0px -60% 0px",
                threshold: 0
            }
        );

        secciones.forEach(seccion => {
            observadorNavegacion.observe(seccion);
        });

    }

    // Anima los elementos al entrar en pantalla.
    const movimientoReducido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!movimientoReducido && "IntersectionObserver" in window) {

        document.documentElement.classList.add("js-animaciones");

        const observadorAnimaciones = new IntersectionObserver(
            (entradas, observador) => {

                entradas.forEach(entrada => {

                    if (!entrada.isIntersecting) return;

                    entrada.target.classList.add("visible");
                    observador.unobserve(entrada.target);

                });

            },
            {
                threshold: 0.08
            }
        );

        elementosAnimados.forEach(elemento => {
            observadorAnimaciones.observe(elemento);
        });

    }

    // Evita que los enlaces pendientes lleven al inicio.
    const enlacesPendientes = document.querySelectorAll(
        "[data-pendiente]"
    );

    enlacesPendientes.forEach(enlace => {

        enlace.addEventListener("click", evento => {

            evento.preventDefault();

            const destino = enlace.dataset.pendiente;

            console.info(
                `Debes configurar el enlace de ${destino}.`
            );

        });

    });

});
    