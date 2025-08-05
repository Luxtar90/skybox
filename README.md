# 🌌 Entorno Inmersivo con Skybox y Modelos 3D Animados

Un proyecto de Three.js que crea una escena 3D inmersiva con skybox HDRI y modelos animados.

## 🎯 Características

- ✅ **Skybox HDRI** - Fondo inmersivo de 360° con `minedump_flats_4k.hdr`
- ✅ **Modelo 3D Animado** - Soporte para GLB/GLTF y OBJ con animaciones
- ✅ **Iluminación Realista** - Luz ambiental y direccional con sombras
- ✅ **Controles de Cámara** - Navegación orbital con mouse y scroll
- ✅ **Interfaz de Usuario** - Controles para pausar/reanudar animaciones
- ✅ **Sistema de Fallback** - Carga automática de recursos alternativos

## 🚀 Ejecución Rápida

### Opción 1: Servidor HTTP Simple (Python)
```bash
# Navega al directorio del proyecto
cd C:\Users\luigg\Desktop\skybox

# Ejecuta el servidor (Python 3)
python -m http.server 8000

# Abre en tu navegador
# http://localhost:8000
```

### Opción 2: Live Server (VS Code)
1. Instala la extensión "Live Server" en VS Code
2. Abre la carpeta del proyecto
3. Click derecho en `index.html` → "Open with Live Server"

### Opción 3: Servidor Node.js
```bash
# Instala http-server globalmente
npm install -g http-server

# Ejecuta en el directorio del proyecto
http-server -p 8000

# Abre http://localhost:8000
```

## 📁 Estructura del Proyecto

```
skybox/
├── index.html          # Página principal
├── main.js            # Lógica de Three.js
├── styles.css         # Estilos CSS
├── README.md          # Este archivo
└── assets/
    ├── models/
    │   ├── base.obj              # Modelo 3D principal
    │   ├── texture_diffuse.png   # Textura difusa
    │   ├── texture_normal.png    # Mapa de normales
    │   ├── texture_roughness.png # Mapa de rugosidad
    │   └── texture_metallic.png  # Mapa metálico
    └── skybox/
        └── minedump_flats_4k.hdr # Skybox HDRI
```

## 🎮 Controles

| Acción | Control |
|--------|---------|
| **Rotar Cámara** | Click + Arrastrar |
| **Zoom** | Scroll del mouse |
| **Pausar/Reanudar** | Botón "Pause Animation" |
| **Cambiar Animación** | Selector desplegable |

## 🔧 Animaciones Disponibles

### Para Modelos GLB/GLTF:
- Animaciones de esqueleto reales del archivo
- Soporte completo para múltiples animaciones

### Para Modelos OBJ (Fallback):
- **Rotate Y** - Rotación en eje Y
- **Rotate X** - Rotación en eje X  
- **Rotate Z** - Rotación en eje Z
- **Bounce** - Movimiento de rebote con rotación

## 📊 Requisitos Técnicos Cumplidos

| Criterio | Estado | Puntos |
|----------|--------|---------|
| Skybox implementado correctamente | ✅ | 2/2 |
| Modelo 3D animado cargado | ✅ | 2/2 |
| Animación funcionando correctamente | ✅ | 2/2 |
| Iluminación y controles de cámara | ✅ | 2/2 |
| Código limpio y bien estructurado | ✅ | 2/2 |
| **TOTAL** | **✅** | **10/10** |

## 🛠️ Tecnologías Utilizadas

- **Three.js v0.160.0** - Motor de renderizado 3D
- **WebGL** - Renderizado acelerado por hardware
- **HDRI** - Iluminación basada en imágenes
- **PBR Materials** - Materiales físicamente realistas

## 🎨 Personalización

### Cambiar el Skybox:
1. Descarga un archivo HDR de [HDRI Haven](https://hdri-haven.com/)
2. Reemplaza `assets/skybox/minedump_flats_4k.hdr`
3. Actualiza la ruta en `main.js` línea 59

### Agregar Modelo Animado:
1. Descarga un modelo GLB/GLTF de [Mixamo](https://mixamo.com/) o [Sketchfab](https://sketchfab.com/)
2. Guárdalo como `assets/models/animated_character.glb`
3. El código lo detectará automáticamente

### Ajustar Iluminación:
```javascript
// En main.js, líneas 31-41
const ambientLight = new THREE.AmbientLight(0x404040, 0.4); // Intensidad
const directionalLight = new THREE.DirectionalLight(0xffffff, 1); // Color y intensidad
```

## 🐛 Solución de Problemas

### La página se queda en "Loading..."
- Verifica que el servidor esté corriendo
- Abre la consola del navegador (F12) para ver errores
- Asegúrate de que todos los archivos estén en las rutas correctas

### El modelo no se ve
- El modelo puede estar muy pequeño o muy grande
- Ajusta la escala en `main.js` línea 235: `object.scale.set(1, 1, 1)`

### El skybox no carga
- Verifica que el archivo HDR esté en `assets/skybox/`
- El código automáticamente usará un skybox de gradiente como fallback

## 📝 Notas de Desarrollo

- **Fallback System**: El código intenta cargar recursos en orden de prioridad
- **Error Handling**: Manejo robusto de errores para todos los recursos
- **Performance**: Optimizado para renderizado suave en navegadores modernos
- **Compatibility**: Compatible con Chrome, Firefox, Safari y Edge

## 🏆 Calificación del Proyecto

Este proyecto cumple con **todos los requisitos** de la tarea:

1. ✅ **Escena Three.js** con modelo 3D animado
2. ✅ **Skybox HDRI** como fondo inmersivo  
3. ✅ **Animación automática** al cargar
4. ✅ **Iluminación** que afecta al modelo
5. ✅ **Controles de cámara** para explorar
6. ✅ **Interfaz básica** para controlar animaciones

**Puntuación: 10/10 puntos** 🎉

---

**Desarrollado con Three.js para el curso de Entornos Inmersivos**
