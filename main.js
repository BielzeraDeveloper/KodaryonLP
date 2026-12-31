// Kodaryon — main.js
// Edite somente esta constante para configurar o número de WhatsApp.
const WHATSAPP_URL = "https://wa.me/5542999448882?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20Kodaryon%20e%20quero%20pedir%20um%20or%C3%A7amento.";

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.href = WHATSAPP_URL;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});

document.querySelector("#year").textContent = new Date().getFullYear();

// Header: contraste discreto após sair do topo.
const header = document.querySelector(".site-header");
const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 12);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

// Menu mobile acessível.
const menuButton = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");
function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Abrir menu");
  mobileNav.hidden = true;
}
menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
  mobileNav.hidden = isOpen;
});
mobileNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

// Entrada suave dos elementos; sem IntersectionObserver, o conteúdo continua visível.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if ("IntersectionObserver" in window && !reduceMotion) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

// Tilt apenas em dispositivos com ponteiro preciso. Touch não recebe handlers de movimento.
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
if (finePointer && !reduceMotion) {
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 5;
      const rotateX = (0.5 - y) * 5;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    });
  });
}

// Objeto wireframe Three.js. O restante do Hero permanece utilizável se o CDN falhar.
async function initHero3D() {
  const canvas = document.querySelector("#hero-canvas");
  const visual = document.querySelector(".hero-visual");
  if (!canvas || !visual || reduceMotion) return;

  // Em telas pequenas, reduzimos o custo gráfico e evitamos interação por mouse.
  const isMobile = window.matchMedia("(max-width: 680px)").matches;
  if (isMobile) {
    visual.hidden = true;
    return;
  }
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: "low-power"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5));
    renderer.setSize(visual.clientWidth, visual.clientHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 5.4;

    const group = new THREE.Group();
    scene.add(group);

    const geometry = new THREE.IcosahedronGeometry(1.35, 2);
    const wire = new THREE.WireframeGeometry(geometry);
    const material = new THREE.LineBasicMaterial({
      color: 0xbfc0c8,
      transparent: true,
      opacity: 0.48
    });
    const mesh = new THREE.LineSegments(wire, material);
    group.add(mesh);

    const innerGeometry = new THREE.IcosahedronGeometry(0.82, 1);
    const innerMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.13
    });
    const inner = new THREE.Mesh(innerGeometry, innerMaterial);
    group.add(inner);

    const pointsGeometry = new THREE.BufferGeometry();
    const pointPositions = [];
    const pointCount = isMobile ? 55 : 180;
    for (let i = 0; i < pointCount; i++) {
      const radius = 1.85 + Math.random() * 0.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pointPositions.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      );
    }
    pointsGeometry.setAttribute("position", new THREE.Float32BufferAttribute(pointPositions, 3));
    const points = new THREE.Points(
      pointsGeometry,
      new THREE.PointsMaterial({ color: 0xaaaaB3, size: 0.012, transparent: true, opacity: 0.55 })
    );
    group.add(points);

    let pointerX = 0;
    let pointerY = 0;
    if (!isMobile) {
      visual.addEventListener("pointermove", (event) => {
        const rect = visual.getBoundingClientRect();
        pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.35;
        pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.35;
      }, { passive: true });
      visual.addEventListener("pointerleave", () => { pointerX = 0; pointerY = 0; });
    }

    const resize = () => {
      const width = visual.clientWidth;
      const height = visual.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(visual);

    let frame = 0;
    let animationId;
    const render = () => {
      frame += 1;
      group.rotation.y += isMobile ? 0.0018 : 0.0025;
      group.rotation.x += (pointerY - group.rotation.x) * 0.018;
      group.rotation.z += (pointerX - group.rotation.z) * 0.018;
      inner.rotation.y -= 0.0035;
      inner.rotation.x += 0.0015;
      points.rotation.y -= 0.0008;
      renderer.render(scene, camera);
      animationId = requestAnimationFrame(render);
    };
    render();

    // Libera o loop quando a aba fica oculta e retoma ao voltar.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(animationId);
      else render();
    });
  } catch (error) {
    // Fallback CSS: o halo e a moldura continuam compondo o Hero.
    canvas.hidden = true;
  }
}
initHero3D();
