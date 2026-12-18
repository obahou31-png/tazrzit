import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import { Locale } from '../types/sizing';

export const HERO_3D_PORTRAIT_URL = '/assets/aistudio/___3__f02d22c2.jpeg';

interface HeroPortrait3DProps {
  locale: Locale;
  compact?: boolean;
  onExploreHeritage?: () => void;
}

const COPY: Record<
  Locale,
  {
    badge: string;
    title: string;
    hint: string;
    autoSpin: string;
    pauseSpin: string;
    resetView: string;
  }
> = {
  en: {
    badge: '3D Relief · Tiznit',
    title: 'Amazigh Sovereign Crown',
    hint: 'Drag to orbit 3D relief',
    autoSpin: 'Auto-orbit 3D showcase',
    pauseSpin: 'Pause 3D orbit',
    resetView: 'Reset 3D view',
  },
  fr: {
    badge: 'Relief 3D · Tiznit',
    title: 'Couronne Souveraine Amazighe',
    hint: 'Glisser pour pivoter en 3D',
    autoSpin: 'Rotation 3D automatique',
    pauseSpin: 'Mettre en pause la rotation',
    resetView: 'Réinitialiser la vue 3D',
  },
  ar: {
    badge: 'مجسم 3D · تيزنيت',
    title: 'التاج الملكي الأمازيغي',
    hint: 'اسحب للتدوير ثلاثي الأبعاد',
    autoSpin: 'تدوير تلقائي 3D',
    pauseSpin: 'إيقاف التدوير',
    resetView: 'إعادة ضبط العرض',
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
  canvas.height = 896;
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
    ctx.moveTo(256, 250);
    ctx.lineTo(256, 430);
    ctx.moveTo(192, 286);
    ctx.bezierCurveTo(222, 330, 222, 355, 192, 396);
    ctx.moveTo(320, 286);
    ctx.bezierCurveTo(290, 330, 290, 355, 320, 396);
    ctx.moveTo(205, 341);
    ctx.lineTo(307, 341);
    ctx.stroke();

    ctx.fillStyle = '#DFC080';
    ctx.textAlign = 'center';
    ctx.font = '600 42px Georgia, serif';
    ctx.fillText('TAZRZIT', 256, 515);

    ctx.fillStyle = '#C9A661';
    ctx.font = '500 18px sans-serif';
    ctx.fillText('TIZNIT · ANTI-ATLAS · MOROCCO', 256, 558);

    ctx.fillStyle = '#A7ADB7';
    ctx.font = '500 15px monospace';
    ctx.fillText('925 STERLING SILVER HERITAGE EDITION', 256, 610);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function buildReliefDepthTexture(img: HTMLImageElement): THREE.DataTexture {
  const w = 180;
  const h = 320;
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
        // Boost warm gold/coral metallic & jewelry highlights subtly forward
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
        const edgeFade = Math.max(0, 1 - Math.pow(nx * nx * 0.85 + ny * ny * 0.72, 2.2));
        raw[y * w + x] = Math.min(1, (luma * 0.78 + sat * 0.22) * (0.25 + 0.75 * edgeFade));
      }
    }
  }

  // Smooth 3x3 box pass twice for silky sculpted bas-relief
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

const _pointerTarget = new THREE.Vector2(0, 0);

export const HeroPortrait3D: React.FC<HeroPortrait3DProps> = ({
  locale,
  compact = false,
  onExploreHeritage,
}) => {
  const t = COPY[locale];
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const autoRotateRef = useRef<boolean>(true);
  const resetAnimRef = useRef<boolean>(false);

  const [autoSpin, setAutoSpin] = useState(true);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoSpin;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoSpin;
    }
  }, [autoSpin]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let timeoutId = 0;
    const isSoftwareGl = detectSoftwareGl();

    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 300);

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
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0c0e);
    scene.fog = new THREE.FogExp2(0x0b0c0e, 0.08);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0.28, 0.08, 4.75);
    cameraRef.current = camera;

    // Warm key, cool fill, antique-gold rim rig
    const hemiLight = new THREE.HemisphereLight(0xdbe6f6, 0x161412, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.25);
    keyLight.position.set(3.2, 4.4, 4.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdfc080, 1.85);
    rimLight.position.set(-3.0, 2.2, -3.5);
    scene.add(rimLight);

    const accentWarm = new THREE.PointLight(0xc9a661, 1.4, 9);
    accentWarm.position.set(0, -1.5, 2.5);
    scene.add(accentWarm);

    // 6-part composite 3D Medallion Plaque Group (ratio 422:750 = 1.48 : 2.63)
    const plaqueGroup = new THREE.Group();
    scene.add(plaqueGroup);

    const innerW = 1.48;
    const innerH = 2.63;
    const goldBorderW = 1.62;
    const goldBorderH = 2.77;
    const outerW = 1.74;
    const outerH = 2.89;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Part 1: Relief Portrait Geometry (displaced once image loads)
    const reliefGeo = new THREE.PlaneGeometry(innerW, innerH, 84, 148);
    const reliefMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.44,
      metalness: 0.08,
      clearcoat: 0.35,
      clearcoatRoughness: 0.26,
    });
    const reliefMesh = new THREE.Mesh(reliefGeo, reliefMat);
    reliefMesh.position.z = 0.03;
    reliefMesh.castShadow = !isSoftwareGl;
    reliefMesh.receiveShadow = !isSoftwareGl;
    plaqueGroup.add(reliefMesh);

    // Part 2: Obsidian Backing Slab + Engraved Hallmark Back
    const backSlabGeo = new THREE.BoxGeometry(outerW - 0.04, outerH - 0.04, 0.08);
    const backMat = new THREE.MeshStandardMaterial({
      color: 0x0e1014,
      roughness: 0.55,
      metalness: 0.18,
    });
    const backSlab = new THREE.Mesh(backSlabGeo, backMat);
    backSlab.position.z = -0.025;
    plaqueGroup.add(backSlab);

    const hallmarkTex = createHallmarkBackTexture(maxAniso);
    const hallmarkGeo = new THREE.PlaneGeometry(innerW, innerH);
    const hallmarkMat = new THREE.MeshStandardMaterial({
      map: hallmarkTex,
      roughness: 0.42,
      metalness: 0.48,
    });
    const hallmarkMesh = new THREE.Mesh(hallmarkGeo, hallmarkMat);
    hallmarkMesh.rotation.y = Math.PI;
    hallmarkMesh.position.z = -0.068;
    plaqueGroup.add(hallmarkMesh);

    // Part 3: Brushed Antique Gold Beveled Inner Frame
    const goldShape = buildHollowFrameShape(goldBorderW, goldBorderH, innerW - 0.01, innerH - 0.01);
    const goldFrameGeo = new THREE.ExtrudeGeometry(goldShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    goldFrameGeo.center();
    goldFrameGeo.computeTangents();
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xc9a661,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
    });
    const goldFrame = new THREE.Mesh(goldFrameGeo, goldMat);
    goldFrame.position.z = 0.03;
    goldFrame.castShadow = !isSoftwareGl;
    plaqueGroup.add(goldFrame);

    // Part 4: Dark Gunmetal Outer Architectural Rail
    const outerShape = buildHollowFrameShape(outerW, outerH, goldBorderW - 0.01, goldBorderH - 0.01);
    const outerFrameGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.13,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.016,
      bevelSegments: 2,
    });
    outerFrameGeo.center();
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0x242830,
      metalness: 0.84,
      roughness: 0.36,
    });
    const outerFrame = new THREE.Mesh(outerFrameGeo, outerMat);
    outerFrame.position.z = 0.005;
    plaqueGroup.add(outerFrame);

    // Part 5: 4 Corner Amazigh Faceted Gold Rivet Studs
    const studGeo = new THREE.OctahedronGeometry(0.058, 0);
    const studMat = new THREE.MeshStandardMaterial({
      color: 0xdfc080,
      metalness: 0.95,
      roughness: 0.15,
    });
    const corners: [number, number][] = [
      [-goldBorderW / 2 + 0.035, goldBorderH / 2 - 0.035],
      [goldBorderW / 2 - 0.035, goldBorderH / 2 - 0.035],
      [-goldBorderW / 2 + 0.035, -goldBorderH / 2 + 0.035],
      [goldBorderW / 2 - 0.035, -goldBorderH / 2 + 0.035],
    ];
    for (const [cx, cy] of corners) {
      const stud = new THREE.Mesh(studGeo, studMat);
      stud.position.set(cx, cy, 0.11);
      stud.scale.set(1, 1, 0.55);
      plaqueGroup.add(stud);
    }

    // Part 6: Grounding Contact Shadow + Ambient Gold Filigree Motes
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(64, 64, 6, 64, 64, 60);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(2.4, 0.9);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.62;
    scene.add(shadowMesh);

    const moteCount = 36;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 3.4;
      motePos[i * 3 + 1] = (Math.random() - 0.5) * 3.6;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 1.8 - 0.2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xdfc080,
      size: 0.032,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.85;
    controlsRef.current = controls;

    const handleControlStart = () => {
      resetAnimRef.current = false;
    };
    controls.addEventListener('start', handleControlStart);

    // Subtle hover parallax without overriding drag
    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      _pointerTarget.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      _pointerTarget.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const handlePointerLeave = () => {
      _pointerTarget.set(0, 0);
    };
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    let colorTex: THREE.Texture | null = null;
    let depthTex: THREE.DataTexture | null = null;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      colorTex = new THREE.Texture(img);
      colorTex.colorSpace = THREE.SRGBColorSpace;
      colorTex.anisotropy = maxAniso;
      colorTex.needsUpdate = true;

      depthTex = buildReliefDepthTexture(img);

      reliefMat.map = colorTex;
      reliefMat.displacementMap = depthTex;
      reliefMat.displacementScale = 0.14;
      reliefMat.bumpMap = depthTex;
      reliefMat.bumpScale = 0.032;
      reliefMat.needsUpdate = true;

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      setWebglReady(true);
    };
    img.src = HERO_3D_PORTRAIT_URL;

    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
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
      lastTime = now;

      // Smooth hover relief tilt + gentle float
      plaqueGroup.position.y = Math.sin(now * 0.0014) * 0.032;
      plaqueGroup.rotation.x = THREE.MathUtils.damp(
        plaqueGroup.rotation.x,
        -_pointerTarget.y * 0.06,
        5,
        dt
      );
      plaqueGroup.rotation.y = THREE.MathUtils.damp(
        plaqueGroup.rotation.y,
        _pointerTarget.x * 0.08,
        5,
        dt
      );
      motes.rotation.y += dt * 0.05;

      if (resetAnimRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, 0.28, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.08, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 4.75, 6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, 0, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, 0, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, 0, 6, dt);
        if (
          Math.abs(camera.position.x - 0.28) < 0.01 &&
          Math.abs(camera.position.z - 4.75) < 0.01
        ) {
          resetAnimRef.current = false;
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
        const w = Math.max(entry.contentRect.width, 220);
        const h = Math.max(entry.contentRect.height, 280);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      controls.dispose();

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
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      colorTex?.dispose();
      depthTex?.dispose();
      envTarget.dispose();
      renderer.dispose();

      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, []);

  const handleResetView = () => {
    resetAnimRef.current = true;
  };

  return (
    <div
      className={`relative overflow-hidden border border-[#C9A661]/60 bg-[#0B0C0E] shadow-2xl ${
        compact ? 'aspect-[4/5] max-h-[340px] w-full' : 'aspect-[9/13] max-h-[460px] w-full max-w-[340px]'
      }`}
    >
      {/* Fallback image before WebGL canvas paints */}
      {!webglReady && (
        <img
          src={HERO_3D_PORTRAIT_URL}
          alt={t.title}
          className="absolute inset-0 h-full w-full object-cover opacity-90"
        />
      )}

      {/* Isolated Three.js Canvas Mount */}
      <div
        ref={mountRef}
        aria-label={t.title}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Top Static Badge & Minimal Controls (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
        <span className="inline-flex items-center gap-1.5 border border-[#C9A661]/55 bg-[#0B0C0E]/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#DFC080]">
          <Box className="h-3 w-3 text-[#C9A661]" aria-hidden="true" />
          <span>{t.badge}</span>
        </span>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoSpin((prev) => !prev)}
            aria-label={autoSpin ? t.pauseSpin : t.autoSpin}
            title={autoSpin ? t.pauseSpin : t.autoSpin}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#C9A661]/55 bg-[#0B0C0E]/90 text-[#F5F0E8] transition-colors hover:border-[#DFC080] hover:text-[#DFC080]"
          >
            {autoSpin ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label={t.resetView}
            title={t.resetView}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#C9A661]/55 bg-[#0B0C0E]/90 text-[#F5F0E8] transition-colors hover:border-[#DFC080] hover:text-[#DFC080]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#C9A661]" />
          </button>
        </div>
      </div>

      {/* Bottom Compact Caption Dock */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/75 to-transparent px-3.5 pb-3 pt-6">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="font-display text-base font-semibold leading-tight text-[#F5F0E8]">
              {t.title}
            </p>
            <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[#C9A661]">
              {t.hint}
            </p>
          </div>
          {onExploreHeritage && (
            <button
              type="button"
              onClick={onExploreHeritage}
              className="pointer-events-auto shrink-0 cursor-pointer border border-[#C9A661]/70 bg-[#131518] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#DFC080] hover:bg-[#C9A661] hover:text-[#0B0C0E]"
            >
              3D
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
