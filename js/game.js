/*
 * Container Escape 3D
 * A neon cyberpunk 3D puzzle game built with Three.js
 * Collect all data tokens to escape. Avoid the firewalls!
 */

// ---------- Global state ----------
let scene, camera, renderer, player, playerLight;
let tokens = [];
let obstacles = [];
let score = 0;
let lives = 3;
let gameStarted = false;
let gameWon = false;
let invulnerable = false;
let startTime = 0;
let elapsedTime = 0;
const keys = {};

// ---------- Config ----------
const ARENA_SIZE = 40;
const PLAYER_SPEED = 0.18;
const TOKEN_COUNT = 10;
const STATIC_OBSTACLES = 6;
const MOVING_OBSTACLES = 4;

// ---------- Init (runs once) ----------
function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05051a);
  scene.fog = new THREE.Fog(0x05051a, 15, 55);

  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 5, 8);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('game-container').appendChild(renderer.domElement);

  // Lights
  const ambient = new THREE.AmbientLight(0x303050, 0.6);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0x4040ff, 0.5);
  dirLight.position.set(10, 20, 10);
  dirLight.castShadow = true;
  scene.add(dirLight);

  createFloor();
  createWalls();
  createPlayer();

  window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('resize', onResize);

  document.getElementById('start-btn').addEventListener('click', startGame);

  animate();
}

// ---------- Level setup (tokens + obstacles) ----------
function setupLevel() {
  tokens.forEach(t => scene.remove(t));
  obstacles.forEach(o => scene.remove(o));
  tokens = [];
  obstacles = [];
  createTokens();
  createObstacles();
}

function createFloor() {
  const floorGeo = new THREE.PlaneGeometry(ARENA_SIZE, ARENA_SIZE);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0a0a2a, metalness: 0.6, roughness: 0.4 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(ARENA_SIZE, 40, 0x00ffff, 0x1a1a4a);
  grid.position.y = 0.01;
  scene.add(grid);
}

function createWalls() {
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1a1a4a, emissive: 0x00ffff, emissiveIntensity: 0.3 });
  const h = 2, t = 0.5;
  const walls = [
    { pos: [0, h / 2, -ARENA_SIZE / 2], size: [ARENA_SIZE, h, t] },
    { pos: [0, h / 2, ARENA_SIZE / 2], size: [ARENA_SIZE, h, t] },
    { pos: [-ARENA_SIZE / 2, h / 2, 0], size: [t, h, ARENA_SIZE] },
    { pos: [ARENA_SIZE / 2, h / 2, 0], size: [t, h, ARENA_SIZE] }
  ];
  walls.forEach(w => {
    const geo = new THREE.BoxGeometry(w.size[0], w.size[1], w.size[2]);
    const wall = new THREE.Mesh(geo, wallMat);
    wall.position.set(w.pos[0], w.pos[1], w.pos[2]);
    wall.castShadow = true;
    scene.add(wall);
  });
}

function createPlayer() {
  player = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 0.5 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.8), bodyMat);
  body.position.y = 0.6;
  body.castShadow = true;
  player.add(body);

  const headMat = new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 0.8 });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), headMat);
  head.position.y = 1.5;
  head.castShadow = true;
  player.add(head);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eye1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), eyeMat);
  eye1.position.set(-0.15, 1.5, 0.31);
  player.add(eye1);
  const eye2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), eyeMat);
  eye2.position.set(0.15, 1.5, 0.31);
  player.add(eye2);

  playerLight = new THREE.PointLight(0x00ffff, 1, 12);
  playerLight.position.y = 2.5;
  player.add(playerLight);

  player.position.set(0, 0, 0);
  scene.add(player);
}

function createTokens() {
  const tokenGeo = new THREE.OctahedronGeometry(0.4);
  for (let i = 0; i < TOKEN_COUNT; i++) {
    const tokenMat = new THREE.MeshStandardMaterial({ color: 0x00ff88, emissive: 0x00ff88, emissiveIntensity: 0.9 });
    const token = new THREE.Mesh(tokenGeo, tokenMat);
    let x = 0, z = 0, valid = false, attempts = 0;
    while (!valid && attempts < 60) {
      x = (Math.random() - 0.5) * (ARENA_SIZE - 6);
      z = (Math.random() - 0.5) * (ARENA_SIZE - 6);
      valid = true;
      if (Math.abs(x) < 3 && Math.abs(z) < 3) valid = false;
      for (const obs of obstacles) {
        const p = obs.geometry.parameters;
        if (Math.abs(x - obs.position.x) < (p.width / 2 + 1.5) && Math.abs(z - obs.position.z) < (p.depth / 2 + 1.5)) {
          valid = false;
          break;
        }
      }
      attempts++;
    }
    token.position.set(x, 1, z);
    scene.add(token);
    tokens.push(token);
  }
}

function createObstacles() {
  // Static obstacles (block movement)
  const staticMat = new THREE.MeshStandardMaterial({ color: 0x2244ff, emissive: 0x2244ff, emissiveIntensity: 0.4 });
  for (let i = 0; i < STATIC_OBSTACLES; i++) {
    const size = 1.5 + Math.random();
    const geo = new THREE.BoxGeometry(size, 2, size);
    const obs = new THREE.Mesh(geo, staticMat);
    let x, z, attempts = 0;
    do {
      x = (Math.random() - 0.5) * (ARENA_SIZE - 8);
      z = (Math.random() - 0.5) * (ARENA_SIZE - 8);
      attempts++;
    } while ((Math.abs(x) < 4 && Math.abs(z) < 4) && attempts < 40);
    obs.position.set(x, 1, z);
    obs.castShadow = true;
    obs.userData.type = 'static';
    scene.add(obs);
    obstacles.push(obs);
  }

  // Moving obstacles (firewalls - cost a life)
  const moveMat = new THREE.MeshStandardMaterial({ color: 0xff2244, emissive: 0xff2244, emissiveIntensity: 0.6 });
  for (let i = 0; i < MOVING_OBSTACLES; i++) {
    const axis = Math.random() > 0.5 ? 'x' : 'z';
    const geo = new THREE.BoxGeometry(axis === 'x' ? 3 : 0.5, 2, axis === 'x' ? 0.5 : 3);
    const obs = new THREE.Mesh(geo, moveMat);
    let fixedPos, attempts = 0;
    do {
      fixedPos = (Math.random() - 0.5) * (ARENA_SIZE - 10);
      attempts++;
    } while (Math.abs(fixedPos) < 5 && attempts < 40);
    if (axis === 'x') obs.position.set(0, 1, fixedPos);
    else obs.position.set(fixedPos, 1, 0);
    obs.userData.type = 'moving';
    obs.userData.axis = axis;
    obs.userData.range = ARENA_SIZE / 2 - 4;
    obs.userData.speed = 0.02 + Math.random() * 0.03;
    obs.userData.offset = Math.random() * Math.PI * 2;
    obs.castShadow = true;
    scene.add(obs);
    obstacles.push(obs);
  }
}

// ---------- Collision helpers ----------
function collidesStatic() {
  const playerHalf = 0.5;
  for (const obs of obstacles) {
    if (obs.userData.type !== 'static') continue;
    const p = obs.geometry.parameters;
    const overlapX = Math.abs(player.position.x - obs.position.x) < (p.width / 2 + playerHalf);
    const overlapZ = Math.abs(player.position.z - obs.position.z) < (p.depth / 2 + playerHalf);
    if (overlapX && overlapZ) return true;
  }
  return false;
}

function collidesMoving() {
  const playerHalf = 0.5;
  for (const obs of obstacles) {
    if (obs.userData.type !== 'moving') continue;
    const p = obs.geometry.parameters;
    const overlapX = Math.abs(player.position.x - obs.position.x) < (p.width / 2 + playerHalf);
    const overlapZ = Math.abs(player.position.z - obs.position.z) < (p.depth / 2 + playerHalf);
    if (overlapX && overlapZ) return true;
  }
  return false;
}

// ---------- Update logic ----------
function updatePlayer() {
  let dx = 0, dz = 0;
  if (keys['w'] || keys['arrowup']) dz -= 1;
  if (keys['s'] || keys['arrowdown']) dz += 1;
  if (keys['a'] || keys['arrowleft']) dx -= 1;
  if (keys['d'] || keys['arrowright']) dx += 1;

  const len = Math.sqrt(dx * dx + dz * dz);
  if (len > 0) {
    dx = (dx / len) * PLAYER_SPEED;
    dz = (dz / len) * PLAYER_SPEED;
  }

  const limit = ARENA_SIZE / 2 - 1;

  // X movement (blocked by static obstacles)
  let newX = Math.max(-limit, Math.min(limit, player.position.x + dx));
  player.position.x = newX;
  if (collidesStatic()) player.position.x -= dx;

  // Z movement (blocked by static obstacles)
  let newZ = Math.max(-limit, Math.min(limit, player.position.z + dz));
  player.position.z = newZ;
  if (collidesStatic()) player.position.z -= dz;

  // Moving obstacle collision -> lose a life
  if (!invulnerable && collidesMoving()) loseLife();

  // Token collection
  for (let i = tokens.length - 1; i >= 0; i--) {
    const token = tokens[i];
    const dist = Math.sqrt(
      Math.pow(player.position.x - token.position.x, 2) +
      Math.pow(player.position.z - token.position.z, 2)
    );
    if (dist < 1.2) {
      scene.remove(token);
      tokens.splice(i, 1);
      score++;
      updateHUD();
      if (tokens.length === 0) winGame();
    }
  }
}

function updateObstacles(time) {
  for (const obs of obstacles) {
    if (obs.userData.type === 'moving') {
      const pos = Math.sin(time * obs.userData.speed + obs.userData.offset) * obs.userData.range;
      if (obs.userData.axis === 'x') obs.position.x = pos;
      else obs.position.z = pos;
    }
  }
}

function updateTokens(time) {
  tokens.forEach((t, i) => {
    t.rotation.y = time * 2 + i;
    t.position.y = 1 + Math.sin(time * 3 + i) * 0.2;
  });
}

function updateCamera() {
  const tx = player.position.x;
  const tz = player.position.z + 8;
  const ty = player.position.y + 5;
  camera.position.x += (tx - camera.position.x) * 0.1;
  camera.position.z += (tz - camera.position.z) * 0.1;
  camera.position.y += (ty - camera.position.y) * 0.1;
  camera.lookAt(player.position.x, player.position.y + 1, player.position.z);
}

// ---------- Game flow ----------
function loseLife() {
  lives--;
  updateHUD();
  if (lives <= 0) {
    gameOver();
  } else {
    player.position.set(0, 0, 0);
    invulnerable = true;
    setTimeout(() => { invulnerable = false; }, 2000);
    document.body.style.background = '#ff2244';
    setTimeout(() => { document.body.style.background = '#0a0a1a'; }, 100);
  }
}

function winGame() {
  gameWon = true;
  document.getElementById('final-time').textContent = elapsedTime.toFixed(1) + 's';
  showScreen('win-screen');
}

function gameOver() {
  gameWon = true;
  showScreen('lose-screen');
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

function startGame() {
  score = 0;
  lives = 3;
  gameStarted = true;
  gameWon = false;
  invulnerable = false;
  startTime = Date.now();
  elapsedTime = 0;
  player.position.set(0, 0, 0);
  setupLevel();
  updateHUD();
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
}

function restartGame() {
  startGame();
}

function updateHUD() {
  document.getElementById('score').textContent = 'TOKENS: ' + score + '/' + TOKEN_COUNT;
  document.getElementById('lives').textContent = 'LIVES: ' + '\u2665'.repeat(lives) + '\u2661'.repeat(Math.max(0, 3 - lives));
  document.getElementById('timer').textContent = 'TIME: ' + elapsedTime.toFixed(1) + 's';
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ---------- Main loop ----------
function animate() {
  requestAnimationFrame(animate);
  const time = Date.now() * 0.001;

  if (gameStarted && !gameWon) {
    elapsedTime = (Date.now() - startTime) / 1000;
    updateHUD();
    updatePlayer();
  }

  updateObstacles(time);
  updateTokens(time);
  updateCamera();

  if (playerLight) playerLight.intensity = 1 + Math.sin(time * 5) * 0.3;

  renderer.render(scene, camera);
}

// ---------- Boot ----------
window.addEventListener('load', init);
