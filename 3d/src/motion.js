// Smooth scrolling (Lenis) and the scroll animation for the 3D Medi-Pod (GSAP ScrollTrigger).
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

// My Mac has Reduce Motion on and I still want to see it, so it is smooth for everyone.
const lenis = window.lenis = new Lenis({ lerp: .12, respectReducedMotion: false, stopInertiaOnNavigate: true });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

const sec = document.getElementById("medipod-3d"), home = document.getElementById("home");
if (sec && sec.classList.contains("live")) {
  // Load the 3D part only when someone is getting close to it
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    import(new URL("medipod.js?v=2", document.getElementById("motion-js").src).href).then(m => m.mount(sec.querySelector("canvas"))).then(start)
      .catch(err => { console.warn(err); sec.classList.remove("live"); ScrollTrigger.refresh(); });
  }, { rootMargin: "900px" });
  near.observe(sec);
}

function start(pod) {
  const s = pod.state, steps = [...sec.querySelectorAll(".mp-steps li")];
  let dirty = true, seen = false, slow = 0, last = 0;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; dirty = true; }).observe(sec);
  new ResizeObserver(() => { pod.resize(); dirty = true; }).observe(sec.querySelector("canvas"));

  // Each line is one stop. The numbers are where the camera goes and what moves.
  const tl = gsap.timeline({ defaults: { duration: 1, ease: "power2.inOut" }, onUpdate: () => { dirty = true; show(); } });
  tl.to({}, { duration: .35 })
    .to(s, { az: -14, el: 9, x: -84, y: 62, z: 10, wide: 180, tall: 150 }).to({}, { duration: .5 })
    // Dispense: the pod turns see-through, push, the doors open, the pills fall, then the drawer slides out
    .to(s, { az: 13, el: 15, x: -26, y: 64, z: 10, wide: 150, tall: 165 }, "dose").to(s, { see: 1, duration: .5 }, "dose+=.6")
    .to(s, { push: 1, duration: .25 }).to(s, { door: 1, duration: .3 }, ">-.05").to(s, { push: 0, duration: .25 }, "<.1")
    .to(s, { fall: 1, duration: 1.8, ease: "none" }, "<").to(s, { door: 0, duration: .3 }).to(s, { see: 0, duration: .5 }, "<")
    .to(s, { drawer: 1, duration: .7 }, ">-.1").to(s, { az: 22, el: 36, x: -30, y: 46, z: 30, wide: 140, tall: 135, duration: .9 }, "<").to({}, { duration: .7 })
    .to(s, { drawer: 0, duration: .5 }, "lift").to(s, { lift: 1, az: -8, el: 13, x: -20, y: 104, z: 20, wide: 250, tall: 235 }, "lift+=.15").to({}, { duration: .5 })
    .to(s, { lift: 0, duration: .9 }, "apart").to(s, { apart: 1, az: -37, el: 23, x: 4, y: 94, z: 14, wide: 385, tall: 320, duration: 1.3 }, "apart+=.25").to({}, { duration: .6 })
    .to(s, { apart: 0, az: 26, el: 15, x: 0, y: 60, z: 0, wide: 345, tall: 200, duration: 1.2 }, "end").to({}, { duration: .5 });
  const L = tl.labels, stops = [0, .75, L.dose + .4, L.lift + .5, L.apart + .6, L.end + .5], all = tl.duration(); // when each set of words comes in
  let on = -1;
  function show() {
    const t = tl.time(); let i = 0;
    stops.forEach((x, k) => { if (t >= x) i = k; });
    if (i !== on) { on = i; steps.forEach((li, k) => li.classList.toggle("on", k === i)); }
  }
  ScrollTrigger.create({ trigger: sec, start: "top top", end: "bottom bottom", scrub: .25, animation: tl });
  // It also turns a little while it is still coming up from the bottom of the screen
  gsap.fromTo(s, { spin: -50 }, { spin: 0, ease: "none", onUpdate: () => { dirty = true; }, scrollTrigger: { trigger: sec, start: "top bottom", end: "top top", scrub: .25 } });
  addEventListener("homeshown", () => { ScrollTrigger.refresh(); dirty = true; });
  show();

  gsap.ticker.add(() => {
    if (!seen || !dirty || home.hidden) { last = 0; return; }
    dirty = false;
    const now = performance.now();
    if (last && now - last > 34) { if (++slow > 25) { slow = 0; pod.easier(); } } else if (last && slow > 0) slow -= .5;
    last = now;
    pod.draw();
  });
  window.medipod = { tl, stops, all, pod };
}
