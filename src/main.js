import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import GUI from 'lil-gui';

// Scene Setup
const scene = new THREE.Scene();

// Camera Setup
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
camera.position.set(0, 200, 500);

// Renderer Setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Post-processing
const renderScene = new RenderPass(scene, camera);

const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
bloomPass.threshold = 0;
bloomPass.strength = 2;
bloomPass.radius = 0;

const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 10;
controls.maxDistance = 5000;
controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.PAN,
    RIGHT: THREE.MOUSE.DOLLY
};

// GUI
const params = {
    speedMultiplier: 1.0
};

const gui = new GUI();
gui.add(params, 'speedMultiplier', 0, 10).name('Simulation Speed');

// Handle Window Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});

// Sun
const sunGeometry = new THREE.SphereGeometry(15, 32, 32);
const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
const sun = new THREE.Mesh(sunGeometry, sunMaterial);
scene.add(sun);

// Point Light (Sun light)
const pointLight = new THREE.PointLight(0xffffff, 2, 3000);
pointLight.castShadow = true;
pointLight.shadow.mapSize.width = 2048;
pointLight.shadow.mapSize.height = 2048;
scene.add(pointLight);

// Ambient Light
const ambientLight = new THREE.AmbientLight(0x333333);
scene.add(ambientLight);

// Starfield
const starsGeometry = new THREE.BufferGeometry();
const starsCount = 10000;
const posArray = new Float32Array(starsCount * 3);

for (let i = 0; i < starsCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 10000;
}

starsGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const starsMaterial = new THREE.PointsMaterial({
    size: 2,
    color: 0xffffff,
});
const starsMesh = new THREE.Points(starsGeometry, starsMaterial);
scene.add(starsMesh);

// Planet Data
const planetsData = [
    { name: 'Mercury', size: 2, distance: 30, color: 0xaaaaaa, speed: 0.04 },
    { name: 'Venus', size: 3.5, distance: 50, color: 0xffcc00, speed: 0.015 },
    { name: 'Earth', size: 4, distance: 70, color: 0x0000ff, speed: 0.01 },
    { name: 'Mars', size: 2.5, distance: 90, color: 0xff0000, speed: 0.008 },
    { name: 'Jupiter', size: 10, distance: 140, color: 0xff9900, speed: 0.002 },
    { name: 'Saturn', size: 8, distance: 200, color: 0xffcc99, speed: 0.0009, hasRings: true },
    { name: 'Uranus', size: 6, distance: 250, color: 0x00ffff, speed: 0.0004 },
    { name: 'Neptune', size: 6, distance: 300, color: 0x000099, speed: 0.0001 }
];

const planets = [];

planetsData.forEach(data => {
    const geometry = new THREE.SphereGeometry(data.size, 32, 32);
    const material = new THREE.MeshStandardMaterial({
        color: data.color,
        roughness: 0.7,
        metalness: 0.1
    });
    const planet = new THREE.Mesh(geometry, material);
    planet.castShadow = true;
    planet.receiveShadow = true;

    // Create a pivot object to rotate around the sun
    const pivot = new THREE.Object3D();
    pivot.add(planet);
    scene.add(pivot);

    planet.position.x = data.distance;

    // Orbit Path (Visual)
    const orbitGeometry = new THREE.RingGeometry(data.distance - 0.2, data.distance + 0.2, 64);
    const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.2 });
    const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
    orbit.rotation.x = Math.PI / 2;
    scene.add(orbit);

    // Rings for Saturn
    if (data.hasRings) {
        const ringGeometry = new THREE.RingGeometry(data.size + 2, data.size + 8, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xcccccc, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2;
        ring.receiveShadow = true;
        planet.add(ring);
    }

    planets.push({ mesh: pivot, speed: data.speed });
});

// Animation Loop
function animate() {
    requestAnimationFrame(animate);

    // Rotate planets
    planets.forEach(planet => {
        planet.mesh.rotation.y += planet.speed * params.speedMultiplier;
    });

    controls.update();
    composer.render();
}

animate();
