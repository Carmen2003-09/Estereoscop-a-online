// assets/js/app.js
import * as THREE from "three";

// --- Referencias del DOM
const root = document.getElementById("viewer");
const btnVR = document.getElementById("btnVR");
const mainHeader = document.getElementById("mainHeader");
const mainContent = document.getElementById("mainContent");
const mainFooter = document.getElementById("mainFooter");
const viewerCard = document.getElementById("viewerCard");
const controlsCol = document.getElementById("controlsCol");
const sep = document.getElementById("sep");
const scale = document.getElementById("scale");
const sepValue = document.getElementById("sepValue");
const scaleValue = document.getElementById("scaleValue");
const statusBadge = document.getElementById("statusBadge");
const loadingSpinner = document.getElementById("loadingSpinner");

// --- Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
root.appendChild(renderer.domElement);

// --- Cámara ortográfica
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
cam.position.z = 1;
const scene = new THREE.Scene();

// --- Geometría
const plane = new THREE.PlaneGeometry(1, 1);

// --- Carga de imágenes demo
const loader = new THREE.TextureLoader();
let texL, texR;

// Función para mostrar/ocultar loading
function setLoading(show) {
  if (show) {
    loadingSpinner.classList.remove("d-none");
    statusBadge.innerHTML = '<i class="bi bi-hourglass-split"></i> Cargando...';
    statusBadge.className = 'badge bg-warning';
  } else {
    loadingSpinner.classList.add("d-none");
    statusBadge.innerHTML = '<i class="bi bi-check-circle"></i> Listo';
    statusBadge.className = 'badge bg-success';
  }
}

// Cargar imágenes iniciales
setLoading(true);
texL = loader.load(
  "img/left_yoga.jpg",
  () => {
texL.colorSpace = THREE.SRGBColorSpace;
    if (texL && texR) {
      setLoading(false);
      layout();
    }
  },
  undefined,
  (error) => {
    console.error("Error cargando imagen izquierda:", error);
    setLoading(false);
  }
);

texR = loader.load(
  "img/right_yoga.jpg",
  () => {
texR.colorSpace = THREE.SRGBColorSpace;
    if (texL && texR) {
      setLoading(false);
      layout();
    }
  },
  undefined,
  (error) => {
    console.error("Error cargando imagen derecha:", error);
    setLoading(false);
  }
);

let matL = new THREE.MeshBasicMaterial({ map: texL });
let matR = new THREE.MeshBasicMaterial({ map: texR });

const leftMesh = new THREE.Mesh(plane, matL);
const rightMesh = new THREE.Mesh(plane, matR);
scene.add(leftMesh, rightMesh);

// --- Layout responsivo
function layout() {
  const rect = root.getBoundingClientRect();
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  renderer.setSize(w, h);

  const tex = texL?.image ? texL : texR;
  const imgAspect = tex?.image ? tex.image.width / tex.image.height : (w / h);

  const s = parseFloat(scale.value);
  const baseW = 1.0;
  const baseH = baseW / imgAspect;

  leftMesh.scale.set(baseW * s, baseH * s, 1);
  rightMesh.scale.set(baseW * s, baseH * s, 1);

  const gap = parseFloat(sep.value);
  leftMesh.position.set(-0.5 - gap / 2, 0, 0);
  rightMesh.position.set(0.5 + gap / 2, 0, 0);
}

// --- Render loop
renderer.setAnimationLoop(() => {
  renderer.render(scene, cam);
});

// --- Eventos UI
window.addEventListener("resize", layout);

// Actualizar valores en tiempo real
sep.addEventListener("input", (e) => {
  sepValue.textContent = parseFloat(e.target.value).toFixed(3);
    layout();
});

scale.addEventListener("input", (e) => {
  scaleValue.textContent = parseFloat(e.target.value).toFixed(2);
  layout();
});


// Estado del modo VR
let isVRMode = false;

// Función para desactivar modo VR
function exitVRMode() {
  if (!isVRMode) return;
  
  isVRMode = false;
  
  // Salir de pantalla completa primero
  if (document.fullscreenElement) {
    document.exitFullscreen?.();
  }
  
  // Esperar un momento para que se complete la salida de pantalla completa
  setTimeout(() => {
    // Mostrar elementos
    if (mainHeader) mainHeader.style.display = "";
    if (controlsCol) controlsCol.style.display = "";
    if (mainFooter) mainFooter.style.display = "";
    
    // Restaurar clases y estilos del contenedor principal
    if (mainContent) {
      mainContent.classList.add("container", "py-4");
      mainContent.style.padding = "";
      mainContent.style.margin = "";
      mainContent.style.width = "";
      mainContent.style.maxWidth = "";
      mainContent.style.height = "";
      mainContent.style.position = "";
      mainContent.style.top = "";
      mainContent.style.left = "";
      mainContent.style.zIndex = "";
    }
    
    // Restaurar card del viewer
    if (viewerCard) {
      viewerCard.classList.remove("vr-fullscreen");
      viewerCard.classList.add("card", "shadow-lg", "card-interactive");
      viewerCard.style.margin = "";
      viewerCard.style.border = "";
      viewerCard.style.borderRadius = "";
      viewerCard.style.width = "";
      viewerCard.style.height = "";
      viewerCard.style.position = "";
      viewerCard.style.top = "";
      viewerCard.style.left = "";
      viewerCard.style.zIndex = "";
      viewerCard.style.background = "";
      
      // Restaurar el card-header y card-body
      const cardHeader = viewerCard.querySelector('.card-header');
      const cardBody = viewerCard.querySelector('.card-body');
      if (cardHeader) cardHeader.style.display = "";
      if (cardBody) {
        cardBody.style.padding = "";
        cardBody.style.margin = "";
        cardBody.style.display = "";
        cardBody.style.width = "";
        cardBody.style.height = "";
        cardBody.style.position = "";
      }
    }
    
    // Restaurar viewer
    if (root) {
      root.classList.remove("vr-fullscreen");
      root.style.width = "";
      root.style.height = "";
      root.style.borderRadius = "";
      root.style.aspectRatio = "";
      root.style.display = "";
      root.style.position = "";
      root.style.background = "";
    }
    
    // Restaurar canvas
    const canvas = root?.querySelector('canvas');
    if (canvas) {
      canvas.style.display = "";
      canvas.style.width = "";
      canvas.style.height = "";
      canvas.style.position = "";
    }
    
    // Mostrar botón VR nuevamente
    if (btnVR) btnVR.style.display = "";
    
    // Recalcular layout
    setTimeout(() => {
      layout();
    }, 100);
  }, 100);
}

// Modo VR - Pantalla completa
btnVR.addEventListener("click", () => {
  if (isVRMode) {
    // Si ya está en modo VR, salir
    exitVRMode();
    return;
  }
  
  isVRMode = true;
  
  if (isVRMode) {
    // Activar modo VR - pantalla completa
    // Ocultar elementos
    if (mainHeader) mainHeader.style.display = "none";
    if (controlsCol) controlsCol.style.display = "none";
    if (mainFooter) mainFooter.style.display = "none";
    
    // Quitar padding y márgenes del contenedor principal
    if (mainContent) {
      mainContent.classList.remove("container", "py-4");
      mainContent.style.padding = "0";
      mainContent.style.margin = "0";
      mainContent.style.width = "100vw";
      mainContent.style.maxWidth = "100vw";
      mainContent.style.height = "100vh";
      mainContent.style.position = "fixed";
      mainContent.style.top = "0";
      mainContent.style.left = "0";
      mainContent.style.zIndex = "9998";
    }
    
    // Hacer que el viewer ocupe toda la pantalla
    if (viewerCard) {
      viewerCard.classList.remove("card", "shadow-lg", "card-interactive");
      viewerCard.classList.add("vr-fullscreen");
      viewerCard.style.margin = "0";
      viewerCard.style.border = "none";
      viewerCard.style.borderRadius = "0";
      viewerCard.style.width = "100vw";
      viewerCard.style.height = "100vh";
      viewerCard.style.position = "fixed";
      viewerCard.style.top = "0";
      viewerCard.style.left = "0";
      viewerCard.style.zIndex = "9999";
      viewerCard.style.background = "#000000";
      
      // Ocultar solo el card-header
      const cardHeader = viewerCard.querySelector('.card-header');
      if (cardHeader) cardHeader.style.display = "none";
      
      // Asegurar que el card-body sea visible y ocupe toda la pantalla
      const cardBody = viewerCard.querySelector('.card-body');
      if (cardBody) {
        cardBody.style.padding = "0";
        cardBody.style.margin = "0";
        cardBody.style.display = "block";
        cardBody.style.width = "100%";
        cardBody.style.height = "100%";
        cardBody.style.position = "relative";
      }
    }
    
    // Hacer que el viewer ocupe toda la pantalla
    if (root) {
      root.classList.add("vr-fullscreen");
      root.style.width = "100vw";
      root.style.height = "100vh";
      root.style.borderRadius = "0";
      root.style.aspectRatio = "unset";
      root.style.display = "block";
      root.style.position = "relative";
      root.style.background = "#000000";
    }
    
    // Asegurar que el canvas sea visible
    const canvas = root?.querySelector('canvas');
    if (canvas) {
      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
    }
    
    // Ajustar separación para VR
    sep.value = "0.04";
    sepValue.textContent = "0.040";
    
    // Bloquear orientación horizontal en móviles
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock("landscape").catch(() => {});
    }
    
    // Ocultar botón VR completamente en modo pantalla completa
    if (btnVR) btnVR.style.display = "none";
    
    // Solicitar pantalla completa
    document.documentElement.requestFullscreen?.().catch(() => {});
    
    // Recalcular layout después de un breve delay para asegurar que el canvas se renderice
    setTimeout(() => {
      layout();
      // Forzar re-render
      renderer.render(scene, cam);
    }, 200);
    
  }
});

// Detectar cambio de pantalla completa para salir del modo VR
document.addEventListener("fullscreenchange", () => {
  const isFS = document.fullscreenElement != null;
  if (!isFS && isVRMode) {
    // Si se sale de pantalla completa y estamos en modo VR, desactivar modo VR
    exitVRMode();
  }
});

// Permitir salir del modo VR con la tecla Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isVRMode) {
    e.preventDefault();
    e.stopPropagation();
    exitVRMode();
  }
});

// Permitir salir del modo VR con doble clic en el viewer
if (root) {
  let clickTimeout;
  root.addEventListener("click", () => {
    if (isVRMode) {
      if (clickTimeout) {
        clearTimeout(clickTimeout);
        // Doble clic detectado - salir del modo VR
        exitVRMode();
      } else {
        clickTimeout = setTimeout(() => {
          clickTimeout = null;
        }, 300);
      }
    }
  });
}

// Efectos interactivos adicionales
let animationFrame = null;
function animateMeshes() {
  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
  }
  
  const startTime = Date.now();
  function animate() {
    const elapsed = (Date.now() - startTime) / 1000;
    if (elapsed < 0.5) {
      const t = Math.sin(elapsed * Math.PI);
      leftMesh.rotation.z = t * 0.02;
      rightMesh.rotation.z = -t * 0.02;
      animationFrame = requestAnimationFrame(animate);
    } else {
      leftMesh.rotation.z = 0;
      rightMesh.rotation.z = 0;
    }
  }
  animate();
}

// Efecto al cambiar separación o escala
let layoutTimeout;
const originalLayout = layout;
layout = function() {
  clearTimeout(layoutTimeout);
  layoutTimeout = setTimeout(() => {
    originalLayout();
    animateMeshes();
  }, 10);
};

// Inicialización
layout();

// Efecto de entrada
document.addEventListener("DOMContentLoaded", () => {
  document.body.style.opacity = "0";
  setTimeout(() => {
    document.body.style.transition = "opacity 0.5s ease";
    document.body.style.opacity = "1";
  }, 100);
});
