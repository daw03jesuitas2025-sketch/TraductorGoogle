// 1. Primero guardo los valores del DOM en constantes para usarlos más tarde
const idiomaOriginal = document.getElementById("idioma-original");
const idiomaTraducido = document.getElementById("idioma-traducido");
const textoOriginal = document.getElementById("texto-original");
const textoTraducido = document.getElementById("texto-traducido");

// voy creando las variables globales q voy necesitando vacias
let detector = null;
let traductor = null;
let temporizadorDebounce = null;
let ultimoIdiomaOrigen = null;
let ultimoIdiomaDestino = null;

// 1. Función para iniciar el detector
async function iniciarDetector() {
    // Verifico si la API existe en el navegador
    if ('LanguageDetector' in self) {
        console.log("El navegador es compatible con Language Detector");
    } else {
        console.log("El navegador no es compatible con Language Detector.");
        return;
    }

    // TO DO: Comprobar si el modelo existe antes de descargarlo
    detector = await LanguageDetector.create({
        monitor(m) {
            m.addEventListener('downloadprogress', (e) => {
                console.log(`Downloaded ${e.loaded * 100}%`);
            });
        },
    });
}

// 2. Función para detectar el idioma del texto introducido del primer textarea
async function detectarIdioma(texto) {
    // si el detector está vacio devuelve null
    if (!detector) return null;
    const resultados = await detector.detect(texto);

    if (!resultados) return null;

    // la API me devuelve el primer idioma más probable
    return resultados[0].detectedLanguage;
}

// Función para actualizar el texto del select con el idioma detectado
function actualizarIdiomaDetectado(idiomaDetectado) {
    // Buscar la opción que corresponde al idioma detectado
    // `` ${} para poder insertar una variable dentro del texto
    const option = idiomaOriginal.querySelector(`option[value="${idiomaDetectado}"]`);
    
    if (option) {
        // Buscar la opción "auto"
        const autoOption = idiomaOriginal.querySelector(`option[value="auto"]`);
        
        if (autoOption) {
            // Actualizar el texto mostrando "Detectar idioma (Nombre del idioma)"
            autoOption.textContent = `Detectar idioma (${option.textContent})`;
        }
    }
}

// 3. Crear función para iniciar la traducción
async function iniciarTraducción(idiomaOrigenActual, idiomaDestinoActual) {
    if ('Translator' in self) {
        console.log("El navegador es compatible con Translation API");
    } else {
        console.log("El navegador no es compatible con Translation API.");
        return;
    }

    // si el idioma de origen es el mismo que el idioma de destino, no se traduce 
    if (idiomaOrigenActual === idiomaDestinoActual) return null;

    // si la variable traductor no es null y si los idiomas son los mismos q la anterior traduccion, la reutilizo
    if (
        traductor &&
        ultimoIdiomaOrigen === idiomaOrigenActual &&
        ultimoIdiomaDestino === idiomaDestinoActual
    ) {
        return traductor;
    }

    // Guardamos el nuevo par de idiomas
    ultimoIdiomaOrigen = idiomaOrigenActual;
    ultimoIdiomaDestino = idiomaDestinoActual;

    // creo el traductor
    traductor = await Translator.create({
        sourceLanguage: idiomaOrigenActual,
        targetLanguage: idiomaDestinoActual,
        monitor(m) {
            m.addEventListener("downloadprogress", (e) => {
                console.log(`Descargado ${Math.round(e.loaded * 100)}%`);
            });
        },
    });
    return traductor;
}

// Debounce: traducir tras parar de escribir
// textoOriginal.addEventListener("input", () => {
//     clearTimeout(temporizadorDebounce);

//     temporizadorDebounce = setTimeout(async () => {
//         // Defino la variable texto para extraer el valor del textarea
//         const texto = textoOriginal.value; 

//         // si el campo está vacio se sale de la función
//         if (texto.length === 0) {
//             textoTraducido.value = "";
//             // Resetear el texto a "Detectar idioma"
//             const autoOption = idiomaOriginal.querySelector(`option[value="auto"]`);
//             if (autoOption) {
//                 autoOption.textContent = "Detectar idioma";
//             }
//             return; 
//         }

//         // Detectar el idioma del texto
//         const idiomaDetectado = await detectarIdioma(texto);
        
//         if (idiomaDetectado) {
//             // Actualizo el select con el idioma detectado
//             actualizarIdiomaDetectado(idiomaDetectado);
//         }

//         // Determinar qué idioma usar para la traducción
//         let idiomaOrigen = idiomaOriginal.value;
        
//         // Si está en "auto", usar el idioma detectado
//         if (idiomaOrigen === "auto" && idiomaDetectado) {
//             idiomaOrigen = idiomaDetectado;
//         }

//         // Obtener el traductor y traducir
//         const miTraductor = await iniciarTraducción(idiomaOrigen, idiomaTraducido.value);
        
//         if (miTraductor) {
//             const resultado = await miTraductor.translate(texto);
//             textoTraducido.value = resultado;
//         }
//     }, 500);
// });

function nuevafuncion(){
     clearTimeout(temporizadorDebounce);

    temporizadorDebounce = setTimeout(async () => {
        // Defino la variable texto para extraer el valor del textarea
        const texto = textoOriginal.value; 

        // si el campo está vacio se sale de la función
        if (texto.length === 0) {
            textoTraducido.value = "";
            // Resetear el texto a "Detectar idioma"
            const autoOption = idiomaOriginal.querySelector(`option[value="auto"]`);
            if (autoOption) {
                autoOption.textContent = "Detectar idioma";
            }
            return; 
        }

        // Detectar el idioma del texto
        const idiomaDetectado = await detectarIdioma(texto);
        
        if (idiomaDetectado) {
            // Actualizo el select con el idioma detectado
            actualizarIdiomaDetectado(idiomaDetectado);
        }

        // Determinar qué idioma usar para la traducción
        let idiomaOrigen = idiomaOriginal.value;
        
        // Si está en "auto", usar el idioma detectado
        if (idiomaOrigen === "auto" && idiomaDetectado) {
            idiomaOrigen = idiomaDetectado;
        }

        // Obtener el traductor y traducir
        const miTraductor = await iniciarTraducción(idiomaOrigen, idiomaTraducido.value);
        
        if (miTraductor) {
            const resultado = await miTraductor.translate(texto);
            textoTraducido.value = resultado;
        }
    }, 500);
}

textoOriginal.addEventListener("input", nuevafuncion);

idiomaOriginal.addEventListener("change", nuevafuncion);

idiomaTraducido.addEventListener("change", nuevafuncion); 

// Event listeners para cuando cambian los selectores manualmente
// idiomaOriginal.addEventListener("change", () => {
//     if (textoOriginal.value.length > 0) {
//         textoOriginal.dispatchEvent(new Event('input'));
//     }
// });

// idiomaTraducido.addEventListener("change", () => { 
//     if (textoOriginal.value.length > 0) {
//         textoOriginal.dispatchEvent(new Event('input'));
//     }
// });

// Llamo a la función
iniciarDetector();
