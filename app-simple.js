// Simple version without OrbitControls
console.log('Starting simple app...');

window.addEventListener('load', function() {
  console.log('Page loaded');
  
  if (typeof THREE === 'undefined') {
    console.error('THREE.js not loaded!');
    document.getElementById('loading').textContent = 'Error: THREE.js failed to load';
    return;
  }
  
  console.log('THREE.js loaded, version:', THREE.REVISION);
  
  // Hide loading after short delay
  setTimeout(function() {
    const loading = document.getElementById('loading');
    if (loading) loading.style.display = 'none';
    console.log('Loading hidden');
  }, 500);
  
  // ================================
  // SCENE SETUP
  // ================================
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87CEEB);
  scene.fog = new THREE.Fog(0x87CEEB, 100, 500);
  
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    2000
  );
  camera.position.set(0, 120, 280);
  
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  document.body.appendChild(renderer.domElement);
  
  console.log('Scene, camera, renderer created');
  
  // ================================
  // LIGHTING
  // ================================
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
  directionalLight.position.set(200, 300, 100);
  directionalLight.castShadow = true;
  scene.add(directionalLight);
  
  const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x4a4a4a, 0.4);
  scene.add(hemisphereLight);
  
  console.log('Lights added');
  
  // ================================
  // TERRAIN
  // ================================
  const size = 300;
  const divisions = 150;
  const geometry = new THREE.PlaneGeometry(size, size, divisions, divisions);
  
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    
    let height = 0;
    height += Math.sin(x * 0.05) * Math.cos(y * 0.05) * 15;
    height += Math.sin(x * 0.1) * Math.cos(y * 0.1) * 8;
    height += Math.sin(x * 0.2) * Math.cos(y * 0.2) * 3;
    height += (Math.random() - 0.5) * 2;
    
    vertices.setZ(i, height);
  }
  geometry.computeVertexNormals();
  
  const terrainMaterial = new THREE.MeshStandardMaterial({
    color: 0x8B7355,
    roughness: 0.9,
    metalness: 0.1
  });
  
  const terrain = new THREE.Mesh(geometry, terrainMaterial);
  terrain.rotation.x = -Math.PI / 2;
  terrain.receiveShadow = true;
  scene.add(terrain);
  
  console.log('Terrain created');
  
  // ================================
  // ROADS
  // ================================
  const roadMaterial = new THREE.LineBasicMaterial({ color: 0x555555 });
  
  const roadSegments = [
    [
      new THREE.Vector3(-120, 2, -80),
      new THREE.Vector3(-60, 2, -20),
      new THREE.Vector3(0, 2, 0),
      new THREE.Vector3(60, 2, 40),
      new THREE.Vector3(120, 2, 20)
    ],
    [
      new THREE.Vector3(-80, 2, 100),
      new THREE.Vector3(-40, 2, 50),
      new THREE.Vector3(0, 2, 20),
      new THREE.Vector3(40, 2, -30)
    ]
  ];
  
  roadSegments.forEach(function(points) {
    const roadGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const roadLine = new THREE.Line(roadGeometry, roadMaterial);
    scene.add(roadLine);
  });
  
  console.log('Roads added');
  
  // ================================
  // DRAINAGE/RIVERS
  // ================================
  const waterLineMaterial = new THREE.LineBasicMaterial({ color: 0x0066ff });
  
  const drainageSegments = [
    [
      new THREE.Vector3(-130, 1, 120),
      new THREE.Vector3(-80, 1, 60),
      new THREE.Vector3(-30, 1, 30),
      new THREE.Vector3(20, 1, 10),
      new THREE.Vector3(80, 1, -20),
      new THREE.Vector3(130, 1, -50)
    ],
    [
      new THREE.Vector3(-100, 1, -80),
      new THREE.Vector3(-50, 1, -40),
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(50, 1, 20)
    ]
  ];
  
  drainageSegments.forEach(function(points) {
    const waterGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const waterLine = new THREE.Line(waterGeometry, waterLineMaterial);
    scene.add(waterLine);
  });
  
  console.log('Drainage added');
  
  // ================================
  // BUILDINGS
  // ================================
  const buildingMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xff6b6b,
    roughness: 0.7
  });
  
  const buildingPositions = [
    { x: -60, z: -30, h: 8, w: 6, d: 6 },
    { x: -40, z: -40, h: 12, w: 8, d: 8 },
    { x: -20, z: -50, h: 6, w: 5, d: 5 },
    { x: 30, z: -20, h: 10, w: 7, d: 7 },
    { x: 50, z: -30, h: 8, w: 6, d: 6 },
    { x: 70, z: -40, h: 14, w: 9, d: 9 },
    { x: -50, z: 40, h: 7, w: 6, d: 6 },
    { x: -30, z: 50, h: 9, w: 7, d: 7 },
    { x: 0, z: 60, h: 11, w: 8, d: 8 },
    { x: 40, z: 70, h: 6, w: 5, d: 5 }
  ];
  
  buildingPositions.forEach(function(pos) {
    const buildingGeometry = new THREE.BoxGeometry(pos.w, pos.h, pos.d);
    const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
    building.position.set(pos.x, pos.h / 2 + 2, pos.z);
    building.castShadow = true;
    scene.add(building);
  });
  
  console.log('Buildings added');
  
  // ================================
  // FLOOD WATER
  // ================================
  const waterPlaneGeometry = new THREE.PlaneGeometry(size * 1.2, size * 1.2, 50, 50);
  const waterMaterialMesh = new THREE.MeshStandardMaterial({
    color: 0x0066ff,
    opacity: 0.6,
    transparent: true,
    roughness: 0.1,
    metalness: 0.8
  });
  
  const waterMesh = new THREE.Mesh(waterPlaneGeometry, waterMaterialMesh);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = -20;
  scene.add(waterMesh);
  
  const waterVertices = waterPlaneGeometry.attributes.position;
  
  console.log('Water added');
  
  // ================================
  // ANIMATION VARIABLES
  // ================================
  let angle = 0;
  let waterLevel = -20;
  let isFloodPaused = false;
  let time = 0;
  
  // ================================
  // ANIMATION LOOP
  // ================================
  function animate() {
    requestAnimationFrame(animate);
    time += 0.01;
    
    // Auto camera rotation
    angle += 0.002;
    camera.position.x = Math.sin(angle) * 280;
    camera.position.z = Math.cos(angle) * 280;
    camera.position.y = 120 + Math.sin(angle * 2) * 20;
    camera.lookAt(0, 0, 0);
    
    // Flood rising
    if (!isFloodPaused && waterLevel < 20) {
      waterLevel += 0.015;
      waterMesh.position.y = waterLevel;
      
      const waterLevelText = document.getElementById('waterLevel');
      if (waterLevelText) {
        waterLevelText.textContent = '💧 Water Level: ' + Math.max(0, waterLevel + 20).toFixed(1) + 'm';
      }
    }
    
    // Water waves
    for (let i = 0; i < waterVertices.count; i++) {
      const x = waterVertices.getX(i);
      const y = waterVertices.getY(i);
      const wave = Math.sin(x * 0.05 + time) * Math.cos(y * 0.05 + time) * 0.5;
      waterVertices.setZ(i, wave);
    }
    waterVertices.needsUpdate = true;
    
    renderer.render(scene, camera);
  }
  
  animate();
  console.log('Animation started!');
  
  // ================================
  // CONTROLS
  // ================================
  const resetBtn = document.getElementById('resetBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', function() {
      waterLevel = -20;
      waterMesh.position.y = waterLevel;
      isFloodPaused = false;
      angle = 0;
      camera.position.set(0, 120, 280);
      
      const pauseBtn = document.getElementById('pauseBtn');
      if (pauseBtn) pauseBtn.textContent = 'Pause Flood';
    });
  }
  
  const pauseBtn = document.getElementById('pauseBtn');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', function(e) {
      isFloodPaused = !isFloodPaused;
      e.target.textContent = isFloodPaused ? 'Resume Flood' : 'Pause Flood';
    });
  }
  
  // ================================
  // WINDOW RESIZE
  // ================================
  window.addEventListener('resize', function() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  
  console.log('All event listeners attached');
});
