import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// Scene setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 5);

// Renderer setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('container').appendChild(renderer.domElement);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 1;
controls.maxDistance = 20;
controls.maxPolarAngle = Math.PI / 1.8;

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(10, 10, 5);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 50;
scene.add(directionalLight);

// Variables for animation
let mixer;
let animationAction;
let animationActions = [];
let animationPaused = false;
const clock = new THREE.Clock();
let currentModel;

// Create skybox
function createSkybox() {
    console.log('Creating skybox...');
    
    // Try HDRI first
    const rgbeLoader = new RGBELoader();
    rgbeLoader.load(
        'assets/skybox/minedump_flats_4k.hdr',
        function (texture) {
            console.log('HDRI skybox loaded successfully!');
            texture.mapping = THREE.EquirectangularReflectionMapping;
            scene.background = texture;
            scene.environment = texture;
            loadModel();
        },
        function (xhr) {
            if (xhr.lengthComputable) {
                console.log('Loading HDRI: ' + (xhr.loaded / xhr.total * 100) + '% loaded');
            }
        },
        function (error) {
            console.log('HDRI failed to load, creating gradient skybox...');
            createGradientSkybox();
            loadModel();
        }
    );
}

// Fallback gradient skybox
function createGradientSkybox() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    
    // Create beautiful night sky gradient
    const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#000428'); // Deep space blue
    gradient.addColorStop(0.5, '#004e92'); // Night blue
    gradient.addColorStop(1, '#009ffd'); // Horizon blue
    
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add some stars
    context.fillStyle = 'white';
    for (let i = 0; i < 200; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height * 0.7; // Only in upper part
        const size = Math.random() * 2;
        context.beginPath();
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    
    scene.background = texture;
    scene.environment = texture;
    
    console.log('Gradient skybox with stars created!');
}

// Load 3D model
function loadModel() {
    console.log('Loading 3D model...');
    
    // Try GLB models first
    const gltfLoader = new GLTFLoader();
    const animatedModels = [
        'assets/models/animated_character.glb',
        'assets/models/character.glb',
        'assets/models/model.glb',
        'assets/models/RiggedFigure.glb'
    ];
    
    function tryLoadGLTF(modelIndex = 0) {
        if (modelIndex >= animatedModels.length) {
            console.log('No GLB models found, loading OBJ as fallback...');
            loadOBJModel();
            return;
        }
        
        gltfLoader.load(
            animatedModels[modelIndex],
            function (gltf) {
                console.log('GLB model loaded successfully!');
                setupGLTFModel(gltf);
            },
            function (xhr) {
                if (xhr.lengthComputable) {
                    console.log(`Loading ${animatedModels[modelIndex]}: ${(xhr.loaded / xhr.total * 100)}% loaded`);
                }
            },
            function (error) {
                console.log(`Failed to load ${animatedModels[modelIndex]}, trying next...`);
                tryLoadGLTF(modelIndex + 1);
            }
        );
    }
    
    tryLoadGLTF();
}

// Setup GLB/GLTF model
function setupGLTFModel(gltf) {
    currentModel = gltf.scene;
    
    // Enable shadows
    currentModel.traverse(function (child) {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });
    
    // Scale and position
    currentModel.scale.set(1, 1, 1);
    currentModel.position.y = 0;
    
    scene.add(currentModel);
    
    // Setup animations
    if (gltf.animations && gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(currentModel);
        
        // Store all animation actions
        gltf.animations.forEach((clip, index) => {
            const action = mixer.clipAction(clip);
            animationActions.push(action);
        });
        
        // Play first animation
        if (animationActions.length > 0) {
            animationAction = animationActions[0];
            animationAction.play();
        }
        
        // Create animation selector
        createAnimationSelector(gltf.animations);
        
        console.log(`Model loaded with ${gltf.animations.length} animations:`, gltf.animations.map(a => a.name));
    } else {
        console.log('No animations found, creating simple rotation...');
        createSimpleAnimation(currentModel);
    }
    
    hideLoading();
}

// Fallback OBJ model loading
function loadOBJModel() {
    const objLoader = new OBJLoader();
    const textureLoader = new THREE.TextureLoader();
    
    // Load textures with error handling
    const material = new THREE.MeshStandardMaterial({
        color: 0x888888,
        roughness: 0.7,
        metalness: 0.3
    });
    
    // Try to load textures
    textureLoader.load('assets/models/texture_diffuse.png', 
        (texture) => { material.map = texture; },
        undefined,
        (error) => { console.log('Diffuse texture not found, using default color'); }
    );
    
    objLoader.load(
        'assets/models/base.obj',
        function (object) {
            console.log('OBJ model loaded successfully!');
            
            object.traverse(function (child) {
                if (child.isMesh) {
                    child.material = material;
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            
            object.scale.set(1, 1, 1);
            object.position.y = 0;
            
            scene.add(object);
            currentModel = object;
            
            createSimpleAnimation(object);
            hideLoading();
        },
        function (xhr) {
            if (xhr.lengthComputable) {
                console.log('Loading OBJ: ' + (xhr.loaded / xhr.total * 100) + '% loaded');
            }
        },
        function (error) {
            console.error('Failed to load OBJ model:', error);
            createFallbackModel();
        }
    );
}

// Create fallback primitive model
function createFallbackModel() {
    console.log('Creating fallback cube model...');
    
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ 
        color: 0x00ff88,
        roughness: 0.5,
        metalness: 0.2
    });
    
    currentModel = new THREE.Mesh(geometry, material);
    currentModel.position.y = 0.5;
    currentModel.castShadow = true;
    currentModel.receiveShadow = true;
    
    scene.add(currentModel);
    
    createSimpleAnimation(currentModel);
    hideLoading();
}

// Create simple rotation animations
function createSimpleAnimation(object) {
    const animations = [
        { name: 'Rotate Y', axis: 'y', speed: 0.5 },
        { name: 'Rotate X', axis: 'x', speed: 0.3 },
        { name: 'Rotate Z', axis: 'z', speed: 0.4 },
        { name: 'Bounce', axis: 'bounce', speed: 1 }
    ];
    
    let currentAnimation = animations[0];
    let animationEnabled = true;
    
    mixer = {
        update: function(delta) {
            if (!animationEnabled) return;
            
            switch(currentAnimation.axis) {
                case 'x':
                    object.rotation.x += delta * currentAnimation.speed;
                    break;
                case 'y':
                    object.rotation.y += delta * currentAnimation.speed;
                    break;
                case 'z':
                    object.rotation.z += delta * currentAnimation.speed;
                    break;
                case 'bounce':
                    object.position.y = Math.abs(Math.sin(clock.getElapsedTime() * currentAnimation.speed)) * 0.5;
                    object.rotation.y += delta * 0.5;
                    break;
            }
        }
    };
    
    animationAction = {
        play: function() { animationEnabled = true; },
        stop: function() { animationEnabled = false; },
        paused: false
    };
    
    // Create animation selector
    createSimpleAnimationSelector(animations, (selectedAnim) => {
        currentAnimation = selectedAnim;
    });
    
    console.log('Simple animations created');
}

// Create animation selector for real animations
function createAnimationSelector(animations) {
    const selectContainer = document.getElementById('animationSelectContainer');
    const select = document.getElementById('animationSelect');
    
    selectContainer.style.display = 'block';
    select.innerHTML = '';
    
    animations.forEach((clip, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = clip.name || `Animation ${index + 1}`;
        select.appendChild(option);
    });
    
    select.addEventListener('change', function() {
        const selectedIndex = parseInt(this.value);
        
        // Stop current animation
        if (animationAction) {
            animationAction.stop();
        }
        
        // Play selected animation
        animationAction = animationActions[selectedIndex];
        animationAction.reset().play();
        animationPaused = false;
        
        document.getElementById('toggleAnimation').textContent = 'Pause Animation';
    });
}

// Create animation selector for simple animations
function createSimpleAnimationSelector(animations, callback) {
    const selectContainer = document.getElementById('animationSelectContainer');
    const select = document.getElementById('animationSelect');
    
    selectContainer.style.display = 'block';
    select.innerHTML = '';
    
    animations.forEach((anim, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = anim.name;
        select.appendChild(option);
    });
    
    select.addEventListener('change', function() {
        const selectedIndex = parseInt(this.value);
        callback(animations[selectedIndex]);
    });
}

// Ground plane
const groundGeometry = new THREE.PlaneGeometry(20, 20);
const groundMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x808080,
    roughness: 0.8,
    metalness: 0.1
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Hide loading indicator
function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'none';
    }
}

// Toggle animation button
document.getElementById('toggleAnimation').addEventListener('click', function () {
    if (animationAction) {
        if (animationPaused) {
            if (typeof animationAction.paused === 'boolean') {
                animationAction.paused = false;
            } else {
                animationAction.play();
            }
            this.textContent = 'Pause Animation';
        } else {
            if (typeof animationAction.paused === 'boolean') {
                animationAction.paused = true;
            } else {
                animationAction.stop();
            }
            this.textContent = 'Resume Animation';
        }
        animationPaused = !animationPaused;
    }
});

// Handle window resize
window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    
    // Update controls
    controls.update();
    
    // Update animation mixer
    if (mixer) {
        mixer.update(delta);
    }
    
    // Render scene
    renderer.render(scene, camera);
}

// Initialize everything
console.log('Initializing Three.js scene...');
createSkybox();
animate();

console.log('Scene initialized successfully!');