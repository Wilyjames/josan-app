// ============================================================
//  Planspiel 1215 · STADT 3D — le socle commun (three.js r128, OrbitControls, CSS2DRenderer).
//  Trois quartiers (couches) s'y branchent : kern-quartier (Zwilling, organes, Katalog, Regler…), kette (Kette der
//  Stunde, Bedingungen, Baustellen, Handlungsketten, profils), netz (Josan-Netz, Bereiche/modules, phases, Schalter).
//  Contrat : docs/planspiel-1215/stadt/AGENTEN.md. Aucune donnée métier calculée ici : les couches lisent l'adaptateur.
//  Repère : x = est (0..100), z = sud/vers le spectateur (0..64), y = hauteur. 1 unité ≈ 1 case de la ville.
// ============================================================
window.ZS = (() => {
  const T = () => window.THREE;
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ruhig = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---------- grammaire : couleurs nommées (lues dans les jetons CSS de la page) ----------
  const css = (name, fallback) => { try { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return v || fallback; } catch { return fallback; } };
  const FARBE = {};
  function farben() {
    const f = (n, d) => { FARBE[n] = new (T().Color)(css(`--${n}`, d)); };
    f("z-ok", "#3DDC97"); f("z-zb", "#FFB547"); f("z-eng", "#FF5A4E"); f("z-nm", "#8A94A3"); f("z-blau", "#7CC0FF"); f("zw-gold", "#E9C979");
    ["projektmanager", "chefin", "einsatzleiter", "verwaltung", "qm", "master", "lnb", "lohn", "statistiker", "fuhrpark", "fahrgemeinschaft", "unterkunft", "material", "kraftstoff", "teamleiter"].forEach((p) => f(`abt-${p}`, "#9AA7BC"));
  }
  const farbe = (name) => FARBE[name] || FARBE[`abt-${name}`] || new (T().Color)(name || "#9AA7BC");

  // ---------- registres ----------
  const SCHICHTEN = [];          // { name, plaetze(ctx), bauen(ctx), bezug(id, ctx) → ids[], info(id, ctx) → {...}|null }
  const PLATZ = new Map();       // id → THREE.Vector3 (point d'ancrage, pour relier les couches entre elles)
  const OBJ = new Map();         // id → [Object3D] (tout ce qui porte cet id ; pour le clic et le focus)
  const SZENARIEN = [];          // { id, titel, schritte:[{ t, text, licht:[ids], zustand:{id:z}, effekte:[{art, von, nach}] }] }
  const TICKS = [];              // fonctions (dt, t) appelées à chaque image (sauf prefers-reduced-motion)
  const schicht = (s) => SCHICHTEN.push(s);
  const platz = (id, x, y, z) => { PLATZ.set(id, new (T().Vector3)(x, y, z)); };
  const wo = (id) => PLATZ.get(id) || null;
  const szenario = (s) => SZENARIEN.push(s);
  const tick = (fn) => TICKS.push(fn);

  // ---------- scène ----------
  let scene, camera, renderer, labels, controls, root, raycaster, maus, host, uhr = 0, zielKamera = null, onPick = null, lodStufe = 1;
  const MATS = [];

  function mat(c, o = {}) {
    const m = new (T().MeshStandardMaterial)({ color: c instanceof T().Color ? c : new (T().Color)(c), roughness: o.rau ?? 0.72, metalness: o.metall ?? 0.08, emissive: o.leucht ? (o.leucht instanceof T().Color ? o.leucht : new (T().Color)(o.leucht)) : new (T().Color)(0x000000), emissiveIntensity: o.leuchtStaerke ?? 0.9, transparent: !!o.transparent || o.deckkraft != null, opacity: o.deckkraft ?? 1 });
    m.userData.basis = m.opacity; MATS.push(m); return m;
  }
  function linienMat(c, o = {}) {
    const M = o.gestrichelt ? T().LineDashedMaterial : T().LineBasicMaterial;
    const p = { color: c instanceof T().Color ? c : new (T().Color)(c), transparent: true, opacity: o.deckkraft ?? 0.95 }; if (o.gestrichelt) { p.dashSize = o.strich ?? 0.6; p.gapSize = o.luecke ?? 0.45; }
    const m = new M(p);
    m.userData.basis = m.opacity; MATS.push(m); return m;
  }
  // marque un objet (et ses enfants) avec l'id cliquable + le range dans OBJ
  function kennung(obj, id, o = {}) {
    if (!id) return obj;
    obj.userData.k = id; if (o.lohn) obj.userData.lohn = true;
    obj.traverse((c) => { c.userData.k = id; if (o.lohn) c.userData.lohn = true; });
    if (!OBJ.has(id)) OBJ.set(id, []); OBJ.get(id).push(obj);
    return obj;
  }

  // ---------- primitives ----------
  // bâtiment : boîte posée au sol, toit coloré, fenêtres lumineuses ; options : farbe, dach, glas, gold, deckkraft (= geschätzt), gestrichelt (= nicht programmiert → arêtes pointillées, corps vide), grau
  function haus(x, z, w, d, h, o = {}) {
    const g = new (T().Group)();
    const c = o.grau ? FARBE["z-nm"] : o.farbe ? farbe(o.farbe) : new (T().Color)("#3A4554");
    if (o.gestrichelt) {
      const kanten = new (T().EdgesGeometry)(new (T().BoxGeometry)(w, h, d));
      const l = new (T().LineSegments)(kanten, linienMat(c, { gestrichelt: true, deckkraft: 0.9 })); l.computeLineDistances(); l.position.set(0, h / 2, 0); g.add(l);
    } else {
      const koerper = new (T().Mesh)(new (T().BoxGeometry)(w, h, d), mat(o.glas ? c.clone().lerp(new (T().Color)("#BDEBFF"), 0.5) : c.clone().multiplyScalar(o.gold ? 1 : 0.55), { deckkraft: o.deckkraft ?? (o.glas ? 0.85 : undefined), metall: o.gold ? 0.6 : 0.08, rau: o.gold ? 0.35 : 0.72, leucht: o.gold ? c.clone().multiplyScalar(0.25) : o.glas ? c.clone().multiplyScalar(0.18) : null }));
      koerper.position.y = h / 2; koerper.castShadow = true; koerper.receiveShadow = true; g.add(koerper);
      if (o.dach !== false) { const dach = new (T().Mesh)(new (T().BoxGeometry)(w * 1.04, Math.min(0.25, h * 0.12), d * 1.04), mat(c, { leucht: c.clone().multiplyScalar(0.35), deckkraft: o.deckkraft })); dach.position.y = h + 0.1; g.add(dach); }
      if (o.fenster !== false && h > 1.2 && !o.glas) {
        const fen = mat("#FFD27A", { leucht: "#FFC46B", leuchtStaerke: 1.2, deckkraft: o.deckkraft ?? 0.9 });
        for (let yy = 0.55; yy < h - 0.35; yy += 0.62) for (let xx = -w / 2 + 0.3; xx < w / 2 - 0.2; xx += 0.48) {
          if (Math.sin(xx * 12.9 + yy * 78.2 + x * 3.1 + z) > 0.35) continue;
          const f = new (T().Mesh)(new (T().PlaneGeometry)(0.22, 0.26), fen); f.position.set(xx + 0.1, yy, d / 2 + 0.01); g.add(f);
        }
      }
    }
    g.position.set(x, 0, z); return g;
  }
  const boden = (x, z, w, d, c = "#18202A", o = {}) => { const m = new (T().Mesh)(new (T().BoxGeometry)(w, 0.12, d), mat(c, { rau: 0.95, deckkraft: o.deckkraft })); m.position.set(x + w / 2, -0.06, z + d / 2); m.receiveShadow = true; return m; };
  // courbe polyligne robuste (getPoint / getPointAt toujours définis) : liste de Vector3
  function polylinie(punkte) {
    const C = new (T().Curve)(); const L = [0]; for (let i = 1; i < punkte.length; i += 1) L.push(L[i - 1] + punkte[i].distanceTo(punkte[i - 1]));
    const ges = L[L.length - 1] || 1;
    C.getPoint = (t, ziel = new (T().Vector3)()) => { const d = Math.max(0, Math.min(1, t)) * ges; let i = 1; while (i < L.length - 1 && L[i] < d) i += 1; const a = punkte[i - 1], b = punkte[i] || a, seg = (L[i] - L[i - 1]) || 1; return ziel.copy(a).lerp(b, (d - L[i - 1]) / seg); };
    C.getPointAt = C.getPoint; C.getLength = () => ges; return C;
  }
  // voie : ballast + 2 rails lumineux le long d'une polyligne [[x,z],…] ; o.farbe, o.leucht, o.gestrichelt, o.grau
  function gleis(pts, o = {}) {
    const g = new (T().Group)(); const V = (p) => new (T().Vector3)(p[0], 0.05, p[1]);
    const kurve = polylinie(pts.map(V));
    const c = o.grau ? FARBE["z-nm"] : farbe(o.farbe || "#9AA4B2");
    for (let i = 1; i < pts.length; i += 1) {
      const a = V(pts[i - 1]), b = V(pts[i]), len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5), ang = Math.atan2(b.x - a.x, b.z - a.z);
      const schotter = new (T().Mesh)(new (T().BoxGeometry)(o.breit ?? 0.9, 0.08, len + 0.3), mat("#2E3742", { rau: 1 })); schotter.position.copy(mid); schotter.rotation.y = ang; g.add(schotter);
    }
    [-0.22, 0.22].forEach((off) => {
      const p = []; const n = pts.length;
      for (let i = 0; i < n; i += 1) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; p.push(new (T().Vector3)(pts[i][0] - (dz / l) * off, 0.14, pts[i][1] + (dx / l) * off)); }
      const geo = new (T().BufferGeometry)().setFromPoints(p);
      const l = new (T().Line)(geo, linienMat(c, { gestrichelt: o.gestrichelt, deckkraft: o.deckkraft ?? 1 })); if (o.gestrichelt) l.computeLineDistances(); g.add(l);
      if (o.leucht && !o.gestrichelt) { const r = new (T().Mesh)(new (T().TubeGeometry)(new (T().CatmullRomCurve3)(p, false, "catmullrom", 0), Math.max(8, n * 4), 0.05, 5, false), mat(c, { leucht: c, leuchtStaerke: 1.4 })); g.add(r); }
    });
    g.userData.kurve = kurve; return g;
  }
  // anneau d'état au sol (forme = convention de l'app) : ok rond, zb losange, eng carré, nm rond pointillé gris
  function ring(x, z, r, zustand, o = {}) {
    const c = zustand === "gold" ? FARBE["zw-gold"] : FARBE[`z-${zustand}`] || farbe(o.farbe || "z-nm");
    const seiten = zustand === "zb" ? 4 : zustand === "eng" ? 4 : 48, dreh = zustand === "eng" ? Math.PI / 4 : 0;
    const geo = new (T().RingGeometry)(r * 0.86, r, seiten, 1, 0, Math.PI * 2); geo.rotateX(-Math.PI / 2); geo.rotateY(dreh);
    const m = new (T().Mesh)(geo, mat(c, { leucht: c, leuchtStaerke: 1.1, deckkraft: zustand === "nm" ? 0.55 : 0.95 })); m.position.set(x, 0.07, z);
    if (zustand === "eng" && !ruhig()) tick((dt, t) => { const s = 1 + 0.12 * Math.sin(t * 4); m.scale.set(s, 1, s); m.material.emissiveIntensity = 1 + 0.8 * Math.abs(Math.sin(t * 4)); });
    return m;
  }
  // arc en l'air entre deux points (Vector3) ; o.farbe, o.hoehe, o.gestrichelt, o.deckkraft
  function bogen(a, b, o = {}) {
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y = Math.max(a.y, b.y) + (o.hoehe ?? a.distanceTo(b) * 0.3);
    const kurve = new (T().QuadraticBezierCurve3)(a, mid, b);
    const l = new (T().Line)(new (T().BufferGeometry)().setFromPoints(kurve.getPoints(40)), linienMat(farbe(o.farbe || "zw-gold"), { gestrichelt: o.gestrichelt, deckkraft: o.deckkraft ?? 0.85 }));
    if (o.gestrichelt) l.computeLineDistances(); l.userData.kurve = kurve; return l;
  }
  // lumières qui circulent le long d'une courbe : o.anzahl, o.farbe, o.tempo, o.groesse — grammaire : doré = heures, montant = signal
  function lichter(kurve, o = {}) {
    const g = new (T().Group)(); const c = farbe(o.farbe || "zw-gold"); const n = o.anzahl ?? 8;
    const m = mat(c, { leucht: c, leuchtStaerke: 2, deckkraft: o.deckkraft });
    const kugeln = []; for (let i = 0; i < n; i += 1) { const k = new (T().Mesh)(new (T().SphereGeometry)(o.groesse ?? 0.14, 10, 8), m); g.add(k); kugeln.push(k); }
    const setz = (t) => kugeln.forEach((k, i) => { const u = ((i / n) + t * (o.tempo ?? 0.05)) % 1; k.position.copy(kurve.getPointAt(u)); k.position.y += o.hebung ?? 0.25; });
    setz(0); if (!ruhig()) tick((dt, t) => setz(t));
    return g;
  }
  // train = un dossier : 2 à 3 wagons qui roulent sur la courbe ; o.farbe, o.tempo, o.start, o.zustand (ok/zb/eng)
  function zug(kurve, o = {}) {
    const g = new (T().Group)(); const c = farbe(o.farbe || "#C9D2DE");
    const wagen = []; for (let i = 0; i < (o.wagen ?? 3); i += 1) { const w = new (T().Mesh)(new (T().BoxGeometry)(0.42, 0.36, 0.9), mat(c, { leucht: c.clone().multiplyScalar(0.25), metall: 0.3, rau: 0.4 })); w.castShadow = true; g.add(w); wagen.push(w); }
    if (o.zustand) { const lamp = new (T().Mesh)(new (T().SphereGeometry)(0.13, 10, 8), mat(FARBE[`z-${o.zustand}`], { leucht: FARBE[`z-${o.zustand}`], leuchtStaerke: 2 })); wagen[0].add(lamp); lamp.position.y = 0.3; }
    const len = kurve.getLength();
    const setz = (t) => wagen.forEach((w, i) => { const u = (((o.start ?? 0) + t * (o.tempo ?? 0.04)) - (i * 1.0) / len + 10) % 1; const p = kurve.getPointAt(u), q = kurve.getPointAt(Math.min(0.999, u + 0.002)); w.position.set(p.x, 0.32, p.z); w.lookAt(q.x, 0.32, q.z); });
    setz(0); if (!ruhig() && o.faehrt !== false) tick((dt, t) => setz(t));
    return g;
  }
  // étiquette DOM (CSS2D) : cls = "t" (titre) | "zahl" | "klein" | "gross" ; lod = 1 toujours, 2..5 visible à partir de ce cran de zoom
  function label(text, x, y, z, o = {}) {
    const div = document.createElement("div"); div.className = `zs-lab ${o.cls || "t"}${o.lohn ? " lohn" : ""}`; div.innerHTML = text; if (o.k) div.dataset.k = o.k; if (o.k) { div.tabIndex = 0; div.setAttribute("role", "button"); }
    const L = new (T().CSS2DObject)(div); L.position.set(x, y, z); L.userData.lod = o.lod ?? 1; L.userData.labelK = o.k || null; return L;
  }
  const kugel = (x, y, z, r, c, o = {}) => { const m = new (T().Mesh)(new (T().SphereGeometry)(r, 16, 12), mat(farbe(c), { leucht: o.leucht === false ? null : farbe(c), leuchtStaerke: o.leuchtStaerke ?? 1.3, deckkraft: o.deckkraft })); m.position.set(x, y, z); return m; };
  const mast = (x, z, h, c = "#C9D2DE") => { const m = new (T().Mesh)(new (T().CylinderGeometry)(0.06, 0.06, h, 6), mat(c)); m.position.set(x, h / 2, z); return m; };
  const baum = (x, z) => { const g = new (T().Group)(); const s = new (T().Mesh)(new (T().ConeGeometry)(0.35, 1.1, 7), mat("#2E6A4D")); s.position.y = 0.7; g.add(s); g.position.set(x, 0, z); return g; };
  const kran = (x, z, h = 4) => { const g = new (T().Group)(); const m = mat("#F2B632", { metall: 0.3 }); const t = new (T().Mesh)(new (T().BoxGeometry)(0.14, h, 0.14), m); t.position.y = h / 2; g.add(t); const a = new (T().Mesh)(new (T().BoxGeometry)(3, 0.12, 0.12), m); a.position.set(-0.9, h, 0); g.add(a); g.position.set(x, 0, z); return g; };
  // éclair bleu (Störung) de a vers b (Vector3) : zigzag clignotant
  function blitz(a, b) {
    const pts = []; for (let i = 0; i <= 8; i += 1) { const p = a.clone().lerp(b, i / 8); if (i > 0 && i < 8) { p.x += (Math.random() - 0.5) * 0.8; p.z += (Math.random() - 0.5) * 0.8; } pts.push(p); }
    const l = new (T().Line)(new (T().BufferGeometry)().setFromPoints(pts), linienMat(FARBE["z-blau"], { deckkraft: 1 }));
    if (!ruhig()) tick((dt, t) => { l.material.opacity = (Math.sin(t * 9 + a.x) > 0.2 ? 1 : 0.15) * l.material.userData.basis; });
    return l;
  }
  // carte qui vole (décision vers un profil) : un petit rectangle qui suit un arc de a vers b
  function karte(a, b, o = {}) {
    const g = new (T().Group)(); const arc = bogen(a, b, { farbe: "zw-gold", gestrichelt: true, deckkraft: 0.5, hoehe: o.hoehe ?? 4 }); g.add(arc);
    const k = new (T().Mesh)(new (T().BoxGeometry)(0.7, 0.04, 0.48), mat("#FFF4D6", { leucht: "#FFE6A8", leuchtStaerke: 0.7 })); g.add(k);
    const setz = (t) => { const u = ((t * 0.18 + (o.start ?? 0)) % 1); k.position.copy(arc.userData.kurve.getPointAt(u)); k.rotation.y = t * 2; };
    setz(0.3); if (!ruhig()) tick((dt, t) => setz(t)); return g;
  }
  // main dorée (action faite par le Zwilling) : 4 doigts + paume, ou pointillée si non programmée
  function hand(x, y, z, o = {}) {
    const g = new (T().Group)(); const c = o.gestrichelt ? FARBE["z-nm"] : FARBE["zw-gold"];
    const m = o.gestrichelt ? null : mat(c, { leucht: c, leuchtStaerke: 0.8, metall: 0.6, rau: 0.3 });
    const teil = (w, h, d, px, py) => { if (o.gestrichelt) { const l = new (T().LineSegments)(new (T().EdgesGeometry)(new (T().BoxGeometry)(w, h, d)), linienMat(c, { gestrichelt: true })); l.computeLineDistances(); l.position.set(px, py, 0); g.add(l); } else { const b = new (T().Mesh)(new (T().BoxGeometry)(w, h, d), m); b.position.set(px, py, 0); g.add(b); } };
    teil(0.6, 0.5, 0.18, 0, 0.25); [-0.22, -0.07, 0.08, 0.23].forEach((px, i) => teil(0.11, 0.42 - Math.abs(i - 1.5) * 0.05, 0.14, px, 0.7)); teil(0.12, 0.3, 0.14, -0.38, 0.35);
    g.position.set(x, y, z); return g;
  }

  // ---------- montage ----------
  function aufbauen(el, ctx) {
    host = el; const W = el.clientWidth, H = el.clientHeight;
    farben();
    scene = new (T().Scene)(); scene.background = new (T().Color)("#0C1118"); scene.fog = new (T().Fog)("#0C1118", 90, 190);
    camera = new (T().PerspectiveCamera)(38, W / H, 0.5, 600);
    renderer = new (T().WebGLRenderer)({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(W, H);
    renderer.shadowMap.enabled = true; el.appendChild(renderer.domElement); renderer.domElement.classList.add("zs-gl");
    labels = new (T().CSS2DRenderer)(); labels.setSize(W, H); labels.domElement.className = "zs-labels"; el.appendChild(labels.domElement);
    controls = new (T().OrbitControls)(camera, labels.domElement); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.46; controls.minDistance = 6; controls.maxDistance = 170; controls.target.set(50, 0, 30);
    camera.position.set(50, 78, 112);
    scene.add(new (T().HemisphereLight)("#BFD4FF", "#1A140C", 0.55));
    const sonne = new (T().DirectionalLight)("#FFE9C4", 0.85); sonne.position.set(30, 80, 40); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80 }); sonne.target.position.set(50, 0, 30); scene.add(sonne, sonne.target);
    root = new (T().Group)(); scene.add(root);
    root.add(boden(-8, -8, 116, 82, "#121820"));
    raycaster = new (T().Raycaster)(); maus = new (T().Vector2)();
    if (!PLATZ.size) for (const s of SCHICHTEN) if (s.plaetze) s.plaetze(ctx);
    for (const s of SCHICHTEN) { const g = new (T().Group)(); g.name = s.name; try { s.bauen({ ...ctx, gruppe: g }); } catch (e) { console.error("Schicht", s.name, e); } root.add(g); }
    verschmelzen();
    labels.domElement.addEventListener("click", klick);
    labels.domElement.addEventListener("pointermove", hover);
    labels.domElement.addEventListener("pointerdown", hover);
    labels.domElement.addEventListener("pointerleave", () => { if (onHover) onHover(null); });
    window.addEventListener("resize", groesse);
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; uhr += dt;
      if (zielKamera) { camera.position.lerp(zielKamera.pos, 0.08); controls.target.lerp(zielKamera.ziel, 0.08); if (camera.position.distanceTo(zielKamera.pos) < 0.05) zielKamera = null; }
      fpsMessen(dt);
      if (!gedrosselt) for (const f of TICKS) f(dt, uhr);
      controls.update(); lod(); renderer.render(scene, camera); labels.render(scene, camera);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  // budget de dessin : les maillages IMMOBILES qui partagent le même matériau, le même id cliquable et la même couche sont fusionnés
  // en un seul (même apparence, même clic, même survol). Ce qui bouge (repéré en jouant les animations à blanc), ce qui est
  // transparent, les couches « abh » et les objets inscrits eux-mêmes dans OBJ restent séparés.
  const STAT = { vorher: 0, nachher: 0 };
  function verschmelzen() {
    root.updateMatrixWorld(true);
    const alle = []; root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) alle.push(o); });
    STAT.vorher = alle.length;
    const matSig = (m) => !m || Array.isArray(m) ? "x" : [m.type, m.color ? m.color.getHexString() : "", m.emissive ? m.emissive.getHexString() : "", (m.emissiveIntensity ?? 0).toFixed(3), (m.roughness ?? 0).toFixed(2), (m.metalness ?? 0).toFixed(2), m.opacity.toFixed(3), m.transparent, m.side, m.wireframe ? 1 : 0, m.flatShading ? 1 : 0].join(":");
    const sig = (o) => { const e = o.matrixWorld.elements; return e.map((v) => v.toFixed(4)).join(",") + "|" + o.visible + "|" + (o.material && o.material.uuid) + "|" + matSig(o.material); };
    const vor = new Map(alle.map((o) => [o, sig(o)]));
    for (let i = 0; i < 3; i += 1) for (const f of TICKS) { try { f(0.37 + i * 0.11, 2 + i * 1.3); } catch (e) { /* animation à blanc */ } }
    root.updateMatrixWorld(true);
    { let c = 0; root.traverse((o) => { if (o.isMesh) c += 1; }); STAT.nachTicks = c; }
    const OBJSET = new Set(); for (const l of OBJ.values()) for (const o of l) OBJSET.add(o);
    const bewegt = new Set(alle.filter((o) => sig(o) !== vor.get(o)));
    const geeignet = (o) => {
      if (bewegt.has(o) || OBJSET.has(o) || !o.visible || Array.isArray(o.material) || o.material.transparent || o.material.map || o.userData.immer) return false;
      const at = o.geometry.attributes; if (!at.position || !at.normal || Object.keys(at).some((k) => !["position", "normal", "uv"].includes(k))) return false;
      for (let p = o; p; p = p.parent) { if (p.userData.ebene || bewegt.has(p) || !p.visible) return false; if (p === root) break; }
      return true;
    };
    const topf = new Map();
    for (const o of alle) { if (!geeignet(o)) continue; let lay = o; while (lay.parent && lay.parent !== root) lay = lay.parent;
      const key = [lay.uuid, matSig(o.material), o.userData.k || "", o.userData.lohn ? 1 : 0, o.castShadow ? 1 : 0, o.receiveShadow ? 1 : 0].join("|");
      if (!topf.has(key)) topf.set(key, { lay, liste: [] }); topf.get(key).liste.push(o); }
    for (const { lay, liste } of topf.values()) {
      if (liste.length < 2) continue;
      let n = 0; const teile = liste.map((o) => { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); g.applyMatrix4(o.matrixWorld); n += g.attributes.position.count; return g; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let off = 0;
      for (const g of teile) { pos.set(g.attributes.position.array, off * 3); nor.set(g.attributes.normal.array, off * 3); off += g.attributes.position.count; g.dispose(); }
      const geo = new (T().BufferGeometry)(); geo.setAttribute("position", new (T().BufferAttribute)(pos, 3)); geo.setAttribute("normal", new (T().BufferAttribute)(nor, 3)); geo.computeBoundingSphere();
      const m = new (T().Mesh)(geo, liste[0].material); m.castShadow = liste[0].castShadow; m.receiveShadow = liste[0].receiveShadow;
      Object.assign(m.userData, { k: liste[0].userData.k, lohn: liste[0].userData.lohn, verschmolzen: liste.length });
      lay.updateMatrixWorld(true); m.applyMatrix4(lay.matrixWorld.clone().invert());
      for (const o of liste) { o.updateMatrixWorld(true); o.userData.weltMatrix = o.matrixWorld.clone(); if (o.parent) o.parent.remove(o); }
      lay.add(m);
    }
    let n2 = 0, zeich = 0; root.traverse((o) => { if (o.isMesh) n2 += 1; if (o.isMesh || o.isLine || o.isPoints || o.isSprite) zeich += 1; }); STAT.nachher = n2; STAT.zeichnungen = zeich;
    STAT.bewegt = bewegt.size; STAT.obj = alle.filter((o) => OBJSET.has(o)).length; STAT.geeignet = alle.filter(geeignet).length; STAT.toepfe = [...topf.values()].filter((t) => t.liste.length > 1).length;
    STAT.grund = {}; for (const o of alle) { const r = bewegt.has(o) ? "bewegt" : OBJSET.has(o) ? "obj" : !o.visible ? "unsichtbar" : Array.isArray(o.material) ? "matarr" : o.material.transparent ? "transparent" : o.material.map ? "map" : Object.keys(o.geometry.attributes).some((k) => !["position", "normal", "uv"].includes(k)) ? "attr" : geeignet(o) ? "ok" : "eltern"; STAT.grund[r] = (STAT.grund[r] || 0) + 1; }
  }
  // fluidité : moyenne glissante ; sous 30 images/s pendant 2 s, les animations s'arrêtent (la scène reste)
  let gedrosselt = false, fpsSumme = 0, fpsN = 0, fpsZeit = 0, onFps = null;
  function fpsMessen(dt) {
    fpsSumme += dt; fpsN += 1; fpsZeit += dt;
    if (fpsZeit >= 2) { const fps = fpsN / fpsSumme; fpsSumme = 0; fpsN = 0; fpsZeit = 0; if (!gedrosselt && fps < 30 && uhr > 4) { gedrosselt = true; if (onFps) onFps(fps); } }
  }
  function groesse() { if (!host) return; const W = host.clientWidth, H = host.clientHeight; camera.aspect = W / H; camera.updateProjectionMatrix(); renderer.setSize(W, H); labels.setSize(W, H); }
  // TOUT reste affiché (consigne de la propriétaire) : la hiérarchie se lit par la TAILLE. userData.lod = rang de l'étiquette
  // (1 = nom de quartier, 2 = élément, 3 = chiffre, 4-5 = détail) ; la taille suit la distance de la caméra.
  const RANG = { 1: 1.55, 2: 1.12, 3: 0.95, 4: 0.85, 5: 0.78 };
  function lod() {
    const d = camera.position.distanceTo(controls.target); lodStufe = d > 95 ? 1 : d > 60 ? 2 : d > 34 ? 3 : d > 18 ? 4 : 5;
    const nah = Math.max(0.42, Math.min(1.7, 70 / d));
    scene.traverse((o) => { if (o.isCSS2DObject) { const r = RANG[o.userData.lod || 2] || 1; o.element.style.setProperty("--s", (r * (r >= 1.5 ? Math.max(0.8, nah) : nah)).toFixed(3)); } });
  }
  function treffer(ev) {
    const r = renderer.domElement.getBoundingClientRect(); maus.x = ((ev.clientX - r.left) / r.width) * 2 - 1; maus.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(maus, camera); raycaster.params.Line = { threshold: 0.3 };
    const hits = raycaster.intersectObjects(root.children, true).filter((h) => h.object.userData.k && h.object.visible);
    return hits.length ? hits[0].object.userData : null;
  }
  function klick(ev) { const lab = ev.target.closest && ev.target.closest(".zs-lab[data-k]"); const ud = lab ? { k: lab.dataset.k } : treffer(ev); if (onPick) onPick(ud && !ud.lohn ? ud.k : null, ud && ud.lohn); }
  let onHover = null;
  function hover(ev) {
    const lab = ev.target.closest && ev.target.closest(".zs-lab[data-k]"); const ud = lab ? { k: lab.dataset.k, lohn: lab.classList.contains("lohn") } : treffer(ev);
    labels.domElement.style.cursor = ud ? (ud.lohn ? "not-allowed" : "pointer") : "grab";
    if (onHover) onHover(ud ? ud.k : null, ev.clientX, ev.clientY, !!(ud && ud.lohn));
  }

  // focus : ce qui correspond reste plein, le reste devient transparent
  // Chaque objet hors focus reçoit une copie transparente de son matériau ; on rend l'original en sortant.
  function fokusAus() {
    if (!root) return;
    root.traverse((o) => { if (o.material && o.userData.origMat) { o.material = o.userData.origMat; delete o.userData.origMat; } if (o.isCSS2DObject) o.element.classList.remove("aus"); });
  }
  function fokus(ids) {
    fokusAus(); if (!ids || !root) return;
    const an = new Set(ids);
    root.traverse((o) => {
      if (o.isCSS2DObject) { const k = o.userData.labelK; o.element.classList.toggle("aus", !k || !an.has(k)); return; }
      if (!o.material || Array.isArray(o.material) || o === root.children[0]) return;
      if (o.userData.k && an.has(o.userData.k)) return;
      if (o.userData.immer) return;
      o.userData.origMat = o.material; const c = o.material.clone(); c.transparent = true; c.opacity = Math.min(o.material.opacity, 0.09); o.material = c;
    });
  }
  // caméra : cran 1..5 vers un point (Vector3) ou la ville entière
  const ABSTAND = { 1: 128, 2: 78, 3: 46, 4: 26, 5: 14 };
  function zoom(stufe, punkt) {
    const ziel = punkt ? punkt.clone() : new (T().Vector3)(50, 0, 30); ziel.y = 0;
    const dir = camera.position.clone().sub(controls.target).normalize(); if (dir.y < 0.35) { dir.y = 0.6; dir.normalize(); }
    zielKamera = { pos: ziel.clone().add(dir.multiplyScalar(ABSTAND[stufe] || 78)), ziel };
  }
  // effets de scénario (grammaire) posés temporairement
  let effektGruppe = null;
  function effekte(liste) {
    if (effektGruppe) { root.remove(effektGruppe); effektGruppe = null; }
    if (!liste || !liste.length) return; effektGruppe = new (T().Group)(); root.add(effektGruppe);
    const P = (id, h = 1) => { const p = wo(id); return p ? p.clone().setY((p.y || 0) + h) : null; };
    liste.forEach((e) => {
      const a = P(e.von, 2), b = P(e.nach, 1.5);
      if (e.art === "blitz" && b) effektGruppe.add(blitz(a || b.clone().add(new (T().Vector3)(4, 14, -4)), b));
      else if (e.art === "karte" && a && b) effektGruppe.add(karte(a, b));
      else if (e.art === "signal" && a) { const top = P("zw.tuerme", 12) || new (T().Vector3)(50, 12, 8); effektGruppe.add(lichter(new (T().LineCurve3)(a, top), { farbe: "z-blau", anzahl: 5, tempo: 0.4, hebung: 0 })); }
      else if (e.art === "hand" && b) effektGruppe.add(hand(b.x, b.y + 0.5, b.z, { gestrichelt: !!e.gestrichelt }));
      else if (e.art === "stunden" && a && b) effektGruppe.add(lichter(new (T().LineCurve3)(a, b), { anzahl: 6, tempo: 0.3 }));
    });
  }

  // bascule Netz / Abhängigkeiten : les objets portent userData.ebene = "netz" | "abh" (rien = toujours visible)
  function ansicht(modus) { if (!root) return; root.traverse((o) => { const e = o.userData && o.userData.ebene; if (e === "abh") o.visible = modus === "abh"; }); }
  const ebene = (obj, e) => { obj.userData.ebene = e; obj.traverse((c) => { c.userData.ebene = e; }); return obj; };
  const kamera = () => ({ camera, controls });

  // positions seulement (pour le plan 2D de secours, sans WebGL)
  function plaetzeSammeln(ctx) { if (PLATZ.size) return; for (const s of SCHICHTEN) if (s.plaetze) { try { s.plaetze(ctx); } catch (e) { console.error(s.name, e); } } }
  const plaetzeFertig = { an: false };
  return { STAT, plaetzeSammeln, polylinie, ansicht, ebene, kamera, esc, ruhig, farbe, FARBE, schicht, platz, wo, szenario, tick, SCHICHTEN, SZENARIEN, OBJ, PLATZ,
    mat, linienMat, kennung, haus, boden, gleis, ring, bogen, lichter, zug, label, kugel, mast, baum, kran, blitz, karte, hand,
    aufbauen, fokus, fokusAus, zoom, effekte, pick: (fn) => { onPick = fn; }, hover: (fn) => { onHover = fn; }, fps: (fn) => { onFps = fn; }, gedrosselt: () => gedrosselt, webgl: () => { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); } catch { return false; } }, stufe: () => lodStufe, V: (x, y, z) => new (T().Vector3)(x, y, z) };
})();
