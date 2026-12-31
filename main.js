const WHATSAPP_URL = "https://wa.me/5542999448882?text=Ol%C3%A1%21%20Vim%20pelo%20site%20da%20Kodaryon%20e%20quero%20conversar.";

document.addEventListener("DOMContentLoaded", () => {
  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();

  const whatsapp = document.querySelector("#whatsapp-link");
  if (whatsapp) whatsapp.href = WHATSAPP_URL;

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }));
  }

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".tilt-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg) translateY(-2px)`;
      });
      card.addEventListener("pointerleave", () => card.style.transform = "");
    });
  }

  // Three.js hero: glassy metallic core, luminous orbitals and floating particles.
  // Desktop only; the mobile layout uses the lightweight CSS composition.
  const canvas = document.querySelector("#hero3d");
  if (canvas && window.matchMedia("(min-width: 641px) and (prefers-reduced-motion: no-preference)").matches) {
    import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js")
      .then(THREE => {
        const host = canvas.parentElement;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        camera.position.set(0, 0, 8);

        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        scene.add(new THREE.AmbientLight(0x9caeff, 1.5));
        const cyanLight = new THREE.PointLight(0x35d9ff, 26, 12);
        cyanLight.position.set(-3, 2, 3);
        scene.add(cyanLight);
        const pinkLight = new THREE.PointLight(0xff4f9a, 22, 12);
        pinkLight.position.set(3, -1, 2);
        scene.add(pinkLight);
        const violetLight = new THREE.PointLight(0x7566ff, 18, 12);
        violetLight.position.set(0, 3, -2);
        scene.add(violetLight);

        const group = new THREE.Group();
        scene.add(group);

        const crystalGeometry = new THREE.IcosahedronGeometry(1.12, 2);
        const crystalMaterial = new THREE.MeshPhysicalMaterial({
          color: 0x8b9cff, metalness: 0.72, roughness: 0.19,
          transmission: 0.12, thickness: 0.8, clearcoat: 1,
          clearcoatRoughness: 0.12, emissive: 0x17143d, emissiveIntensity: 0.7
        });
        const crystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
        group.add(crystal);

        const wire = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1.19, 1),
          new THREE.MeshBasicMaterial({ color: 0x70dfff, wireframe: true, transparent: true, opacity: 0.34 })
        );
        group.add(wire);

        const ringMaterialA = new THREE.MeshBasicMaterial({ color: 0x43d9f5, transparent: true, opacity: 0.72 });
        const ringMaterialB = new THREE.MeshBasicMaterial({ color: 0x9b70ff, transparent: true, opacity: 0.58 });
        const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.012, 8, 160), ringMaterialA);
        ringA.rotation.set(1.05, 0.35, 0.2);
        group.add(ringA);
        const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.009, 8, 160), ringMaterialB);
        ringB.rotation.set(0.25, 1.1, 0.8);
        group.add(ringB);

        const particleCount = 180;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
          const radius = 1.8 + Math.random() * 1.7;
          const theta = Math.random() * Math.PI * 2;
          const y = (Math.random() - 0.5) * 3.2;
          positions[i * 3] = Math.cos(theta) * radius;
          positions[i * 3 + 1] = y;
          positions[i * 3 + 2] = Math.sin(theta) * radius * 0.55;
        }
        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const particles = new THREE.Points(
          particleGeometry,
          new THREE.PointsMaterial({ color: 0x9bafff, size: 0.018, transparent: true, opacity: 0.75 })
        );
        group.add(particles);

        const resize = () => {
          const width = Math.max(1, host.clientWidth);
          const height = Math.max(1, host.clientHeight);
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(host);

        let frame = 0;
        const animate = () => {
          frame = requestAnimationFrame(animate);
          const t = performance.now() * 0.00022;
          group.rotation.y = t * 0.7;
          group.rotation.x = Math.sin(t * 1.2) * 0.12;
          crystal.rotation.x = t * 0.8;
          crystal.rotation.y = t * 0.55;
          wire.rotation.copy(crystal.rotation);
          ringA.rotation.z += 0.0014;
          ringB.rotation.x += 0.001;
          particles.rotation.y = -t * 0.22;
          renderer.render(scene, camera);
        };
        animate();
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) cancelAnimationFrame(frame);
          else animate();
        });
      })
      .catch(error => console.warn("A animação 3D não foi carregada; mantendo o visual alternativo.", error));
  }
});
