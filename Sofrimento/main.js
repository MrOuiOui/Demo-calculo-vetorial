console.log("JS is running");

import * as THREE from "three";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js";

const cameraTarget = new THREE.Vector3();


const keys = {
  w: false,
  a: false,
  s: false,
  d: false,
  space: false
};

window.addEventListener("keydown", e => {
  if (e.key === " ") keys.space = true;
  if (e.key in keys) keys[e.key] = true;
});

window.addEventListener("keyup", e => {
  if (e.key === " ") keys.space = false;
  if (e.key in keys) keys[e.key] = false;
});

// Scene
const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 5;

// Renderer
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const geometry = new THREE.BoxGeometry();
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const player = new THREE.Mesh(geometry, material);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.1;
controls.target.copy(player.position);
controls.update();



scene.add(player);


let velocity = new THREE.Vector3(0, 0, 0);
const gravity = new THREE.Vector3(0, -9.8, 0);

const jumpAcceleration = 30;
const moveStrength = 20;   // horizontal acceleration
const jumpStrength = 6;   // jump impulse
let onGround = false;

// Velocity vector (red)
const velocityArrow = new THREE.ArrowHelper(
  new THREE.Vector3(0, 1, 0), // placeholder direction
  player.position,
  1,
  0xff0000
);
scene.add(velocityArrow);

// Acceleration vector (blue)
// Acceleration vector (blue)
const accelerationArrow = new THREE.ArrowHelper(
  new THREE.Vector3(0, 1, 0), // placeholder
  player.position,
  1,
  0x0000ff
);
scene.add(accelerationArrow);





const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = clock.getDelta(); // time step

// INPUT ACCELERATION (starts at zero each frame)
let inputAcceleration = new THREE.Vector3(0, 0, 0);

if (keys.w) inputAcceleration.z -= moveStrength;
if (keys.s) inputAcceleration.z += moveStrength;
if (keys.a) inputAcceleration.x -= moveStrength;
if (keys.d) inputAcceleration.x += moveStrength;

// Total acceleration = gravity + input
let totalAcceleration = inputAcceleration.clone();

// Apply gravity ONLY if not on ground
if (!onGround) {
  totalAcceleration.add(gravity);
}


if (keys.space && onGround) {
  velocity.y = jumpStrength; // initial impulse
  totalAcceleration.y += jumpAcceleration; // upward acceleration
  onGround = false;
}


 // v = v + a * dt
velocity.add(totalAcceleration.clone().multiplyScalar(dt));


// p = p + v * dt
player.position.add(velocity.clone().multiplyScalar(dt));

velocity.x *= 0.98;
velocity.z *= 0.98;

// Ground collision
if (player.position.y < -2) {
  player.position.y = -2;
  velocity.y = 0;
  onGround = true;
}

  renderer.render(scene, camera);
  // --- VECTOR VISUALIZATION ---

// Velocity arrow
// --- VELOCITY ARROW ---

const visualVelocity = velocity.clone();

// If on ground, do NOT show downward velocity
if (onGround && visualVelocity.y < 0) {
  visualVelocity.y = 0;
}

const velLength = visualVelocity.length();
const VEL_ARROW_EPS = 0.01;

if (velLength > VEL_ARROW_EPS) {
  velocityArrow.visible = true;
  velocityArrow.setDirection(visualVelocity.normalize());
  velocityArrow.setLength(velLength * 0.5);
} else {
  velocityArrow.visible = false;
}

velocityArrow.position.copy(player.position);


// ACCELERATION ARROW (robust)
// ACCELERATION ARROW (visualized based on motion direction)
// --- ACCELERATION ARROW ---

const visualAcceleration = totalAcceleration.clone();

// If cube is moving upward, force arrow to point upward
if (velocity.y > 0) {
  visualAcceleration.y = Math.abs(visualAcceleration.y);
}

const accLength = visualAcceleration.length();

// Thresholds to decide if cube is "static"
const ACC_EPS = 0.05;
const VEL_EPS = 0.05;

if (accLength > ACC_EPS || velocity.length() > VEL_EPS) {
  accelerationArrow.visible = true;
  accelerationArrow.setDirection(
    visualAcceleration.clone().normalize()
  );
  accelerationArrow.setLength(accLength * 0.1);
} else {
  accelerationArrow.visible = false; // <-- hide when static
}

accelerationArrow.position.copy(player.position);



cameraTarget.lerp(player.position, 0.05); // smooth follow
controls.target.copy(cameraTarget);
controls.update();




}

animate();

const velArrow = new THREE.ArrowHelper(
  velocity.clone().normalize(),
  player.position,
  velocity.length(),
  0xff0000
);

scene.add(velArrow);

const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 5);
scene.add(light);

