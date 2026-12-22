// ============================================================
//  Planspiel 1215 · V19 — LA PAGE : la ville, et tout ce qui se branche dessus.
//  En bas, cinq questions : Überblick · Was läuft? · Mein Platz · Was wäre, wenn? · Einstellen. En haut : « Ich bin … » et « Alles finden ».
//  Un clic sur un bâtiment : la ville trace ses liens réels (le bâtiment devient un schéma) et sa fiche s'ouvre à côté (p4).
//  Un clic sur une maison : la fiche de l'élément, ou de la ligne du catalogue, qu'elle représente.
//  Les histoires (p5) se jouent sur la ville. Les réglages s'essaient d'abord (Probe), puis se gardent dans le « Motor der Übung » (p2) ;
//  l'effet est calculé par le vrai moteur de l'app (ZS_ECHT). Rien n'est écrit en production. La paie reste grise.
// ============================================================
(async () => {
  // dans l'app : window.PL_WURZEL (le conteneur) et window.PL_APP = { profil, name } — le profil vient de la connexion, jamais d'un choix
  const PL = window.PL, app = window.PL_WURZEL || document.getElementById("app"), esc = (s) => PL.esc(s), APP = window.PL_APP || null;
  const SP = "planspiel-seite-1215";
  const merkLesen = () => { try { return JSON.parse(localStorage.getItem(SP) || "{}") || {}; } catch (e) { return {}; } };
  const merken = (o) => { try { localStorage.setItem(SP, JSON.stringify(Object.assign(merkLesen(), o))); } catch (e) { /* ohne Speicher */ } };
  app.innerHTML = `<div class="pl${APP ? " pl-in-app" : ""}"${APP && PL.design ? ' data-pl-design="premium"' : ""}${APP && PL.textFix && PL.textFix() ? " data-pl-fix" : ""}><header class="pl-kopf">${APP ? `<div class="pl-titel"><small class="pl-eyebrow">Mein Zwilling · Planspiel</small><b>Dein Betrieb als Stadt</b><span class="pl-du"></span></div>` : `<div class="pl-marke"><i>Z</i></div>
<div class="pl-titel"><b>Der Zwilling als Stadt</b><span>Oben denkt der Zwilling · am Fluss arbeitet das Büro · auf der Insel macht der Mitarbeiter die Stunde · die Bahn ist der Weg der Stunde</span></div>`}
<div class="pl-werk">${APP ? "" : `<button class="pl-wk ich" data-auf="ich" aria-haspopup="dialog"></button>`}<button class="pl-wk finden" data-auf="finden" aria-haspopup="dialog" aria-label="Alles finden"></button>
<span class="pl-wk-g"><button class="pl-wk rund" data-z="aus" aria-label="Kleiner">−</button><button class="pl-wk rund" data-z="ein" aria-label="Größer">+</button><button class="pl-wk breit" data-z="ganz">Ganze Stadt</button></span>${APP ? `<button class="pl-wk voll" data-z="voll" aria-pressed="false" aria-label="Vollbild" title="Vollbild"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>Vollbild</span></button>` : ""}</div></header>
<main class="pl-buehne">
<section class="pl-start" hidden></section>
<details class="pl-zeichen"><summary>Zeichen</summary><ul></ul></details>
<div class="pl-tipp" hidden></div>
<aside class="pl-seite" hidden><button class="pl-griff" data-griff="1" aria-label="Karte kleiner oder größer"><i></i></button><div class="pl-blatt"></div><div class="pl-frage" hidden></div></aside>
<section class="pl-spiel" hidden aria-live="polite"></section>
<nav class="pl-fragen" aria-label="Fünf Fragen an die Stadt"></nav>
<div class="pl-sagen" hidden role="status"></div>
<div class="pl-karte" id="pl-buehne"></div>
<div class="pl-decke" hidden></div></main></div>`;
  const $ = (q) => app.querySelector(q);
  try {
    await PL.start(); const M = PL.motor, A = PL.A; M.start();
    const K = PL.karte, B = PL.blatt, S = PL.spiel;
    const wurzel = $(".pl"), buehne = $(".pl-buehne"), tipp = $(".pl-tipp"), seite = $(".pl-seite"), blattEl = $(".pl-blatt"), frageEl = $(".pl-frage"), spielEl = $(".pl-spiel"), fragenEl = $(".pl-fragen"), sagenEl = $(".pl-sagen"), decke = $(".pl-decke"), startEl = $(".pl-start"), zeichen = $(".pl-zeichen");
    let EINS = "", FRAGE = null, ICH = (APP && APP.profil) || merkLesen().ich || "chefin", OFFEN = new Set(), DAUER = null, SUCHE = "", FINDEN = "", INDEX = null, sagenT = null, VON_KARTE = false;
    const hat = (p) => !!p && PL.ORT.has(`prof.${p}`), offenKarte = () => !!B.id() || B.zeile() != null;
    if (APP) { if (!hat(ICH)) ICH = "chefin"; } else if (!hat(ICH) || ICH === "lohn") ICH = "chefin";
    M.rolle(ICH);
    K.bauen(document.getElementById("pl-buehne")); B.bauen(blattEl); S.bauen(spielEl);
    try { K.zuege(APP ? ((PL.appLeben && PL.appLeben()) || { zuege: [] }).zuege : S.dossiers()); } catch (e) { console.error(e); }   // HOTFIX 16.12 : dans l'app, les dossiers lus (jamais ceux de l'Übungswelt)

    // ---------- l'en-tête, les signes, les cinq questions ----------
    const kopfMalen = () => { if ($(".pl-wk.ich")) $(".pl-wk.ich").innerHTML = `${K.bild("person", 17)}<span>Ich bin: <b>${esc(PL.pname(ICH))}</b></span>`; if ($(".pl-du")) $(".pl-du").textContent = `Du bist ${PL.pname(ICH)} · aus deiner Anmeldung`; $(".pl-wk.finden").innerHTML = `${K.bild("lupe", 17)}<span>Alles finden</span>`; };
    zeichen.querySelector("ul").innerHTML = [
      ['<i class="z-licht"></i>', "<b>Goldenes Licht</b> · eine Stunde"], ['<i class="z-zug"></i>', "<b>Kleiner Zug</b> · ein Dossier: ein Ablauf unterwegs"], ['<i class="z-signal"></i>', "<b>Licht zum Turm</b> · ein Signal"],
      [`<i class="z-blitz">${K.bild("blitz", 18)}</i>`, "<b>Blauer Blitz</b> · eine Störung"], ['<i class="z-karte"></i>', "<b>Karte</b> · eine Entscheidung für ein Profil"], [`<i class="z-hand">${K.bild("hand", 15)}</i>`, "<b>Goldene Hand</b> · der Zwilling handelt selbst"],
      ['<i class="z-puls"></i>', "<b>Pulsierender Bahnhof</b> · hier hakt es"], ['<i class="z-bruecke"></i>', "<b>Brücke mit Schranke</b> · eine Bedingung: grün in Ordnung, gelb offen"],
      ['<i class="z-bogen"></i>', "<b>Bogen mit Pfeil</b> · eine Verbindung des gewählten Gebäudes"], ['<i class="z-probe"></i>', "<b>Violett</b> · eine Probe: nichts ist gespeichert"],
      ['<i class="z-haus"></i>', "<b>Haus mit Licht</b> · ein Baustein oder eine Zeile der App"], ['<i class="z-geist"></i>', "<b>Gestricheltes Haus</b> · geplant, noch nicht gebaut"], ['<i class="z-grau"></i>', "<b>Graues Haus</b> · Lohn: bleibt außen"],
    ].map(([i, t]) => `<li>${i}<span>${t}</span></li>`).join("");
    const FRAGEN = [["ueberblick", "Überblick", "Überblick", "stadt"], ["laeuft", "Was läuft?", "Läuft", "netz"], ["platz", "Mein Platz", "Mein Platz", "person"], ["wenn", "Was wäre, wenn?", "Wenn?", "org.sim"], ["stellen", "Einstellen", "Einstellen", "regler"]];
    // BAUSTELLEN 1218 (clé planspiel:baustellen_1218) : la question « Baustellen » (toutes les Baustellen, KW par KW) ; clé AUS : les cinq d'hier
    const fragenListe = () => (PL.appBaustellen && PL.appBaustellen() !== undefined ? [...FRAGEN.slice(0, 2), ["baustellen", "Baustellen", "Bau\u00ADstellen", "kran"], ...FRAGEN.slice(2)] : FRAGEN);
    const fragenMalen = () => { fragenEl.innerHTML = fragenListe().map(([k, t, kurz, b]) => `<button data-frage="${k}" aria-pressed="${FRAGE === k}" class="${FRAGE === k ? "an" : ""}">${K.bild(b, 18)}<span class="lang">${t}</span><span class="kurz">${kurz}</span></button>`).join(""); };
    function sagen(text, art) { sagenEl.textContent = text; sagenEl.className = `pl-sagen ${art || ""}`; sagenEl.hidden = false; clearTimeout(sagenT); sagenT = setTimeout(() => { sagenEl.hidden = true; }, 4600); }
    const startAus = () => { if (!startEl.hidden) { startEl.hidden = true; merken({ start: 1 }); } };

    // ---------- un bâtiment choisi devient un schéma : ses liens réels (lus dans le relevé et demandés au moteur) ----------
    const pz = (x) => `${PL.zahl(Math.round(x * 1000) / 10)} %`;
    function bezuegeVon(id) {
      const o = PL.ORT.get(id), L = [], k = M.ketteJetzt(), eng = k.engpass;
      const add = (von, nach, art, text, leise) => { if (von && nach && von !== nach && K.ORT[von] && K.ORT[nach] && !L.some((x) => x.von === von && x.nach === nach)) L.push({ von, nach, art, text: text || "", leise: !!leise }); };
      const maMit = () => PL.PROFILE.map((p) => [p, PL.austausch(p).vomMa.length]).filter((x) => x[1] > 0 && x[0] !== "lohn" && hat(x[0])).sort((a, b) => b[1] - a[1]).slice(0, 6);
      if (!o) { const h = PL.heim(id); [...new Set(PL.bezug(id).map((x) => K.ortVon(x)).filter((x) => x && x !== h))].slice(0, 8).forEach((x) => add(h, x, "bezug", "")); return L; }
      if (id === "prof.lohn") { add("g6", id, "bezug", "nur sichtbar", true); return L; }
      if (o.typ === "profil") { const pr = PL.profil(o.p), nach = {};
        pr.bahnhoefe.forEach((n) => add(id, `g${n}`, "haelt", `hält „${A.glied(n).label}“`));
        pr.bedingungen.forEach((b) => { const of = PL.bedOffen(b); add(id, `bed.${b.key}`, "liefert", of > 0 ? `liefert · ${of} offen` : "liefert"); });   // HOTFIX 19.12. : le compte lu, jamais daten.json (clé AN)
        A.ablaeufe().forEach((a) => { const w = PL.ablaufWeg(a); for (let n = 1; n < w.length; n += 1) if (w[n - 1].p === o.p && w[n].p && w[n].p !== o.p && w[n].p !== "lohn" && hat(w[n].p)) nach[w[n].p] = (nach[w[n].p] || 0) + 1; });
        Object.entries(nach).sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([q, n]) => add(id, `prof.${q}`, "dossier", `gibt weiter · ${n}`));
        const vm = PL.austausch(o.p).vomMa.length; if (vm) add("prof.mitarbeiter", id, "meldung", `${vm} Meldungen`);
        if (o.p === "chefin") add(id, "zw.tuerme", "ziel", "gibt das Ziel vor");
        add("org.vorschlag", id, "karte", "Vorschläge");
        if (pr.vertretung && hat(pr.vertretung) && pr.vertretung !== "lohn") add(id, `prof.${pr.vertretung}`, "vertritt", "Vertretung", true);
      } else if (o.typ === "bahnhof") { const n = o.n, g = k.glieder[n - 1];
        PL.PROFILE.filter((p) => hat(p) && PL.profil(p).bahnhoefe.includes(n)).forEach((p) => add(`prof.${p}`, id, p === "lohn" ? "bezug" : "haelt", p === "lohn" ? "Lohn · außen" : "hält", p === "lohn"));
        if (n === 3 || n === 4) add("prof.mitarbeiter", id, "haelt", n === 3 ? "bestätigt" : "arbeitet"); if (n === 4 || n === 5) add("prof.sakra", id, "haelt", n === 4 ? "meldet das Team" : "reicht den Nachweis ein");
        if (n > 1 && g.gemessen && g.verlust > 0) add(`g${n - 1}`, id, "fehlt", `${PL.zahl(g.verlust)} Std. fehlen`);
        add(id, "org.sinne", "misst", g.gemessen ? `gemessen · ${PL.std(g.ist)}` : "nicht gemessen", !g.gemessen);
        if (n > 1 && n !== 6 && g.zielAnteil != null) add("zw.tuerme", id, "ziel", `Ziel ${pz(g.zielAnteil)}`);
      } else if (id === "prof.mitarbeiter") {
        add(id, "g3", "haelt", "bestätigt die Schicht"); add(id, "g4", "haelt", "arbeitet"); add(id, "ort.kanal", "meldung", "meldet · fragt");
        maMit().forEach(([p, n]) => add(id, `prof.${p}`, "meldung", `${n}`));
        A.bedingungen().filter((b) => PL.bedOffen(b) > 0).forEach((b) => add(`bed.${b.key}`, id, "liefert", `${PL.bedOffen(b)} offen`));   // HOTFIX 19.12.
        add("org.stimme", id, "karte", "Josan spricht mit ihm");
      } else if (id === "prof.sakra") { add(id, "g4", "haelt", "meldet das Team"); add(id, "g5", "haelt", "reicht den Nachweis ein"); add(id, "prof.lnb", "dossier", "Nachweis"); add("prof.mitarbeiter", id, "bezug", "sein Team");
      } else if (id === "ort.kanal") { add("prof.mitarbeiter", id, "meldung", "meldet · fragt"); add("org.stimme", id, "karte", "Josan · Glocke"); maMit().forEach(([p, n]) => add(id, `prof.${p}`, "meldung", `${n}`));
      } else if (o.typ === "baustelle") { add("prof.mitarbeiter", id, "bezug", "arbeitet hier"); add("prof.sakra", id, "bezug", "meldet"); add(id, "g4", "haelt", "geleistete Stunden");
      } else if (o.typ === "bedingung") { const b = A.bedingungen().find((x) => x.key === o.key); if (b) { add(`prof.${b.profil}`, id, "liefert", "liefert"); add(id, "prof.mitarbeiter", "liefert", PL.bedOffen(b) == null ? "liefert" : PL.bedOffen(b) > 0 ? `${PL.bedOffen(b)} offen` : "in Ordnung"); add(id, "org.voraus", "misst", "28 Tage voraus"); }
      } else if (id === "bed.gleis") { A.bedingungen().forEach((b) => { const of = PL.bedOffen(b); add(`bed.${b.key}`, "org.voraus", "misst", of > 0 ? `${of} offen` : "", !(of > 0)); });   // HOTFIX 19.12.
      } else if (id === "rk.stoerung") { const G = new Set(), Bd = new Set(); A.stadt().konzept.ereignisse.forEach((e) => { (e.glieder || []).forEach((n) => G.add(n)); (e.bed || []).forEach((x) => Bd.add(x)); });
        [...G].sort().forEach((n) => add(id, `g${n}`, "stoerung", "trifft")); [...Bd].forEach((x) => add(id, `bed.${x}`, "stoerung", "", true)); add(id, "org.voraus", "stoerung", "Vorwarnung");
      } else if (id === "zw.tuerme") { add("prof.chefin", id, "ziel", "gibt das Ziel vor"); add("org.sinne", id, "misst", "Messung"); add(id, "org.vorschlag", "karte", "Vorschlag");
        k.glieder.forEach((g) => { if (g.nr > 1 && g.nr !== 6 && g.zielAnteil != null) add(id, `g${g.nr}`, "ziel", `Ziel ${pz(g.zielAnteil)}`, g.nr !== eng); });
      } else if (id === "org.sinne") { k.glieder.filter((g) => g.gemessen).forEach((g) => add(`g${g.nr}`, id, "misst", PL.std(g.ist))); add(id, "zw.tuerme", "kreis", "meldet dem Regler");
      } else if (id === "org.voraus") { A.bedingungen().filter((b) => PL.bedOffen(b) > 0).forEach((b) => add(`bed.${b.key}`, id, "misst", `${PL.bedOffen(b)} offen`));   // HOTFIX 19.12. add("rk.stoerung", id, "stoerung", "Vorwarnung"); add(id, "zw.tuerme", "kreis", "warnt vorher");
      } else if (id === "org.vorschlag") { const hp = eng == null ? null : A.glied(eng).profil; add("zw.tuerme", id, "kreis", "Abstand zum Ziel"); if (hp && hat(hp)) add(id, `prof.${hp}`, "karte", "Karte"); add(id, "org.haende", "kreis", "dann handeln");
      } else if (id === "org.sim") { add("zw.tuerme", id, "kreis", "probiert vorher aus"); add(id, "org.vorschlag", "kreis", "erst dann vorschlagen");
      } else if (id === "org.haende") { const hp = eng == null ? null : A.glied(eng).profil; add("org.vorschlag", id, "kreis", "Vorschlag"); if (hp && hat(hp)) add(id, `prof.${hp}`, "handelt", `Stufe ${M.selbstGlobal()} von 5`); add(id, "netz", "handelt", "startet Abläufe");
      } else if (id === "org.stimme") { add(id, "ort.kanal", "karte", "Glocke · Chat · Josan"); add("ort.kanal", "prof.mitarbeiter", "karte", "jeder seinen Teil"); add("org.haende", id, "kreis", "");
      } else if (id === "org.gedaechtnis") { add("g7", id, "misst", "was am Ende ankommt"); add(id, "zw.tuerme", "kreis", "lernt"); add("org.haende", id, "kreis", "was getan wurde", true);
      } else if (id === "netz") { add("org.sinne", id, "misst", "ein Signal startet"); add(id, "org.haende", "handelt", "gibt weiter"); S.dossiers().slice(0, 6).forEach((d) => add(id, d.ort, "dossier", "", true));
      } else if (id === "kat") { add(id, "org.stimme", "karte", "wer bekommt was"); add(id, "ort.kanal", "meldung", "");
      } else if (id === "ort.zeit") { add(id, "org.voraus", "misst", "28 Tage voraus"); add(id, "org.gedaechtnis", "kreis", "Rückblick", true);
      } else if (id === "ort.fenster") { add(id, "prof.mitarbeiter", "bezug", "Mitarbeiter-App"); add(id, "ort.kanal", "bezug", "");
      } else if (id === "ort.umsetzung") { add(id, "zw.tuerme", "bezug", "Schalter"); }
      return L;
    }
    const orteVon = (id, bz) => [...new Set([K.ortVon(id), ...bz.flatMap((b) => [b.von, b.nach])].filter(Boolean))];

    // ---------- ce que la ville montre pour une fiche ouverte, ou pour une des cinq questions ----------
    function fragenKarte() {
      if (S.aktiv() || offenKarte()) return;
      K.waehlen(null); K.bezuege(null); K.fokus(null); K.zustand({});
      if (EMPFANG) { if (buehne.getBoundingClientRect().width >= 700) K.ganz(); return; }   // téléphone : le cadrage ne bouge pas, ses étiquettes restent lisibles au-dessus de la fiche
      if (FRAGE === "platz") { const id = `prof.${ICH}`, bz = bezuegeVon(id), orte = orteVon(id, bz), a = S.anstehend(ICH), n = a.dran.length + a.karten.length + B.offenBei(ICH).length, eng = a.dran.some((d) => d.zustand === "eng");
        K.waehlen(id); K.bezuege(bz); K.fokus(orte); if (n) K.zustand({ [id]: [n === 1 ? "1 wartet auf dich" : `${n} warten auf dich`, eng ? "rot" : "gold"] }); K.zeigen(orte, { nurWennNoetig: true, kMax: 1.1, rand: 120 }); }
      else if (FRAGE === "laeuft") { const je = {}; S.dossiers().forEach((d) => { const o = K.ortVon(d.ort); if (!o) return; const x = (je[o] = je[o] || { n: 0, eng: 0 }); x.n += 1; if (d.zustand === "eng") x.eng += 1; });
        K.zustand(Object.fromEntries(Object.entries(je).map(([o, x]) => [o, [`${x.n} ${x.n === 1 ? "Dossier" : "Dossiers"}${x.eng ? ` · ${x.eng} blockiert` : ""}`, x.eng ? "rot" : "ok"]]))); }
      else if (FRAGE === "stellen") { const k = M.ketteJetzt(), Z = { "zw.tuerme": ["Gesamt-Ziel einstellen", "probe"], "org.haende": [`Stufe ${M.selbstGlobal()} von 5 einstellen`, "probe"], g6: ["Lohn · außen", "kommt"] };
        k.glieder.forEach((g) => { if (g.nr > 1 && g.nr !== 6 && g.zielAnteil != null) Z[`g${g.nr}`] = [`Ziel ${pz(g.zielAnteil)} einstellen`, "probe"]; }); K.zustand(Z); }
    }
    function karteFuer(id, zeile) {
      if (S.aktiv()) return;
      if (zeile != null) { const z = K.hausZeile(zeile), r = PL.kat()[zeile], von = z ? z.ort : "kat", wer = [...new Set((r.v || []).map((p) => (p === "cockpit" ? "chefin" : p)).filter(hat).map((p) => `prof.${p}`))].filter((x) => x !== von).slice(0, 8);
        const bz = wer.map((nach) => ({ von, nach, art: r.art === "entscheidung" ? "karte" : r.art === "meldung" ? "meldung" : "bezug", text: "" }));
        K.zustand({}); K.waehlen(null, z); K.bezuege(bz); K.fokus([von, ...wer]); return; }
      if (!id) { fragenKarte(); return; }
      if (/^bau\./.test(id)) { K.zustand({}); K.waehlen(id); K.bezuege([]); K.fokus(null); return; }   // BAUSTELLEN 1218 : une maison du quartier (clé AUS : aucun id « bau. »)
      const bz = bezuegeVon(id), orte = orteVon(id, bz);
      K.zustand({}); K.waehlen(id); K.bezuege(bz); K.fokus(orte);
      if (PL.ORT.has(id)) K.zeigen(orte, { nurWennNoetig: true, kMax: 1.15, rand: 120 });
    }
    const markenSetzen = () => { const je = new Map(); M.katalog().filter((s) => M.hat(s) && s.art !== "geste").forEach((s) => s.orte.forEach((o) => { if (o !== "prof.lohn") je.set(o, [...(je.get(o) || []), s]); }));
      Object.keys(K.ORT).forEach((o) => { const l = je.get(o); K.marke(o, !l ? null : l.length === 1 ? `${PL.kurz(PL.klar(l[0].n), 20)}: ${M.text(l[0], l[0].s)} → ${M.text(l[0], M.wert(l[0], l[0].k))}` : `${l.length} Einstellungen von dir geändert`); }); };

    // ---------- la place libre pour la ville (à côté de la fiche, au-dessus du lecteur) ----------
    // Tant que la caméra montre « la ville entière », elle se recadre dans la place qui reste : rien d'important ne passe sous un panneau.
    const LAYOUT_1219 = () => { try { return typeof window.PL_BLATT_LAYOUT_1219 === "function" && window.PL_BLATT_LAYOUT_1219() === true; } catch (e) { return false; } }; let EINS_RAF = 0, EINS_SOFORT = false, BLATT_RAF = 0, BLATT_PLAN = null; function einsatz(sofort) { if (LAYOUT_1219()) { EINS_SOFORT = EINS_SOFORT || !!sofort; if (!EINS_RAF) EINS_RAF = requestAnimationFrame(() => { EINS_RAF = 0; const s = EINS_SOFORT; EINS_SOFORT = false; if (wurzel.isConnected) einsatzMessen(s); }); return; } einsatzMessen(sofort); }   /* perf:planspiel_blatt_layout_1219 (AUS : einsatz mesure tout de suite, comme avant ; AN : les mesures de la place libre sont regroupées au prochain cadre, aucune mise en page forcée au milieu d'un rendu) */ function einsatzMessen(sofort) {
      const r = buehne.getBoundingClientRect(), schmal = r.width < 700, e = { l: 0, r: 0, o: 0, u: 0 }, nav = fragenEl.getBoundingClientRect();
      e.u = Math.max(0, r.bottom - nav.top) + 8;
      if (PL.design) { const k = $(".pl-kopf").getBoundingClientRect(); if (k.height > 0) e.o = Math.max(0, k.bottom - r.top) + 8; }   // DESIGN PREMIUM 1218 : l'en-tête flotte sur la ville
      if (!seite.hidden) { const s = seite.getBoundingClientRect(); if (schmal) e.u = Math.max(e.u, r.bottom - s.top); else e.r = r.right - s.left + 8; }
      if (!spielEl.hidden) e.u = Math.max(e.u, r.bottom - spielEl.getBoundingClientRect().top + 8);
      const alt = EINS; EINS = `${e.l}|${e.r}|${e.o}|${e.u}`; K.einsatz(e); if (K.istGanz() && alt !== EINS) K.rahmen(sofort ? 0 : undefined);
      if (PL.design && PL.designDecken) PL.designDecken();   // DESIGN PREMIUM 1218 : un panneau s'ouvre ou se ferme, la ville relit leurs cadres
    }
    function seiteZeigen(sofort) {
      const karte = offenKarte(), spielt = S.aktiv();
      frageEl.hidden = karte || !FRAGE; seite.hidden = spielt || (!karte && !FRAGE);
      wurzel.toggleAttribute("data-seite", !seite.hidden); wurzel.toggleAttribute("data-spielt", spielt); if (seite.hidden) seite.classList.remove("klein");
      einsatz(sofort);
    }

    // ---------- ouvrir une fiche ----------
    function oeffne(id, reiter, o) {
      if (!PL.info(id)) return; if (S.aktiv()) S.ende(); deckeZu(); startAus();
      const ort = PL.ORT.has(id), r = reiter || (!ort && S.zusatz(id) ? "passiert" : ort && FRAGE === "stellen" ? "stellen" : ort && FRAGE === "wenn" ? "wenn" : ort && FRAGE === "laeuft" ? "passiert" : "was");
      VON_KARTE = !!(o && o.vonKarte); B.oeffnen(id, r, o && o.blatt);
    }
    function oeffneZeile(n, vonKarte) { if (!PL.kat()[n]) return; if (S.aktiv()) S.ende(); deckeZu(); startAus(); VON_KARTE = !!vonKarte; B.zeileOeffnen(n); }
    function inSicht(z) { const p = K.zuSchirm(z.x, z.y - z.h / 2), r = buehne.getBoundingClientRect(), s = seite.hidden ? null : seite.getBoundingClientRect(), schmal = r.width < 700; return p.x > 30 && p.y > 30 && p.x < (s && !schmal ? s.left - r.left : r.width) - 30 && p.y < (s && schmal ? s.top - r.top : r.height) - 30; }
    PL.auf("blatt", (id, zeile) => { if (LAYOUT_1219()) { BLATT_PLAN = { id, zeile, vk: VON_KARTE }; VON_KARTE = false; seiteZeigen(); if (!BLATT_RAF) BLATT_RAF = requestAnimationFrame(() => { BLATT_RAF = 0; const b = BLATT_PLAN; BLATT_PLAN = null; if (!b || !wurzel.isConnected) return; karteFuer(b.id, b.zeile); const z = b.zeile != null ? K.hausZeile(b.zeile) : b.id && !PL.ORT.has(b.id) ? K.haus(b.id) : null; if (z && !b.vk && !inSicht(z)) K.hausZeigen(z); }); return; } seiteZeigen(); karteFuer(id, zeile); const z = zeile != null ? K.hausZeile(zeile) : id && !PL.ORT.has(id) ? K.haus(id) : null; if (z && !VON_KARTE && !inSicht(z)) K.hausZeigen(z); VON_KARTE = false; });   // perf:planspiel_blatt_layout_1219 : AN, la fiche est rendue et le panneau montré tout de suite ; la caméra (karteFuer, inSicht) suit au prochain cadre, une seule fois pour plusieurs fiches ouvertes dans le même cadre
    PL.auf("stand", () => { if (FRAGE && !offenKarte() && !S.aktiv()) frageMalen(); });
    PL.auf("geh", (id, reiter) => oeffne(id, reiter));
    PL.auf("haus", (ref) => { const m = /^kat:(\d+)$/.exec(String(ref)), z = m ? K.hausZeile(+m[1]) : K.haus(ref); if (z) K.hausZeigen(z); else sagen("Dieses Element hat kein eigenes Haus: es gehört zu einem Gebäude."); });
    PL.auf("sagen", (t, art) => sagen(t, art));
    PL.auf("gespeichert", (s, e) => { markenSetzen(); fragenKarte(); sagen(`Eingestellt: ${PL.klar(s.n)} · ${M.text(s, e.vorher)} → ${M.text(s, e.nachher)}. Die Stadt zeigt den neuen Stand.`, "gut"); });
    PL.auf("frage", (f) => frage(f, true));

    // ---------- les histoires ----------
    PL.auf("spiel", (kennung, von) => { deckeZu(); startAus(); DAUER = null; S.start(kennung, von || B.id() || null); });
    PL.auf("spielstart", () => { K.bezuege(null); K.waehlen(null); seiteZeigen(); });
    PL.auf("schritt", () => einsatz());
    PL.auf("spielende", () => { DAUER = null; seiteZeigen(); if (offenKarte()) karteFuer(B.id(), B.zeile()); else { if (FRAGE) frageMalen(); fragenKarte(); } });
    PL.auf("spielfertig", () => { setTimeout(() => { if (DAUER && S.aktiv() && S.lauf().dauer) dauerWeiter(); }, 300); });
    function dauerStart() {
      const st = S.ausloeser().filter((d) => d.wirkung === "startet" && !(d.schutz || []).includes("paie") && (A.ablaeufe().some((a) => a.id === d.nach) || (window.PL_APP && window.PL_APP.heute && window.PL_APP.heute.ersatz(d.nach)))), jeQ = {}; st.forEach((d) => { (jeQ[d.quelle] = jeQ[d.quelle] || []).push(d); });
      const reihen = ["glocke", "regel", "kalender", "ereignis", "kette", "ende", "schritt"].map((q) => jeQ[q] || []), liste = []; for (let n = 0; n < 4; n += 1) reihen.forEach((r) => { if (r[n]) liste.push(r[n].id); });
      if (!liste.length) { sagen("Dafür ist nichts verdrahtet.", "nein"); return; } startAus(); DAUER = { liste, i: 0 }; dauerWeiter();
    }
    function dauerWeiter() { const d = DAUER; if (!d) return; const id = d.liste[d.i % d.liste.length]; d.i += 1; if (!S.start(`dr:${id}`, null, { auto: true, dauer: true, tempo: 0.7 })) DAUER = null; else DAUER = d; }

    // ---------- les cinq questions : le contenu du panneau ----------
    const F = (schl, titel, n, inhalt, offen) => { const o = F.offen(schl, offen); return `<section class="pl-fach${o ? " offen" : ""}"><button class="pl-fach-k" data-fach="${esc(schl)}" aria-expanded="${o}"><span>${esc(titel)}</span>${n != null ? `<em>${esc(n)}</em>` : ""}<i></i></button>${o ? `<div class="pl-fach-i">${inhalt}</div>` : ""}</section>`; };
    F.offen = (schl, std) => OFFEN.has(schl) || (!!std && !OFFEN.has(`-${schl}`));
    const dossierZeile = (d) => `<button class="pl-z${d.zustand === "eng" ? " dringend" : ""}" data-geh="${esc(d.id)}"><span>${esc(d.name)}</span><em>${d.startName ? `Ablauf der ${esc(d.startName)} · ` : ""}Schritt ${d.nr} von ${d.von} · ${esc(PL.kurz(d.text, 30))}</em></button>`;
    const spielZeile = (s, t, u) => `<button class="pl-z spiel" data-spiel="${esc(s)}"><span>${esc(t)}</span><em>${esc(u)}</em></button>`;
    function ueberblick() {
      const k = M.ketteJetzt(), eng = k.engpass, e = k.glieder[eng - 1], sl = M.schleife(), offen = A.bedingungen().filter((b) => PL.bedOffen(b) > 0), ungelesen = A.bedingungen().filter((b) => PL.bedOffen(b) == null), D = S.dossiers(), w = A.welt(), T = [], n = K.haeuser().length, el = PL.ids().filter((id) => !PL.ORT.has(id)).length;
      T.push(`<p class="pl-satz">Dein Betrieb als Stadt: jede beauftragte Stunde fährt die Bahn entlang durch 7 Bahnhöfe. Der Zwilling misst, vergleicht mit dem Ziel, schlägt vor und handelt, so weit du es erlaubst.</p>`, B.kreisBlock(null));
      T.push(!e ? F("u1", "Hier hakt es", "nicht gelesen", `<p class="pl-hinweis">Der Engpass ist in der App nicht gelesen.</p><div class="pl-liste">${spielZeile("kreis", "Den Regelkreis ansehen", "Schritt für Schritt")}</div>`, true) : F("u1", "Hier hakt es", `Bahnhof ${eng}`, `<div class="pl-liste">${B.zeileKnopf(`g${eng}`, e.unterZiel > 0 ? `${PL.zahl(e.unterZiel)} Std. unter dem Ziel` : "ansehen")}</div>${sl && sl.hebel ? `<p class="pl-satz klein">Der Zwilling schlägt vor: <b>„${esc(sl.hebel.text)}“</b>. Die Karte geht an ${esc(PL.pname(sl.hebel.profil))}.</p>` : ""}<div class="pl-liste">${spielZeile("kreis", "Den Regelkreis ansehen", "Schritt für Schritt")}</div>`, true));
      T.push(F("u2", "Heute offen", offen.length ? `${offen.length} Bedingungen` : ungelesen.length ? "nicht gemessen" : "nichts", offen.length ? `<div class="pl-liste">${offen.map((b) => B.zeileKnopf(`bed.${b.key}`, `${PL.anzahl(PL.bedOffen(b), b.einheit)}`)).join("")}</div>` : ungelesen.length ? `<p class="pl-hinweis">Welche Bedingungen heute offen sind: nicht gemessen.</p>` : `<p class="pl-hinweis">Alle 8 Bedingungen sind in Ordnung.</p>`, true));
      const W = S.werIstDran();
      T.push(F("u3", "Wer ist gerade dran?", `${D.length} Dossiers`, `${W.map((w) => `<div class="pl-wer"><button class="pl-wer-k" ${w.p ? `data-geh="prof.${esc(w.p)}" data-reiter="passiert"` : "disabled"}><b>${esc(w.name)}</b><span class="pl-pille ${w.eng ? "hakt" : "wartet"}">${w.liste.length === 1 ? "1 Dossier" : `${w.liste.length} Dossiers`}${w.eng ? ` · ${w.eng} blockiert` : ""}</span></button><div class="pl-liste">${w.liste.map(dossierZeile).join("")}</div></div>`).join("")}<p class="pl-hinweis">Beispiele der Übungswelt (erfunden). Jeder kleine Zug steht vor dem Gebäude, bei dem das Dossier gerade wartet.</p>`, true));
      T.push(`<h4 class="pl-h4">Die Stadt verstehen</h4><div class="pl-liste">${spielZeile("tour", "So liest du die Stadt", "Rundgang")}${spielZeile("stunde", "Der Weg der Stunde", "die Bahn, Bahnhof für Bahnhof")}${spielZeile("kreis", "Der Regelkreis", "messen, vergleichen, handeln")}${spielZeile("profil:mitarbeiter", "Der Mitarbeiter in der Mitte", "er macht die Stunde")}</div>`);
      T.push(F("u4", "Was alles in der Stadt steht", `${PL.zahl(n)} Häuser`, `${B.dl([["Große Gebäude", `${PL.ORTE().length} Orte: Zwilling, Profile, Bahnhöfe, Brücken, Fundament`], ["Bausteine des Zwillings", `${PL.zahl(el)}, jeder hat ein Haus`], ["Zeilen des Katalogs", `${PL.zahl(PL.kat().length)}, jede hat ein Haus`], ["Einstellungen", `${PL.zahl(M.katalog().length)}, jede am Ort, an dem sie wirkt`], ["Abläufe", `${A.ablaeufe().length}, mit ${M.ausloeser().length} Auslösern`]])}${B.knopf("Alles finden", { auf: "finden" }, "leise")}`));
      T.push(`<p class="pl-hinweis">${w ? `${esc(w.name)} · ${esc(w.kw)} · Stand ${esc(w.stand)}. ` : "Gelesen in der App. "}${M.echt ? "Gerechnet mit den Funktionen der App." : "Die Zahlen rechnet die App."} Schalter: Stand Produktion ${esc(PL.schluesselStand || "nicht gelesen")}. Von hier wird nichts in den Betrieb geschrieben.</p>`);
      return ["Überblick", "Das Gesamtbild", T.join("")];
    }
    const laeuftF = () => ["Was läuft?", "Der Zwilling bei der Arbeit", `${B.knopf(`${K.bild("spiel", 16)} Zusehen: der Zwilling arbeitet von allein`, { lauf: "1" }, "haupt breit")}<p class="pl-hinweis">Du siehst nacheinander, was im Betrieb passieren kann. Wie weit der Zwilling allein geht, bestimmt die Stufe hier unten.</p>${S.laeuft(F)}`];
    function platzF() {
      const id = `prof.${ICH}`, i = PL.info(id);
      return ["Mein Platz", "Was bei mir passiert", `<div class="pl-ich" style="--f:${K.FARBE[ICH] || "#8FA6BC"}"><i></i><div><b>${esc(i.name)}</b><span>${esc(i.kurz || "")}</span></div>${(APP ? "" : B.knopf("ändern", { auf: "ich" }, "klein"))}</div>${B.dran(ICH)}<p class="pl-satz">${esc(i.satz)}</p><div class="pl-liste">${spielZeile(`profil:${ICH}`, "Meinen Platz in der Stadt zeigen", "Schritt für Schritt")}<button class="pl-z" data-geh="${esc(id)}" data-reiter="stellen"><span>${M.darfStellen() ? "Was ich hier einstellen kann" : "Was hier eingestellt ist"}</span><em>${M.fuer(id).length} Einstellungen</em></button></div>${B.passiert(id, i, { ohneDran: true })}`];
    }
    function wennF() {
      const ev = A.stadt().konzept.ereignisse, T = [], k = M.ketteJetzt(), sz = PL.Z.SZENARIEN;
      const pr = PL.PROFILE.filter((p) => p !== "lohn" && hat(p)).map((p) => [p, PL.profil(p).funktionen.reduce((s, f) => { const a = M.ausfall(f); return s + (a && a.betroffen ? a.betroffen.length : 0); }, 0)]).sort((a, b) => b[1] - a[1]);
      T.push(`<p class="pl-satz">Probier aus, was passiert, bevor es passiert. Eine Probe schreibt nichts in den Betrieb.</p>`);
      T.push(F("w1", "Eine Störung trifft ein", ev.length, `<div class="pl-liste">${ev.map((e) => spielZeile(`ev:${e.id}`, e.t, `${e.an.length} Profile zugleich`)).join("")}</div>`, true));
      T.push(F("w2", "Ein Profil fällt aus", pr.length, `<div class="pl-liste">${pr.map(([p, n]) => spielZeile(`ausfall:${p}`, PL.pname(p), M.echt ? `${n} ${n === 1 ? "Ablauf hält" : "Abläufe halten"} an` : "rechnet die App")).join("")}</div><p class="pl-hinweis">Gerechnet vom Netz der App. Lohn wird nie durchgespielt.</p>`));
      T.push(F("w3", "Ein Ziel wäre anders", null, `<div class="pl-liste"><button class="pl-z" data-geh="zw.tuerme" data-reiter="stellen"><span>Das Gesamt-Ziel</span><em>ein Wert für den Betrieb</em></button>${k.glieder.filter((g) => g.nr > 1 && g.nr !== 6).map((g) => `<button class="pl-z" data-geh="g${g.nr}" data-reiter="stellen"><span>Ziel von „${esc(g.label)}“</span><em>${g.zielAnteil != null ? `heute ${pz(g.zielAnteil)}` : ""}</em></button>`).join("")}</div><p class="pl-hinweis">Du siehst die Wirkung zuerst als Probe: auf den Bahnhöfen der Stadt und in einer Tabelle.</p>`));
      T.push(F("w4", "Der Zwilling wäre selbstständiger", `heute Stufe ${M.selbstGlobal()}`, `<p class="pl-satz klein">Probier eine andere Stufe aus und sieh, in welchem Bereich der Zwilling dann selbst handelt.</p><div class="pl-liste"><button class="pl-z" data-frage="laeuft"><span>Stufe ausprobieren</span><em>in „Was läuft?“</em></button></div>`));
      T.push(F("w5", "Etwas passiert in der App", `${S.ausloeser().filter((d) => d.wirkung === "startet").length} Auslöser`, `<p class="pl-satz klein">Eine Meldung, eine Regel, ein Termin: der Zwilling erkennt es und wählt den Ablauf von allein.</p><div class="pl-liste"><button class="pl-z" data-frage="laeuft"><span>Einen Auslöser ausprobieren</span><em>in „Was läuft?“</em></button></div>`));
      T.push(F("w6", "Szenarien aus dem Konzept", sz.length, `<div class="pl-liste">${sz.map((s) => spielZeile(`sz:${s.id}`, PL.klar(s.titel), `${s.schritte.length} ${s.schritte.length === 1 ? "Schritt" : "Schritte"}`)).join("")}</div>`));
      return ["Was wäre, wenn?", "Ausprobieren, ohne etwas zu ändern", T.join("")];
    }
    const stOrt = (s) => s.orte.find((x) => x !== "prof.lohn") || s.orte[0] || "zw.tuerme";
    // C2-PS-EING 1b-2 : l'origine des réglages d'un lieu (« Standard », « 2 Manuell · 5 Standard ») ; aucun : « nicht gelesen »
    function herkunftZ(o) { const c = {}; M.katalog().filter((s) => s.orte.includes(o) && s.herkunft).forEach((s) => { c[s.herkunft] = (c[s.herkunft] || 0) + 1; }); const k = Object.keys(c); return !k.length ? "nicht gelesen" : k.length === 1 ? k[0] : ["Manuell", "Automatisch", "Standard"].filter((x) => c[x]).map((x) => `${c[x]} ${x}`).join(" · "); }
    function stellenF() {
      const S0 = M.katalog(), T = [], ges = M.eins("soll.gesamt"), sg = M.eins("selbst.global"), q = SUCHE.trim().toLowerCase(), V = M.MOTOR.v;
      const darf = M.darfStellen();
      T.push(darf ? `<p class="pl-satz">Alles, was der Zwilling einstellen kann, stellst du am Ort in der Stadt ein: tippe ein Gebäude an und wähle „Einstellen“. Erst als Probe, dann mit „Ja“.</p><div class="pl-ich" style="--f:${K.FARBE[ICH] || "#8FA6BC"}"><i></i><div><b>Du stellst ein als: ${esc(PL.pname(ICH))}</b><span>Was du nicht darfst, sagt dir die Einstellung selbst.</span></div>${(APP ? "" : B.knopf("ändern", { auf: "ich" }, "klein"))}</div>`
        : `<p class="pl-nurlesen">${K.bild("schloss", 15)}<span>${esc(M.NUR_LEITUNG)} Du siehst hier alles, was eingestellt ist, am Ort, an dem es wirkt.</span></p><div class="pl-ich" style="--f:${K.FARBE[ICH] || "#8FA6BC"}"><i></i><div><b>Du siehst als: ${esc(PL.pname(ICH))}</b><span>Jedes Profil sieht die Einstellungen. Ändern können sie nur die Geschäftsführung und der Administrator.</span></div>${(APP ? "" : B.knopf("ändern", { auf: "ich" }, "klein"))}</div>`);
      if (ges) T.push(`<div class="pl-haupt"><p class="pl-haupt-k">Das Gesamt-Ziel: ein Wert für den ganzen Betrieb</p>${B.regler(ges)}</div>`);
      T.push(F("e1", "Das Ziel je Bahnhof", "die Bahn entlang", [2, 3, 4, 5, 6, 7].map((n) => M.eins(`soll.glied.${n}`)).filter(Boolean).map(B.regler).join(""), true));
      if (sg) T.push(`<div class="pl-haupt"><p class="pl-haupt-k">Wie selbstständig arbeitet dein Zwilling?</p>${B.regler(sg)}</div>`);
      const EING = !!(window.PL_APP && window.PL_APP.werte && window.PL_APP.werte.herkunft);   // C2-PS-EING 1b-2 : les nombres du catalogue (code) sont réels → .pl-echt ; AUS : à l'octet
      T.push(`<h4 class="pl-h4">${EING ? `<span class="pl-echt">Alle ${PL.zahl(S0.length)} Einstellungen, nach Ort</span>` : `Alle ${PL.zahl(S0.length)} Einstellungen, nach Ort`}</h4><input class="pl-such" type="search" placeholder="Einstellung suchen …" value="${esc(SUCHE)}" data-fsuch="1" aria-label="Einstellung suchen">`);
      if (q) { const gef = S0.filter((s) => `${s.n} ${s.g}`.toLowerCase().includes(q) || PL.klar(s.n).toLowerCase().includes(q));
        T.push(`<div class="pl-liste">${gef.slice(0, 40).map((s) => `<button class="pl-z" data-stgeh="${esc(s.k)}"><span>${esc(PL.klar(s.n))}</span><em>${esc(PL.name(stOrt(s)))}</em></button>`).join("")}</div>${gef.length > 40 ? `<p class="pl-hinweis">${gef.length - 40} weitere: genauer suchen.</p>` : gef.length ? "" : `<p class="pl-hinweis">Nichts gefunden.</p>`}`); }
      else { const je = new Map(); S0.forEach((s) => s.orte.forEach((o) => je.set(o, (je.get(o) || 0) + 1)));
        // FIX TEXTE 1219 (clé fix:planspiel_texte_1219 ; AUS : à l'octet) : deux lieux du même nom (« Unterkunft » : le profil et la
        // condition) se lisaient comme une ligne en double — clé AN, le nom porte sa famille (« Unterkunft · Profil »)
        const tf = !!(PL.textFix && PL.textFix()), ART_WORT = { profil: "Profil", bedingung: "Bedingung", mensch: "Mensch", organ: "Zwilling", turm: "Zwilling", bahnhof: "Bahnhof", kanal: "Kommunikation", baustelle: "Baustelle", aussen: "Außen", boden: "Ort" };
        const gleichNamig = (o) => tf && [...je.keys()].filter((x) => x !== o && x !== "prof.lohn" && PL.name(x) === PL.name(o)).length > 0;
        const nameZ = (o) => { if (!gleichNamig(o)) return PL.name(o); const a = ((PL.karte && PL.karte.ORT && PL.karte.ORT[o]) || {}).art; return ART_WORT[a] ? `${PL.name(o)} · ${ART_WORT[a]}` : PL.name(o); };
        T.push(`<div class="pl-liste">${[...je.entries()].filter(([o]) => o !== "prof.lohn").sort((a, b) => b[1] - a[1]).map(([o, n]) => `<button class="pl-z" data-geh="${esc(o)}" data-reiter="stellen"><span>${esc(nameZ(o))}</span><em${EING ? ' class="pl-echt"' : ""}>${n} ${n === 1 ? "Einstellung" : "Einstellungen"}${EING ? ` · ${herkunftZ(o)}` : ""}</em></button>`).join("")}<div class="pl-z lohn"><span>Lohnbuchhaltung</span><em>Lohn · hier wird nichts eingestellt</em></div></div>`); }
      if (darf || V.length) T.push(F("e3", darf ? "Von dir eingestellt" : "In dieser Übung eingestellt", V.length || "noch nichts", V.length ? `<div class="pl-verlauf">${V.slice(0, 30).map((e) => { const s = M.eins(e.k); return `<div class="pl-vz"><div><b>${esc(PL.klar(e.n))}</b><span>${e.geste ? "in der Übung ausgeführt" : `${esc(s ? M.text(s, e.vorher) : e.vorher)} → ${esc(s ? M.text(s, e.nachher) : e.nachher)}`} · als ${esc(PL.pname(e.wer))}</span></div><button class="pl-kn klein" data-zurueck="${e.nr}">zurück</button></div>`; }).join("")}</div>${B.knopf("Alles auf Anfang setzen", { alleszurueck: "1" }, "leise")}<p class="pl-hinweis">Gespeichert nur in dieser Übung, auf diesem Gerät. In der App schreibt dieselbe Geste in den Verlauf der App.</p>` : `<p class="pl-hinweis">Du hast noch nichts eingestellt. Jede Änderung steht danach hier und lässt sich zurücknehmen.</p>`, V.length > 0));
      return ["Einstellen", "Der Zwilling, wie du ihn willst", T.join("")];
    }
    function frageMalen() {
      if (!FRAGE) { frageEl.innerHTML = ""; delete frageEl.dataset.f; { const WS = window.PL_APP && window.PL_APP.wennSim; if (WS) WS.montieren(null); } return; }
      const alt = frageEl.querySelector(".pl-blatt-i"), st = alt ? alt.scrollTop : 0, gleich = frageEl.dataset.f === FRAGE, zuHat = gleich && wurzel.hasAttribute("data-plan1222") && document.activeElement === frageEl.querySelector(".pl-zu");
      const [titel, unter, inhalt] = (PL.app && PL.app.an() && PL.app.frage(FRAGE)) || (FRAGE === "ueberblick" ? ueberblick() : FRAGE === "laeuft" ? laeuftF() : FRAGE === "platz" ? platzF() : FRAGE === "wenn" ? wennF() : stellenF());
      frageEl.dataset.f = FRAGE; frageEl.innerHTML = `<header class="pl-blatt-k"><div class="pl-blatt-t"><span class="pl-fam">${esc(unter)}</span><h2>${esc(titel)}</h2></div><button class="pl-zu" data-fzu="1" aria-label="Schließen">×</button></header><div class="pl-blatt-i" tabindex="0">${inhalt}</div>`;
      if (gleich) frageEl.querySelector(".pl-blatt-i").scrollTop = st; if (zuHat) frageEl.querySelector(".pl-zu").focus({ preventScroll: true });   // une relecture ne prend pas le focus
      if (PL.sauber) PL.sauber(frageEl);   // dans l'app : les mots de la ville, avant toute lecture
      if (PL.app && PL.app.an() && !PL.app.frage(FRAGE)) PL.app.textOhneZahl(frageEl);   // un panneau de la maquette, dans l'app : sans quantité non lue

      { const WS = window.PL_APP && window.PL_APP.wennSim; if (WS) WS.montieren(FRAGE === "wenn" ? frageEl.querySelector("[data-wenn-sim]") : null); }   // WENN-SIMULATION 21.12 (clé AN seulement : sinon wennSim absent)
    }
    // PLAN 1222 (planspiel:plan_konzept_1222, profile/) : à la connexion, « Mein Platz » s'ouvre à côté de la ville ENTIÈRE (ni zoom, ni
    // bâtiment éteint) ; la carte « So geht's » attend dessous et revient à la fermeture. Un geste de la personne reprend la vue du profil.
    let EMPFANG = false, START_WARTET = false;
    function empfang() { START_WARTET = !startEl.hidden; startEl.hidden = true; EMPFANG = true; FRAGE = "platz"; frage("platz", true); }
    function frage(f, bleib) {
      const war = EMPFANG; EMPFANG = war && !!bleib && f === FRAGE;   // une lecture redessine le même panneau : l'accueil reste
      if (S.aktiv()) S.ende(); if (offenKarte()) B.schliessen(); B.probeAus(); deckeZu(); startAus();
      FRAGE = f && (FRAGE !== f || bleib) ? f : null; SUCHE = ""; fragenMalen(); frageMalen(); seiteZeigen(); fragenKarte();
      if (war && !EMPFANG) { if (!FRAGE && K.istGanz()) K.anfang(); if (START_WARTET) { START_WARTET = false; if (FRAGE) merken({ start: 1 }); else { startEl.hidden = false; einsatz(); } } }
    }

    // ---------- « Ich bin … » et « Alles finden » ----------
    const deckeZu = () => { if (decke.hidden) return; decke.hidden = true; decke.innerHTML = ""; };
    function ichHtml() {
      const karte = (p) => { const i = PL.info(`prof.${p}`); return p === "lohn" ? `<div class="pl-ich-k lohn"><i></i><b>${esc(i.name)}</b><span>Lohn · bleibt außen</span></div>` : `<button class="pl-ich-k${p === ICH ? " an" : ""}" data-ich="${p}" style="--f:${K.FARBE[p] || "#8FA6BC"}" aria-pressed="${p === ICH}"><i></i><b>${esc(i.name)}</b><span>${esc(PL.kurz(i.kurz || "", 44))}</span></button>`; };
      const draussen = ["mitarbeiter", "sakra", "teamleiter"].filter(hat), buero = PL.PROFILE.filter((p) => hat(p) && !draussen.includes(p));
      return `<div class="pl-dialog" role="dialog" aria-modal="true" aria-label="Ich bin"><header><div><h2>Ich bin …</h2><p>Wähle dein Profil. Die Stadt zeigt dann zuerst deinen Platz und was auf dich wartet. Jedes Profil sieht alles; einstellen können nur die Geschäftsführung und der Administrator.</p></div><button class="pl-zu" data-dzu="1" aria-label="Schließen">×</button></header><div class="pl-dialog-i"><h4 class="pl-h4">Draußen</h4><div class="pl-ich-raster">${draussen.map(karte).join("")}</div><h4 class="pl-h4">Im Büro</h4><div class="pl-ich-raster">${buero.map(karte).join("")}</div></div></div>`;
    }
    function indexBauen() {
      const L = []; PL.ORTE().forEach((o) => { const i = PL.info(o.id); L.push({ a: "ort", id: o.id, n: i.name, u: i.kurz || "", t: `${i.name} ${i.kurz || ""}`.toLowerCase(), lohn: i.lohn }); });
      PL.ids().forEach((id) => { if (PL.ORT.has(id)) return; const i = PL.info(id); if (!i) return; L.push({ a: "el", id, n: i.name, u: `${i.gruppe} · ${PL.name(PL.heim(id))}`, t: `${i.name} ${i.gruppe}`.toLowerCase(), lohn: i.lohn }); });
      M.katalog().forEach((s) => { const n = PL.klar(s.n); L.push({ a: "st", k: s.k, n, u: PL.name(stOrt(s)), t: `${n} ${s.g}`.toLowerCase(), lohn: s.orte.length === 1 && s.orte[0] === "prof.lohn" }); });
      PL.kat().forEach((z, n) => { const nm = PL.klar(String(z.e || "").replace(/^[^\p{L}\p{N}„(]+/u, "")); L.push({ a: "kat", z: n, n: nm, u: `${M.BEREICHE[z.d] || z.d} · ${(z.v || []).slice(0, 3).map((p) => PL.pname(p === "cockpit" ? "chefin" : p)).join(", ")}`, t: nm.toLowerCase(), lohn: (z.v || [])[0] === "lohn" || /lohn/i.test(z.m || "") }); });
      return L;
    }
    const FUND = [["ort", "Gebäude und Orte"], ["el", "Bausteine des Zwillings"], ["st", "Einstellungen"], ["kat", "Zeilen des Katalogs"]];
    function findenMalen() {
      const ziel = decke.querySelector(".pl-fund"); if (!ziel) return; const q = FINDEN.trim().toLowerCase(); INDEX = INDEX || indexBauen();
      if (q.length < 2) { ziel.innerHTML = `<p class="pl-hinweis">Suche in ${PL.zahl(INDEX.length)} Dingen: Gebäude, Bausteine, Abläufe, Einstellungen, Zeilen des Katalogs.</p><div class="pl-sp-chips">${["Krankmeldung", "Wochenplan", "Ziel", "Selbstständigkeit", "Leistungsnachweis", "Unterkunft", "Frist", "Vertretung"].map((w) => `<button class="pl-chip" data-fwort="${w}">${w}</button>`).join("")}</div>`; return; }
      const worte = q.split(/\s+/).filter(Boolean), gef = INDEX.filter((x) => worte.every((w) => x.t.includes(w)));
      ziel.innerHTML = gef.length ? FUND.map(([a, titel]) => { const l = gef.filter((x) => x.a === a); if (!l.length) return ""; l.sort((x, y) => (x.n.toLowerCase().startsWith(worte[0]) ? 0 : 1) - (y.n.toLowerCase().startsWith(worte[0]) ? 0 : 1) || x.n.length - y.n.length);
        return `<h4 class="pl-h4">${titel} · ${l.length}</h4><div class="pl-liste">${l.slice(0, 7).map((x) => (x.lohn ? `<div class="pl-z lohn"><span>${esc(x.n)}</span><em>Lohn · nur sichtbar</em></div>` : `<button class="pl-z" ${a === "kat" ? `data-fzeile="${x.z}"` : a === "st" ? `data-stgeh="${esc(x.k)}"` : `data-fgeh="${esc(x.id)}"`}><span>${esc(PL.kurz(x.n, 70))}</span><em>${esc(PL.kurz(x.u, 40))}</em></button>`)).join("")}</div>${l.length > 7 ? `<p class="pl-hinweis">${l.length - 7} weitere: genauer suchen.</p>` : ""}`; }).join("") : `<p class="pl-hinweis">Nichts gefunden. Versuch ein anderes Wort.</p>`;
    }
    function deckeAuf(was) {
      decke.hidden = false;
      if (was === "ich" && APP) return;
      if (was === "ich") { decke.innerHTML = ichHtml(); const an = decke.querySelector(".pl-ich-k.an") || decke.querySelector("button"); if (an) an.focus(); return; }
      decke.innerHTML = `<div class="pl-dialog finden" role="dialog" aria-modal="true" aria-label="Alles finden"><header><div><h2>Alles finden</h2><p>Jedes Ding der Stadt hat einen Namen. Tippe ein Wort.</p></div><button class="pl-zu" data-dzu="1" aria-label="Schließen">×</button></header><input class="pl-such gross" type="search" placeholder="Gebäude, Ablauf, Einstellung, Zeile …" value="${esc(FINDEN)}" aria-label="Suchen"><div class="pl-dialog-i pl-fund"></div></div>`;
      findenMalen(); const inp = decke.querySelector("input"); inp.focus(); try { inp.setSelectionRange(FINDEN.length, FINDEN.length); } catch (e) { /* */ }
    }
    function stGeh(k) { const s = M.eins(k); if (!s) return; const ort = stOrt(s); if (ort === "prof.lohn") { sagen("Lohn bleibt außen: hier wird nichts eingestellt.", "nein"); return; } oeffne(ort, "stellen", { blatt: M.fuer(ort).length > 12 ? { suche: s.n } : { offen: [`sg:${s.g}`] } }); }
    decke.addEventListener("click", (e) => {
      if (e.target === decke) return deckeZu(); const t = e.target.closest("[data-dzu],[data-ich],[data-fgeh],[data-fzeile],[data-stgeh],[data-fwort]"); if (!t) return; const d = t.dataset;
      if (d.dzu) return deckeZu();
      if (d.ich) { ICH = d.ich; M.rolle(ICH); merken({ ich: ICH }); kopfMalen(); deckeZu(); return frage("platz", true); }
      if (d.fwort) { FINDEN = d.fwort; const inp = decke.querySelector("input"); inp.value = FINDEN; findenMalen(); inp.focus(); return; }
      if (d.fgeh) return oeffne(d.fgeh); if (d.fzeile) return oeffneZeile(+d.fzeile); if (d.stgeh) return stGeh(d.stgeh);
    });
    decke.addEventListener("input", (e) => { if (e.target.matches("input")) { FINDEN = e.target.value; findenMalen(); } });
    decke.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) { const b = decke.querySelector(".pl-fund button.pl-z"); if (b) b.click(); } });

    // ---------- les gestes de la page ----------
    // « Vollbild » (dans l'app) : la ville seule sur tout l'écran ; l'API plein écran si le navigateur la donne, sinon la page
    // couvre la fenêtre. Échap ou le même bouton en sort.
    const vollAn = () => wurzel.classList.contains("pl-voll");
    const vollSetzen = (an) => { wurzel.classList.toggle("pl-voll", an); const vb = $(".pl-wk.voll"); if (vb) { vb.setAttribute("aria-pressed", String(an)); vb.querySelector("span").textContent = an ? "Vollbild beenden" : "Vollbild"; } setTimeout(() => einsatz(true), 60); };
    const voll = async () => {
      if (vollAn()) { try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (e) { /* déjà sorti */ } return vollSetzen(false); }
      vollSetzen(true); try { if (wurzel.requestFullscreen) await wurzel.requestFullscreen(); } catch (e) { /* refusé : la page couvre la fenêtre */ }
    };
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && vollAn()) vollSetzen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && vollAn() && !document.fullscreenElement) { vollSetzen(false); } });
    $(".pl-werk").addEventListener("click", (e) => { const b = e.target.closest("[data-z],[data-auf],[data-quartiere]"); if (!b) return; if (b.hasAttribute("data-quartiere")) return quartiereAuf(null); if (b.dataset.auf) return deckeAuf(b.dataset.auf); if (b.dataset.z === "voll") return voll(); if (b.dataset.z === "ganz") K.ganz(); else K.zoom(b.dataset.z === "ein" ? 1.45 : 1 / 1.45); });
    fragenEl.addEventListener("click", (e) => { const b = e.target.closest("[data-frage]"); if (b) frage(b.dataset.frage); });
    frageEl.addEventListener("click", (e) => {
      const t = e.target.closest("[data-fzu],[data-fach],[data-auf],[data-lauf],[data-zurueck],[data-alleszurueck],[data-stgeh]"), d = t ? t.dataset : {};
      if (d.fzu) return frage(null);
      if (d.auf) return deckeAuf(d.auf);
      if (d.lauf) return dauerStart();
      if (d.stgeh) return stGeh(d.stgeh);
      if (d.zurueck) { M.zurueck(+d.zurueck); M.neu(); K.neuZeichnen(); markenSetzen(); fragenKarte(); frageMalen(); return sagen("Zurückgenommen. Die Stadt zeigt wieder den Stand davor."); }
      if (d.alleszurueck) { M.allesZurueck(); M.neu(); K.neuZeichnen(); markenSetzen(); fragenKarte(); frageMalen(); return sagen("Alles steht wieder auf Anfang."); }
      if (d.fach) { const offen = t.getAttribute("aria-expanded") === "true"; if (offen) { OFFEN.delete(d.fach); OFFEN.add(`-${d.fach}`); } else { OFFEN.add(d.fach); OFFEN.delete(`-${d.fach}`); } }
      B.klick(e);   // les réglages, « geh », « spiel », « frage » : les mêmes gestes que dans la fiche
    });
    frageEl.addEventListener("pointerdown", (e) => B.ziehen(e)); frageEl.addEventListener("keydown", (e) => B.taste(e));
    frageEl.addEventListener("input", (e) => { const s = e.target.closest("[data-fsuch]"); if (!s) return; SUCHE = s.value; const pos = s.selectionStart; frageMalen(); const n = frageEl.querySelector("[data-fsuch]"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) { /* */ } } });
    seite.addEventListener("click", (e) => { if (e.target.closest("[data-griff]")) { seite.classList.toggle("klein"); einsatz(); } });
    startEl.addEventListener("click", (e) => { const b = e.target.closest("[data-spiel],[data-zu]"); if (!b) return; const s = b.dataset.spiel; startAus(); if (s) PL.ruf("spiel", s); });
    // le mot sous le doigt
    K.an("ueber", (id, e, z) => {
      if (!e || (!id && !z)) { tipp.hidden = true; return; } const i = id ? PL.info(id) : null, name = i ? i.name : K.hausName(z); if (!name) { tipp.hidden = true; return; }
      const unter = i ? (/^dossier\./.test(id) ? "Dossier unterwegs · antippen" : /^bau\./.test(id) ? i.kurz || "Baustelle" /* BAUSTELLEN 1218 */ : PL.ORT.has(id) ? (i.lohn ? "Lohn · bleibt außen" : i.kurz || "") : `Baustein im Viertel ${PL.name(PL.heim(id))}`) : `${z.id ? "Baustein" : "Zeile des Katalogs"} · Viertel ${PL.name(z.ort)}`;
      tipp.innerHTML = `${esc(name)}${unter ? `<small>${esc(unter)}</small>` : ""}`; tipp.hidden = false; const r = buehne.getBoundingClientRect(), x = Math.min(r.width - tipp.offsetWidth - 8, Math.max(8, e.clientX - r.left + 14)), y = Math.max(8, e.clientY - r.top - tipp.offsetHeight - 12); tipp.style.left = `${x / 16}rem`; tipp.style.top = `${y / 16}rem`;
    });
    // ---------- INTÉRIEURS 1218 (planspiel:innen_ansicht_1218) : un clic sur un élément → son univers, monté par l'hôte ----------
    // AUS : APP.innen n'existe pas, innenAuf rend false avant de toucher quoi que ce soit (la fiche d'hier s'ouvre comme avant).
    let INNEN_EL = null;
    function innenZu(fokus) { if (!INNEN_EL) return; INNEN_EL.remove(); INNEN_EL = null; wurzel.removeAttribute("data-innen"); einsatz(true); if (fokus && fokus.isConnected && fokus.focus) fokus.focus(); }
    function innenAuf(id) {
      const I = APP && APP.innen; if (!I || typeof I.was !== "function" || typeof I.oeffnen !== "function") return false;
      const w = I.was(id); if (!w || w.art !== "innen") return false;
      if (S.aktiv()) S.ende(); deckeZu(); startAus(); tipp.hidden = true; if (offenKarte()) B.schliessen();
      // le quartier du fil : celui que la ville donne à l'élément (PL.heim) ; une maison « bau.* » est dans le quartier des Baustellen
      const vorher = document.activeElement, info = PL.info(id), bau = /^bau\./.test(id), heim = bau ? null : PL.heim ? PL.heim(id) : null;
      innenZu(null);
      INNEN_EL = document.createElement("section"); INNEN_EL.className = "pl-innen";
      wurzel.appendChild(INNEN_EL); wurzel.setAttribute("data-innen", "");
      const ok = I.oeffnen(INNEN_EL, id, { kw: PL.bauWoche ? PL.bauWoche() : null, titel: info ? info.name : null, viertel: bau ? "Baustellen" : heim && heim !== id ? PL.name(heim) : null, zu: () => innenZu(vorher),
        einstellen: bau || /^bs\./.test(id) || (PL.nurLesen && PL.nurLesen()) ? null : () => { innenZu(null); oeffne(id, "stellen", { vonKarte: true }); } });   // les fiches des Baustellen (p8) n'ont pas d'onglet Einstellen ; ZEIT 1218 : hors « Jetzt », rien à régler
      if (!ok) { innenZu(vorher); return false; }
      return true;
    }
    // MONTAGES 1218 · E5 : le bouton « Quartiere » de l'en-tête ouvre les quartiers V2 réels dans la même couche (PL_APP.innen :
    // quartiereDa = les deux clés et un profil du bureau ; AUS : jamais posé, la ville d'hier)
    function quartiereKnopf() {
      const I = APP && APP.innen, werk = $(".pl-werk"); if (!werk) return;
      const da = !!(I && typeof I.quartiereDa === "function" && I.quartiereDa()), alt = werk.querySelector("[data-quartiere]");
      if (da && !alt) werk.insertAdjacentHTML("afterbegin", `<button class="pl-wk quartiere" data-quartiere="" aria-haspopup="dialog">Quartiere</button>`);
      else if (!da && alt) alt.remove();
    }
    function quartiereAuf(auswahl, wo) {
      const I = APP && APP.innen, oeffnen = I && (wo === "zentrale" ? I.zentraleOeffnen : I.quartiereOeffnen); if (typeof oeffnen !== "function") return false;
      if (S.aktiv()) S.ende(); deckeZu(); startAus(); tipp.hidden = true; if (offenKarte()) B.schliessen();
      const vorher = document.activeElement;
      innenZu(null);
      INNEN_EL = document.createElement("section"); INNEN_EL.className = "pl-innen";
      wurzel.appendChild(INNEN_EL); wurzel.setAttribute("data-innen", "");
      if (!oeffnen(INNEN_EL, { zu: () => innenZu(vorher), auswahl: typeof auswahl === "string" ? auswahl : null })) { innenZu(vorher); return false; }
      return true;
    }
    // MONTAGES 1218 · E3 : le journal « Seit deinem letzten Blick » (host/seitHost.jsx) ouvre l'univers d'un bâtiment touché — un
    // quartier V2 (E5) ou la Zentrale (E6) ; false = pas d'univers ici (clés AUS, profil) : le journal souligne alors ses lignes
    PL.innenStart = (domaene, auswahl) => (domaene === "quartiere" ? quartiereAuf(auswahl) : domaene === "zentrale" ? quartiereAuf(null, "zentrale") : false);
    const neuZeichnenSeite = K.neuZeichnen;   // les lectures arrivent après la ville : le bouton suit chaque repeinture
    if (typeof neuZeichnenSeite === "function") K.neuZeichnen = (...x) => { const r = neuZeichnenSeite(...x); try { quartiereKnopf(); } catch (e) { /* ville pas prête */ } return r; };
    K.an("klick", (id, e) => { if (innenAuf(id)) return; oeffne(id, null, { vonKarte: true }); if (e && e.type === "keydown") requestAnimationFrame(() => { const z = seite.hidden ? null : seite.querySelector(".pl-blatt .pl-zu"); if (z) z.focus(); }); });   // O12 : au clavier, la fiche ouverte reçoit le focus (sinon 59 bâtiments avant elle)
    K.an("haus", (z) => { if (z.id && innenAuf(z.id)) return; if (z.id) oeffne(z.id, null, { vonKarte: true }); else oeffneZeile(z.zeile, true); });
    K.an("hinein", (id) => { innenAuf(id); });   // INTÉRIEURS 1218 : zoomer au-delà du maximum sur un élément ouvre son univers (AUS : rien)
    K.an("leer", () => { if (S.aktiv()) return; if (offenKarte()) B.schliessen(); });
    // PLAN 1222 (AU-11.2) : au clavier, le focus ne tombe jamais sur la page. Une fiche s'ouvre : son « Schließen » ; elle se ferme : la touche d'où l'on vient.
    let HER = null;
    wurzel.addEventListener("focusin", (e) => { const t = e.target; if (seite.contains(t) || decke.contains(t)) return; const d = [...t.attributes].find((a) => /^data-/.test(a.name)); HER = { el: t, wahl: d ? `${t.tagName.toLowerCase()}${t.classList.contains("o") ? ".o" : ""}[${d.name}="${CSS.escape(d.value)}"]` : null }; });
    let TASTE = false, LAUF_F = 0;   // TASTE : la personne est au clavier ; un toucher y met fin
    function fokusHalten(zu) {   // un téléphone lent ouvre, ferme ou redessine le panneau bien après la touche : on regarde l'écran, 34 fois au plus (jamais l'horloge : une page figée la ferait passer d'un coup)
      const lauf = (LAUF_F += 1); let t = 0, gesetzt = null;
      const setzen = () => setTimeout(() => { const a = document.activeElement; t += 1; if (lauf !== LAUF_F || (a && a !== document.body && a !== gesetzt) || t > 34 || !wurzel.isConnected || INNEN_EL || !decke.hidden) return;
        const z = seite.hidden ? null : [...seite.querySelectorAll(".pl-zu")].find((n) => n.getClientRects().length), n = z && (!zu || t > 6) ? z : !z && (zu || t > 26) ? HER && (HER.el.isConnected ? HER.el : HER.wahl && wurzel.querySelector(HER.wahl)) : null;
        if (n && n.focus && n !== a) { n.focus({ preventScroll: true }); if (document.activeElement === n) gesetzt = n; } setzen(); }, 90);
      setzen();
    }
    document.addEventListener("pointerdown", () => { TASTE = false; LAUF_F += 1; }, true);
    document.addEventListener("keydown", (e) => {
      if (!wurzel.hasAttribute("data-plan1222") || !wurzel.isConnected || !(wurzel.contains(e.target) || e.target === document.body)) return;
      TASTE = true; if (/^(Enter| |Escape)$/.test(e.key)) fokusHalten(e.key === "Escape");
    }, true);
    if (typeof MutationObserver === "function") { const mo = new MutationObserver(() => { if (TASTE && document.activeElement === document.body && !document.hidden) fokusHalten(seite.hidden); }); [seite, fragenEl].forEach((n) => mo.observe(n, { childList: true, subtree: true })); }
    document.addEventListener("keydown", (e) => {
      if (!wurzel.isConnected || INNEN_EL) return;   // dans l'app : la page n'est pas affichée ; INTÉRIEURS 1218 : la couche a ses touches
      if (e.key === "Escape") { if (!decke.hidden) { deckeZu(); e.preventDefault(); return; } if (S.aktiv()) { S.ende(); e.preventDefault(); return; } if (offenKarte()) { B.schliessen(); e.preventDefault(); return; } if (FRAGE) { frage(null); e.preventDefault(); } return; }
      if (S.aktiv() && !/^(INPUT|TEXTAREA)$/.test((e.target.tagName || "")) && !(e.target.closest && e.target.closest("[data-schiene]")) && S.taste(e)) e.preventDefault();
    });
    window.addEventListener("resize", () => { if (wurzel.isConnected) einsatz(); });
    // dans l'app : « In „Mein Zwilling“ erledigen » ramène à l'écran d'hier, où le geste réel se fait
    wurzel.addEventListener("click", (e) => { const t = e.target.closest && e.target.closest("[data-mz]"); if (t && APP && typeof APP.zuMeinZwilling === "function") { e.stopPropagation(); APP.zuMeinZwilling(); } }, true);

    // ---------- départ ----------
    kopfMalen(); fragenMalen(); markenSetzen(); seiteZeigen(true);
    if (!merkLesen().start) { startEl.hidden = false; startEl.innerHTML = `<button class="pl-zu" data-zu="1" aria-label="Schließen">×</button><span class="pl-start-k"><i>${K.bild("stadt", 14)}</i>Planspiel · So geht's</span><b>Dein Betrieb als Stadt</b><p>Tippe ein Gebäude an: die Stadt zeigt seine Verbindungen, und daneben steht, was dort passiert und was du einstellen kannst.</p><div><button class="pl-kn haupt" data-spiel="tour">${K.bild("spiel", 15)} Rundgang</button><button class="pl-kn" data-spiel="kreis">${K.bild("regler", 15)} Der Regelkreis</button></div>`; }
    window.PL_SEITE = { frage, empfang, oeffne, oeffneZeile, innen: (id) => innenAuf(id), innenZu: () => innenZu(null), bezuegeVon, dauerStart, fragenMalen, einsatz: () => einsatz(), ich: (p) => { if (!APP && p && hat(p) && p !== "lohn") { ICH = p; M.rolle(p); kopfMalen(); } return ICH; }, stand: () => ({ frage: FRAGE, ich: ICH, karte: B.id(), zeile: B.zeile(), spielt: S.aktiv(), dauer: !!DAUER }) };
    window.PL_BEREIT = true;
  } catch (e) { console.error(e); app.textContent = `Fehler: ${e.message}`; }
})();
