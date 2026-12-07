document.addEventListener("DOMContentLoaded", () => {

    iniciarAnimacionIntro();

});


function iniciarAnimacionIntro() {

    const intro = document.querySelector(".intro");
    const textos = document.querySelectorAll(
        ".intro .intro-texto"
    );

    if (!intro || textos.length === 0) {
        return;
    }

    // Si GSAP no está disponible, el contenido sigue visible.
    if (
        typeof gsap === "undefined" ||
        typeof ScrollTrigger === "undefined"
    ) {
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();

    // Respetar las preferencias de movimiento del usuario.
    media.add("(prefers-reduced-motion: no-preference)", () => {

        // Estado inicial de todos los textos.
        gsap.set(textos, {
            "--revelado": "0%"
        });

        // La introducción permanece fija mientras
        // se completa la animación de los textos.
        const timeline = gsap.timeline({

            scrollTrigger: {
                trigger: intro,
                start: "top top",
                end: () => "+=" + window.innerHeight * 1.2,
                scrub: 0.6,
                pin: true,
                pinSpacing: true,
                invalidateOnRefresh: true,
                markers: false
            }

        });

        // Revelar cada línea de izquierda a derecha.
        timeline.to(textos, {
            "--revelado": "100%",
            duration: 1,
            stagger: 0.8,
            ease: "none"
        });

    });

}