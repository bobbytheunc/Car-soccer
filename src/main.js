import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { addTouchControls } from './touch.js';

await RAPIER.init();
const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
const STEP = 1 / 60;
world.timestep = STEP;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101820);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff, 0x334422, 2));

function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 80 : 60; // wider view in portrait
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize);
resize();

const mesh = (geometry, color) => {
  const m = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color }));
  scene.add(m);
  return m;
};

// Pitch and walls
function box(x, y, z, w, h, d, color) {
  world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x, y, z));
  mesh(new THREE.BoxGeometry(w, h, d), color).position.set(x, y, z);
}
box(0, -0.5, 0, 40, 1, 60, 0x2e7d32);
for (const s of [-1, 1]) {
  box(s * 20.5, 2, 0, 1, 4, 62, 0x556677);
  box(0, 2, s * 30.5, 40, 4, 1, 0x556677);
}

const carBody = world.createRigidBody(
  RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 1, 10).setAngularDamping(4).setLinearDamping(0.8)
);
world.createCollider(RAPIER.ColliderDesc.cuboid(1, 0.4, 1.8).setMass(10).setFriction(0.3), carBody);
const car = mesh(new THREE.BoxGeometry(2, 0.8, 3.6), 0xff7043);

const ballBody = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 2, 0));
world.createCollider(RAPIER.ColliderDesc.ball(1.5).setMass(2).setRestitution(0.8), ballBody);
const ball = mesh(new THREE.SphereGeometry(1.5, 32, 16), 0xffffff);

const keys = new Set();
addEventListener('keydown', (e) => keys.add(e.code));
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

addTouchControls(keys);

const forward = new THREE.Vector3();
function drive() {
  const throttle = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0);
  const steer = (keys.has('KeyA') ? 1 : 0) - (keys.has('KeyD') ? 1 : 0);
  forward.set(0, 0, -1).applyQuaternion(car.quaternion);
  const push = throttle * 200 * STEP;
  carBody.applyImpulse({ x: forward.x * push, y: 0, z: forward.z * push }, true);
  if (steer) carBody.setAngvel({ x: 0, y: steer * 2.5, z: 0 }, true);
}

function sync(m, body) {
  m.position.copy(body.translation());
  m.quaternion.copy(body.rotation());
}

let last = performance.now();
let pending = 0;
renderer.setAnimationLoop((now) => {
  pending += Math.min((now - last) / 1000, 0.1);
  last = now;
  while (pending >= STEP) {
    sync(car, carBody);
    drive();
    world.step();
    pending -= STEP;
  }
  sync(car, carBody);
  sync(ball, ballBody);
  camera.position.set(car.position.x, 9, car.position.z + 14);
  camera.lookAt(car.position);
  renderer.render(scene, camera);
  // Read by the Playwright test
  window.game = { ready: true, carZ: car.position.z };
});
