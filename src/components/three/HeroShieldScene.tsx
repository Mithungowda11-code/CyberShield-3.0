import { Shield } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { HERO_IMAGE_PATH } from '../../data/seedData';
import { CyberImage } from '../CyberImage';
import {
  attachStudioEnvironment,
  createGlowParticleTexture,
  createStudioRenderer,
  prefersReducedMotion,
  probeWebGL,
  scheduleSoftwareFrame
} from './webglUtils';

function createShieldShape(scale: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 1.45 * scale);
  s.bezierCurveTo(0.45 * scale, 1.42 * scale, 0.92 * scale, 1.24 * scale, 1.16 * scale, 1.05 * scale);
  s.bezierCurveTo(1.22 * scale, 0.28 * scale, 0.94 * scale, -0.68 * scale, 0, -1.48 * scale);
  s.bezierCurveTo(-0.94 * scale, -0.68 * scale, -1.22 * scale, 0.28 * scale, -1.16 * scale, 1.05 * scale);
  s.bezierCurveTo(-0.92 * scale, 1.24 * scale, -0.45 * scale, 1.42 * scale, 0, 1.45 * scale);
  return s;
}

const _dummy = new THREE.Object3D();

export function HeroShieldScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const probe = probeWebGL();
    const reduced = prefersReducedMotion();
    if (!probe.supported || reduced) {
      setFallbackMode(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    const renderer = createStudioRenderer(width, height, probe.isSoftwareGl);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060911, 0.045);

    const envTexture = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !probe.isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI * 0.32;
    controls.maxPolarAngle = Math.PI * 0.68;
    controls.minAzimuthAngle = -Math.PI * 0.45;
    controls.maxAzimuthAngle = Math.PI * 0.45;

    // Three-Point Studio + Cyber Rim Lighting
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x090d1a, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.1);
    keyLight.position.set(3.5, 4.5, 5);
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x22d3ee, 4.5, 16, 1.5);
    cyanRim.position.set(-3.2, 1.4, -2.5);
    scene.add(cyanRim);

    const violetRim = new THREE.PointLight(0x8b5cf6, 3.8, 16, 1.5);
    violetRim.position.set(3.4, -1.6, -2.2);
    scene.add(violetRim);

    // Composite 7-Part Procedural Shield Assembly
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const disposables: { dispose: () => void }[] = [envTexture];

    // Part 1: Outer Brushed Metallic Cobalt Armor Hull
    const outerShape = createShieldShape(1.0);
    const outerGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 4,
      curveSegments: 24
    });
    outerGeo.center();
    const outerMat = new THREE.MeshPhysicalMaterial({
      color: 0x163878,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      anisotropy: 0.75,
      envMapIntensity: 1.35
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    heroGroup.add(outerMesh);
    disposables.push(outerGeo, outerMat);

    // Part 2: Inner Recessed Obsidian Titanium Core Plate (roughness delta >= 0.25)
    const innerShape = createShieldShape(0.76);
    const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 3,
      curveSegments: 20
    });
    innerGeo.center();
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x091124,
      metalness: 0.85,
      roughness: 0.52,
      envMapIntensity: 0.9
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    innerMesh.position.z = 0.03;
    heroGroup.add(innerMesh);
    disposables.push(innerGeo, innerMat);

    // Part 3: Glowing Cyan Perimeter Edge Frame
    const rimPoints = outerShape.getPoints(48).map((p) => new THREE.Vector3(p.x, p.y, 0.14));
    const rimCurve = new THREE.CatmullRomCurve3(rimPoints, true);
    const rimGeo = new THREE.TubeGeometry(rimCurve, 72, 0.022, 8, true);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.9,
      roughness: 0.2,
      metalness: 0.4
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.position.y = -0.02;
    heroGroup.add(rimMesh);
    disposables.push(rimGeo, rimMat);

    // Part 4: Central Holographic Security Core Emblem (Octahedron + Halo)
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0.06, 0.28);
    heroGroup.add(coreGroup);

    const coreGeo = new THREE.OctahedronGeometry(0.32, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.85,
      metalness: 0.3,
      roughness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.92
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    const coreWireGeo = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.42, 0));
    const coreWireMat = new THREE.LineBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.7
    });
    const coreWire = new THREE.LineSegments(coreWireGeo, coreWireMat);
    coreGroup.add(coreWire);
    disposables.push(coreWireGeo, coreWireMat);

    // Part 5: Counter-Rotating Holographic Orbital Rings
    const ring1Geo = new THREE.TorusGeometry(1.78, 0.016, 12, 96);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.4,
      roughness: 0.25,
      metalness: 0.6,
      transparent: true,
      opacity: 0.78
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI * 0.38, Math.PI * 0.12, 0);
    scene.add(ring1);
    disposables.push(ring1Geo, ring1Mat);

    const ring2Geo = new THREE.TorusGeometry(2.12, 0.012, 10, 96);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.25,
      roughness: 0.3,
      metalness: 0.5,
      transparent: true,
      opacity: 0.58
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-Math.PI * 0.32, Math.PI * 0.22, 0);
    scene.add(ring2);
    disposables.push(ring2Geo, ring2Mat);

    // Part 6: Floating Holographic Security Nodes + Animated Network Connections
    const nodeCount = 12;
    const nodeGeo = new THREE.OctahedronGeometry(0.065, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.5
    });
    const nodeInstances = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    nodeInstances.frustumCulled = false;
    scene.add(nodeInstances);
    disposables.push(nodeGeo, nodeMat);

    const nodeSeeds = Array.from({ length: nodeCount }, (_, i) => ({
      radius: 1.85 + (i % 3) * 0.28,
      speed: 0.25 + (i % 4) * 0.08,
      phase: (i / nodeCount) * Math.PI * 2,
      tilt: ((i % 5) - 2) * 0.34
    }));

    // Pairwise network connection segments among adjacent orbiting nodes
    const lineVertexCount = nodeCount * 2;
    const linePositions = new Float32Array(lineVertexCount * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.32
    });
    const networkLines = new THREE.LineSegments(lineGeo, lineMat);
    networkLines.frustumCulled = false;
    scene.add(networkLines);
    disposables.push(lineGeo, lineMat);

    // Part 7: Digital Particle Field
    const particleCount = 140;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 2.0 + Math.random() * 2.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.78;
      particlePositions[i * 3 + 2] = r * Math.cos(phi) - 0.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleTex = createGlowParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.12,
      map: particleTex,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    disposables.push(particleGeo, particleMat, particleTex);

    // Part 8: Volumetric Blue Energy Glow Aura behind Shield
    const auraCanvas = document.createElement('canvas');
    auraCanvas.width = 256;
    auraCanvas.height = 256;
    const auraCtx = auraCanvas.getContext('2d');
    if (auraCtx) {
      const grad = auraCtx.createRadialGradient(128, 128, 8, 128, 128, 128);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.58)');
      grad.addColorStop(0.35, 'rgba(37, 99, 235, 0.34)');
      grad.addColorStop(0.68, 'rgba(139, 92, 246, 0.12)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      auraCtx.fillStyle = grad;
      auraCtx.fillRect(0, 0, 256, 256);
    }
    const auraTex = new THREE.CanvasTexture(auraCanvas);
    auraTex.colorSpace = THREE.SRGBColorSpace;
    const auraMat = new THREE.SpriteMaterial({
      map: auraTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const auraSprite = new THREE.Sprite(auraMat);
    auraSprite.position.set(0, 0, -0.55);
    auraSprite.scale.set(4.5, 4.5, 1);
    scene.add(auraSprite);
    disposables.push(auraTex, auraMat);

    // Part 9: Floating Holographic Security Symbol Badges (Lock, Key, Shield-Check, Hex-Node)
    const createSymbolTexture = (kind: 'lock' | 'check' | 'key' | 'hex', strokeHex: string) => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const g = c.getContext('2d');
      if (g) {
        g.clearRect(0, 0, 128, 128);
        // Subtle hexagonal glass backing
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k - Math.PI / 6;
          const px = 64 + Math.cos(ang) * 48;
          const py = 64 + Math.sin(ang) * 48;
          if (k === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.fillStyle = 'rgba(7, 13, 28, 0.72)';
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = strokeHex;
        g.shadowColor = strokeHex;
        g.shadowBlur = 14;
        g.stroke();

        g.shadowBlur = 8;
        g.lineWidth = 4;
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.strokeStyle = '#e0f2fe';

        if (kind === 'lock') {
          g.strokeRect(46, 60, 36, 28);
          g.beginPath();
          g.arc(64, 58, 12, Math.PI, 0);
          g.stroke();
          g.beginPath();
          g.arc(64, 74, 3, 0, Math.PI * 2);
          g.fillStyle = '#22d3ee';
          g.fill();
        } else if (kind === 'check') {
          g.beginPath();
          g.moveTo(46, 66);
          g.lineTo(58, 78);
          g.lineTo(84, 50);
          g.stroke();
        } else if (kind === 'key') {
          g.beginPath();
          g.arc(50, 64, 10, 0, Math.PI * 2);
          g.moveTo(60, 64);
          g.lineTo(84, 64);
          g.moveTo(76, 64);
          g.lineTo(76, 73);
          g.moveTo(84, 64);
          g.lineTo(84, 71);
          g.stroke();
        } else {
          g.beginPath();
          g.arc(64, 64, 15, 0, Math.PI * 2);
          g.moveTo(64, 42);
          g.lineTo(64, 49);
          g.moveTo(64, 79);
          g.lineTo(64, 86);
          g.moveTo(42, 64);
          g.lineTo(49, 64);
          g.moveTo(79, 64);
          g.lineTo(86, 64);
          g.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const symbolSpecs: {
      kind: 'lock' | 'check' | 'key' | 'hex';
      color: string;
      basePos: [number, number, number];
      phase: number;
    }[] = [
      { kind: 'lock', color: '#22d3ee', basePos: [-1.82, 0.96, 0.45], phase: 0 },
      { kind: 'check', color: '#38bdf8', basePos: [1.84, 0.84, 0.35], phase: 1.5 },
      { kind: 'key', color: '#3b82f6', basePos: [-1.72, -0.92, 0.55], phase: 3.1 },
      { kind: 'hex', color: '#a78bfa', basePos: [1.76, -0.88, 0.48], phase: 4.6 }
    ];

    const symbolSprites = symbolSpecs.map((spec) => {
      const tex = createSymbolTexture(spec.kind, spec.color);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(...spec.basePos);
      sprite.scale.set(0.46, 0.46, 1);
      scene.add(sprite);
      disposables.push(tex, mat);
      return { sprite, spec };
    });

    if (!probe.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer hover parallax
    let targetHoverX = 0;
    let targetHoverY = 0;
    let currentHoverX = 0;
    let currentHoverY = 0;
    let isDragging = false;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetHoverX = THREE.MathUtils.clamp(ny * 0.16, -0.2, 0.2);
      targetHoverY = THREE.MathUtils.clamp(nx * 0.22, -0.25, 0.25);
    };

    const onPointerLeave = () => {
      targetHoverX = 0;
      targetHoverY = 0;
    };

    const onControlStart = () => {
      isDragging = true;
    };
    const onControlEnd = () => {
      isDragging = false;
    };

    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 320);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let timerId = 0;
    let disposed = false;

    const nodeCoords: [number, number, number][] = Array.from({ length: nodeCount }, () => [0, 0, 0]);

    const animate = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      currentHoverX = THREE.MathUtils.damp(currentHoverX, targetHoverX, 5, delta);
      currentHoverY = THREE.MathUtils.damp(currentHoverY, targetHoverY, 5, delta);

      if (!isDragging) {
        heroGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.28 + currentHoverY;
        heroGroup.rotation.x = Math.cos(elapsed * 0.42) * 0.08 + currentHoverX;
      }
      heroGroup.position.y = Math.sin(elapsed * 1.1) * 0.07;

      coreGroup.rotation.y = elapsed * 0.9;
      coreGroup.rotation.z = Math.sin(elapsed * 0.7) * 0.25;

      ring1.rotation.z = elapsed * 0.35;
      ring2.rotation.z = -elapsed * 0.24;
      particles.rotation.y = elapsed * 0.06;

      // Subtle blue energy aura breathing
      const auraScale = 4.35 + Math.sin(elapsed * 1.4) * 0.22;
      auraSprite.scale.set(auraScale, auraScale, 1);

      // Gentle floating motion on holographic security symbol badges
      for (let i = 0; i < symbolSprites.length; i++) {
        const { sprite, spec } = symbolSprites[i];
        sprite.position.x = spec.basePos[0] + Math.cos(elapsed * 0.65 + spec.phase) * 0.09 + currentHoverY * 0.35;
        sprite.position.y = spec.basePos[1] + Math.sin(elapsed * 0.95 + spec.phase) * 0.12 - currentHoverX * 0.3;
        sprite.position.z = spec.basePos[2] + Math.sin(elapsed * 0.7 + spec.phase) * 0.08;
      }

      // Update floating nodes and dynamic network connections
      for (let i = 0; i < nodeCount; i++) {
        const seed = nodeSeeds[i];
        const angle = elapsed * seed.speed + seed.phase;
        const x = Math.cos(angle) * seed.radius;
        const z = Math.sin(angle) * seed.radius * 0.75;
        const y = Math.sin(angle * 1.3 + seed.phase) * 0.95 + seed.tilt * 0.35;

        nodeCoords[i][0] = x;
        nodeCoords[i][1] = y;
        nodeCoords[i][2] = z;

        _dummy.position.set(x, y, z);
        _dummy.rotation.set(elapsed + i, elapsed * 0.7, 0);
        const s = 0.85 + Math.sin(elapsed * 2 + i) * 0.2;
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        nodeInstances.setMatrixAt(i, _dummy.matrix);
      }
      nodeInstances.instanceMatrix.needsUpdate = true;

      const posAttr = lineGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < nodeCount; i++) {
        const next = (i + 1) % nodeCount;
        const a = nodeCoords[i];
        const b = nodeCoords[next];
        posAttr.setXYZ(i * 2, a[0], a[1], a[2]);
        posAttr.setXYZ(i * 2 + 1, b[0], b[1], b[2]);
      }
      posAttr.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      if (probe.isSoftwareGl) {
        scheduleSoftwareFrame(renderer, animate, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  if (fallbackMode || contextLost) {
    return (
      <div className="relative w-full h-full min-h-[340px] lg:min-h-[460px] rounded-xl overflow-hidden border border-cyan-500/25 bg-[#070C1A]">
        <CyberImage
          src={HERO_IMAGE_PATH}
          alt="CyberShield metallic cybersecurity perimeter shield"
          fallbackTitle="CyberShield 3D Defense Perimeter"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060911]/80 via-transparent to-transparent pointer-events-none" />
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-300 bg-[#070B16]/85 border border-slate-800 rounded-lg px-3.5 py-2">
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>Static High-Resolution Preview (WebGL Fallback)</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[340px] lg:min-h-[460px] rounded-xl overflow-hidden border border-cyan-500/20 bg-radial from-[#0D1A36] via-[#080D1C] to-[#050811]">
      <div
        ref={mountRef}
        className="w-full h-full min-h-[340px] lg:min-h-[460px] cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D metallic cybersecurity shield"
      />
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-lg bg-[#060911]/85 border border-slate-800/90 text-[11px] text-slate-300 whitespace-nowrap">
        Drag to rotate shield · Hover for parallax inspection
      </div>
    </div>
  );
}
