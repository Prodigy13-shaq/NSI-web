import * as THREE from 'https://esm.sh/three@0.169.0';

/**
 * Cosmic Horizon & Interactive Orbital WebGL Scene
 * Inspired by the Nexa Interactive Hero aesthetic:
 * - Deep obsidian-violet atmosphere
 * - Luminous planetary horizon arc with glowing rim shader
 * - Interactive starfield & clickable pulse ripples
 */
export function initWebGLScene(canvas) {
  if (!canvas) return () => {};

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x121826, 0.038);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.4, 8.5);

  // Glowing Planetary Horizon Sphere (positioned lower-right like the cosmic horizon arc)
  const horizonGroup = new THREE.Group();
  horizonGroup.position.set(2.4, -3.3, -1.5);
  scene.add(horizonGroup);

  const planetGeo = new THREE.SphereGeometry(4.4, 64, 64);
  const planetMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorCore: { value: new THREE.Color(0x121826) },
      uColorRim: { value: new THREE.Color(0x6c63ff) },
      uColorHighlight: { value: new THREE.Color(0x2ec4b6) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorCore;
      uniform vec3 uColorRim;
      uniform vec3 uColorHighlight;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.6);
        float pulse = 0.85 + 0.15 * sin(uTime * 1.4);
        vec3 col = mix(uColorCore, uColorRim, fresnel * 1.15 * pulse);
        col += uColorHighlight * pow(fresnel, 6.0) * 0.9;
        gl_FragColor = vec4(col, 0.95);
      }
    `,
    transparent: true,
  });
  const planet = new THREE.Mesh(planetGeo, planetMat);
  horizonGroup.add(planet);

  // Subtle wireframe lattice over the horizon
  const latticeGeo = new THREE.IcosahedronGeometry(4.44, 3);
  const latticeMat = new THREE.MeshBasicMaterial({
    color: 0xc084fc,
    wireframe: true,
    transparent: true,
    opacity: 0.07,
  });
  const lattice = new THREE.Mesh(latticeGeo, latticeMat);
  horizonGroup.add(lattice);

  // Atmospheric orbital ring
  const arcGeo = new THREE.TorusGeometry(4.95, 0.015, 16, 160);
  const arcMat = new THREE.MeshBasicMaterial({
    color: 0xd8b4fe,
    transparent: true,
    opacity: 0.32,
  });
  const arcRing = new THREE.Mesh(arcGeo, arcMat);
  arcRing.rotation.x = Math.PI / 2.3;
  arcRing.rotation.y = -0.25;
  horizonGroup.add(arcRing);

  // Cosmic starfield particles
  const particleCount = 750;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 28;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 22;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xe9d5ff,
    size: 0.045,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let targetX = 0;
  let targetY = 0;
  let scrollProgress = 0;

  const onPointerMove = (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  };

  const onScroll = () => {
    const maxScroll = Math.max(document.body.scrollHeight - window.innerHeight, 1);
    scrollProgress = Math.min(window.scrollY / maxScroll, 1);
  };

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);

  const applyWebGLTheme = (theme) => {
    const isLight = theme === 'light';
    scene.fog.color.setHex(isLight ? 0xf8fafc : 0x121826);
    planetMat.uniforms.uColorCore.value.setHex(isLight ? 0xeef2ff : 0x121826);
    planetMat.uniforms.uColorRim.value.setHex(0x6c63ff);
    planetMat.uniforms.uColorHighlight.value.setHex(0x2ec4b6);
    latticeMat.color.setHex(0x6c63ff);
    latticeMat.opacity = isLight ? 0.12 : 0.08;
    arcMat.color.setHex(0x2ec4b6);
    arcMat.opacity = isLight ? 0.28 : 0.36;
    particleMat.color.setHex(isLight ? 0x6c63ff : 0xf8fafc);
    particleMat.opacity = isLight ? 0.35 : 0.65;
    particleMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
    particleMat.needsUpdate = true;
  };

  applyWebGLTheme(document.documentElement.getAttribute('data-theme') || 'dark');
  const onThemeChange = (e) => applyWebGLTheme(e.detail?.theme || 'dark');
  window.addEventListener('nsi-theme-change', onThemeChange);

  let rafId = 0;
  const clock = new THREE.Clock();

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    planetMat.uniforms.uTime.value = t;
    lattice.rotation.y = t * 0.035;
    arcRing.rotation.z = t * 0.04;

    horizonGroup.position.x += (2.4 - targetX * 0.5 - horizonGroup.position.x) * 0.04;
    horizonGroup.position.y += (-3.3 + targetY * 0.35 - scrollProgress * 1.8 - horizonGroup.position.y) * 0.04;

    particles.rotation.y = t * 0.012 + targetX * 0.06;
    particles.rotation.x = targetY * 0.04;

    renderer.render(scene, camera);
  };

  animate();

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('nsi-theme-change', onThemeChange);
    renderer.dispose();
  };
}
