"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Rotate3d, Eye, Camera } from "lucide-react";
import { LiveryScheme, VisualizerModel } from "@/data/ferryData";

type CameraPreset = "hero" | "side" | "top" | "front";

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [6.8, 2.4, 6.4], target: [0, 0.15, 0] },
  side: { pos: [0.0, 0.85, 8.6], target: [0, 0.1, 0] },
  top: { pos: [0.2, 8.4, 0.01], target: [0, 0, 0] },
  front: { pos: [8.4, 0.75, 0.0], target: [0, 0.15, 0] },
};

function createAirfoilGeometry(
  span: number,
  rootChord: number,
  tipChord: number,
  thickness: number,
  sweepRatio = 0.42
) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(
    rootChord * 0.25,
    thickness * 0.9,
    rootChord * 0.65,
    thickness * 0.45,
    rootChord,
    0
  );
  shape.bezierCurveTo(
    rootChord * 0.65,
    -thickness * 0.22,
    rootChord * 0.25,
    -thickness * 0.35,
    0,
    0
  );

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: span,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.018,
    bevelSegments: 2,
    steps: 14,
  });

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, z / span));
    const scale = 1 - t * (1 - tipChord / rootChord);
    const sweepOffset = t * (rootChord - tipChord) * sweepRatio;
    pos.setX(i, pos.getX(i) * scale + sweepOffset);
    pos.setY(i, pos.getY(i) * (1 - t * 0.4));
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Swept wing geometry tailored to the uploaded 3-view executive jet blueprint:
 * sharp leading-edge sweep, LERX wing root curve, and raked wingtips.
 */
function createJetSweptWingGeometry(halfSpan: number) {
  const shape = new THREE.Shape();
  const rootChord = 1.65;
  const tipChord = 0.42;
  const thickness = 0.14;

  shape.moveTo(0, 0);
  shape.bezierCurveTo(
    rootChord * 0.24,
    thickness * 0.92,
    rootChord * 0.62,
    thickness * 0.5,
    rootChord,
    0
  );
  shape.bezierCurveTo(
    rootChord * 0.62,
    -thickness * 0.24,
    rootChord * 0.24,
    -thickness * 0.35,
    0,
    0
  );

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: halfSpan,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
    steps: 18,
  });

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, z / halfSpan));
    // Root-to-tip chord taper
    const chordScale = 1 - t * (1 - tipChord / rootChord);
    // ~29 degree aft sweep (in local wing space, +X goes toward tail after rotation.y=Math.PI)
    //Wait: after rotation.y = Math.PI, local +X points to world -X (tail)!
    // So shifting local +X backward moves leading edge aft!
    const sweepBack = Math.pow(t, 0.96) * 2.15;
    // Slight wing root LERX forward flare near t < 0.18
    const lerx = t < 0.18 ? -Math.sin((1 - t / 0.18) * (Math.PI / 2)) * 0.22 : 0;
    // Raked wingtip aft kick at t > 0.9
    const rakedTip = t > 0.9 ? ((t - 0.9) / 0.1) * 0.24 : 0;

    pos.setX(i, pos.getX(i) * chordScale + sweepBack + lerx + rakedTip);
    pos.setY(i, pos.getY(i) * (1 - t * 0.45));
  }
  geo.computeVertexNormals();
  return geo;
}

function createTailRegTexture(reg: string, colorHex: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "bold 76px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = colorHex;
    ctx.fillText(reg, 256, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function Aircraft3DViewer({
  model,
  scheme,
  showPaint,
  showAuxTank,
  tailReg,
}: {
  model: VisualizerModel;
  scheme: LiveryScheme;
  showPaint: boolean;
  showAuxTank: boolean;
  tailReg?: string;
}) {
  const activeTailReg = (tailReg && tailReg.trim()) || model.tailReg;
  const mountRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<CameraPreset>("hero");
  const [webglError, setWebglError] = useState(false);

  const refs = useRef<{
    renderer?: THREE.WebGLRenderer;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    targetCamPos?: THREE.Vector3;
    targetLookAt?: THREE.Vector3;
    primaryMat?: THREE.MeshPhysicalMaterial;
    bottomMat?: THREE.MeshPhysicalMaterial;
    wingMat?: THREE.MeshPhysicalMaterial;
    stripeMat?: THREE.MeshStandardMaterial;
    tailMat?: THREE.MeshPhysicalMaterial;
    spinnerMat?: THREE.MeshStandardMaterial;
    auxGroup?: THREE.Group;
    regPlanes?: THREE.Mesh[];
    cadLines?: THREE.LineSegments[];
  }>({});

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Realistic Hangar Studio Environment Map (PMREM + RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 13.5;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = 0.12;
    controls.target.set(...CAMERA_PRESETS.hero.target);

    // 3-Point Studio Hangar Lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d0, 2.2);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const goldRim = new THREE.SpotLight(0xd4af37, 5.2, 24, Math.PI / 4, 0.55);
    goldRim.position.set(-6.5, 4.5, -5.5);
    scene.add(goldRim);

    const coolFill = new THREE.DirectionalLight(0x93c5fd, 0.75);
    coolFill.position.set(-4, 2, 6);
    scene.add(coolFill);

    // Hangar Turntable Platform
    const floorGroup = new THREE.Group();
    const turntable = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 4.65, 0.12, 64),
      new THREE.MeshStandardMaterial({
        color: 0x0e0f12,
        metalness: 0.75,
        roughness: 0.24,
      })
    );
    turntable.position.y = -1.16;
    turntable.receiveShadow = true;
    floorGroup.add(turntable);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(4.32, 4.37, 64),
      new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
      })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = -1.095;
    floorGroup.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.85, 2.88, 64),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
      })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = -1.095;
    floorGroup.add(innerRing);
    scene.add(floorGroup);

    // PBR Materials bound to active Livery Scheme
    const primaryMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(scheme.fuselageTop),
      metalness: 0.22,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const bottomMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(scheme.fuselageBottom),
      metalness: 0.25,
      roughness: 0.28,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
    });
    const wingMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(scheme.wingColor),
      metalness: 0.25,
      roughness: 0.26,
      clearcoat: 0.95,
      clearcoatRoughness: 0.12,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(scheme.stripeColor),
      metalness: 0.52,
      roughness: 0.22,
    });
    const tailMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(scheme.tailAccent),
      metalness: 0.35,
      roughness: 0.22,
      clearcoat: 1.0,
    });
    const spinnerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(scheme.spinnerColor),
      metalness: 0.88,
      roughness: 0.15,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1e2025,
      metalness: 0.82,
      roughness: 0.28,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      metalness: 0.95,
      roughness: 0.12,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x141416,
      roughness: 0.88,
      metalness: 0.05,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x09131f,
      metalness: 0.15,
      roughness: 0.04,
      clearcoat: 1.0,
      reflectivity: 1.0,
      transparent: true,
      opacity: 0.9,
    });

    const aircraftGroup = new THREE.Group();
    const spinMeshes: THREE.Object3D[] = [];
    const auxGroup = new THREE.Group();
    const regPlanes: THREE.Mesh[] = [];

    const addWheel = (x: number, y: number, z: number, r = 0.2) => {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(
        new THREE.TorusGeometry(r, r * 0.4, 12, 24),
        tireMat
      );
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.56, r * 0.56, r * 0.72, 16),
        chromeMat
      );
      hub.rotation.x = Math.PI / 2;
      wg.add(tire, hub);
      wg.position.set(x, y, z);
      aircraftGroup.add(wg);
    };

    if (model.id === "exec-jet") {
      // ================================================================
      // BLUEPRINT-MATCHED 3D MODEL (From Uploaded 3-View Drawing 8987034)
      // ================================================================

      // 1. Sleek Cylindrical Fuselage with Ogive Nose & Upward-Swept Tailcone
      const jetFuseProfile = [
        new THREE.Vector2(0.001, 3.65), // nose tip
        new THREE.Vector2(0.14, 3.5),
        new THREE.Vector2(0.28, 3.22),
        new THREE.Vector2(0.41, 2.75),  // cockpit brow
        new THREE.Vector2(0.46, 2.15),  // forward cabin
        new THREE.Vector2(0.46, 0.0),   // long constant cylindrical cabin
        new THREE.Vector2(0.46, -1.15),
        new THREE.Vector2(0.38, -2.05), // aft pressure taper
        new THREE.Vector2(0.24, -2.85),
        new THREE.Vector2(0.1, -3.55),  // APU tailcone
        new THREE.Vector2(0.04, -3.72),
      ];
      const jetFuseGeo = new THREE.LatheGeometry(jetFuseProfile, 40);
      jetFuseGeo.rotateZ(-Math.PI / 2);
      // Match subtle upward tailcone rake & nose droop from Side View
      const fPos = jetFuseGeo.attributes.position;
      for (let i = 0; i < fPos.count; i++) {
        const x = fPos.getX(i);
        if (x < -1.2) {
          const t = (-1.2 - x) / 2.52;
          fPos.setY(i, fPos.getY(i) + Math.pow(t, 1.35) * 0.24);
        } else if (x > 2.65) {
          const t = (x - 2.65) / 1.0;
          fPos.setY(i, fPos.getY(i) - Math.pow(t, 1.3) * 0.08);
        }
      }
      jetFuseGeo.computeVertexNormals();
      const fuselage = new THREE.Mesh(jetFuseGeo, primaryMat);
      fuselage.castShadow = true;
      aircraftGroup.add(fuselage);

      // Lower Belly & Wing-Root Fairing
      const bellyFairing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.44, 0.34, 4.3, 24),
        bottomMat
      );
      bellyFairing.rotation.z = -Math.PI / 2;
      bellyFairing.position.set(0.0, -0.18, 0);
      bellyFairing.scale.set(1, 0.65, 0.92);
      aircraftGroup.add(bellyFairing);

      // Signature Longitudinal Cheatline Stripe (below cabin windows)
      const cheatline = new THREE.Mesh(
        new THREE.CylinderGeometry(0.468, 0.468, 4.2, 32, 1, true),
        stripeMat
      );
      cheatline.rotation.z = -Math.PI / 2;
      cheatline.position.set(0.25, -0.02, 0);
      cheatline.scale.set(1, 0.16, 1.005);
      aircraftGroup.add(cheatline);

      // 2. Wrap-Around Multi-Pane Cockpit Windshield (4 panes per blueprint)
      const cockpitShield = new THREE.Mesh(
        new THREE.CylinderGeometry(0.415, 0.455, 0.56, 24, 1, false, -0.95, 1.9),
        glassMat
      );
      cockpitShield.rotation.z = -Math.PI / 2;
      cockpitShield.rotation.x = Math.PI / 2;
      cockpitShield.position.set(2.68, 0.16, 0);
      aircraftGroup.add(cockpitShield);

      // Windshield Center & Side Pillars
      [-0.45, 0, 0.45].forEach((ang) => {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.025, 0.025), primaryMat);
        mullion.position.set(2.68, 0.24 + Math.cos(ang) * 0.14, Math.sin(ang) * 0.34);
        mullion.rotation.z = -0.35;
        aircraftGroup.add(mullion);
      });

      // 3. Nine Cabin Windows per Side (per Side & Top Blueprint) + Forward Cabin Door Outline
      const windowXs = [1.75, 1.4, 1.05, 0.7, 0.35, 0.0, -0.35, -0.7, -1.05];
      windowXs.forEach((wx, idx) => {
        const winMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.14, 0.935),
          glassMat
        );
        winMesh.position.set(wx, 0.12, 0);
        aircraftGroup.add(winMesh);

        // Overwing emergency exit window trim (#5)
        if (idx === 4) {
          const exitFrame = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.26, 0.928),
            stripeMat
          );
          exitFrame.position.set(wx, 0.11, 0);
          aircraftGroup.add(exitFrame);
        }
      });

      // Forward Crew/Passenger Door Silhouette (Left side)
      const doorFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.46, 0.02),
        stripeMat
      );
      doorFrame.position.set(2.15, 0.04, 0.458);
      aircraftGroup.add(doorFrame);

      // 4. Swept Low Wings + Flap Track Fairings + Raked Wingtips (Blueprint Top & Front Views)
      const jetWingGeo = createJetSweptWingGeometry(3.45);
      const rightWing = new THREE.Mesh(jetWingGeo, wingMat);
      rightWing.rotation.set(0, Math.PI, 0);
      rightWing.position.set(0.82, -0.26, 0.32);
      rightWing.rotation.x = -0.055; // upward dihedral (~3 deg)
      rightWing.castShadow = true;
      aircraftGroup.add(rightWing);

      const leftWing = new THREE.Mesh(jetWingGeo, wingMat);
      leftWing.rotation.set(0, Math.PI, 0);
      leftWing.scale.z = -1;
      leftWing.position.set(0.82, -0.26, -0.32);
      leftWing.rotation.x = 0.055;
      leftWing.castShadow = true;
      aircraftGroup.add(leftWing);

      // 2 Underwing Flap-Track Fairing Canoes per side (visible in Front & Top views)
      [1, -1].forEach((side) => {
        [
          { z: 1.45, x: -0.62, y: -0.22 },
          { z: 2.45, x: -1.2, y: -0.15 },
        ].forEach((f) => {
          const canoe = new THREE.Mesh(
            new THREE.CylinderGeometry(0.035, 0.015, 0.65, 10),
            darkMetalMat
          );
          canoe.rotation.z = Math.PI / 2;
          canoe.position.set(f.x, f.y, side * f.z);
          aircraftGroup.add(canoe);
        });

        // Wingtip Accent Trim
        const tipTrim = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.045, 0.14),
          tailMat
        );
        tipTrim.position.set(-1.62, -0.07, side * 3.75);
        aircraftGroup.add(tipTrim);
      });

      // 5. Rear-Mounted Twin Turbofan Nacelles & Pylons (Blueprint Front, Top & Side Views)
      [-1, 1].forEach((side) => {
        // Angled Fuselage-to-Nacelle Pylon (~15 deg upward cant)
        const pylon = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.06, 0.42),
          wingMat
        );
        pylon.position.set(-1.82, 0.25, side * 0.52);
        pylon.rotation.x = side * 0.28;
        aircraftGroup.add(pylon);

        const nacGroup = new THREE.Group();
        nacGroup.position.set(-1.82, 0.34, side * 0.78);

        // Outer Nacelle Barrel
        const barrel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.26, 1.42, 28),
          primaryMat
        );
        barrel.rotation.z = -Math.PI / 2;
        barrel.castShadow = true;
        nacGroup.add(barrel);

        // Nacelle Accent Stripe
        const nacStripe = new THREE.Mesh(
          new THREE.CylinderGeometry(0.284, 0.282, 0.14, 28),
          tailMat
        );
        nacStripe.rotation.z = -Math.PI / 2;
        nacStripe.position.x = 0.22;
        nacGroup.add(nacStripe);

        // Polished Chrome Intake Lip
        const lip = new THREE.Mesh(
          new THREE.TorusGeometry(0.255, 0.032, 14, 32),
          chromeMat
        );
        lip.rotation.y = Math.PI / 2;
        lip.position.x = 0.71;
        nacGroup.add(lip);

        // Dark Fan Cavity Backing
        const cavity = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.1, 24),
          new THREE.MeshBasicMaterial({ color: 0x08090c })
        );
        cavity.rotation.z = Math.PI / 2;
        cavity.position.x = 0.62;
        nacGroup.add(cavity);

        // Spinning Multi-Blade Turbofan Spinner & Blades
        const fanRotor = new THREE.Group();
        fanRotor.position.x = 0.66;
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.085, 0.18, 18),
          spinnerMat
        );
        cone.rotation.z = -Math.PI / 2;
        cone.position.x = 0.05;
        fanRotor.add(cone);

        for (let b = 0; b < 12; b++) {
          const bladeWrap = new THREE.Group();
          bladeWrap.rotation.x = (b * Math.PI * 2) / 12;
          const blade = new THREE.Mesh(
            new THREE.BoxGeometry(0.015, 0.19, 0.042),
            chromeMat
          );
          blade.position.y = 0.12;
          blade.rotation.y = 0.42;
          bladeWrap.add(blade);
          fanRotor.add(bladeWrap);
        }
        nacGroup.add(fanRotor);
        spinMeshes.push(fanRotor);

        // Aft Exhaust Nozzle & Core Cone
        const nozzle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.18, 0.34, 24),
          darkMetalMat
        );
        nozzle.rotation.z = -Math.PI / 2;
        nozzle.position.x = -0.85;
        nacGroup.add(nozzle);

        const exhaustCore = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, 0.28, 18),
          chromeMat
        );
        exhaustCore.rotation.z = Math.PI / 2;
        exhaustCore.position.x = -1.04;
        nacGroup.add(exhaustCore);

        aircraftGroup.add(nacGroup);
      });

      // 6. Swept High Cruciform T-Tail & Dorsal Fin Fillet (Blueprint Side & Front Views)
      const vTailShape = new THREE.Shape();
      vTailShape.moveTo(0, 0);
      vTailShape.lineTo(-0.78, 0);
      vTailShape.lineTo(-1.82, 1.38);
      vTailShape.lineTo(-1.26, 1.38);
      vTailShape.closePath();

      const vTailGeo = new THREE.ExtrudeGeometry(vTailShape, {
        depth: 0.09,
        bevelEnabled: true,
        bevelSize: 0.015,
        bevelThickness: 0.015,
      });
      vTailGeo.translate(0, 0, -0.045);
      const vTail = new THREE.Mesh(vTailGeo, primaryMat);
      vTail.position.set(-1.95, 0.3, 0);
      vTail.castShadow = true;
      aircraftGroup.add(vTail);

      // Dorsal Fin Fillet leading forward along top spine
      const dorsal = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.12, 0.07),
        primaryMat
      );
      dorsal.position.set(-1.68, 0.42, 0);
      dorsal.rotation.z = 0.18;
      aircraftGroup.add(dorsal);

      // Tail Accent Cap (near top of fin)
      const finCap = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.3, 0.105),
        tailMat
      );
      finCap.position.set(-3.36, 1.52, 0);
      finCap.rotation.z = 0.56;
      aircraftGroup.add(finCap);

      // High-Mounted Swept Horizontal Stabilizers (slightly below fin tip, per Front & Side Views)
      const hStabGeo = createAirfoilGeometry(1.38, 0.78, 0.36, 0.07, 0.95);
      const hRight = new THREE.Mesh(hStabGeo, wingMat);
      hRight.rotation.y = Math.PI;
      hRight.position.set(-3.0, 1.36, 0.04);
      aircraftGroup.add(hRight);

      const hLeft = new THREE.Mesh(hStabGeo, wingMat);
      hLeft.rotation.y = Math.PI;
      hLeft.scale.z = -1;
      hLeft.position.set(-3.0, 1.36, -0.04);
      aircraftGroup.add(hLeft);

      // Aft Ventral Fin under tailcone (visible in Side View)
      const ventralFin = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.14, 0.04),
        bottomMat
      );
      ventralFin.position.set(-2.72, 0.02, 0);
      ventralFin.rotation.z = 0.16;
      aircraftGroup.add(ventralFin);

      // 7. Twin-Wheel Tricycle Landing Gear (Front & Side Views)
      // Nose Gear (dual wheel)
      const noseStrut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.028, 0.62, 10),
        chromeMat
      );
      noseStrut.position.set(2.45, -0.62, 0);
      aircraftGroup.add(noseStrut);
      addWheel(2.45, -0.94, 0.085, 0.12);
      addWheel(2.45, -0.94, -0.085, 0.12);

      // Main Gear (dual wheel left & right)
      [-0.78, 0.78].forEach((z) => {
        const mainStrut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.042, 0.036, 0.64, 12),
          chromeMat
        );
        mainStrut.position.set(-0.22, -0.6, z);
        aircraftGroup.add(mainStrut);
        addWheel(-0.22, -0.92, z + (z > 0 ? 0.09 : -0.09), 0.17);
        addWheel(-0.22, -0.92, z - (z > 0 ? 0.09 : -0.09), 0.17);
      });

      // 8. 3D Auxiliary Ferry Tank System (Underbelly Pod + Internal Cabin Tank Cutaway)
      const podPoints = [
        new THREE.Vector2(0.001, 1.18),
        new THREE.Vector2(0.15, 0.88),
        new THREE.Vector2(0.21, 0.25),
        new THREE.Vector2(0.21, -0.55),
        new THREE.Vector2(0.12, -1.02),
        new THREE.Vector2(0.001, -1.24),
      ];
      const podGeo = new THREE.LatheGeometry(podPoints, 24);
      podGeo.rotateZ(-Math.PI / 2);
      const bellyPod = new THREE.Mesh(
        podGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0x181a20,
          metalness: 0.75,
          roughness: 0.2,
          clearcoat: 1.0,
        })
      );
      bellyPod.position.set(0.35, -0.66, 0);
      auxGroup.add(bellyPod);

      const podBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.216, 0.216, 0.09, 24),
        new THREE.MeshBasicMaterial({ color: 0xe5c158 })
      );
      podBand.rotation.z = Math.PI / 2;
      podBand.position.set(0.35, -0.66, 0);
      auxGroup.add(podBand);

      // Internal Aft Cabin Ferry Bladder Indicator (Wireframe Gold)
      const cabinAux = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 1.65, 16),
        new THREE.MeshBasicMaterial({
          color: 0xd4af37,
          transparent: true,
          opacity: 0.22,
          wireframe: true,
        })
      );
      cabinAux.rotation.z = Math.PI / 2;
      cabinAux.position.set(0.15, 0.05, 0);
      auxGroup.add(cabinAux);

      // 9. Tail Registration Decals (Forward of Engine Nacelles)
      const regTex = createTailRegTexture(model.tailReg, scheme.regColor);
      const regMat = new THREE.MeshBasicMaterial({
        map: regTex,
        transparent: true,
        depthWrite: false,
      });
      const regGeo = new THREE.PlaneGeometry(0.95, 0.24);
      const regRight = new THREE.Mesh(regGeo, regMat);
      regRight.position.set(-1.35, 0.14, 0.455);
      const regLeft = new THREE.Mesh(regGeo, regMat);
      regLeft.position.set(-1.35, 0.14, -0.455);
      regLeft.rotation.y = Math.PI;
      aircraftGroup.add(regRight, regLeft);
      regPlanes.push(regRight, regLeft);

      aircraftGroup.position.y = 0.02;
    } else {
      // ================================================================
      // AIR TRACTOR AT-802 / AT-502 & EXECUTIVE TURBOPROP MODELS
      // ================================================================
      const isTurboprop = model.id === "turboprop";
      const isAt802 = model.id === "at802";

      const fuselagePoints: THREE.Vector2[] = isTurboprop
        ? [
            new THREE.Vector2(0.01, 2.75),
            new THREE.Vector2(0.18, 2.55),
            new THREE.Vector2(0.36, 2.15),
            new THREE.Vector2(0.52, 1.55),
            new THREE.Vector2(0.56, 0.4),
            new THREE.Vector2(0.52, -0.8),
            new THREE.Vector2(0.34, -1.95),
            new THREE.Vector2(0.16, -2.85),
            new THREE.Vector2(0.04, -3.1),
          ]
        : [
            new THREE.Vector2(0.01, 2.85),
            new THREE.Vector2(0.16, 2.68),
            new THREE.Vector2(0.31, 2.2),
            new THREE.Vector2(0.42, 1.4),
            new THREE.Vector2(0.46, 0.55),
            new THREE.Vector2(0.42, -0.45),
            new THREE.Vector2(0.32, -1.45),
            new THREE.Vector2(0.19, -2.45),
            new THREE.Vector2(0.06, -2.95),
          ];

      const fuseGeo = new THREE.LatheGeometry(fuselagePoints, 32);
      fuseGeo.rotateZ(-Math.PI / 2);
      fuseGeo.scale(1, isTurboprop ? 1.05 : 1.18, isTurboprop ? 0.96 : 0.88);
      const fuselage = new THREE.Mesh(fuseGeo, primaryMat);
      fuselage.castShadow = true;
      aircraftGroup.add(fuselage);

      const bellyMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
          isTurboprop ? 0.5 : 0.36,
          isTurboprop ? 0.35 : 0.25,
          isTurboprop ? 3.5 : 3.1,
          20
        ),
        bottomMat
      );
      bellyMesh.rotation.z = -Math.PI / 2;
      bellyMesh.position.set(-0.2, -0.14, 0);
      bellyMesh.scale.set(1, 0.72, 0.88);
      aircraftGroup.add(bellyMesh);

      const stripeMesh = new THREE.Mesh(
        new THREE.BoxGeometry(isTurboprop ? 4.4 : 4.2, 0.08, isTurboprop ? 1.06 : 0.82),
        stripeMat
      );
      stripeMesh.position.set(-0.15, -0.02, 0);
      aircraftGroup.add(stripeMesh);

      if (isTurboprop) {
        const wind = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.82), glassMat);
        wind.position.set(1.15, 0.34, 0);
        wind.rotation.z = -0.35;
        aircraftGroup.add(wind);

        [-0.25, -0.75, -1.25, -1.75].forEach((wx) => {
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 1.07), glassMat);
          win.position.set(wx, 0.18, 0);
          aircraftGroup.add(win);
        });
      } else {
        const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.44, 0.62), glassMat);
        canopy.position.set(0.05, 0.56, 0);
        aircraftGroup.add(canopy);

        const canopyCap = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 0.07, 0.64),
          primaryMat
        );
        canopyCap.position.set(0.02, 0.79, 0);
        aircraftGroup.add(canopyCap);

        const hopperDeck = new THREE.Mesh(
          new THREE.BoxGeometry(isAt802 ? 1.35 : 1.1, 0.24, 0.68),
          primaryMat
        );
        hopperDeck.position.set(1.15, 0.44, 0);
        aircraftGroup.add(hopperDeck);
      }

      const wingSpan = isTurboprop ? 3.55 : isAt802 ? 3.85 : 3.45;
      const wingGeo = createAirfoilGeometry(wingSpan, 1.18, 0.68, 0.15);

      const rightWing = new THREE.Mesh(wingGeo, wingMat);
      rightWing.rotation.set(0, Math.PI, 0);
      rightWing.position.set(0.85, isTurboprop ? -0.32 : -0.26, 0.25);
      rightWing.rotation.x = -0.05;
      rightWing.castShadow = true;
      aircraftGroup.add(rightWing);

      const leftWing = new THREE.Mesh(wingGeo, wingMat);
      leftWing.rotation.set(0, Math.PI, 0);
      leftWing.scale.z = -1;
      leftWing.position.set(0.85, isTurboprop ? -0.32 : -0.26, -0.25);
      leftWing.rotation.x = 0.05;
      leftWing.castShadow = true;
      aircraftGroup.add(leftWing);

      [1, -1].forEach((side) => {
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.1, 0.12), tailMat);
        tip.position.set(0.28, isTurboprop ? -0.14 : -0.08, side * (wingSpan + 0.25));
        if (isTurboprop) {
          tip.scale.y = 2.6;
          tip.position.y += 0.08;
        }
        aircraftGroup.add(tip);
      });

      const vTailShape = new THREE.Shape();
      vTailShape.moveTo(0, 0);
      vTailShape.lineTo(-0.65, 0);
      vTailShape.lineTo(-0.98, 1.15);
      vTailShape.lineTo(-0.52, 1.15);
      vTailShape.closePath();

      const vTailGeo = new THREE.ExtrudeGeometry(vTailShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelSize: 0.015,
        bevelThickness: 0.015,
      });
      vTailGeo.translate(0, 0, -0.04);
      const vTail = new THREE.Mesh(vTailGeo, primaryMat);
      vTail.position.set(-2.15, 0.12, 0);
      vTail.castShadow = true;
      aircraftGroup.add(vTail);

      const rudderCap = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.095), tailMat);
      rudderCap.position.set(-2.82, 1.05, 0);
      rudderCap.rotation.z = 0.22;
      aircraftGroup.add(rudderCap);

      const hStabGeo = createAirfoilGeometry(1.15, 0.62, 0.36, 0.07);
      const hStabY = isTurboprop ? 1.24 : 0.14;
      const hStabX = isTurboprop ? -2.72 : -2.35;

      const hRight = new THREE.Mesh(hStabGeo, wingMat);
      hRight.rotation.y = Math.PI;
      hRight.position.set(hStabX, hStabY, 0.05);
      aircraftGroup.add(hRight);

      const hLeft = new THREE.Mesh(hStabGeo, wingMat);
      hLeft.rotation.y = Math.PI;
      hLeft.scale.z = -1;
      hLeft.position.set(hStabX, hStabY, -0.05);
      aircraftGroup.add(hLeft);

      [0.34, -0.34].forEach((zPos) => {
        const exhaust = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.065, 0.34, 12),
          chromeMat
        );
        exhaust.rotation.z = Math.PI / 2.4;
        exhaust.position.set(2.15, -0.08, zPos);
        aircraftGroup.add(exhaust);
      });

      const propGroup = new THREE.Group();
      propGroup.position.set(isTurboprop ? 2.75 : 2.86, 0, 0);
      const spinnerGeo = new THREE.ConeGeometry(0.22, 0.48, 24);
      spinnerGeo.rotateZ(-Math.PI / 2);
      const spinner = new THREE.Mesh(spinnerGeo, spinnerMat);
      spinner.position.x = 0.14;
      propGroup.add(spinner);

      for (let b = 0; b < 5; b++) {
        const bladeWrap = new THREE.Group();
        bladeWrap.rotation.x = (b * Math.PI * 2) / 5;
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.03, 0.92, 0.11),
          darkMetalMat
        );
        blade.position.y = 0.52;
        blade.rotation.y = 0.32;
        bladeWrap.add(blade);
        const bladeTip = new THREE.Mesh(
          new THREE.BoxGeometry(0.032, 0.1, 0.112),
          new THREE.MeshBasicMaterial({ color: 0xe5c158 })
        );
        bladeTip.position.y = 0.94;
        bladeTip.rotation.y = 0.32;
        bladeWrap.add(bladeTip);
        propGroup.add(bladeWrap);
      }
      aircraftGroup.add(propGroup);
      spinMeshes.push(propGroup);

      if (isTurboprop) {
        [-0.85, 0.85].forEach((z) => {
          const strut = new THREE.Mesh(
            new THREE.CylinderGeometry(0.035, 0.03, 0.62, 10),
            chromeMat
          );
          strut.position.set(0.1, -0.62, z);
          aircraftGroup.add(strut);
          addWheel(0.1, -0.92, z, 0.18);
        });
        const noseStrut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.028, 0.62, 10),
          chromeMat
        );
        noseStrut.position.set(1.92, -0.62, 0);
        aircraftGroup.add(noseStrut);
        addWheel(1.92, -0.94, 0, 0.14);
      } else {
        [-0.78, 0.78].forEach((z) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.76, 0.05), darkMetalMat);
          leg.position.set(0.76, -0.6, z * 0.72);
          leg.rotation.x = z > 0 ? -0.35 : 0.35;
          aircraftGroup.add(leg);
          addWheel(0.76, -0.92, z, 0.2);
        });
        const tailStrut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.02, 0.44, 8),
          darkMetalMat
        );
        tailStrut.position.set(-2.68, -0.28, 0);
        tailStrut.rotation.z = -0.3;
        aircraftGroup.add(tailStrut);
        addWheel(-2.74, -0.5, 0, 0.09);
      }

      const podPoints = [
        new THREE.Vector2(0.001, 1.05),
        new THREE.Vector2(0.15, 0.75),
        new THREE.Vector2(0.2, 0.25),
        new THREE.Vector2(0.2, -0.45),
        new THREE.Vector2(0.12, -0.88),
        new THREE.Vector2(0.001, -1.08),
      ];
      const podGeo = new THREE.LatheGeometry(podPoints, 24);
      podGeo.rotateZ(-Math.PI / 2);
      const bellyPod = new THREE.Mesh(
        podGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0x1b1c20,
          metalness: 0.72,
          roughness: 0.22,
          clearcoat: 1.0,
        })
      );
      bellyPod.position.set(0.35, -0.62, 0);
      auxGroup.add(bellyPod);

      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.208, 0.208, 0.08, 24),
        new THREE.MeshBasicMaterial({ color: 0xe5c158 })
      );
      band.rotation.z = Math.PI / 2;
      band.position.set(0.35, -0.62, 0);
      auxGroup.add(band);

      if (!isTurboprop) {
        const hopperCore = new THREE.Mesh(
          new THREE.BoxGeometry(0.92, 0.44, 0.58),
          new THREE.MeshBasicMaterial({
            color: 0xd4af37,
            transparent: true,
            opacity: 0.26,
            wireframe: true,
          })
        );
        hopperCore.position.set(1.12, 0.18, 0);
        auxGroup.add(hopperCore);
      }

      const regTex = createTailRegTexture(model.tailReg, scheme.regColor);
      const regMat = new THREE.MeshBasicMaterial({
        map: regTex,
        transparent: true,
        depthWrite: false,
      });
      const regGeo = new THREE.PlaneGeometry(1.05, 0.26);
      const regRight = new THREE.Mesh(regGeo, regMat);
      regRight.position.set(-1.35, 0.08, 0.34);
      const regLeft = new THREE.Mesh(regGeo, regMat);
      regLeft.position.set(-1.35, 0.08, -0.34);
      regLeft.rotation.y = Math.PI;
      aircraftGroup.add(regRight, regLeft);
      regPlanes.push(regRight, regLeft);

      if (!isTurboprop) {
        aircraftGroup.rotation.z = 0.09;
        aircraftGroup.position.y = -0.02;
      } else {
        aircraftGroup.position.y = 0.05;
      }
    }

    auxGroup.visible = showAuxTank;
    aircraftGroup.add(auxGroup);

    // Subtle CAD Edge Outlines when unpainted ("modelo base como es")
    const cadLines: THREE.LineSegments[] = [];
    const cadEdgeMat = new THREE.LineBasicMaterial({
      color: 0x1e2530,
      transparent: true,
      opacity: 0.45,
    });
    const cadTargets: THREE.Mesh[] = [];
    aircraftGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry) {
        if (
          obj.material === primaryMat ||
          obj.material === wingMat ||
          obj.material === bottomMat
        ) {
          cadTargets.push(obj);
        }
      }
    });
    cadTargets.forEach((mesh) => {
      const edges = new THREE.EdgesGeometry(mesh.geometry, 26);
      const line = new THREE.LineSegments(edges, cadEdgeMat);
      line.visible = !showPaint;
      mesh.add(line);
      cadLines.push(line);
    });

    scene.add(aircraftGroup);

    refs.current = {
      renderer,
      camera,
      controls,
      primaryMat,
      bottomMat,
      wingMat,
      stripeMat,
      tailMat,
      spinnerMat,
      auxGroup,
      regPlanes,
      cadLines,
    };

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!isVisible) return;

      spinMeshes.forEach((m) => {
        m.rotation.x += dt * 16;
      });

      if (refs.current.targetCamPos && refs.current.targetLookAt) {
        camera.position.lerp(refs.current.targetCamPos, 0.08);
        controls.target.lerp(refs.current.targetLookAt, 0.08);
        if (camera.position.distanceTo(refs.current.targetCamPos) < 0.04) {
          refs.current.targetCamPos = undefined;
          refs.current.targetLookAt = undefined;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      controls.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, [model.id]);

  // Instant paint-mode + livery + aux tank + tail registration live updates
  useEffect(() => {
    const r = refs.current;
    if (r.primaryMat) {
      r.primaryMat.color.set(showPaint ? scheme.fuselageTop : "#CBD0D9");
      r.primaryMat.metalness = showPaint ? 0.22 : 0.72;
      r.primaryMat.roughness = showPaint ? 0.24 : 0.3;
      r.primaryMat.clearcoat = showPaint ? 1.0 : 0.2;
    }
    if (r.bottomMat) {
      r.bottomMat.color.set(showPaint ? scheme.fuselageBottom : "#9EA7B5");
      r.bottomMat.metalness = showPaint ? 0.25 : 0.68;
      r.bottomMat.roughness = showPaint ? 0.28 : 0.34;
      r.bottomMat.clearcoat = showPaint ? 0.9 : 0.15;
    }
    if (r.wingMat) {
      r.wingMat.color.set(showPaint ? scheme.wingColor : "#B8BFC9");
      r.wingMat.metalness = showPaint ? 0.25 : 0.74;
      r.wingMat.roughness = showPaint ? 0.26 : 0.28;
      r.wingMat.clearcoat = showPaint ? 0.95 : 0.2;
    }
    if (r.stripeMat) {
      r.stripeMat.color.set(showPaint ? scheme.stripeColor : "#8D96A5");
      r.stripeMat.metalness = showPaint ? 0.52 : 0.6;
      r.stripeMat.roughness = showPaint ? 0.22 : 0.38;
    }
    if (r.tailMat) {
      r.tailMat.color.set(showPaint ? scheme.tailAccent : "#9AA3B2");
      r.tailMat.clearcoat = showPaint ? 1.0 : 0.2;
    }
    if (r.spinnerMat) {
      r.spinnerMat.color.set(showPaint ? scheme.spinnerColor : "#D8DDE6");
    }
    if (r.cadLines) {
      r.cadLines.forEach((line) => {
        line.visible = !showPaint;
      });
    }
    if (r.auxGroup) r.auxGroup.visible = showAuxTank;
    if (r.regPlanes) {
      const tex = createTailRegTexture(
        activeTailReg,
        showPaint ? scheme.regColor : "#363E4A"
      );
      r.regPlanes.forEach((mesh) => {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.map?.dispose();
        mat.map = tex;
        mat.needsUpdate = true;
      });
    }
  }, [scheme, showPaint, showAuxTank, activeTailReg]);

  const handlePreset = (nextPreset: CameraPreset) => {
    setPreset(nextPreset);
    const cfg = CAMERA_PRESETS[nextPreset];
    refs.current.targetCamPos = new THREE.Vector3(...cfg.pos);
    refs.current.targetLookAt = new THREE.Vector3(...cfg.target);
  };

  const handleSnapshot = () => {
    const renderer = refs.current.renderer;
    if (!renderer) return;
    const link = document.createElement("a");
    link.download = `${activeTailReg}-${showPaint ? scheme.id : "bare-airframe"}.png`;
    link.href = renderer.domElement.toDataURL("image/png");
    link.click();
  };

  if (webglError) {
    return (
      <div className="flex h-72 items-center justify-center rounded-xl bg-[#111] text-xs text-[#A3A3A3]">
        3D Studio preview requires WebGL.
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        ref={mountRef}
        className="h-[310px] w-full cursor-grab active:cursor-grabbing sm:h-[370px]"
        aria-label={`Interactive 3D model of ${model.name}`}
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "hero", label: "3/4 Hero" },
              { id: "side", label: "Side View" },
              { id: "top", label: "Top Plan" },
              { id: "front", label: "Front" },
            ] as const
          ).map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => handlePreset(cam.id)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                preset === cam.id
                  ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#E5C158]"
                  : "border-white/10 bg-[#161616]/80 text-[#A3A3A3] hover:text-[#F5F5F0]"
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>{cam.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSnapshot}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-[#161616]/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#E5C158] transition-colors hover:border-[#D4AF37]"
          >
            <Camera className="h-3 w-3" />
            <span>PNG</span>
          </button>
          <div className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#A3A3A3]">
            <Rotate3d className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span className="hidden sm:inline">DRAG 360° • SCROLL ZOOM</span>
          </div>
        </div>
      </div>
    </div>
  );
}
