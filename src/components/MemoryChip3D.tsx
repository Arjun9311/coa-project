import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { SimulatorState } from '../simulation/memoryEngine';

interface MemoryChip3DProps {
  state: SimulatorState;
  lowPerfMode: boolean;
  onToggleData: () => void;
  onToggleSave: () => void;
  onPulseClock: () => void;
}

interface PartInfo {
  title: string;
  role: string;
}

const PART_DETAILS: Record<string, PartInfo> = {
  casing: {
    title: 'Black Semiconductor IC Package',
    role: 'Protects the silicon die inside. Click "Explore Inside" to lift the casing and see the logic gates.',
  },
  pins: {
    title: 'Metallic Lead Frame Pins',
    role: 'Carry electrical signals: DATA, SAVE, CLOCK in on the left, and stored output Q out on the right.',
  },
  mux: {
    title: '2:1 Multiplexer Silicon Block',
    role: 'Selects either new DATA (when SAVE = 1) or the feedback bit Q (when SAVE = 0).',
  },
  flipFlop: {
    title: 'D Flip-Flop Memory Cell',
    role: 'Latches the chosen bit on the rising edge of CLOCK (0 → 1) and holds it steady.',
  },
  feedback: {
    title: 'Internal Feedback Trace',
    role: 'Routes output Q back to MUX input I0 so the chip remembers its value when SAVE = 0.',
  },
  digit: {
    title: 'Stored Binary State Display',
    role: 'Shows the current 1-bit charge stored inside the flip-flop (0 or 1).',
  },
};

function createLabelTexture(text: string, bg: string, fg: string, fontSize = 54): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = fg;
    ctx.font = `bold ${fontSize}px Inter, Segoe UI, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export const MemoryChip3D: React.FC<MemoryChip3DProps> = ({
  state,
  lowPerfMode,
  onToggleData,
  onToggleSave,
  onPulseClock,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [exploreInside, setExploreInside] = useState(false);
  const [force2DFallback, setForce2DFallback] = useState(lowPerfMode);
  const [webglError, setWebglError] = useState(false);
  const [selectedPart, setSelectedPart] = useState<string>('casing');
  const [resetNonce, setResetNonce] = useState(0);

  const exploreRef = useRef(exploreInside);
  exploreRef.current = exploreInside;
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    if (lowPerfMode) {
      setForce2DFallback(true);
    }
  }, [lowPerfMode]);

  useEffect(() => {
    if (force2DFallback) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 720;
    const height = 430;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060b19');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 4.4, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.6;
    controls.maxDistance = 10.5;

    // Lights
    const ambient = new THREE.AmbientLight('#cbd5e1', 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.6);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight('#06b6d4', 1.4, 14);
    cyanRim.position.set(-4, 3, -3);
    scene.add(cyanRim);

    const storedGlowLight = new THREE.PointLight('#10b981', 0.6, 8);
    storedGlowLight.position.set(0, 1.4, 0);
    scene.add(storedGlowLight);

    // Subtle PCB ground plane
    const boardGeo = new THREE.BoxGeometry(8.5, 0.16, 5.5);
    const boardMat = new THREE.MeshStandardMaterial({
      color: '#0b162e',
      roughness: 0.7,
      metalness: 0.2,
    });
    const board = new THREE.Mesh(boardGeo, boardMat);
    board.position.y = -0.55;
    board.receiveShadow = true;
    scene.add(board);

    // Base silicon substrate
    const baseGeo = new THREE.BoxGeometry(3.8, 0.45, 2.5);
    const baseMat = new THREE.MeshStandardMaterial({
      color: '#111827',
      roughness: 0.4,
      metalness: 0.5,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.22;
    baseMesh.userData.part = 'casing';
    scene.add(baseMesh);

    // Metallic connection pins (8 per side)
    const pinGeo = new THREE.BoxGeometry(0.45, 0.1, 0.16);
    const pinMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.88,
      roughness: 0.22,
    });
    const leftPins: THREE.Mesh[] = [];
    const rightPins: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i += 1) {
      const z = -0.95 + i * 0.38;
      const lp = new THREE.Mesh(pinGeo, pinMat.clone());
      lp.position.set(-2.1, -0.32, z);
      lp.userData.part = 'pins';
      scene.add(lp);
      leftPins.push(lp);

      const rp = new THREE.Mesh(pinGeo, pinMat.clone());
      rp.position.set(2.1, -0.32, z);
      rp.userData.part = 'pins';
      scene.add(rp);
      rightPins.push(rp);
    }

    // Internal MUX block
    const muxMat = new THREE.MeshStandardMaterial({
      color: '#0891b2',
      emissive: '#06b6d4',
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.4,
    });
    const muxMesh = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.28, 1.15), muxMat);
    muxMesh.position.set(-0.85, 0.14, 0);
    muxMesh.userData.part = 'mux';
    scene.add(muxMesh);

    // Internal D Flip-Flop block
    const ffMat = new THREE.MeshStandardMaterial({
      color: '#7c3aed',
      emissive: '#9333ea',
      emissiveIntensity: 0.4,
      roughness: 0.3,
      metalness: 0.4,
    });
    const ffMesh = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.32, 1.25), ffMat);
    ffMesh.position.set(0.65, 0.16, 0);
    ffMesh.userData.part = 'flipFlop';
    scene.add(ffMesh);

    // Internal glowing trace wires: MUX -> FF, Feedback FF -> MUX
    const dataTraceMat = new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: '#22d3ee',
      emissiveIntensity: 0.8,
    });
    const dataTrace = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 0.1), dataTraceMat);
    dataTrace.position.set(-0.1, 0.08, 0);
    dataTrace.userData.part = 'mux';
    scene.add(dataTrace);

    const feedbackMat = new THREE.MeshStandardMaterial({
      color: '#a855f7',
      emissive: '#a855f7',
      emissiveIntensity: 0.8,
    });
    const feedbackBack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.05, 0.1), feedbackMat);
    feedbackBack.position.set(-0.1, 0.08, 0.86);
    feedbackBack.userData.part = 'feedback';
    scene.add(feedbackBack);

    // Floating binary digit display inside chip
    const digitPlaneMat = new THREE.MeshBasicMaterial({
      map: createLabelTexture('0', '#0f172a', '#94a3b8', 130),
      transparent: true,
    });
    const digitPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.65), digitPlaneMat);
    digitPlane.rotation.x = -Math.PI / 2;
    digitPlane.position.set(0.65, 0.35, 0);
    digitPlane.userData.part = 'digit';
    scene.add(digitPlane);

    // Removable Top Semiconductor Casing Lid
    const lidMat = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.35,
      metalness: 0.55,
      transparent: true,
      opacity: 0.98,
    });
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.34, 2.54), lidMat);
    lidMesh.position.set(0, 0.18, 0);
    lidMesh.castShadow = true;
    lidMesh.userData.part = 'casing';
    scene.add(lidMesh);

    const chipLabelMat = new THREE.MeshBasicMaterial({
      map: createLabelTexture('BITLAB • 1-BIT IC', '#0f172a', '#38bdf8', 40),
    });
    const chipLabelPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.3), chipLabelMat);
    chipLabelPlane.rotation.x = -Math.PI / 2;
    chipLabelPlane.position.set(0, 0.36, 0);
    chipLabelPlane.userData.part = 'casing';
    scene.add(chipLabelPlane);

    // Raycaster for click inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handlePointerDown = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(scene.children, false);
      const hitWithPart = hits.find((h) => h.object.userData?.part);
      if (hitWithPart) {
        setSelectedPart(String(hitWithPart.object.userData.part));
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    // Track last digit texture update
    let lastDigit: number = -1;
    let frameId = 0;
    let targetCamPos = new THREE.Vector3(0, 4.4, 6.2);
    let wasExploring = false;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const curr = stateRef.current;
      const isInside = exploreRef.current;

      // Update live stored digit texture only when value changes
      if (curr.storedBit !== lastDigit) {
        lastDigit = curr.storedBit;
        digitPlaneMat.map?.dispose();
        digitPlaneMat.map = createLabelTexture(
          String(curr.storedBit),
          curr.storedBit === 1 ? '#064e3b' : '#0f172a',
          curr.storedBit === 1 ? '#34d399' : '#94a3b8',
          140
        );
        digitPlaneMat.needsUpdate = true;
      }

      // Live glow colors
      storedGlowLight.color.set(curr.storedBit === 1 ? '#10b981' : '#38bdf8');
      storedGlowLight.intensity = curr.storedBit === 1 ? 2.2 : 0.7;
      ffMat.emissiveIntensity = curr.storedBit === 1 ? 0.9 : 0.35;
      dataTraceMat.color.set(curr.muxOutput === 1 ? '#10b981' : '#22d3ee');
      dataTraceMat.emissive.set(curr.muxOutput === 1 ? '#10b981' : '#22d3ee');
      feedbackMat.emissiveIntensity = curr.save === 0 ? 1.15 : 0.25;

      // Pin highlights (left: DATA=0, SAVE=2, CLOCK=4; right: Q=2)
      leftPins.forEach((p, idx) => {
        const m = p.material as THREE.MeshStandardMaterial;
        if (idx === 1 && curr.data === 1) m.emissive.set('#10b981');
        else if (idx === 3 && curr.save === 1) m.emissive.set('#06b6d4');
        else if (idx === 5 && curr.clock === 1) m.emissive.set('#f59e0b');
        else m.emissive.set('#000000');
      });
      rightPins.forEach((p, idx) => {
        const m = p.material as THREE.MeshStandardMaterial;
        if (idx === 2 && curr.storedBit === 1) m.emissive.set('#10b981');
        else m.emissive.set('#000000');
      });

      // Smooth lid open/close animation
      const targetLidY = isInside ? 2.15 : 0.18;
      const targetLidOpacity = isInside ? 0.16 : 0.98;
      lidMesh.position.y += (targetLidY - lidMesh.position.y) * 0.08;
      lidMat.opacity += (targetLidOpacity - lidMat.opacity) * 0.08;
      chipLabelPlane.position.y = lidMesh.position.y + 0.18;
      chipLabelPlane.visible = !isInside;

      // Smooth camera transition when toggling Explore Inside
      if (isInside !== wasExploring) {
        wasExploring = isInside;
        targetCamPos = isInside
          ? new THREE.Vector3(0.15, 2.75, 2.95)
          : new THREE.Vector3(0, 4.4, 6.2);
      }
      if (camera.position.distanceTo(targetCamPos) > 0.05 && isInside) {
        camera.position.lerp(targetCamPos, 0.04);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      controls.dispose();
      renderer.dispose();
    };
  }, [force2DFallback, resetNonce]);

  const activePart = PART_DETAILS[selectedPart] ?? PART_DETAILS.casing;

  return (
    <section className="panel chip3d-panel" aria-label="Interactive 3D Memory Chip">
      <div className="panel-heading">
        <div>
          <span className="course-pill">Conceptual Visualization of the Memory Circuit</span>
          <h2>Interactive 3D Memory Chip</h2>
          <p className="panel-subtitle">
            Drag to rotate, scroll to zoom, click any component to inspect, or open the casing to explore inside.
          </p>
        </div>

        <div className="chip3d-actions">
          <button
            type="button"
            className={`btn ${exploreInside ? 'btn-demo' : 'btn-presentation'}`}
            onClick={() => {
              setExploreInside((prev) => !prev);
              setSelectedPart(!exploreInside ? 'flipFlop' : 'casing');
            }}
          >
            {exploreInside ? 'Close Chip Casing' : '🔍 Explore Inside'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setExploreInside(false);
              setResetNonce((n) => n + 1);
            }}
          >
            ↺ Reset Camera
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setForce2DFallback((prev) => !prev)}
          >
            {force2DFallback || webglError ? 'Switch to 3D View' : '2D Fallback View'}
          </button>
        </div>
      </div>

      {/* Quick live chip inputs */}
      <div className="chip3d-controls">
        <button type="button" className="btn btn-sm btn-outline" onClick={onToggleData}>
          DATA Pin: <strong>{state.data}</strong>
        </button>
        <button type="button" className="btn btn-sm btn-outline" onClick={onToggleSave}>
          SAVE Pin: <strong>{state.save} ({state.save === 1 ? 'Write' : 'Hold'})</strong>
        </button>
        <button type="button" className="btn btn-sm btn-primary" onClick={onPulseClock}>
          ⚡ Pulse CLOCK Pin
        </button>
        <span className={`chip-stored-pill ${state.storedBit === 1 ? 'is-one' : ''}`}>
          Stored Bit Q: <strong>{state.storedBit}</strong>
        </span>
      </div>

      {force2DFallback || webglError ? (
        <div className="chip2d-fallback" aria-label="2D Conceptual Memory Chip Fallback">
          <svg viewBox="0 0 760 280" className="circuit-svg">
            <rect x="160" y="34" width="440" height="212" rx="22" fill="#0b1328" stroke="#22d3ee" strokeWidth="3" />
            {[78, 140, 202].map((y, idx) => (
              <g key={y}>
                <rect x="115" y={y - 10} width="45" height="20" rx="4" fill="#94a3b8" />
                <text x="102" y={y + 5} textAnchor="end" className="chip2d-pin-text">
                  {idx === 0 ? `DATA=${state.data}` : idx === 1 ? `SAVE=${state.save}` : `CLK=${state.clock}`}
                </text>
              </g>
            ))}
            <rect x="600" y="130" width="45" height="20" rx="4" fill={state.storedBit === 1 ? '#10b981' : '#94a3b8'} />
            <text x="658" y="145" className="chip2d-pin-text" fill={state.storedBit === 1 ? '#10b981' : '#cbd5e1'}>
              Q = {state.storedBit}
            </text>

            {/* Internal conceptual blocks */}
            <rect
              x="210"
              y="76"
              width="135"
              height="128"
              rx="14"
              fill={exploreInside ? '#083344' : '#111827'}
              stroke="#06b6d4"
              strokeWidth="2.5"
              onClick={() => setSelectedPart('mux')}
              style={{ cursor: 'pointer' }}
            />
            <text x="277" y="144" textAnchor="middle" fill="#67e8f9" fontWeight="700" fontSize="16">
              2:1 MUX
            </text>

            <rect
              x="405"
              y="76"
              width="150"
              height="128"
              rx="14"
              fill={exploreInside ? '#2e1065' : '#111827'}
              stroke="#a855f7"
              strokeWidth="2.5"
              onClick={() => setSelectedPart('flipFlop')}
              style={{ cursor: 'pointer' }}
            />
            <text x="480" y="114" textAnchor="middle" fill="#e9d5ff" fontWeight="700" fontSize="15">
              D Flip-Flop
            </text>
            <text
              x="480"
              y="174"
              textAnchor="middle"
              fill={state.storedBit === 1 ? '#34d399' : '#94a3b8'}
              fontWeight="900"
              fontSize="44"
            >
              {state.storedBit}
            </text>
            <path d="M 345 140 L 405 140" stroke={state.muxOutput === 1 ? '#10b981' : '#22d3ee'} strokeWidth="4" />
            <path
              d="M 480 204 L 480 228 L 277 228 L 277 204"
              fill="none"
              stroke={state.save === 0 ? '#a855f7' : '#475569'}
              strokeWidth="3"
            />
          </svg>
        </div>
      ) : (
        <div ref={mountRef} className="chip3d-canvas-wrap" />
      )}

      <div className="chip-inspector-bar">
        <span className="tooltip-badge">Selected Part</span>
        <strong>{activePart.title}:</strong>
        <span>{activePart.role}</span>
      </div>
    </section>
  );
};
