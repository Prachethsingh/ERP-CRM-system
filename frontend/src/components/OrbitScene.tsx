import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Ambient 3D scene: the business as a small solar system.
 * A stack of warehouse crates sits at the centre; customers (sage),
 * products (mustard) and challans (terracotta) orbit it on tilted rings,
 * with little parcels drifting along the paths and ink lines tying
 * everything back to the hub. Warm flat colours on cream, gentle camera
 * drift + mouse parallax. Pauses when the tab is hidden, renders a
 * single still frame for prefers-reduced-motion.
 */
export default function OrbitScene({
  className = 'absolute inset-0',
  shift = 0,
}: {
  className?: string;
  /** Push the whole system sideways on wide screens (login / hero). */
  shift?: number;
}) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const INK = 0x2b2620;
    const SAGE = 0x67784f;
    const TERRA = 0xbc5a32;
    const MUSTARD = 0xd9a441;
    const CREAM = 0xefe3c6;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xf6f0e0, 20, 38);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 3.4, 14);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    // Warm, soft lighting
    scene.add(new THREE.AmbientLight(0xfff2dd, 1.05));
    const sun = new THREE.DirectionalLight(0xffe0ae, 1.9);
    sun.position.set(7, 11, 6);
    scene.add(sun);
    const fill = new THREE.PointLight(0xbc5a32, 12, 40);
    fill.position.set(-9, 2, 5);
    scene.add(fill);

    const world = new THREE.Group();
    scene.add(world);

    const flat = (color: number) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.02 });

    const addEdges = (mesh: THREE.Mesh, opacity = 0.5) => {
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry),
        new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity }),
      );
      mesh.add(edges);
      return mesh;
    };

    // ---- Centre hub: a stack of warehouse crates ----
    const hub = new THREE.Group();
    const crates: Array<[number, number, number, number, number]> = [
      // size, height, y, colour, twist
      [2.5, 1.15, -1.15, TERRA, 0.08],
      [2.0, 1.0, -0.1, SAGE, -0.14],
      [1.45, 0.85, 0.82, MUSTARD, 0.2],
    ];
    for (const [size, height, y, colour, twist] of crates) {
      const crate = addEdges(new THREE.Mesh(new THREE.BoxGeometry(size, height, size), flat(colour)));
      crate.position.y = y;
      crate.rotation.y = twist;
      hub.add(crate);
    }
    // Mast + beacon on top
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1.5, 8),
      new THREE.MeshBasicMaterial({ color: INK }),
    );
    mast.position.y = 1.95;
    hub.add(mast);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), flat(TERRA));
    beacon.position.y = 2.85;
    hub.add(beacon);
    const beaconRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.035, 10, 40),
      flat(SAGE),
    );
    beaconRing.position.y = 2.85;
    beaconRing.rotation.x = Math.PI / 2.4;
    hub.add(beaconRing);
    world.add(hub);

    // Soft ground disc under the hub
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(3.1, 48),
      new THREE.MeshBasicMaterial({ color: 0xe9dab2, transparent: true, opacity: 0.75 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2.35;
    world.add(ground);
    const groundRing = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 72 }, (_, i) => {
          const a = (i / 72) * Math.PI * 2;
          return new THREE.Vector3(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1);
        }),
      ),
      new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.25 }),
    );
    groundRing.position.y = -2.34;
    world.add(groundRing);

    // ---- Orbits ----
    interface Orbiter {
      object: THREE.Object3D;
      baseScale: number;
      phase: number;
    }
    interface Orbit {
      group: THREE.Group;
      speed: number;
      orbiters: Orbiter[];
    }

    const orbits: Orbit[] = [];
    const linkedNodes: THREE.Object3D[] = [];

    const ringLine = (radius: number, colour: number, opacity: number) => {
      const points = Array.from({ length: 128 }, (_, i) => {
        const a = (i / 128) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      });
      return new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({ color: colour, transparent: true, opacity }),
      );
    };

    const orbitDefs = [
      // customers — sage spheres, close in
      { radius: 3.6, tiltX: 1.18, tiltZ: 0.12, speed: 0.16, colour: SAGE, nodes: 5, parcels: 2 },
      // products — mustard, mid ring
      { radius: 5.0, tiltX: 1.38, tiltZ: -0.2, speed: -0.11, colour: MUSTARD, nodes: 6, parcels: 3 },
      // challans — terracotta, wide ring
      { radius: 6.5, tiltX: 1.02, tiltZ: 0.3, speed: 0.075, colour: TERRA, nodes: 5, parcels: 3 },
    ];

    for (const def of orbitDefs) {
      const tilt = new THREE.Group();
      tilt.rotation.x = def.tiltX;
      tilt.rotation.z = def.tiltZ;
      const spinner = new THREE.Group();
      tilt.add(spinner);
      spinner.add(ringLine(def.radius, def.colour, 0.55));
      // a second, fainter echo ring just outside
      spinner.add(ringLine(def.radius + 0.35, INK, 0.12));

      const orbiters: Orbiter[] = [];
      for (let i = 0; i < def.nodes; i++) {
        const a = (i / def.nodes) * Math.PI * 2 + def.radius;
        const r = 0.17 + ((i * 37) % 10) / 90;
        const node = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 24), flat(def.colour));
        node.position.set(Math.cos(a) * def.radius, 0, Math.sin(a) * def.radius);
        spinner.add(node);
        orbiters.push({ object: node, baseScale: 1, phase: i * 1.3 });
        if (i % 2 === 0) linkedNodes.push(node);
      }
      for (let i = 0; i < def.parcels; i++) {
        const a = (i / def.parcels) * Math.PI * 2 + 0.9;
        const parcel = addEdges(
          new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.42), flat(i % 2 ? CREAM : def.colour)),
          0.65,
        );
        parcel.position.set(Math.cos(a) * def.radius, 0, Math.sin(a) * def.radius);
        parcel.rotation.set(0.4, a, 0.2);
        spinner.add(parcel);
        orbiters.push({ object: parcel, baseScale: 1, phase: i * 2.1 });
      }

      world.add(tilt);
      orbits.push({ group: spinner, speed: def.speed, orbiters });
    }

    // Ink threads from hub to selected nodes
    const threadPositions = new Float32Array(linkedNodes.length * 6);
    const threadGeometry = new THREE.BufferGeometry();
    threadGeometry.setAttribute('position', new THREE.BufferAttribute(threadPositions, 3));
    const threads = new THREE.LineSegments(
      threadGeometry,
      new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.16 }),
    );
    world.add(threads);

    // Drifting dust motes
    const dustCount = 160;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = 4 + Math.random() * 7;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 7;
      dustPositions[i * 3] = Math.cos(theta) * r;
      dustPositions[i * 3 + 1] = y;
      dustPositions[i * 3 + 2] = Math.sin(theta) * r - 2;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({
        color: 0xb49b62,
        size: 0.07,
        transparent: true,
        opacity: 0.55,
        sizeAttenuation: true,
      }),
    );
    world.add(dust);

    // ---- Interaction + sizing ----
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (!reducedMotion) window.addEventListener('pointermove', onPointerMove);

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Keep the whole system in frame on narrow screens
      camera.position.z =
        camera.aspect < 0.9 ? 19 : camera.aspect < 1.4 ? 16 : camera.aspect > 2.4 ? 10.5 : 14;
      world.position.x = w > 900 ? shift : 0;
      camera.updateProjectionMatrix();
      if (reducedMotion) renderer.render(scene, camera);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    // ---- Animation loop ----
    const clock = new THREE.Clock();
    const tmp = new THREE.Vector3();
    let raf = 0;
    let running = false;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      hub.position.y = Math.sin(t * 0.8) * 0.14;
      hub.rotation.y = Math.sin(t * 0.18) * 0.35;
      beacon.scale.setScalar(1 + Math.sin(t * 2.4) * 0.12);
      beaconRing.rotation.z = t * 0.7;

      for (const orbit of orbits) {
        orbit.group.rotation.y += orbit.speed * dt;
        for (const orbiter of orbit.orbiters) {
          const s = orbiter.baseScale * (1 + Math.sin(t * 2 + orbiter.phase) * 0.1);
          orbiter.object.scale.setScalar(s);
          orbiter.object.rotation.y += dt * 0.6;
        }
      }

      // Refresh hub-to-node threads
      hub.getWorldPosition(tmp);
      const hubLocal = world.worldToLocal(tmp.clone());
      linkedNodes.forEach((node, i) => {
        node.getWorldPosition(tmp);
        const p = world.worldToLocal(tmp.clone());
        threadPositions.set([hubLocal.x, hubLocal.y + 0.6, hubLocal.z, p.x, p.y, p.z], i * 6);
      });
      threadGeometry.attributes.position.needsUpdate = true;

      dust.rotation.y = t * 0.02;
      dust.position.y = Math.sin(t * 0.25) * 0.3;

      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      camera.position.x = Math.sin(t * 0.11) * 1.1 + mouse.x * 1.6;
      camera.position.y = 3.4 + Math.cos(t * 0.09) * 0.45 - mouse.y * 0.9;
      camera.lookAt(world.position.x * 0.55, 0.2, 0);

      renderer.render(scene, camera);
    };

    const start = () => {
      if (running || reducedMotion) return;
      running = true;
      clock.start();
      tick();
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    if (reducedMotion) {
      // One calm, composed still frame
      orbits.forEach((orbit, i) => (orbit.group.rotation.y = i * 0.9));
      camera.lookAt(world.position.x * 0.55, 0.2, 0);
      renderer.render(scene, camera);
    } else {
      start();
    }

    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      observer.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const material = obj.material as THREE.Material | THREE.Material[];
          (Array.isArray(material) ? material : [material]).forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, [shift]);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
}
