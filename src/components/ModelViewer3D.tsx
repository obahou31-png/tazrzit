import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RotateCcw, RotateCw } from 'lucide-react';
import { MARKETPLACE_TRANSLATIONS } from '../data/marketplaceTranslations';
import { Locale } from '../types/sizing';

interface ModelViewer3DProps {
  modelUrl: string;
  locale: Locale;
  title: string;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGLRenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|ANGLE \(Google, Vulkan .* SwiftShader/i.test(
      rendererStr
    );
  } catch {
    return false;
  }
}

export const ModelViewer3D: React.FC<ModelViewer3DProps> = ({
  modelUrl,
  locale,
  title,
}) => {
  const mt = MARKETPLACE_TRANSLATIONS[locale];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loadingPct, setLoadingPct] = useState<number | null>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const renderFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !modelUrl) return;

    let disposed = false;
    setLoadingPct(5);
    setErrorMsg(null);

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 360);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0c0e);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 100);
    camera.position.set(0, 1.1, 3.6);
    cameraRef.current = camera;

    const keyLight = new THREE.DirectionalLight(0xfff4df, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd7e3f4, 1.2);
    fillLight.position.set(-4, 2, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xdfc080, 1.6);
    rimLight.position.set(0, 3, -5);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.3;
    controls.maxDistance = 8.0;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.4;
    controlsRef.current = controls;

    let rafId = 0;
    let renderScheduled = false;

    const renderFrame = () => {
      renderScheduled = false;
      if (disposed) return;
      controls.update();
      renderer.render(scene, camera);
      if (controls.autoRotate) {
        scheduleRender();
      }
    };

    const scheduleRender = () => {
      if (disposed || renderScheduled) return;
      renderScheduled = true;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    renderFnRef.current = scheduleRender;
    controls.addEventListener('change', scheduleRender);

    let loadedRoot: THREE.Object3D | null = null;
    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        loadedRoot = gltf.scene;

        const box = new THREE.Box3().setFromObject(loadedRoot);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 2.0 / maxDim;

        loadedRoot.scale.setScalar(scale);
        loadedRoot.position.sub(center.multiplyScalar(scale));
        scene.add(loadedRoot);

        setLoadingPct(null);
        scheduleRender();
      },
      (progress) => {
        if (disposed) return;
        if (progress.total > 0) {
          setLoadingPct(Math.min(99, Math.round((progress.loaded / progress.total) * 100)));
        }
      },
      () => {
        if (disposed) return;
        setLoadingPct(null);
        setErrorMsg(mt.viewerError);
      }
    );

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 340);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        scheduleRender();
      }
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', scheduleRender);
      controls.dispose();
      if (loadedRoot) {
        loadedRoot.traverse((obj) => {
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
      envTarget.dispose();
      renderer.dispose();
      controlsRef.current = null;
      cameraRef.current = null;
      renderFnRef.current = null;
    };
  }, [modelUrl, mt.viewerError]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
      renderFnRef.current?.();
    }
  }, [autoRotate]);

  const handleReset = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 1.1, 3.6);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
      renderFnRef.current?.();
    }
  };

  return (
    <div className="relative h-[380px] w-full border border-[#2D3138] bg-[#0B0C0E] sm:h-[460px]">
      <div
        ref={containerRef}
        aria-label={title}
        className="h-full w-full"
      />

      {loadingPct !== null && !errorMsg && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#0B0C0E]/85 p-6 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#2D3138] border-t-[#C9A661]" />
          <p className="mt-3 text-xs font-medium text-[#E8DCC8]">{mt.viewerLoading}</p>
          <p className="font-data mt-1 text-xs text-[#C9A661]">{loadingPct}%</p>
        </div>
      )}

      {errorMsg && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B0C0E] p-6 text-center text-sm text-[#D9C8AD]">
          {errorMsg}
        </div>
      )}

      <div className="absolute bottom-3 start-3 end-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <span className="border border-[#2D3138] bg-[#131518] px-3 py-1.5 text-[11px] text-[#C2C8D0]">
          {mt.viewerDragHint}
        </span>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
              autoRotate
                ? 'border-[#C9A661] bg-[#C9A661] text-[#0B0C0E]'
                : 'border-[#2D3138] bg-[#131518] text-[#F0F2F5] hover:border-[#C9A661]'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{mt.viewerAutoRotate}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[#2D3138] bg-[#131518] px-3 py-1.5 text-xs font-medium text-[#F0F2F5] transition-colors hover:border-[#C9A661]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#C9A661]" aria-hidden="true" />
            <span>{mt.viewerResetCamera}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
