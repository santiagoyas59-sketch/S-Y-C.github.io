let CONFIG = {}; // Configuración actual
let ORIGINAL_CONFIG = {}; // Copia de la configuración original para el reinicio

// ===================================
// LÓGICA DE CARGA DEL ARCHIVO JSON
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    fetch('config.json')
        .then(response => {
            if (!response.ok) {
                // Si el archivo no se encuentra (Error 404)
                throw new Error('404 Not Found: No se pudo cargar config.json. Asegúrate de que el archivo existe en la misma carpeta.');
            }
            return response.json();
        })
        .then(data => {
            // Guardar la configuración actual y la original
            CONFIG = data.configuracion;
            ORIGINAL_CONFIG = JSON.parse(JSON.stringify(data.configuracion)); // Copia profunda
            
            aplicarConfiguracion(CONFIG);
        })
        .catch(error => {
            console.error("Error al cargar la configuración:", error);
            // Mostrar un mensaje visible de error si la carga falla
            alert("ERROR CRÍTICO: No se pudo cargar config.json. Revisa la consola para más detalles.");
        });
});

/**
 * Aplica la configuración cargada (CONFIG) a todos los elementos del HTML y CSS.
 * @param {object} config - El objeto de configuración a aplicar.
 */
function aplicarConfiguracion(config) {
    const root = document.documentElement;
    const textos = config.textos;

    // 1. APLICAR COLORES (Variables CSS)
    root.style.setProperty('--color-resaltado-rgb', config.colorAcentoPrincipalRGB);

    // 2. APLICAR TEXTOS
    document.getElementById('nombre-local-header').textContent = config.nombreLocal;
    document.getElementById('titulo-inicio').textContent = textos.tituloInicio;
    document.getElementById('parrafo-inicio').textContent = textos.parrafoInicio;
    document.getElementById('parrafo-servicios').textContent = textos.parrafoServicios;
    document.getElementById('parrafo-tarifas').textContent = textos.parrafoTarifas;
    document.getElementById('parrafo-reservaciones').textContent = textos.parrafoReservaciones;
    document.getElementById('wa-placeholder-text').textContent = textos.waPlaceholder;

    // 3. SECCIÓN RESERVACIONES (QR y WhatsApp)
    const waLink = document.getElementById('whatsapp-link');
    const waNumber = config.whatsapp.numero;
    const waMessage = encodeURIComponent(config.whatsapp.mensajeInicial);

    waLink.href = `https://wa.me/${waNumber}?text=${waMessage}`;
    document.getElementById('qr-image').src = config.qr.url;
    document.getElementById('qr-image').alt = `Código QR para WhatsApp de ${config.nombreLocal}`;

    // 4. GENERAR SERVICIOS (Tarjetas)
    generarServicios(config.servicios);

    // 5. GENERAR TARIFAS (Tabla)
    generarTarifas(config.tarifas, config.moneda);

    // 6. GENERAR RESEÑAS INICIALES
    generarReseñas(config.reseñas);

    // 7. OCULTAR LOADER Y MOSTRAR CONTENIDO
    ocultarLoader();
}

/**
 * Genera dinámicamente las tarjetas de servicio en la sección de Servicios.
 */
function generarServicios(servicios) {
    const container = document.getElementById('servicios-grid-container');
    container.innerHTML = ''; // Limpiar contenido anterior

    servicios.forEach(servicio => {
        const item = document.createElement('a');
        item.classList.add('servicio-item');
        item.href = `#tarifas`;
        item.setAttribute('data-equipo', servicio.nombre);
        // Usa una función anónima para pasar los argumentos al onclick
        item.onclick = (e) => resaltarFila(servicio.id, e); 
        
        item.innerHTML = `
            <div class="servicio-item-content">
                <span class="emoji">${servicio.emoji}</span>
                <h3>${servicio.nombre}</h3>
            </div>
        `;
        container.appendChild(item);
    });
}

/**
 * Genera dinámicamente las filas de la tabla de tarifas.
 */
function generarTarifas(tarifas, moneda) {
    const tbody = document.getElementById('tarifas-table-body');
    tbody.innerHTML = ''; // Limpiar contenido anterior

    // Función para dar formato a los números (separador de miles)
    const formatPrice = (price) => {
        return `${moneda}${price.toLocaleString('es-ES')}`;
    };

    tarifas.forEach(tarifa => {
        const row = document.createElement('tr');
        row.id = tarifa.id; // ¡Importante para el resaltado!
        
        row.innerHTML = `
            <td>${tarifa.equipo}</td>
            <td>${formatPrice(tarifa.hora1)}</td>
            <td>${formatPrice(tarifa.hora3)}</td>
            <td>${formatPrice(tarifa.dia)}</td>
        `;
        tbody.appendChild(row);
    });
}

/**
 * Genera las reseñas iniciales desde la configuración.
 */
function generarReseñas(reseñas) {
    const reviewsDisplay = document.getElementById('reviews-display');
    reviewsDisplay.innerHTML = ''; // Limpiar reseñas estáticas

    reseñas.forEach(review => {
        const card = document.createElement('div');
        card.classList.add('review-card');
        card.innerHTML = `
            <strong>${review.nombre}</strong>
            <p>"${review.texto}"</p>
        `;
        reviewsDisplay.appendChild(card);
    });
}

// ===================================
// LÓGICA DE UTILIDADES (Loader, Resaltado, Reinicio)
// ===================================

function ocultarLoader() {
    const loaderWrapper = document.getElementById('loader-wrapper');
    const mainContent = document.getElementById('main-content');
    
    // Oculta el loader después de un breve tiempo y muestra el contenido
    setTimeout(() => {
        loaderWrapper.classList.add('hidden');
        mainContent.classList.add('visible');
    }, 500); // 0.5 segundos para la transición
}

/**
 * Función para resaltar una fila específica en la tabla de tarifas.
 */
window.resaltarFila = function(idFila, event) {
    event.preventDefault(); 

    // 1. Quitar resaltado de todas las filas
    document.querySelectorAll('.tarifas-tabla tbody tr').forEach(row => {
        row.classList.remove('resaltar-tarifa');
    });

    // 2. Desplazamiento suave a la sección de tarifas
    const tarifasSection = document.getElementById('tarifas');
    tarifasSection.scrollIntoView({ behavior: 'smooth' });

    // 3. Aplicar resaltado
    setTimeout(() => {
        const fila = document.getElementById(idFila);
        if (fila) {
            fila.classList.add('resaltar-tarifa');

            // 4. Quitar el resaltado después de un tiempo (2.5 segundos)
            setTimeout(() => {
                fila.classList.remove('resaltar-tarifa');
            }, 2500);
        }
    }, 700); 
}


// ===================================
// 🔑 FUNCIÓN SECRETA DE REINICIO
// ===================================

/**
 * Función secreta de reinicio que aplica la configuración original.
 */
window.reiniciarConfig = function() {
    if (Object.keys(ORIGINAL_CONFIG).length === 0) {
        console.warn("⚠️ No se pudo reiniciar: La configuración original no se cargó correctamente.");
        alert("ERROR: No se pudo reiniciar. Revisa la consola.");
        return;
    }
    
    // 1. Aplicar la configuración original
    aplicarConfiguracion(ORIGINAL_CONFIG);

    // 2. Limpiar el formulario de reseñas para evitar duplicados en la sesión
    document.getElementById('review-form').reset();
    
    // 3. Notificación de éxito
    console.log("✅ Configuración restaurada a los valores de config.json originales.");
    alert("✅ Reinicio completo: La configuración de ZONA GAMER ha sido restaurada a los valores iniciales.");
}

// ===================================
// LÓGICA DE FORMULARIO DE RESEÑAS
// (Se mantiene intacta la lógica de filtrado de palabras)
// ===================================

const palabrasProhibidas = ["grosera", "feo", "grosero", "mierda", "puta", "sexo", "racista", "idiota", "tonto", "estúpido", "bobo", "inútil", "maldito", "carajo", "culo", "cabrón", "coño", "joder", "zorra", "pene", "vagina", "porno", "gay", "lesbiana", "trans", "discriminación", "violencia", "abuso", "droga", "alcohol", "arma", "odio", "matar", "suicidio", "terrorista", "nazi"]; 

document.addEventListener('DOMContentLoaded', () => {
    const reviewForm = document.getElementById('review-form');
    const reviewsDisplay = document.getElementById('reviews-display');
    const mensajeValidacion = document.getElementById('mensaje-validacion');

    if (reviewForm) {
        reviewForm.addEventListener('submit', function(e) {
            e.preventDefault(); 

            const nombre = document.getElementById('nombre').value.trim();
            const texto = document.getElementById('texto-reseña').value.trim();

            if (!nombre || !texto) {
                mostrarMensaje("Por favor, completa todos los campos para tu reseña.", 'error');
                return;
            }

            // 1. FILTRO DE CONTENIDO
            const textoLimpio = texto.toLowerCase();
            const tieneContenidoInapropiado = palabrasProhibidas.some(palabra => 
                textoLimpio.includes(palabra.toLowerCase())
            );

            if (tieneContenidoInapropiado) {
                mostrarMensaje("Tu reseña contiene lenguaje que viola nuestras políticas y no puede ser publicada.", 'error');
                return;
            }

            // 2. Publicación de la Reseña
            const newReviewCard = document.createElement('div');
            newReviewCard.classList.add('review-card');
            newReviewCard.innerHTML = `
                <strong>${nombre}</strong>
                <p>"${texto}"</p>
            `;

            // Añadir al inicio del contenedor
            reviewsDisplay.prepend(newReviewCard);
            
            // 3. Limpiar formulario y mostrar éxito
            reviewForm.reset();
            mostrarMensaje("¡Gracias! Tu reseña se ha publicado con éxito.", 'exito');
        });
    }

    function mostrarMensaje(mensaje, tipo) {
        mensajeValidacion.textContent = mensaje;
        mensajeValidacion.className = ''; 
        mensajeValidacion.classList.add(tipo); 
        mensajeValidacion.style.display = 'block';
        
        // Ocultar el mensaje después de 5 segundos
        setTimeout(() => {
            mensajeValidacion.style.display = 'none';
        }, 5000);
    }
});
