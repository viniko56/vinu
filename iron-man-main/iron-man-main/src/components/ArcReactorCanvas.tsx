import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ORBIT_SKILLS, OrbitSkillNode } from '../data/portfolioData';
import {
  createPlasmaTrailPool,
  PlasmaTrailPool,
  spawnPlasmaTrailBurst,
  stepPlasmaTrails,
} from '../utils/plasmaTrails';
import { getSuitTheme, SuitMode } from '../utils/suitTheme';

interface ArcReactorCanvasProps {
  suitMode: SuitMode;
  surgeNonce: number;
  surgeIntensity: number;
  surgeBias?: { x: number; y: number };
  reducedMotion: boolean;
  onSelectOrbitSkill?: (skill: OrbitSkillNode) => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const unmasked = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '') : '';
    const basic = String(gl.getParameter(gl.RENDERER) ?? '');
    const combined = `${unmasked} ${basic}`;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render|WebKit WebGL/i.test(combined);
  } catch {
    return true;
  }
}

function createRadialGlowTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.24, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.2)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHudDialTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2;
      const isMajor = i % 6 === 0;
      const rIn = isMajor ? 204 : 218;
      const rOut = 236;
      ctx.globalAlpha = isMajor ? 0.95 : 0.45;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * rIn, cy + Math.sin(angle) * rIn);
      ctx.lineTo(cx + Math.cos(angle) * rOut, cy + Math.sin(angle) * rOut);
      ctx.stroke();
    }

    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 194, 0, Math.PI * 1.45);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 242, Math.PI * 0.2, Math.PI * 1.15);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createSkillBadgeTexture(
  shortCode: string,
  name: string,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);

    // Chamfered Stark-Spider nanotech badge
    ctx.fillStyle = 'rgba(8, 11, 22, 0.92)';
    ctx.beginPath();
    ctx.moveTo(22, 12);
    ctx.lineTo(242, 12);
    ctx.lineTo(242, 98);
    ctx.lineTo(226, 114);
    ctx.lineTo(14, 114);
    ctx.lineTo(14, 28);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 215, 0, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 32px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shortCode, 128, 48);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.92)';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText(name.toUpperCase(), 128, 88);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

// Reusable scratch objects (zero GC allocations inside render loop)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _targetPrimary = new THREE.Color();
const _targetSecondary = new THREE.Color();
const _targetAccent = new THREE.Color();
const _targetCoreReactor = new THREE.Color();
const _targetWaldo = new THREE.Color();
const _curPrimary = new THREE.Color(0xe62429);
const _curSecondary = new THREE.Color(0xffd700);
const _curAccent = new THREE.Color(0x00f0ff);
const _curCoreReactor = new THREE.Color(0x00f0ff);
const _curWaldo = new THREE.Color(0xffd700);
const _plasmaColor = new THREE.Color();
const _whiteHot = new THREE.Color(0xffffff);
const _zAxis = new THREE.Vector3(0, 0, 1);

export function ArcReactorCanvas({
  suitMode,
  surgeNonce,
  surgeIntensity,
  surgeBias,
  reducedMotion,
  onSelectOrbitSkill,
}: ArcReactorCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const suitModeRef = useRef<SuitMode>(suitMode);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const plasmaPoolRef = useRef<PlasmaTrailPool>(createPlasmaTrailPool(140));
  const surgeStateRef = useRef<{
    boost: number;
    lastNonce: number;
    shockwaveAge: number;
  }>({
    boost: 0,
    lastNonce: surgeNonce,
    shockwaveAge: -1,
  });
  const onSelectSkillRef = useRef(onSelectOrbitSkill);
  const renderNowRef = useRef<(() => void) | null>(null);

  suitModeRef.current = suitMode;
  reducedMotionRef.current = reducedMotion;
  onSelectSkillRef.current = onSelectOrbitSkill;

  if (surgeNonce !== surgeStateRef.current.lastNonce) {
    surgeStateRef.current.lastNonce = surgeNonce;
    surgeStateRef.current.boost = Math.max(surgeStateRef.current.boost, surgeIntensity);
    surgeStateRef.current.shockwaveAge = 0;
    if (!reducedMotion) {
      spawnPlasmaTrailBurst(plasmaPoolRef.current, {
        count: 34,
        intensity: surgeIntensity,
        biasX: surgeBias?.x ?? 0,
        biasY: surgeBias?.y ?? 0,
      });
    }
  }

  useEffect(() => {
    renderNowRef.current?.();
  }, [suitMode, surgeNonce, reducedMotion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07080f, 0.03);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 11.4);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-point Stark-Parker studio lighting
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0b0a14, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.45);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const coreLight = new THREE.PointLight(0x00f0ff, 6.8, 22, 1.5);
    coreLight.position.set(0, 0, 0.6);
    scene.add(coreLight);

    const rimLight = new THREE.PointLight(0xe62429, 3.6, 18, 1.5);
    rimLight.position.set(-4, -3, -3);
    scene.add(rimLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const glowTexture = createRadialGlowTexture(128);
    const dialTexture = createHudDialTexture(maxAnisotropy);

    const disposables: Array<{ dispose: () => void }> = [
      envTarget,
      glowTexture,
      dialTexture,
    ];

    const masterCore = new THREE.Group();
    scene.add(masterCore);

    // =========================================================================
    // LAYER 1: IRON MAN ARC REACTOR CORE (Plasma + Triangular Bezel + Coils)
    // =========================================================================
    const reactorGroup = new THREE.Group();
    masterCore.add(reactorGroup);

    const plasmaGeo = new THREE.IcosahedronGeometry(0.7, 2);
    const plasmaMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: 0x00f0ff,
      emissiveIntensity: 2.2,
      roughness: 0.15,
      metalness: 0.1,
      clearcoat: 1.0,
    });
    const plasmaCore = new THREE.Mesh(plasmaGeo, plasmaMat);
    reactorGroup.add(plasmaCore);

    const innerLatticeGeo = new THREE.IcosahedronGeometry(0.94, 1);
    const innerLatticeWire = new THREE.WireframeGeometry(innerLatticeGeo);
    const innerLatticeMat = new THREE.LineBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.72,
    });
    const innerLattice = new THREE.LineSegments(innerLatticeWire, innerLatticeMat);
    reactorGroup.add(innerLattice);

    const haloMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.76,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.set(4.5, 4.5, 1);
    reactorGroup.add(haloSprite);

    const collarGeo = new THREE.TorusGeometry(1.18, 0.085, 16, 48);
    const collarMat = new THREE.MeshPhysicalMaterial({
      color: 0xe62429,
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 0.85,
      emissive: 0xe62429,
      emissiveIntensity: 0.18,
    });
    reactorGroup.add(new THREE.Mesh(collarGeo, collarMat));

    // Iconic Mark VI / Mark LXXXV inverted Arc Reactor triangular frame
    const triBezelGeo = new THREE.TorusGeometry(1.0, 0.055, 8, 3);
    const triBezelMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd700,
      metalness: 0.94,
      roughness: 0.18,
      clearcoat: 0.9,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.28,
    });
    const triBezelMesh = new THREE.Mesh(triBezelGeo, triBezelMat);
    triBezelMesh.rotation.z = -Math.PI / 6;
    triBezelMesh.position.z = 0.09;
    reactorGroup.add(triBezelMesh);

    const coilShape = new THREE.Shape();
    coilShape.moveTo(-0.14, 0.98);
    coilShape.lineTo(0.14, 0.98);
    coilShape.lineTo(0.21, 1.44);
    coilShape.lineTo(-0.21, 1.44);
    coilShape.closePath();

    const coilGeo = new THREE.ExtrudeGeometry(coilShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    coilGeo.center();

    const coilArmorMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd700,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.75,
      emissive: 0xe62429,
      emissiveIntensity: 0.3,
    });

    const coilRingGroup = new THREE.Group();
    reactorGroup.add(coilRingGroup);

    const coilCount = 10;
    const coilInstanced = new THREE.InstancedMesh(coilGeo, coilArmorMat, coilCount);
    for (let i = 0; i < coilCount; i++) {
      const angle = (i / coilCount) * Math.PI * 2;
      _vA.set(Math.cos(angle) * 1.24, Math.sin(angle) * 1.24, 0);
      _quat.setFromAxisAngle(_vDir.set(0, 0, 1), angle - Math.PI / 2);
      _scale.set(1, 1, 1);
      _mat4.compose(_vA, _quat, _scale);
      coilInstanced.setMatrixAt(i, _mat4);
    }
    coilInstanced.instanceMatrix.needsUpdate = true;
    coilInstanced.computeBoundingSphere();
    coilRingGroup.add(coilInstanced);

    disposables.push(
      plasmaGeo,
      plasmaMat,
      innerLatticeGeo,
      innerLatticeWire,
      innerLatticeMat,
      haloMat,
      collarGeo,
      collarMat,
      triBezelGeo,
      triBezelMat,
      coilGeo,
      coilArmorMat
    );

    // =========================================================================
    // LAYER 1B: 4 ARTICULATED IRON SPIDER GOLDEN WALDO ARMS (Stark-Parker Fusion)
    // =========================================================================
    const waldoGroup = new THREE.Group();
    waldoGroup.position.z = -0.45;
    masterCore.add(waldoGroup);

    const waldoArmorMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd700,
      metalness: 0.94,
      roughness: 0.18,
      clearcoat: 0.9,
      emissive: 0xe62429,
      emissiveIntensity: 0.14,
    });
    const waldoJointMat = new THREE.MeshPhysicalMaterial({
      color: 0xe62429,
      metalness: 0.88,
      roughness: 0.25,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.35,
    });
    const waldoTipGeo = new THREE.ConeGeometry(0.08, 0.42, 6);
    const waldoJointGeo = new THREE.OctahedronGeometry(0.11, 0);

    const waldoArms: THREE.Group[] = [];
    const quadrantAngles = [
      Math.PI * 0.24,
      Math.PI * 0.76,
      Math.PI * 1.24,
      Math.PI * 1.76,
    ];

    quadrantAngles.forEach((baseAngle) => {
      const armHolder = new THREE.Group();
      armHolder.rotation.z = baseAngle;

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.15, 0, -0.1),
        new THREE.Vector3(2.25, 0.32, 0.38),
        new THREE.Vector3(3.35, 0.05, 0.55),
        new THREE.Vector3(4.1, -0.58, 0.25),
      ]);
      const armTubeGeo = new THREE.TubeGeometry(curve, 24, 0.068, 8, false);
      const armMesh = new THREE.Mesh(armTubeGeo, waldoArmorMat);
      armHolder.add(armMesh);

      const elbowJoint = new THREE.Mesh(waldoJointGeo, waldoJointMat);
      elbowJoint.position.set(2.25, 0.32, 0.38);
      armHolder.add(elbowJoint);

      const wristJoint = new THREE.Mesh(waldoJointGeo, waldoJointMat);
      wristJoint.position.set(3.35, 0.05, 0.55);
      armHolder.add(wristJoint);

      const stinger = new THREE.Mesh(waldoTipGeo, waldoArmorMat);
      stinger.position.set(4.24, -0.72, 0.18);
      stinger.rotation.z = -Math.PI * 0.68;
      armHolder.add(stinger);

      waldoGroup.add(armHolder);
      waldoArms.push(armHolder);
      disposables.push(armTubeGeo);
    });

    disposables.push(waldoArmorMat, waldoJointMat, waldoTipGeo, waldoJointGeo);

    // =========================================================================
    // LAYER 2: SPIDER-WEB GEODESIC SPHERE + VERTEX NODES + DATA PACKETS
    // =========================================================================
    const webGroup = new THREE.Group();
    masterCore.add(webGroup);

    const icoGeo = new THREE.IcosahedronGeometry(2.65, 1);
    const webWireGeo = new THREE.WireframeGeometry(icoGeo);
    const webLineMat = new THREE.LineBasicMaterial({
      color: 0xe62429,
      transparent: true,
      opacity: 0.36,
    });
    webGroup.add(new THREE.LineSegments(webWireGeo, webLineMat));

    const posAttr = icoGeo.attributes.position;
    const uniqueVerts: THREE.Vector3[] = [];
    const vertMap = new Map<string, number>();

    const getVertIdx = (x: number, y: number, z: number): number => {
      const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
      const existing = vertMap.get(key);
      if (existing !== undefined) return existing;
      const idx = uniqueVerts.length;
      uniqueVerts.push(new THREE.Vector3(x, y, z));
      vertMap.set(key, idx);
      return idx;
    };

    const edgeSet = new Set<string>();
    const edges: Array<[number, number]> = [];
    const addEdge = (a: number, b: number) => {
      const min = Math.min(a, b);
      const max = Math.max(a, b);
      const key = `${min}-${max}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([min, max]);
      }
    };

    for (let i = 0; i < posAttr.count; i += 3) {
      const a = getVertIdx(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
      const b = getVertIdx(posAttr.getX(i + 1), posAttr.getY(i + 1), posAttr.getZ(i + 1));
      const c = getVertIdx(posAttr.getX(i + 2), posAttr.getY(i + 2), posAttr.getZ(i + 2));
      addEdge(a, b);
      addEdge(b, c);
      addEdge(c, a);
    }

    const nodeGeo = new THREE.OctahedronGeometry(0.065, 0);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
    const webNodesInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, uniqueVerts.length);
    for (let i = 0; i < uniqueVerts.length; i++) {
      _mat4.makeTranslation(uniqueVerts[i].x, uniqueVerts[i].y, uniqueVerts[i].z);
      webNodesInstanced.setMatrixAt(i, _mat4);
    }
    webNodesInstanced.instanceMatrix.needsUpdate = true;
    webNodesInstanced.computeBoundingSphere();
    webGroup.add(webNodesInstanced);

    const packetCount = Math.min(36, edges.length);
    const packetGeo = new THREE.SphereGeometry(0.044, 8, 8);
    const packetMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const packetInstanced = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
    packetInstanced.frustumCulled = false;
    webGroup.add(packetInstanced);

    const packetStates = Array.from({ length: packetCount }, (_, idx) => ({
      edgeIndex: idx % edges.length,
      progress: (idx * 0.27) % 1,
      speed: 0.35 + (idx % 5) * 0.11,
    }));

    disposables.push(icoGeo, webWireGeo, webLineMat, nodeGeo, nodeMat, packetGeo, packetMat);

    // =========================================================================
    // LAYER 3: 3 ROTATING STARK HUD RINGS
    // =========================================================================
    const ringsGroup = new THREE.Group();
    masterCore.add(ringsGroup);

    const ring1Group = new THREE.Group();
    ring1Group.rotation.set(0.35, 0.2, 0);
    ringsGroup.add(ring1Group);

    const arcMat1 = new THREE.MeshBasicMaterial({
      color: 0xe62429,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    });
    const arcGeos1: THREE.RingGeometry[] = [];
    for (let i = 0; i < 4; i++) {
      const arcGeo = new THREE.RingGeometry(2.86, 2.94, 24, 1, i * (Math.PI / 2) + 0.12, Math.PI / 2 - 0.28);
      arcGeos1.push(arcGeo);
      ring1Group.add(new THREE.Mesh(arcGeo, arcMat1));
    }

    const ring2Group = new THREE.Group();
    ring2Group.rotation.set(-0.48, 0.15, 0.25);
    ringsGroup.add(ring2Group);

    const dialPlaneGeo = new THREE.PlaneGeometry(7.0, 7.0);
    const dialPlaneMat = new THREE.MeshBasicMaterial({
      map: dialTexture,
      color: 0xffd700,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    ring2Group.add(new THREE.Mesh(dialPlaneGeo, dialPlaneMat));

    const ring2TorusGeo = new THREE.TorusGeometry(3.42, 0.022, 8, 96);
    const ring2TorusMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.55,
    });
    ring2Group.add(new THREE.Mesh(ring2TorusGeo, ring2TorusMat));

    const ring3Group = new THREE.Group();
    ring3Group.rotation.set(0.22, -0.38, -0.18);
    ringsGroup.add(ring3Group);

    const arcMat3 = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.48,
    });
    const arcGeos3: THREE.RingGeometry[] = [];
    for (let i = 0; i < 6; i++) {
      const arcGeo = new THREE.RingGeometry(3.86, 3.94, 20, 1, i * (Math.PI / 3) + 0.08, Math.PI / 3 - 0.18);
      arcGeos3.push(arcGeo);
      ring3Group.add(new THREE.Mesh(arcGeo, arcMat3));
    }

    disposables.push(
      arcMat1,
      ...arcGeos1,
      dialPlaneGeo,
      dialPlaneMat,
      ring2TorusGeo,
      ring2TorusMat,
      arcMat3,
      ...arcGeos3
    );

    // =========================================================================
    // LAYER 4: ANALYTICS & FRONT-END DATA ORBIT (8 Interactive Nodes)
    // =========================================================================
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(0.28, 0, -0.12);
    masterCore.add(orbitGroup);

    const orbitTrackGeo = new THREE.TorusGeometry(4.45, 0.012, 8, 128);
    const orbitTrackMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.28,
    });
    const orbitTrack = new THREE.Mesh(orbitTrackGeo, orbitTrackMat);
    orbitTrack.rotation.x = Math.PI / 2;
    orbitGroup.add(orbitTrack);

    const crystalGeo = new THREE.OctahedronGeometry(0.2, 0);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xe62429,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.78,
      metalness: 0.85,
      roughness: 0.2,
    });

    const hitProxyGeo = new THREE.SphereGeometry(0.55, 8, 8);
    const hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });

    const orbitNodes: Array<{
      group: THREE.Group;
      crystal: THREE.Mesh;
      hitProxy: THREE.Mesh;
      angle: number;
      radius: number;
      yAmp: number;
      skill: OrbitSkillNode;
    }> = [];
    const clickableProxies: THREE.Object3D[] = [];

    ORBIT_SKILLS.forEach((skill, index) => {
      const nodeHolder = new THREE.Group();
      const angle = (index / ORBIT_SKILLS.length) * Math.PI * 2;
      const radius = 4.45;
      const yAmp = (index % 2 === 0 ? 1 : -1) * 0.45;

      const crystal = new THREE.Mesh(crystalGeo, crystalMat);
      nodeHolder.add(crystal);

      const badgeTex = createSkillBadgeTexture(skill.shortCode, skill.name, maxAnisotropy);
      const spriteMat = new THREE.SpriteMaterial({
        map: badgeTex,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(0, 0.46, 0);
      sprite.scale.set(1.15, 0.58, 1);
      nodeHolder.add(sprite);

      const hitProxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
      hitProxy.userData.skill = skill;
      nodeHolder.add(hitProxy);

      clickableProxies.push(hitProxy);
      orbitGroup.add(nodeHolder);

      orbitNodes.push({
        group: nodeHolder,
        crystal,
        hitProxy,
        angle,
        radius,
        yAmp,
        skill,
      });

      disposables.push(badgeTex, spriteMat);
    });

    disposables.push(orbitTrackGeo, orbitTrackMat, crystalGeo, crystalMat, hitProxyGeo, hitProxyMat);

    // =========================================================================
    // PARTICLE SYSTEMS
    // =========================================================================
    const dustCount = 240;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 18;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xe62429,
      size: 0.085,
      map: glowTexture,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    const streamCount = 80;
    const streamPositions = new Float32Array(streamCount * 3);
    const streamSpeeds = new Float32Array(streamCount);
    for (let i = 0; i < streamCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 2.6 + Math.random() * 4.5;
      streamPositions[i * 3] = Math.cos(ang) * rad;
      streamPositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      streamPositions[i * 3 + 2] = Math.sin(ang) * rad - 1.5;
      streamSpeeds[i] = 0.6 + Math.random() * 1.1;
    }
    const streamGeo = new THREE.BufferGeometry();
    streamGeo.setAttribute('position', new THREE.BufferAttribute(streamPositions, 3));
    const streamMat = new THREE.PointsMaterial({
      color: 0xffd700,
      size: 0.075,
      map: glowTexture,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const streamPoints = new THREE.Points(streamGeo, streamMat);
    scene.add(streamPoints);

    const sparkCount = 44;
    const sparkGeo = new THREE.BoxGeometry(0.05, 0.05, 0.16);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.85,
    });
    const sparkInstanced = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);
    sparkInstanced.frustumCulled = false;
    masterCore.add(sparkInstanced);

    const sparkMeta = Array.from({ length: sparkCount }, (_, i) => ({
      theta: (i / sparkCount) * Math.PI * 2,
      phi: ((i * 1.618) % 1) * Math.PI,
      baseRadius: 1.85 + (i % 5) * 0.45,
      speed: 0.6 + (i % 4) * 0.25,
    }));

    // High-velocity UI-powered plasma trail streaks emitted from the central Arc Reactor
    const plasmaCapacity = plasmaPoolRef.current.capacity;
    const plasmaTrailGeo = new THREE.CylinderGeometry(0.038, 0.004, 1, 6, 1, false);
    plasmaTrailGeo.rotateX(Math.PI / 2);
    plasmaTrailGeo.translate(0, 0, -0.46);
    const plasmaTrailMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const plasmaTrailInstanced = new THREE.InstancedMesh(
      plasmaTrailGeo,
      plasmaTrailMat,
      plasmaCapacity
    );
    plasmaTrailInstanced.frustumCulled = false;
    plasmaTrailInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < plasmaCapacity; i++) {
      _mat4.makeScale(0, 0, 0);
      plasmaTrailInstanced.setMatrixAt(i, _mat4);
      plasmaTrailInstanced.setColorAt(i, _whiteHot);
    }
    plasmaTrailInstanced.instanceMatrix.needsUpdate = true;
    if (plasmaTrailInstanced.instanceColor) {
      plasmaTrailInstanced.instanceColor.needsUpdate = true;
    }
    masterCore.add(plasmaTrailInstanced);

    // Expanding Arc Reactor shockwave ring on UI bursts
    const shockwaveGeo = new THREE.RingGeometry(0.93, 0.97, 64);
    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockwaveMesh = new THREE.Mesh(shockwaveGeo, shockwaveMat);
    masterCore.add(shockwaveMesh);

    disposables.push(
      dustGeo,
      dustMat,
      streamGeo,
      streamMat,
      sparkGeo,
      sparkMat,
      plasmaTrailGeo,
      plasmaTrailMat,
      shockwaveGeo,
      shockwaveMat
    );

    const pointer = { x: 0, y: 0, ndcX: 0, ndcY: 0 };
    const raycaster = new THREE.Raycaster();
    const rayMouse = new THREE.Vector2();

    const handlePointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointer.x = (e.clientX / w - 0.5) * 2;
      pointer.y = (e.clientY / h - 0.5) * 2;
      pointer.ndcX = (e.clientX / w) * 2 - 1;
      pointer.ndcY = -(e.clientY / h) * 2 + 1;
    };

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(rayMouse, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      if (hits.length > 0) {
        const skill = hits[0].object.userData.skill as OrbitSkillNode | undefined;
        if (skill) {
          surgeStateRef.current.boost = Math.max(surgeStateRef.current.boost, 1.25);
          surgeStateRef.current.shockwaveAge = 0;
          if (!reducedMotionRef.current) {
            spawnPlasmaTrailBurst(plasmaPoolRef.current, { count: 32, intensity: 1.25 });
          }
          onSelectSkillRef.current?.(skill);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('click', handleCanvasClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      updateScene(0.001);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function updateScene(dt: number) {
      const isReduced = reducedMotionRef.current;
      const theme = getSuitTheme(suitModeRef.current);

      _targetPrimary.setHex(theme.primaryHex);
      _targetSecondary.setHex(theme.secondaryHex);
      _targetAccent.setHex(theme.accentHex);
      _targetCoreReactor.setHex(theme.coreReactorHex);
      _targetWaldo.setHex(theme.waldoHex);

      const lerpAlpha = isReduced ? 1 : Math.min(1, dt * 6);
      _curPrimary.lerp(_targetPrimary, lerpAlpha);
      _curSecondary.lerp(_targetSecondary, lerpAlpha);
      _curAccent.lerp(_targetAccent, lerpAlpha);
      _curCoreReactor.lerp(_targetCoreReactor, lerpAlpha);
      _curWaldo.lerp(_targetWaldo, lerpAlpha);

      if (surgeStateRef.current.boost > 0.001) {
        surgeStateRef.current.boost = THREE.MathUtils.damp(
          surgeStateRef.current.boost,
          0,
          2.1,
          dt
        );
      } else {
        surgeStateRef.current.boost = 0;
      }

      const surge = surgeStateRef.current.boost;
      const speedMult = isReduced ? 0 : 1 + surge * 2.4;

      elapsed += dt * speedMult;

      coreLight.color.copy(_curCoreReactor);
      coreLight.intensity = 6.5 + surge * 5.0 + Math.sin(elapsed * 3.2) * 0.6;
      rimLight.color.copy(_curPrimary);

      plasmaMat.emissive.copy(_curCoreReactor);
      plasmaMat.emissiveIntensity = 2.1 + surge * 1.9 + Math.sin(elapsed * 4.0) * 0.25;
      innerLatticeMat.color.copy(_curCoreReactor);
      haloMat.color.copy(_curCoreReactor);
      haloMat.opacity = 0.74 + surge * 0.24;

      const pulseScale = isReduced ? 1 : 1 + Math.sin(elapsed * 3.0) * 0.045 + surge * 0.11;
      plasmaCore.scale.setScalar(pulseScale);
      haloSprite.scale.setScalar(4.4 + surge * 1.2 + Math.sin(elapsed * 2.8) * 0.18);

      collarMat.color.copy(_curPrimary);
      collarMat.emissive.copy(_curPrimary);
      collarMat.emissiveIntensity = 0.2 + surge * 0.35;

      triBezelMat.color.copy(_curSecondary);
      triBezelMat.emissive.copy(_curCoreReactor);
      triBezelMat.emissiveIntensity = 0.28 + surge * 0.5;

      coilArmorMat.color.copy(_curSecondary);
      coilArmorMat.emissive.copy(_curPrimary);
      coilArmorMat.emissiveIntensity = 0.32 + surge * 0.7;

      waldoArmorMat.color.copy(_curWaldo);
      waldoArmorMat.emissive.copy(_curPrimary);
      waldoArmorMat.emissiveIntensity = 0.16 + surge * 0.35;
      waldoJointMat.color.copy(_curPrimary);
      waldoJointMat.emissive.copy(_curCoreReactor);

      webLineMat.color.copy(_curPrimary);
      webLineMat.opacity = 0.34 + surge * 0.25;
      nodeMat.color.copy(_curSecondary);
      packetMat.color.copy(_curAccent);

      arcMat1.color.copy(_curPrimary);
      dialPlaneMat.color.copy(_curSecondary);
      ring2TorusMat.color.copy(_curAccent);
      arcMat3.color.copy(_curPrimary);

      orbitTrackMat.color.copy(_curAccent);
      crystalMat.color.copy(_curPrimary);
      crystalMat.emissive.copy(_curAccent);
      crystalMat.emissiveIntensity = 0.75 + surge * 0.9;

      dustMat.color.copy(_curPrimary);
      streamMat.color.copy(_curSecondary);
      sparkMat.color.copy(_curAccent);

      const isDesktop = (container?.clientWidth || window.innerWidth) >= 1024;
      const targetCoreX = isDesktop ? 3.15 : 0;
      const targetScale = isDesktop ? 0.82 : 0.78;
      masterCore.position.x = THREE.MathUtils.damp(masterCore.position.x, targetCoreX, 5.0, dt);
      masterCore.scale.setScalar(THREE.MathUtils.damp(masterCore.scale.x, targetScale, 5.0, dt));

      const targetCamX = (isReduced ? 0 : pointer.x * 0.65) + targetCoreX * 0.12;
      const targetCamY = isReduced ? 0.35 : 0.35 - pointer.y * 0.45;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 4.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 4.5, dt);
      camera.lookAt(masterCore.position.x * 0.18, 0, 0);

      masterCore.rotation.y = THREE.MathUtils.damp(
        masterCore.rotation.y,
        isReduced ? 0 : pointer.x * 0.28,
        4.0,
        dt
      );
      masterCore.rotation.x = THREE.MathUtils.damp(
        masterCore.rotation.x,
        isReduced ? 0 : pointer.y * 0.18,
        4.0,
        dt
      );

      if (!isReduced) {
        coilRingGroup.rotation.z += dt * 0.45 * speedMult;
        innerLattice.rotation.y -= dt * 0.35 * speedMult;
        innerLattice.rotation.x += dt * 0.2 * speedMult;

        // Subtle organic flexing of the 4 Iron Spider mechanical waldoes
        waldoArms.forEach((arm, idx) => {
          arm.rotation.y = Math.sin(elapsed * 1.4 + idx * 1.57) * 0.08;
        });

        webGroup.rotation.y += dt * 0.14 * speedMult;
        webGroup.rotation.x = Math.sin(elapsed * 0.25) * 0.12;

        ring1Group.rotation.z += dt * 0.48 * speedMult;
        ring2Group.rotation.z -= dt * 0.34 * speedMult;
        ring3Group.rotation.z += dt * 0.22 * speedMult;
        ring3Group.rotation.y += dt * 0.08 * speedMult;

        for (let i = 0; i < packetCount; i++) {
          const p = packetStates[i];
          p.progress += dt * p.speed * speedMult;
          if (p.progress >= 1) {
            p.progress = 0;
            p.edgeIndex = (p.edgeIndex + 7) % edges.length;
          }
          const [idxA, idxB] = edges[p.edgeIndex];
          _vA.copy(uniqueVerts[idxA]).lerp(uniqueVerts[idxB], p.progress);
          _mat4.makeTranslation(_vA.x, _vA.y, _vA.z);
          packetInstanced.setMatrixAt(i, _mat4);
        }
        packetInstanced.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < orbitNodes.length; i++) {
          const item = orbitNodes[i];
          item.angle += dt * 0.18 * (1 + surge * 1.4);
          const x = Math.cos(item.angle) * item.radius;
          const z = Math.sin(item.angle) * item.radius;
          const y = Math.sin(item.angle * 2 + elapsed * 0.8) * item.yAmp;
          item.group.position.set(x, y, z);
          item.crystal.rotation.y += dt * 1.1;
          item.crystal.rotation.x += dt * 0.7;
        }

        const streamAttr = streamGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < streamCount; i++) {
          let y = streamAttr.getY(i) + dt * streamSpeeds[i] * (1 + surge * 1.8);
          if (y > 5.5) y = -5.5;
          streamAttr.setY(i, y);
        }
        streamAttr.needsUpdate = true;

        dustPoints.rotation.y += dt * 0.03;

        for (let i = 0; i < sparkCount; i++) {
          const sm = sparkMeta[i];
          const r = sm.baseRadius + ((elapsed * sm.speed + i * 0.13) % 2.4) + surge * 1.1;
          const th = sm.theta + elapsed * 0.45;
          _vA.set(
            Math.sin(sm.phi) * Math.cos(th) * r,
            Math.cos(sm.phi) * r * 0.65,
            Math.sin(sm.phi) * Math.sin(th) * r
          );
          _vDir.copy(_vA).normalize();
          _quat.setFromUnitVectors(_vB.set(0, 0, 1), _vDir);
          const s = 0.55 + surge * 0.9;
          _scale.set(s, s, s * (1 + surge * 1.6));
          _mat4.compose(_vA, _quat, _scale);
          sparkInstanced.setMatrixAt(i, _mat4);
        }
        sparkInstanced.instanceMatrix.needsUpdate = true;

        // Step & render high-velocity plasma trail streaks
        stepPlasmaTrails(plasmaPoolRef.current, dt);
        const plasmaParticles = plasmaPoolRef.current.particles;
        for (let i = 0; i < plasmaCapacity; i++) {
          const pp = plasmaParticles[i];
          if (!pp.active || pp.intensity <= 0.01) {
            _mat4.makeScale(0, 0, 0);
            plasmaTrailInstanced.setMatrixAt(i, _mat4);
            continue;
          }
          _vA.set(pp.x, pp.y, pp.z);
          _vDir.set(pp.vx, pp.vy, pp.vz);
          const vLen = _vDir.length();
          if (vLen > 0.0001) {
            _vDir.divideScalar(vLen);
          } else {
            _vDir.set(1, 0, 0);
          }
          _quat.setFromUnitVectors(_zAxis, _vDir);
          _scale.set(pp.thickness, pp.thickness, pp.length);
          _mat4.compose(_vA, _quat, _scale);
          plasmaTrailInstanced.setMatrixAt(i, _mat4);

          if (pp.colorSlot === 0) {
            _plasmaColor.copy(_curCoreReactor);
          } else if (pp.colorSlot === 1) {
            _plasmaColor.copy(_curSecondary);
          } else {
            _plasmaColor.copy(_curPrimary);
          }
          // White-hot ignition flash at birth, blending into suit plasma spectrum
          const hotMix = Math.max(0, 1 - pp.age * 4.5);
          _plasmaColor.lerp(_whiteHot, hotMix * 0.72).multiplyScalar(pp.intensity);
          plasmaTrailInstanced.setColorAt(i, _plasmaColor);
        }
        plasmaTrailInstanced.instanceMatrix.needsUpdate = true;
        if (plasmaTrailInstanced.instanceColor) {
          plasmaTrailInstanced.instanceColor.needsUpdate = true;
        }

        // Expanding shockwave ring on UI bursts
        if (surgeStateRef.current.shockwaveAge >= 0) {
          surgeStateRef.current.shockwaveAge += dt;
          const swProgress = surgeStateRef.current.shockwaveAge / 0.48;
          if (swProgress >= 1) {
            surgeStateRef.current.shockwaveAge = -1;
            shockwaveMat.opacity = 0;
          } else {
            const easeOut = 1 - Math.pow(1 - swProgress, 3);
            shockwaveMesh.scale.setScalar(1 + easeOut * 4.6);
            shockwaveMat.color.copy(_curCoreReactor).lerp(_curPrimary, swProgress * 0.45);
            shockwaveMat.opacity = (1 - swProgress) * 0.75;
          }
        }
      } else {
        for (let i = 0; i < orbitNodes.length; i++) {
          const item = orbitNodes[i];
          const x = Math.cos(item.angle) * item.radius;
          const z = Math.sin(item.angle) * item.radius;
          item.group.position.set(x, item.yAmp * 0.5, z);
        }
        for (let i = 0; i < packetCount; i++) {
          const p = packetStates[i];
          const [idxA, idxB] = edges[p.edgeIndex];
          _vA.copy(uniqueVerts[idxA]).lerp(uniqueVerts[idxB], p.progress);
          _mat4.makeTranslation(_vA.x, _vA.y, _vA.z);
          packetInstanced.setMatrixAt(i, _mat4);
        }
        packetInstanced.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < sparkCount; i++) {
          const sm = sparkMeta[i];
          const r = sm.baseRadius;
          _vA.set(
            Math.sin(sm.phi) * Math.cos(sm.theta) * r,
            Math.cos(sm.phi) * r * 0.65,
            Math.sin(sm.phi) * Math.sin(sm.theta) * r
          );
          _mat4.makeTranslation(_vA.x, _vA.y, _vA.z);
          sparkInstanced.setMatrixAt(i, _mat4);
        }
        sparkInstanced.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < plasmaCapacity; i++) {
          _mat4.makeScale(0, 0, 0);
          plasmaTrailInstanced.setMatrixAt(i, _mat4);
        }
        plasmaTrailInstanced.instanceMatrix.needsUpdate = true;
        shockwaveMat.opacity = 0;
      }
    }

    renderNowRef.current = () => {
      if (disposed) return;
      updateScene(0.016);
      renderer.render(scene, camera);
    };

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      updateScene(dt);
      renderer.render(scene, camera);

      if (reducedMotionRef.current) {
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const initDesktop = (container.clientWidth || window.innerWidth) >= 1024;
    masterCore.position.x = initDesktop ? 3.15 : 0;
    masterCore.scale.setScalar(initDesktop ? 0.82 : 0.78);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    const theme = getSuitTheme(suitMode);
    return (
      <div
        data-testid="webgl-fallback"
        className="fixed inset-0 z-0 flex items-center justify-center bg-[#07080F] pointer-events-none"
      >
        <svg viewBox="0 0 400 400" className="w-[420px] h-[420px] opacity-45">
          <circle cx="200" cy="200" r="170" fill="none" stroke={theme.primary} strokeWidth="1.5" strokeDasharray="10 8" />
          <circle cx="200" cy="200" r="130" fill="none" stroke={theme.secondary} strokeWidth="2" strokeDasharray="24 12" />
          <polygon points="200,268 134,158 266,158" fill="none" stroke={theme.secondary} strokeWidth="3" />
          <circle cx="200" cy="200" r="34" fill={theme.accent} fillOpacity="0.35" stroke={theme.accent} strokeWidth="3" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="arc-reactor-canvas"
      data-plasma-bursts={surgeNonce}
      className="fixed inset-0 z-0 w-full h-full"
      aria-hidden="true"
    />
  );
}
