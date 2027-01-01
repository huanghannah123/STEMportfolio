// Movement for the picture viewers, shared by index.html and research.html.
// Open: a picture grows out of the spot that was clicked, and shrinks back there on Back.
// Slide: Next comes in from the right, Previous comes in from the left.
// Both can be interrupted. A new click starts from wherever the picture is at that moment.
window.UI = (() => {
  const TIME = 420, EASE = "cubic-bezier(.32,.72,0,1)";
  const REST = { transform: "translate(0px, 0px) scale(1)", clipPath: "inset(0px 0px 0px 0px round 8px)" };
  const LAYER = "position:fixed;pointer-events:none;z-index:60;";
  let flight = null, turn = 0;

  const seen = el => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && getComputedStyle(el).visibility !== "hidden";
  };

  // How a picture that rests at `base` must move, scale, and crop to sit exactly on top of `el`.
  function over(base, el) {
    const r = el.getBoundingClientRect(), ring = el.closest(".ring-frame")?.getBoundingClientRect();
    const v = ring
      ? { left: Math.max(r.left, ring.left), right: Math.min(r.right, ring.right), top: Math.max(r.top, ring.top), bottom: Math.min(r.bottom, ring.bottom) }
      : r;
    const s = Math.max(r.width / base.width, r.height / base.height);
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    const left = cx - base.width * s / 2, top = cy - base.height * s / 2;
    const cut = [v.top - top, left + base.width * s - v.right, top + base.height * s - v.bottom, v.left - left].map(n => `${(Math.max(0, n) / s).toFixed(2)}px`);
    const round = parseFloat(getComputedStyle(el.parentElement).borderTopLeftRadius) || 0;
    return {
      transform: `translate(${cx - (base.left + base.right) / 2}px, ${cy - (base.top + base.bottom) / 2}px) scale(${s})`,
      clipPath: `inset(${cut.join(" ")} round ${(round / s).toFixed(2)}px)`
    };
  }

  function end() {
    turn++;
    if (!flight) return;
    const f = flight; flight = null;
    f.hidden.forEach(el => { el.style.visibility = ""; });
    f.anims.forEach(a => a.cancel());
    f.ghost.remove();
  }

  // A copy of the picture does the moving, so the layout underneath never changes.
  function copy(base, src) {
    const g = document.createElement("div");
    g.style.cssText = `${LAYER}left:${base.left}px;top:${base.top}px;width:${base.width}px;height:${base.height}px;will-change:transform,clip-path`;
    const i = new Image();
    i.src = src; i.alt = ""; i.decoding = "sync";
    i.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;object-fit:cover";
    g.append(i);
    return g;
  }

  function fly(host, base, src, from, to, spot, hidden, opening) {
    const ghost = copy(base, src), opt = { duration: TIME, easing: EASE, fill: "both" };
    host.append(ghost);
    const anims = [ghost.animate([from, to], opt)];
    // When the tile shows a different picture than the viewer, fade between the two on the way.
    if (spot.currentSrc && spot.currentSrc !== src) {
      const top = copy(base, spot.currentSrc).firstChild;
      ghost.append(top);
      anims.push(top.animate([{ opacity: opening ? 1 : 0 }, { opacity: opening ? 0 : 1 }], opt));
    }
    hidden.forEach(el => { el.style.visibility = "hidden"; });
    const f = flight = { ghost, base, src, anims, hidden };
    anims[0].onfinish = () => { if (flight === f) end(); };
  }

  const where = () => { const c = getComputedStyle(flight.ghost); return { transform: c.transform, clipPath: c.clipPath }; };

  // view: the full-screen viewer. img: its picture. spot: the small picture that was clicked. chrome: bars and text that fade in.
  function open(view, img, spot, chrome) {
    const back = flight && img && flight.src === img.src ? { ...where(), base: flight.base } : null;
    end();
    const mine = turn;
    const opt = { duration: 260, easing: "ease-out" };
    view.fade = view.animate([{ backgroundColor: "rgba(255,255,255,0)" }, { backgroundColor: "#fff" }], opt);
    chrome.forEach(el => el.animate([{ opacity: 0 }, { opacity: 1 }], opt));
    if (!img || !(back || seen(spot))) return;
    const go = () => {
      if (mine !== turn || !img.isConnected) return;
      const base = img.getBoundingClientRect();
      if (!base.width) return;
      const same = back && Math.abs(back.base.width - base.width) < 2 && Math.abs(back.base.top - base.top) < 2;
      fly(view, base, img.src, same ? { transform: back.transform, clipPath: back.clipPath } : over(base, spot), REST, spot, [img, spot], true);
    };
    if (img.complete && img.naturalWidth) return go();
    const asked = performance.now();
    img.addEventListener("load", () => { if (performance.now() - asked < 300) go(); }, { once: true });
  }

  // Call leave() just before a viewer closes, then land() once the page under it is back.
  function leave(view, img) {
    const white = view.fade?.playState === "running" ? view.fade.effect.getComputedTiming().progress ?? 1 : 1;
    const from = flight ? { ...where(), base: flight.base, src: flight.src }
      : img && img.tagName === "IMG" && img.naturalWidth && seen(img) ? { ...REST, base: img.getBoundingClientRect(), src: img.src } : null;
    end();
    return { white, from };
  }
  function land({ white, from }, spot) {
    end();
    const veil = document.createElement("div");
    veil.style.cssText = `${LAYER}inset:0;background:#fff`;
    document.body.append(veil);
    veil.animate([{ opacity: white }, { opacity: 0 }], { duration: 260, easing: "ease-out", fill: "both" }).onfinish = () => veil.remove();
    if (!from) return;
    const pos = { transform: from.transform, clipPath: from.clipPath };
    if (seen(spot)) fly(document.body, from.base, from.src, pos, over(from.base, spot), spot, [spot], false);
    else { const g = copy(from.base, from.src); Object.assign(g.style, pos); veil.append(g); }
  }

  // One picture at a time inside `stage`. dir: 1 for Next, -1 for Previous, 0 for no movement.
  function slider(stage) {
    let all = [], cur = null;
    const x = el => new DOMMatrix(getComputedStyle(el).transform).m41;
    function move(s, from, to, done) {
      s.anim?.cancel();
      s.anim = s.el.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration: TIME, easing: EASE, fill: "both" });
      s.anim.onfinish = () => { s.anim.cancel(); s.anim = null; done?.(); };
    }
    function show(key, make, dir) {
      if (cur && cur.key === key) return cur.el;
      if (dir) end();
      const fresh = () => { const s = { key, el: make(), anim: null }; s.el.style.gridArea = "1 / 1"; return s; };
      if (!dir || !cur) {
        all.forEach(s => s.anim?.cancel());
        cur = fresh(); all = [cur];
        stage.replaceChildren(cur.el);
        return cur.el;
      }
      const wide = stage.clientWidth, old = cur;
      // Going back before the last picture has left: turn that one around instead of starting over.
      let next = all.find(s => s !== old && s.key === key && x(s.el) * dir > 0), from = dir * wide;
      if (next) from = x(next.el);
      else { next = fresh(); all.push(next); stage.append(next.el); }
      if (old.el.tagName === "VIDEO") old.el.pause();
      move(old, x(old.el), -dir * wide, () => { if (old !== cur) { old.el.remove(); all = all.filter(s => s !== old); } });
      move(next, from, 0);
      cur = next;
      return cur.el;
    }
    return { show, get el() { return cur?.el; } };
  }

  const preload = list => list.forEach(src => { if (src && !/\.(mp4|webm|mov)$/i.test(src)) new Image().src = src; });
  return { open, leave, land, end, slider, preload, get busy() { return !!flight; } };
})();
