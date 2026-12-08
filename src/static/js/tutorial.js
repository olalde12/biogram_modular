
document.addEventListener("DOMContentLoaded", () => {

    const overlay = document.getElementById("tutorialOverlay");
    const tarjeta = document.getElementById("tutorialTarjeta");

    if (!overlay || !tarjeta) return;

    const titulo = document.getElementById("tutorialTitulo");
    const descripcion = document.getElementById("tutorialDescripcion");
    const pasoTexto = document.getElementById("tutorialPaso");
    const barra = document.getElementById("tutorialBarra");

    const anterior = document.getElementById("tutorialAnterior");
    const siguiente = document.getElementById("tutorialSiguiente");
    const omitir = document.getElementById("tutorialOmitir");

    const flecha = tarjeta.querySelector(".tutorial-flecha");

    const pasos = [
        {
            elemento: "#btnDiccionario",
            titulo: "Diccionario",
            descripcion: "Aquí puedes buscar conceptos generales de la materia."
        },
        {
            elemento: "#btnForo",
            titulo: "Foro",
            descripcion: "En esta sección puedes compartir tus conocimientos e interactuar con otros usuarios."
        },
        {
            elemento: "#btnPerfil",
            titulo: "Perfil",
            descripcion: "Consulta tu perfil y personaliza tu avatar para identificarte en BIOGRAM."
        },
        {
            elemento: "#btnIdentificar",
            titulo: "Identificar bacterias",
            descripcion: "Aquí puedes comenzar un proceso de identificación bacteriana manual utilizando los resultados de las pruebas bioquímicas."
        },
        {
            elemento: "#btnBuscar",
            titulo: "Buscar bacterias",
            descripcion: "Consulta información sobre diferentes bacterias, sus características y resultados probables."
        },
        {
            elemento: "#btnHistorial",
            titulo: "Historial",
            descripcion: "Aquí encontrarás el historial de las identificaciones manuales que realices."
        },
        {
            elemento: "#btnEscanear",
            titulo: "Escanear pruebas",
            descripcion: "Desde aquí podrás acceder al escaneo de pruebas mediante el dispositivo compatible con BIOGRAM."
        }
    ];

    let actual = 0;
    let elementoActual = null;

    
function posicionar() {

    const rect = elementoActual.getBoundingClientRect();

    if (window.innerWidth <= 600) {
        tarjeta.style.top = "auto";
        tarjeta.style.left = "16px";
        flecha.style.display = "none";
        return;
    }

    flecha.style.display = "block";

    const ancho = tarjeta.offsetWidth;
    const alto = tarjeta.offsetHeight;

    let izquierda = rect.left + rect.width / 2 - ancho / 2;

    izquierda = Math.max(
        16,
        Math.min(izquierda, window.innerWidth - ancho - 16)
    );

    tarjeta.style.left = `${izquierda}px`;

    // Centrar la flecha respecto al elemento seleccionado
    const centroElemento = rect.left + rect.width / 2;
    const posicionFlecha = centroElemento - izquierda;

    flecha.style.left = `${Math.max(
        18,
        Math.min(posicionFlecha, ancho - 18)
    )}px`;

    const flechaDebajo = actual <= 2;

    if (flechaDebajo) {
        tarjeta.style.top = `${rect.bottom + 18}px`;
        flecha.className = "tutorial-flecha arriba";
    } else {
        tarjeta.style.top = `${Math.max(16, rect.top - alto - 18)}px`;
        flecha.className = "tutorial-flecha abajo";
    }
}


    function mostrarPaso(indice) {

        if (elementoActual) {
            elementoActual.classList.remove("tour-resaltado");
        }

        actual = indice;

        const paso = pasos[actual];

        elementoActual = document.querySelector(paso.elemento);

        if (!elementoActual) return;

        elementoActual.scrollIntoView({
            behavior: "instant",
            block: "center"
        });

        titulo.textContent = paso.titulo;
        descripcion.textContent = paso.descripcion;

        pasoTexto.textContent =
            `PASO ${actual + 1} DE ${pasos.length}`;

        barra.style.width =
            `${((actual + 1) / pasos.length) * 100}%`;

        anterior.style.visibility =
            actual === 0 ? "hidden" : "visible";

        siguiente.textContent =
            actual === pasos.length - 1
                ? "Finalizar"
                : "→";

        setTimeout(() => {
            elementoActual.classList.add("tour-resaltado");
            posicionar();
        });
    }

    async function cerrar() {
        try {
        const response = await fetch("/usuarios/tutorial-visto", {
            method: "POST",
            credentials: "same-origin"
        });

        if (!response.ok) {
            console.error("No se pudo guardar el estado del tutorial");
        }

    } catch (error) {
        console.error("Error al guardar el tutorial:", error);
    }

    if (elementoActual) {
        elementoActual.classList.remove("tour-resaltado");
    }

    overlay.remove();
    tarjeta.remove();
    }

    siguiente.addEventListener("click", () => {
        if (actual < pasos.length - 1) {
            mostrarPaso(actual + 1);
        } else {
            cerrar();
        }
    });

    anterior.addEventListener("click", () => {
        if (actual > 0) {
            mostrarPaso(actual - 1);
        }
    });

    omitir.addEventListener("click", cerrar);

    window.addEventListener("resize", () => {
        if (elementoActual && tarjeta.isConnected) posicionar();
    });

    window.addEventListener("scroll", () => {
        if (elementoActual && tarjeta.isConnected) posicionar();
    });

    mostrarPaso(0);

});
