"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Rotate3d, Eye } from "lucide-react";
import { LiveryScheme, VisualizerModel } from "@/data/ferryData";

type CameraPreset = "hero" | "side" | "top" | "belly";

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [6.2, 2.5, 5.8], target: [0, 0.2, 0] },
  side: { pos: [0.2, 0.9, 7.6], target: [0, 0.1, 0] },
  top: { pos: [0.4, 7.2, 2.4], target: [0, 0, 0] },
  belly: { pos: [3.8, -0.75, 4.6], target: [0.2, -0.25, 0] },
};

function createAirfoilGeometry(
  span: number,
  rootChord: number,
  tipChord: number,
  thickness: number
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
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 2,
    steps: 12,
  });

  // Taper wing along span (z in extrude local space)
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, z / span));
    const scale = 1 - t * (1 - tipChord / rootChord);
    const sweepOffset = t * (rootChord - tipChord) * 0.42;
    pos.setX(i, pos.getX(i) * scale + sweepOffset);
    pos.setY(i, pos.getY(i) * (1 - t * 0.35));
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
  showAuxTank,
}: {
  model: VisualizerModel;
  scheme: LiveryScheme;
  showAuxTank: boolean;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<CameraPreset>("hero");
  const [webglError, setWebglError] = useState(false);

  // Refs for live material / visibility updates without tearing down WebGL context
  const refs = useRef<{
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
  }>({});

  // Build / rebuild 3D aircraft mesh when model.id changes
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = 0.22;
    controls.target.set(...CAMERA_PRESETS.hero.target);

    // Studio Hangar 3-Point Lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d0, 2.4);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const goldRim = new THREE.SpotLight(0xd4af37, 4.5, 22, Math.PI / 4, 0.6);
    goldRim.position.set(-6, 4.5, -5);
    scene.add(goldRim);

    const coolFill = new THREE.DirectionalLight(0x60a5fa, 0.9);
    coolFill.position.set(-4, 2, 6);
    scene.add(coolFill);

    // Hangar Reflective Turntable Floor
    const floorGroup = new THREE.Group();
    const turntableGeo = new THREE.CylinderGeometry(4.2, 4.35, 0.12, 64);
    const turntableMat = new THREE.MeshStandardMaterial({
      color: 0x111215,
      metalness: 0.65,
      roughness: 0.28,
    });
    const turntable = new THREE.Mesh(turntableGeo, turntableMat);
    turntable.position.y = -1.16;
    turntable.receiveShadow = true;
    floorGroup.add(turntable);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(4.02, 4.07, 64), ringMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = -1.095;
    floorGroup.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.65, 2.68, 64),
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

    // Materials bound to livery state
    const primaryMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(scheme.fuselageTop),
      metalness: 0.26,
      roughness: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    });
    const bottomMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(scheme.fuselageBottom),
      metalness: 0.24,
      roughness: 0.32,
      clearcoat: 0.9,
      clearcoatRoughness: 0.16,
    });
    const wingMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(scheme.wingColor),
      metalness: 0.25,
      roughness: 0.3,
      clearcoat: 0.95,
      clearcoatRoughness: 0.14,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(scheme.stripeColor),
      metalness: 0.45,
      roughness: 0.25,
    });
    const tailMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(scheme.tailAccent),
      metalness: 0.35,
      roughness: 0.25,
      clearcoat: 1.0,
    });
    const spinnerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(scheme.spinnerColor),
      metalness: 0.85,
      roughness: 0.18,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x24262b,
      metalness: 0.78,
      roughness: 0.32,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.92,
      roughness: 0.14,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x161618,
      roughness: 0.85,
      metalness: 0.05,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1726,
      metalness: 0.1,
      roughness: 0.06,
      clearcoat: 1.0,
      reflectivity: 0.95,
      transparent: true,
      opacity: 0.88,
    });

    const aircraftGroup = new THREE.Group();
    const isTurboprop = model.id === "turboprop";
    const isAt802 = model.id === "at802";

    // 1. Sculpted Fuselage via LatheGeometry (aligned along X axis after rotation)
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
    fuseGeo.rotateZ(-Math.PI / 2); // +X is nose, -X is tail
    if (!isTurboprop) {
      // Slightly oval tall-hopper cross-section for Air Tractor
      fuseGeo.scale(1, 1.18, 0.88);
    } else {
      fuseGeo.scale(1, 1.05, 0.96);
    }
    const fuselage = new THREE.Mesh(fuseGeo, primaryMat);
    fuselage.castShadow = true;
    aircraftGroup.add(fuselage);

    // Lower Belly Fairing
    const bellyGeo = new THREE.CylinderGeometry(
      isTurboprop ? 0.5 : 0.36,
      isTurboprop ? 0.35 : 0.25,
      isTurboprop ? 3.5 : 3.1,
      20
    );
    bellyGeo.rotateZ(-Math.PI / 2);
    const bellyMesh = new THREE.Mesh(bellyGeo, bottomMat);
    bellyMesh.position.set(-0.2, -0.14, 0);
    bellyMesh.scale.set(1, 0.72, 0.88);
    aircraftGroup.add(bellyMesh);

    // Signature Cheatline Side Stripes
    const stripeGeo = new THREE.BoxGeometry(isTurboprop ? 4.4 : 4.2, 0.08, isTurboprop ? 1.06 : 0.82);
    const stripeMesh = new THREE.Mesh(stripeGeo, stripeMat);
    stripeMesh.position.set(-0.15, -0.02, 0);
    aircraftGroup.add(stripeMesh);

    // 2. Cockpit Canopy / Cabin Windows
    if (isTurboprop) {
      const windGeo = new THREE.BoxGeometry(0.95, 0.34, 0.82);
      const wind = new THREE.Mesh(windGeo, glassMat);
      wind.position.set(1.15, 0.34, 0);
      wind.rotation.z = -0.35;
      aircraftGroup.add(wind);

      // Cabin windows along sides
      [-0.25, -0.75, -1.25, -1.75].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 1.07), glassMat);
        win.position.set(wx, 0.18, 0);
        aircraftGroup.add(win);
      });
    } else {
      // Raised Air Tractor Agricultural Canopy + Frame
      const canopyGeo = new THREE.BoxGeometry(1.12, 0.44, 0.62);
      const canopy = new THREE.Mesh(canopyGeo, glassMat);
      canopy.position.set(0.05, 0.56, 0);
      aircraftGroup.add(canopy);

      const canopyCap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.07, 0.64), primaryMat);
      canopyCap.position.set(0.02, 0.79, 0);
      aircraftGroup.add(canopyCap);

      // Hopper Deck Ridge ahead of cockpit
      const hopperDeck = new THREE.Mesh(
        new THREE.BoxGeometry(isAt802 ? 1.35 : 1.1, 0.24, 0.68),
        primaryMat
      );
      hopperDeck.position.set(1.15, 0.44, 0);
      aircraftGroup.add(hopperDeck);
    }

    // 3. Sculpted Airfoil Main Wings (Left & Right)
    const wingSpan = isTurboprop ? 3.55 : isAt802 ? 3.85 : 3.45;
    const wingGeo = createAirfoilGeometry(wingSpan, 1.18, 0.68, 0.15);

    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.rotation.y = Math.PI / 2; // span along +Z? Let's align chord along X, span along Z:
    // Extrude depth is +Z, chord is +X (leading edge at 0 -> trailing at chord). Flip X so leading edge faces +X:
    rightWing.rotation.set(0, Math.PI, 0);
    rightWing.position.set(0.85, isTurboprop ? -0.32 : -0.26, 0.25);
    rightWing.rotation.x = -0.05; // dihedral upward
    rightWing.castShadow = true;
    aircraftGroup.add(rightWing);

    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.rotation.set(0, Math.PI, 0);
    leftWing.scale.z = -1;
    leftWing.position.set(0.85, isTurboprop ? -0.32 : -0.26, -0.25);
    leftWing.rotation.x = 0.05; // dihedral upward on -Z side
    leftWing.castShadow = true;
    aircraftGroup.add(leftWing);

    // Wingtip Gold/Accent Fairings
    [1, -1].forEach((side) => {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.1, 0.12), tailMat);
      tip.position.set(0.28, (isTurboprop ? -0.14 : -0.08), side * (wingSpan + 0.25));
      if (isTurboprop) {
        tip.scale.y = 2.6;
        tip.position.y += 0.08;
      }
      aircraftGroup.add(tip);
    });

    // 4. Vertical Tail & Horizontal Stabilizer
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

    // Tail Rudder Accent Cap
    const rudderCap = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.095), tailMat);
    rudderCap.position.set(-2.82, 1.05, 0);
    rudderCap.rotation.z = 0.22;
    aircraftGroup.add(rudderCap);

    // Horizontal Stabilizers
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

    // 5. PT6A Dual Chrome Exhaust Stacks
    [0.34, -0.34].forEach((zPos) => {
      const exhaust = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.065, 0.34, 12),
        chromeMat
      );
      exhaust.rotation.z = Math.PI / 2.4;
      exhaust.position.set(2.15, -0.08, zPos);
      aircraftGroup.add(exhaust);
    });

    // 6. Spinning 5-Blade Propeller & Spinner
    const propGroup = new THREE.Group();
    propGroup.position.set(isTurboprop ? 2.75 : 2.86, 0, 0);

    const spinnerGeo = new THREE.ConeGeometry(0.22, 0.48, 24);
    spinnerGeo.rotateZ(-Math.PI / 2);
    const spinner = new THREE.Mesh(spinnerGeo, spinnerMat);
    spinner.position.x = 0.14;
    propGroup.add(spinner);

    const bladeCount = isTurboprop ? 5 : 5;
    for (let b = 0; b < bladeCount; b++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.x = (b * Math.PI * 2) / bladeCount;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.92, 0.11),
        darkMetalMat
      );
      blade.position.y = 0.52;
      blade.rotation.y = 0.32;
      bladeWrap.add(blade);
      // Yellow/Gold safety blade tips
      const bladeTip = new THREE.Mesh(
        new THREE.BoxGeometry(0.032, 0.1, 0.112),
        new THREE.MeshBasicMaterial({ color: 0xe5c158 })
      );
      bladeTip.position.y = 0.94;
      bladeTip.rotation.y = 0.32;
      bladeWrap.add(bladeTip);
      propGroup.add(bladeWrap);
    }

    // Subtle Prop Disc Motion Blur
    const propDisc = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.98, 48),
      new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
      })
    );
    propDisc.rotation.y = Math.PI / 2;
    propGroup.add(propDisc);
    aircraftGroup.add(propGroup);

    // 7. Landing Gear (Taildragger for Air Tractor, Tricycle for Turboprop)
    const addWheel = (x: number, y: number, z: number, r = 0.22) => {
      const wheelGroup = new THREE.Group();
      const tire = new THREE.Mesh(
        new THREE.TorusGeometry(r, r * 0.38, 12, 24),
        tireMat
      );
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.58, r * 0.58, r * 0.65, 16),
        chromeMat
      );
      hub.rotation.x = Math.PI / 2;
      wheelGroup.add(tire, hub);
      wheelGroup.position.set(x, y, z);
      aircraftGroup.add(wheelGroup);
    };

    if (isTurboprop) {
      // Tricycle Main + Nose Gear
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
      // Classic Air Tractor Spring Main Gear + Tailwheel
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

    // 8. 3D Auxiliary Ferry Tank System (Toggleable)
    const auxGroup = new THREE.Group();
    const auxTankMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b1c20,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 1.0,
    });
    const auxGlowMat = new THREE.MeshBasicMaterial({
      color: 0xe5c158,
    });

    // Underbelly Aerodynamic Ferry Pod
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
    const bellyPod = new THREE.Mesh(podGeo, auxTankMat);
    bellyPod.position.set(0.35, -0.62, 0);
    bellyPod.castShadow = true;
    auxGroup.add(bellyPod);

    // Gold Fuel Telemetry Band around Aux Pod
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.208, 0.208, 0.08, 24), auxGlowMat);
    band.rotation.z = Math.PI / 2;
    band.position.set(0.35, -0.62, 0);
    auxGroup.add(band);

    // Pylons connecting pod to fuselage
    [-0.18, 0.55].forEach((px) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.06), darkMetalMat);
      pylon.position.set(px, -0.42, 0);
      auxGroup.add(pylon);
    });

    // Internal Hopper / Wing Aux Tank Highlight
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

    auxGroup.visible = showAuxTank;
    aircraftGroup.add(auxGroup);

    // 9. Tail Registration Decal Planes (Left & Right Aft Fuselage)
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

    // Tilt Air Tractor slightly upward in taildragger stance
    if (!isTurboprop) {
      aircraftGroup.rotation.z = 0.09;
      aircraftGroup.position.y = -0.02;
    } else {
      aircraftGroup.position.y = 0.05;
    }

    scene.add(aircraftGroup);

    refs.current = {
      camera,
      controls,
      primaryMat,
      bottomMat,
      wingMat,
      stripeMat,
      tailMat,
      spinnerMat,
      auxGroup,
      regPlanes: [regRight, regLeft],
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

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta();

      // Spin 5-blade turbine propeller continuously
      propGroup.rotation.x += dt * 16;

      // Smooth camera transition if preset clicked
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
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      regTex.dispose();
    };
  }, [model.id, model.tailReg]);

  // Live Livery Color & Aux Tank Updates (zero context reset!)
  useEffect(() => {
    const r = refs.current;
    if (r.primaryMat) r.primaryMat.color.set(scheme.fuselageTop);
    if (r.bottomMat) r.bottomMat.color.set(scheme.fuselageBottom);
    if (r.wingMat) r.wingMat.color.set(scheme.wingColor);
    if (r.stripeMat) r.stripeMat.color.set(scheme.stripeColor);
    if (r.tailMat) r.tailMat.color.set(scheme.tailAccent);
    if (r.spinnerMat) r.spinnerMat.color.set(scheme.spinnerColor);
    if (r.auxGroup) r.auxGroup.visible = showAuxTank;
    if (r.regPlanes) {
      const tex = createTailRegTexture(model.tailReg, scheme.regColor);
      r.regPlanes.forEach((mesh) => {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.map?.dispose();
        mat.map = tex;
        mat.needsUpdate = true;
      });
    }
  }, [scheme, showAuxTank, model.tailReg]);

  const handlePreset = (nextPreset: CameraPreset) => {
    setPreset(nextPreset);
    const cfg = CAMERA_PRESETS[nextPreset];
    refs.current.targetCamPos = new THREE.Vector3(...cfg.pos);
    refs.current.targetLookAt = new THREE.Vector3(...cfg.target);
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
      {/* Interactive 3D WebGL Canvas */}
      <div
        ref={mountRef}
        className="h-[300px] w-full cursor-grab active:cursor-grabbing sm:h-[360px]"
        aria-label={`Interactive 3D model of ${model.name}`}
      />

      {/* Camera Preset Pills & Drag Hint */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "hero", label: "3/4 Hero" },
              { id: "side", label: "Profile" },
              { id: "top", label: "Top" },
              { id: "belly", label: "Aux Pod" },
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

        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#A3A3A3]">
          <Rotate3d className="h-3.5 w-3.5 text-[#D4AF37]" />
          <span>DRAG 360° • SCROLL ZOOM</span>
        </div>
      </div>
    </div>
  );
}
