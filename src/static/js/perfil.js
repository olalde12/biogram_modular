const btnAvatar = document.getElementById("btnAvatar");
const modalAvatar = document.getElementById("modalAvatar");
const cerrarAvatar = document.getElementById("cerrarAvatar");
const avatarActual = document.getElementById("avatarActual");
const btnCambiarPassword = document.getElementById("btnCambiarPassword");
const modalCambiarPassword = document.getElementById("modalCambiarPassword");
const cerrarPassword = document.getElementById("cerrarPassword");
const formCambiarPassword = document.getElementById("formCambiarPassword");

// ABRIR SELECTOR
btnAvatar.addEventListener("click", () => {
  modalAvatar.classList.add("activo");
});

// CERRAR SELECTOR
cerrarAvatar.addEventListener("click", () => {
  modalAvatar.classList.remove("activo");
});

// CERRAR AL HACER CLICK FUERA
modalAvatar.addEventListener("click", (event) => {
  if (event.target === modalAvatar) {
    modalAvatar.classList.remove("activo");
  }
});

// Notificaciones personalizadas
function mostrarNotificacion(mensaje, tipo = "exito", titulo = "") {
  if (!foroNotificaciones) return;
  const notificacion = document.createElement("div");
  notificacion.className = `foro-notificacion ${tipo}`;

  // Icono segun el tipo de mensaje
  const icono = document.createElement("div");
  icono.className = "foro-notificacion-icono";
  const elementoIcono = document.createElement("i");
  if (tipo === "error") {
    elementoIcono.className = "fa-solid fa-circle-exclamation";
  } else if (tipo === "info") {
    elementoIcono.className = "fa-solid fa-circle-info";
  } else {
    elementoIcono.className = "fa-solid fa-check";
  }
  icono.appendChild(elementoIcono);

  // Título y descripción del aviso.
  const contenido = document.createElement("div");
  contenido.className = "foro-notificacion-contenido";
  const encabezado = document.createElement("strong");
  encabezado.textContent =
    titulo ||
    (tipo === "error"
      ? "Revisa los datos"
      : tipo === "info"
        ? "Información"
        : "¡Listo!");
  const texto = document.createElement("p");
  texto.textContent = mensaje;
  contenido.append(encabezado, texto);

  // Boton para cerrar el aviso manualmenten
  const botonCerrar = document.createElement("button");
  botonCerrar.type = "button";
  botonCerrar.className = "foro-notificacion-cerrar";
  botonCerrar.setAttribute("aria-label", "Cerrar notificación");
  botonCerrar.innerHTML = '<i class="fa-solid fa-xmark"></i>';
  botonCerrar.addEventListener("click", () => {
    notificacion.remove();
  });
  notificacion.append(icono, contenido, botonCerrar);
  foroNotificaciones.appendChild(notificacion);

  // El aviso desaparece automáticamente después de 4 segundos
  setTimeout(() => {
    if (!notificacion.isConnected) return;
    notificacion.style.animation =
      "desaparecerNotificacion 0.25s ease forwards";
    setTimeout(() => {
      notificacion.remove();
    }, 250);
  }, 4000);
}

// Mostrar u ocultar contraseña
document.querySelectorAll(".toggle-password").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    const icono = btn.querySelector("i");

    if (input.type === "password") {
      input.type = "text";
      icono.classList.replace("fa-eye", "fa-eye-slash");
    } else {
      input.type = "password";
      icono.classList.replace("fa-eye-slash", "fa-eye");
    }
  });
});

// Loader del foro
function mostrarLoader() {
  const loader = document.getElementById("loader-wrapper");
  if (loader) {
    loader.style.display = "flex";
  }
}

function ocultarLoader() {
  const loader = document.getElementById("loader-wrapper");
  if (loader) {
    loader.style.display = "none";
  }
}

const projectUrl =
  "https://zwusokregrpbywttromy.supabase.co/storage/v1/object/public/Base%20de%20datos";

document.querySelectorAll(".avatar-opcion").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const fileName = btn.dataset.avatar;

    // Si los archivos están directamente dentro del bucket:
    const avatarUrl = `${projectUrl}/${fileName}`;

    console.log("Avatar seleccionado:", fileName);
    console.log("URL que se enviará:", avatarUrl);

    try {
      mostrarLoader();
      const response = await fetch("/usuarios/update-avatar", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          avatar: avatarUrl,
        }),
      });

      console.log("Código de respuesta:", response.status);

      const resultado = await response.json();

      console.log("Respuesta del servidor:", resultado);

      if (!response.ok) {
        alert(
          "Error: " + (resultado.detail || "No se pudo actualizar el avatar"),
        );
        return;
      }

      if (response.ok) {
        const nuevaUrl = resultado.avatar || avatarUrl;
        const imagenNueva = `${nuevaUrl}?t=${Date.now()}`;

        // Esperar a que la imagen cargue
        await new Promise((resolve, reject) => {
          avatarActual.onload = resolve;
          avatarActual.onerror = reject;

          avatarActual.src = imagenNueva;
        });

        modalAvatar.classList.remove("activo");
      }
    } catch (error) {
      console.error("Error en fetch:", error);

      mostrarNotificacion(
        "Ocurrió un error al conectar con el servidor.",
        "error",
        "Ocurrió un error",
      );
    } finally {
      ocultarLoader();
    }
  });
});

// Abrir modal
btnCambiarPassword.addEventListener("click", () => {
  modalCambiarPassword.classList.add("activo");
});

// Cerrar modal
cerrarPassword.addEventListener("click", () => {
  modalCambiarPassword.classList.remove("activo");
  formCambiarPassword.reset();
});

// Cerrar al hacer clic fuera
modalCambiarPassword.addEventListener("click", (event) => {
  if (event.target === modalCambiarPassword) {
    modalCambiarPassword.classList.remove("activo");
    formCambiarPassword.reset();
  }
});

// Comprobar contraseñas
formCambiarPassword.addEventListener("submit", async (event) => {
  event.preventDefault();

  const actual = document.getElementById("passwordActual").value;
  const nueva = document.getElementById("passwordNueva").value;
  const confirmar = document.getElementById("passwordConfirmar").value;

  if (nueva !== confirmar) {
    mostrarNotificacion(
      "Las nuevas contraseñas no coinciden.",
      "error",
      "Comprueba la contraseña",
    );
    return;
  }

  if (actual === nueva) {
    mostrarNotificacion(
      "La nueva contraseña debe ser diferente a la actual.",
      "error",
      "Error al cambiar la contraseña",
    );
    return;
  }

  mostrarLoader();

  try {
    const respuesta = await fetch("/usuarios/cambiar-password", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        password_actual: actual,
        password_nueva: nueva,
      }),
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      mostrarNotificacion(
        resultado.detail || "No se pudo cambiar la contraseña.",
        "error",
        "Error al cambiar la contraseña",
      );
      return;
    }

    mostrarNotificacion(
      "¡Tu contraseña se actualizó correctamente!",
      "exito",
      "Contraseña modificada correctamente",
    );

    formCambiarPassword.reset();
    modalCambiarPassword.classList.remove("activo");
  } catch (error) {
    console.log(error.message);
  } finally {
    ocultarLoader();
  }
});
