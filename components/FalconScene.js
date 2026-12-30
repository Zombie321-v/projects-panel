"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function FalconScene({ onFail }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch (e) {
      onFail && onFail();
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 8;

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.PointLight(0xffd98a, 60, 30); key.position.set(4, 4, 6); scene.add(key);
    const rim = new THREE.PointLight(0xff2d55, 40, 30); rim.position.set(-5, -2, 4); scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    const tex = new THREE.TextureLoader().load("/falcon.png");
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const discMat = new THREE.MeshStandardMaterial({
      map: tex, transparent: true, roughness: 0.35, metalness: 0.55,
      emissive: 0x221100, emissiveIntensity: 0.35, side: THREE.DoubleSide,
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.18, 64), discMat);
    group.add(disc);
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.18, 0.09, 64),
      new THREE.MeshStandardMaterial({ color: 0x14100a, roughness: 0.4, metalness: 0.8 })
    );
    back.rotation.x = Math.PI / 2; back.position.z = -0.06; group.add(back);

    const gold = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 1 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.035, 24, 128), gold);
    group.add(ring);
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.016, 16, 128),
      new THREE.MeshStandardMaterial({ color: 0xff2d55, roughness: 0.3, metalness: 0.9, emissive: 0x330011 })
    );
    ring2.rotation.x = 1.15; group.add(ring2);

    const nodeCols = [0xff2d95, 0x00c8ff, 0xff8c00, 0x00e68c];
    const nodes = nodeCols.map((c, i) => {
      const n = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 24, 24),
        new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.3 })
      );
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      n.position.set(Math.cos(a) * 1.34, Math.sin(a) * 1.34, 0.05);
      group.add(n); return n;
    });

    // Eye glow sprite (PhishGuard flare)
    const glowCanvas = document.createElement("canvas"); glowCanvas.width = glowCanvas.height = 128;
    const gctx = glowCanvas.getContext("2d");
    const grad = gctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, "rgba(0,255,170,1)"); grad.addColorStop(1, "rgba(0,255,170,0)");
    gctx.fillStyle = grad; gctx.fillRect(0, 0, 128, 128);
    const eyeMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glowCanvas), transparent: true, opacity: 0, depthWrite: false });
    const eye = new THREE.Sprite(eyeMat); eye.scale.set(1.5, 1.5, 1); eye.position.z = 0.25; group.add(eye);

    // Fine dust particles (Awwwards-style, three depth layers in one buffer)
    const COUNT = window.innerWidth < 768 ? 500 : 1100;
    const pos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = -1 - Math.random() * 4;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xffd98a, size: 0.035, transparent: true, opacity: 0.75, depthWrite: false });
    const dust = new THREE.Points(pGeo, pMat); scene.add(dust);

    const laneX = () => (window.innerWidth < 768 ? 1.32 : 2.75);
    group.position.set(laneX(), 0.55, 0);
    group.scale.setScalar(window.innerWidth < 768 ? 0.30 : 0.95);
    if (window.innerWidth < 768) group.position.y = 2.1;

    const state = {
      group, discMat, ring2Mat: ring2.material, pMat, rim, eyeMat,
      tint: new THREE.Color(0xffffff), eyeTarget: 0, spinBoost: 1, laneX,
    };
    window.__falcon = state;

    let mx = 0, my = 0;
    const onMouse = (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMouse, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let raf, last = performance.now(), frames = 0, fpsTime = last, qualityDropped = false;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      const speed = reduced ? 0.25 : 1;
      group.rotation.y = Math.sin(t * 0.7 * speed) * 0.42 + mx * 0.22;
      group.rotation.x = Math.sin(t * 0.55 * speed) * 0.1 - my * 0.12;
      ring.rotation.z = t * 0.18 * speed * state.spinBoost;
      ring2.rotation.z = -t * 0.3 * speed * state.spinBoost;
      ring2.rotation.y = Math.sin(t * 0.4) * 0.4;
      nodes.forEach((n, i) => { n.position.z = 0.05 + Math.sin(t * 1.6 + i * 1.57) * 0.07; });
      dust.rotation.z = t * 0.012 * speed;
      dust.position.y = Math.sin(t * 0.15) * 0.15;
      discMat.color.lerp(state.tint, 0.06);
      eyeMat.opacity += (state.eyeTarget - eyeMat.opacity) * 0.06;
      renderer.render(scene, camera);
      // Auto-quality: if FPS low, drop DPR once
      frames++;
      const now = performance.now();
      if (now - fpsTime > 2500) {
        const fps = frames / ((now - fpsTime) / 1000);
        if (fps < 42 && !qualityDropped) {
          qualityDropped = true;
          dpr = Math.max(1, dpr - 0.5);
          renderer.setPixelRatio(dpr);
          dust.visible = fps > 26;
        }
        frames = 0; fpsTime = now;
      }
      last = now;
    };
    tick();

    const onVis = () => { if (document.hidden) cancelAnimationFrame(raf); else tick(); };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMouse);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
      delete window.__falcon;
    };
  }, [onFail]);

  return <div ref={mountRef} className="falcon-canvas" aria-hidden="true" />;
}
