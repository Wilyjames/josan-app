// Planspiel 1215 · Stadt 3D — la page (agent E, avenant V9) : la phrase « d'un regard », les tuiles, la scène, le plan 2D,
// la frise du temps, et les gestes du concept vivant v3 :
//  · §F, clic en deux temps : 1er clic = la caméra s'approche, l'élément montre sa vie intérieure (schicht.innen), tout ce
//    qui lui est relié s'allume (bezug), le reste s'estompe ; le bouton doré « Öffnen » montre l'écran existant (route +
//    composant, rien n'est exécuté) ou « Kein Zugriff ». Échap / clic dans le vide = un niveau en arrière (pile).
//  · clic droit / appui long / Maj+F10 / touche Menü : « Warum? », « Und wenn? », « Verlauf ».
//  · §C, les 10 Ebenen ; §A, jour / soir, Blick (Leitstand, Mein Zwilling, Regler), les 4 vitesses.
//  · ch. 5 : aperçu d'impact (survol prolongé d'un levier) et bande Zwilling dans l'infobulle (état, prévision, meilleure action,
//    chiffre, source, heure). Rien n'est calculé ici : chiffres = adaptateur + registre.
(() => {
  const A = window.PlanspielAdapter, Z = window.ZS, esc = Z.esc;

  // ---- les 10 Ebenen (§C) : les 4 premières allumées par défaut ----
  const EBENEN = [["kette", "Kette & Bedingungen"], ["ablaeufe", "Abläufe"], ["signale", "Signale & Störungen"], ["verteilung", "Verteilung"], ["autonomie", "Autonomie"],
    ["fristen", "Fristen"], ["organe", "Organe & Anschlüsse"], ["module", "Module"], ["lernen", "Lernen"], ["umsetzung", "Umsetzung"]];
  const EB_NAMEN = new Set(EBENEN.map((e) => e[0]));
  // Ebene d'un id sans `info().ebene` : premier préfixe qui correspond (vérifiés dans les couches le 15.12).
  // null = toujours visible (le centre : la tour du Zwilling, son anneau, ses tableaux ; les Wechselwirkungen, déjà réglées par Netz/Abhängigkeiten).
  const PRAEFIX = [
    [/^rk\.lernen/, "lernen"],
    [/^(zw\.|rk\.|faehig\.|regler\.|kachel\.|motor\.|soll\.|sicht\.|plan\.|ww\.)/, null],
    [/^(g\d|bed\.|bs\.|luecke|lv$|beobachter\.)/, "kette"],
    [/^(abl\.|dossier\.|zug|kette\.|fn\.|weiche\.|auf\.|start\.|esk|blk|netz)/, "ablaeufe"],
    [/^(sig\.|ev\.|blitz|stoer)/, "signale"],
    [/^(prof\.|ver\.|karte|ziel\.|hebel\.|aus)/, "verteilung"],
    [/^(aut\.|auto\.|hand|kat)/, "autonomie"],
    [/^(frist|glocke|frische\.|totzeit\.)/, "fristen"],
    [/^(org\.|as\.|br\.|anschl|uw\.)/, "organe"],
    [/^(ber\.|mod\.|verh\.|schalter)/, "module"],
    [/^(zeit\.|lernen)/, "lernen"],
    [/^(schritt\.|schutz\.|phase\.|korr\.|audit\.|boulevard)/, "umsetzung"],
  ];
  const ZOOM = [[1, "Unternehmen", "Monat"], [2, "Projekt", "Woche"], [3, "Profil", "Tag"], [4, "Schicht", "Stunde"]];
  const BLICKE_STD = [["leitstand", "Leitstand"], ["mein", "Mein Zwilling"], ["regler", "Regler"]];
  // la couche zeit (agent D) peut ajouter « einstellung » (la page de réglage, ch. 15) dans ZS.BLICKE
  const blicke = () => (Z.BLICKE && Z.BLICKE.einstellung ? [...BLICKE_STD, ["einstellung", "Einstellung"]] : BLICKE_STD);
  const PLAN = [["plan.stunde", "Die Stunde"], ["plan.organisation", "Die Organisation"], ["plan.dinge", "Die Dinge"]];
  const GRAMMATIK = [["g-stunde", "goldenes Licht = eine Stunde"], ["g-zug", "Zug = ein Vorgang"], ["g-signal", "Licht steigt zum Turm = ein Signal"], ["g-blitz", "blauer Blitz = eine Störung"],
    ["g-karte", "fliegende Karte = Entscheidung an ein Profil"], ["g-hand", "goldene Hand = der Zwilling handelt selbst"], ["g-puls", "pulsierender Bahnhof = hier hakt es"],
    ["g-trans", "durchsichtig = geschätzt"], ["g-punkt", "gestrichelt = im Konzept, noch nicht programmiert"], ["g-grau", "grau = nicht gemessen · Lohn ohne Link"], ["g-schloss", "Schloss = Schutz, nicht umkehrbar"], ["g-schalter", "Schalter = hinter einem Schlüssel"]];
  const STANDARD_PROFIL = "Geschäftsführung";

  const S = { modus: "3d", sel: null, stapel: [], stufe: 1, blick: null, profil: STANDARD_PROFIL, plan: null, ansicht: "netz", szen: 0, schritt: -1, spielt: false,
    ebenen: new Set(EBENEN.slice(0, 4).map((e) => e[0])), offen: false, geste: null, menu: null, pop: null, vorschau: null, tag: null };
  let app, timer = null, gesteTimer = [];
  const ctx = () => ({ A, S, ZS: Z });

  // ---- lecture des couches ----
  function bezug(id) {
    const s = new Set([id]);
    for (const sch of Z.SCHICHTEN) if (sch.bezug) { try { (sch.bezug(id, ctx()) || []).forEach((x) => s.add(x)); } catch (e) { console.error(sch.name, e); } }
    return s;
  }
  // Écarts entre le concept v3 et le code (décision REPRISE : le code fait foi) — un repère discret « Konzept: … » sur l'élément.
  // La liste est aussi dans PRUEFUNG.md § Abweichungen.
  const ABWEICHUNG = {
    "anschl.1": "Konzept: gestrichelt (zwei getrennte Welten). Im Code verbunden (zustand.js), deshalb voll gezeichnet.",
    "zeit.montag": "Konzept: um 05:43 eine einzige Karte. Im Code eine Ausnahme mit 2–3 Optionen.",
    "sicht.leitstand": "Konzept: eine Meldung ohne Aktion wird nicht gezeigt. Im Code bleibt sie sichtbar, mit „In die Aufgabenliste“.",
  };
  const BEREICH_ABW = { Leitung: "Konzept: „Wochenplan & Zentrale“. Im Code heißt der Bereich „Leitung“ (MODUL_KARTE).", Zwilling: "Konzept: der Bereich „Terrain“. Im Code gibt es den Bereich „Zwilling“; das Terrain steht als eigenes Viertel daneben." };
  function abweichung(id, r) {
    if (ABWEICHUNG[id]) return ABWEICHUNG[id];
    if (/^ber\.\d+$/.test(id) && r && r.name) { const k = Object.keys(BEREICH_ABW).find((n) => String(r.name).includes(n)); if (k) return BEREICH_ABW[k]; }
    return null;
  }
  function info(id) {
    let r = null; for (const sch of Z.SCHICHTEN) if (sch.info) { try { r = sch.info(id, ctx()); } catch (e) { console.error(sch.name, e); } if (r) break; }
    const ab = r && abweichung(id, r);
    if (ab && !r.abweichung) r = { ...r, abweichung: ab, fakten: [...(r.fakten || []), ["Konzept", ab.replace(/^Konzept: /, "")]] };
    return r;
  }
  // première couche qui répond ; une réponse [id] seule ne dit rien : la couche suivante répond
  function schichtFrage(fn, id) {
    for (const sch of Z.SCHICHTEN) if (typeof sch[fn] === "function") { try { const r = sch[fn](id, ctx()); if (r && (!Array.isArray(r) || r.some((x) => x !== id))) return r; } catch (e) { console.error(sch.name, fn, e); } }
    return null;
  }
  const name = (id) => { const i = info(id); return (i && i.name) || id; };
  const EB_CACHE = new Map();
  function ebeneVon(id) {
    if (EB_CACHE.has(id)) return EB_CACHE.get(id);
    const i = info(id); let e;
    if (i && Object.prototype.hasOwnProperty.call(i, "ebene")) e = EB_NAMEN.has(i.ebene) ? i.ebene : null;
    else { const t = PRAEFIX.find(([re]) => re.test(id)); e = t ? t[1] : null; }
    EB_CACHE.set(id, e); return e;
  }
  const sichtbar = (id) => { const e = ebeneVon(id); return !e || S.ebenen.has(e); };
  const hebelArtig = (id) => /^(hebel\.|kat\.regel|auto\.\d|regler\.)/.test(id) || /Hebel|Stellglied|Regler/i.test((info(id) || {}).art || "");

  // ---- droits (« Kein Zugriff ») : A.zugriff(rollen du registre, profil du Blick) — règle dans adapter.js ----
  function ziel(id) {
    const i = info(id) || {}, mo = A.motor(id) || i.motor || {};
    if (i.lohn || mo.lohn) return { art: "lohn" };
    if (i.programmiert === false) return { art: "punkt" };
    const o = i.oeffnen ? { schirm: i.oeffnen.label || mo.schirm, route: i.oeffnen.route || null, komponente: i.oeffnen.komponente || mo.komponente, rollen: i.oeffnen.rollen || mo.rollen }
      : mo.schirm ? { schirm: mo.schirm, route: mo.route, komponente: mo.komponente, rollen: mo.rollen } : null;
    if (!o) return { art: "kein" };
    return { art: "schirm", ...o, recht: A.zugriff(o.rollen, S.profil), datei: mo.datei || i.datei, funktion: mo.funktion || i.funktion };
  }

  // ---- la carte (le panneau de reprise, devenu discret) ----
  function goldZahlen(id, i, mo) {
    const ids = [...new Set([...(i.register || []), ...(mo.register || [])])]; if (!ids.length) return "";
    const z = ids.map((r) => A.goldwert(r)).filter(Boolean); if (!z.length) return "";
    return `<details class="zw-gold zs-gold"><summary><span class="zw-label">Zahlen im Register 1215</span> <b>${z.length}</b></summary>${z.map((g) => `<div><code>${esc(g.id)}</code> <b>${esc(g.ziel)}</b>${g.richtig ? "" : `<small class="zps-muted">Die App zeigt das heute noch anders · wird korrigiert (Korrektur ${esc(String(g.korr))})</small>`}<small>${esc(g.schirm)} · ${esc(g.periode || "")}</small></div>`).join("")}</details>`;
  }
  const kapitel = (i) => (i.kapitel && i.kapitel.length ? `Kapitel ${i.kapitel.map(esc).join(", ")}` : "");
  function oeffnenTeil(id) {
    const z = ziel(id);
    if (z.art === "lohn") return `<p class="zs-hinweis lohn">Lohn bleibt außen: grau, ohne Link.</p>`;
    if (z.art === "punkt") return "";
    if (z.art === "kein") return `<p class="zs-hinweis">Noch kein eigenes Fenster in der App.</p>`;
    if (!z.recht.ok) return `<div class="zs-oeffnen-zeile"><button class="zs-oeffnen" disabled aria-disabled="true">Kein Zugriff</button><small>Du siehst als <b>${esc(S.profil)}</b> · das Fenster ist für: ${esc(z.rollen || "—")}</small></div>`;
    const knopf = `<div class="zs-oeffnen-zeile"><button class="zs-oeffnen" data-oeffnen aria-expanded="${S.offen}">Öffnen</button><small>${esc(z.schirm)}</small></div>`;
    if (!S.offen) return knopf;
    return `${knopf}<div class="zs-schirm" role="region" aria-label="Fenster der App"><span class="zw-label">Öffnet in der App</span><b>${esc(z.schirm)}</b>${z.route ? `<code>${esc(z.route)}</code>` : `<small>ohne eigene Adresse: im Fenster oben</small>`}${z.komponente ? `<code>${esc(z.komponente)}</code>` : ""}
<small>für: ${esc(z.rollen || "nach den Rechten der App")}</small><small>Rechnet: <code>${esc(z.datei || "—")}</code> ${esc(z.funktion || "")}</small><em>In der Maquette wird nichts ausgeführt: hier steht nur, welches Fenster sich öffnet.</em></div>`;
  }
  function gesteTeil() {
    const g = S.geste; if (!g) return "";
    if (g.art === "warum") return `<div class="zs-geste"><span class="zw-label">Warum?</span>${g.ersatz ? `<p>Diese Schicht nennt noch keinen Weg der Ursachen. Es leuchtet, was dazugehört.</p>` : `<p class="zs-pfad">${g.pfad.map((x, n) => `<button data-k="${esc(x)}" class="zs-pfad-k${n === 0 ? " an" : ""}">${esc(name(x))}</button>`).join('<span aria-hidden="true">←</span>')}</p><small>Der Weg leuchtet rückwärts, von der Wirkung zur Ursache.</small>`}</div>`;
    if (g.art === "undwenn") {
      const sim = g.sim ? A.motor(g.sim) : null, recht = sim ? A.zugriff(sim.rollen, S.profil) : null;
      return `<div class="zs-geste"><span class="zw-label">Und wenn?</span><p>${esc(g.text)}</p><small>Geisterstadt: ${g.n} Teile durchsichtig über der echten Stadt.</small>
${sim ? recht.ok ? `<div class="zs-oeffnen-zeile"><button class="zs-oeffnen" data-sim aria-expanded="${!!g.simOffen}">Im Simulator öffnen</button><small>${esc(sim.schirm)}</small></div>${g.simOffen ? `<div class="zs-schirm"><span class="zw-label">Öffnet in der App</span><b>${esc(sim.schirm)}</b>${sim.route ? `<code>${esc(sim.route)}</code>` : ""}${sim.komponente ? `<code>${esc(sim.komponente)}</code>` : ""}<em>„Übernehmen“ geschieht dort, im bestehenden Fenster. Hier wird nichts ausgeführt.</em></div>` : ""}`
        : `<div class="zs-oeffnen-zeile"><button class="zs-oeffnen" disabled>Kein Zugriff</button><small>Simulator für: ${esc(sim.rollen || "—")}</small></div>` : ""}</div>`;
    }
    if (g.art === "verlauf") return `<div class="zs-geste"><span class="zw-label">Verlauf</span>${g.liste.length ? `<ol class="zs-fries">${g.liste.map((v, n) => `<li><button data-vl="${n}" aria-pressed="${g.punkt === n}"><b>${esc(v.t || "")}</b><span>${esc(v.text || "")}</span></button></li>`).join("")}</ol>` : `<p>Noch kein Verlauf gelesen.</p>`}</div>`;
    return "";
  }
  function karte(id) {
    const i = info(id) || { name: id, art: "" }, mo = A.motor(id) || i.motor || {};
    const rel = [...bezug(id)].filter((x) => x !== id);
    const chip = (x) => { const ix = info(x) || {}; return ix.lohn ? `<span class="zw-chip lohn">${esc(ix.name || x)}</span>` : `<button class="zw-chip" data-k="${esc(x)}">${esc(ix.name || x)}</button>`; };
    const gruppen = {}; rel.forEach((x) => { const g = (info(x) || {}).gruppe || "Weitere"; (gruppen[g] = gruppen[g] || []).push(x); });
    const punkt = i.programmiert === false;
    const tiefe = S.stapel.length > 1 ? `<span class="zs-tiefe">${S.stapel.slice(0, -1).map((e) => esc(name(e.id))).join(" › ")} ›</span>` : "";
    return `<div class="zs-k-kopf"><div>${tiefe}<span class="zw-label">${esc(i.art || "")}</span><h3>${esc(i.name || id)}</h3></div><div class="zs-k-knoepfe"><button class="zs-rund" data-zurueck aria-label="Eine Ebene zurück (Esc)" title="Zurück (Esc)">←</button><button class="zs-rund" data-zu aria-label="Schließen">×</button></div></div>
${i.zustand ? `<span class="zw-pille z-${esc(i.zustand)}">${esc(i.zustandText || i.zustand)}</span>` : ""}
${punkt ? `<p class="zs-punkt">${esc(kapitel(i) || "Im Konzept")} · noch nicht programmiert</p>` : ""}
${i.satz ? `<p class="zs-satz-k">${esc(i.satz)}</p>` : ""}
${band(i)}
${(i.fakten || []).length ? `<dl class="zs-fakten">${(i.fakten || []).slice(0, 4).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>` : ""}
${goldZahlen(id, i, mo)}
${i.schluessel ? `<p class="zs-klein">Schlüssel: <code>${esc(i.schluessel)}</code></p>` : ""}
${oeffnenTeil(id)}
<div class="zs-gesten" role="group" aria-label="Fragen an das Element"><button data-geste="warum" aria-pressed="${S.geste?.art === "warum"}">Warum?</button><button data-geste="undwenn" aria-pressed="${S.geste?.art === "undwenn"}">Und wenn?</button><button data-geste="verlauf" aria-pressed="${S.geste?.art === "verlauf"}">Verlauf</button></div>
${gesteTeil()}
${rel.length ? `<details class="zs-dazu"><summary>Alles, was dazugehört · ${rel.length} leuchten in der Stadt</summary>${Object.entries(gruppen).map(([g, l]) => `<div class="zw-gruppe"><h4>${esc(g)} <span>${l.length}</span></h4><div class="zw-chips">${l.map(chip).join("")}</div></div>`).join("")}</details>` : ""}
${!punkt && kapitel(i) ? `<p class="zs-klein">${esc(kapitel(i))}</p>` : ""}`;
  }
  // bande Zwilling (ch. 5) : état, prévision, meilleure action — seulement quand la couche les fournit
  function band(i) {
    if (!i.prognose && !i.besteAktion) return "";
    return `<div class="zs-band">${i.prognose ? `<span><i>Prognose</i>${esc(i.prognose)}</span>` : ""}${i.besteAktion ? `<span><i>Beste Aktion</i>${esc(i.besteAktion)}</span>` : ""}</div>`;
  }


  // ---- visite guidée (« Rundgang ») : 6 étapes, chacune éclaire UNE partie de la ville avec une phrase courte ----
  const RUNDGANG = [
    { titel: "Das ist der Zwilling", text: "In der Mitte steht der Zwilling. Er sieht, was in der Firma passiert, und schlägt vor, was zu tun ist.", ids: () => ["zw.tuerme", ...pre("rk.")], ziel: "zw.tuerme", stufe: 2 },
    { titel: "Die Stunden fahren Bahn", text: "Jede bestellte Stunde fährt durch 7 Bahnhöfe: beauftragt, geplant, bestätigt, durchgeführt, nachgewiesen, freigegeben, abgerechnet.", ids: () => ["g1", "g2", "g3", "g4", "g5", "g6", "g7"], ziel: "g4", stufe: 2 },
    { titel: "Hier hakt es", text: () => `Am Bahnhof „Bestätigt“ bleiben diese Woche ${A.zahl(A.kette().luecke)} Std. hängen. Sie sind zu prüfen, noch nicht verloren.`, ids: () => ["g3", "luecke", "luecke.g3", ...pre("bed.")], ziel: "g3", stufe: 3 },
    { titel: "Wer handeln muss", text: "Der Zwilling schickt die Entscheidung an das richtige Profil, hier an die Einsatzleitung. Sie wählt, der Zwilling setzt um.", ids: () => ["prof.einsatzleiter", "g2", "g3", ...pre("karte.einsatzleiter")], ziel: "prof.einsatzleiter", stufe: 3 },
    { titel: "Die Abläufe", text: "Vorne laufen die Abläufe der Abteilungen wie Züge auf ihren Linien. Ein Signal startet sie, sie melden zurück.", ids: () => [...pre("abl."), ...pre("fn.")].slice(0, 90), ziel: null, punkt: [50, 0, 56], stufe: 2 },
    { titel: "Jetzt Sie", text: "Ziehen, zoomen, anklicken: jedes Element öffnet sich und zeigt, was dazugehört. Rechtsklick: Warum? · Und wenn? · Verlauf.", ids: () => null, ziel: null, stufe: 1 },
  ];
  const pre = (p) => [...Z.PLATZ.keys()].filter((k) => k.startsWith(p));
  let rgSchritt = 0;
  function rundgangZeigen() {
    const b = app.querySelector("#zs-buehne"); if (!b) return;
    let box = b.querySelector(".zs-rundgang");
    if (!box) { box = document.createElement("div"); box.className = "zs-rundgang"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Rundgang");
      box.addEventListener("click", (e) => { const t = e.target.closest("button"); if (!t) return; e.stopPropagation();
        if (t.dataset.rg === "weiter") rgSchritt = Math.min(RUNDGANG.length - 1, rgSchritt + 1); else if (t.dataset.rg === "zurueck") rgSchritt = Math.max(0, rgSchritt - 1); else if (t.dataset.rg === "zu") { box.hidden = true; S.licht = null; fokusNeu(); return; } else if (t.dataset.rg === "neu") rgSchritt = 0;
        rundgangSchritt(); });
      b.appendChild(box); }
    box.hidden = false; rundgangSchritt();
  }
  function rundgangSchritt() {
    const box = app.querySelector(".zs-rundgang"); if (!box) return; const st = RUNDGANG[rgSchritt], n = RUNDGANG.length;
    const text = typeof st.text === "function" ? st.text() : st.text;
    box.innerHTML = `<div class="zs-rg-kopf"><span>Rundgang · ${rgSchritt + 1} / ${n}</span><button data-rg="zu" aria-label="Rundgang schließen">×</button></div><b>${esc(st.titel)}</b><p>${esc(text)}</p>
<div class="zs-rg-punkte">${RUNDGANG.map((_, i) => `<i class="${i === rgSchritt ? "an" : ""}"></i>`).join("")}</div>
<div class="zs-rg-knoepfe">${rgSchritt > 0 ? `<button data-rg="zurueck">Zurück</button>` : "<span></span>"}${rgSchritt < n - 1 ? `<button data-rg="weiter" class="haupt">Weiter</button>` : `<button data-rg="neu">Von vorn</button>`}</div>`;
    const ids = st.ids(); S.licht = ids && ids.length ? ids.filter((x) => Z.wo(x) || Z.OBJ.has(x)) : null; fokusNeu();
    if (S.modus === "3d") { const p = st.ziel ? Z.wo(st.ziel) : st.punkt ? Z.V(...st.punkt) : null; S.stufe = st.stufe; Z.zoom(st.stufe, p); }
  }
  // ---- focus de la ville selon l'état ----
  function fokusNeu() {
    if (S.vorschau) return Z.fokus([...bezug(S.vorschau)]);
    if (S.geste && S.geste.licht) return Z.fokus(S.geste.licht);
    if (S.sel) return Z.fokus([...bezug(S.sel)]);
    if (S.licht) return Z.fokus(S.licht);
    Z.fokus(null);
  }
  function gesteStopp() { gesteTimer.forEach(clearTimeout); gesteTimer = []; if (S.geste) { S.geste = null; Z.effekte(null); Z.geist(null); } }

  // ---- §F : navigation en deux temps, avec une pile ----
  function oeffne(id, { kamera = true } = {}) {
    if (!id || id === S.sel) return;
    stoppeZeit(); gesteStopp(); menuZu();
    S.stapel.push({ id, kam: Z.kameraJetzt() }); S.offen = false;
    if (S.blick === "mein" && /^prof\./.test(id)) { const p = A.profilName(id.slice(5)); if (p) S.profil = p; }
    anwenden(kamera);
  }
  function anwenden(kamera) {
    const top = S.stapel[S.stapel.length - 1]; S.sel = top ? top.id : null;
    if (S.sel) { if (S.modus === "3d") { Z.innen(S.sel); const ka = +((info(S.sel) || {}).kameraAbstand) || 0, breit = app.clientWidth > 960 ? 0.3 : 0;   // large écran : la carte est à gauche, l'élément va à droite
      if (kamera && Z.innenRahmen(ka, breit)) { /* caméra devant la vie intérieure */ } else if (kamera && Z.wo(S.sel)) { const p = Z.wo(S.sel), d = Math.max(ka, p.y > 8 ? 30 : 20); Z.zoom(3, Z.V(p.x - breit * d, 0, p.z), d); } } }   // info().kameraAbstand = distance minimale (ex. la tour)
    else Z.innen(null);
    fokusNeu(); karteZeigen(); teilNeu();
  }
  function zurueck() {
    if (S.menu) return menuZu(true);
    if (S.pop) { S.pop = null; return teilNeu(); }
    if (S.geste) { gesteStopp(); fokusNeu(); return karteZeigen(); }
    if (S.offen) { S.offen = false; return karteZeigen(); }
    const e = S.stapel.pop(); if (!e) return;
    if (e.kam && S.modus === "3d") Z.fliegen(e.kam.pos, e.kam.ziel);
    anwenden(false);
  }
  function allesZu() {
    gesteStopp(); menuZu(); const erst = S.stapel[0]; S.stapel = []; S.offen = false;
    if (erst && erst.kam && S.modus === "3d") Z.fliegen(erst.kam.pos, erst.kam.ziel);
    anwenden(false);
  }

  // ---- gestes du menu ----
  function geste(art, id) {
    id = id || S.sel; if (!id) return;
    if (id !== S.sel) oeffne(id);
    gesteStopp(); menuZu();
    if (art === "warum") {
      const pfad = schichtFrage("warum", id), ersatz = !pfad;
      const weg = ersatz ? [id, ...[...bezug(id)].filter((x) => x !== id && Z.wo(x)).slice(0, 8)] : [id, ...pfad.filter((x) => x !== id)];
      S.geste = { art, pfad: weg, ersatz, licht: ersatz ? [...bezug(id)] : [weg[0]] };
      const effekt = (n) => ersatz ? weg.slice(1).map((x) => ({ art: "rueck", von: id, nach: x })) : weg.slice(1, n).map((x, j) => ({ art: "rueck", von: weg[j], nach: x })).concat(n >= weg.length ? [{ art: "signal", von: weg[weg.length - 1] }] : []);
      const schritt = (n) => { if (!S.geste || S.geste.art !== "warum") return; if (!ersatz) S.geste.licht = weg.slice(0, n); fokusNeu(); Z.effekte(effekt(n)); };
      if (ersatz || Z.ruhig() || Z.gedrosselt()) schritt(weg.length);
      else for (let n = 1; n <= weg.length; n += 1) gesteTimer.push(setTimeout(() => schritt(n), (n - 1) * 750));
    } else if (art === "undwenn") {
      const r = schichtFrage("undWenn", id);
      const ids = (r && r.ids && r.ids.length) ? [id, ...r.ids] : [...bezug(id)];
      const n = S.modus === "3d" ? Z.geist(ids) : 0;
      S.geste = { art, licht: ids, n, text: (r && r.text) || "Noch kein eigenes „Und wenn?“ für dieses Element: der Geist zeigt alles, was dazugehört.", sim: (r && r.simulator) || "uw.kopie" };
      fokusNeu();
    } else if (art === "verlauf") {
      const l = schichtFrage("verlauf", id) || [];
      S.geste = { art, liste: Array.isArray(l) ? l : [], punkt: null, licht: null }; fokusNeu();
    }
    karteZeigen();
  }

  // ---- menu clic droit / appui long / clavier ----
  function menuAuf(id, x, y) {
    if (!id) return menuZu();
    S.menu = { id, x, y, quelle: document.activeElement }; teilMenu();
    const erst = app.querySelector(".zs-menu [role=menuitem]"); if (erst) erst.focus();
  }
  function menuZu(fokusZurueck) { if (!S.menu) return; const q = S.menu.quelle; S.menu = null; teilMenu(); if (fokusZurueck && q && q.focus && document.body.contains(q)) q.focus(); }
  function teilMenu() {
    const m = app.querySelector("#zs-menu"); if (!m) return;
    if (!S.menu) { m.hidden = true; m.innerHTML = ""; return; }
    const r = app.querySelector(".zw-buehne").getBoundingClientRect();
    const x = Math.max(8, Math.min(S.menu.x - r.left, r.width - 200)), y = Math.max(8, Math.min(S.menu.y - r.top, r.height - 170));
    m.hidden = false; m.style.transform = `translate(${x}px, ${y}px)`;
    m.innerHTML = `<span class="zw-label">${esc(name(S.menu.id))}</span><button role="menuitem" data-mg="warum">Warum?<small>der Weg der Ursachen</small></button><button role="menuitem" data-mg="undwenn">Und wenn?<small>die Geisterstadt, dann der Simulator</small></button><button role="menuitem" data-mg="verlauf">Verlauf<small>der Faden des Objekts</small></button>`;
  }

  // ---- temps ----
  const szen = () => Z.SZENARIEN[S.szen] || null;
  function zeitAnwenden() {
    const sz = szen(); if (!sz || S.schritt < 0) { S.licht = null; Z.effekte(null); fokusNeu(); return; }
    const st = sz.schritte[S.schritt]; S.licht = st.licht || null; fokusNeu(); Z.effekte(st.effekte || []);
  }
  function stoppeZeit() { if (S.schritt >= 0 || S.spielt) { S.schritt = -1; S.spielt = false; S.licht = null; spielen(); Z.effekte(null); } }
  function Zeitleiste() {
    const sz = szen(); if (!sz) return "";
    const n = sz.schritte.length, akt = sz.schritte[S.schritt];
    return `<section class="zw-zeit" aria-label="Zeitleiste"><div class="zw-zeit-kopf"><div class="zw-seg" role="group" aria-label="Ablauf">${Z.SZENARIEN.map((s, i) => `<button data-szen="${i}" aria-pressed="${S.szen === i}">${esc(s.titel)}</button>`).join("")}</div>
<button class="zw-spiel" data-spiel aria-pressed="${S.spielt}">${S.spielt ? "Anhalten" : "Abspielen"}</button><span class="zw-erf">Übungswelt · erfunden</span></div>
<div class="zw-spur"><input type="range" min="-1" max="${n - 1}" step="1" value="${S.schritt}" data-regler aria-label="Zeit" aria-valuetext="${akt ? esc(akt.t) : "jetzt"}">
<div class="zw-ticks">${sz.schritte.map((s, i) => `<button data-schritt="${i}" class="${i === S.schritt ? "an" : i < S.schritt ? "war" : ""}" style="left:${((i + 1) / n) * 100}%">${esc(s.t)}</button>`).join("")}</div></div>
<p class="zw-zeit-text" aria-live="polite">${akt ? `<b>${esc(akt.t)}</b> ${esc(akt.text)}` : "Ziehen oder Abspielen: die Stadt zeigt, was wann wo geschieht."}</p></section>`;
  }
  function spielen() {
    clearInterval(timer); timer = null; if (!S.spielt) return;
    timer = setInterval(() => { const sz = szen(); if (!sz) return; S.schritt += 1; if (S.schritt >= sz.schritte.length) { S.schritt = -1; S.spielt = false; spielen(); } zeitAnwenden(); teilNeu(); }, 2800);
  }

  // ---- page ----
  function satz() {
    const k = A.kette(), g = A.glied(k.engpass), bed = A.bedingungen().reduce((a, b) => a + (b.key === "kraftstoff" ? 0 : b.offen), 0);
    return `Diese Woche sind <b>${A.zahl(k.luecke)} Std.</b> zu prüfen · es hakt bei <em>${esc(g.label)}</em> · ${bed} offene Fälle halten Stunden fest`;
  }
  function kopf() {
    const k = A.kette(), g = A.glied(k.engpass), bed = A.bedingungen().reduce((a, b) => a + (b.key === "kraftstoff" ? 0 : b.offen), 0);
    return `<header class="zw-kopf"><div><span class="zw-label">Digitaler Zwilling · Planspiel</span><h1>Die Stadt des Zwillings</h1>
<p>Der ganze Zwilling, so wie er programmiert ist, als eine Stadt mit Bahn. Ein Klick öffnet ein Element in der Stadt, „Öffnen“ zeigt das Fenster der App. Rechtsklick oder lange drücken: Warum? · Und wenn? · Verlauf.</p></div>
<div class="zw-kz"><div><span>Stunden zu prüfen</span><b>${A.zahl(k.luecke)} Std.</b></div><div><span>Hier hakt es</span><b>${k.engpass} · ${esc(g.label)}</b></div><div><span>Offene Fälle</span><b>${bed}</b></div><div><span>Heute selbst erledigt</span><b class="zps-muted">nicht gemessen</b></div></div></header>`;
  }
  function steuer() {
    return `<div class="zw-steuer"><div class="zw-seg" role="group" aria-label="Plan">${PLAN.map(([k, t]) => `<button data-plan="${k}" aria-pressed="${S.plan === k}">${t}</button>`).join("")}</div>
<div class="zw-seg" role="group" aria-label="Darstellung"><button data-modus="3d" aria-pressed="${S.modus === "3d"}">3D-Stadt</button><button data-modus="plan" aria-pressed="${S.modus === "plan"}">Stadtplan</button></div>
<div class="zw-seg" role="group" aria-label="Ansicht"><button data-ansicht="netz" aria-pressed="${S.ansicht === "netz"}">Netz</button><button data-ansicht="abh" aria-pressed="${S.ansicht === "abh"}">Abhängigkeiten</button></div></div>`;
  }
  const tempo = (n) => (Z.TEMPO && Z.TEMPO[n - 1]) || null;   // couche zeit (agent D) : { kamera(), titel(), totzeit() }
  function zoomKnoepfe() {
    const warte = (n) => { try { const w = tempo(n) && tempo(n).totzeit && tempo(n).totzeit(); return w ? ` · bis zur Messung: ${w}` : ""; } catch (e) { return ""; } };
    return ZOOM.map(([n, t, u], i) => `${i ? `<span class="zs-soll" aria-hidden="true" title="gibt den Soll nach unten weiter">↓ Soll</span>` : ""}<button data-zoom="${n}" aria-pressed="${S.stufe === n}" aria-label="${t}, Takt: ${u}" title="${esc(`Takt: ${u}${warte(n)}`)}"><b>${t}</b><small>${u}</small></button>`).join("");
  }
  const tagJetzt = () => false;   // un seul décor (graphite) : la propriétaire ne veut ni crème ni or
  function ecke() {
    const offen = S.pop;
    return `<div class="zs-ecke-k"><button class="zs-eck" data-pop="blick" aria-expanded="${offen === "blick"}" aria-controls="zs-pop">Blick${S.blick ? `: <b>${esc((blicke().find((b) => b[0] === S.blick) || [0, S.blick])[1])}</b>` : ""}</button>
<button class="zs-eck" data-pop="ebenen" aria-expanded="${offen === "ebenen"}" aria-controls="zs-pop">Ebenen <b>${S.ebenen.size}/10</b></button>
</div>
${offen ? `<div class="zs-pop" id="zs-pop" role="group" aria-label="${offen === "blick" ? "Blick" : "Ebenen"}">${offen === "blick"
      ? `${blicke().map(([k, t]) => `<button data-blick="${k}" aria-pressed="${S.blick === k}">${t}</button>`).join("")}<small>Du siehst als: <b>${esc(S.profil)}</b></small>`
      : `${EBENEN.map(([k, t]) => `<button data-ebene="${k}" aria-pressed="${S.ebenen.has(k)}">${t}</button>`).join("")}<div class="zs-pop-fuss"><button data-ebene="*alle">Alle</button><button data-ebene="*standard">Die ersten 4</button></div>`}</div>` : ""}`;
  }

  // ---- plan 2D de secours : vue de dessus de tous les ids placés ; les noms ne se chevauchent pas ----
  const PX = 13, QUARTIER = [["kern", "Der Zwilling", 0, 0, 100, 16], ["kette", "Die Kette der Stunde · Bedingungen · Profile", 0, 16, 100, 26], ["netz", "Das Netz · Bereiche · Phasen", 0, 43, 100, 27]];
  const WICHTIG = /^(g\d$|zw\.tuerme|rk\.|kat$|prof\.|fn\.|bed\.|bs\.|ber\.)/;
  function planSvg() {
    const an = S.sel ? bezug(S.sel) : S.licht ? new Set(S.licht) : null;
    const pts = [...Z.PLATZ.entries()].filter(([id]) => !id.startsWith("_"));   // tous les ids placés restent dans le plan ; Ebene éteinte = masqué (classe eb-aus)
    const W = 112 * PX, H = 80 * PX, X = (x) => (x + 6) * PX, Y = (z) => (z + 6) * PX;
    let s = `<svg class="zs-plan-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Stadtplan des Zwillings, von oben: ${pts.length} Elemente">`;
    QUARTIER.forEach(([k, t, x, z, w, d]) => { s += `<rect class="pq pq-${k}" x="${X(x)}" y="${Y(z)}" width="${w * PX}" height="${d * PX}" rx="14"/><text class="pq-t" x="${X(x) + 12}" y="${Y(z) + 24}">${esc(t)}</text>`; });
    const boxen = QUARTIER.map(([, t, x, z]) => [X(x) + 8, Y(z) + 6, X(x) + 16 + t.length * 10, Y(z) + 30]);
    const frei = (b) => !boxen.some((c) => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]);
    const punkte = pts.map(([id, p]) => ({ id, p, i: info(id) || {}, r: WICHTIG.test(id) ? 7 : 3.6, an: sichtbar(id) }));
    punkte.filter((q) => q.an).forEach(({ p, r }) => boxen.push([X(p.x) - r, Y(p.z) - r, X(p.x) + r, Y(p.z) + r]));
    const texte = new Map();
    punkte.filter((q) => q.r > 5 && q.an).sort((a, b) => (/^g\d/.test(a.id) ? 0 : 1) - (/^g\d/.test(b.id) ? 0 : 1)).forEach((q) => {
      const t = String(q.i.name || q.id), w = Math.min(t.length, 26) * 7.6, cx = X(q.p.x), cy = Y(q.p.z);
      for (const [dx, dy, anker] of [[0, -q.r - 6, "middle"], [0, q.r + 15, "middle"], [q.r + 4, 4, "start"], [-q.r - 4, 4, "end"]]) {
        const x0 = anker === "middle" ? cx + dx - w / 2 : anker === "start" ? cx + dx : cx + dx - w, b = [x0, cy + dy - 12, x0 + w, cy + dy + 3];
        if (b[0] < 0 || b[2] > W || !frei(b)) continue;
        boxen.push(b); texte.set(q.id, `<text x="${(cx + dx).toFixed(1)}" y="${(cy + dy).toFixed(1)}" text-anchor="${anker}">${esc(t.length > 26 ? t.slice(0, 25) + "…" : t)}</text>`); break;
      }
    });
    punkte.forEach(({ id, p, i, r, an: da }) => {
      const aus = (an && !an.has(id) ? " aus" : "") + (da ? "" : " eb-aus"), lohn = i.lohn ? " lohn" : "", punkt = i.programmiert === false ? " punkt" : "";
      s += `<g class="pp${aus}${lohn}${punkt} z-${esc(i.zustand || "x")}" ${i.lohn ? 'aria-disabled="true"' : `data-k="${esc(id)}"`} tabindex="${da ? 0 : -1}" ${da ? "" : 'aria-hidden="true" '}role="button" aria-label="${esc(i.name || id)}${i.satz ? ": " + esc(i.satz) : ""}"><circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.z).toFixed(1)}" r="${r}"/>${texte.get(id) || ""}</g>`;
    });
    return s + `</svg>`;
  }
  function planZeigen() {
    const plan = app.querySelector("#zs-plan"), b = app.querySelector("#zs-buehne"); if (!plan) return;
    plan.hidden = S.modus !== "plan"; b.hidden = S.modus === "plan";
    if (S.modus === "plan") { Z.plaetzeSammeln(ctx()); plan.innerHTML = planSvg() + `<p class="zs-plan-hinweis">Stadtplan von oben: jedes Element der Stadt, anklickbar und mit der Tastatur erreichbar. Mit dem Finger verschieben, mit zwei Fingern vergrößern.</p>`; }
  }

  // ---- infobulle = bande Zwilling (ch. 5) : état, prévision, meilleure action ; le chiffre, sa source, son heure ----
  let tip = null, tipId = null, vorschauT = null;
  function tipZeigen(id, x, y, lohn, host) {
    if (!tip) return; if (!id) { tip.classList.remove("an"); tipId = null; return; }
    if (tip.parentNode !== host) host.appendChild(tip);
    if (id !== tipId) {
      const i = info(id) || { name: id }, mo = A.motor(id) || {}; tipId = id;
      const quelle = typeof i.quelle === "string" ? i.quelle : mo.schirm || null, stand = typeof i.stand === "string" && /\d/.test(i.stand) ? i.stand : A.welt().stand;
      const f = (i.fakten || []).slice(0, 2);
      tip.innerHTML = `<span class="zw-label">${esc(i.art || "")}</span><b>${esc(i.name || id)}</b>${i.zustand ? `<span class="zw-pille z-${esc(i.zustand)}">${esc(i.zustandText || i.zustand)}</span>` : ""}<p>${esc(i.satz || "")}</p>
${i.prognose ? `<small class="zs-t-band"><i>Prognose</i> ${esc(i.prognose)}</small>` : ""}${i.besteAktion ? `<small class="zs-t-band"><i>Beste Aktion</i> ${esc(i.besteAktion)}</small>` : ""}
${matrix(id)}${f.map(([a, b]) => `<small>${esc(a)}: <b>${esc(b)}</b></small>`).join("")}${f.length || i.zustand ? `<small class="zs-t-quelle">${quelle ? `aus: ${esc(quelle)} · ` : ""}Stand ${esc(stand)}</small>` : ""}
<em>${lohn || i.lohn ? "Lohn bleibt außen: ohne Link" : i.programmiert === false ? "gestrichelt · noch nicht programmiert" : hebelArtig(id) ? "Kurz warten: was er bewegt, leuchtet · Klick: öffnen" : "Klick: öffnen · Rechtsklick / lange drücken: Warum? · Und wenn? · Verlauf"}</em>`;
    }
    const r = host.getBoundingClientRect(); const lx = Math.min(x - r.left + 16, r.width - 300), ly = Math.min(y - r.top + 16, r.height - 190);
    tip.style.transform = `translate(${Math.max(8, lx)}px, ${Math.max(8, ly)}px)`; tip.classList.add("an");
  }
  // zoom Unternehmen, sur un bâtiment : la ligne de la matrice du ch. 15 (titulaire compté, Vertretung, objectifs, niveau)
  function matrix(id) {
    if (S.stufe !== 1 || !/^prof\./.test(id) || !Z.matrixZeile) return "";
    let z = null; try { z = Z.matrixZeile(id.slice(5)); } catch (e) { z = null; } if (!z) return "";
    return `<small class="zs-t-band"><i>Träger</i> ${esc(z.traeger)}</small><small class="zs-t-band"><i>Vertretung</i> ${esc(z.vertretung)}</small><small class="zs-t-band"><i>Ziele</i> ${esc(z.ziele)} · messbar ${esc(z.messbar)} · ${esc(z.stufe)}</small>`;
  }
  // aperçu d'impact : survol prolongé (≈ 0,7 s) d'un levier → ce qu'il touche s'éclaire, sans rien changer
  function vorschau(id) {
    clearTimeout(vorschauT);
    if (!id || !hebelArtig(id) || S.geste) { if (S.vorschau) { S.vorschau = null; fokusNeu(); } return; }
    if (S.vorschau === id) return;
    vorschauT = setTimeout(() => { S.vorschau = id; fokusNeu(); }, Z.ruhig() ? 0 : 700);
  }

  function seite() {
    app.innerHTML = `<div class="zw">${kopf()}${steuer()}
<div class="zw-buehne" data-szene="${tagJetzt() ? "tag" : "nacht"}"><div class="zs-plan" id="zs-plan" hidden></div><div class="zs-buehne" id="zs-buehne"><div class="zs-blick"><span class="zs-satz">${satz()}</span></div><div class="zs-zoom" role="group" aria-label="Vier Geschwindigkeiten">${zoomKnoepfe()}</div><span class="zs-hilfe">Ziehen: drehen · Rad oder zwei Finger: zoomen · Klick: öffnen · Esc: zurück</span></div>
<div class="zs-ecke" id="zs-ecke">${ecke()}</div><div class="zs-menu" id="zs-menu" role="menu" aria-label="Fragen" hidden></div>
<aside class="zs-karte" id="zs-karte" aria-live="polite" aria-label="Das gewählte Element" hidden></aside></div>
<div id="zs-zeit">${Zeitleiste()}</div>
<section class="zw-abt"><span class="zw-label">Die Sprache der Stadt</span><ul class="zs-grammatik">${GRAMMATIK.map(([c, t]) => `<li><i class="${c}"></i>${t}</li>`).join("")}</ul></section>
<footer class="zw-fuss"><span>Zahlen: ${esc(A.welt().name)}, ${esc(A.welt().kw)}, gerechnet mit den echten Motoren.</span><span>Im Code: 72 Module · ${A.schalter().gesamt} Schalter <em>(Konzept: 73 / 1017)</em></span><span>Lohn bleibt außen: grau, ohne Link. Personen werden gezählt, nie genannt.</span></footer></div>`;
  }
  function karteZeigen() {
    const k = app.querySelector("#zs-karte"); if (!k) return;
    const fokusDrin = k.contains(document.activeElement);
    k.hidden = !S.sel; k.innerHTML = S.sel ? karte(S.sel) : "";
    if (fokusDrin && S.sel) { const b = k.querySelector("[data-oeffnen],[data-zurueck]"); if (b) b.focus(); }
  }
  function teilNeu() {
    app.querySelector("#zs-zeit").innerHTML = Zeitleiste();
    const e = app.querySelector("#zs-ecke"); if (e) { const fokusId = document.activeElement && e.contains(document.activeElement) ? (document.activeElement.dataset.ebene || document.activeElement.dataset.blick || document.activeElement.dataset.pop || (document.activeElement.hasAttribute("data-tagnacht") ? "tn" : null)) : null;
      e.innerHTML = ecke(); if (fokusId) { const b = e.querySelector(`[data-ebene="${fokusId}"],[data-blick="${fokusId}"],[data-pop="${fokusId}"]`) || (fokusId === "tn" ? e.querySelector("[data-tagnacht]") : null); if (b) b.focus(); } }
    const bu = app.querySelector(".zw-buehne"); if (bu) bu.dataset.szene = tagJetzt() ? "tag" : "nacht";
    app.querySelectorAll("[data-zoom]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.zoom === S.stufe)));
    app.querySelectorAll("[data-plan]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.plan === S.plan)));
    app.querySelectorAll("[data-ansicht]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ansicht === S.ansicht)));
    app.querySelectorAll("[data-modus]").forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.modus === S.modus)); if (b.dataset.modus === "3d") b.disabled = !S.webgl; });
    if (S.modus === "plan") { const plan = app.querySelector("#zs-plan"); if (plan) { const sv = plan.querySelector("svg"); if (sv) sv.outerHTML = planSvg(); } }
  }
  function ebenenAnwenden() { Z.ebenen((k) => sichtbar(k)); }
  function themaAnwenden() { Z.thema(tagJetzt()); teilNeu(); }
  function blickSetzen(b) {
    gesteStopp(); menuZu(); S.stapel = []; S.offen = false; S.plan = null; stoppeZeit();
    S.blick = S.blick === b ? null : b;
    if (!S.blick) { S.profil = STANDARD_PROFIL; anwenden(false); if (S.modus === "3d") { S.stufe = 1; Z.zoom(1); } return; }
    const d = Z.blick(S.blick) || {};
    S.profil = d.profil || STANDARD_PROFIL;
    if (d.kamera && S.modus === "3d") Z.fliegen(d.kamera.pos, d.kamera.ziel);
    const sid = d.sichtId || "sicht." + S.blick;
    S.stapel.push({ id: sid, kam: null });
    anwenden(false);
    if (d.ids && d.ids.length) Z.fokus([sid, ...d.ids]);
  }

  function klick(e) {
    const t = e.target.closest("[data-k],[data-modus],[data-zoom],[data-blick],[data-plan],[data-ansicht],[data-szen],[data-schritt],[data-spiel],[data-zu],[data-zurueck],[data-oeffnen],[data-geste],[data-sim],[data-vl],[data-mg],[data-pop],[data-ebene],[data-tagnacht]");
    if (e.target.closest(".zs-labels")) return;   // la scène 3D : kern.js s'en charge (Z.pick, Z.menu)
    if (S.menu && !(t && t.dataset.mg)) menuZu();
    if (S.pop && !e.target.closest(".zs-ecke")) { S.pop = null; teilNeu(); }
    if (!t || !app.contains(t)) return;
    const d = t.dataset;
    if (d.mg) { const id = S.menu && S.menu.id; menuZu(); return geste(d.mg, id); }
    if (d.modus) { if (d.modus === "3d" && !S.webgl) return; S.modus = d.modus; if (S.modus === "3d" && !app.querySelector(".zs-gl")) { Z.thema(tagJetzt()); Z.aufbauen(app.querySelector("#zs-buehne"), ctx()); Z.ansicht(S.ansicht); ebenenAnwenden(); } planZeigen(); if (S.sel && S.modus === "3d") Z.innen(S.sel); fokusNeu(); return teilNeu(); }
    if (d.zu !== undefined) return allesZu();
    if (d.zurueck !== undefined) return zurueck();
    if (d.oeffnen !== undefined) { S.offen = !S.offen; return karteZeigen(); }
    if (d.geste) return S.geste && S.geste.art === d.geste ? (gesteStopp(), fokusNeu(), karteZeigen()) : geste(d.geste);
    if (d.sim !== undefined) { if (S.geste) S.geste.simOffen = !S.geste.simOffen; return karteZeigen(); }
    if (d.vl) { const g = S.geste; if (!g) return; g.punkt = +d.vl; const v = g.liste[g.punkt]; g.licht = v && v.ids && v.ids.length ? [S.sel, ...v.ids] : null; fokusNeu(); return karteZeigen(); }
    if (d.k) return oeffne(d.k);
    if (d.pop) { S.pop = S.pop === d.pop ? null : d.pop; teilNeu(); const b = app.querySelector("#zs-pop button"); if (b) b.focus(); return; }
    if (d.ebene) { if (d.ebene === "*alle") EBENEN.forEach(([k]) => S.ebenen.add(k)); else if (d.ebene === "*standard") S.ebenen = new Set(EBENEN.slice(0, 4).map((x) => x[0])); else S.ebenen.has(d.ebene) ? S.ebenen.delete(d.ebene) : S.ebenen.add(d.ebene); ebenenAnwenden(); return teilNeu(); }
    if (d.tagnacht !== undefined) { S.tag = !tagJetzt(); document.documentElement.dataset.theme = S.tag ? "light" : "dark"; return themaAnwenden(); }
    if (d.blick) { S.pop = null; return blickSetzen(d.blick); }
    if (d.zoom) { S.stufe = +d.zoom; const tp = tempo(S.stufe); let k = null; if (!S.sel && tp && tp.kamera) { try { k = tp.kamera(); } catch (er) { k = null; } }
      if (k) Z.fliegen(k.pos, k.ziel); else Z.zoom(S.stufe, S.sel ? Z.wo(S.sel) : null); return teilNeu(); }
    if (d.plan) { const neu = S.plan === d.plan ? null : d.plan; allesZu(); S.plan = neu; if (neu) oeffne(neu, { kamera: false }); return teilNeu(); }
    if (d.ansicht) { S.ansicht = d.ansicht; Z.ansicht(S.ansicht); return teilNeu(); }
    if (d.szen) { allesZu(); S.szen = +d.szen; S.schritt = 0; zeitAnwenden(); return teilNeu(); }
    if (d.schritt) { allesZu(); S.schritt = +d.schritt; zeitAnwenden(); return teilNeu(); }
    if (d.spiel !== undefined) { if (S.sel) allesZu(); S.spielt = !S.spielt; if (S.spielt && S.schritt < 0) S.schritt = 0; zeitAnwenden(); spielen(); return teilNeu(); }
  }
  function tasten(e) {
    const el = e.target.closest && e.target.closest(".pp[data-k], .zs-lab[data-k]");
    if (S.menu && e.target.closest && e.target.closest(".zs-menu")) {
      const items = [...app.querySelectorAll(".zs-menu [role=menuitem]")], n = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); items[(n + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus(); return; }
      if (e.key === "Tab") { menuZu(true); return; }
    }
    if (e.key === "Escape") { if (S.menu || S.pop || S.geste || S.offen || S.stapel.length) { e.preventDefault(); zurueck(); } return; }
    if (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) {
      const id = el ? el.dataset.k : S.sel; if (!id) return; e.preventDefault();
      const r = (el || app.querySelector("#zs-karte")).getBoundingClientRect(); menuAuf(id, r.left + 12, r.bottom - 4); return;
    }
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); const id = el.dataset.k; if (id === S.sel) { if (ziel(id).art === "schirm") { S.offen = true; karteZeigen(); const b = app.querySelector("#zs-karte [data-oeffnen]"); if (b) b.focus(); } } else oeffne(id, { kamera: S.modus === "3d" }); }
  }

  async function start() {
    app = document.getElementById("app");
    try {
      await A.laden(); seite();
      Z.pick((id, lohn) => { if (S.menu) return menuZu(); if (S.pop) { S.pop = null; return teilNeu(); } if (lohn) return; if (id) oeffne(id); else zurueck(); });
      Z.menu((id, x, y) => menuAuf(id, x, y));
      // défaut : la 3D dès que WebGL existe et que l'appareil ne demande pas l'immobilité (aussi au téléphone, au doigt) ;
      // sinon le plan 2D. Le bouton « 3D-Stadt / Stadtplan » change à tout moment.
      { const m = Z.SZENARIEN.findIndex((x) => x.id === "montag"); if (m >= 0) S.szen = m; }   // ▶ = le lundi matin (ch. 16), pris par son id
      S.webgl = Z.webgl(); S.modus = !S.webgl || Z.ruhig() ? "plan" : "3d";
      Z.thema(tagJetzt());
      if (S.modus === "3d") { Z.aufbauen(app.querySelector("#zs-buehne"), ctx()); Z.ansicht(S.ansicht); ebenenAnwenden(); }
      Z.rundgang = () => { if (S.modus === "3d") rundgangZeigen(); };
      Z.rundgangAus = () => { const b = app.querySelector(".zs-rundgang"); if (b) b.hidden = true; S.licht = null; };
      planZeigen(); teilNeu();
      tip = document.createElement("div"); tip.className = "zs-tip"; tip.setAttribute("role", "tooltip");
      Z.hover((id, x, y, lohn) => { tipZeigen(id, x, y, lohn, app.querySelector("#zs-buehne")); vorschau(id); });
      Z.fps(() => { const h = app.querySelector(".zs-hilfe"); if (h) h.textContent = "Bewegung angehalten, damit die Stadt flüssig bleibt."; });
      if (window.matchMedia) { const mq = window.matchMedia("(prefers-color-scheme: dark)"); const f = () => { if (S.tag == null) themaAnwenden(); }; if (mq.addEventListener) mq.addEventListener("change", f); }
    } catch (e) { console.error(e); app.innerHTML = `<p class="zs-fehler">Die Stadt konnte nicht geladen werden: ${esc(e.message)}</p>`; }
    app.addEventListener("click", klick);
    app.addEventListener("input", (e) => { if (e.target.matches("[data-regler]")) { allesZu(); S.schritt = +e.target.value; zeitAnwenden(); teilNeu(); const r = app.querySelector("[data-regler]"); if (r) r.focus(); } });
    document.addEventListener("keydown", tasten);
    const host = () => (S.modus === "plan" ? app.querySelector("#zs-plan") : app.querySelector("#zs-buehne"));
    app.addEventListener("focusin", (e) => { const el = e.target.closest && e.target.closest(".pp[data-k], .pp[aria-disabled], .zs-lab[data-k]"); if (!el) return; const r = el.getBoundingClientRect(); tipZeigen(el.dataset.k || null, r.right, r.top, el.classList.contains("lohn"), host()); vorschau(el.dataset.k || null); });
    app.addEventListener("focusout", (e) => { if (e.target.closest && e.target.closest(".pp, .zs-lab")) { tipZeigen(null); vorschau(null); } });
    app.addEventListener("pointerover", (e) => { const el = e.target.closest && e.target.closest(".pp[data-k]"); if (el) { tipZeigen(el.dataset.k, e.clientX, e.clientY, false, host()); vorschau(el.dataset.k); } });
    app.addEventListener("pointerout", (e) => { if (e.target.closest && e.target.closest(".pp")) { tipZeigen(null); vorschau(null); } });
    // plan 2D : appui long au doigt et clic droit ouvrent aussi le menu
    let lang = null;
    app.addEventListener("pointerdown", (e) => { const el = e.target.closest && e.target.closest(".pp[data-k]"); if (!el) return; if (e.pointerType === "touch") { tipZeigen(el.dataset.k, e.clientX, e.clientY, false, host()); clearTimeout(lang); const x = e.clientX, y = e.clientY; lang = setTimeout(() => { el.dataset.lang = "1"; menuAuf(el.dataset.k, x, y); }, 500); } });
    ["pointerup", "pointercancel", "pointermove"].forEach((t) => app.addEventListener(t, (e) => { if (t !== "pointermove" || e.pointerType !== "touch" || e.movementX * e.movementX + e.movementY * e.movementY > 16) clearTimeout(lang); }));
    app.addEventListener("click", (e) => { const el = e.target.closest && e.target.closest(".pp[data-lang]"); if (el) { delete el.dataset.lang; e.stopImmediatePropagation(); } }, true);
    app.addEventListener("contextmenu", (e) => { const el = e.target.closest && e.target.closest(".pp[data-k]"); if (el) { e.preventDefault(); menuAuf(el.dataset.k, e.clientX, e.clientY); } });
  }
  start();
})();
