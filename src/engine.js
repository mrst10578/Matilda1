import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// A deliberately schematic model, not an atomic structure or a scale drawing.
// Every visible change is derived from progress, so a scrub is fully reversible.
const CODING = 'GGCCTG';
const TEMPLATE = 'CCGGAC';
const TRANSCRIPT = 'GGCCUG';
const COMPLEMENT = { A: 'T', T: 'A', G: 'C', C: 'G' };
const COLORS = { A: 0xf3be65, T: 0xe58aaf, U: 0xe58aaf, G: 0x78ded0, C: 0x92a9ff };
const PAIRS = 28;
const SPACING = 1.25;
const FIRST = 11;
const SAMPLE_X = Array.from({ length: 6 }, (_, i) => (FIRST + i - (PAIRS - 1) / 2) * SPACING);
const BIRTHS = [0.155, 0.286, 0.417, 0.548, 0.679, 0.81];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = THREE.MathUtils.lerp;
const ease = (x) => x * x * (3 - 2 * x);
const stageAt = (p) => p < 0.2 ? 'initiation' : p < 0.85 ? 'elongation' : 'termination';
const sequenceAt = (p) => TRANSCRIPT.slice(0, BIRTHS.filter((birth) => p >= birth).length);
const codingAt = (i) => i >= FIRST && i < FIRST + 6 ? CODING[i - FIRST] : 'ATGCCATGCGTA'[i % 12];

const STYLE = `
[data-molecular-engine] { position:relative; isolation:isolate; overflow:hidden; min-height:340px; background:radial-gradient(ellipse at 50% 42%,#112b36 0%,#07151f 58%,#040c13 100%); }
[data-molecular-engine] canvas { display:block; width:100%;height:100%;touch-action:none; outline:none; }
[data-molecular-engine] canvas:focus-visible { outline:2px solid #86e5d7;outline-offset:-4px; }
[data-molecular-engine] .me-overlay {position:absolute;inset:0;pointer-events:none; font-family:inherit;direction:rtl;color:#e3f2f1;}
[data-molecular-engine] .me-label {position:absolute;left:0;top:0;padding:5px 10px;border:1px solid #a9ddd52c;border-radius:4px;background:#071821dc; color:#e7f5f2;font:inherit;font-size:12px;line-height:1.6;white-space:nowrap;pointer-events:auto; cursor:pointer; box-shadow:0 3px 18px #0003;transition:opacity .2s,border-color .2s;}
[data-molecular-engine] .me-label::before {content:'';position:absolute;bottom:-13px;left:50%;height:12px;width:1px;background:#a9ddd56b;}
[data-molecular-engine] .me-label:hover, [data-molecular-engine] .me-label:focus-visible { border-color:#9df2dd;outline:2px solid #9df2dd;outline-offset:3px; }
[data-molecular-engine] .me-label[aria-pressed=true] {background:#164a50;border-color:#94e6d7;}
[data-molecular-engine] .me-note {position:absolute;bottom:12px;right:16px;left:16px;display:flex;justify-content:space-between;gap:12px;color:#a8bec6;font-size:10px;line-height:1.8;pointer-events:none;}
[data-molecular-engine] .me-inspect {position:absolute;bottom:48px;right:16px;max-width:330px;padding:12px 15px;border-right:2px solid #7be0cd;background:#06151aeb;box-shadow:0 6px 30px #0004; font-size:12px;line-height:1.9;pointer-events:auto;}
[data-molecular-engine] .me-inspect strong {display:block;color:#a4f0de;font-size:13px;margin-bottom:3px;}
[data-molecular-engine] .me-inspect button {background:none;border:0;color:#cedfdf;cursor:pointer;float:left;font:inherit;padding:0 7px;font-size:20px;}
[data-molecular-engine] .me-inspect button:focus-visible {outline:2px solid #7be0cd;}
[data-molecular-engine] .me-legend {position:absolute;top:14px;left:16px;display:flex;direction:ltr;gap:10px;font-size:10px;color:#c5d6dc;}
[data-molecular-engine] .me-legend span {display:flex;align-items:center;gap:4px;}
[data-molecular-engine] .me-legend i {width:5px;height:5px;border-radius:50%;display:inline-block;}
[data-molecular-engine] .me-fallback {position:absolute;inset:0;display:grid;place-content:center;padding:32px;text-align:center;direction:rtl;color:#cde4e4;font:inherit;line-height:2;}
@media(max-width:600px) { [data-molecular-engine] .me-label{font-size:10px;padding:4px 7px;} [data-molecular-engine] .me-note{font-size:9px;} [data-molecular-engine] .me-note span:last-child{display:none;} [data-molecular-engine] .me-inspect{right:12px;left:12px;bottom:38px;max-width:none;font-size:11px;} }
@media(prefers-reduced-motion:reduce) { [data-molecular-engine] .me-label{transition:none;} }
`;

/**
 * Mount the self-contained WebGL molecular observatory.
 * setView: overview | initiation | elongation | termination | polymerase |
 *          bubble | template | rna | promoter | sequence (focus/closeup aliases).
 * State.sequence is the currently synthesized RNA string, in textbook order.
 * No global listeners, styles, render loops or GPU assets survive dispose().
 */
export function createEngine(host, onState = () => {}) {
  if (!(host instanceof HTMLElement)) throw new TypeError('createEngine requires a DOM host.');
  const previousAttribute = host.getAttribute('data-molecular-engine');
  host.setAttribute('data-molecular-engine', '');
  const style = document.createElement('style');
  style.textContent = STYLE;
  host.append(style);
  const overlay = document.createElement('div');
  overlay.className = 'me-overlay';
  const legend = document.createElement('div');
  legend.className = 'me-legend';
  legend.setAttribute('aria-label', 'رنگ نوکلئوتیدها');
  for (const [letter, color] of Object.entries(COLORS)) {
    const item = document.createElement('span');
    const dot = document.createElement('i');
    dot.style.backgroundColor = `#${color.toString(16).padStart(6, '0')}`;
    item.append(dot, document.createTextNode(letter));
    legend.append(item);
  }
  const note = document.createElement('div');
  note.className = 'me-note';
  note.innerHTML = '<span>هندسهٔ مولکولی شماتیک است؛ مقیاس واقعی نیست.</span><span>کشیدن: چرخش · پیمایش: بزرگ‌نمایی · انتخاب مولکول: بررسی</span>';
  const inspection = document.createElement('section');
  inspection.className = 'me-inspect';
  inspection.hidden = true;
  inspection.setAttribute('aria-live', 'polite');
  const closeInspection = document.createElement('button');
  closeInspection.type = 'button';
  closeInspection.setAttribute('aria-label', 'بستن توضیح مولکول');
  closeInspection.textContent = '×';
  const inspectionTitle = document.createElement('strong');
  const inspectionText = document.createElement('span');
  inspection.append(closeInspection, inspectionTitle, inspectionText);
  overlay.append(legend, note, inspection);
  host.append(overlay);

  let progress = 0;
  let playing = false;
  let disposed = false;
  let renderer;
  let raf = 0;
  let failed = false;
  let contextLost = false;
  let view = 'overview';
  let lastTime = 0;
  let lastNotification = -Infinity;
  let dirty = true;
  let renderNeeded = true;
  let dragging = false;
  let userCamera = false;
  let isVisible = true;
  let width = Math.max(host.clientWidth, 1);
  let height = Math.max(host.clientHeight, 340);
  let selection = null;
  let release = 0;
  let enzymeX = SAMPLE_X[0];
  let bubbleStrength = 0;
  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedQuery.matches;
  const resources = new Set();
  const own = (resource) => { resources.add(resource); return resource; };
  const state = () => ({ progress, stage: stageAt(progress), sequence: sequenceAt(progress), playing });
  const notify = () => { if (!disposed) onState(state()); };
  let failureElement;
  function displayFailure(message) {
    if (!failureElement) {
      failureElement = document.createElement('div');
      failureElement.className = 'me-fallback';
      failureElement.setAttribute('role', 'status');
      host.append(failureElement);
    }
    failureElement.textContent = message;
    overlay.hidden = true;
  }
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    failed = true;
    displayFailure('نمایش سه‌بعدی به WebGL نیاز دارد. شتاب‌دهی گرافیکی مرورگر را فعال کنید یا از مرورگر دیگری استفاده کنید. مراحل و متن آموزشی همچنان در دسترس‌اند.');
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07151f, 0.014);
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 180);
  camera.position.set(1, 9, 36);
  const desiredPosition = new THREE.Vector3();
  const desiredTarget = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const yAxis = new THREE.Vector3(0, 1, 0);
  const scratch = new THREE.Vector3();
  const scratch2 = new THREE.Vector3();
  const projected = new THREE.Vector3();
  let controls;
  if (renderer) {
    renderer.setClearColor(0x07151f, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 600 ? 1.5 : 1.75));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', 'مدل سه‌بعدی رونویسی؛ کلیدهای جهت برای چرخش، مثبت و منفی برای بزرگ‌نمایی، صفر برای نمای کلی. برچسب‌های مولکول با صفحه‌کلید قابل انتخاب‌اند.');
    host.insertBefore(renderer.domElement, overlay);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enablePan = false;
    controls.minDistance = 7;
    controls.maxDistance = 85;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI - 0.18;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.7;
    controls.target.set(0, 0, 0);
  }
  scene.add(new THREE.HemisphereLight(0xbde9f5, 0x12313e, 2.2));
  const key = new THREE.DirectionalLight(0xffeedb, 3.5);
  key.position.set(-7, 12, 14);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x71dacc, 3.8);
  rim.position.set(5, -4, -10);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0x789eff, 2.5);
  fill.position.set(-12, 1, -3);
  scene.add(fill);
  const activeLight = new THREE.PointLight(0xa6ffe5, 9, 12, 2);
  scene.add(activeLight);

  const sphere = own(new THREE.SphereGeometry(1, 16, 12));
  const cylinder = own(new THREE.CylinderGeometry(1, 1, 1, 10, 1));
  const phosphateMaterial = own(new THREE.MeshStandardMaterial({ color: 0xb8dfdc, roughness: 0.33, metalness: 0.3 }));
  const templateMaterial = own(new THREE.MeshStandardMaterial({ color: 0x648ec2, roughness: 0.3, metalness: 0.35 }));
  const codingMaterial = own(new THREE.MeshStandardMaterial({ color: 0x4ca69e, roughness: 0.32, metalness: 0.3 }));
  const rnaMaterial = own(new THREE.MeshStandardMaterial({ color: 0xf5c273, emissive: 0xc07b25, emissiveIntensity: 0.2, roughness: 0.28, metalness: 0.25 }));
  const baseMaterial = own(new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.18 }));
  const bondMaterial = own(new THREE.MeshStandardMaterial({ color: 0xa2c8ce, transparent: true, opacity: 0.37, roughness: 0.6, depthWrite: false }));
  function instanced(geometry, material, count, kind) {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.userData.kind = kind;
    scene.add(mesh);
    own(mesh);
    return mesh;
  }
  const backboneSegments = 216;
  const backbones = [codingMaterial, templateMaterial].map((material, strand) => instanced(cylinder, material, backboneSegments, strand ? 'template' : 'coding'));
  const phosphates = instanced(sphere, phosphateMaterial, PAIRS * 2, 'dna');
  const bases = instanced(cylinder, baseMaterial, PAIRS * 2, 'base');
  const basesCaps = instanced(sphere, baseMaterial, PAIRS * 2, 'base');
  const hydrogen = instanced(cylinder, bondMaterial, PAIRS * 3, 'bonds');
  const rnaBases = instanced(sphere, baseMaterial, 6, 'rna-base');
  const rnaStems = instanced(cylinder, rnaMaterial, 6, 'rna');
  const rnaLinks = instanced(cylinder, rnaMaterial, 80, 'rna');
  const rnaBeads = instanced(sphere, rnaMaterial, 6, 'rna');
  const incoming = instanced(sphere, baseMaterial, 1, 'incoming');
  const color = new THREE.Color();
  for (let i = 0; i < PAIRS; i++) {
    const letter = codingAt(i);
    for (let strand = 0; strand < 2; strand++) {
      color.setHex(COLORS[strand ? COMPLEMENT[letter] : letter]);
      bases.setColorAt(i * 2 + strand, color);
      basesCaps.setColorAt(i * 2 + strand, color);
    }
  }
  for (let i = 0; i < 6; i++) rnaBases.setColorAt(i, color.setHex(COLORS[TRANSCRIPT[i]]));

  const identityQuaternion = new THREE.Quaternion();
  function putSphere(mesh, index, at, radius, stretch = 1) {
    matrix.compose(at, identityQuaternion, scale.set(radius, radius * stretch, radius));
    mesh.setMatrixAt(index, matrix);
  }
  function putRod(mesh, index, a, b, radius) {
    direction.subVectors(b, a);
    const length = direction.length();
    quaternion.setFromUnitVectors(yAxis, direction.normalize());
    position.addVectors(a, b).multiplyScalar(0.5);
    matrix.compose(position, quaternion, scale.set(radius, length, radius));
    mesh.setMatrixAt(index, matrix);
  }
  function hideInstance(mesh, index) {
    matrix.makeScale(0, 0, 0);
    mesh.setMatrixAt(index, matrix);
  }

  // Organic lobes create a readable central cleft rather than hiding DNA inside
  // an opaque sphere. Surface variation is deterministic, not frame noise.
  const polymerase = new THREE.Group();
  polymerase.userData.kind = 'polymerase';
  scene.add(polymerase);
  const proteinMaterial = own(new THREE.MeshPhysicalMaterial({
    color: 0xc09866, roughness: 0.49, metalness: 0.12,
    clearcoat: 0.3, clearcoatRoughness: 0.42, emissive: 0x42280f, emissiveIntensity: 0.12,
  }));
  function lobe(center, size, seed) {
    const geometry = own(new THREE.SphereGeometry(1, 56, 36));
    const attributes = geometry.attributes.position;
    for (let i = 0; i < attributes.count; i++) {
      const x = attributes.getX(i), y = attributes.getY(i), z = attributes.getZ(i);
      const wave = 1 + 0.055 * Math.sin(x * 13 + seed) * Math.sin(y * 11 - z * 7) + 0.028 * Math.cos(z * 23 + y * 17 + seed);
      attributes.setXYZ(i, x * wave, y * wave, z * wave);
    }
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, proteinMaterial);
    mesh.position.set(...center);
    mesh.scale.set(...size);
    mesh.userData.kind = 'polymerase';
    polymerase.add(mesh);
  }
  lobe([0, 0.05, -1.9], [2.4, 2.45, 1.35], 1);
  lobe([-1.15, 1.25, -0.5], [1.35, 1.1, 1.3], 3);
  lobe([1.25, 0.75, -0.5], [1.18, 1.55, 1.15], 5);
  lobe([0.3, -1.85, -0.75], [1.65, 0.75, 1.0], 7);
  const cleftMaterial = own(new THREE.MeshStandardMaterial({ color: 0xefcf8b, roughness: 0.35, metalness: 0.25, emissive: 0xd7a94a, emissiveIntensity: 0.22 }));
  const activeSite = new THREE.Mesh(own(new THREE.TorusGeometry(0.55, 0.045, 8, 48)), cleftMaterial);
  activeSite.position.set(0, -0.45, 0.4);
  activeSite.userData.kind = 'polymerase';
  polymerase.add(activeSite);

  const markers = new THREE.Group();
  scene.add(markers);
  function regionMarker(x, hue) {
    const material = own(new THREE.MeshBasicMaterial({ color: hue, transparent: true, opacity: 0.34, depthWrite: false }));
    const ring = new THREE.Mesh(own(new THREE.TorusGeometry(2.15, 0.025, 6, 70)), material);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = x;
    markers.add(ring);
    return ring;
  }
  const promoter = regionMarker(SAMPLE_X[0] - 3.4, 0x84e7d0);
  promoter.userData.kind = 'promoter';
  const terminator = regionMarker(SAMPLE_X[5] + 2.0, 0xe9ba7c);
  terminator.userData.kind = 'termination';

  // Letter sprites are actual local canvas textures, not network-loaded fonts.
  const letterTextures = {};
  function letterSprite(letter) {
    if (!letterTextures[letter]) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 96;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#06151d';
      ctx.beginPath(); ctx.arc(48, 48, 39, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `#${COLORS[letter].toString(16)}`;
      ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#efffff';
      ctx.font = 'bold 51px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(letter, 48, 50);
      const texture = own(new THREE.CanvasTexture(canvas));
      texture.colorSpace = THREE.SRGBColorSpace;
      letterTextures[letter] = texture;
    }
    const material = own(new THREE.SpriteMaterial({ map: letterTextures[letter], transparent: true, depthTest: false, depthWrite: false }));
    const sprite = new THREE.Sprite(material);
    sprite.scale.setScalar(0.62);
    sprite.renderOrder = 5;
    scene.add(sprite);
    return sprite;
  }
  const dnaLetters = Array.from({ length: 6 }, (_, i) => [letterSprite(CODING[i]), letterSprite(TEMPLATE[i])]);
  const rnaLetters = [...TRANSCRIPT].map(letterSprite);
  dnaLetters.forEach((pair, i) => pair.forEach((sprite, strand) => {
    sprite.userData = { kind: 'base', index: (FIRST + i) * 2 + strand };
  }));
  rnaLetters.forEach((sprite, i) => { sprite.userData = { kind: 'rna-base', index: i }; });
  const selectionHalo = new THREE.Mesh(own(new THREE.TorusGeometry(0.45, 0.025, 8, 48)), own(new THREE.MeshBasicMaterial({ color: 0xe5fff4, depthTest: false, transparent: true, opacity: 0.85 })));
  selectionHalo.visible = false;
  selectionHalo.renderOrder = 8;
  scene.add(selectionHalo);

  const descriptions = {
    polymerase: ['رنابسپاراز', 'رنابسپاراز با اتصال به دنا، بخشی از یکی از رشته‌های آن را رونویسی می‌کند. شکل این آنزیم در این مدل شماتیک است.'],
    coding: ['رشتهٔ دیگر دنا', 'در این نمونه، توالی این رشته GGCCTG است. رنای ساخته‌شده GGCCUG است؛ در رنا به‌جای T، نوکلئوتید U دیده می‌شود.'],
    template: ['رشتهٔ الگوی دنا', 'فقط یکی از دو رشته در این بخش الگو است. نوکلئوتیدهای رنا مکمل نوکلئوتیدهای همین رشته‌اند. نمونهٔ الگو: CCGGAC.'],
    dna: ['دنا', 'در ناحیهٔ رونویسی، دو رشتهٔ دنا به‌طور موضعی از هم باز می‌شوند؛ پشت سر رنابسپاراز دوباره به هم می‌پیوندند.'],
    bonds: ['پیوندهای هیدروژنی', 'در آغاز رونویسی، با باز شدن موضعی دنا، پیوندهای هیدروژنی بین دو رشته در آن ناحیه گسسته می‌شوند.'],
    bubble: ['ناحیهٔ بازشدهٔ دنا', 'دنا در جلوی رنابسپاراز باز می‌شود. پشت سر آن، رنا از دنا جدا می‌شود و دو رشتهٔ دنا دوباره به هم می‌پیوندند.'],
    rna: ['رنای در حال ساخته‌شدن', 'هر نوکلئوتید مکمل به نوکلئوتید قبلی رنا متصل می‌شود. مقابل A در رشتهٔ الگو، U در رنا قرار می‌گیرد.'],
    promoter: ['راه‌انداز', 'راه‌انداز به رنابسپاراز کمک می‌کند محل نخستین نوکلئوتید برای آغاز رونویسی را پیدا کند. این حلقه فقط نشانگر ناحیه است، نه یک ساختار حلقوی واقعی.'],
    termination: ['پایان رونویسی', 'با رسیدن به توالی‌های ویژه، رنابسپاراز و رنای تازه‌ساخته‌شده از دنا جدا می‌شوند و دو رشتهٔ دنا دوباره به هم می‌پیوندند. حلقه فقط نشانگر ناحیه است.'],
    incoming: ['نوکلئوتید رنا', 'نوکلئوتید مکمل رشتهٔ الگو به نوکلئوتید قبلی رنا افزوده می‌شود.'],
  };
  const labels = [];
  function makeLabel(kind, text) {
    const button = document.createElement('button');
    button.className = 'me-label';
    button.type = 'button';
    button.textContent = text;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => inspect(kind, null, true));
    overlay.append(button);
    labels.push({ kind, button, point: new THREE.Vector3(), visible: true });
  }
  makeLabel('polymerase', 'رنابسپاراز');
  makeLabel('template', 'رشتهٔ الگو');
  makeLabel('rna', 'رنا');
  makeLabel('promoter', 'راه‌انداز');
  makeLabel('termination', 'توالی‌های ویژهٔ پایان');
  function inspect(kind, index = null, focus = false) {
    pause();
    selection = { kind, index };
    let description = descriptions[kind] || descriptions.dna;
    if (kind === 'base') {
      const pair = Math.floor(index / 2);
      const isTemplate = index % 2 === 1;
      const letter = isTemplate ? COMPLEMENT[codingAt(pair)] : codingAt(pair);
      description = [`نوکلئوتید ${letter} · ${isTemplate ? 'رشتهٔ الگو' : 'رشتهٔ دیگر'}`, isTemplate && pair >= FIRST && pair < FIRST + 6
        ? `در نمونهٔ کتاب، مقابل ${letter} در الگو، ${TRANSCRIPT[pair - FIRST]} در رنا قرار می‌گیرد.`
        : 'این نوکلئوتید بخشی از دنا است. توالی شش‌نوکلئوتیدیِ مشخص‌شده، نمونهٔ آموزشی کتاب است؛ بخش‌های پیرامونی صرفاً شماتیک‌اند.'];
    } else if (kind === 'rna-base') {
      description = [`نوکلئوتید ${TRANSCRIPT[index]} · رنا`, `مکمل نوکلئوتید ${TEMPLATE[index]} در رشتهٔ الگو است.${TRANSCRIPT[index] === 'U' ? ' در رنا مقابل A، نوکلئوتید U قرار می‌گیرد.' : ''}`];
    }
    inspectionTitle.textContent = description[0];
    inspectionText.textContent = description[1];
    inspection.hidden = false;
    for (const label of labels) label.button.setAttribute('aria-pressed', String(label.kind === kind));
    if (focus) setView(kind === 'termination' ? 'termination' : kind);
    dirty = true;
  }
  function clearInspection() {
    inspection.hidden = true;
    selection = null;
    selectionHalo.visible = false;
    for (const label of labels) label.button.setAttribute('aria-pressed', 'false');
    dirty = true;
  }
  closeInspection.addEventListener('click', () => {
    const selectedButton = labels.find((label) => label.kind === selection?.kind)?.button;
    clearInspection();
    (selectedButton || renderer?.domElement)?.focus();
  });

  const left = -(PAIRS - 1) * SPACING / 2;
  const right = -left;
  const backboneA = new THREE.Vector3();
  const backboneB = new THREE.Vector3();
  const endA = new THREE.Vector3();
  const endB = new THREE.Vector3();
  const rnaPositions = Array.from({ length: 6 }, () => new THREE.Vector3());
  const basePositions = Array.from({ length: PAIRS * 2 }, () => new THREE.Vector3());
  function openingAt(x) {
    const distance = Math.abs(x - enzymeX);
    return bubbleStrength * (1 - smooth(0.65, 3.25, distance));
  }
  function dnaPoint(x, strand, out) {
    const sign = strand === 0 ? 1 : -1;
    const phase = x * 0.73;
    const opening = openingAt(x);
    const helixY = Math.cos(phase) * 1.65 * sign;
    const helixZ = Math.sin(phase) * 1.65 * sign;
    return out.set(x, mix(helixY, sign * 2.25, opening), mix(helixZ, 0.15, opening));
  }
  function baseEnd(x, strand, out) {
    dnaPoint(x, strand, out);
    const opening = openingAt(x);
    out.y *= mix(0.12, 0.62, opening);
    out.z *= mix(0.12, 0.62, opening);
    return out;
  }
  function rnaPoint(t, out) {
    const count = sequenceAt(progress).length;
    const length = Math.max(0, count - 1) * 1.05;
    // Follow the enzyme continuously instead of jumping one base at each birth.
    // A lone nucleotide has no phantom backbone extending beyond it.
    const anchorX = enzymeX;
    const detach = smooth(0.88, 1, progress);
    return out.set(
      anchorX - t * length * 0.68 - detach * 0.7,
      -1.04 + Math.sin(t * Math.PI * 0.7) * (1.1 + count * 0.40) + detach * 3.4,
      0.52 + t * 1.4 + Math.sin(t * Math.PI) * 1.25 + detach * 1.8,
    );
  }
  function updateGeometry() {
    release = smooth(0.875, 1, progress);
    enzymeX = mix(SAMPLE_X[0], SAMPLE_X[5], clamp((progress - 0.155) / 0.655));
    enzymeX += smooth(0.81, 0.89, progress) * 1.3;
    bubbleStrength = smooth(0.055, 0.145, progress) * (1 - smooth(0.88, 0.97, progress));
    polymerase.position.set(enzymeX + release * 1.3, (1 - smooth(0, 0.075, progress)) * 6 + release * 5.3, -0.3 - release * 2.0);
    polymerase.rotation.set(release * -0.23, release * 0.2, (1 - smooth(0, 0.075, progress)) * -0.25 + release * 0.32);
    activeLight.position.set(enzymeX, 0, 2.5);
    activeLight.intensity = bubbleStrength * 10;
    for (let strand = 0; strand < 2; strand++) {
      for (let i = 0; i < backboneSegments; i++) {
        dnaPoint(mix(left, right, i / backboneSegments), strand, backboneA);
        dnaPoint(mix(left, right, (i + 1) / backboneSegments), strand, backboneB);
        putRod(backbones[strand], i, backboneA, backboneB, 0.105);
      }
      backbones[strand].instanceMatrix.needsUpdate = true;
    }
    for (let i = 0; i < PAIRS; i++) {
      const x = (i - (PAIRS - 1) / 2) * SPACING;
      const opening = openingAt(x);
      for (let strand = 0; strand < 2; strand++) {
        const index = i * 2 + strand;
        dnaPoint(x, strand, backboneA);
        baseEnd(x, strand, endA);
        putSphere(phosphates, index, backboneA, 0.18);
        putRod(bases, index, backboneA, endA, 0.12);
        putSphere(basesCaps, index, endA, 0.17);
        basePositions[index].copy(endA);
        if (i >= FIRST && i < FIRST + 6) {
          const sprite = dnaLetters[i - FIRST][strand];
          sprite.position.copy(endA);
          sprite.position.y += strand ? -0.36 : 0.36;
          sprite.position.z += 0.3;
          sprite.visible = view === 'sequence' || view === 'template' || view === 'bubble' || (opening > 0.65 && width > 620);
        }
      }
      baseEnd(x, 0, endA);
      baseEnd(x, 1, endB);
      for (let dash = 0; dash < 3; dash++) {
        if (opening > 0.3) hideInstance(hydrogen, i * 3 + dash);
        else {
          backboneA.lerpVectors(endA, endB, dash / 3 + 0.035);
          backboneB.lerpVectors(endA, endB, (dash + 0.68) / 3);
          putRod(hydrogen, i * 3 + dash, backboneA, backboneB, 0.024 * (1 - opening / 0.3));
        }
      }
    }
    const count = sequenceAt(progress).length;
    rnaLinks.count = count > 1 ? 80 : 0;
    if (count > 1) {
      for (let i = 0; i < 80; i++) {
        rnaPoint(i / 80, backboneA);
        rnaPoint((i + 1) / 80, backboneB);
        putRod(rnaLinks, i, backboneA, backboneB, 0.095);
      }
    }
    rnaBases.count = rnaBeads.count = rnaStems.count = count;
    for (let i = 0; i < 6; i++) {
      rnaLetters[i].visible = i < count;
      if (i >= count) continue;
      const t = count === 1 ? 0 : (count - 1 - i) / Math.max(1, count - 1);
      rnaPoint(t, backboneA);
      const growth = smooth(BIRTHS[i], BIRTHS[i] + 0.024, progress);
      putSphere(rnaBeads, i, backboneA, 0.17 * growth);
      endA.copy(backboneA).add(scratch.set(-0.15, -0.48, 0.36));
      putRod(rnaStems, i, backboneA, endA, 0.08 * growth);
      putSphere(rnaBases, i, endA, 0.22 * growth);
      rnaPositions[i].copy(endA);
      rnaLetters[i].position.copy(endA).add(scratch.set(0, -0.22, 0.35));
      rnaLetters[i].scale.setScalar(0.60 * growth);
    }
    const next = BIRTHS.findIndex((birth) => birth > progress);
    incoming.count = next >= 0 && progress > 0.11 ? 1 : 0;
    if (incoming.count) {
      const approach = smooth(BIRTHS[next] - 0.085, BIRTHS[next], progress);
      // A single complementary nucleotide arrives; no extra curriculum implied.
      scratch.set(enzymeX - 0.15 + 1.8 * (1 - approach), -1.52 - 3.2 * (1 - approach), 0.88 + 3.5 * (1 - approach));
      putSphere(incoming, 0, scratch, 0.22 * smooth(BIRTHS[next] - 0.09, BIRTHS[next] - 0.07, progress));
      incoming.setColorAt(0, color.setHex(COLORS[TRANSCRIPT[next]]));
      incoming.instanceColor.needsUpdate = true;
    }
    for (const mesh of [phosphates, bases, basesCaps, hydrogen, rnaBases, rnaStems, rnaLinks, rnaBeads, incoming]) mesh.instanceMatrix.needsUpdate = true;
    promoter.material.opacity = view === 'promoter' || progress < 0.2 ? 0.58 : 0.17;
    terminator.material.opacity = progress >= 0.8 ? 0.55 : 0.13;
    updateSelection();
    renderNeeded = true;
    dirty = false;
  }

  function updateSelection() {
    selectionHalo.visible = false;
    if (selection?.kind === 'base') {
      selectionHalo.position.copy(basePositions[selection.index]);
      selectionHalo.visible = true;
    } else if (selection?.kind === 'rna-base' && selection.index < sequenceAt(progress).length) {
      selectionHalo.position.copy(rnaPositions[selection.index]);
      selectionHalo.visible = true;
    }
    selectionHalo.quaternion.copy(camera.quaternion);
  }
  function cameraDestination() {
    const mobile = width / height < 1;
    const aspectCorrection = Math.max(1, 1.55 / (width / height));
    if (view === 'overview' || view === 'termination') {
      desiredTarget.set(0.5, view === 'termination' ? 1.8 : 0.65, 0);
      desiredPosition.set(1.5, 8.5, 34 * Math.min(aspectCorrection, 2.1));
      if (mobile) desiredPosition.set(1, 9, 52);
    } else if (view === 'promoter' || view === 'initiation') {
      desiredTarget.set(view === 'promoter' ? promoter.position.x : enzymeX - 1.5, 0.2, 0);
      desiredPosition.copy(desiredTarget).add(scratch.set(1.2, 6, mobile ? 25 : 19));
    } else if (view === 'rna') {
      rnaPoint(0.5, desiredTarget);
      desiredPosition.copy(desiredTarget).add(scratch.set(-1.5, 4.5, mobile ? 19 : 14));
    } else if (view === 'sequence' || view === 'template') {
      desiredTarget.set(0, -0.1, 0.6);
      desiredPosition.copy(desiredTarget).add(scratch.set(0, 1.3, mobile ? 26 : 20));
    } else {
      desiredTarget.set(enzymeX, 0.15, 0.3);
      desiredPosition.copy(desiredTarget).add(scratch.set(2.2, 5.3, mobile ? 23 : 17));
    }
  }
  function updateLabels() {
    const sampleEnd = SAMPLE_X[5];
    for (const label of labels) {
      if (label.kind === 'polymerase') label.point.copy(polymerase.position).add(scratch.set(0, 3.05, 0));
      if (label.kind === 'template') dnaPoint(sampleEnd + 4, 1, label.point).add(scratch.set(0, -1.05, 0));
      if (label.kind === 'rna') rnaPoint(0.8, label.point).add(scratch.set(-0.3, 0.9, 0));
      if (label.kind === 'promoter') label.point.set(promoter.position.x, 3, 0);
      if (label.kind === 'termination') label.point.set(terminator.position.x + 1.4, 2.8, 0);
      label.visible = label.kind !== 'rna' || sequenceAt(progress).length > 0;
      if (label.kind === 'termination') label.visible = progress >= 0.76 || view === 'termination';
      if (label.kind === 'promoter') label.visible = progress < 0.25 || view === 'promoter';
      projected.copy(label.point).project(camera);
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      const visible = label.visible && projected.z > -1 && projected.z < 1 && x > 12 && x < width - 12 && y > 45 && y < height - 45;
      label.button.hidden = !visible;
      if (visible) {
        const halfWidth = label.button.offsetWidth / 2;
        const safeX = clamp(x, halfWidth + 8, width - halfWidth - 8);
        label.button.style.transform = `translate(${safeX}px,${y}px) translate(-50%,-100%)`;
      }
    }
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pickables = [basesCaps, bases, rnaBases, rnaLinks, rnaBeads, ...backbones, phosphates, promoter, terminator, incoming, ...polymerase.children];
  let down = null;
  function pointerDown(event) {
    if (!event.isPrimary || event.button !== 0) { down = null; return; }
    down = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }
  function pointerCancel() { down = null; }
  function pointerUp(event) {
    if (!down || event.pointerId !== down.id || Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6) { down = null; return; }
    down = null;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    // Instanced bounds must track the deforming bubble and growing RNA.
    if (dirty) updateGeometry();
    for (const mesh of pickables) {
      if (mesh.isInstancedMesh) mesh.computeBoundingSphere();
    }
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer, camera);
    const letters = [...dnaLetters.flat(), ...rnaLetters].filter((sprite) => sprite.visible);
    const letterHit = raycaster.intersectObjects(letters, false)[0];
    const hit = letterHit || raycaster.intersectObjects(pickables, false)[0];
    if (hit) inspect(hit.object.userData.kind, hit.object.userData.index ?? hit.instanceId ?? null);
    else clearInspection();
  }
  function keyboard(event) {
    if (!controls) return;
    const allowed = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '0', 'Escape'];
    if (!allowed.includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Escape') { clearInspection(); return; }
    if (event.key === '0') { setView('overview'); return; }
    userCamera = true;
    const offset = camera.position.clone().sub(controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    if (event.key === 'ArrowLeft') spherical.theta -= 0.1;
    if (event.key === 'ArrowRight') spherical.theta += 0.1;
    if (event.key === 'ArrowUp') spherical.phi -= 0.1;
    if (event.key === 'ArrowDown') spherical.phi += 0.1;
    if (event.key === '-' ) spherical.radius *= 1.1;
    if (event.key === '+' || event.key === '=') spherical.radius /= 1.1;
    spherical.phi = clamp(spherical.phi, controls.minPolarAngle, controls.maxPolarAngle);
    spherical.radius = clamp(spherical.radius, controls.minDistance, controls.maxDistance);
    camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
    controls.update();
  }
  function orbitChange() { renderNeeded = true; }
  function orbitStart() { dragging = true; userCamera = true; }
  function orbitEnd() { dragging = false; }
  function lost(event) {
    event.preventDefault();
    contextLost = true;
    pause();
    displayFailure('ارتباط با پردازندهٔ گرافیکی قطع شد. در صورت بازیابی، مدل دوباره نمایش داده می‌شود. متن و مراحل آموزشی همچنان در دسترس‌اند.');
  }
  function restored() {
    contextLost = false;
    failureElement?.remove(); failureElement = null;
    overlay.hidden = false;
    dirty = true;
  }
  if (renderer) {
    renderer.domElement.addEventListener('pointerdown', pointerDown);
    renderer.domElement.addEventListener('pointerup', pointerUp);
    renderer.domElement.addEventListener('pointercancel', pointerCancel);
    controls.addEventListener('change', orbitChange);
    renderer.domElement.addEventListener('keydown', keyboard);
    renderer.domElement.addEventListener('webglcontextlost', lost);
    renderer.domElement.addEventListener('webglcontextrestored', restored);
    controls.addEventListener('start', orbitStart);
    controls.addEventListener('end', orbitEnd);
  }
  function resize() {
    width = Math.max(host.clientWidth, 1);
    height = Math.max(host.clientHeight, 340);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer?.setSize(width, height, false);
    dirty = true;
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const intersectionObserver = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; lastTime = 0; });
  intersectionObserver.observe(host);
  function visibility() { lastTime = 0; }
  document.addEventListener('visibilitychange', visibility);
  function motionChange(event) { reducedMotion = event.matches; if (reducedMotion) pause(); }
  reducedQuery.addEventListener('change', motionChange);

  let slowFrames = 0;
  let measuredFrames = 0;
  function frame(now) {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    if (!isVisible || document.hidden) { lastTime = 0; return; }
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.06) : 0;
    lastTime = now;
    if (playing) {
      const oldStage = stageAt(progress), oldSequence = sequenceAt(progress);
      progress = Math.min(1, progress + dt / 42);
      dirty = true;
      if (progress === 1) playing = false;
      if (now - lastNotification > 75 || oldStage !== stageAt(progress) || oldSequence !== sequenceAt(progress) || !playing) {
        lastNotification = now;
        notify();
      }
    }
    if (failed || contextLost) return;
    if (dirty) updateGeometry();
    cameraDestination();
    if (!userCamera && !dragging) {
      const moving = camera.position.distanceToSquared(desiredPosition) > 0.000001 || controls.target.distanceToSquared(desiredTarget) > 0.000001;
      if (moving) {
        const blend = reducedMotion ? 1 : 1 - Math.exp(-dt * 4.2);
        camera.position.lerp(desiredPosition, blend);
        controls.target.lerp(desiredTarget, blend);
        renderNeeded = true;
      }
    }
    controls.update();
    if (!renderNeeded) return;
    renderNeeded = false;
    updateSelection();
    updateLabels();
    renderer.render(scene, camera);
    // Sustained slow rendering reduces only pixel density, not biology detail.
    // Ignore tab suspension and deliberate low-frequency sampling.
    if (dt > 0 && dt < 0.06) {
      measuredFrames++;
      if (dt > 0.029) slowFrames++;
      if (measuredFrames >= 180) {
        if (slowFrames > 100 && renderer.getPixelRatio() > 1) {
          renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.25));
          renderer.setSize(width, height, false);
        }
        measuredFrames = slowFrames = 0;
      }
    }
  }
  function setProgress(value) {
    const numeric = Number(value);
    if (disposed || !Number.isFinite(numeric)) return;
    progress = clamp(numeric);
    if (progress === 1) playing = false;
    dirty = true;
    notify();
  }
  function play() {
    if (disposed || contextLost) return;
    if (progress >= 1) progress = 0;
    playing = true;
    dirty = true;
    lastTime = 0;
    notify();
  }
  function pause() { if (disposed || !playing) return; playing = false; notify(); }
  function reset() {
    if (disposed) return;
    playing = false; progress = 0; dirty = true;
    clearInspection(); setView('overview'); notify();
  }
  function setView(mode) {
    if (disposed) return;
    const aliases = { focus: 'bubble', closeup: 'bubble', close: 'bubble', enzyme: 'polymerase', dna: 'overview', default: 'overview', guided: 'elongation', coding: 'sequence', 'base-pair': 'sequence' };
    const next = aliases[mode] || mode;
    if (!['overview', 'initiation', 'elongation', 'termination', 'polymerase', 'bubble', 'template', 'rna', 'promoter', 'sequence'].includes(next)) return;
    view = next;
    userCamera = false;
    dirty = true;
    if (controls) {
      // Flush damping momentum before starting a directed camera move.
      controls.enableDamping = false;
      controls.update();
      controls.enableDamping = true;
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true; playing = false;
    cancelAnimationFrame(raf);
    resizeObserver.disconnect(); intersectionObserver.disconnect();
    document.removeEventListener('visibilitychange', visibility);
    reducedQuery.removeEventListener('change', motionChange);
    if (renderer) {
      renderer.domElement.removeEventListener('pointerdown', pointerDown);
      renderer.domElement.removeEventListener('pointerup', pointerUp);
      renderer.domElement.removeEventListener('pointercancel', pointerCancel);
      controls.removeEventListener('change', orbitChange);
      renderer.domElement.removeEventListener('keydown', keyboard);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      renderer.domElement.removeEventListener('webglcontextrestored', restored);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
    for (const resource of resources) resource.dispose();
    resources.clear(); scene.clear();
    style.remove(); overlay.remove(); failureElement?.remove();
    if (previousAttribute === null) host.removeAttribute('data-molecular-engine');
    else host.setAttribute('data-molecular-engine', previousAttribute);
  }
  if (renderer) {
    updateGeometry();
    cameraDestination();
    camera.position.copy(desiredPosition);
    controls.target.copy(desiredTarget);
    controls.update();
  }
  // Queue initial delivery: integration can assign its returned engine first.
  queueMicrotask(notify);
  raf = requestAnimationFrame(frame);
  return { setProgress, play, pause, reset, getState: state, setView, dispose };
}
