import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Pause, Play, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import foundersDesignTable from '../assets/images/founders_design_table_1792166121676.jpg';
import festivalBeforeDusk from '../assets/images/festival-01-before-dusk.jpg';
import festivalDiwaliNight from '../assets/images/festival-02-diwali-night.jpg';
import festivalSharedFlame from '../assets/images/festival-03-shared-flame.jpg';
import festivalDawnCleanup from '../assets/images/festival-04-dawn-cleanup.jpg';
import workshopPotteryCircle from '../assets/images/workshop-01-pottery-circle.jpg';
import workshopHandsAtWheel from '../assets/images/workshop-02-hands-at-wheel.jpg';
import workshopDryingBowls from '../assets/images/workshop-03-drying-bowls.jpg';
import fitnessMatsAtDawn from '../assets/images/fitness-01-mats-at-dawn.jpg';
import fitnessBacklitYoga from '../assets/images/fitness-02-backlit-yoga.jpg';
import fitnessCoffeeAfterYoga from '../assets/images/fitness-03-coffee-after-yoga.jpg';
import fitnessSundayBadminton from '../assets/images/fitness-04-sunday-badminton.jpg';
import familyWeekendSetup from '../assets/images/family-weekend-01-setup.jpg';
import familyWeekendMovie from '../assets/images/family-weekend-02-movie-night.jpg';
import familyWeekendDetail from '../assets/images/family-weekend-03-shared-moment.jpg';
import familyWeekendMorning from '../assets/images/family-weekend-04-morning-after.jpg';
import foundersAlt from '../assets/images/ourway-founders-02.jpg';
import foundersAltTwo from '../assets/images/ourway-founders-03.jpg';

const finishOptions = {
  Paint: [
    { name: 'Warm chalk', color: '#DCD4C4' },
    { name: 'Soft olive', color: '#B5B7A0' },
    { name: 'Pale clay', color: '#C9A99A' },
    { name: 'Quiet blue', color: '#A8B2B2' },
    { name: 'Deep evergreen', color: '#52665B' },
  ],
  Flooring: [
    { name: 'Natural oak', color: '#A9805D' },
    { name: 'Pale oak', color: '#CAB99C' },
    { name: 'Honey oak', color: '#9B704C' },
    { name: 'Smoked oak', color: '#745841' },
    { name: 'Dark walnut', color: '#574437' },
  ],
};

const roomMoods = [
  { name: 'Morning light', wall: '#DCD4C4', floor: '#A9805D' },
  { name: 'Garden hour', wall: '#B5B7A0', floor: '#A9805D' },
  { name: 'Clay evening', wall: '#C9A99A', floor: '#745841' },
];

const roomViews = {
  room: { name: 'The room', number: '01', camera: [7.2, 5.4, 8.6] as [number, number, number], target: [0, 1.35, -0.25] as [number, number, number] },
  garden: { name: 'The garden', number: '02', camera: [1.15, 4.25, 9.3] as [number, number, number], target: [0, 1.62, -1.75] as [number, number, number] },
  lounge: { name: 'The lounge', number: '03', camera: [8.7, 4.15, 5.2] as [number, number, number], target: [-0.55, 1.05, -0.45] as [number, number, number] },
};
type RoomView = keyof typeof roomViews;

const RoomVisualizer: React.FC<{ wall: string; floor: string; autoRotate: boolean; view: RoomView; onAutoRotateChange: (value: boolean) => void; onViewChange: (value: RoomView) => void }> = ({ wall, floor, autoRotate, view, onAutoRotateChange, onViewChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const invalidateRef = useRef<(() => void) | null>(null);
  const materialsRef = useRef<Record<'wall' | 'floor', THREE.Material[]>>({ wall: [], floor: [] });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    } catch (error) {
      console.error('WebGL is unavailable for the room visualizer.', error);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#d9d1c1');
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(7.2, 5.4, 8.6);
    camera.lookAt(0, 1.35, -0.25);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.autoRotate = autoRotate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotateSpeed = 0.24;
    controls.enablePan = false;
    controls.minDistance = 7.2;
    controls.maxDistance = 13;
    controls.minPolarAngle = 0.72;
    controls.maxPolarAngle = 1.32;
    controls.target.set(0, 1.35, -0.25);
    controls.saveState();
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight('#fffaf0', '#6c6253', 1.75));
    scene.add(new THREE.AmbientLight('#f4eee2', 0.62));
    const sun = new THREE.DirectionalLight('#fff2dc', 2.8);
    sun.position.set(-4.5, 7.5, 4.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -5;
    sun.shadow.camera.right = 5;
    sun.shadow.camera.top = 6;
    sun.shadow.camera.bottom = -4;
    sun.shadow.bias = -0.00018;
    scene.add(sun);
    const fill = new THREE.DirectionalLight('#e7ebdf', 0.95);
    fill.position.set(4.5, 3.5, -3.5);
    scene.add(fill);

    const roleMaterials: Record<'wall' | 'floor', THREE.Material[]> = { wall: [], floor: [] };
    const surfaceTexture = (kind: 'plaster' | 'oak' | 'linen') => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const context = canvas.getContext('2d');
      if (context) {
        context.fillStyle = '#f4f1e9';
        context.fillRect(0, 0, 512, 512);
        if (kind === 'oak') {
          for (let i = 0; i < 175; i++) {
            const y = Math.random() * 512;
            context.strokeStyle = i % 3 === 0 ? 'rgba(111,75,46,.15)' : 'rgba(145,111,75,.09)';
            context.lineWidth = 0.4 + Math.random() * 1.4;
            context.beginPath();
            context.moveTo(0, y);
            context.bezierCurveTo(150, y + Math.random() * 5 - 2.5, 350, y + Math.random() * 5 - 2.5, 512, y + Math.random() * 5 - 2.5);
            context.stroke();
          }
          for (let i = 0; i < 7; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            context.strokeStyle = 'rgba(119,83,53,.08)';
            context.lineWidth = 2 + Math.random() * 2;
            context.beginPath(); context.ellipse(x, y, 5 + Math.random() * 9, 2, 0, 0, Math.PI * 2); context.stroke();
          }
        } else if (kind === 'linen') {
          for (let i = 0; i < 512; i += 4) {
            context.strokeStyle = i % 8 === 0 ? 'rgba(98,83,68,.09)' : 'rgba(255,255,255,.24)';
            context.lineWidth = 1;
            context.beginPath(); context.moveTo(i, 0); context.lineTo(i + 2, 512); context.stroke();
            context.beginPath(); context.moveTo(0, i); context.lineTo(512, i + 2); context.stroke();
          }
        } else {
          for (let i = 0; i < 5200; i++) {
            const shade = i % 2 ? 'rgba(119,107,91,.035)' : 'rgba(255,255,255,.07)';
            context.fillStyle = shade;
            context.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 2, 1 + Math.random() * 2);
          }
        }
      }
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      return texture;
    };
    const plasterTexture = surfaceTexture('plaster');
    const oakTexture = surfaceTexture('oak');
    const linenTexture = surfaceTexture('linen');
    const makeMaterial = (color: string, roughness = 0.82, metalness = 0, map?: THREE.Texture, bumpMap?: THREE.Texture) =>
      new THREE.MeshPhysicalMaterial({ color, roughness, metalness, map, bumpMap, bumpScale: bumpMap ? 0.018 : 0, clearcoat: roughness < 0.7 ? 0.12 : 0.025, clearcoatRoughness: 0.7 });
    const plasterMaterial = makeMaterial('#DCD4C4', 0.94, 0, plasterTexture, plasterTexture);
    const oakMaterial = makeMaterial('#A9805D', 0.72, 0, oakTexture, oakTexture);
    const linenMaterial = makeMaterial('#9d8b73', 0.98, 0, linenTexture, linenTexture);
    const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, position: [number, number, number], role?: 'wall' | 'floor', rotation?: [number, number, number]) => {
      const object = new THREE.Mesh(geometry, material);
      object.position.set(...position);
      if (rotation) object.rotation.set(...rotation);
      object.castShadow = true;
      object.receiveShadow = true;
      if (role === 'wall' || role === 'floor') {
        object.userData.finishRole = role;
        roleMaterials[role].push(material);
      }
      scene.add(object);
      return object;
    };
    const box = (size: [number, number, number], position: [number, number, number], color: string | THREE.Material, role?: 'wall' | 'floor', round = 0.025) => {
      const geometry = round > 0
        ? new RoundedBoxGeometry(...size, 3, Math.min(round, size[0] / 4, size[1] / 4, size[2] / 4))
        : new THREE.BoxGeometry(...size);
      return mesh(geometry, typeof color === 'string' ? makeMaterial(color) : color, position, role);
    };
    const cylinder = (top: number, bottom: number, height: number, position: [number, number, number], color: string) =>
      mesh(new THREE.CylinderGeometry(top, bottom, height, 28), makeMaterial(color, 0.58), position);

    // Rebuilt as a simple, legible room vignette: two painted walls and a fully visible floor.
    box([7.2, 0.14, 6.2], [0, -0.08, 0], oakMaterial, 'floor', 0);
    box([1.48, 3.7, 0.15], [-2.86, 1.78, -3.02], plasterMaterial, 'wall', 0);
    box([1.38, 3.7, 0.15], [2.91, 1.78, -3.02], plasterMaterial, 'wall', 0);
    box([4.34, 0.58, 0.15], [0.05, 0.39, -3.02], plasterMaterial, 'wall', 0);
    box([4.34, 0.4, 0.15], [0.05, 3.5, -3.02], plasterMaterial, 'wall', 0);
    box([0.15, 3.7, 6.05], [-3.52, 1.78, 0], plasterMaterial, 'wall', 0);
    box([7.2, 0.13, 0.2], [0, 0.04, -2.9], '#B6A990', undefined, 0);
    box([0.2, 0.13, 6.05], [-3.4, 0.04, 0], '#B6A990', undefined, 0);

    // A small 3D courtyard sits beyond the open window, so the view has real depth.
    const outdoorGround = makeMaterial('#647552', 0.97);
    const outdoorStone = makeMaterial('#b4a991', 0.92, 0, plasterTexture, plasterTexture);
    const outdoorWall = makeMaterial('#d2c8b5', 0.92, 0, plasterTexture, plasterTexture);
    box([7, 0.16, 5.5], [0, -0.04, -5.85], outdoorGround, undefined, 0);
    box([7, 3.4, 0.18], [0, 1.62, -7.75], outdoorWall, undefined, 0);
    box([7.1, 0.16, 5.4], [0, 3.35, -5.9], '#c8bda9', undefined, 0);
    // A quiet path runs through the courtyard, with irregular limestone stepping stones.
    for (let i = 0; i < 7; i++) {
      const stone = box([0.52, 0.035, 0.6], [-0.35 + (i % 2) * 0.42, 0.055, -4.35 - i * 0.38], outdoorStone, undefined, 0.025);
      stone.rotation.y = (i % 2 ? -1 : 1) * 0.035;
    }
    const foliageA = makeMaterial('#60765e', 0.95);
    const foliageB = makeMaterial('#93a17c', 0.94);
    const foliageC = makeMaterial('#788b69', 0.95);
    const bark = makeMaterial('#77634d', 0.98);
    // Courtyard trees are modeled from trunks, branches, and clustered leaf masses.
    // Everything beyond the window is geometry: no image or skybox texture.
    const makeCourtyardTree = (x: number, z: number, scale: number) => {
      const trunk = mesh(new THREE.CylinderGeometry(0.09 * scale, 0.15 * scale, 2.25 * scale, 9), bark, [x, 1.08 * scale, z]);
      trunk.rotation.z = -0.06;
      for (let branch = 0; branch < 4; branch++) {
        const direction = branch * Math.PI * 0.5 + 0.35;
        const limb = mesh(new THREE.CylinderGeometry(0.025 * scale, 0.055 * scale, 0.9 * scale, 7), bark,
          [x + Math.cos(direction) * 0.28 * scale, 1.72 * scale, z + Math.sin(direction) * 0.22 * scale]);
        limb.rotation.z = Math.cos(direction) * -0.52;
        limb.rotation.x = Math.sin(direction) * 0.42;
      }
      for (let leaf = 0; leaf < 20; leaf++) {
        const angle = leaf * 2.399;
        const ring = 0.28 + (leaf % 5) * 0.14;
        const crown = mesh(new THREE.SphereGeometry((0.3 + (leaf % 3) * 0.035) * scale, 18, 12),
          [foliageA, foliageB, foliageC][leaf % 3],
          [x + Math.cos(angle) * ring * scale, (2.32 + (leaf % 4) * 0.15) * scale, z + Math.sin(angle) * ring * scale]);
        crown.scale.set(1.18, 0.88, 1.06);
      }
    };
    makeCourtyardTree(-2.85, -6.05, 0.9);
    makeCourtyardTree(2.9, -6.45, 1.02);
    for (let i = 0; i < 9; i++) {
      const x = -3.0 + i * 0.74;
      const shrub = mesh(new THREE.SphereGeometry(0.32 + (i % 3) * 0.045, 16, 12), i % 2 ? foliageA : foliageC,
        [x, 0.25, -5.55 - (i % 2) * 0.24]);
      shrub.scale.set(1.25, 0.8, 0.78);
    }
    // A pair of low planters anchors the window view and gives the courtyard depth.
    for (const x of [-1.85, 1.82]) {
      cylinder(0.28, 0.36, 0.42, [x, 0.23, -4.95], '#a89071');
      for (let leaf = 0; leaf < 7; leaf++) {
        const angle = leaf * Math.PI * 2 / 7;
        const stem = mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.72 + (leaf % 3) * 0.08, 7), bark,
          [x + Math.cos(angle) * 0.16, 0.82, -4.95 + Math.sin(angle) * 0.14]);
        stem.rotation.z = Math.cos(angle) * 0.22;
        const leafMesh = mesh(new THREE.SphereGeometry(0.19, 16, 12), leaf % 2 ? foliageA : foliageB,
          [x + Math.cos(angle) * 0.32, 1.08 + (leaf % 3) * 0.1, -4.95 + Math.sin(angle) * 0.28]);
        leafMesh.scale.set(0.62, 1.45, 0.42);
      }
    }
    const windowFrame = '#514D43';
    box([4.34, 0.075, 0.13], [0.05, 0.68, -2.9], windowFrame, undefined, 0);
    box([4.34, 0.075, 0.13], [0.05, 3.4, -2.9], windowFrame, undefined, 0);
    box([0.075, 2.72, 0.13], [-2.4, 2.04, -2.9], windowFrame, undefined, 0);
    box([0.075, 2.72, 0.13], [2.0, 2.04, -2.9], windowFrame, undefined, 0);
    box([0.055, 2.58, 0.14], [0.05, 2.04, -2.88], '#625C50', undefined, 0);
    const glassMaterial = new THREE.MeshPhysicalMaterial({ color: '#E6ECE2', transparent: true, opacity: 0.11, roughness: 0.18, metalness: 0.08, side: THREE.DoubleSide, depthWrite: false });
    for (const x of [-1.65, -0.78, 0.83, 1.59]) {
      const pane = mesh(new THREE.PlaneGeometry(0.8, 2.5), glassMaterial, [x, 2.04, -2.955]);
      pane.castShadow = false;
    }
    const curtain = makeMaterial('#E7DFD1', 0.96, 0, linenTexture, linenTexture);
    // Quietly pleated linen panels soften the window without blocking the garden view.
    for (const side of [-1, 1]) {
      for (let fold = 0; fold < 9; fold++) {
        const x = side < 0 ? -2.36 + fold * 0.055 : 2.02 + fold * 0.055;
        const panel = box([0.075, 2.63, 0.045], [x, 2.04, -2.69 + (fold % 2) * 0.035], curtain, undefined, 0.018);
        panel.castShadow = false;
      }
    }
    box([4.58, 0.045, 0.055], [0.05, 3.47, -2.67], '#806E56', undefined, 0.02);

    // Long seams and alternating grain values make the selected floor finish read clearly.
    const plankMaterial = oakMaterial;
    for (let i = 0; i < 12; i++) {
      const plank = mesh(new THREE.BoxGeometry(7.08, 0.012, 0.5), plankMaterial, [0, 0.002, -2.72 + i * 0.51], 'floor');
      plank.castShadow = false;
    }
    const floorSeams = new THREE.MeshStandardMaterial({ color: '#473B30', roughness: 1, transparent: true, opacity: 0.24 });
    for (let i = 0; i < 11; i++) mesh(new THREE.BoxGeometry(7.08, 0.003, 0.012), floorSeams, [0, 0.012, -2.465 + i * 0.51]);
    for (let row = 0; row < 12; row++) {
      const joints = row % 2 === 0 ? [-2.38, 0.16] : [-1.14, 1.42];
      joints.forEach((x) => mesh(new THREE.BoxGeometry(0.012, 0.003, 0.49), floorSeams, [x, 0.013, -2.72 + row * 0.51]));
    }
    const rugMaterial = makeMaterial('#C7B99F', 1, 0, linenTexture, linenTexture);
    box([5.1, 0.04, 2.55], [0.1, 0.035, 0.1], rugMaterial, undefined, 0.06);
    const rugLine = new THREE.MeshStandardMaterial({ color: '#d5c8ae', roughness: 1, transparent: true, opacity: 0.12 });
    for (let i = 0; i < 8; i++) {
      const line = mesh(new THREE.BoxGeometry(5.12, 0.003, 0.006), rugLine, [0.08, 0.061, -0.98 + i * 0.31]);
      line.castShadow = false;
    }

    // Tailored sofa: floating timber base, soft seat modules and individual back cushions.
    const sofaBase = makeMaterial('#735D47', 0.72, 0, oakTexture, oakTexture);
    const sofaFabric = makeMaterial('#D6CCBB', 0.98, 0, linenTexture, linenTexture);
    const sofaSeam = makeMaterial('#B8AA96', 0.98);
    box([2.74, 0.25, 0.98], [-0.28, 0.31, -0.48], sofaBase, undefined, 0.12);
    box([2.68, 0.66, 0.25], [-0.28, 0.83, -0.88], sofaFabric, undefined, 0.12);
    box([0.34, 0.65, 0.96], [-1.47, 0.68, -0.45], sofaFabric, undefined, 0.12);
    box([0.34, 0.65, 0.96], [0.91, 0.68, -0.45], sofaFabric, undefined, 0.12);
    for (const x of [-1.02, -0.28, 0.46]) {
      box([0.7, 0.2, 0.72], [x, 0.59, -0.29], sofaFabric, undefined, 0.085);
      const frontSeam = mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 20, Math.PI), sofaSeam, [x, 0.69, 0.075], undefined, [0, Math.PI, 0]);
      frontSeam.scale.set(4.8, 0.7, 1);
      frontSeam.castShadow = false;
    }
    for (const x of [-1.04, -0.28, 0.48]) {
      box([0.72, 0.55, 0.2], [x, 0.94, -0.75], sofaFabric, undefined, 0.095);
      box([0.58, 0.018, 0.012], [x, 1.03, -0.635], sofaSeam, undefined, 0.008).castShadow = false;
    }
    for (const x of [-1.3, 0.74]) for (const z of [-0.12, -0.82]) cylinder(0.035, 0.045, 0.25, [x, 0.14, z], '#4A4035');
    const olivePillow = box([0.5, 0.43, 0.17], [-0.97, 1.06, -0.65], '#78816e', undefined, 0.13);
    olivePillow.rotation.z = -0.14;
    const burgundyPillow = box([0.5, 0.43, 0.17], [0.42, 1.06, -0.65], '#713644', undefined, 0.13);
    burgundyPillow.rotation.z = 0.14;
    const sofaThrow = box([0.42, 0.07, 0.68], [0.68, 1.08, -0.53], makeMaterial('#B7AA96', 1, 0, linenTexture, linenTexture), undefined, 0.045);
    sofaThrow.rotation.z = -0.18;

    // Side table, coffee table, ceramic vase, and soft accent objects.
    box([1.56, 0.13, 0.84], [0.05, 0.53, 1.12], '#806044', undefined, 0.08);
    for (const x of [-0.53, 0.63]) for (const z of [0.84, 1.4]) cylinder(0.028, 0.038, 0.47, [x, 0.28, z], '#554b40');
    cylinder(0.13, 0.17, 0.33, [-0.56, 0.77, 1.06], '#d0c2a9');
    const flowers = makeMaterial('#9d745d');
    for (let i = 0; i < 5; i++) {
      const bloom = mesh(new THREE.SphereGeometry(0.07, 10, 8), flowers, [-0.56 + Math.sin(i * 2) * 0.15, 1.1 + (i % 3) * 0.05, 1.06 + Math.cos(i * 2) * 0.12]);
      bloom.scale.y = 1.5;
    }
    // Reading chair and low console in the daylight.
    box([0.86, 0.18, 0.76], [2.1, 0.38, 0.91], '#80664d', undefined, 0.1);
    box([0.86, 0.64, 0.18], [2.1, 0.8, 0.55], linenMaterial, undefined, 0.1);
    box([0.15, 0.68, 0.66], [1.74, 0.69, 0.87], '#80664d', undefined, 0.07);
    box([0.15, 0.68, 0.66], [2.46, 0.69, 0.87], '#80664d', undefined, 0.07);

    // Warm brass floor lamp and a leafy indoor planter.
    cylinder(0.035, 0.052, 2.1, [2.92, 1.05, -0.66], '#8c7653');
    cylinder(0.34, 0.2, 0.38, [2.92, 2.25, -0.66], '#b3945f');
    cylinder(0.27, 0.37, 0.54, [-3.02, 0.31, -0.08], '#a48c6f');
    const stemMaterial = makeMaterial('#526b50');
    for (let i = 0; i < 8; i++) {
      const stem = mesh(new THREE.CylinderGeometry(0.014, 0.023, 0.95 + (i % 3) * 0.15, 8), stemMaterial,
        [-3.02 + Math.sin(i * 2.2) * 0.22, 1.06 + (i % 3) * 0.06, -0.08 + Math.cos(i * 2.1) * 0.16]);
      stem.rotation.z = Math.sin(i * 1.2) * 0.32;
      const leaf = mesh(new THREE.SphereGeometry(0.17, 12, 9), i % 2 ? foliageA : foliageB, [stem.position.x + Math.sin(i * 2.1) * 0.24, 1.44 + (i % 3) * 0.14, stem.position.z]);
      leaf.scale.set(1.4, 0.58, 0.45);
    }

    // A framed art piece, console, and a visible finish detail.
    box([0.86, 1.14, 0.07], [2.7, 2.3, -2.9], '#80684f');
    box([0.72, 1.0, 0.035], [2.7, 2.3, -2.85], '#d9cdb8');
    const artEarth = makeMaterial('#9B6B56', 0.92);
    const artOlive = makeMaterial('#78816E', 0.94);
    const artCircle = mesh(new THREE.CircleGeometry(0.19, 40), artEarth, [2.62, 2.35, -2.824]);
    artCircle.castShadow = false;
    const artLeaf = mesh(new THREE.SphereGeometry(0.14, 24, 16), artOlive, [2.79, 2.48, -2.816]);
    artLeaf.scale.set(0.52, 1.75, 0.16);
    artLeaf.rotation.z = -0.52;
    artLeaf.castShadow = false;
    box([1.12, 0.62, 0.36], [2.68, 0.39, -2.57], '#80664d', undefined, 0.035);
    box([0.16, 0.24, 0.05], [3.2, 1.12, -2.86], '#c4b89f');
    box([0.05, 0.12, 0.025], [3.2, 1.12, -2.82], '#a99572');

    materialsRef.current = roleMaterials;
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      invalidateRef.current?.();
    };
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    let visible = true;
    let dirty = true;
    let frame = 0;
    const invalidate = () => { dirty = true; };
    invalidateRef.current = invalidate;
    controls.addEventListener('change', invalidate);
    const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) invalidate(); });
    visibilityObserver.observe(canvas);
    const draw = () => {
      frame = requestAnimationFrame(draw);
      if (!visible || (!dirty && !controls.autoRotate)) return;
      controls.update();
      renderer.render(scene, camera);
      dirty = false;
    };
    resize();
    draw();

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      controls.dispose();
      controlsRef.current = null;
      cameraRef.current = null;
      invalidateRef.current = null;
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose());
        }
      });
      plasterTexture.dispose();
      oakTexture.dispose();
      linenTexture.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const controls = controlsRef.current;
    const camera = cameraRef.current;
    if (!controls || !camera) return;
    const destination = roomViews[view];
    const fromPosition = camera.position.clone();
    const fromTarget = controls.target.clone();
    const toPosition = new THREE.Vector3(...destination.camera);
    const toTarget = new THREE.Vector3(...destination.target);
    const startTime = performance.now();
    let animationFrame = 0;
    const moveCamera = (now: number) => {
      const progress = Math.min((now - startTime) / 760, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      camera.position.copy(fromPosition).lerp(toPosition, eased);
      controls.target.copy(fromTarget).lerp(toTarget, eased);
      controls.update();
      invalidateRef.current?.();
      if (progress < 1) animationFrame = requestAnimationFrame(moveCamera);
    };
    animationFrame = requestAnimationFrame(moveCamera);
    return () => cancelAnimationFrame(animationFrame);
  }, [view]);

  useEffect(() => {
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    invalidateRef.current?.();
  }, [autoRotate]);

  useEffect(() => {
    const colors: Record<'wall' | 'floor', string> = { wall, floor };
    const startColors = new Map<THREE.Material, THREE.Color>();
    const targetColors = new Map<THREE.Material, THREE.Color>();
    (['wall', 'floor'] as const).forEach((role) => {
      materialsRef.current[role].forEach((material) => {
        if ('color' in material && material.color instanceof THREE.Color) {
          startColors.set(material, material.color.clone());
          targetColors.set(material, new THREE.Color(colors[role]));
        }
      });
    });
    const startTime = performance.now();
    let animationFrame = 0;
    const animateFinish = (now: number) => {
      const progress = Math.min((now - startTime) / 420, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      targetColors.forEach((target, material) => {
        const color = (material as THREE.MeshStandardMaterial).color;
        color.copy(startColors.get(material) ?? color).lerp(target, eased);
      });
      invalidateRef.current?.();
      if (progress < 1) animationFrame = requestAnimationFrame(animateFinish);
    };
    animationFrame = requestAnimationFrame(animateFinish);
    return () => cancelAnimationFrame(animationFrame);
  }, [wall, floor]);

  return (
    <div className="absolute inset-0">
      <canvas ref={canvasRef} className="h-full w-full touch-none cursor-grab active:cursor-grabbing" aria-label="Interactive 3D room. Drag to explore, then customize wall paint and flooring." />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#322d25]/15 to-transparent" />
      <div className="absolute left-5 top-5 flex items-center gap-2 font-accent text-[9px] uppercase tracking-[.2em] text-[#59212C]"><span className="h-1.5 w-1.5 rounded-full bg-[#75856D] shadow-[0_0_0_3px_rgba(117,133,109,.14)]" /> Make / room study</div>
      <span className="absolute bottom-4 left-5 font-accent text-[8px] uppercase tracking-[.16em] text-[#59212C]/75">Drag to explore · scroll to zoom</span>
      <button type="button" onClick={() => onAutoRotateChange(!autoRotate)} className="absolute right-[4.35rem] top-5 flex min-h-10 items-center gap-2 text-[#59212C] transition hover:text-[#7C3945] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59212C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#ded5c5]" aria-label={autoRotate ? 'Pause the slow room view' : 'Start the slow room view'} title={autoRotate ? 'Pause room motion' : 'Start room motion'}>
        {autoRotate ? <Pause className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" /> : <Play className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />}
        <span className="font-accent text-[8px] uppercase tracking-[.13em]">{autoRotate ? 'Pause view' : 'Slow view'}</span>
      </button>
      <button type="button" onClick={() => { onViewChange('room'); controlsRef.current?.reset(); }} className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center text-[#59212C] transition hover:text-[#7C3945] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59212C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#ded5c5]" aria-label="Reset room view" title="Reset room view"><RotateCcw className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /></button>
    </div>
  );
};
const lifestyleMoments = [
  {
    title: 'Family weekends',
    detail: 'Movie nights, flea markets, kids’ camps and potlucks. Something on the calendar every weekend, if you want it.',
    images: [familyWeekendSetup, familyWeekendMovie, familyWeekendDetail, familyWeekendMorning],
    alt: 'Neighbours preparing a courtyard for a family movie night',
    caption: 'Make room for the good bits',
  },
  {
    title: 'Festivals',
    detail: 'Diwali nights, Christmas evenings, Ugadi and Sankranti. Lights, food and the whole building together, organised so you don’t have to.',
    images: [festivalBeforeDusk, festivalDiwaliNight, festivalSharedFlame, festivalDawnCleanup],
    alt: 'Neighbours and families celebrating together at a softly lit courtyard festival',
    caption: 'A little more to celebrate',
  },
  {
    title: 'Workshops',
    detail: 'Pottery, cooking, gardening and art for the kids. Come curious and leave with something slightly wonky that you made yourself.',
    images: [workshopPotteryCircle, workshopHandsAtWheel, workshopDryingBowls],
    alt: 'Neighbours and a child shaping pottery together in a light-filled community studio',
    caption: 'Try something with your hands',
  },
  {
    title: 'Fitness',
    detail: 'Morning run clubs, yoga sessions and weekend sports. Easy reasons to get moving with the people next door.',
    images: [fitnessMatsAtDawn, fitnessBacklitYoga, fitnessCoffeeAfterYoga, fitnessSundayBadminton],
    alt: 'Neighbours sharing a gentle morning yoga session on a leafy lawn',
    caption: 'Find your own rhythm',
  },
];
const familyWeekendFrameAlts = [
  'A community team strings marigolds in a leafy courtyard before movie night',
  'Neighbours watch an outdoor film together beneath softly lit apartment windows',
  'A neighbour offers a napkin as someone gathers spilled popcorn beside a burgundy cushion',
  'Residents help fold away the movie screen in the quiet courtyard morning',
];
const festivalFrameAlts = [
  'An empty courtyard prepared for Diwali, with a half-drawn rangoli and bowls of colour powder',
  'Neighbours pass a lit diya around a rangoli as their apartment balconies glow at night',
  'An older neighbour and a child cup the same diya flame hand to hand',
  'The community team quietly sweeps spent diyas and petals from the courtyard at dawn',
];
const workshopFrameAlts = [
  'A grandmother guides a neighbour’s child at the pottery wheel while residents work around a pergola table',
  'An older neighbour gently guides a child’s clay-covered hands shaping a bowl on the wheel',
  'Slightly wonky handmade bowls with masking-tape name tags drying on a wooden plank',
];
const fitnessFrameAlts = [
  'An instructor lays out yoga mats on the cool, dewy courtyard lawn before sunrise',
  'A mixed-age yoga group stretches together in soft backlight, with long shadows on the lawn',
  'Neighbours reach for steel tumblers of filter coffee and tender coconuts after yoga',
  'Two neighbours play Sunday badminton as the shuttlecock hangs in the morning light',
];

const lifestyleEmblemTexture = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="420" viewBox="0 0 360 420">
    <g fill="none" stroke="#D9C7A5" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".38">
      <path d="M42 420V191a138 138 0 0 1 276 0v229"/>
      <path d="M65 420V197a115 115 0 0 1 230 0v223" stroke-opacity=".56"/>
      <path d="M94 390c26-25 38-59 33-99-3-21-13-41-29-58m29 58c18-25 38-39 62-44m-70 20c-22-10-40-24-54-42m56 72c-24-2-44-8-62-20m177 113c-26-25-38-59-33-99 3-21 13-41 29-58m-29 58c-18-25-38-39-62-44m70 20c22-10 40-24 54-42m-56 72c24-2 44-8 62-20"/>
      <path d="M97 230c-16-20-26-23-39-20 7 14 19 22 39 20Zm17 24c-21-14-34-14-47-6 11 12 26 15 47 6Zm19-25c3-22 12-31 26-34 0 17-8 28-26 34Zm5 35c16-18 29-22 44-17-7 15-21 22-44 17Zm77 126c16-20 26-23 39-20-7 14-19 22-39 20Zm-17 24c21-14 34-14 47-6-11 12-26 15-47 6Zm-19-25c-3-22-12-31-26-34 0 17 8 28 26 34Zm-5 35c-16-18-29-22-44-17 7 15 21 22 44 17Z"/>
    </g>
  </svg>`
)}")`;

export const HomepageIndex: React.FC = () => {
  const [activeMoment, setActiveMoment] = useState(0);
  const [activeWeekendImage, setActiveWeekendImage] = useState(0);
  const [carouselDirection, setCarouselDirection] = useState(1);
  const [pauseWeekendAutoplay, setPauseWeekendAutoplay] = useState(false);
  const [activeFinish, setActiveFinish] = useState<'Paint' | 'Flooring'>('Paint');
  const [roomAutoRotate, setRoomAutoRotate] = useState(true);
  const [roomView, setRoomView] = useState<RoomView>('room');
  const [previewFinish, setPreviewFinish] = useState<{ finish: 'Paint' | 'Flooring'; color: string } | null>(null);
  const [selectedFinishes, setSelectedFinishes] = useState<Record<'Paint' | 'Flooring', string>>({
    Paint: '#DCD4C4',
    Flooring: '#A9805D',
  });
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion) setRoomAutoRotate(false);
  }, [reduceMotion]);
  useEffect(() => {
    if (pauseWeekendAutoplay || reduceMotion) return;
    const imageCount = lifestyleMoments[activeMoment].images.length;
    if (imageCount < 2) return;
    const timer = window.setInterval(() => {
      setActiveWeekendImage((current) => (current + 1) % imageCount);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [activeMoment, pauseWeekendAutoplay, reduceMotion]);
  const selectMoment = (index: number, direction?: number) => {
    setCarouselDirection(direction ?? (index >= activeMoment ? 1 : -1));
    setActiveMoment(index);
    setActiveWeekendImage(0);
  };

  return (
  <>
    <section id="home-lifestyle" className="relative isolate overflow-hidden bg-[#2B392C] text-[#E0D9C9]" aria-labelledby="home-lifestyle-title">
      <div className="pointer-events-none absolute inset-0 opacity-[0.2] mix-blend-soft-light" aria-hidden="true" style={{
        backgroundImage: `${lifestyleEmblemTexture}, radial-gradient(ellipse at 18% 24%, rgba(217,199,165,.12), transparent 48%), radial-gradient(ellipse at 79% 76%, rgba(12,24,16,.2), transparent 52%)`,
        backgroundSize: '360px 420px, 100% 100%, 100% 100%',
        backgroundPosition: 'right 8% center, center, center',
        backgroundRepeat: 'repeat, no-repeat, no-repeat',
      }} />
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-20 sm:py-24 lg:py-32">
        <div className="flex items-center justify-between border-y border-[#E0D9C9]/20 py-3 mb-10 sm:mb-14">
          <span className="font-accent text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#E0D9C9]/80">02 / The life</span>
          <span className="font-accent text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E0D9C9]/50">Life at Make</span>
        </div>
        <div className="mb-10 sm:mb-14">
          <motion.div
            className="max-w-3xl"
            initial={reduceMotion ? false : { opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 id="home-lifestyle-title" className="font-serif-display text-4xl sm:text-5xl lg:text-7xl leading-[1.04] tracking-tight">
              Then, a calendar that’s <span className="italic text-[#D9C7A5]">already full.</span>
            </h2>
            <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#E0D9C9]/75">
              Most developers hand over the keys and leave. We keep a team on the ground whose whole job is the life of the community: planning the festivals, running the workshops, organising the weekends. You just show up.
            </p>
            <div className="mt-6 flex items-center gap-3 font-accent text-[9px] uppercase tracking-[0.2em] text-[#D9C7A5]/80">
              <span className="h-px w-8 bg-[#D9C7A5]/60" />
              Planned for you, every month
            </div>
          </motion.div>
        </div>
        <motion.div
          className="relative border-y border-[#E0D9C9]/20 py-7 sm:py-10"
          aria-roledescription="carousel"
          aria-label="Life at Make"
          initial={reduceMotion ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.14 }}
          transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <AnimatePresence mode="wait" initial={false} custom={carouselDirection}>
            {(() => {
              const moment = lifestyleMoments[activeMoment];
              const imageIndex = activeWeekendImage % moment.images.length;
              const image = moment.images[imageIndex];
              const imageAlt = activeMoment === 0
                ? familyWeekendFrameAlts[imageIndex]
                : activeMoment === 1
                  ? festivalFrameAlts[imageIndex]
                  : activeMoment === 2
                    ? workshopFrameAlts[imageIndex]
                    : activeMoment === 3
                      ? fitnessFrameAlts[imageIndex]
                      : moment.alt;
              return (
                <motion.article
                  key={moment.title}
                  custom={carouselDirection}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: carouselDirection * 48 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: carouselDirection * -48 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-48"
                  aria-live="polite"
                >
                  <div className="grid gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,.9fr)] lg:items-center lg:gap-14 xl:gap-20">
                    <div className="space-y-3.5">
                    <motion.div
                      className="relative isolate overflow-hidden rounded-[1.2rem] border border-[#E0D9C9]/20 bg-[#E0D9C9]/5 shadow-[0_16px_42px_rgba(0,0,0,.16)]"
                      initial={reduceMotion ? false : { opacity: 0, scale: .97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: .55, ease: [0.22, 1, 0.36, 1] }}
                      onMouseEnter={() => setPauseWeekendAutoplay(true)}
                      onMouseLeave={() => setPauseWeekendAutoplay(false)}
                      onFocus={() => setPauseWeekendAutoplay(true)}
                      onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPauseWeekendAutoplay(false);
                      }}
                    >
                      <AnimatePresence mode="wait" initial={false} custom={carouselDirection}>
                      <motion.img key={image} src={image} alt={imageAlt} custom={carouselDirection} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: carouselDirection * 28, scale: 1.025 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: carouselDirection * -28, scale: .99 }} transition={{ duration: .32, ease: [0.22, 1, 0.36, 1] }} className="block h-auto w-full object-contain" />
                      </AnimatePresence>
                      <button
                        type="button"
                        onClick={() => setActiveWeekendImage((current) => (current - 1 + moment.images.length) % moment.images.length)}
                        aria-label={`Previous ${moment.title.toLowerCase()} image`}
                        className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E0D9C9]/35 bg-[#243126]/55 text-[#E0D9C9]/90 shadow-sm backdrop-blur-[2px] transition hover:border-[#E0D9C9]/65 hover:bg-[#243126]/75 hover:text-[#E0D9C9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9C7A5] sm:left-4 sm:h-10 sm:w-10"
                      >
                        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveWeekendImage((current) => (current + 1) % moment.images.length)}
                        aria-label={`Next ${moment.title.toLowerCase()} image`}
                        className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E0D9C9]/35 bg-[#243126]/55 text-[#E0D9C9]/90 shadow-sm backdrop-blur-[2px] transition hover:border-[#E0D9C9]/65 hover:bg-[#243126]/75 hover:text-[#E0D9C9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9C7A5] sm:right-4 sm:h-10 sm:w-10"
                      >
                        <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </motion.div>
                    </div>
                    <div className="max-w-xl">
                      <div className="mb-4 flex items-center gap-3 font-accent text-[9px] uppercase tracking-[.19em] text-[#D9C7A5]/70">
                        <span className="h-px w-7 bg-[#D9C7A5]/55" /> A little life at Make
                      </div>
                      <h3 className="font-serif-display text-3xl leading-[1.08] text-[#D9C7A5] sm:text-4xl lg:text-5xl">{moment.title}</h3>
                      <p className="mt-4 text-base leading-relaxed text-[#E0D9C9]/75 sm:mt-5 sm:text-lg">{moment.detail}</p>
                      <div className="mt-7 flex items-center gap-2 font-accent text-[9px] uppercase tracking-[.16em] text-[#E0D9C9]/55">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D9C7A5]" /> Little moments, already in the making
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })()}
          </AnimatePresence>
          <div className="mt-7 grid gap-4 border-t border-[#E0D9C9]/15 pt-5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="grid grid-cols-2 gap-x-5 gap-y-1 sm:grid-cols-4 sm:gap-x-6" role="tablist" aria-label={`Browse Life at Make, theme ${activeMoment + 1} of ${lifestyleMoments.length}`}>
              {lifestyleMoments.map((moment, index) => (
                <button
                  key={moment.title}
                  type="button"
                  role="tab"
                  aria-selected={index === activeMoment}
                  onClick={() => selectMoment(index)}
                  className={`relative flex min-h-11 items-center gap-2 border-b py-2 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D9C7A5] ${index === activeMoment ? 'border-[#D9C7A5]/65 text-[#D9C7A5]' : 'border-[#E0D9C9]/15 text-[#E0D9C9]/75 hover:border-[#E0D9C9]/35 hover:text-[#E0D9C9]'}`}
                >
                  <span className="font-accent text-[9px] tracking-[.12em] opacity-65">0{index + 1}</span><span className="font-serif-display text-sm sm:text-base">{moment.title}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2 lg:border-l lg:border-[#E0D9C9]/15 lg:pl-6">
              <span className="mr-2 font-accent text-[10px] tabular-nums tracking-[.12em] text-[#E0D9C9]/60">0{activeMoment + 1} <span className="px-1 text-[#E0D9C9]/35">/</span> 04</span>
              <button
                type="button"
                onClick={() => {
                  setCarouselDirection(-1);
                  selectMoment((activeMoment - 1 + lifestyleMoments.length) % lifestyleMoments.length, -1);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9C7A5]/25 text-[#D9C7A5]/75 transition-colors hover:border-[#D9C7A5]/60 hover:text-[#D9C7A5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D9C7A5]"
                aria-label="Previous community moment"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setCarouselDirection(1);
                  selectMoment((activeMoment + 1) % lifestyleMoments.length, 1);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9C7A5]/25 text-[#D9C7A5]/75 transition-colors hover:border-[#D9C7A5]/60 hover:text-[#D9C7A5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D9C7A5]"
                aria-label="Next community moment"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>

    <section id="home-design" className="paper-grain plaster-surface relative scroll-mt-20 overflow-hidden bg-[#E0D9C9] text-[#242D36]" aria-labelledby="home-design-title">
      <div className="pointer-events-none absolute -right-32 top-16 h-[32rem] w-[32rem] rounded-full border border-[#59212C]/10" aria-hidden="true">
        <div className="absolute inset-8 rounded-full border border-dashed border-[#59212C]/10" />
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-20 sm:px-12 sm:py-24 lg:px-20 lg:py-28">
        <div className="mb-10 flex items-center justify-between border-y border-[#242D36]/20 py-3 sm:mb-12">
          <span className="font-accent text-[10px] uppercase tracking-[0.22em] text-[#59212C] sm:text-[11px]">03 / Make it yours</span>
          <span className="font-accent text-[10px] uppercase tracking-[0.18em] text-[#242D36]/50 sm:text-[11px]">A live room study</span>
        </div>
        <div className="grid items-end gap-6 lg:grid-cols-[1.1fr_.7fr] lg:gap-16">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="mb-5 inline-flex items-center gap-3 font-accent text-[9px] uppercase tracking-[0.2em] text-[#59212C]/80 sm:text-[10px]">
              <span className="h-px w-7 bg-[#59212C]/60" /> Try a different finish
            </span>
            <h2 id="home-design-title" className="max-w-3xl font-serif-display text-4xl leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
              A room that feels <span className="italic text-[#59212C]">like yours.</span>
            </h2>
          </motion.div>
          <p className="max-w-xl text-base leading-relaxed text-[#242D36]/70 sm:text-lg">
            See your choices come to life. Change the wall paint and flooring, then look around the room to find the combination that feels right.
          </p>
        </div>

        <motion.div
          className="mt-10 overflow-hidden rounded-[1.4rem] border border-[#242D36]/15 bg-[#D8D0C0] shadow-[0_30px_80px_-42px_rgba(36,45,54,.45)] sm:mt-14"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="grid lg:grid-cols-[minmax(0,1.45fr)_minmax(19rem,.75fr)]">
            <div className="relative min-h-[340px] overflow-hidden bg-[#d9d1c1] sm:min-h-[500px] lg:min-h-[570px]">
              <RoomVisualizer
                wall={previewFinish?.finish === 'Paint' ? previewFinish.color : selectedFinishes.Paint}
                floor={previewFinish?.finish === 'Flooring' ? previewFinish.color : selectedFinishes.Flooring}
                autoRotate={roomAutoRotate && !reduceMotion}
                view={roomView}
                onAutoRotateChange={setRoomAutoRotate}
                onViewChange={setRoomView}
              />
            </div>
            <div className="flex flex-col border-t border-[#242D36]/10 bg-[#E8E1D3]/75 p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-9">
              <div className="flex items-center justify-between border-b border-[#242D36]/12 pb-4">
                <span className="font-accent text-[9px] uppercase tracking-[0.2em] text-[#59212C]/75">Finish studio</span>
                <span className="inline-flex items-center gap-2 font-accent text-[8px] uppercase tracking-[0.16em] text-[#242D36]/55"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#75856D]/50 motion-reduce:animate-none" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#75856D]" /></span>Live preview</span>
              </div>
              <div className="mt-3 grid grid-cols-2 border-b border-[#242D36]/15" role="tablist" aria-label="Choose a room finish">
                {(['Paint', 'Flooring'] as const).map((finish) => (
                  <button
                    key={finish}
                    type="button"
                    role="tab"
                    id={`finish-tab-${finish.toLowerCase()}`}
                    aria-selected={activeFinish === finish}
                    onClick={() => setActiveFinish(finish)}
                    className={`relative flex min-h-12 items-center justify-center gap-2 px-3 py-3 font-accent text-[10px] uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#59212C] sm:text-[11px] ${activeFinish === finish ? 'text-[#59212C]' : 'text-[#242D36]/55 hover:text-[#59212C]'}`}
                  >
                    <span className="text-[8px] opacity-55">0{finish === 'Paint' ? '1' : '2'}</span>
                    {finish === 'Paint' ? 'Wall paint' : 'Flooring'}
                    {activeFinish === finish && <span className="absolute inset-x-0 -bottom-px h-[2px] bg-[#59212C]" aria-hidden="true" />}
                  </button>
                ))}
              </div>
              <div className="mt-6">
                <p className="mb-2 font-accent text-[9px] uppercase tracking-[.16em] text-[#242D36]/60 sm:text-[10px]">Choose a starting palette</p>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Room mood presets">
                  {roomMoods.map((mood) => {
                    const selected = selectedFinishes.Paint === mood.wall && selectedFinishes.Flooring === mood.floor;
                    return (
                      <button
                        key={mood.name}
                        type="button"
                        onClick={() => { setSelectedFinishes({ Paint: mood.wall, Flooring: mood.floor }); setPreviewFinish(null); }}
                        aria-pressed={selected}
                        className={`relative flex min-h-[62px] items-center justify-center gap-2 rounded-md border px-1.5 py-2 text-left transition-all duration-200 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59212C] ${selected ? 'border-[#59212C]/45 bg-white/50 text-[#59212C]' : 'border-[#242D36]/10 text-[#242D36]/65 hover:border-[#59212C]/25 hover:bg-white/30 hover:text-[#59212C]'}`}
                      >
                        <span className="flex items-center gap-1" aria-hidden="true">
                          <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: mood.wall }} />
                          <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: mood.floor }} />
                        </span>
                        <span className="text-[10px] leading-tight">{mood.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeFinish}
                  role="tabpanel"
                  id={`finish-panel-${activeFinish.toLowerCase()}`}
                  aria-labelledby={`finish-tab-${activeFinish.toLowerCase()}`}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <h3 className="mt-6 font-serif-display text-[1.7rem] leading-tight">{activeFinish === 'Paint' ? 'Choose a wall colour.' : 'Choose a floor.'}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#242D36]/65">
                    {activeFinish === 'Paint' ? 'Warm chalks, quiet greens and softer shades.' : 'Oak tones, from pale and sunlit to deep and grounded.'}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2" aria-label={`${activeFinish} options`}>
                    {finishOptions[activeFinish].map((option) => {
                      const selected = selectedFinishes[activeFinish] === option.color;
                      return (
                        <button
                          key={option.name}
                          type="button"
                          onClick={() => setSelectedFinishes((current) => ({ ...current, [activeFinish]: option.color }))}
                          onMouseEnter={() => setPreviewFinish({ finish: activeFinish, color: option.color })}
                          onMouseLeave={() => setPreviewFinish(null)}
                          onFocus={() => setPreviewFinish({ finish: activeFinish, color: option.color })}
                          onBlur={() => setPreviewFinish(null)}
                          aria-pressed={selected}
                          className={`group flex min-h-[68px] items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59212C] active:scale-[.985] ${selected ? 'border-[#59212C]/60 bg-white/55 shadow-[0_5px_18px_rgba(89,33,44,.06)]' : 'border-[#242D36]/10 hover:border-[#59212C]/30 hover:bg-white/40'}`}
                        >
                          <span
                            className="relative h-9 w-11 shrink-0 overflow-hidden rounded-md border border-black/10 shadow-inner"
                            style={{
                              backgroundColor: option.color,
                              backgroundImage: activeFinish === 'Flooring'
                                ? 'repeating-linear-gradient(0deg, transparent 0 4px, rgba(62,42,25,.16) 5px, transparent 6px), linear-gradient(125deg, rgba(255,255,255,.18), transparent 62%)'
                                : 'repeating-linear-gradient(165deg, rgba(255,255,255,.12) 0 1px, transparent 1px 5px), linear-gradient(120deg, rgba(255,255,255,.15), transparent 65%)',
                            }}
                          >
                            {selected && <><span className="absolute inset-[3px] rounded-[3px] border border-white/85" /><span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#59212C] text-[#F0E8D8] shadow-sm"><Check className="h-2.5 w-2.5" strokeWidth={2.2} aria-hidden="true" /></span></>}
                          </span>
                          <span>
                            <span className="block text-xs leading-tight text-[#242D36]">{option.name}</span>
                            <span className="mt-1 block font-accent text-[7px] uppercase tracking-[.14em] text-[#242D36]/45">{option.color}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className="mt-6 border-t border-[#242D36]/12 pt-4">
                <div className="mb-2 flex items-center justify-between">
                <p className="font-accent text-[8px] uppercase tracking-[.18em] text-[#242D36]/50">Explore the room</p>
                  <span className="font-accent text-[8px] tabular-nums tracking-[.14em] text-[#59212C]/65">{roomViews[roomView].number} / 03</span>
                </div>
                <div className="grid grid-cols-3 gap-1" role="group" aria-label="Room camera views">
                  {(Object.entries(roomViews) as [RoomView, typeof roomViews[RoomView]][]).map(([key, preset]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => { setRoomView(key); setRoomAutoRotate(false); }}
                      aria-pressed={roomView === key}
                      className={`border-b-2 px-2 pb-2.5 pt-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#59212C] ${roomView === key ? 'border-[#59212C] text-[#59212C]' : 'border-[#242D36]/12 text-[#242D36]/55 hover:border-[#59212C]/40 hover:text-[#59212C]'}`}
                    >
                      <span className="block font-accent text-[7px] tracking-[.12em] opacity-60">{preset.number}</span>
                      <span className="mt-1 block text-[10px] leading-tight">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-5 border-t border-[#242D36]/12 pt-4">
                <div className="flex items-center justify-between">
                  <p className="font-accent text-[8px] uppercase tracking-[.18em] text-[#242D36]/45">Your room, right now</p>
                  <button type="button" onClick={() => { setSelectedFinishes({ Paint: '#DCD4C4', Flooring: '#A9805D' }); setPreviewFinish(null); }} className="font-accent text-[8px] uppercase tracking-[.14em] text-[#59212C]/70 underline decoration-[#59212C]/25 underline-offset-4 transition hover:text-[#59212C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59212C]">Reset finishes</button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {(['Paint', 'Flooring'] as const).map((finish) => {
                    const option = finishOptions[finish].find((item) => item.color === selectedFinishes[finish]);
                    return <div key={finish} className="min-w-0"><span className="block font-accent text-[7px] uppercase tracking-[.12em] text-[#242D36]/45">{finish === 'Paint' ? 'Wall paint' : 'Flooring'}</span><div className="mt-1.5 flex items-center gap-2 text-xs text-[#242D36]/75"><span className="h-3 w-3 shrink-0 rounded-full border border-black/10" style={{ backgroundColor: selectedFinishes[finish] }} /><span className="truncate">{option?.name}</span></div></div>;
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
        <p className="mt-5 max-w-4xl text-sm leading-relaxed text-[#242D36]/65">Want to go further with wardrobes, kitchens or furniture? Our trusted architects and contractors can take it from there</p>
      </div>
    </section>

    <section id="founders-note" className="relative overflow-hidden bg-[#59212C] text-[#E0D9C9]" aria-labelledby="founders-note-title">
      <div className="pointer-events-none absolute -right-28 top-24 h-80 w-80 rounded-full border border-[#E0D9C9]/15 sm:-right-12 sm:h-[30rem] sm:w-[30rem]" aria-hidden="true">
        <div className="absolute inset-8 rounded-full border border-dashed border-[#E0D9C9]/15" />
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-20 sm:px-12 sm:py-24 lg:px-20 lg:py-32">
        <div className="flex items-center justify-between border-y border-[#E0D9C9]/20 py-3 mb-10 sm:mb-14">
          <span className="font-accent text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#E0D9C9]/85">04 / A note from our founders</span>
          <span className="font-accent text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E0D9C9]/60">With you, all the way</span>
        </div>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(25rem,.95fr)] lg:gap-16">
          <motion.div
            className="max-w-2xl"
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="mb-5 inline-flex items-center gap-3 font-accent text-[9px] uppercase tracking-[0.22em] text-[#D9C7A5]/85 sm:text-[10px]">
              <span className="h-px w-7 bg-[#D9C7A5]/70" />
              A note in our own words
            </span>
            <h2 id="founders-note-title" className="font-serif-display text-4xl leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
              We build with care, <span className="italic font-light text-[#D9C7A5]">because someone will live here.</span>
            </h2>
            <div className="mt-6 max-w-2xl space-y-4 text-base leading-relaxed text-[#E0D9C9]/80 sm:text-lg">
              <p>A while back, the three of us were walking around yet another new project. Anish stopped in the lobby and said, “Haven’t we been here before?” We hadn’t. Siddharth looked around: “I’ve seen more personality in a hospital waiting room.” Gautham shrugged. “Same beige, same lobby, same promise. Someone’s going to pay a lot of money to live in a photocopy.”</p>
              <p>That’s when it clicked. Homes should say something about the people living in them, and what happens around them matters as much as the four walls.</p>
              <p>So we’re building places we’d actually want to live in. A bit of personality, and a lot more going on.</p>
            </div>
            <p className="mt-6 font-accent text-[10px] uppercase tracking-[0.18em] text-[#D9C7A5]/90 sm:text-[11px]">
              Gautham Somana, Siddharth Somana and Anish Das
            </p>
          </motion.div>

          <motion.figure
            className="group relative aspect-[16/11] overflow-hidden rounded-2xl border border-[#E0D9C9]/20 bg-[#49272C] shadow-[0_30px_75px_-40px_rgba(36,20,24,.6)]"
            initial={reduceMotion ? false : { opacity: 0, y: 24, clipPath: 'inset(8% 0 0 0 round 1rem)' }}
            whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0 round 1rem)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.95, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.img
              src={foundersDesignTable}
              alt="The founders discussing a home design together around a table"
              className="absolute inset-0 h-full w-full object-cover object-center transition-[filter] duration-700 group-hover:saturate-[1.08]"
              initial={reduceMotion ? false : { scale: 1.06 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
              loading="lazy"
            />
          </motion.figure>
        </div>

        <div className="relative mt-12 grid grid-cols-3 border-t border-[#E0D9C9]/25 pt-6 sm:mt-16 sm:pt-8">
          <motion.span
            aria-hidden="true"
            className="absolute left-0 top-[-1px] h-px w-1/3 origin-left bg-[#D9C7A5]/80"
            initial={reduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.7 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
          {[
            ['01', 'We listen'],
            ['02', 'We shape it with you'],
            ['03', 'You settle in'],
          ].map(([number, step]) => (
            <div key={number} className="pr-2 sm:pr-4">
              <span className="block font-accent text-[9px] tracking-[0.16em] text-[#D9C7A5]/85 sm:text-[10px]">{number}</span>
              <span className="mt-2 block font-serif-display text-sm text-[#E0D9C9]/90 sm:text-lg">{step}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  </>
  );
};
