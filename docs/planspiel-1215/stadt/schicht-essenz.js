// ============================================================
//  Planspiel 1215 · STADT 3D — couche « essenz » : la ville ESSENTIELLE, celle qui s'ouvre par défaut.
//  Peu de bâtiments, très soignés (tours de verre, coucher de soleil, sol mouillé), et UNE interaction à la fois, choisie par
//  la personne, jouée avec la grammaire de la propriétaire :
//    lumière dorée = une heure · train = un dossier (Ablauf) · lumière qui monte vers la tour = un signal · éclair bleu = une Störung ·
//    carte qui vole = une décision envoyée à un profil · main dorée = le Zwilling agit lui-même (après « Ja ») · gare qui pulse = le goulot ·
//    gris = nicht gemessen · pointillé = noch nicht programmiert.
//  RIEN n'est inventé : les 8 Störungen viennent de stadt.json (konzept.ereignisse), les 53 Abläufe et leurs étapes de daten.json
//  (listen.ablaeufe, funktionen → abteilung), les 10 Handlungsketten de listen.ketten, leurs textes de info() des couches netz et kette.
//  Les ids cliquables sont les VRAIS ids (g1…g7, prof.<profil>, zw.tuerme, bs.B) : la carte, « Öffnen » et le registre marchent tels quels.
// ============================================================
(function () {
  const Z = window.ZS; if (!Z) return;
  const T = () => window.THREE;
  const CX = 50, CZ = 30, R_GLEIS = 20, R_HAUS = 37;
  const rad = (g) => (g * Math.PI) / 180;
  const auf = (r, grad) => [CX + r * Math.cos(rad(grad)), CZ + r * Math.sin(rad(grad))];
  // 12 Abteilungen (profils du code) — angle en degrés, 90 = devant
  const HAEUSER = [["einsatzleiter", 105], ["unterkunft", 135], ["fahrgemeinschaft", 165], ["projektmanager", 195], ["chefin", 225], ["master", 255], ["lohn", 285], ["lnb", 315], ["qm", 345], ["verwaltung", 15], ["material", 45], ["fuhrpark", 75]];
  const G_WINKEL = [160, 108.6, 57.1, 5.7, -45.7, -97.1, -148.6];
  let A = null, G = null, CTX = null;
  const HOEHE = {};   // hauteur de chaque bâtiment
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pname = (p) => (A.profilName && A.profilName(p)) || (A.profile && (A.profile()[p] || p)) || p;
  const std = (x) => (x == null ? "nicht gemessen" : `${A.zahl(x)} Std.`);

  // ---------- matériaux ----------
  const M = (c, o = {}) => { const m = new (T().MeshStandardMaterial)({ color: new (T().Color)(c), roughness: o.rau ?? 0.6, metalness: o.metall ?? 0.1, emissive: new (T().Color)(o.leucht || 0x000000), emissiveIntensity: o.staerke ?? 1, transparent: o.deckkraft != null, opacity: o.deckkraft ?? 1 }); m.userData.basis = m.opacity; return m; };
  const box = (w, h, d, m) => { const b = new (T().Mesh)(new (T().BoxGeometry)(w, h, d), m); b.castShadow = true; b.receiveShadow = true; return b; };
  let zufall = 7; const rnd = () => { zufall = (zufall * 16807) % 2147483647; return zufall / 2147483647; };
  // façade vitrée : une grille de fenêtres, certaines allumées (chaud / froid)
  function fenster(spalten, reihen, anteil) {
    const c = document.createElement("canvas"); c.width = spalten * 16; c.height = reihen * 16; const g = c.getContext("2d");
    g.fillStyle = "#0E1420"; g.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < reihen; y += 1) for (let x = 0; x < spalten; x += 1) {
      const an = rnd() < anteil; const r = rnd();
      g.fillStyle = an ? (r < 0.5 ? "#E9B26B" : r < 0.78 ? "#C98F52" : r < 0.92 ? "#FFE2B4" : "#86BEE8") : (rnd() < 0.5 ? "#141B27" : "#1B2431");
      g.fillRect(x * 16 + 1, y * 16 + 3, 14, 9);
    }
    const t = new (T().CanvasTexture)(c); t.anisotropy = 4; return t;
  }
  function glasMat(w, h, anteil) {
    const tex = fenster(Math.max(5, Math.round(w / 0.42)), Math.max(6, Math.round(h / 0.62)), anteil * 0.62);
    const m = new (T().MeshStandardMaterial)({ map: tex, emissiveMap: tex, emissive: new (T().Color)("#FFFFFF"), emissiveIntensity: 0.62, metalness: 0.82, roughness: 0.14, envMapIntensity: 1.6 }); m.userData.basis = 1; return m;
  }
  // une tour : socle de pierre, corps de verre, retrait, couronne lumineuse à la couleur de l'Abteilung
  function turm(x, z, w, d, h, akzent, o = {}) {
    const g = new (T().Group)(); const ak = new (T().Color)(akzent);
    const sockel = box(w + 1.2, 0.9, d + 1.2, M("#2A2F3A", { rau: 0.5, metall: 0.3 })); sockel.position.y = 0.45; g.add(sockel);
    const eingang = box(w * 0.5, 0.5, 0.08, M("#FFE2B0", { leucht: "#FFD08A", staerke: 2.2 })); eingang.position.set(0, 0.45, (d + 1.2) / 2 + 0.03); g.add(eingang);
    const h1 = o.stufen === false ? h : h * 0.72;
    const k1 = box(w, h1, d, o.grau ? M("#5B626E", { rau: 0.6, metall: 0.3 }) : glasMat(w, h1, o.anteil ?? 0.55)); k1.position.y = 0.9 + h1 / 2; g.add(k1);
    if (o.stufen !== false) { const h2 = h - h1; const k2 = box(w * 0.72, h2, d * 0.72, o.grau ? M("#5B626E", { rau: 0.6, metall: 0.3 }) : glasMat(w * 0.72, h2, o.anteil ?? 0.55)); k2.position.y = 0.9 + h1 + h2 / 2; g.add(k2); }
    const top = 0.9 + h;
    const kr = box(w * (o.stufen === false ? 1.04 : 0.76), 0.22, d * (o.stufen === false ? 1.04 : 0.76), M(akzent, { leucht: akzent, staerke: o.grau ? 0.25 : 2.4 })); kr.position.y = top + 0.11; g.add(kr);
    const band = box(w + 0.06, 0.16, d + 0.06, M(akzent, { leucht: akzent, staerke: o.grau ? 0.2 : 1.8 })); band.position.y = 0.9 + h1 + 0.08; g.add(band);
    [[-1, 1], [1, 1]].forEach(([sx, sz]) => { const f = box(0.14, h1, 0.14, M(akzent, { leucht: ak, staerke: o.grau ? 0.15 : 1.3 })); f.position.set(sx * (w / 2 + 0.02), 0.9 + h1 / 2, sz * (d / 2 + 0.02)); g.add(f); });
    const dach = box(w * 0.3, 0.5, d * 0.3, M("#30363F", { rau: 0.7 })); dach.position.y = top + 0.45; g.add(dach);
    const mastH = Math.max(1.2, h * 0.14); const ms = new (T().Mesh)(new (T().CylinderGeometry)(0.05, 0.07, mastH, 6), M("#AEB8C6", { metall: 0.8, rau: 0.3 })); ms.position.y = top + 0.7 + mastH / 2; g.add(ms);
    const bl = new (T().Mesh)(new (T().SphereGeometry)(0.14, 10, 8), M("#FF4A3D", { leucht: "#FF4A3D", staerke: 3 })); bl.position.y = top + 0.7 + mastH; g.add(bl);
    g.position.set(x, 0, z); g.userData.top = top; return g;
  }
  function palme(x, z, h) {
    const g = new (T().Group)(); const st = new (T().Mesh)(new (T().CylinderGeometry)(0.1, 0.18, h, 7), M("#6B4E3A", { rau: 0.9 })); st.position.y = h / 2; st.rotation.z = 0.06; st.castShadow = true; g.add(st);
    for (let i = 0; i < 7; i += 1) { const b = new (T().Mesh)(new (T().ConeGeometry)(0.28, 2.2, 5), M("#2F9C72", { rau: 0.7, leucht: "#0E3A2A", staerke: 0.6 })); b.position.y = h; b.rotation.z = 1.15; const p = new (T().Group)(); p.add(b); b.position.x = 0.95; p.position.y = 0; p.rotation.y = (i / 7) * Math.PI * 2; b.castShadow = true; g.add(p); }
    g.position.set(x, 0, z); return g;
  }
  const dekor = (o) => { o.traverse((c) => { c.userData.dekor = true; }); return o; };

  // ---------- positions ----------
  function plaetze(ctx) {
    A = ctx.A;
    Z.essenzPlatz("zw.tuerme", CX, 20, CZ);
    G_WINKEL.forEach((w, i) => { const [x, z] = auf(R_GLEIS, w); Z.essenzPlatz(`g${i + 1}`, x, 1.2, z); });
    HAEUSER.forEach(([p, w]) => { const [x, z] = auf(R_HAUS, w); const s = Math.sin(rad(w)); const last = ((A.stadt().profile[p] || {}).last) || 80;
      HOEHE[p] = Math.round((6.5 + 9 * (1 - s) / 2 + Math.min(5, last / 60)) * 10) / 10; Z.essenzPlatz(`prof.${p}`, x, 0.9 + HOEHE[p], z); });
    const [bx, bz] = auf(29.5, 90); Z.essenzPlatz("bs.B", bx, 1.2, bz);
  }

  // ---------- construction ----------
  let RING_KURVE = null; const PULS = [];
  function bauen(ctx) {
    A = ctx.A; CTX = ctx; G = ctx.gruppe; G.userData.essenz = true; G.name = "essenz";
    const k = A.kette();
    // sol : asphalte mouillé (reflète le ciel), place de la tour, chaussée
    const boden = new (T().Mesh)(new (T().CircleGeometry)(64, 96), M("#17161D", { rau: 0.22, metall: 0.55 })); boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; G.add(dekor(boden));
    const platz = new (T().Mesh)(new (T().CircleGeometry)(11, 64), M("#2B2A33", { rau: 0.35, metall: 0.4 })); platz.rotation.x = -Math.PI / 2; platz.position.set(CX, 0.02, CZ); platz.receiveShadow = true; G.add(dekor(platz));
    boden.position.set(CX, 0, CZ);
    [[11.2, "#FFD9A3", 0.9], [R_HAUS - 6.2, "#FFFFFF", 0.35], [R_HAUS + 6.5, "#FFFFFF", 0.2]].forEach(([r, c, s]) => { const m = new (T().Mesh)(new (T().RingGeometry)(r, r + 0.14, 128), M(c, { leucht: c, staerke: s })); m.rotation.x = -Math.PI / 2; m.position.set(CX, 0.03, CZ); G.add(dekor(m)); });

    // la tour du Zwilling : deux tours de verre jumelles, une passerelle, l'anneau du Regelkreis qui tourne
    const turmG = new (T().Group)();
    [[-2.9, 30], [2.9, 27]].forEach(([dx, h]) => { const t = turm(CX + dx, CZ, 4.2, 4.2, h, "#FFD27A", { anteil: 0.72 }); turmG.add(t); });
    const steg = box(2.4, 0.7, 1.6, M("#DCE8FF", { leucht: "#BFD8FF", staerke: 1.4, metall: 0.6, rau: 0.2 })); steg.position.set(CX, 16, CZ); turmG.add(steg);
    const ring = new (T().Mesh)(new (T().TorusGeometry)(6.2, 0.16, 12, 96), M("#FFD27A", { leucht: "#FFC14D", staerke: 2.6 })); ring.rotation.x = Math.PI / 2; ring.position.set(CX, 22, CZ); turmG.add(ring);
    const laeufer = new (T().Mesh)(new (T().SphereGeometry)(0.34, 14, 10), M("#FFFFFF", { leucht: "#FFE6A8", staerke: 4 })); turmG.add(laeufer);
    Z.tick((dt, t) => { laeufer.position.set(CX + 6.2 * Math.cos(t * 0.6), 22, CZ + 6.2 * Math.sin(t * 0.6)); });
    Z.kennung(turmG, "zw.tuerme"); G.add(turmG);
    G.add(Z.label("Der Zwilling", CX, 33.5, CZ, { k: "zw.tuerme", lod: 1, cls: "gross" }));

    // la ligne circulaire de la Kette der Stunde : ballast, rails, traverses
    const schotter = new (T().Mesh)(new (T().RingGeometry)(R_GLEIS - 1.2, R_GLEIS + 1.2, 128), M("#3A3840", { rau: 0.9 })); schotter.rotation.x = -Math.PI / 2; schotter.position.set(CX, 0.05, CZ); schotter.receiveShadow = true; G.add(dekor(schotter));
    [R_GLEIS - 0.45, R_GLEIS + 0.45].forEach((r) => { const s = new (T().Mesh)(new (T().TorusGeometry)(r, 0.07, 6, 180), M("#C9D2DE", { metall: 0.95, rau: 0.18 })); s.rotation.x = Math.PI / 2; s.position.set(CX, 0.2, CZ); G.add(dekor(s)); });
    { const n = 150, im = new (T().InstancedMesh)(new (T().BoxGeometry)(1.5, 0.08, 0.22), M("#4A3F38", { rau: 0.9 }), n), o = new (T().Object3D)();
      for (let i = 0; i < n; i += 1) { const a = (i / n) * Math.PI * 2; o.position.set(CX + R_GLEIS * Math.cos(a), 0.1, CZ + R_GLEIS * Math.sin(a)); o.rotation.y = -a; o.updateMatrix(); im.setMatrixAt(i, o.matrix); } G.add(dekor(im)); }
    { const pts = []; for (let i = 0; i <= 160; i += 1) { const a = rad(G_WINKEL[0]) - (i / 160) * Math.PI * 2; pts.push(Z.V(CX + R_GLEIS * Math.cos(a), 0.25, CZ + R_GLEIS * Math.sin(a))); } RING_KURVE = Z.polylinie(pts); }
    // les heures : lumières dorées qui roulent de gare en gare
    const stunden = Z.lichter(RING_KURVE, { anzahl: 44, farbe: "zw-gold", tempo: 0.014, groesse: 0.2, hebung: 0.55 }); stunden.traverse((c) => { c.userData.immer = true; }); G.add(stunden);
    const zug = Z.zug(RING_KURVE, { farbe: "#E6ECF5", tempo: 0.02, wagen: 4 }); zug.scale.set(1, 1, 1); zug.traverse((c) => { if (c.isMesh) { c.scale.set(2.2, 2.2, 2.2); c.userData.dekor = true; } }); G.add(zug);

    // les 7 gares
    for (let n = 1; n <= 7; n += 1) {
      const g = A.glied(n), w = G_WINKEL[n - 1], [x, z] = auf(R_GLEIS, w), [hx, hz] = auf(R_GLEIS + 2.6, w);
      const eng = n === k.engpass, farbe = !g.gemessen ? "#8A94A3" : eng ? "#FF5A4E" : g.verlust > 0 ? "#FFB547" : "#3DDC97";
      const st = new (T().Group)();
      const bahnsteig = box(6.4, 0.5, 2.4, M("#C4C8D2", { rau: 0.55, metall: 0.15 })); bahnsteig.position.y = 0.25; st.add(bahnsteig);
      const kante = box(6.4, 0.08, 0.16, M(farbe, { leucht: farbe, staerke: 2.2 })); kante.position.set(0, 0.52, -1.14); st.add(kante);
      const dach = new (T().Mesh)(new (T().CylinderGeometry)(1.5, 1.5, 6, 24, 1, true, 0, Math.PI), M("#BFE3FF", { deckkraft: g.gemessen ? 0.38 : 0.16, metall: 0.4, rau: 0.08 })); dach.material.side = T().DoubleSide; dach.rotation.z = Math.PI / 2; dach.position.y = 1.5; st.add(dach);
      [-2.6, 0, 2.6].forEach((dx) => { const b = new (T().Mesh)(new (T().TorusGeometry)(1.5, 0.06, 6, 20, Math.PI), M("#E6ECF5", { metall: 0.9, rau: 0.25 })); b.rotation.y = Math.PI / 2; b.position.set(dx, 1.5, 0); st.add(b); });
      [[-2.8, 1.0], [2.8, 1.0], [-2.8, -1.0], [2.8, -1.0]].forEach(([dx, dz]) => { const p = new (T().Mesh)(new (T().CylinderGeometry)(0.07, 0.07, 1.0, 8), M("#E6ECF5", { metall: 0.9, rau: 0.25 })); p.position.set(dx, 1.0, dz); st.add(p); });
      const schild = box(2.2, 0.7, 0.12, M("#11161D", { rau: 0.4 })); schild.position.set(0, 3.5, 0); st.add(schild);
      const licht = box(2.0, 0.12, 0.14, M(farbe, { leucht: farbe, staerke: 3 })); licht.position.set(0, 3.1, 0); st.add(licht);
      if (eng) { const pr = new (T().Mesh)(new (T().RingGeometry)(3.6, 3.9, 48), M("#FF5A4E", { leucht: "#FF5A4E", staerke: 3, deckkraft: 0.9 })); pr.rotation.x = -Math.PI / 2; pr.position.y = 0.08; pr.material.side = T().DoubleSide; st.add(pr); PULS.push([pr, licht, kante]); }
      st.position.set(hx, 0, hz); st.rotation.y = -rad(w) + Math.PI / 2; Z.kennung(st, `g${n}`, { lohn: n === 6 }); G.add(st);
      const [lx, lz] = auf(R_GLEIS + 3.2, w);
      G.add(Z.label(`${eng ? "<span class=\"rot\">Hier hakt es</span><br>" : ""}<b>${n} · ${esc(g.label)}</b><br><span class="zahl">${esc(std(g.stunden))}</span>`, lx, 5.4, lz, { k: `g${n}`, lod: 1, cls: eng ? "t pill" : n === 6 ? "t lohn" : "t" }));
    }
    Z.tick((dt, t) => { const s = 1 + 0.16 * Math.sin(t * 3.2); PULS.forEach(([pr, a, b]) => { pr.scale.set(s, s, 1); pr.material.opacity = 0.55 + 0.4 * Math.sin(t * 3.2); a.material.emissiveIntensity = 2.2 + 1.6 * Math.sin(t * 3.2); b.material.emissiveIntensity = 2.2 + 1.6 * Math.sin(t * 3.2); }); });
    // les heures arrêtées devant le goulot
    { const n = k.engpass, w = G_WINKEL[n - 1] + 11, [x, z] = auf(R_GLEIS, w); const stau = new (T().Group)();
      for (let i = 0; i < 9; i += 1) { const s = new (T().Mesh)(new (T().SphereGeometry)(0.24, 12, 10), M("#FFD27A", { leucht: "#FF8A3D", staerke: 2.6 })); s.position.set((i % 3 - 1) * 0.55, 0.5 + Math.floor(i / 3) * 0.5, 0); stau.add(s); }
      stau.position.set(x, 0, z); stau.rotation.y = -rad(w); Z.kennung(stau, "luecke"); G.add(stau);
      const lg = A.goldwert ? A.goldwert("Z-MON-04") : null;
      G.add(Z.label(`<span class="rot">${esc(lg ? lg.ziel : `${A.zahl(k.luecke)} Std. zu prüfen`)}</span>`, x, 2.9, z, { k: "luecke", lod: 1, cls: "t" })); Z.essenzPlatz("luecke", x, 1.2, z); }

    // les 12 Abteilungen : des tours de verre à leur couleur
    HAEUSER.forEach(([p, w]) => {
      const [x, z] = auf(R_HAUS, w), h = HOEHE[p], lohn = p === "lohn"; const col = `#${Z.farbe(p).getHexString()}`;
      const t = turm(x, z, 4.6, 4.6, h, lohn ? "#8A94A3" : col, { grau: lohn, stufen: h > 9, anteil: 0.45 + rnd() * 0.25 }); t.rotation.y = -rad(w) + Math.PI / 2;
      Z.kennung(t, `prof.${p}`, { lohn }); G.add(t);
      const [lx, lz] = auf(R_HAUS + 1.2, w);
      G.add(Z.label(lohn ? `${esc(pname(p))}<br><span class="klein">ohne Link</span>` : `<b>${esc(pname(p))}</b>`, lx, 0.9 + h + 2.6, lz, { k: `prof.${p}`, lod: 1, cls: lohn ? "t lohn" : "t" }));
    });
    // la Baustelle B (erfunden) : c'est ici que les Störungen frappent
    { const [x, z] = auf(29.5, 90); const bs = new (T().Group)();
      const fl = box(6.5, 0.12, 4.2, M("#3A3328", { rau: 0.9 })); fl.position.y = 0.06; bs.add(fl);
      [[-2, 0.6, "#E0B03A"], [-0.4, 0.6, "#4F8FD6"], [-1.2, 1.5, "#D65A4F"]].forEach(([dx, y, c]) => { const ct = box(1.5, 0.85, 0.8, M(c, { rau: 0.6, metall: 0.3 })); ct.position.set(dx, y, -0.9); bs.add(ct); });
      const kr = Z.kran(1.8, 0.6, 6.5); kr.traverse((c) => { if (c.material && c.material.emissive) { c.material.emissive.set("#5A4208"); } }); bs.add(kr);
      for (let i = 0; i < 8; i += 1) { const p = box(0.1, 0.7, 0.1, M(i % 2 ? "#FFFFFF" : "#FF7A2E", { leucht: i % 2 ? "#444444" : "#FF7A2E", staerke: 0.8 })); p.position.set(-3 + i * 0.86, 0.35, 2.0); bs.add(p); }
      const fl2 = new (T().Mesh)(new (T().SphereGeometry)(0.2, 10, 8), M("#FFF4D6", { leucht: "#FFE9B0", staerke: 4 })); fl2.position.set(-2.8, 3.2, 1.2); bs.add(fl2); const fm = new (T().Mesh)(new (T().CylinderGeometry)(0.05, 0.05, 3.2, 6), M("#AEB8C6", { metall: 0.8 })); fm.position.set(-2.8, 1.6, 1.2); bs.add(fm);
      bs.position.set(x, 0, z); Z.kennung(bs, "bs.B"); G.add(bs);
      G.add(Z.label("Baustelle B <span class=\"klein\">(erfunden)</span>", x, 4.4, z + 2.4, { k: "bs.B", lod: 1, cls: "t" })); }

    // décor : palmiers, lampadaires (un seul maillage instancié pour les ampoules)
    for (let i = 0; i < 18; i += 1) { const w = i * 20 + 10, [x, z] = auf(46.5 + (i % 2) * 2.5, w); G.add(dekor(palme(x, z, 4.2 + (i % 3) * 0.7))); }
    { const n = 30, mast = new (T().InstancedMesh)(new (T().CylinderGeometry)(0.045, 0.06, 2.6, 6), M("#8D97A6", { metall: 0.8, rau: 0.35 }), n), birne = new (T().InstancedMesh)(new (T().SphereGeometry)(0.17, 10, 8), M("#FFE9C2", { leucht: "#FFD08A", staerke: 3.2 }), n), o = new (T().Object3D)();
      for (let i = 0; i < n; i += 1) { const [x, z] = auf(27.2, i * 12 + 6); o.position.set(x, 1.3, z); o.rotation.set(0, 0, 0); o.updateMatrix(); mast.setMatrixAt(i, o.matrix); o.position.set(x, 2.7, z); o.updateMatrix(); birne.setMatrixAt(i, o.matrix); } G.add(dekor(mast)); G.add(dekor(birne)); }

    fxGruppe = new (T().Group)(); G.add(fxGruppe);
    Z.tick((dt, t) => fxTick(dt, t));
    setTimeout(oberflaeche, 0);
  }

  // ---------- les symboles de la grammaire, en mouvement ----------
  let fxGruppe = null; const FX = [];
  const oben = (id, plus = 0) => { const p = Z.ESS.get(id); return p ? Z.V(p.x, p.y + plus, p.z) : null; };
  const fuss = (id) => { const p = Z.ESS.get(id); if (!p) return null; const d = Z.V(CX - p.x, 0, CZ - p.z).normalize(); return Z.V(p.x + d.x * 4.2, 0.55, p.z + d.z * 4.2); };
  function fxLeeren() { FX.length = 0; if (!fxGruppe) return; while (fxGruppe.children.length) fxGruppe.remove(fxGruppe.children[0]); }
  const immer = (o) => { o.traverse((c) => { c.userData.immer = true; }); return o; };
  function bogenKurve(a, b, hoch) { const m = a.clone().add(b).multiplyScalar(0.5); m.y = Math.max(a.y, b.y) + hoch; return new (T().QuadraticBezierCurve3)(a, m, b); }
  // éclair bleu = une Störung
  function fxBlitz(id) {
    const z = oben(id, 0.4); if (!z) return; const pts = [Z.V(z.x + 5, z.y + 30, z.z - 6)];
    for (let i = 1; i < 7; i += 1) { const u = i / 7; pts.push(Z.V(z.x + 5 * (1 - u) + (rnd() - 0.5) * 2.6, z.y + 30 * (1 - u), z.z - 6 * (1 - u) + (rnd() - 0.5) * 2.6)); } pts.push(z);
    const m = M("#9AD4FF", { leucht: "#5FB8FF", staerke: 5, deckkraft: 1 }); const tube = new (T().Mesh)(new (T().TubeGeometry)(new (T().CatmullRomCurve3)(pts, false, "catmullrom", 0.05), 40, 0.16, 6), m);
    const kern = new (T().Mesh)(new (T().SphereGeometry)(0.9, 16, 12), M("#DDF0FF", { leucht: "#7CC0FF", staerke: 5, deckkraft: 0.85 })); kern.position.copy(z);
    const l = new (T().PointLight)("#7CC0FF", 3, 30); l.position.copy(z).setY(z.y + 3);
    fxGruppe.add(immer(tube), immer(kern), l); let alt = 0;
    FX.push((dt) => { alt += dt; const f = alt < 1.6 ? (Math.sin(alt * 38) > -0.2 ? 1 : 0.15) : 0.55 + 0.25 * Math.sin(alt * 5); m.opacity = f; l.intensity = 3 * f; kern.scale.setScalar(0.8 + 0.25 * Math.sin(alt * 7)); });
  }
  // lumière qui monte vers la tour = un signal
  function fxSignal(von) {
    const a = oben(von, 1), b = oben("zw.tuerme", 2); if (!a || !b) return; const kv = bogenKurve(a, b, 9), kug = [];
    for (let i = 0; i < 7; i += 1) { const s = new (T().Mesh)(new (T().SphereGeometry)(0.3 - i * 0.025, 12, 10), M("#CFEAFF", { leucht: "#7CC0FF", staerke: 4, deckkraft: 1 })); fxGruppe.add(immer(s)); kug.push(s); }
    let alt = 0; FX.push((dt) => { alt += dt; kug.forEach((s, i) => { const u = ((alt * 0.42 - i * 0.045) % 1 + 1) % 1; s.position.copy(kv.getPoint(u)); s.material.opacity = u < 0.08 ? u / 0.08 : u > 0.92 ? (1 - u) / 0.08 : 1; }); });
  }
  // carte qui vole = une décision envoyée à un profil
  let KARTE_TEX = null;
  function karteTex() { if (KARTE_TEX) return KARTE_TEX; const c = document.createElement("canvas"); c.width = 128; c.height = 88; const g = c.getContext("2d"); g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 128, 88); g.fillStyle = "#11161D"; g.fillRect(0, 0, 128, 20); g.fillStyle = "#C9D2DE"; [32, 46, 60].forEach((y, i) => g.fillRect(10, y, 108 - i * 22, 6)); g.fillStyle = "#3DDC97"; g.fillRect(78, 70, 40, 10); KARTE_TEX = new (T().CanvasTexture)(c); return KARTE_TEX; }
  function fxKarte(nach, o = {}) {
    const a = oben("zw.tuerme", -2), b = oben(nach, 1.8); if (!a || !b) return; const kv = bogenKurve(a, b, 7);
    const m = new (T().SpriteMaterial)({ map: karteTex(), transparent: true, opacity: 1, color: o.rot ? 0xff8f86 : 0xffffff }); const sp = new (T().Sprite)(m); sp.scale.set(4.6, 3.2, 1); sp.userData.immer = true; fxGruppe.add(sp);
    const spur = new (T().Line)(new (T().BufferGeometry)().setFromPoints(kv.getPoints(40)), new (T().LineBasicMaterial)({ color: o.rot ? 0xff5a4e : 0xffe6a8, transparent: true, opacity: 0.55 })); spur.userData.immer = true; fxGruppe.add(spur);
    let alt = -(o.spaeter || 0); FX.push((dt) => { alt += dt; const u = Math.max(0, Math.min(1, alt / 1.7)); const e = u * u * (3 - 2 * u); sp.position.copy(kv.getPoint(e)); if (u >= 1) sp.position.y += 0.25 * Math.sin(alt * 2.4); sp.visible = alt >= 0; });
  }
  // main dorée = le Zwilling agit lui-même (après « Ja ») ; contour pointillé = noch nicht programmiert
  const HAND_TEX = {};
  function handTex(gestrichelt) {
    const key = gestrichelt ? "g" : "v"; if (HAND_TEX[key]) return HAND_TEX[key]; const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d");
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const teile = [[40, 58, 52, 50, 14], [40, 22, 11, 46, 5], [53, 14, 11, 52, 5], [66, 18, 11, 50, 5], [79, 28, 11, 42, 5], [24, 62, 22, 12, 6]];
    g.lineWidth = 5; g.strokeStyle = "#FFD27A"; g.fillStyle = "#FFD27A"; if (gestrichelt) g.setLineDash([7, 6]);
    teile.forEach(([x, y, w, h, r]) => { rr(x, y, w, h, r); if (gestrichelt) g.stroke(); else g.fill(); });
    HAND_TEX[key] = new (T().CanvasTexture)(c); return HAND_TEX[key];
  }
  function fxHand(id, o = {}) {
    const p = oben(id, 2.4); if (!p) return; const m = new (T().SpriteMaterial)({ map: handTex(!!o.gestrichelt), transparent: true, opacity: 1 }); const sp = new (T().Sprite)(m); sp.scale.set(3, 3, 1); sp.position.copy(p); sp.userData.immer = true; fxGruppe.add(sp);
    const l = new (T().PointLight)("#FFC14D", o.gestrichelt ? 0.6 : 2.2, 16); l.position.copy(p); fxGruppe.add(l);
    let alt = 0; FX.push((dt) => { alt += dt; const s = 3 + 0.35 * Math.sin(alt * 3); sp.scale.set(s, s, 1); sp.position.y = p.y + 0.3 * Math.sin(alt * 2); });
  }
  // train = un dossier (Ablauf) : il va d'Abteilung en Abteilung
  let ZUG = null, zugPos = null;
  function zugBauen() {
    const g = new (T().Group)();
    for (let i = 0; i < 3; i += 1) { const w = box(2.1, 1.0, 1.0, M("#F2F5FA", { metall: 0.7, rau: 0.2 })); w.position.set(-i * 2.3, 0.5, 0); const f = box(1.8, 0.3, 1.02, M("#FFE2A8", { leucht: "#FFD08A", staerke: 2.6 })); f.position.set(-i * 2.3, 0.68, 0); const s = box(2.12, 0.1, 1.02, M("#FFD27A", { leucht: "#FFC14D", staerke: 1.6 })); s.position.set(-i * 2.3, 0.15, 0); g.add(w, f, s); }
    const kopf = new (T().Mesh)(new (T().SphereGeometry)(0.2, 10, 8), M("#FFFFFF", { leucht: "#FFFFFF", staerke: 5 })); kopf.position.set(1.1, 0.45, 0); g.add(kopf);
    return immer(g);
  }
  function fxZug(von, nach) {
    const a = zugPos || fuss(von) || fuss(nach), b = fuss(nach); if (!a || !b) return; if (!ZUG) ZUG = zugBauen(); fxGruppe.add(ZUG);
    const m = a.clone().add(b).multiplyScalar(0.5); const d = Z.V(m.x - CX, 0, m.z - CZ); const len = d.length() || 1; d.multiplyScalar(1 / len); const r = Math.max(29.5, len); const c = Z.V(CX + d.x * (r + (a.distanceTo(b) > 40 ? 12 : 3)), 0.55, CZ + d.z * (r + (a.distanceTo(b) > 40 ? 12 : 3)));
    const kv = new (T().QuadraticBezierCurve3)(a, c, b); const spur = new (T().Line)(new (T().BufferGeometry)().setFromPoints(kv.getPoints(40).map((p) => p.clone().setY(0.12))), new (T().LineBasicMaterial)({ color: 0xffd27a, transparent: true, opacity: 0.8 })); spur.userData.immer = true; fxGruppe.add(spur);
    const dauer = Math.max(1.4, a.distanceTo(b) / 16); let alt = 0; zugPos = b.clone();
    const setz = (u) => { const p = kv.getPoint(u), q = kv.getPoint(Math.min(1, u + 0.02)); ZUG.position.copy(p); if (q.distanceTo(p) > 0.001) ZUG.rotation.y = Math.atan2(-(q.z - p.z), q.x - p.x); };
    setz(a.distanceTo(b) < 0.01 ? 1 : 0); FX.push((dt) => { alt += dt; const u = Math.min(1, alt / dauer); setz(u * u * (3 - 2 * u)); });
  }
  // Frist : une petite horloge au-dessus de l'Abteilung
  function fxFrist(id, text) { const p = oben(id, 5.2); if (!p) return; const l = Z.label(`<span class="klein">Frist</span> <b>${esc(text)}</b>`, p.x, p.y, p.z, { lod: 1, cls: "t" }); l.userData.immer = true; fxGruppe.add(l); }
  // alarme directe : trait rouge de la Baustelle à la Geschäftsführung, sans passer par l'anneau
  function fxAlarm(von, nach) { const a = oben(von, 2), b = oben(nach, 1); if (!a || !b) return; const kv = bogenKurve(a, b, 16); const t = new (T().Mesh)(new (T().TubeGeometry)(kv, 48, 0.12, 6), M("#FF5A4E", { leucht: "#FF5A4E", staerke: 4, deckkraft: 0.95 })); fxGruppe.add(immer(t)); let alt = 0; FX.push((dt) => { alt += dt; t.material.opacity = 0.6 + 0.35 * Math.sin(alt * 6); }); }
  function fxTick(dt) { if (!Z.istEssenz()) return; for (const f of FX) { try { f(dt); } catch (e) { /* un effet ne casse jamais la ville */ } } }

  // ---------- les interactions réelles, en étapes ----------
  const schichtInfo = (id) => { for (const s of Z.SCHICHTEN) if (s.info && s.name !== "essenz") { try { const r = s.info(id, CTX); if (r) return r; } catch (e) { /* */ } } return null; };
  const fakt = (i, name) => { const f = i && (i.fakten || []).find((x) => x[0] === name); return f ? String(f[1]) : null; };
  const abtVon = (f) => { const x = A.funktionen().find((y) => y.id === f); return x ? x.abteilung : null; };
  const hat = (p) => !!Z.ESS.get(`prof.${p}`);
  const KETTE_VON = { abwesenheit: "abwesenheit", neuerAuftrag: "neuer_auftrag", baustellenende: "baustellenende", aufnahme: "aufnahme", erneuerung: "erneuerung_nachweis" };
  const STARTER_VON = { krank: (s) => s.art === "krank", aufnahme: (s) => s.quelle === "kette:aufnahme", ablauf: (s) => s.quelle === "kette:erneuerung_nachweis" };
  const TRAEGER = { Einsatzleitung: "einsatzleiter", Unterkunft: "unterkunft", Teamleiter: "teamleiter", Verwaltung: "verwaltung", Materialwirtschaft: "material", "LN-Management": "lnb", Projektmanager: "projektmanager", Qualitätsmanagement: "qm", Fuhrpark: "fuhrpark", Lohnbuchhaltung: "lohn", Geschäftsführung: "chefin", Administrator: "master", Fahrgemeinschaft: "fahrgemeinschaft" };

  function ablaufSchritte(a, einleitung) {
    const i = schichtInfo(`abl.${a.id}`), name = (i && i.name) || a.id; const roh = (fakt(i, "Schritte") || "").split(" · ").map((x) => x.trim());
    const out = []; let vor = null;
    if (einleitung !== false) out.push({ titel: name, text: `Der Ablauf „${name}“ fährt los: ${a.schritte.length} Schritte. Ein Zug ist ein Dossier, er hält bei jeder Abteilung, die einen Schritt trägt.`, licht: a.schritte.map((s) => `prof.${abtVon(s.f)}`).filter((x) => Z.ESS.get(x)), fx: () => { zugPos = null; } });
    a.schritte.forEach((s, n) => {
      const p = abtVon(s.f), txt = (roh[n] || "").replace(/^\d+\.\s*/, ""), id = `prof.${p}`, lohn = p === "lohn";
      const fi = schichtInfo(`fn.${s.f}`), fname = ((fi && fi.name) || s.f).replace(/^Funktion\s+/, "");
      if (!p || !hat(p)) { out.push({ titel: `Schritt ${s.nr} · ${fname}`, text: `${txt || fname}. Diese Funktion gehört noch zu keiner Abteilung: der Zug hat hier keinen Halt.`, gestrichelt: true, licht: vor ? [vor] : [], fx: () => {} }); return; }
      const von = vor; vor = id;
      out.push({ titel: `Schritt ${s.nr} · ${pname(p)}`, text: `${txt || fname}${lohn ? " Lohn: nur sichtbar, grau, ohne Link." : ""}`, licht: [id], fx: () => { fxZug(von, id); fxFrist(id, `${s.frist} ${s.frist === 1 ? "Werktag" : "Werktage"}`); }, ziel: id });
    });
    const danach = fakt(i, "Danach"); out.push({ titel: "Ende des Ablaufs", text: danach && danach !== "—" ? `Der Zug kommt an. Danach kann starten: ${danach}.` : "Der Zug kommt an: das Dossier ist geschlossen und bleibt im Verlauf.", licht: vor ? [vor, "zw.tuerme"] : ["zw.tuerme"], fx: () => { if (vor) fxSignal(vor); } });
    return out;
  }
  function ketteSchritte(code, einleitung) {
    const def = A.ketten().find((x) => x.code === code); if (!def) return [];
    const ki = schichtInfo(`kette.${code}`), name = ((ki && ki.name) || code).replace(/^Kette · /, ""); const out = [];
    if (einleitung !== false) out.push({ titel: `Handlungskette „${name}“`, text: `${def.schritte.length} Schritte. Der Zwilling führt jeden Schritt selbst aus, aber nur nach einem ausdrücklichen „Ja“. Ein „Ja“ für alle auf einmal gibt es nicht.`, licht: ["zw.tuerme"], fx: () => {} });
    def.schritte.forEach((_, n) => {
      const si = schichtInfo(`kette.${code}.${n + 1}`), tr = fakt(si, "Träger"), p = TRAEGER[tr] || null, id = p && hat(p) ? `prof.${p}` : "zw.tuerme";
      const was = si ? String(si.satz || "").replace(/^Schranke \d+ von „[^“]*“:\s*/, "").split(". Träger")[0] : "";
      out.push({ titel: `Schritt ${n + 1} nach „Ja“${tr ? ` · ${tr}` : ""}`, text: `${was || "Schritt der Kette"}. Goldene Hand: der Zwilling setzt es um${fakt(si, "Umkehrbar") === "nein" ? "; dieser Schritt ist nicht umkehrbar" : ""}.`, licht: [id, "zw.tuerme"], fx: () => fxHand(id), ziel: id });
    });
    return out;
  }
  function stoerungSchritte(ev) {
    const out = [], gl = (ev.glieder || []).map((n) => `g${n}`), an = (ev.an || []).filter(hat);
    out.push({ titel: `Störung · ${ev.t}`, text: `Blauer Blitz: die Störung „${ev.t}“ trifft die Baustelle B (erfunden). Sie berührt ${gl.length ? "Bahnhof " + (ev.glieder || []).join(", ") : "die Kette"}.`, licht: ["bs.B", ...gl], fx: () => fxBlitz("bs.B"), ziel: "bs.B" });
    out.push({ titel: "Das Signal steigt zum Zwilling", text: "Ein Licht steigt zum Turm: der Zwilling erfährt es sofort und misst die Wirkung auf die Stunden.", licht: ["bs.B", "zw.tuerme", ...gl], fx: () => { fxBlitz("bs.B"); fxSignal("bs.B"); } });
    if (ev.alarm && hat("chefin")) out.push({ titel: "Alarm direkt an die Geschäftsführung", text: "Rote Linie: ein Arbeitsunfall geht direkt an die Geschäftsführung, ohne Umweg.", licht: ["bs.B", "prof.chefin"], fx: () => fxAlarm("bs.B", "prof.chefin"), ziel: "prof.chefin" });
    out.push({ titel: `${an.length} Profile erfahren es zugleich`, text: `Fliegende Karten: der Zwilling schickt die Entscheidung an ${an.map(pname).join(", ")}. Jedes Profil bekommt nur seinen Teil.`, licht: ["zw.tuerme", ...an.map((p) => `prof.${p}`)], fx: () => an.forEach((p, i) => fxKarte(`prof.${p}`, { spaeter: i * 0.35 })) });
    const code = KETTE_VON[ev.kette];
    if (code && A.ketten().some((x) => x.code === code)) out.push(...ketteSchritte(code, true));
    else out.push({ titel: "Keine Handlungskette", text: "Gestrichelte Hand: für diese Störung handelt der Zwilling noch nicht selbst. Die Profile entscheiden und handeln in ihren Fenstern. Noch nicht programmiert.", gestrichelt: true, licht: ["zw.tuerme", ...an.map((p) => `prof.${p}`)], fx: () => fxHand("zw.tuerme", { gestrichelt: true }) });
    const st = STARTER_VON[ev.id] ? A.starter().find((s) => s.wirkung === "startet" && STARTER_VON[ev.id](s)) : null;
    if (st) { const a = A.ablaeufe().find((x) => x.id === st.ablauf); if (a) { const s = ablaufSchritte(a, true); s[0].text = `Die Störung startet den Ablauf (Draht ${st.draht}). ${s[0].text}`; out.push(...s); } }
    out.push({ titel: "Neue Messung", text: `Der Zwilling misst neu${gl.length ? ": Bahnhof " + (ev.glieder || []).join(", ") : ""}. Alles bleibt im Gedächtnis, für die nächste Vorhersage.`, licht: ["zw.tuerme", ...gl], fx: () => gl.forEach((g) => fxSignal(g)) });
    return out;
  }
  function stundenSchritte() {
    const k = A.kette(), gl = [1, 2, 3, 4, 5, 6, 7].map((n) => A.glied(n)), e = A.glied(k.engpass), lg = A.goldwert ? A.goldwert("Z-MON-04") : null;
    return [
      { titel: "Jede Stunde fährt durch 7 Bahnhöfe", text: "Goldene Lichter sind Stunden. Sie fahren im Kreis: beauftragt, geplant, bestätigt, durchgeführt, nachgewiesen, freigegeben, Bilanz.", licht: gl.map((_, i) => `g${i + 1}`), fx: () => {} },
      { titel: "Was diese Woche gemessen ist", text: gl.filter((g) => g.gemessen).map((g) => `${g.label}: ${std(g.stunden)}`).join(" · ") + ". Die grauen Bahnhöfe sind nicht gemessen: keine falsche 0.", licht: gl.map((g, i) => (g.gemessen ? `g${i + 1}` : null)).filter(Boolean), fx: () => {} },
      { titel: `Hier hakt es: ${e.label}`, text: `Der Bahnhof pulsiert: hier bleiben die meisten Stunden stehen. ${lg ? lg.ziel : `${A.zahl(k.luecke)} Std. zu prüfen`}, noch nicht verloren.`, licht: [`g${k.engpass}`, "luecke", `prof.${e.profil}`], fx: () => fxSignal(`g${k.engpass}`), ziel: `g${k.engpass}` },
      { titel: "Wer den Bahnhof hält", text: `${pname(e.profil)} hält diesen Bahnhof. Der Zwilling schickt die Entscheidung dorthin: eine Karte, wenige Optionen, ein Knopf.`, licht: [`g${k.engpass}`, `prof.${e.profil}`, "zw.tuerme"], fx: () => fxKarte(`prof.${e.profil}`), ziel: `prof.${e.profil}` },
    ];
  }

  // ---------- lecteur ----------
  let LAUF = null, lz = 0, timer = null, auto = true, UI = null;
  function schrittZeigen() {
    if (!LAUF) return; const st = LAUF.schritte[lz]; fxLeeren(); try { st.fx(); } catch (e) { console.warn("essenz", e && e.message); }
    Z.fokusFest(st.licht && st.licht.length ? st.licht : null);
    kamera(st.ziel ? [st.ziel] : st.licht);
    zeichneSpiel(); clearTimeout(timer); if (auto && lz < LAUF.schritte.length - 1) timer = setTimeout(() => { lz += 1; schrittZeigen(); }, 5200);
  }
  function kamera(ids) {
    const pk = (ids || []).map((i) => Z.ESS.get(i)).filter(Boolean); const jetzt = Z.kameraJetzt(); if (!jetzt) return;
    if (!pk.length || pk.length > 3) return Z.fliegen(Z.V(CX - 10, 66, CZ + 92), Z.V(CX - 10, 2, CZ + 2));
    const m = pk.reduce((a, p) => a.add(p), Z.V(0, 0, 0)).multiplyScalar(1 / pk.length); const d = Z.V(m.x - CX, 0, m.z - CZ); const l = d.length(); if (l > 0.5) d.multiplyScalar(1 / l); else d.set(0, 0, 1);
    Z.fliegen(Z.V(m.x * 0.5 + CX * 0.5 - 8, 44, CZ + 70), Z.V(m.x * 0.5 + CX * 0.5 - 8, 4, m.z * 0.4 + CZ * 0.6));
  }
  function starten(titel, schritte) { LAUF = { titel, schritte }; lz = 0; auto = true; zugPos = null; UI.dataset.spielt = "1"; schrittZeigen(); }
  function beenden() { LAUF = null; clearTimeout(timer); fxLeeren(); Z.fokusFest(null); delete UI.dataset.spielt; kamera(null); zeichneWahl(); }

  // ---------- surface : « Was willst du sehen? » ----------
  let tab = "stoerung";
  const LEGENDE = [["g-stunde", "Stunde"], ["g-zug", "Ablauf"], ["g-signal", "Signal"], ["g-blitz", "Störung"], ["g-karte", "Entscheidung"], ["g-hand", "Zwilling handelt"], ["g-puls", "Hier hakt es"], ["g-grau", "nicht gemessen"], ["g-punkt", "noch nicht programmiert"]];
  function oberflaeche() {
    const b = document.querySelector("#zs-buehne"); if (!b || b.querySelector(".es-ui")) return;
    UI = document.createElement("div"); UI.className = "es-ui"; b.appendChild(UI);
    UI.addEventListener("click", (e) => {
      const t = e.target.closest("button"); if (!t) return; e.stopPropagation(); const d = t.dataset;
      if (d.tab) { tab = d.tab; return zeichneWahl(); }
      if (d.ev) { const ev = A.stadt().konzept.ereignisse.find((x) => x.id === d.ev); return starten(`Störung · ${ev.t}`, stoerungSchritte(ev)); }
      if (d.abl) { const a = A.ablaeufe().find((x) => x.id === d.abl); return starten("Ablauf", ablaufSchritte(a, true)); }
      if (d.kette) return starten("Der Zwilling handelt", ketteSchritte(d.kette, true));
      if (d.stunden !== undefined) return starten("Die Stunden", stundenSchritte());
      if (d.sp === "zu") return beenden();
      if (d.sp === "weiter") { auto = false; lz = Math.min(LAUF.schritte.length - 1, lz + 1); return schrittZeigen(); }
      if (d.sp === "zurueck") { auto = false; lz = Math.max(0, lz - 1); return schrittZeigen(); }
      if (d.sp === "auto") { auto = !auto; return schrittZeigen(); }
      if (d.stadt !== undefined) return ganzeStadt(true);
    });
    zeichneWahl(); ganzeStadt(false);
  }
  function zeichneWahl() {
    if (!UI) return; const ev = A.stadt().konzept.ereignisse, K = A.ketten();
    const name = (id) => { const i = schichtInfo(id); return (i && i.name) || id; };
    const liste = tab === "stoerung" ? ev.map((x) => `<button data-ev="${esc(x.id)}">${esc(x.t)}</button>`).join("")
      : tab === "ablauf" ? A.ablaeufe().map((a) => `<button data-abl="${esc(a.id)}">${esc(name(`abl.${a.id}`))}</button>`).join("")
      : tab === "zwilling" ? K.map((x) => `<button data-kette="${esc(x.code)}">${esc(name(`kette.${x.code}`).replace(/^Kette · /, ""))}</button>`).join("")
      : `<button data-stunden>Wie die Stunden fahren und wo es hakt</button>`;
    const TABS = [["stoerung", "Eine Störung", `${ev.length}`], ["ablauf", "Ein Ablauf", `${A.ablaeufe().length}`], ["zwilling", "Der Zwilling handelt", `${K.length}`], ["stunden", "Die Stunden", ""]];
    UI.innerHTML = `<div class="es-wahl" role="group" aria-label="Was willst du sehen?"><div class="es-kopf"><b>Was willst du sehen?</b><button class="es-stadt" data-stadt>Ganze Stadt</button></div>
<div class="es-tabs">${TABS.map(([k, t, n]) => `<button data-tab="${k}" aria-pressed="${tab === k}">${t}${n ? `<small>${n}</small>` : ""}</button>`).join("")}</div>
<div class="es-liste">${liste}</div>
<div class="es-leg">${LEGENDE.map(([c, t]) => `<span><i class="${c}"></i>${t}</span>`).join("")}</div></div>`;
  }
  function zeichneSpiel() {
    if (!UI || !LAUF) return; const st = LAUF.schritte[lz], n = LAUF.schritte.length;
    UI.innerHTML = `<div class="es-spiel" role="group" aria-label="${esc(LAUF.titel)}" aria-live="polite"><div class="es-kopf"><span>${esc(LAUF.titel)} · ${lz + 1} / ${n}</span><button data-sp="zu" aria-label="Schließen">×</button></div>
<b>${esc(st.titel)}</b><p>${esc(st.text)}</p>${st.gestrichelt ? `<p class="es-ng">noch nicht programmiert</p>` : ""}
<div class="es-fort"><i style="width:${((lz + 1) / n) * 100}%"></i></div>
<div class="es-knoepfe"><button data-sp="zurueck" ${lz === 0 ? "disabled" : ""}>Zurück</button><button data-sp="auto" aria-pressed="${auto}">${auto ? "Pause" : "Abspielen"}</button><button data-sp="weiter" class="haupt" ${lz === n - 1 ? "disabled" : ""}>Weiter</button></div></div>`;
  }
  // bascule : la ville essentielle (défaut) ↔ la ville entière
  function ganzeStadt(ganz) {
    const rahmen = document.querySelector(".zw-buehne"); if (ganz) { if (LAUF) { LAUF = null; clearTimeout(timer); fxLeeren(); } Z.fokusFest(null); if (UI) delete UI.dataset.spielt; }
    if (!ganz && Z.rundgangAus) Z.rundgangAus();
    Z.essenz(!ganz); if (rahmen) rahmen.dataset.essenz = ganz ? "0" : "1";
    if (ganz) { Z.zoom(1); if (Z.rundgang) Z.rundgang(); if (UI) UI.innerHTML = `<button class="es-zurueck" data-essenzAn>Zurück zur einfachen Stadt</button>`; const b = UI && UI.querySelector("button"); if (b) b.addEventListener("click", (e) => { e.stopPropagation(); ganzeStadt(false); }); }
    else { zeichneWahl(); Z.fliegen(Z.V(CX - 10, 66, CZ + 92), Z.V(CX - 10, 2, CZ + 2)); }
  }

  Z.schicht({
    name: "essenz", plaetze, bauen,
    info(id) { return null; },   // les vrais ids : les couches kern / kette répondent
  });
})();
