// ============================================================
//  Planspiel 1215 · STADT 3D — le socle commun (three.js r128, OrbitControls, CSS2DRenderer).
//  Trois quartiers (couches) s'y branchent : kern-quartier (Zwilling, organes, Katalog, Regler…), kette (Kette der
//  Stunde, Bedingungen, Baustellen, Handlungsketten, profils), netz (Josan-Netz, Bereiche/modules, phases, Schalter).
//  Contrat : docs/planspiel-1215/stadt/AGENTEN.md. Aucune donnée métier calculée ici : les couches lisent l'adaptateur.
//  Repère : x = est (0..100), z = sud/vers le spectateur (0..64), y = hauteur. 1 unité ≈ 1 case de la ville.
//  Agent E (avenant V9) : thème jour/soir (seul le décor change), Ebenen (filtre par id), clic en deux temps (innen),
//  menu clic droit / appui long, chemin « Warum? » (effet « rueck »), ville fantôme « Und wenn? » (geist), Blick (caméra).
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
  // vue « Essenz » : une petite ville à part (peu de bâtiments, très soignés) ; ses positions remplacent celles de la grande ville tant qu'elle est allumée
  const ESS = new Map(); let essenzAn = false, essenzGruppe = null;
  const essenzPlatz = (id, x, y, z) => { ESS.set(id, new (T().Vector3)(x, y, z)); };
  const wo = (id) => (essenzAn && ESS.get(id)) || PLATZ.get(id) || null;
  const szenario = (s) => SZENARIEN.push(s);
  const tick = (fn) => TICKS.push(fn);

  // ---------- scène ----------
  let scene, camera, renderer, labels, controls, root, raycaster, maus, host, uhr = 0, zielKamera = null, onPick = null, onMenu = null, lodStufe = 1, CTX = null, innenGruppe = null, geistGruppe = null, licht = null, tagModus = false;
  const DEKOR = [];              // matériaux du décor (sol, ballast) : { m, nacht: Color } — seul le décor change entre jour et soir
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
  const dekor = (m) => { DEKOR.push({ m, nacht: m.color.clone() }); if (tagModus) dekorFaerben(m, true); return m; };
  const boden = (x, z, w, d, c = "#18202A", o = {}) => { const m = new (T().Mesh)(new (T().BoxGeometry)(w, 0.12, d), dekor(mat(c, { rau: 0.95, deckkraft: o.deckkraft }))); m.position.set(x + w / 2, -0.06, z + d / 2); m.receiveShadow = true; return m; };
  // position sur une courbe : toujours dans [0, 1] (une valeur négative ou NaN fait planter getPointAt de three.js)
  const rund01 = (u) => { const v = ((u % 1) + 1) % 1; return Number.isFinite(v) ? Math.min(0.9999, v) : 0; };
  // courbe polyligne robuste (getPoint / getPointAt toujours définis) : liste de Vector3
  function polylinie(punkte) {
    const C = new (T().Curve)(); const L = [0]; for (let i = 1; i < punkte.length; i += 1) L.push(L[i - 1] + punkte[i].distanceTo(punkte[i - 1]));
    const ges = L[L.length - 1] || 1;
    C.getPoint = (t, ziel = new (T().Vector3)()) => { const d = Math.max(0, Math.min(1, t)) * ges; let i = 1; while (i < L.length - 1 && L[i] < d) i += 1; const a = punkte[i - 1], b = punkte[i] || a, seg = (L[i] - L[i - 1]) || 1; return ziel.copy(a).lerp(b, (d - L[i - 1]) / seg); };
    C.getPointAt = C.getPoint; C.getLength = () => ges; return C;
  }
  let SCHOTTER = null; // un seul matériau de ballast (décor), partagé
  // voie : ballast + 2 rails lumineux le long d'une polyligne [[x,z],…] ; o.farbe, o.leucht, o.gestrichelt, o.grau
  function gleis(pts, o = {}) {
    const g = new (T().Group)(); const V = (p) => new (T().Vector3)(p[0], 0.05, p[1]);
    const kurve = polylinie(pts.map(V));
    const c = o.grau ? FARBE["z-nm"] : farbe(o.farbe || "#9AA4B2");
    for (let i = 1; i < pts.length; i += 1) {
      const a = V(pts[i - 1]), b = V(pts[i]), len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5), ang = Math.atan2(b.x - a.x, b.z - a.z);
      const schotter = new (T().Mesh)(new (T().BoxGeometry)(o.breit ?? 0.9, 0.08, len + 0.3), SCHOTTER || (SCHOTTER = dekor(mat("#2E3742", { rau: 1 })))); schotter.position.copy(mid); schotter.rotation.y = ang; g.add(schotter);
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
    const setz = (t) => kugeln.forEach((k, i) => { const u = rund01((i / n) + t * (o.tempo ?? 0.05)); k.position.copy(kurve.getPointAt(u)); k.position.y += o.hebung ?? 0.25; });
    setz(0); if (!ruhig()) tick((dt, t) => setz(t));
    return g;
  }
  // train = un dossier : 2 à 3 wagons qui roulent sur la courbe ; o.farbe, o.tempo, o.start, o.zustand (ok/zb/eng)
  function zug(kurve, o = {}) {
    const g = new (T().Group)(); const c = farbe(o.farbe || "#C9D2DE");
    const wagen = []; for (let i = 0; i < (o.wagen ?? 3); i += 1) { const w = new (T().Mesh)(new (T().BoxGeometry)(0.42, 0.36, 0.9), mat(c, { leucht: c.clone().multiplyScalar(0.25), metall: 0.3, rau: 0.4 })); w.castShadow = true; g.add(w); wagen.push(w); }
    if (o.zustand) { const lamp = new (T().Mesh)(new (T().SphereGeometry)(0.13, 10, 8), mat(FARBE[`z-${o.zustand}`], { leucht: FARBE[`z-${o.zustand}`], leuchtStaerke: 2 })); wagen[0].add(lamp); lamp.position.y = 0.3; }
    const len = kurve.getLength();
    const setz = (t) => wagen.forEach((w, i) => { const u = rund01(((o.start ?? 0) + t * (o.tempo ?? 0.04)) - (i * 1.0) / len); const p = kurve.getPointAt(u), q = kurve.getPointAt(Math.min(0.999, u + 0.002)); w.position.set(p.x, 0.32, p.z); w.lookAt(q.x, 0.32, q.z); });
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
    const setz = (t) => { const u = rund01(t * 0.18 + (o.start ?? 0)); k.position.copy(arc.userData.kurve.getPointAt(u)); k.rotation.y = t * 2; };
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
    host = el; CTX = ctx; const W = el.clientWidth, H = el.clientHeight;
    farben();
    scene = new (T().Scene)(); scene.background = new (T().Color)("#0C1118"); scene.fog = new (T().Fog)("#0C1118", 90, 190);
    camera = new (T().PerspectiveCamera)(38, W / H, 0.5, 600);
    renderer = new (T().WebGLRenderer)({ antialias: true, alpha: true, preserveDrawingBuffer: true }); renderer.setClearColor(0x000000, 0);  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(W, H);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T().PCFSoftShadowMap; el.appendChild(renderer.domElement); renderer.domElement.classList.add("zs-gl");
    labels = new (T().CSS2DRenderer)(); labels.setSize(W, H); labels.domElement.className = "zs-labels"; el.appendChild(labels.domElement);
    controls = new (T().OrbitControls)(camera, labels.domElement); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.46; controls.minDistance = 6; controls.maxDistance = 170; controls.target.set(50, 0, 30);
    camera.position.set(50, 78, 112);
    const himmel = new (T().HemisphereLight)("#BFD4FF", "#1A140C", 0.55); scene.add(himmel);
    const sonne = new (T().DirectionalLight)("#FFE9C4", 0.85); licht = { himmel, sonne }; sonne.position.set(30, 80, 40); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80 }); sonne.target.position.set(50, 0, 30); scene.add(sonne, sonne.target);
    root = new (T().Group)(); scene.add(root);
    root.add(boden(-8, -8, 116, 82, "#171C24"));
    innenGruppe = new (T().Group)(); innenGruppe.name = "innen"; scene.add(innenGruppe);
    geistGruppe = new (T().Group)(); geistGruppe.name = "geist"; scene.add(geistGruppe);
    thema(tagModus);
    raycaster = new (T().Raycaster)(); maus = new (T().Vector2)();
    if (!PLATZ.size) for (const s of SCHICHTEN) if (s.plaetze) s.plaetze(ctx);
    for (const s of SCHICHTEN) { const g = new (T().Group)(); g.name = s.name; try { s.bauen({ ...ctx, gruppe: g }); } catch (e) { console.error("Schicht", s.name, e); } root.add(g); }
    // fils (tubes) : marqués avant la fusion, pour pouvoir les effacer de loin comme les lignes
    root.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.type === "TubeGeometry" && o.material && !Array.isArray(o.material)) o.material.userData.faden = true; });
    for (const g of [...root.children]) if (g.userData && g.userData.essenz) { root.remove(g); scene.add(g); essenzGruppe = g; g.visible = essenzAn; }
    verschmelzen();
    for (const m of MATS) if (m.userData.faden) { m.transparent = true; m.needsUpdate = true; }
    // toutes les lignes de la ville (même celles dont la couche a créé le matériau elle-même) : effacées de loin
    LINIEN.clear(); root.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; if (o.isLine || o.isLineSegments) ms.forEach((m) => LINIEN.add(m)); });
    for (const m of MATS) if (m.userData.faden) LINIEN.add(m);
    for (const m of LINIEN) { if (m.userData.basis == null) m.userData.basis = m.opacity; if (!m.transparent) { m.transparent = true; m.needsUpdate = true; } }
    labels.domElement.addEventListener("click", klick);
    labels.domElement.addEventListener("pointermove", (ev) => { hover(ev); druckBewegt(ev); });
    labels.domElement.addEventListener("pointerdown", (ev) => { hover(ev); druckStart(ev); });
    ["pointerup", "pointercancel"].forEach((t) => labels.domElement.addEventListener(t, druckEnde));
    labels.domElement.addEventListener("contextmenu", (ev) => { ev.preventDefault(); const ud = ziel(ev); if (onMenu) onMenu(ud && !ud.lohn ? ud.k : null, ev.clientX, ev.clientY); });
    labels.domElement.addEventListener("pointerleave", () => { if (onHover) onHover(null); });
    halo(W, H);
    window.addEventListener("resize", groesse);
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; uhr += dt;
      if (zielKamera) { camera.position.lerp(zielKamera.pos, 0.08); controls.target.lerp(zielKamera.ziel, 0.08); if (camera.position.distanceTo(zielKamera.pos) < 0.05) zielKamera = null; }
      fpsMessen(dt);
      if (!gedrosselt) for (let i = TICKS.length - 1; i >= 0; i -= 1) { try { TICKS[i](dt, uhr); } catch (e) { console.warn("Animation angehalten:", e && e.message, String((e && e.stack) || "").split("\n").slice(1, 4).join(" | ")); TICKS.splice(i, 1); } }
      controls.update(); lod(); linienDaempfen();
      if (composer && !gedrosselt) composer.render(); else renderer.render(scene, camera);
      labels.render(scene, camera);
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
  // halo (bloom) des lumières : r128 examples/js/postprocessing, s'il est chargé
  let composer = null, bloom = null;
  function halo(W, H) {
    const t = T(); if (!t.EffectComposer || !t.RenderPass || !t.UnrealBloomPass) return;
    try { composer = new t.EffectComposer(renderer); composer.addPass(new t.RenderPass(scene, camera)); bloom = new t.UnrealBloomPass(new t.Vector2(W, H), 0.42, 0.5, 0.86); composer.addPass(bloom); } catch (e) { composer = null; }
  }
  // de loin, les fils et lignes s'effacent (ils s'allument au clic) : l'image reste lisible
  let linienStufe = -1; const LINIEN = new Set();
  function linienDaempfen() {
    const st = fokusAn ? 9 : lodStufe; if (st === linienStufe) return; linienStufe = st;
    const f = st >= 9 ? 1 : st <= 1 ? 0.1 : st === 2 ? 0.25 : st === 3 ? 0.6 : 1;
    for (const m of LINIEN) m.opacity = (m.userData.basis ?? 1) * f;
  }
  function groesse() { if (!host) return; const W = host.clientWidth, H = host.clientHeight; camera.aspect = W / H; camera.updateProjectionMatrix(); renderer.setSize(W, H); labels.setSize(W, H); if (composer) composer.setSize(W, H); }
  // TOUT reste affiché (consigne de la propriétaire) : la hiérarchie se lit par la TAILLE. userData.lod = rang de l'étiquette
  // (1 = nom de quartier, 2 = élément, 3 = chiffre, 4-5 = détail) ; la taille suit la distance de la caméra.
  // de loin : seulement les noms de quartier et l'essentiel (les 7 gares, la perte, la tour) ; le reste apparaît en s'approchant
  const SCHLUESSEL = /^(g[1-7]|luecke|zw\.tuerme)$/;
  const RANG = { 1: 1.55, 2: 1.12, 3: 0.95, 4: 0.85, 5: 0.78 };
  function lod() {
    const d = camera.position.distanceTo(controls.target); lodStufe = d > 95 ? 1 : d > 60 ? 2 : d > 34 ? 3 : d > 18 ? 4 : 5;
    const nah = Math.max(0.42, Math.min(1.7, 70 / d));
    scene.traverse((o) => { if (o.isCSS2DObject) { const r = RANG[o.userData.lod || 2] || 1; o.element.style.setProperty("--s", (essenzAn ? Math.max(0.8, Math.min(1, 84 / d)) : r * (r >= 1.5 ? Math.max(0.8, nah) : nah)).toFixed(3));
      const rang = SCHLUESSEL.test(o.userData.labelK || "") ? 1 : (o.userData.lod || 1), maxRang = lodStufe <= 1 ? 1 : lodStufe === 2 ? 2 : lodStufe === 3 ? 3 : 5;
      const weg = !sichtbar(o) || (!!o.userData.labelK && ebeneAus(o.userData.labelK)) || (rang > maxRang && !(fokusSet && o.userData.labelK && fokusSet.has(o.userData.labelK))); if (weg !== !!o.userData.weg) { o.userData.weg = weg; o.element.classList.toggle("eb-aus", weg); } } });
  }
  function treffer(ev) {
    const r = renderer.domElement.getBoundingClientRect(); maus.x = ((ev.clientX - r.left) / r.width) * 2 - 1; maus.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(maus, camera); raycaster.params.Line = { threshold: 0.3 };
    const hits = raycaster.intersectObjects(essenzAn && essenzGruppe ? [essenzGruppe] : [...root.children, innenGruppe], true).filter((h) => h.object.userData.k && sichtbar(h.object));
    return hits.length ? hits[0].object.userData : null;
  }
  // visible = l'objet ET tous ses parents (le Raycaster r128 ne regarde pas la visibilité)
  const sichtbar = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const ziel = (ev) => { const lab = ev.target.closest && ev.target.closest(".zs-lab[data-k]"); return lab ? { k: lab.dataset.k, lohn: lab.classList.contains("lohn") } : treffer(ev); };
  // geste : un glissé (rotation) n'est pas un clic ; un appui long au doigt (≈ 500 ms, sans bouger, un seul doigt) ouvre le menu
  let druck = null, finger = 0, klickWeg = false;
  function druckStart(ev) {
    if (ev.pointerType === "touch") finger += 1;
    clearTimeout(druck && druck.t); druck = { x: ev.clientX, y: ev.clientY, weit: false, t: null };
    if (ev.pointerType === "touch" && finger === 1) druck.t = setTimeout(() => { if (!druck || druck.weit || finger !== 1) return; const ud = ziel(ev); klickWeg = true; if (onMenu) onMenu(ud && !ud.lohn ? ud.k : null, druck.x, druck.y); }, 500);
    else if (druck) clearTimeout(druck.t);
  }
  function druckBewegt(ev) { if (druck && Math.hypot(ev.clientX - druck.x, ev.clientY - druck.y) > 8) { druck.weit = true; clearTimeout(druck.t); } }
  function druckEnde(ev) { if (ev.pointerType === "touch") finger = Math.max(0, finger - 1); if (druck) clearTimeout(druck.t); }
  function klick(ev) {
    if (klickWeg) { klickWeg = false; return; }
    if (druck && druck.weit) return;
    const ud = ziel(ev); if (onPick) onPick(ud && !ud.lohn ? ud.k : null, !!(ud && ud.lohn), ev);
  }
  let onHover = null;
  function hover(ev) {
    if (ev.buttons && ev.pointerType !== "touch") return;
    const ud = ziel(ev);
    labels.domElement.style.cursor = ud ? (ud.lohn ? "not-allowed" : "pointer") : "grab";
    if (onHover) onHover(ud ? ud.k : null, ev.clientX, ev.clientY, !!(ud && ud.lohn));
  }

  // focus : ce qui correspond reste plein, le reste devient transparent
  // Chaque objet hors focus reçoit une copie transparente de son matériau ; on rend l'original en sortant.
  function fokusAus() {
    fokusAn = false; fokusSet = null; if (!root) return;
    [root, essenzGruppe].filter(Boolean).forEach((w) => w.traverse((o) => { if (o.material && o.userData.origMat) { o.material = o.userData.origMat; delete o.userData.origMat; } if (o.isCSS2DObject) o.element.classList.remove("aus"); }));
  }
  let fokusAn = false, fokusSet = null, fokusHalt = null;
  // pendant une interaction jouée, le focus est tenu : un survol ne l'efface pas
  function fokusFest(ids) { fokusHalt = ids && ids.length ? ids : null; fokus(fokusHalt); }
  function fokus(ids) {
    if (fokusHalt) ids = fokusHalt;
    fokusAus(); if (!ids || !root) return;
    const an = new Set(ids); fokusAn = true; fokusSet = an;
    const wurzel = essenzAn && essenzGruppe ? essenzGruppe : root;
    wurzel.traverse((o) => {
      if (o.isCSS2DObject) { if (o.userData.immer) return; const k = o.userData.labelK; o.element.classList.toggle("aus", !k || !an.has(k)); return; }
      if (!o.material || Array.isArray(o.material) || o === root.children[0] || o.userData.dekor) return;
      if (o.userData.k && an.has(o.userData.k)) return;
      if (o.userData.immer) return;
      o.userData.origMat = o.material; const c = o.material.clone(); c.transparent = true; c.opacity = Math.min(o.material.opacity, 0.09); o.material = c;
    });
  }
  // caméra : les 4 vitesses (ch. 12) = 4 crans : 1 Unternehmen · Monat (toute la ville), 2 Projekt · Woche (une ligne),
  // 3 Profil · Tag (un bâtiment), 4 Schicht · Stunde (un convoi). `abstand` force une distance (premier clic : ≈ 20).
  const ABSTAND = { 1: 128, 2: 66, 3: 34, 4: 15 };
  // cadre la caméra DEVANT la vie intérieure (boîte de innenGruppe) : vue de face (+z), un peu en hauteur
  function innenRahmen(minAbstand = 0, versatz = 0) {
    const box = innenGruppe && innenGruppe.userData.box; if (!box || !camera) return false;
    const c = box.getCenter(new (T().Vector3)()), g = box.getSize(new (T().Vector3)());
    const d = Math.max(minAbstand, Math.min(34, 1.3 * Math.max(g.x, g.y * 1.3, g.z * 0.8) / (2 * Math.tan((camera.fov * Math.PI) / 360))), 12);   // ≤ 34 : on reste près
    const ak = innenGruppe.userData.anker; if (ak) { c.x = ak.x; c.z = Math.max(ak.z, Math.min(c.z, ak.z + 3)); }   // centré sur l'élément, la boîte ne règle que la hauteur et la taille
    c.x -= versatz * d;   // versatz > 0 : l'élément apparaît à droite (la carte occupe la gauche)
    fliegen(c.clone().add(new (T().Vector3)(0, d * 0.35, d * 0.94)), c); return true;
  }
  function zoom(stufe, punkt, abstand) {
    if (!camera) return;
    const ziel = punkt ? punkt.clone() : new (T().Vector3)(50, 0, 30); ziel.y = 0;
    const dir = camera.position.clone().sub(controls.target).normalize(); if (dir.y < 0.35) { dir.y = 0.6; dir.normalize(); }
    zielKamera = { pos: ziel.clone().add(dir.multiplyScalar(abstand || ABSTAND[stufe] || 66)), ziel };
  }
  const vec = (v) => (!v ? null : v.isVector3 ? v.clone() : Array.isArray(v) ? new (T().Vector3)(v[0], v[1], v[2]) : new (T().Vector3)(v.x, v.y, v.z));
  // vol de caméra vers pos (où est l'œil) / ziel (ce qu'il regarde) ; Vector3, [x,y,z] ou {x,y,z}
  function fliegen(pos, zielP) { if (!camera || !pos || !zielP) return; zielKamera = { pos: vec(pos), ziel: vec(zielP) }; if (ruhig()) { camera.position.copy(zielKamera.pos); controls.target.copy(zielKamera.ziel); zielKamera = null; } }
  const kameraJetzt = () => (camera ? { pos: camera.position.clone(), ziel: controls.target.clone() } : null);
  // Blick (ch. 15) : une couche peut proposer { ids, kamera: { pos, ziel }, profil } via schicht.blick(name, ctx) ; sinon ces positions
  const BLICK = {
    leitstand: () => ({ kamera: { pos: [52, 42, 60], ziel: [52, 0, 21] }, profil: "Geschäftsführung" }),
    mein: () => { const p = wo("prof.einsatzleiter") || new (T().Vector3)(30, 0, 36); return { kamera: { pos: [p.x + 4, 15, p.z + 17], ziel: [p.x, 1, p.z] }, profil: "Einsatzleitung", fokusId: "prof.einsatzleiter" }; },
    regler: () => { const p = wo("zw.tuerme") || new (T().Vector3)(50, 0, 7); return { kamera: { pos: [p.x, 24, p.z + 30], ziel: [p.x, 4, p.z] }, profil: "Geschäftsführung" }; },
  };
  function blick(name) {
    for (const s of SCHICHTEN) if (s.blick) { try { const r = s.blick(name, CTX); if (r) return r; } catch (e) { console.error("blick", s.name, e); } }
    const std = BLICK[name] ? BLICK[name]() : {};
    const d = window.ZS && window.ZS.BLICKE && window.ZS.BLICKE[name];   // couche zeit (agent D) : { id, titel, satz, kamera(), licht(), oeffnen }
    if (d) { try { return { ...std, ids: d.licht ? d.licht() : null, kamera: d.kamera ? d.kamera() : std.kamera, sichtId: d.id, titel: d.titel, satz: d.satz, oeffnen: d.oeffnen }; } catch (e) { console.error("BLICKE", name, e); } }
    return BLICK[name] ? std : null;
  }
  // effets de scénario (grammaire) posés temporairement
  let effektGruppe = null;
  function effekte(liste) {
    if (effektGruppe) { if (effektGruppe.parent) effektGruppe.parent.remove(effektGruppe); effektGruppe = null; }
    if (!liste || !liste.length) return; effektGruppe = new (T().Group)(); (essenzAn && essenzGruppe ? essenzGruppe : root).add(effektGruppe);
    const P = (id, h = 1) => { const p = wo(id); return p ? p.clone().setY((p.y || 0) + h) : null; };
    liste.forEach((e) => {
      const a = P(e.von, 2), b = P(e.nach, 1.5);
      if (e.art === "blitz" && b) effektGruppe.add(blitz(a || b.clone().add(new (T().Vector3)(4, 14, -4)), b));
      else if (e.art === "karte" && a && b) effektGruppe.add(karte(a, b));
      else if (e.art === "signal" && a) { const top = P("zw.tuerme", 12) || new (T().Vector3)(50, 12, 8); effektGruppe.add(lichter(new (T().LineCurve3)(a, top), { farbe: "z-blau", anzahl: 5, tempo: 0.4, hebung: 0 })); }
      else if (e.art === "hand" && b) effektGruppe.add(hand(b.x, b.y + 0.5, b.z, { gestrichelt: !!e.gestrichelt }));
      else if (e.art === "stunden" && a && b) effektGruppe.add(lichter(new (T().LineCurve3)(a, b), { anzahl: 6, tempo: 0.3 }));
      else if (e.art === "rueck" && a && b) { effektGruppe.add(bogen(a, b, { farbe: "z-blau", hoehe: 2.5, deckkraft: 0.9 })); effektGruppe.add(lichter(new (T().QuadraticBezierCurve3)(a, a.clone().lerp(b, 0.5).setY(Math.max(a.y, b.y) + 2.5), b), { farbe: "z-blau", anzahl: 4, tempo: 0.5, hebung: 0 })); }
    });
  }

  // bascule Netz / Abhängigkeiten : les objets portent userData.ebene = "netz" | "abh" (rien = toujours visible)
  function ansicht(modus) { if (!root) return; root.traverse((o) => { const e = o.userData && o.userData.ebene; if (e === "abh") { if (o.userData.ebAus) o.userData.ebVis = modus === "abh"; else o.visible = modus === "abh"; } }); }
  const ebene = (obj, e) => { obj.userData.ebene = e; obj.traverse((c) => { c.userData.ebene = e; }); return obj; };
  const kamera = () => ({ camera, controls });

  // ---------- Ebenen (§C) : filtre(k) → false = l'objet porteur de k est masqué, ses étiquettes aussi ; sans k = toujours visible ----------
  let ebFilter = null; const ebCache = new Map();
  const ebeneAus = (k) => { if (!ebFilter || !k) return false; if (!ebCache.has(k)) ebCache.set(k, !ebFilter(k)); return ebCache.get(k); };
  function ebenen(fn) {
    ebFilter = fn || null; ebCache.clear(); if (!root) return;
    root.traverse((o) => {
      const k = o.userData.k; if (!k || o.isCSS2DObject || (o.parent && o.parent.userData.k === k)) return;
      const aus = ebeneAus(k);
      if (aus && !o.userData.ebAus) { o.userData.ebAus = true; o.userData.ebVis = o.visible; o.visible = false; }
      else if (!aus && o.userData.ebAus) { o.userData.ebAus = false; o.visible = o.userData.ebVis; }
    });
  }

  // ---------- thème (§A) : jour = fond crème, sol clair ; soir = la ville sombre. Les éléments gardent leurs couleurs. ----------
  const CREME = "#F4EFE6";
  function dekorFaerben(m, tag) { const d = DEKOR.find((x) => x.m === m); if (!d) return; m.color.copy(tag ? d.nacht.clone().lerp(new (T().Color)(CREME), 0.8) : d.nacht); }
  let hintergrund = null, abendHimmel = null, umgebung = null;
  function essenz(an) {
    essenzAn = !!an; if (!scene) return essenzAn;
    if (root) root.visible = !essenzAn; if (essenzGruppe) essenzGruppe.visible = essenzAn;
    fokusHalt = null; fokusAus(); effekte(null); linienStufe = -1;
    if (essenzAn) {
      // lumière de jour, naturelle : ciel bleu pâle, brume à l'horizon, soleil haut (site ferroviaire réaliste, pas de néon)
      if (!abendHimmel) { const c = document.createElement("canvas"); c.width = 16; c.height = 512; const g = c.getContext("2d"); const v = g.createLinearGradient(0, 0, 0, 512);
        v.addColorStop(0, "#4F83BD"); v.addColorStop(0.42, "#8FB5D8"); v.addColorStop(0.6, "#D3E2EC"); v.addColorStop(0.66, "#C2CBC0"); v.addColorStop(1, "#7E8A6C"); g.fillStyle = v; g.fillRect(0, 0, 16, 512); abendHimmel = new (T().CanvasTexture)(c); }
      if (!umgebung) { try { const pm = new (T().PMREMGenerator)(renderer); const eq = abendHimmel.clone(); eq.mapping = T().EquirectangularReflectionMapping; eq.needsUpdate = true; umgebung = pm.fromEquirectangular(eq).texture; pm.dispose(); } catch (e) { umgebung = null; } }
      scene.environment = umgebung;
      scene.background = abendHimmel; scene.fog.color = new (T().Color)("#C9D8E3"); scene.fog.near = 230; scene.fog.far = 620;
      renderer.toneMapping = T().ACESFilmicToneMapping; renderer.toneMappingExposure = 0.8;
      if (bloom) { bloom.strength = 0.22; bloom.radius = 0.35; bloom.threshold = 0.97; }
      if (licht) { licht.himmel.color.set("#E4EEF8"); licht.himmel.groundColor.set("#6F7658"); licht.himmel.intensity = 0.3; licht.sonne.color.set("#FFF1DC"); licht.sonne.intensity = 1.9; licht.sonne.position.set(-45, 70, 85); }
    } else {
      scene.environment = null; renderer.toneMapping = T().NoToneMapping; renderer.toneMappingExposure = 1;
      if (bloom) { bloom.strength = 0.42; bloom.radius = 0.5; bloom.threshold = 0.86; }
      thema(false); scene.fog.near = 90; scene.fog.far = 190; if (licht) { licht.sonne.color.set("#FFE9C4"); licht.sonne.position.set(30, 80, 40); }
    }
    return essenzAn;
  }
  function thema(tag) {
    tagModus = !!tag; if (!scene) return;
    tagModus = false; tag = false;
    if (!hintergrund) { const c = document.createElement("canvas"); c.width = 16; c.height = 512; const g = c.getContext("2d"); const v = g.createLinearGradient(0, 0, 0, 512);
      v.addColorStop(0, "#0E1218"); v.addColorStop(0.45, "#1B2230"); v.addColorStop(1, "#141920"); g.fillStyle = v; g.fillRect(0, 0, 16, 512); hintergrund = new (T().CanvasTexture)(c); }
    scene.background = hintergrund; scene.fog.color = new (T().Color)("#161B23");
    DEKOR.forEach((d) => dekorFaerben(d.m, tagModus));
    if (licht) { licht.himmel.color.set("#DCE8FF"); licht.himmel.groundColor.set("#1C2028"); licht.himmel.intensity = 0.7; licht.sonne.intensity = 1.05; }
  }

  // ---------- premier clic (§F) : la « vie intérieure » d'un élément, construite par sa couche dans un groupe vidé au retour ----------
  function leeren(g) { if (!g) return; while (g.children.length) { const c = g.children[0]; g.remove(c); c.traverse((x) => { if (x.isCSS2DObject && x.element.parentNode) x.element.parentNode.removeChild(x.element); }); } }
  function innen(id) {
    leeren(innenGruppe); if (!id || !innenGruppe) return false;
    let gebaut = false;
    for (const s of SCHICHTEN) if (s.innen) { try { const vor = innenGruppe.children.length; s.innen(id, innenGruppe, CTX); if (innenGruppe.children.length > vor) gebaut = true; } catch (e) { console.error("innen", s.name, e); } }
    const p = wo(id);
    let box = null;
    if (gebaut) { innenGruppe.updateMatrixWorld(true); box = new (T().Box3)().setFromObject(innenGruppe); if (box.isEmpty()) box = null; }
    if (p) { const r = ring(p.x, p.z, 2.2, "gold"); r.position.y = 0.09; innenGruppe.add(r); }   // l'anneau doré : « ouvert »
    innenGruppe.userData.box = box; innenGruppe.userData.anker = p ? p.clone() : null;
    innenGruppe.traverse((x) => { x.userData.immer = true; });
    return gebaut;
  }
  // « Und wenn? » : copie fantôme transparente des objets touchés, posée un peu au-dessus de la vraie ville
  function geist(ids) {
    leeren(geistGruppe); if (!ids || !ids.length || !root) return 0;
    const an = new Set(ids); const m = new (T().MeshBasicMaterial)({ color: FARBE["zw-gold"] || 0xE9C979, transparent: true, opacity: 0.22, depthWrite: false });
    const kante = linienMat(FARBE["zw-gold"], { gestrichelt: true, deckkraft: 0.7 }); let n = 0;
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      if (n > 600 || !o.isMesh || !o.userData.k || !an.has(o.userData.k) || !sichtbar(o)) return;
      const g = new (T().Mesh)(o.geometry, m); g.matrixAutoUpdate = false; g.matrix.copy(o.matrixWorld); g.matrix.premultiply(new (T().Matrix4)().makeTranslation(0, 1.2, 0)); geistGruppe.add(g); n += 1;
      if (n < 120 && o.geometry.attributes.position.count < 400) { const l = new (T().LineSegments)(new (T().EdgesGeometry)(o.geometry, 30), kante); l.computeLineDistances(); l.matrixAutoUpdate = false; l.matrix.copy(g.matrix); geistGruppe.add(l); }
    });
    return n;
  }

  // positions seulement (pour le plan 2D de secours, sans WebGL)
  function plaetzeSammeln(ctx) { if (PLATZ.size) return; for (const s of SCHICHTEN) if (s.plaetze) { try { s.plaetze(ctx); } catch (e) { console.error(s.name, e); } } }
  const plaetzeFertig = { an: false };
  return { STAT, plaetzeSammeln, polylinie, ansicht, ebene, kamera, esc, ruhig, farbe, FARBE, schicht, platz, wo, szenario, tick, SCHICHTEN, SZENARIEN, OBJ, PLATZ,
    mat, linienMat, kennung, haus, boden, gleis, ring, bogen, lichter, zug, label, kugel, mast, baum, kran, blitz, karte, hand,
    aufbauen, fokus, fokusAus, zoom, effekte, pick: (fn) => { onPick = fn; }, menu: (fn) => { onMenu = fn; },
    __root: () => root, essenz, essenzPlatz, istEssenz: () => essenzAn, ESS, fokusFest, ebenen, ebeneAus, thema, innen, innenRahmen, geist, fliegen, kameraJetzt, blick, BLICK, gebaut: () => !!root, hover: (fn) => { onHover = fn; }, fps: (fn) => { onFps = fn; }, gedrosselt: () => gedrosselt, webgl: () => { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); } catch { return false; } }, stufe: () => lodStufe, V: (x, y, z) => new (T().Vector3)(x, y, z) };
})();
