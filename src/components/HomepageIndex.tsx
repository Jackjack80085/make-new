import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import foundersDesignTable from '../assets/images/founders_design_table_1792166121676.jpg';
import communityWeekend from '../assets/images/connection_living_terrace_1791013851990.jpg';
import communityFestival from '../assets/images/ourway-festivals-01.jpg';
import communityWorkshopPhoto from '../assets/images/ourway-workshops-01.jpg';
import communityFitnessPhoto from '../assets/images/ourway-fitness-01.jpg';
import familyWeekendAlt from '../assets/images/ourway-family-weekends-02.jpg';
import familyWeekendAltTwo from '../assets/images/ourway-family-weekends-03.jpg';
import festivalAlt from '../assets/images/ourway-festivals-02.jpg';
import festivalAltTwo from '../assets/images/ourway-festivals-03.jpg';
import workshopAlt from '../assets/images/ourway-workshops-02.jpg';
import workshopAltTwo from '../assets/images/ourway-workshops-03.jpg';
import fitnessAlt from '../assets/images/ourway-fitness-02.jpg';
import fitnessAltTwo from '../assets/images/ourway-fitness-03.jpg';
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

const RoomVisualizer: React.FC<{ wall: string; floor: string }> = ({ wall, floor }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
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
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#d9d1c1');
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(7.2, 5.4, 8.6);
    camera.lookAt(0, 1.35, -0.25);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enablePan = false;
    controls.minDistance = 7.2;
    controls.maxDistance = 13;
    controls.minPolarAngle = 0.72;
    controls.maxPolarAngle = 1.32;
    controls.target.set(0, 1.35, -0.25);
    controls.saveState();
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight('#fff9eb', '#625a4e', 1.65));
    const sun = new THREE.DirectionalLight('#fff1d7', 2.4);
    sun.position.set(-4, 7, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);
    const fill = new THREE.DirectionalLight('#dfe8dc', 0.85);
    fill.position.set(5, 4, -4);
    scene.add(fill);

    const roleMaterials: Record<'wall' | 'floor', THREE.Material[]> = { wall: [], floor: [] };
    const makeMaterial = (color: string, roughness = 0.82, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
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
    const box = (size: [number, number, number], position: [number, number, number], color: string, role?: 'wall' | 'floor', round = 0.025) => {
      const geometry = round > 0
        ? new RoundedBoxGeometry(...size, 3, Math.min(round, size[0] / 4, size[1] / 4, size[2] / 4))
        : new THREE.BoxGeometry(...size);
      return mesh(geometry, makeMaterial(color), position, role);
    };
    const cylinder = (top: number, bottom: number, height: number, position: [number, number, number], color: string) =>
      mesh(new THREE.CylinderGeometry(top, bottom, height, 28), makeMaterial(color, 0.58), position);

    // Rebuilt as a simple, legible room vignette: two painted walls and a fully visible floor.
    box([7.2, 0.14, 6.2], [0, -0.08, 0], '#A9805D', 'floor', 0);
    box([1.48, 3.7, 0.15], [-2.86, 1.78, -3.02], '#DCD4C4', 'wall', 0);
    box([1.38, 3.7, 0.15], [2.91, 1.78, -3.02], '#DCD4C4', 'wall', 0);
    box([4.34, 0.58, 0.15], [0.05, 0.39, -3.02], '#DCD4C4', 'wall', 0);
    box([4.34, 0.4, 0.15], [0.05, 3.5, -3.02], '#DCD4C4', 'wall', 0);
    box([0.15, 3.7, 6.05], [-3.52, 1.78, 0], '#D3CBBB', 'wall', 0);
    box([7.2, 0.13, 0.2], [0, 0.04, -2.9], '#B6A990', undefined, 0);
    box([0.2, 0.13, 6.05], [-3.4, 0.04, 0], '#B6A990', undefined, 0);

    // A soft, natural garden view sits just outside the large divided picture window.
    const gardenCanvas = document.createElement('canvas');
    gardenCanvas.width = 960;
    gardenCanvas.height = 560;
    const gardenCtx = gardenCanvas.getContext('2d');
    if (gardenCtx) {
      const sky = gardenCtx.createLinearGradient(0, 0, 0, 560);
      sky.addColorStop(0, '#d5d5bd'); sky.addColorStop(.5, '#93a58a'); sky.addColorStop(1, '#65785f');
      gardenCtx.fillStyle = sky; gardenCtx.fillRect(0, 0, 960, 560);
      gardenCtx.fillStyle = 'rgba(235,225,196,.35)'; gardenCtx.fillRect(0, 0, 960, 150);
      const trees = [90, 286, 548, 814, 994];
      trees.forEach((treeX, treeIndex) => {
        const treeTop = 38 + ((treeIndex * 67) % 130);
        gardenCtx.fillStyle = treeIndex % 2 ? 'rgba(80,102,72,.94)' : 'rgba(107,126,83,.94)';
        gardenCtx.beginPath();
        gardenCtx.moveTo(treeX - 20, 340);
        gardenCtx.bezierCurveTo(treeX - 54, 210, treeX - 68, treeTop + 100, treeX - 8, treeTop);
        gardenCtx.bezierCurveTo(treeX + 34, treeTop + 72, treeX + 38, 235, treeX + 18, 350);
        gardenCtx.closePath(); gardenCtx.fill();
        gardenCtx.fillStyle = 'rgba(219,204,170,.56)';
        gardenCtx.beginPath(); gardenCtx.moveTo(treeX - 8, treeTop + 26); gardenCtx.lineTo(treeX + 9, treeTop + 31); gardenCtx.lineTo(treeX + 10, 435); gardenCtx.lineTo(treeX - 8, 435); gardenCtx.fill();
        for (let leafIndex = 0; leafIndex < 32; leafIndex++) {
          const seed = treeIndex * 173 + leafIndex * 47;
          const x = treeX - 75 + (seed * 29 % 150);
          const y = treeTop + 5 + (seed * 17 % 170);
          const radius = 18 + (seed * 11 % 32);
          gardenCtx.fillStyle = ['rgba(64,91,59,.64)','rgba(154,166,116,.68)','rgba(111,135,82,.72)','rgba(194,189,139,.54)'][seed % 4];
          gardenCtx.beginPath(); gardenCtx.ellipse(x, y, radius * 1.24, radius * .62, (seed % 23) / 28, 0, Math.PI * 2); gardenCtx.fill();
        }
      });
      gardenCtx.fillStyle = '#526b50';
      gardenCtx.beginPath(); gardenCtx.moveTo(0, 380); gardenCtx.quadraticCurveTo(450, 250, 960, 385); gardenCtx.lineTo(960, 560); gardenCtx.lineTo(0, 560); gardenCtx.fill();
      for (let i = 0; i < 260; i++) {
        const x = (i * 83) % 960, y = 280 + ((i * 47) % 260);
        gardenCtx.fillStyle = i % 2 ? 'rgba(190,194,143,.58)' : 'rgba(42,71,49,.48)';
        gardenCtx.beginPath(); gardenCtx.ellipse(x, y, 8 + (i % 7), 3 + (i % 4), (i % 5) * .18, 0, Math.PI * 2); gardenCtx.fill();
      }
    }
    const gardenTexture = new THREE.CanvasTexture(gardenCanvas);
    gardenTexture.colorSpace = THREE.SRGBColorSpace;
    const gardenView = mesh(new THREE.PlaneGeometry(4.18, 2.36), new THREE.MeshBasicMaterial({ map: gardenTexture }), [0.05, 2.04, -3.13]);
    gardenView.castShadow = false;
    gardenView.receiveShadow = false;
    const foliageA = makeMaterial('#60765e', 0.95);
    const foliageB = makeMaterial('#93a17c', 0.94);
    const windowFrame = '#514D43';
    box([4.34, 0.075, 0.13], [0.05, 0.68, -2.9], windowFrame, undefined, 0);
    box([4.34, 0.075, 0.13], [0.05, 3.4, -2.9], windowFrame, undefined, 0);
    box([0.075, 2.72, 0.13], [-2.4, 2.04, -2.9], windowFrame, undefined, 0);
    box([0.075, 2.72, 0.13], [2.0, 2.04, -2.9], windowFrame, undefined, 0);
    box([0.055, 2.58, 0.14], [0.05, 2.04, -2.88], '#625C50', undefined, 0);

    // Long seams and alternating grain values make the selected floor finish read clearly.
    const plankMaterial = makeMaterial('#A9805D', 0.9);
    for (let i = 0; i < 12; i++) {
      const plank = mesh(new THREE.BoxGeometry(7.08, 0.012, 0.5), plankMaterial, [0, 0.002, -2.72 + i * 0.51], 'floor');
      plank.castShadow = false;
    }
    const floorSeams = new THREE.MeshStandardMaterial({ color: '#473B30', roughness: 1, transparent: true, opacity: 0.24 });
    for (let i = 0; i < 11; i++) mesh(new THREE.BoxGeometry(7.08, 0.003, 0.012), floorSeams, [0, 0.012, -2.465 + i * 0.51]);
    box([5.1, 0.04, 2.55], [0.1, 0.035, 0.1], '#C7B99F', undefined, 0.06);
    const rugLine = new THREE.MeshStandardMaterial({ color: '#d5c8ae', roughness: 1, transparent: true, opacity: 0.12 });
    for (let i = 0; i < 8; i++) {
      const line = mesh(new THREE.BoxGeometry(5.12, 0.003, 0.006), rugLine, [0.08, 0.061, -0.98 + i * 0.31]);
      line.castShadow = false;
    }

    // Sofa with separate cushions, arms and accent pillows.
    box([2.72, 0.4, 0.96], [-0.28, 0.39, -0.48], '#725c48', undefined, 0.12);
    box([2.68, 0.72, 0.28], [-0.28, 0.89, -0.86], '#9d8b73', undefined, 0.12);
    box([0.34, 0.73, 0.96], [-1.47, 0.72, -0.45], '#9d8b73', undefined, 0.12);
    box([0.34, 0.73, 0.96], [0.91, 0.72, -0.45], '#9d8b73', undefined, 0.12);
    for (const x of [-1.02, -0.28, 0.46]) box([0.7, 0.18, 0.72], [x, 0.65, -0.29], '#b6a58b', undefined, 0.07);
    box([0.5, 0.44, 0.17], [-0.95, 1.02, -0.67], '#78816e', undefined, 0.12).rotation.z = -0.14;
    box([0.5, 0.44, 0.17], [0.4, 1.02, -0.67], '#9c6651', undefined, 0.12).rotation.z = 0.14;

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
    box([0.86, 0.64, 0.18], [2.1, 0.8, 0.55], '#9d8b73', undefined, 0.1);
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
      if (!visible || !dirty) return;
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
      invalidateRef.current = null;
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose());
        }
      });
      gardenTexture.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const colors: Record<'wall' | 'floor', string> = { wall, floor };
    (['wall', 'floor'] as const).forEach((role) => {
      const color = colors[role];
      materialsRef.current[role].forEach((material) => {
        if ('color' in material && material.color instanceof THREE.Color) material.color.set(color);
      });
    });
    invalidateRef.current?.();
  }, [wall, floor]);

  return (
    <div className="absolute inset-0">
      <canvas ref={canvasRef} className="h-full w-full touch-none cursor-grab active:cursor-grabbing" aria-label="Interactive 3D room. Drag to explore, then customize wall paint and flooring." />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#322d25]/15 to-transparent" />
      <div className="absolute left-5 top-5 rounded-full border border-white/60 bg-[#f7f1e5]/80 px-4 py-2 font-accent text-[9px] uppercase tracking-[.2em] text-[#59212C] backdrop-blur">Live room · 3D</div>
      <span className="absolute bottom-4 left-5 rounded-full bg-[#f7f1e5]/75 px-3 py-1.5 font-accent text-[8px] uppercase tracking-[.16em] text-[#59212C]/75 backdrop-blur">Drag to explore · scroll to zoom</span>
      <button type="button" onClick={() => controlsRef.current?.reset()} className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-[#f7f1e5]/80 text-[#59212C] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59212C]" aria-label="Reset room view" title="Reset room view"><RotateCcw className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /></button>
    </div>
  );
};
const lifestyleMoments = [
  {
    title: 'Family weekends',
    detail: 'Movie nights, flea markets, kids’ camps and potlucks. Something on the calendar every weekend, if you want it.',
    images: [communityWeekend, familyWeekendAlt, familyWeekendAltTwo],
    alt: 'Neighbours and family enjoying a relaxed weekend together in a leafy courtyard',
    caption: 'Make room for the good bits',
  },
  {
    title: 'Festivals',
    detail: 'Diwali nights, Christmas evenings, Ugadi and Sankranti. Lights, food and the whole building together, organised so you don’t have to.',
    images: [communityFestival, festivalAlt, festivalAltTwo],
    alt: 'Neighbours and families celebrating together at a softly lit courtyard festival',
    caption: 'A little more to celebrate',
  },
  {
    title: 'Workshops',
    detail: 'Pottery, cooking, gardening and art for the kids. Come curious and leave with something slightly wonky that you made yourself.',
    images: [communityWorkshopPhoto, workshopAlt, workshopAltTwo],
    alt: 'Neighbours and a child shaping pottery together in a light-filled community studio',
    caption: 'Try something with your hands',
  },
  {
    title: 'Fitness',
    detail: 'Morning run clubs, yoga sessions and weekend sports. Easy reasons to get moving with the people next door.',
    images: [communityFitnessPhoto, fitnessAlt, fitnessAltTwo],
    alt: 'Neighbours sharing a gentle morning yoga session on a leafy lawn',
    caption: 'Find your own rhythm',
  },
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
  const [carouselDirection, setCarouselDirection] = useState(1);
  const [activeFinish, setActiveFinish] = useState<'Paint' | 'Flooring'>('Paint');
  const [selectedFinishes, setSelectedFinishes] = useState<Record<'Paint' | 'Flooring', string>>({
    Paint: '#DCD4C4',
    Flooring: '#A9805D',
  });
  const reduceMotion = useReducedMotion();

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
                  <div className="grid gap-7 sm:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] sm:items-center sm:gap-10 lg:gap-16">
                    <motion.div
                      className="group relative isolate overflow-hidden rounded-[1.35rem] border border-[#E0D9C9]/20 bg-[#E0D9C9]/5 shadow-[0_18px_50px_rgba(0,0,0,.2)]"
                      initial={reduceMotion ? false : { opacity: 0, scale: .97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: .55, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <motion.img src={moment.images[0]} alt={moment.alt} initial={{ opacity: 0.75, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] sm:aspect-[5/4]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#17231B]/75 via-transparent to-[#17231B]/5" />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
                        <span className="font-accent text-[9px] uppercase tracking-[.19em] text-[#F0E8D8]/90 sm:text-[10px]">{moment.caption}</span>
                      </div>
                      <span className="absolute left-4 top-4 rounded-full border border-white/35 bg-[#253329]/55 px-3 py-1.5 font-accent text-[9px] tracking-[.14em] text-[#F0E8D8] backdrop-blur-sm">0{activeMoment + 1} / 04</span>
                    </motion.div>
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
          <div className="mt-6 flex items-center justify-between border-t border-[#E0D9C9]/15 pt-5">
            <div className="flex items-center gap-2" aria-label={`Slide ${activeMoment + 1} of ${lifestyleMoments.length}`}>
              {lifestyleMoments.map((moment, index) => (
                <button
                  key={moment.title}
                  type="button"
                  onClick={() => {
                    setCarouselDirection(index > activeMoment ? 1 : -1);
                    setActiveMoment(index);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9C7A5] ${index === activeMoment ? 'w-8 bg-[#D9C7A5]' : 'w-1.5 bg-[#E0D9C9]/35 hover:bg-[#E0D9C9]/65'}`}
                  aria-label={`Show ${moment.title}`}
                  aria-current={index === activeMoment ? 'true' : undefined}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCarouselDirection(-1);
                  setActiveMoment((index) => (index - 1 + lifestyleMoments.length) % lifestyleMoments.length);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9C7A5]/40 text-[#D9C7A5] transition-colors hover:bg-[#E0D9C9]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9C7A5]"
                aria-label="Previous community moment"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setCarouselDirection(1);
                  setActiveMoment((index) => (index + 1) % lifestyleMoments.length);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9C7A5]/40 text-[#D9C7A5] transition-colors hover:bg-[#E0D9C9]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9C7A5]"
                aria-label="Next community moment"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>

    <section id="home-design" className="paper-grain plaster-surface relative overflow-hidden bg-[#E0D9C9] text-[#242D36]" aria-labelledby="home-design-title">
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
              <RoomVisualizer wall={selectedFinishes.Paint} floor={selectedFinishes.Flooring} />
            </div>
            <div className="flex flex-col border-t border-[#242D36]/10 bg-[#E8E1D3]/75 p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-9">
              <div className="flex items-center justify-between">
                <span className="font-accent text-[9px] uppercase tracking-[0.2em] text-[#59212C]/75">Finish studio</span>
                <span className="font-accent text-[9px] uppercase tracking-[0.16em] text-[#242D36]/45">01 — 02</span>
              </div>
              <div className="mt-7 grid grid-cols-2 gap-1 rounded-full border border-[#242D36]/15 bg-[#242D36]/[.035] p-1" role="tablist" aria-label="Choose a room finish">
                {(['Paint', 'Flooring'] as const).map((finish) => (
                  <button
                    key={finish}
                    type="button"
                    role="tab"
                    aria-selected={activeFinish === finish}
                    onClick={() => setActiveFinish(finish)}
                    className={`rounded-full px-3 py-3 font-accent text-[9px] uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59212C] sm:text-[10px] ${activeFinish === finish ? 'bg-[#59212C] text-[#F0E8D8] shadow-sm' : 'text-[#242D36]/65 hover:bg-white/50'}`}
                  >
                    {finish === 'Paint' ? 'Wall paint' : 'Flooring'}
                  </button>
                ))}
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeFinish}
                  role="tabpanel"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <h3 className="mt-7 font-serif-display text-3xl leading-tight">{activeFinish === 'Paint' ? 'Find your wall colour.' : 'Choose your floor.'}</h3>
                  <p className="mt-2 min-h-12 text-sm leading-relaxed text-[#242D36]/65">
                    {activeFinish === 'Paint' ? 'A considered palette, from soft and sun-warmed to deep and leafy.' : 'Natural tones and grounded textures, made to sit easily with the room.'}
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-2.5" aria-label={`${activeFinish} options`}>
                    {finishOptions[activeFinish].map((option, index) => {
                      const selected = selectedFinishes[activeFinish] === option.color;
                      return (
                        <button
                          key={option.name}
                          type="button"
                          onClick={() => setSelectedFinishes((current) => ({ ...current, [activeFinish]: option.color }))}
                          aria-pressed={selected}
                          className={`group flex min-h-[62px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59212C] ${selected ? 'border-[#59212C]/75 bg-white/60' : 'border-[#242D36]/12 hover:border-[#59212C]/35 hover:bg-white/35'}`}
                        >
                          <span className="relative h-8 w-8 shrink-0 rounded-full border border-black/10 shadow-inner" style={{ backgroundColor: option.color }}>
                            {selected && <span className="absolute inset-[3px] rounded-full border border-white/80" />}
                          </span>
                          <span>
                            <span className="block text-xs leading-tight text-[#242D36]">{option.name}</span>
                            <span className="mt-1 block font-accent text-[8px] uppercase tracking-[.12em] text-[#242D36]/40">{String(index + 1).padStart(2, '0')} / finish</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className="mt-auto border-t border-[#242D36]/12 pt-5">
                <p className="font-accent text-[8px] uppercase tracking-[.18em] text-[#242D36]/45">Your room, right now</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {(['Paint', 'Flooring'] as const).map((finish) => {
                    const option = finishOptions[finish].find((item) => item.color === selectedFinishes[finish]);
                    return <div key={finish} className="flex items-center gap-2 text-[11px] text-[#242D36]/70"><span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: selectedFinishes[finish] }} /><span className="truncate">{option?.name}</span></div>;
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
        <p className="mt-4 text-xs text-[#242D36]/50">Drag to explore the room. Your furniture and layout stay in place while the finishes update live.</p>
      </div>
    </section>

    <section id="founders-note" className="relative overflow-hidden bg-[#633139] text-[#E0D9C9]" aria-labelledby="founders-note-title">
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
