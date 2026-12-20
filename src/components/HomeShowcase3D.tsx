import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Box,
  Check,
  Eye,
  Heart,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { formatMad } from '../data/sizingData';
import { MarketplaceProduct, PageRoute } from '../types/marketplace';
import { Locale } from '../types/sizing';

interface HomeShowcase3DProps {
  locale: Locale;
  products: MarketplaceProduct[];
  wishlistIds: string[];
  onNavigate: (route: PageRoute) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: MarketplaceProduct) => void;
  onViewProduct: (product: MarketplaceProduct) => void;
  onAddToCart: (product: MarketplaceProduct) => void;
}

interface StageTheme {
  inner: string;
  mid: string;
  outer: string;
  accentHex: number;
  gemPrimary: number;
  gemSecondary: number;
}

const STAGE_THEMES: Record<string, StageTheme> = {
  fibulas: {
    inner: '#3a2216',
    mid: '#1b110c',
    outer: '#060708',
    accentHex: 0xc9a661,
    gemPrimary: 0xd9483b,
    gemSecondary: 0x0f8a5f,
  },
  necklaces: {
    inner: '#49171c',
    mid: '#200b0d',
    outer: '#070607',
    accentHex: 0xd95843,
    gemPrimary: 0xc93a2b,
    gemSecondary: 0xe3a83b,
  },
  rings: {
    inner: '#0b4e43',
    mid: '#042720',
    outer: '#010d0a',
    accentHex: 0x3eb89a,
    gemPrimary: 0x16a07e,
    gemSecondary: 0xdfc080,
  },
  bracelets: {
    inner: '#0b4375',
    mid: '#04213e',
    outer: '#010a13',
    accentHex: 0x4b93d6,
    gemPrimary: 0x256cc2,
    gemSecondary: 0xc9a661,
  },
  'royal-crowns': {
    inner: '#4a3512',
    mid: '#1f1608',
    outer: '#080706',
    accentHex: 0xdfc080,
    gemPrimary: 0xe0a22e,
    gemSecondary: 0x2f8a6e,
  },
  earrings: {
    inner: '#0f4754',
    mid: '#062129',
    outer: '#02090b',
    accentHex: 0x47b5c9,
    gemPrimary: 0x219bb0,
    gemSecondary: 0xd95843,
  },
  'heritage-accessories': {
    inner: '#3a2216',
    mid: '#1b110c',
    outer: '#060708',
    accentHex: 0xc9a661,
    gemPrimary: 0xd9483b,
    gemSecondary: 0x1f8a65,
  },
};

const DEFAULT_THEME: StageTheme = STAGE_THEMES.rings;

const HERO_COPY: Record<
  Locale,
  {
    eyebrow: string;
    leftLine1: string;
    leftLine2: string;
    rightLine1: string;
    rightLine2: string;
    awardTitle: string;
    awardSubtitle: string;
    dragHint: string;
    interactiveModelTag: string;
    interactiveSculptTag: string;
    prevPiece: string;
    nextPiece: string;
    autoSpin: string;
    pauseSpin: string;
    resetView: string;
    exploreCollection: string;
  }
> = {
  en: {
    eyebrow: 'Atelier Tiznit · 3D Experience',
    leftLine1: 'Pure',
    leftLine2: 'Heritage',
    rightLine1: 'Timeless',
    rightLine2: 'Craft',
    awardTitle: 'MASTER GUILD',
    awardSubtitle: 'TIZNIT SILVER 925 · 2025',
    dragHint: 'Move cursor to tilt · Drag to spin 360°',
    interactiveModelTag: 'Live 3D Edition',
    interactiveSculptTag: '3D Relief Sculpture',
    prevPiece: 'Previous piece',
    nextPiece: 'Next piece',
    autoSpin: 'Resume auto-spin',
    pauseSpin: 'Pause auto-spin',
    resetView: 'Reset camera',
    exploreCollection: 'All Pieces',
  },
  fr: {
    eyebrow: 'Atelier Tiznit · Expérience 3D',
    leftLine1: 'Pur',
    leftLine2: 'Héritage',
    rightLine1: 'Artisanat',
    rightLine2: 'Éternel',
    awardTitle: 'MAÎTRES ARTISANS',
    awardSubtitle: 'ARGENT 925 TIZNIT · 2025',
    dragHint: 'Bougez le curseur · Glissez à 360°',
    interactiveModelTag: 'Édition 3D Directe',
    interactiveSculptTag: 'Sculpture Relief 3D',
    prevPiece: 'Pièce précédente',
    nextPiece: 'Pièce suivante',
    autoSpin: 'Reprendre rotation',
    pauseSpin: 'Mettre en pause',
    resetView: 'Réinitialiser vue',
    exploreCollection: 'Toute la Collection',
  },
  ar: {
    eyebrow: 'محترف تيزنيت · تجربة ثلاثية الأبعاد',
    leftLine1: 'أصالة',
    leftLine2: 'خالصة',
    rightLine1: 'إبداع',
    rightLine2: 'خالد',
    awardTitle: 'وسام الصناعة التقليدية',
    awardSubtitle: 'فضة تيزنيت 925 · 2025',
    dragHint: 'حرّك المؤشر للإمالة · اسحب للتدوير 360°',
    interactiveModelTag: 'نموذج 3D تفاعلي',
    interactiveSculptTag: 'مجسم 3D بارز',
    prevPiece: 'القطعة السابقة',
    nextPiece: 'القطعة التالية',
    autoSpin: 'تشغيل الدوران',
    pauseSpin: 'إيقاف الدوران',
    resetView: 'إعادة ضبط الكاميرا',
    exploreCollection: 'تصفح كل القطع',
  },
  zgh: {
    eyebrow: 'ⴰⵙⴰⵢⵔⴰⵔ ⵏ ⵜⵉⵣⵏⵉⵜ · ⵜⵉⵔⵎⵉⵜ 3D',
    leftLine1: 'ⵜⴰⵢⵙⵉ',
    leftLine2: 'ⵜⴰⵥⵖⵓⵕⴰⵏⵜ',
    rightLine1: 'ⵜⴰⵥⵓⵕⵉ',
    rightLine2: 'ⵜⴰⵎⴰⵖⵍⴰⵍⵜ',
    awardTitle: 'ⵉⵎⵙⴽⴰⵔⵏ ⵉⵎⵇⵇⵔⴰⵏⵏ',
    awardSubtitle: 'ⴰⵥⵕⴼ ⵏ ⵜⵉⵣⵏⵉⵜ 925 · 2025',
    dragHint: 'ⵙⵎⵓⵙⵙⵓ ⵉ ⵓⵙⵎⴰⵍ · ⵣⵣⵓⵖⵔ 360°',
    interactiveModelTag: 'ⴰⵙⴽⵏ 3D ⵓⵎⴰⵏ',
    interactiveSculptTag: 'ⴰⵙⵖⴰⵏ 3D ⵉⵏⵇⴰⵛⵏ',
    prevPiece: 'ⵜⴰⵖⴰⵡⵙⴰ ⵜⴰⵣⵡⴰⵔⵜ',
    nextPiece: 'ⵜⴰⵖⴰⵡⵙⴰ ⵜⴰⴹⴼⴰⵕⵜ',
    autoSpin: 'ⵙⵙⵏⵜⵉ ⴰⵙⵓⵜⵍ',
    pauseSpin: 'ⵙⴱⴷⴷ ⴰⵙⵓⵜⵍ',
    resetView: 'ⴰⵍⵙ ⴰⵙⴽⵏ',
    exploreCollection: 'ⵜⵉⵖⴰⵡⵙⵉⵡⵉⵏ ⴽⵓⵍⵍⵓ',
  },
};

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGLRenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function buildHollowFrameShape(
  outerW: number,
  outerH: number,
  innerW: number,
  innerH: number
): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = outerW / 2;
  const hh = outerH / 2;
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const hole = new THREE.Path();
  const ihw = innerW / 2;
  const ihh = innerH / 2;
  hole.moveTo(-ihw, -ihh);
  hole.lineTo(-ihw, ihh);
  hole.lineTo(ihw, ihh);
  hole.lineTo(ihw, -ihh);
  hole.closePath();
  shape.holes.push(hole);
  return shape;
}

function createHallmarkBackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B0C0E';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#C9A661';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

    ctx.strokeStyle = 'rgba(201, 166, 97, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

    // Amazigh Yaz Emblem
    ctx.strokeStyle = '#DFC080';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 155);
    ctx.lineTo(256, 315);
    ctx.moveTo(196, 188);
    ctx.bezierCurveTo(226, 228, 226, 245, 196, 284);
    ctx.moveTo(316, 188);
    ctx.bezierCurveTo(286, 228, 286, 245, 316, 284);
    ctx.moveTo(208, 236);
    ctx.lineTo(304, 236);
    ctx.stroke();

    ctx.fillStyle = '#DFC080';
    ctx.textAlign = 'center';
    ctx.font = '600 40px Georgia, serif';
    ctx.fillText('TAZRZIT', 256, 405);

    ctx.fillStyle = '#C9A661';
    ctx.font = '500 16px sans-serif';
    ctx.fillText('TIZNIT · ANTI-ATLAS · MOROCCO', 256, 446);

    ctx.fillStyle = '#A7ADB7';
    ctx.font = '500 14px monospace';
    ctx.fillText('925 STERLING SILVER HERITAGE', 256, 495);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function buildReliefDepthTexture(img: HTMLImageElement): THREE.DataTexture {
  const w = 160;
  const h = 200;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  const raw = new Float32Array(w * h);

  if (ctx) {
    ctx.drawImage(img, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y++) {
      const ny = (y / (h - 1)) * 2 - 1;
      for (let x = 0; x < w; x++) {
        const nx = (x / (w - 1)) * 2 - 1;
        const idx = (y * w + x) * 4;
        const r = pixels[idx] / 255;
        const g = pixels[idx + 1] / 255;
        const b = pixels[idx + 2] / 255;
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
        const edgeFade = Math.max(0, 1 - Math.pow(nx * nx * 0.8 + ny * ny * 0.8, 2.0));
        raw[y * w + x] = Math.min(1, (luma * 0.72 + sat * 0.28) * (0.28 + 0.72 * edgeFade));
      }
    }
  }

  let src = raw;
  let dst = new Float32Array(w * h);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0;
        let cnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= h) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= w) continue;
            sum += src[yy * w + xx];
            cnt++;
          }
        }
        dst[y * w + x] = sum / cnt;
      }
    }
    const tmp = src;
    src = dst;
    dst = tmp;
  }

  const rgba = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const v = Math.max(0, Math.min(255, Math.round(src[i] * 255)));
    const o = i * 4;
    rgba[o] = v;
    rgba[o + 1] = v;
    rgba[o + 2] = v;
    rgba[o + 3] = 255;
  }

  const depthTex = new THREE.DataTexture(rgba, w, h, THREE.RGBAFormat);
  depthTex.flipY = true;
  depthTex.minFilter = THREE.LinearFilter;
  depthTex.magFilter = THREE.LinearFilter;
  depthTex.needsUpdate = true;
  return depthTex;
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        Object.values(mat).forEach((val) => {
          if (val && typeof val === 'object' && 'dispose' in val && typeof val.dispose === 'function') {
            (val as THREE.Texture).dispose();
          }
        });
        mat.dispose();
      }
    }
  });
}

// Pre-allocated math targets (zero GC churn inside requestAnimationFrame)
const _mouseTarget = new THREE.Vector2(0, 0);
const _mouseNormPx = new THREE.Vector2(-9999, -9999);
const _mouseSmoothed = new THREE.Vector2(0, 0);
const _targetAccentColor = new THREE.Color(0x3eb89a);
const _targetGemPrimary = new THREE.Color(0x16a07e);
const _targetGemSecondary = new THREE.Color(0xdfc080);

interface AccentGemState {
  mesh: THREE.Mesh;
  anchorX: number;
  anchorY: number;
  anchorZ: number;
  baseOffsetX: number;
  baseOffsetY: number;
  rx: number;
  ry: number;
  angle: number;
  animScale: number;
  implodeOffsetX: number;
  implodeOffsetY: number;
  implodeOffsetZ: number;
  isImploding: boolean;
  dur: number;
  layer: 'fg' | 'bg';
}

interface FarLeafState {
  mesh: THREE.Mesh;
  anchorX: number;
  anchorY: number;
  anchorZ: number;
  dur: number;
  phase: number;
}

export const HomeShowcase3D: React.FC<HomeShowcase3DProps> = ({
  locale,
  products,
  wishlistIds,
  onNavigate,
  onToggleWishlist,
  onQuickView,
  onViewProduct,
  onAddToCart,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const hc = HERO_COPY[locale];

  // Curate up to 6 diverse showcase pieces (real .glb/.gltf models first, then diverse featured)
  const showcaseItems = useMemo(() => {
    const with3D = products.filter((p) => Boolean(p.model3dUrl?.trim()));
    const featured = products.filter((p) => p.featured || p.bestSeller);
    const ordered: MarketplaceProduct[] = [];
    const seen = new Set<string>();
    const seenCat = new Set<string>();

    const pushUnique = (item: MarketplaceProduct) => {
      if (seen.has(item.id)) return;
      seen.add(item.id);
      ordered.push(item);
    };

    for (const p of with3D) pushUnique(p);
    for (const p of featured) {
      if (!seenCat.has(p.categorySlug) && ordered.length < 6) {
        seenCat.add(p.categorySlug);
        pushUnique(p);
      }
    }
    for (const p of [...featured, ...products]) {
      if (ordered.length >= 6) break;
      pushUnique(p);
    }
    return ordered.slice(0, 6);
  }, [products]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const [justAdded, setJustAdded] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [webglLost, setWebglLost] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const safeIndex = showcaseItems.length > 0 ? activeIndex % showcaseItems.length : 0;
  const activeProduct = showcaseItems[safeIndex] || products[0];
  const activeTheme = STAGE_THEMES[activeProduct?.categorySlug || ''] || DEFAULT_THEME;

  // Compute the 2 visible carousel cards (like Soda's 2-card carousel, sliding across showcaseItems)
  const visibleCardIndices = useMemo(() => {
    if (showcaseItems.length <= 2) {
      return showcaseItems.map((_, idx) => idx);
    }
    const second = (safeIndex + 1) % showcaseItems.length;
    return [safeIndex, second];
  }, [safeIndex, showcaseItems]);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const bubblesRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const autoSpinRef = useRef(true);
  const resetCamRef = useRef(false);
  const isSwitchingRef = useRef(false);
  const switchTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const bridgeRef = useRef<{
    triggerProductSwitch: (prod: MarketplaceProduct, animateTransition: boolean) => void;
  } | null>(null);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  // Rising Gold / Champagne Bubbles Generator (adapted from Soda #bubbles-container)
  useEffect(() => {
    const container = bubblesRef.current;
    if (!container) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const createBubble = () => {
      if (!bubblesRef.current) return;
      const orb = document.createElement('span');
      const size = Math.random() * 20 + 10;
      orb.style.position = 'absolute';
      orb.style.width = `${size}px`;
      orb.style.height = `${size}px`;
      orb.style.left = `${Math.random() * 100}%`;
      orb.style.bottom = '-40px';
      orb.style.borderRadius = '9999px';
      orb.style.pointerEvents = 'none';
      orb.style.background =
        'radial-gradient(circle at 32% 30%, rgba(255, 248, 225, 0.72), rgba(223, 192, 128, 0.22) 55%, rgba(201, 166, 97, 0.04) 100%)';
      orb.style.border = '1px solid rgba(223, 192, 128, 0.28)';
      orb.style.opacity = String(Math.random() * 0.35 + 0.16);
      const duration = Math.random() * 6 + 4;
      orb.style.animation = `tazrzitFloatBubble ${duration}s linear forwards`;

      container.appendChild(orb);
      window.setTimeout(() => {
        orb.remove();
      }, duration * 1000);
    };

    // Seed initial subtle wave immediately
    for (let i = 0; i < 6; i++) {
      window.setTimeout(createBubble, i * 160);
    }
    const intervalId = window.setInterval(createBubble, 420);
    return () => {
      window.clearInterval(intervalId);
      if (container) container.innerHTML = '';
    };
  }, []);

  // Persistent Three.js WebGL Stage with GSAP Choreographed Spin + Implode/Explode
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setAutoSpin(false);
      autoSpinRef.current = false;
    }

    let disposed = false;
    let rafId = 0;
    let timeoutId = 0;
    const isSoftwareGl = detectSoftwareGl();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 440);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
    };
    const handleContextRestored = () => {
      setWebglLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.04, 5.25);

    // 3-Point Studio Lighting + Dynamic Flavor Point Light
    const hemiLight = new THREE.HemisphereLight(0xf3ece0, 0x161412, 0.8);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 2.35);
    keyLight.position.set(3.4, 4.6, 4.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -2.4;
    keyLight.shadow.camera.right = 2.4;
    keyLight.shadow.camera.top = 2.4;
    keyLight.shadow.camera.bottom = -2.4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdfc080, 1.95);
    rimLight.position.set(-3.4, 2.4, -3.8);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0x3eb89a, 2.4, 12);
    accentLight.position.set(0, -1.25, 2.8);
    scene.add(accentLight);

    // Depth Parallax Containers (matching Soda's 3-layer hierarchy)
    const farLeavesGroup = new THREE.Group();
    scene.add(farLeavesGroup);

    const bgBerriesGroup = new THREE.Group();
    scene.add(bgBerriesGroup);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const fgBerriesGroup = new THREE.Group();
    scene.add(fgBerriesGroup);

    const sculptGroup = new THREE.Group();
    stageGroup.add(sculptGroup);

    const glbContainer = new THREE.Group();
    stageGroup.add(glbContainer);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Composite 6-Part Luxury Medallion Sculpture (for photo-backed catalog pieces)
    const innerW = 1.66;
    const innerH = 2.08;
    const goldBorderW = 1.82;
    const goldBorderH = 2.24;
    const outerW = 1.96;
    const outerH = 2.38;

    const reliefGeo = new THREE.PlaneGeometry(innerW, innerH, 76, 96);
    const reliefMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
    });
    const reliefMesh = new THREE.Mesh(reliefGeo, reliefMat);
    reliefMesh.position.z = 0.036;
    reliefMesh.castShadow = !isSoftwareGl;
    reliefMesh.receiveShadow = !isSoftwareGl;
    sculptGroup.add(reliefMesh);

    const backSlabGeo = new THREE.BoxGeometry(outerW - 0.04, outerH - 0.04, 0.09);
    const backMat = new THREE.MeshStandardMaterial({
      color: 0x0e1014,
      roughness: 0.5,
      metalness: 0.24,
    });
    const backSlab = new THREE.Mesh(backSlabGeo, backMat);
    backSlab.position.z = -0.028;
    sculptGroup.add(backSlab);

    const hallmarkTex = createHallmarkBackTexture(maxAniso);
    const hallmarkGeo = new THREE.PlaneGeometry(innerW, innerH);
    const hallmarkMat = new THREE.MeshStandardMaterial({
      map: hallmarkTex,
      roughness: 0.38,
      metalness: 0.52,
    });
    const hallmarkMesh = new THREE.Mesh(hallmarkGeo, hallmarkMat);
    hallmarkMesh.rotation.y = Math.PI;
    hallmarkMesh.position.z = -0.075;
    sculptGroup.add(hallmarkMesh);

    const goldShape = buildHollowFrameShape(goldBorderW, goldBorderH, innerW - 0.01, innerH - 0.01);
    const goldFrameGeo = new THREE.ExtrudeGeometry(goldShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    goldFrameGeo.center();
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9a661,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.5,
      clearcoatRoughness: 0.16,
    });
    const goldFrame = new THREE.Mesh(goldFrameGeo, goldMat);
    goldFrame.position.z = 0.032;
    goldFrame.castShadow = !isSoftwareGl;
    sculptGroup.add(goldFrame);

    const outerShape = buildHollowFrameShape(outerW, outerH, goldBorderW - 0.01, goldBorderH - 0.01);
    const outerFrameGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 2,
    });
    outerFrameGeo.center();
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0x242830,
      metalness: 0.85,
      roughness: 0.34,
    });
    const outerFrame = new THREE.Mesh(outerFrameGeo, outerMat);
    outerFrame.position.z = 0.006;
    sculptGroup.add(outerFrame);

    const studGeo = new THREE.OctahedronGeometry(0.062, 0);
    const studMat = new THREE.MeshStandardMaterial({
      color: 0xdfc080,
      metalness: 0.95,
      roughness: 0.14,
    });
    const corners: [number, number][] = [
      [-goldBorderW / 2 + 0.038, goldBorderH / 2 - 0.038],
      [goldBorderW / 2 - 0.038, goldBorderH / 2 - 0.038],
      [-goldBorderW / 2 + 0.038, -goldBorderH / 2 + 0.038],
      [goldBorderW / 2 - 0.038, -goldBorderH / 2 + 0.038],
    ];
    for (const [cx, cy] of corners) {
      const stud = new THREE.Mesh(studGeo, studMat);
      stud.position.set(cx, cy, 0.115);
      stud.scale.set(1, 1, 0.55);
      sculptGroup.add(stud);
    }

    // Far Background Architectural Filigree Diamonds / Leaves (like Soda l1-l4)
    const farLeafGeo = new THREE.OctahedronGeometry(0.24, 0);
    const farLeafMat = new THREE.MeshStandardMaterial({
      color: 0xdfc080,
      metalness: 0.88,
      roughness: 0.32,
      transparent: true,
      opacity: 0.28,
    });
    const farLeafSpecs: Array<{ x: number; y: number; z: number; scale: number; dur: number }> = [
      { x: -2.4, y: 1.25, z: -2.4, scale: 0.72, dur: 10 },
      { x: 2.35, y: 0.32, z: -2.8, scale: 1.35, dur: 12 },
      { x: 1.95, y: -1.1, z: -2.2, scale: 0.9, dur: 14 },
      { x: -2.1, y: -1.35, z: -2.6, scale: 1.15, dur: 16 },
    ];
    const farLeaves: FarLeafState[] = farLeafSpecs.map((spec, idx) => {
      const mesh = new THREE.Mesh(farLeafGeo, farLeafMat);
      mesh.scale.set(spec.scale, spec.scale * 1.4, spec.scale * 0.35);
      mesh.position.set(spec.x, spec.y, spec.z);
      farLeavesGroup.add(mesh);
      return {
        mesh,
        anchorX: spec.x,
        anchorY: spec.y,
        anchorZ: spec.z,
        dur: spec.dur,
        phase: idx * 1.2,
      };
    });

    // Foreground & Background Floating Heritage Cabochon Gems (Soda b1-b9 equivalent)
    const gemSphereGeo = new THREE.SphereGeometry(0.09, 20, 16);
    const gemCutGeo = new THREE.OctahedronGeometry(0.11, 0);

    const primaryGemMat = new THREE.MeshPhysicalMaterial({
      color: 0x16a07e,
      metalness: 0.14,
      roughness: 0.16,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    const secondaryGemMat = new THREE.MeshPhysicalMaterial({
      color: 0xdfc080,
      metalness: 0.88,
      roughness: 0.2,
      clearcoat: 0.65,
    });

    // Exact proportional composition matching Soda b1..b6 (foreground) & b7..b9 (background)
    const gemSpecs: Array<{
      x: number;
      y: number;
      z: number;
      scale: number;
      layer: 'fg' | 'bg';
      dur: number;
      kind: 0 | 1;
    }> = [
      { x: -1.35, y: 0.72, z: 0.92, scale: 1.28, layer: 'fg', dur: 5, kind: 0 },
      { x: -0.62, y: -0.45, z: 0.86, scale: 0.66, layer: 'fg', dur: 7, kind: 1 },
      { x: 1.15, y: 0.56, z: 0.95, scale: 1.38, layer: 'fg', dur: 6, kind: 0 },
      { x: -0.15, y: 1.16, z: 0.82, scale: 0.88, layer: 'fg', dur: 8, kind: 1 },
      { x: -1.68, y: -0.95, z: 0.74, scale: 0.78, layer: 'fg', dur: 5.5, kind: 0 },
      { x: 1.62, y: -0.22, z: 0.84, scale: 1.08, layer: 'fg', dur: 6.5, kind: 1 },
      { x: -0.78, y: 1.08, z: -1.15, scale: 0.6, layer: 'bg', dur: 9, kind: 0 },
      { x: 0.55, y: -0.15, z: -1.35, scale: 0.54, layer: 'bg', dur: 11, kind: 1 },
      { x: -0.98, y: -1.08, z: -1.1, scale: 0.58, layer: 'bg', dur: 10, kind: 0 },
    ];

    const accentGems: AccentGemState[] = gemSpecs.map((spec, idx) => {
      const geo = spec.kind === 0 ? gemSphereGeo : gemCutGeo;
      const mat = idx % 2 === 0 ? primaryGemMat : secondaryGemMat;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.scale.setScalar(spec.scale);
      mesh.position.set(spec.x, spec.y, spec.z);
      if (spec.layer === 'fg') {
        fgBerriesGroup.add(mesh);
      } else {
        bgBerriesGroup.add(mesh);
      }
      return {
        mesh,
        anchorX: spec.x,
        anchorY: spec.y,
        anchorZ: spec.z,
        baseOffsetX: 0,
        baseOffsetY: 0,
        rx: 0,
        ry: 0,
        angle: (idx * 67) % 360,
        animScale: spec.scale,
        implodeOffsetX: spec.x,
        implodeOffsetY: spec.y,
        implodeOffsetZ: spec.z,
        isImploding: false,
        dur: spec.dur,
        layer: spec.layer,
      };
    });

    // OrbitControls for 360° direct dragging
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI * 0.24;
    controls.maxPolarAngle = Math.PI * 0.76;
    controls.autoRotate = false;

    const handleControlStart = () => {
      resetCamRef.current = false;
    };
    controls.addEventListener('start', handleControlStart);

    // Track pointer globally across window just like Soda hero mouse parallax + force-field
    const handleWindowPointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      _mouseTarget.x = e.clientX / w - 0.5;
      _mouseTarget.y = e.clientY / h - 0.5;

      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        _mouseNormPx.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _mouseNormPx.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      }
    };
    const handleWindowPointerLeave = () => {
      _mouseTarget.set(0, 0);
      _mouseNormPx.set(-9999, -9999);
    };
    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerleave', handleWindowPointerLeave);

    // Loader & GSAP Choreography State
    let activeLoadSeq = 0;
    let activeColorTex: THREE.Texture | null = null;
    let activeDepthTex: THREE.DataTexture | null = null;
    let loadedGlbRoot: THREE.Object3D | null = null;
    const gltfLoader = new GLTFLoader();
    const spinObj = { val: 0, blur: 0 };

    const clearGlb = () => {
      if (loadedGlbRoot) {
        glbContainer.remove(loadedGlbRoot);
        disposeObjectTree(loadedGlbRoot);
        loadedGlbRoot = null;
      }
    };

    const loadVisualAsset = (prod: MarketplaceProduct) => {
      const seq = ++activeLoadSeq;
      const modelUrl = prod.model3dUrl?.trim();

      if (modelUrl) {
        sculptGroup.visible = false;
        clearGlb();
        gltfLoader.load(
          modelUrl,
          (gltf) => {
            if (disposed || seq !== activeLoadSeq) {
              disposeObjectTree(gltf.scene);
              return;
            }
            const root = gltf.scene;
            const box = new THREE.Box3().setFromObject(root);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 2.15 / maxDim;
            root.scale.setScalar(scale);
            root.position.sub(center.multiplyScalar(scale));
            root.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.castShadow = !isSoftwareGl;
                child.receiveShadow = !isSoftwareGl;
              }
            });
            glbContainer.add(root);
            loadedGlbRoot = root;
            setWebglReady(true);
          },
          undefined,
          () => {
            if (!disposed && seq === activeLoadSeq) {
              sculptGroup.visible = true;
            }
          }
        );
        return;
      }

      clearGlb();
      sculptGroup.visible = true;
      const imgUrl = prod.images?.[0];
      if (!imgUrl) {
        setWebglReady(true);
        return;
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed || seq !== activeLoadSeq) return;
        const nextColor = new THREE.Texture(img);
        nextColor.colorSpace = THREE.SRGBColorSpace;
        nextColor.anisotropy = maxAniso;
        nextColor.needsUpdate = true;

        const nextDepth = buildReliefDepthTexture(img);

        reliefMat.map = nextColor;
        reliefMat.displacementMap = nextDepth;
        reliefMat.displacementScale = 0.14;
        reliefMat.bumpMap = nextDepth;
        reliefMat.bumpScale = 0.032;
        reliefMat.needsUpdate = true;

        activeColorTex?.dispose();
        activeDepthTex?.dispose();
        activeColorTex = nextColor;
        activeDepthTex = nextDepth;

        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }
        setWebglReady(true);
      };
      img.src = imgUrl;
    };

    const triggerProductSwitch = (prod: MarketplaceProduct, animateTransition: boolean) => {
      const theme = STAGE_THEMES[prod.categorySlug] || DEFAULT_THEME;
      _targetAccentColor.setHex(theme.accentHex);
      _targetGemPrimary.setHex(theme.gemPrimary);
      _targetGemSecondary.setHex(theme.gemSecondary);

      if (heroSectionRef.current) {
        if (animateTransition && !prefersReducedMotion) {
          gsap.to(heroSectionRef.current, {
            '--stage-inner': theme.inner,
            '--stage-mid': theme.mid,
            '--stage-outer': theme.outer,
            duration: 1.5,
            ease: 'power2.inOut',
          });
        } else {
          heroSectionRef.current.style.setProperty('--stage-inner', theme.inner);
          heroSectionRef.current.style.setProperty('--stage-mid', theme.mid);
          heroSectionRef.current.style.setProperty('--stage-outer', theme.outer);
        }
      }

      if (!animateTransition || prefersReducedMotion) {
        loadVisualAsset(prod);
        return;
      }

      switchTimelineRef.current?.kill();
      isSwitchingRef.current = true;
      setIsSwitching(true);

      // 1. Centerpiece 720° Spin + Peak Motion-Blur Texture/Model Swap (Soda step 2)
      spinObj.val = 0;
      spinObj.blur = 0;

      const masterTl = gsap.timeline({
        onComplete: () => {
          isSwitchingRef.current = false;
          setIsSwitching(false);
          renderer.domElement.style.filter = 'none';
          spinObj.val = 0;
        },
      });
      switchTimelineRef.current = masterTl;

      masterTl
        .to(spinObj, {
          val: Math.PI * 2,
          blur: 14,
          duration: 0.6,
          ease: 'power2.in',
          onUpdate: () => {
            renderer.domElement.style.filter = `blur(${spinObj.blur.toFixed(1)}px)`;
          },
          onComplete: () => {
            loadVisualAsset(prod);
          },
        })
        .to(spinObj, {
          val: Math.PI * 4,
          blur: 0,
          duration: 1.45,
          ease: 'back.out(0.7)',
          onUpdate: () => {
            renderer.domElement.style.filter =
              spinObj.blur > 0.2 ? `blur(${spinObj.blur.toFixed(1)}px)` : 'none';
          },
        });

      // 2. Berries / Gems Choreographed Implode -> Swap Color -> Explode to New Random Coordinates (Soda step 3)
      accentGems.forEach((gem, idx) => {
        const specScale = gemSpecs[idx].scale;
        gem.isImploding = true;
        gem.implodeOffsetX = gem.mesh.position.x;
        gem.implodeOffsetY = gem.mesh.position.y;
        gem.implodeOffsetZ = gem.mesh.position.z;
        const startAngle = gem.angle;
        const nextBaseOffsetX = (Math.random() - 0.5) * 0.72;
        const nextBaseOffsetY = (Math.random() - 0.5) * 0.56;
        const gemObj = {
          x: gem.mesh.position.x,
          y: gem.mesh.position.y,
          z: gem.mesh.position.z,
          scale: specScale,
          angle: startAngle,
        };

        const gemTl = gsap.timeline();
        gemTl
          .to(gemObj, {
            x: 0,
            y: 0,
            z: -0.45,
            scale: 0.1 * specScale,
            angle: startAngle + 45,
            duration: 0.5,
            ease: 'power2.in',
            onUpdate: () => {
              gem.implodeOffsetX = gemObj.x;
              gem.implodeOffsetY = gemObj.y;
              gem.implodeOffsetZ = gemObj.z;
              gem.animScale = gemObj.scale;
              gem.angle = gemObj.angle;
            },
          })
          .to(gemObj, { duration: 0.3 })
          .to(gemObj, {
            x: gem.anchorX + nextBaseOffsetX,
            y: gem.anchorY + nextBaseOffsetY,
            z: gem.anchorZ,
            scale: specScale,
            angle: startAngle + 90,
            duration: 0.9,
            ease: 'back.out(1.5)',
            onUpdate: () => {
              gem.implodeOffsetX = gemObj.x;
              gem.implodeOffsetY = gemObj.y;
              gem.implodeOffsetZ = gemObj.z;
              gem.animScale = gemObj.scale;
              gem.angle = gemObj.angle;
            },
            onComplete: () => {
              gem.baseOffsetX = nextBaseOffsetX;
              gem.baseOffsetY = nextBaseOffsetY;
              gem.rx = 0;
              gem.ry = 0;
              gem.isImploding = false;
            },
          });
      });
    };

    bridgeRef.current = { triggerProductSwitch };

    let lastTime = performance.now();
    let ambientSpinRad = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status =
          sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 6);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      const timeSec = now * 0.001;
      lastTime = now;

      // Smooth cursor lerp 0.05 (Soda parameter)
      _mouseSmoothed.x += (_mouseTarget.x - _mouseSmoothed.x) * 0.05;
      _mouseSmoothed.y += (_mouseTarget.y - _mouseSmoothed.y) * 0.05;

      // Smooth jewel-tone lighting morph
      const lerpAlpha = 1 - Math.exp(-4.5 * dt);
      accentLight.color.lerp(_targetAccentColor, lerpAlpha);
      primaryGemMat.color.lerp(_targetGemPrimary, lerpAlpha);
      secondaryGemMat.color.lerp(_targetGemSecondary, lerpAlpha);

      // Centerpiece Cursor Tilt + Switch Spin
      if (autoSpinRef.current && !prefersReducedMotion && !isSwitchingRef.current) {
        ambientSpinRad += dt * 0.28;
      }

      const targetTiltY = _mouseSmoothed.x * 0.68 + ambientSpinRad + spinObj.val;
      const targetTiltX = _mouseSmoothed.y * 0.34;
      stageGroup.rotation.y = targetTiltY;
      stageGroup.rotation.x = THREE.MathUtils.damp(stageGroup.rotation.x, targetTiltX, 6, dt);

      // Layer Parallax Multipliers (Soda proportions: FG x60, BG x-30, Leaves x-15)
      fgBerriesGroup.position.x = _mouseSmoothed.x * 0.45;
      fgBerriesGroup.position.y = -_mouseSmoothed.y * 0.45;

      bgBerriesGroup.position.x = -_mouseSmoothed.x * 0.22;
      bgBerriesGroup.position.y = _mouseSmoothed.y * 0.22;

      farLeavesGroup.position.x = -_mouseSmoothed.x * 0.12;
      farLeavesGroup.position.y = _mouseSmoothed.y * 0.12;

      // Floating Far Filigree Leaves (10 + i*2s periods, ±20px/15px/15deg equivalent)
      for (let i = 0; i < farLeaves.length; i++) {
        const leaf = farLeaves[i];
        const phase = (timeSec + leaf.phase) * ((Math.PI * 2) / leaf.dur);
        leaf.mesh.position.x = leaf.anchorX + Math.cos(phase * 0.5) * 0.12;
        leaf.mesh.position.y = leaf.anchorY + Math.sin(phase) * 0.16;
        leaf.mesh.rotation.z = Math.sin(phase * 0.3) * 0.26;
      }

      // Floating Foreground & Background Gems with Force-Field Repulsion (Soda radius 400px equiv)
      const cursorWorldX = _mouseNormPx.x * 2.55;
      const cursorWorldY = _mouseNormPx.y * 1.55;
      const repulseRadius = 1.65;

      for (let i = 0; i < accentGems.length; i++) {
        const gem = accentGems[i];
        if (gem.isImploding) {
          gem.mesh.position.set(gem.implodeOffsetX, gem.implodeOffsetY, gem.implodeOffsetZ);
          gem.mesh.scale.setScalar(gem.animScale);
          gem.mesh.rotation.z = THREE.MathUtils.degToRad(gem.angle);
          gem.mesh.rotation.y += dt * 1.2;
          continue;
        }

        const worldBaseX = gem.anchorX + gem.baseOffsetX;
        const worldBaseY = gem.anchorY + gem.baseOffsetY;
        const diffX = cursorWorldX - (worldBaseX + gem.rx);
        const diffY = cursorWorldY - (worldBaseY + gem.ry);
        const dist = Math.sqrt(diffX * diffX + diffY * diffY);

        let targetRx = 0;
        let targetRy = 0;
        let speedMult = 1;

        if (_mouseNormPx.x > -10 && dist < repulseRadius && dist > 0.001) {
          const force = (repulseRadius - dist) / repulseRadius;
          targetRx = (diffX / dist) * force * -0.58;
          targetRy = (diffY / dist) * force * -0.58;
          speedMult = 1 + force * 5;
        }

        gem.rx += (targetRx - gem.rx) * 0.1;
        gem.ry += (targetRy - gem.ry) * 0.1;
        gem.angle += 12 * dt * speedMult;

        const phase = (timeSec + i * 0.7) * ((Math.PI * 2) / gem.dur);
        const floatY = Math.sin(phase) * 0.1;
        const floatAngleDeg = Math.cos(phase) * 6;

        gem.mesh.position.set(worldBaseX + gem.rx, worldBaseY + gem.ry + floatY, gem.anchorZ);
        gem.mesh.scale.setScalar(gem.animScale);
        gem.mesh.rotation.z = THREE.MathUtils.degToRad(gem.angle + floatAngleDeg);
        gem.mesh.rotation.y += dt * 0.45 * speedMult;
      }

      if (resetCamRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, 0, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.04, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 5.25, 6, dt);
        controls.target.set(0, 0, 0);
        if (Math.abs(camera.position.x) < 0.01 && Math.abs(camera.position.z - 5.25) < 0.01) {
          resetCamRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      timeoutId = window.setTimeout(tick, 40);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 360);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      switchTimelineRef.current?.kill();
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerleave', handleWindowPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();

      clearGlb();
      reliefGeo.dispose();
      reliefMat.dispose();
      backSlabGeo.dispose();
      backMat.dispose();
      hallmarkGeo.dispose();
      hallmarkMat.dispose();
      hallmarkTex.dispose();
      goldFrameGeo.dispose();
      goldMat.dispose();
      outerFrameGeo.dispose();
      outerMat.dispose();
      studGeo.dispose();
      studMat.dispose();
      farLeafGeo.dispose();
      farLeafMat.dispose();
      gemSphereGeo.dispose();
      gemCutGeo.dispose();
      primaryGemMat.dispose();
      secondaryGemMat.dispose();
      activeColorTex?.dispose();
      activeDepthTex?.dispose();
      envTarget.dispose();
      renderer.dispose();
      bridgeRef.current = null;
    };
  }, []);

  // Load initial piece & run GSAP switch transition when index changes
  const prevLoadedIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!activeProduct || !bridgeRef.current) return;
    const isSwitch =
      prevLoadedIdRef.current !== null && prevLoadedIdRef.current !== activeProduct.id;
    prevLoadedIdRef.current = activeProduct.id;
    bridgeRef.current.triggerProductSwitch(activeProduct, isSwitch);
  }, [activeProduct]);

  if (!activeProduct) return null;

  const isWishlisted = wishlistIds.includes(activeProduct.id);
  const hasDiscount =
    typeof activeProduct.salePriceMad === 'number' &&
    activeProduct.salePriceMad > 0 &&
    activeProduct.salePriceMad < activeProduct.priceMad;
  const displayPrice = hasDiscount ? activeProduct.salePriceMad! : activeProduct.priceMad;
  const hasReal3D = Boolean(activeProduct.model3dUrl?.trim());

  const handleSelectIndex = (nextIdx: number) => {
    if (showcaseItems.length === 0 || isSwitching) return;
    setActiveIndex((nextIdx + showcaseItems.length) % showcaseItems.length);
  };

  const handleAddActive = () => {
    if (!activeProduct.inStock || activeProduct.stockQuantity <= 0) return;
    onAddToCart(activeProduct);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section
      ref={heroSectionRef}
      aria-label={hc.eyebrow}
      style={
        {
          '--stage-inner': activeTheme.inner,
          '--stage-mid': activeTheme.mid,
          '--stage-outer': activeTheme.outer,
          background:
            'radial-gradient(circle at center, var(--stage-inner) 0%, var(--stage-mid) 50%, var(--stage-outer) 100%)',
        } as React.CSSProperties
      }
      className="relative flex min-h-[calc(100vh-76px)] w-full flex-col justify-between overflow-hidden border-b border-[#2D3138]"
    >
      {/* Rising Champagne Bubbles Layer */}
      <div
        ref={bubblesRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      />

      {/* Full-Stage Interactive 3D WebGL Layer (Centerpiece + Parallax Gems + Filigree) */}
      <div
        className="tazrzit-hero-float pointer-events-none relative mx-auto my-2 flex h-[360px] w-full max-w-4xl items-center justify-center sm:h-[430px] lg:pointer-events-none lg:absolute lg:inset-0 lg:my-0 lg:h-full lg:max-w-none"
        style={{ zIndex: 10 }}
      >
        {(!webglReady || webglLost) && activeProduct.images?.[0] && (
          <img
            src={activeProduct.images[0]}
            alt={activeProduct.title[locale]}
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute h-[74%] w-auto max-w-[70%] object-contain opacity-90"
          />
        )}
        <div
          ref={mountRef}
          aria-label={activeProduct.title[locale]}
          className="pointer-events-auto h-full w-full cursor-grab active:cursor-grabbing"
        />
      </div>

      {/* Top Centered Minimal Stage Bar (Solid obsidian controls, zero backdrop-blur over WebGL) */}
      <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 pt-4 sm:px-6 lg:px-8">
        <span className="apple-glass-webgl inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-white">
          <Box className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="whitespace-nowrap">{hc.dragHint}</span>
        </span>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoSpin((prev) => !prev)}
            aria-label={autoSpin ? hc.pauseSpin : hc.autoSpin}
            title={autoSpin ? hc.pauseSpin : hc.autoSpin}
            className="apple-glass-webgl flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white"
          >
            {autoSpin ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              resetCamRef.current = true;
            }}
            aria-label={hc.resetView}
            title={hc.resetView}
            className="apple-glass-webgl flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Left & Right Hero Columns Framed Around the 3D Centerpiece */}
      <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between gap-8 px-4 pb-8 pt-4 sm:px-6 lg:flex-row lg:items-stretch lg:px-8 lg:pb-10 lg:pt-6">
        {/* Left Column: Monumental Title + Editorial Copy + CTA + Guild Badge */}
        <div className="pointer-events-auto flex max-w-md flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#DFC080]">
              {hc.eyebrow}
            </p>
            <h1 className="font-display mt-2 text-5xl font-semibold leading-[0.88] tracking-tight text-[#F5F0E8] sm:text-6xl xl:text-7xl">
              <span className="block">{hc.leftLine1}</span>
              <span className="block text-[#DFC080]">{hc.leftLine2}</span>
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#E8DCC8]/90 sm:text-base">
              {mt.homeSubheadline}
            </p>

            {/* Primary CTA (Soda pill-btn feel adapted cleanly) + Bag & Quick View */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onViewProduct(activeProduct)}
                className="inline-flex cursor-pointer items-center gap-3 rounded-full bg-[#0B0C0E]/85 py-1.5 pe-1.5 ps-5 text-xs font-semibold uppercase tracking-wider text-[#F5F0E8] ring-1 ring-[#C9A661]/60 transition-transform hover:-translate-y-0.5 hover:bg-[#131518]"
              >
                <span>{mt.viewDetails}</span>
                <span className="apple-glass-webgl flex h-9 w-9 items-center justify-center rounded-full text-white">
                  <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                </span>
              </button>

              <button
                type="button"
                disabled={!activeProduct.inStock || activeProduct.stockQuantity <= 0}
                onClick={handleAddActive}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C9A661] bg-[#C9A661] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#0B0C0E] transition-colors hover:bg-[#DFC080] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{mt.addedToCart}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{mt.addToCart}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onQuickView(activeProduct)}
                aria-label={mt.quickView}
                title={mt.quickView}
                className="apple-glass-webgl inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(activeProduct.id)}
                aria-label={isWishlisted ? mt.removeFromWishlist : mt.addToWishlist}
                title={isWishlisted ? mt.removeFromWishlist : mt.addToWishlist}
                className={`apple-glass-webgl inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full ${
                  isWishlisted ? 'apple-glass-active text-[#DFC080]' : ''
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Heritage Guild Award Badge (Soda bottom-left .award-badge) */}
          <div className="mt-auto hidden items-center gap-3.5 lg:flex">
            <div className="apple-glass-webgl flex h-12 w-12 items-center justify-center rounded-[14px] text-[#DFC080]">
              <Award className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#C9A661]">
                {hc.awardTitle}
              </span>
              <span className="text-xs font-semibold tracking-wider text-[#F5F0E8]">
                {hc.awardSubtitle}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Overlapping Interactive Piece Carousel + Nav + Active Info + Side Title */}
        <div className="pointer-events-auto flex flex-col justify-between gap-6 lg:w-[340px] lg:items-end lg:text-end">
          <div className="flex w-full flex-col gap-3 lg:items-end">
            {/* Active Showcase Piece Meta Readout */}
            <div className="w-full rounded-2xl border border-[#2D3138] bg-[#0B0C0E]/88 px-4 py-3 text-start">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#A7ADB7]">
                <span className="font-semibold text-[#C9A661]">
                  {hasReal3D ? hc.interactiveModelTag : hc.interactiveSculptTag}
                </span>
                <span className="font-data tabular-nums">
                  {safeIndex + 1} / {showcaseItems.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onViewProduct(activeProduct)}
                className="font-display mt-1 block w-full truncate text-start text-xl font-semibold text-[#F5F0E8] transition-colors hover:text-[#DFC080]"
              >
                {activeProduct.title[locale]}
              </button>
              <div className="mt-1 flex items-baseline justify-between gap-2 font-data text-xs tabular-nums">
                <span className="font-semibold text-[#DFC080]">
                  {formatMad(displayPrice, locale)}
                </span>
                <span className="text-[#8E95A0]">{activeProduct.silverPurity[locale]}</span>
              </div>
            </div>

            {/* 2 Overlapping Floating Piece Cards (Soda .carousel-cards) */}
            <div className="mt-7 grid w-full grid-cols-2 gap-3.5">
              {visibleCardIndices.map((idx) => {
                const item = showcaseItems[idx];
                const isActive = idx === safeIndex;
                const price =
                  typeof item.salePriceMad === 'number' &&
                  item.salePriceMad > 0 &&
                  item.salePriceMad < item.priceMad
                    ? item.salePriceMad
                    : item.priceMad;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isSwitching}
                    onClick={() => handleSelectIndex(idx)}
                    className={`group relative flex cursor-pointer flex-col items-center rounded-3xl border px-3 pb-3.5 pt-16 text-center transition-all duration-300 disabled:cursor-wait ${
                      isActive
                        ? 'border-[#DFC080] bg-[#131518]/95 shadow-[0_14px_34px_rgba(201,166,97,0.18)]'
                        : 'border-[#2D3138] bg-[#0B0C0E]/88 hover:border-[#C9A661]/65 hover:bg-[#131518]/95'
                    }`}
                  >
                    {item.images?.[0] && (
                      <img
                        src={item.images[0]}
                        alt={item.title[locale]}
                        referrerPolicy="no-referrer"
                        className="pointer-events-none -mt-24 h-28 w-28 rounded-2xl border border-[#2D3138] object-cover shadow-[0_18px_30px_rgba(0,0,0,0.6)] transition-transform duration-500 ease-out group-hover:-translate-y-4 group-hover:-rotate-6 group-hover:scale-110"
                      />
                    )}
                    <span className="mt-3 line-clamp-1 w-full text-xs font-semibold text-[#F5F0E8]">
                      {item.title[locale]}
                    </span>
                    <span className="font-data mt-0.5 text-[11px] tabular-nums text-[#DFC080]">
                      {formatMad(price, locale)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Circular Arrow Navigation + Quick Dots + Explore Shop */}
            <div className="flex w-full items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C9A661] transition-colors hover:text-[#DFC080]"
              >
                <span>{hc.exploreCollection}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSwitching}
                  onClick={() => handleSelectIndex(safeIndex - 1)}
                  aria-label={hc.prevPiece}
                  title={hc.prevPiece}
                  className="apple-glass-webgl flex h-9 w-9 cursor-pointer items-center justify-center rounded-full disabled:opacity-45"
                >
                  <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={isSwitching}
                  onClick={() => handleSelectIndex(safeIndex + 1)}
                  aria-label={hc.nextPiece}
                  title={hc.nextPiece}
                  className="apple-glass-webgl flex h-9 w-9 cursor-pointer items-center justify-center rounded-full disabled:opacity-45"
                >
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Bottom Monumental Headline (Soda .side-title) */}
          <h2 className="font-display hidden text-5xl font-semibold leading-[0.88] tracking-tight text-[#F5F0E8] lg:block xl:text-6xl">
            <span className="block">{hc.rightLine1}</span>
            <span className="block text-[#DFC080]">{hc.rightLine2}</span>
          </h2>
        </div>
      </div>
    </section>
  );
};
