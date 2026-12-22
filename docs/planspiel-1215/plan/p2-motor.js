// ============================================================
//  Planspiel 1215 · V19 — LE MOTEUR DERRIÈRE LE DESSIN.
//  1) Les réglages : le relevé window.ZS_STELL (1270 réglages et gestes tirés du code de l'app : valeur de départ, bornes,
//     règles, refus, droits). Chacun reçoit son LIEU sur le dessin. Le « Motor der Übung » garde ce qu'on règle et le Verlauf.
//  2) Le vrai moteur : window.ZS_ECHT = les fonctions pures de l'app, empaquetées telles quelles (stadt/motor-echt.gen.js).
//     Le dessin ne calcule aucun chiffre métier : il demande au vrai moteur (chaîne, Ziel, écart, reconnaissance d'un signal,
//     effet d'une absence). Sans le paquet, il l'écrit : « wird in der App gerechnet ».
//  Rien n'est écrit en production. Aucune paie, aucun moteur de faisabilité.
// ============================================================
(() => {
  const PL = window.PL, A = PL.A, E = window.ZS_ECHT || null;
  const SPEICHER = "planspiel-motor-1215c";
  const MOTOR = (() => { let m = { w: {}, v: [] }; try { const r = JSON.parse(localStorage.getItem(SPEICHER) || "null"); if (r && r.w && Array.isArray(r.v)) m = r; } catch (e) { /* ohne Speicher */ } return m; })();
  const merken = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(MOTOR)); } catch (e) { /* ohne Speicher */ } };
  const HOERER = []; const melden = (was) => HOERER.forEach((f) => { try { f(was); } catch (e) { console.error(e); } });

  // ---------- 1 · les réglages et leur lieu ----------
  const NACH_GRUPPE = {
    "Soll-Kaskade": "zw.tuerme", Bedingungen: "bed.gleis", "Festwerte (nicht einstellbar)": "zw.tuerme",
    Simulation: "org.sim", "Simulation · Eingaben": "org.sim", Szenarien: "org.sim", "Und wenn? · Simulatoren": "org.sim",
    Wochenplan: "g2", "LV-Hülle": "g7", "Netz · Signale": "org.sinne", Katalog: "kat", "Verteilung · 11 Regeln": "org.stimme",
    Handlungsketten: "org.haende", "Josan-Aufträge": "org.stimme", "Assistenten · Josan": "org.stimme", "Ausnahmen · Optionen": "org.vorschlag", "Assistenten · Ketten": "org.haende",
    "Assistenten · Mitarbeiter-App": "prof.mitarbeiter", "Assistenten · Smart": "org.stimme", "Assistenten · Planung": "g2", "Assistenten · Module": "ort.fenster",
    "Zeit · Zoomstufen": "ort.zeit", "Zeit · Zeitfenster": "ort.zeit", "Zeit · Abspielen und Tempo": "ort.zeit", "Pläne und Blicke": "ort.fenster", Ebenen: "ort.fenster", Korrekturen: "ort.umsetzung", Umsetzung: "ort.umsetzung",
  };
  const NACH_THEMA = { Soll: "zw.tuerme", Fristen: "zw.tuerme", "Bahnhöfe und Bedingungen": "zw.tuerme", "Profile und Vertretung": "zw.tuerme", "Regler und Simulation": "zw.tuerme", "Leitstand und Kette": "zw.tuerme", "Netz und Abläufe": "netz",
    Verteilung: "org.stimme", Selbstständigkeit: "org.haende", "Handlungsketten und Josan": "org.haende", "Organe und Assistenten": "zw.tuerme", Module: "ort.fenster", "Zeit, Blicke, Umsetzung": "ort.zeit", Weitere: "zw.tuerme", Schalter: "ort.umsetzung" };
  // l'état lu en production remplace la valeur de départ du relevé pour les clés de l'autopilote (Stand 15.12., 10:47 UTC)
  const PROD_SCHLUESSEL = { "autopilot.meister": "zwilling:autopilot_1214", "autopilot.domaene.netz": "zwilling:autopilot_1214", "autopilot.domaene.plan": "autopilot:plan_1214", "autopilot.domaene.terrain": "autopilot:terrain_1214", "autopilot.domaene.ln": "autopilot:ln_1214",
    "autopilot.domaene.geld": "autopilot:geld_1214", "autopilot.domaene.res": "autopilot:res_1214", "autopilot.domaene.verw": "autopilot:verw_1214", "autopilot.domaene.komm": "autopilot:komm_1214" };
  // deux choses ne se règlent ni ne se jouent jamais sur le dessin : la paie, et la faisabilité d'un Auftrag
  const BED_SOLL_SATZ = "Für eine Bedingung setzt die App kein Ziel: der Server lehnt es ab („Diese Bedingung wird nicht gemessen“). Erlaubt ist nur „Zurück zum Startwert“.";
  const bedAn = () => ((PL.schluessel("fix:soll_bedingung_1222") || [])[0] || {}).z === "an";   // C2-PLAN-REGLER 22.12. : AN, le serveur accepte le Ziel d'une Bedingung (migration 20261222171000)
  const KORR_PROD = { 7: "hotfix:abdeckung_nenner_1215", 8: "hotfix:lesbar_1215", 10: "hotfix:hebel_beleg_1215", 13: "hotfix:pruefen_statt_verlust_1215", 14: "hotfix:periode_jeton_1215", 15: "hotfix:ruhe_wochengrenze_1215" };
  const LOHN_SATZ = "Lohn bleibt außen: hier wird nichts eingestellt und nichts durchgespielt.", MACHBAR_SATZ = "Die Machbarkeit prüft und entscheidet ein Mensch in der App. Hier wird sie nicht durchgespielt.";
  const optSperre = (x) => { if (!x) return ""; const w = String(x.w == null ? "" : x.w), n = String(x.n == null ? "" : x.n);
    if (/^(lohn|personal_lohn|paie)$/i.test(w) || /^(Lohnbuchhaltung|Personal & Lohn|Lohn|Lohn \(Stufe 0\))$/i.test(n)) return LOHN_SATZ;
    if (/machbar/i.test(`${w} ${n}`) && !/ohne Machbarkeits-Motor/.test(n)) return MACHBAR_SATZ; return ""; };
  let STELL = null, NACH_ORT = null, NACH_K = null;
  function katalog() {
    if (STELL) return STELL;
    STELL = (window.ZS_STELL || []).map((roh) => { const e = Object.assign({}, roh), O = new Set(); let m;
      e.gl.forEach((n) => O.add(`g${n}`)); e.pr.forEach((p) => { if (PL.ORT.has(`prof.${p}`)) O.add(`prof.${p}`); });
      if ((m = /^(?:soll\.bedingung|bed|bedingung)\.([a-z_]+)/.exec(e.k)) && PL.ORT.has(`bed.${m[1]}`)) O.add(`bed.${m[1]}`);
      const haupt = NACH_GRUPPE[e.g] || NACH_THEMA[e.t] || "zw.tuerme"; if (!O.size || e.t === "Netz und Abläufe" || e.t === "Selbstständigkeit") O.add(haupt);
      e.fn.forEach((f) => { const p = PL.abtVon(f); if (p && PL.ORT.has(`prof.${p}`) && e.fn.length <= 3) O.add(`prof.${p}`); });
      e.orte = [...O]; e.wirkt = e.wg.map((n) => `g${n}`).filter((x) => !O.has(x));
      // jamais de faisabilité jouée ici : ces réglages restent visibles, mais fermés (un humain décide dans l'app)
      if (/machbar/i.test(`${e.k} ${e.n}`) && e.art !== "sperre") { e.zu = true; e.reg = [MACHBAR_SATZ, ...(e.reg || [])]; }
      // la production d'aujourd'hui (68cdb3a561, carte du 15.12.) : ce que le relevé disait autrement
      if (/^soll\.bedingung\.(?!zurueck)/.test(e.k) && e.art !== "sperre" && (e.art === "geste" || !bedAn())) { e.zu = true; e.reg = [bedAn() ? "Den Wert übernimmst du direkt in der Zeile." : BED_SOLL_SATZ, ...(e.reg || [])]; e.quelleApp = "supabase/migrations/20261213740200_zwilling_q1_soll_garde.sql:38"; }
      // dans l'app : la valeur RÉELLE de la Zwilling-Steuerung (window.PL_APP.werte, lue au serveur) remplace celle du code
      { const LV = window.PL_APP && window.PL_APP.werte; if (LV && Object.prototype.hasOwnProperty.call(LV, e.k) && LV[e.k] != null) { e.s = LV[e.k]; e.live = true; const H = LV.herkunft; if (H && typeof H === "object" && typeof H[e.k] === "string") e.herkunft = H[e.k]; }   /* C2-PS-EING 1b (planspiel:eingestellt_1221) : Standard / Automatisch / Manuell ; AUS : LV.herkunft absent */ else if (window.PL_APP && LV && LV.herkunft && roh.s != null) { e.s = roh.s; e.live = true; e.herkunft = "Standard"; }   /* 1b-2 (clé AN) : lu mais jamais réglé → la valeur du code (relevé stell-bauen), origine « Standard » ; lecture ratée : « nicht gelesen » */ else if (window.PL_APP) { e.s = null; e.live = false; } }   // dans l'app : une valeur non lue = « nicht gelesen », jamais la valeur de la maquette
      const kn = /^korr\.(\d+)$/.exec(e.k); if (kn && KORR_PROD[kn[1]]) { e.art = "sperre"; e.prog = true; e.s = true; e.reg = [`Geliefert und in der Produktion eingeschaltet (${KORR_PROD[kn[1]]}).`]; }
      const pk = PROD_SCHLUESSEL[e.k]; if (pk && !(e.live && window.PL_APP && window.PL_APP.spielAblaeufe)) {   /* T5 TROUS 22.12 (planspiel:t5_ablaeufe_spiel_1222) : la valeur lue de l'app gagne sur le relevé figé des clés ; AUS : le relevé, comme hier */ const z = (PL.schluessel(pk) || [])[0]; e.s = z && z.z ? z.z === "an" || z.z === "ein" : null; e.prod = pk; }
      return e; });
    NACH_ORT = new Map(); NACH_K = new Map(); STELL.forEach((e) => { NACH_K.set(e.k, e); e.orte.forEach((o) => { if (!NACH_ORT.has(o)) NACH_ORT.set(o, []); NACH_ORT.get(o).push(e); }); });
    return STELL;
  }
  const fuer = (ort) => { katalog(); return NACH_ORT.get(ort) || []; };
  const eins = (k) => { katalog(); return NACH_K.get(k) || null; };
  let rolle = "chefin", ebene = null;   // qui règle (le profil choisi), et pour quel niveau quand un réglage en a plusieurs (rw)
  // règle de la Chefin (15.12.) : chaque profil VOIT ; seuls la Geschäftsführung et l'Administrator RÈGLENT
  const LEITUNG = ["chefin", "master"], NUR_LEITUNG = "Das stellen nur die Geschäftsführung und der Administrator ein.";
  const darfStellen = () => LEITUNG.includes(rolle) && !(PL.nurLesen && PL.nurLesen());   // ZEIT 1218 : hors « Jetzt », personne ne règle (AUS : PL.nurLesen() = false)
  const key = (s) => (s.rw.length > 1 && ebene && ebene !== s.rw[0] ? `${s.k}@${ebene}` : s.k);
  const hat = (s) => Object.keys(MOTOR.w).some((k) => k === s.k || k.startsWith(`${s.k}@`));
  const wert = (s, k) => { const kk = k || key(s); return Object.prototype.hasOwnProperty.call(MOTOR.w, kk) ? MOTOR.w[kk] : kk === s.k ? s.s : null; };
  const schritt = (s) => s.st || (s.e === "Std." && typeof s.s === "number" && s.s >= 24 ? 12 : 1);
  function text(s, v) {
    if (s.art === "sperre") return v == null ? "fest" : `${typeof v === "number" ? PL.zahl(v) : v === true ? "an" : v === false ? "aus" : v}${s.e ? ` ${s.e}` : ""}`;
    if (s.art === "geste") return "Geste";
    if (v == null && /^selbst\.bereich\./.test(s.k)) return "Wie überall";   // un Bereich sans cran propre suit le cran général
    if (v == null) return "nicht gelesen";
    if (s.art === "schalter") return v === true || v === "an" ? "an" : v === false || v === "aus" ? "aus" : String(v);
    if (s.art === "wahl" || s.art === "stufe") { const o = s.opt.find((x) => String(x.w) === String(v)); return o ? PL.klar(o.n) : s.art === "stufe" ? `Stufe ${v}` : String(v); }
    return `${typeof v === "number" ? PL.zahl(v) : v}${s.e ? ` ${s.e}` : ""}`;
  }
  const ablText = (s, re, sonst) => s.abl.find((t) => re.test(t)) || sonst;
  const stufe5An = () => { const z = (PL.schluessel("zwilling:stufe5_1213") || [])[0]; return !!(z && (z.z === "an" || z.z === "ein")); };
  // ce que le moteur refuse (le texte de refus réel quand le relevé le donne)
  function pruefen(s, v) {
    if (s.art === "sperre" || s.zu) return PL.klar(s.reg[0] || "Dieser Wert wird hier nicht gestellt.");
    if (PL.nurLesen && PL.nurLesen()) return PL.NUR_JETZT;   // ZEIT 1218 : aucune écriture hors de « Jetzt »
    if (!darfStellen()) return NUR_LEITUNG;
    if (s.prog === false) return "Noch nicht programmiert: im Konzept vorgesehen, die App kennt diese Einstellung noch nicht.";
    if ((s.art === "wahl" || s.art === "stufe") && v != null) { const o = (s.opt || []).find((x) => String(x.w) === String(v)), nein = optSperre(o || { w: v, n: v }); if (nein) return nein; }
    if (s.wer.length && !s.wer.includes(rolle)) return PL.klar(ablText(s, /^Nur |nur die |nur der |darf/i, `Das stellt nur ein: ${s.wer.map(PL.pname).join(", ")}.`));
    if (s.art === "zahl" && typeof v === "number") { const unter = s.min != null && (s.mx ? v <= s.min : v < s.min), ueber = s.max != null && v > s.max; if (unter || ueber) return PL.klar(ablText(s, /gültig|zwischen|höchstens|mindestens|über 0/i, `Erlaubt ist ${s.mx ? "über " : ""}${s.min != null ? PL.zahl(s.min) : "…"} bis ${s.max != null ? PL.zahl(s.max) : "…"}${s.e ? ` ${s.e}` : ""}.`)); }
    if (s.art === "stufe" && +v === 5 && /^selbst\.|^regler\.autonomie/.test(s.k) && !stufe5An()) return "Stufe 5 ist noch nicht freigeschaltet.";
    return "";
  }
  function speichern(s, v, warum, geste) {
    const k = key(s), vorher = wert(s); if (!geste && v === vorher) return null;
    if (!geste) MOTOR.w[k] = v;
    const e = { k: s.k, key: k, n: s.n, vorher: geste ? null : vorher, nachher: geste ? "ausgeführt (Übung)" : v, warum: String(warum || "").slice(0, 300), wer: rolle, geste: !!geste, wann: new Date().toISOString(), nr: (MOTOR.v[0] ? MOTOR.v[0].nr : 0) + 1 };
    MOTOR.v.unshift(e); if (MOTOR.v.length > 400) MOTOR.v.length = 400; merken(); melden({ art: "gespeichert", s, e }); return e;
  }
  function zurueck(nr) { const i = MOTOR.v.findIndex((e) => e.nr === nr); if (i < 0) return false; const e = MOTOR.v[i]; if (!e.geste) { const s = eins(e.k); if (e.vorher == null || (s && e.key === s.k && e.vorher === s.s)) delete MOTOR.w[e.key]; else MOTOR.w[e.key] = e.vorher; } MOTOR.v.splice(i, 1); merken(); melden({ art: "zurueck", e }); return true; }
  function allesZurueck() { MOTOR.w = {}; MOTOR.v = []; merken(); melden({ art: "leer" }); }

  // ---------- 2 · le vrai moteur ----------
  const SCHL = (PL.GEN.schluessel && PL.GEN.schluessel.zustand) || {};
  let WELT = null, NETZ = null, DRAHT = null, AUSFALL = new Map();
  function echtStarten() {
    if (!E) return false;
    try { Object.entries(SCHL).forEach(([k, z]) => { if (z === "an" || z === "ein") E.schalter.setzen(k, true); }); } catch (e) { console.error(e); }
    WELT = {}; A.kette().projekte.forEach((p) => { WELT[p.projekt] = { glieder: Object.fromEntries(p.glieder.map((g) => [g.nr, g.gemessen ? { stunden: g.stunden, quelle: "Übungswelt", stand: "2026-12-14T05:30:00+01:00" } : {}])) }; });
    return true;
  }
  // les lignes « Soll » que la Leitung a réglées (les mêmes que la table de l'app) ; `probe` = un essai, rien n'est gardé
  function sollZeilen(probe) {
    const W = Object.assign({}, MOTOR.w, probe || {}), z = [];
    if (typeof W["soll.gesamt"] === "number") z.push({ ziel: "gesamt", wert: W["soll.gesamt"] / 100, einheit: "anteil", stand: "Übung" });
    for (let n = 2; n <= 7; n += 1) if (typeof W[`soll.glied.${n}`] === "number") z.push({ ziel: `glied:${n}`, wert: W[`soll.glied.${n}`] / 100, einheit: "anteil", stand: "Übung" });
    return z;
  }
  const QUELLE_WORT = { leitung: "von dir eingestellt", vertrag: "aus dem Vertrag", fristen: "aus den Fristen", gesamt: "aus dem Gesamt-Ziel abgeleitet", historie: "aus den letzten Wochen", start: "Startwert des Konzepts" };
  // HOTFIX 19.12. (clé fix:planspiel_keine_fakezahlen_1219 AN, COORD 05:59Z) : la chaîne = celle que l'app a lue (PL.appKette, le
  // Regelkreis du Leitstand) ; une gare non lue reste « nicht gelesen » (null), jamais une heure de l'Übungswelt ; ni goulot, ni
  // lücke, ni budget inventés. Le Soll de la Leitung (réglage lu) reste.
  const ohneFake = () => !!(PL.ohneFakezahlen && PL.ohneFakezahlen());
  function ketteGelesen() {
    const ak = PL.appKette ? PL.appKette() : null, a = A.kette();
    return { echt: false, gelesen: !!ak, luecke: null, engpass: ak && Number.isFinite(ak.engpass) ? ak.engpass : null, engpassZiel: null, unterZiel: null, basis: null, budget: null,
      glieder: a.glieder.map((g) => { const x = ak && ak.glieder ? ak.glieder[g.nr - 1] : null, m = !!(x && x.gemessen && typeof x.ist === "number"), s = eins(`soll.glied.${g.nr}`), v = s ? wert(s, s.k) : null;
        return { nr: g.nr, label: g.label, gemessen: m, ist: m ? x.ist : null, verlust: m && typeof x.verlust === "number" ? x.verlust : null, zielAnteil: typeof v === "number" ? v / 100 : null, zielStd: null, quelle: m ? "Leitstand" : null, gedeckelt: null, unterZiel: null }; }) };
  }
  function kette(probe) {
    if (ohneFake()) return ketteGelesen();
    const a = A.kette();
    if (!E || !WELT) { return { echt: false, luecke: a.luecke, engpass: a.engpass, engpassZiel: null, unterZiel: null, glieder: a.glieder.map((g) => { const s = eins(`soll.glied.${g.nr}`), v = s ? wert(s, s.k) : null; return { nr: g.nr, label: g.label, gemessen: g.gemessen, ist: g.stunden, zielAnteil: typeof v === "number" ? v / 100 : null, zielStd: null, quelle: null, unterZiel: null }; }) }; }
    const k = E.kette.summe(WELT), soll = E.kette.sollJeGliederVoll(sollZeilen(probe), {}), basis = k.glieder[0].gemessen ? k.glieder[0].wirksam : null, lu = E.kette.sollLuecken(k, soll), eng = E.kette.engpassNachSoll(k, soll);
    return { echt: true, luecke: k.luecke, engpass: k.engpass, engpassZiel: eng.engpass, unterZiel: eng.luecke_h, basis, budget: E.kette.verlustBudget(soll, basis),
      glieder: k.glieder.map((g) => { const s = soll[g.nr]; return { nr: g.nr, label: g.label, gemessen: g.gemessen, ist: g.stunden, verlust: g.verlust, zielAnteil: g.nr === 1 ? 1 : s ? s.wert : null, zielStd: g.nr === 1 ? basis : s ? E.kette.sollJeGlied(basis, s.wert) : null,
        quelle: g.nr === 1 ? "aus dem Vertrag" : s ? QUELLE_WORT[s.quelle] || s.label : null, gedeckelt: s ? s.gedeckelt || null : null, unterZiel: lu[g.nr] != null ? lu[g.nr] : g.gemessen && g.nr > 1 ? 0 : null }; }) };
  }
  let KETTE = null; const ketteJetzt = () => (ohneFake() ? ketteGelesen() : KETTE || (KETTE = kette()));   // HOTFIX 19.12. : clé AN, toujours la dernière lecture de l'app
  // le poids de chaque profil dans l'écart (fonction de l'app : profilSollAusGesamt)
  function gewichte() { if (ohneFake() || !E || !WELT) return null; try { const k = E.kette.summe(WELT); return E.kette.profilGewichte(k, E.kette.sollJeGliederVoll(sollZeilen(), {}), []); } catch (e) { return null; } }
  // le câblage : ce que le réseau reconnaît (183 liens) et ce qu'il ferait pour un fait — n'écrit rien
  const draht = () => { if (!E) return null; if (!DRAHT) { try { DRAHT = E.netz.verdrahten({ stichtag: "2026-12-14" }); } catch (e) { console.error(e); DRAHT = null; } } return DRAHT; };
  const netz = () => { if (!E) return null; if (!NETZ) { try { NETZ = E.netz.bauen({ stichtag: "2026-12-14" }); } catch (e) { console.error(e); NETZ = null; } } return NETZ; };
  function erkennen(fakt, einstellungen) { const V = draht(); if (!V) return null; try { return E.netz.reaktion(V, fakt, { einstellungen: einstellungen || {} }); } catch (e) { return null; } }
  // tout ce qui démarre, signale ou termine un Ablauf : [{ id, quelle, typ, art, nach, wirkung, wenn, schutz }]
  function ausloeser() { const V = draht(); if (!V) return []; return V.startet.map((d) => { const i = d.von.indexOf(":"); return { id: d.id, quelle: d.von.slice(0, i), typ: d.von.slice(i + 1), art: d.art || null, nach: d.nach, nr: d.nr, wirkung: d.wirkung, wenn: d.wenn, schutz: d.schutz || [] }; }); }
  function ausfall(funktion) { const N = netz(); if (!N) return null; if (!AUSFALL.has(funktion)) { try { AUSFALL.set(funktion, E.netz.ausfallWirkung(N, funktion)); } catch (e) { AUSFALL.set(funktion, null); } } return AUSFALL.get(funktion); }
  const netzStufe = (d, einst) => { if (!E) return null; try { return E.netz.stufeVon(d, einst || {}); } catch (e) { return null; } };

  // ---------- la Selbstständigkeit : 5 crans, par Bereich ; la paie reste à 1 ----------
  const STUFEN = (E && E.selbst.STUFEN) || [{ n: 1, satz: "Ich informiere" }, { n: 2, satz: "Ich schlage vor" }, { n: 3, satz: "Ich mache es nach deinem Ja" }, { n: 4, satz: "Ich mache es selbst, du kannst widersprechen" }, { n: 5, satz: "Ich passe auch meine Schwellen an" }];
  const DU = { 1: "Du machst alles selbst.", 2: "Du liest den Vorschlag und machst es selbst.", 3: "Du sagst Ja oder Nein.", 4: "Du schaust zu und kannst widersprechen.", 5: "Du schaust zu. Lohn und Geld bleiben trotzdem bei dir." };
  const BEREICHE = (E && E.selbst.BEREICHE) || {};
  const num = (v) => { const m = /^(\d)/.exec(String(v == null ? "" : v)); return m ? +m[1] : typeof v === "number" ? v : null; };
  const selbstGlobal = () => { const s = eins("selbst.global"); return s ? num(wert(s, s.k)) || 1 : 1; };
  function selbstStufe(bereich) { if (bereich === "lohn") return 1; const s = bereich ? eins(`selbst.bereich.${bereich}`) : null, v = s ? num(wert(s, s.k)) : null; return v || selbstGlobal(); }
  // la table du serveur : quel Bereich donne son cran à quel domaine (supabase/migrations/20261214120200 · autopilot_bereich) ; recopiée, jamais calculée
  const DOM_BEREICH = { netz: "ablaeufe", plan: "planung", terrain: "terrain", ln: "leistung", geld: "geld", res: "ressourcen", verw: "konformitaet", komm: "kommunikation" };
  const DOMAENEN = (E && E.selbst.DOMAENEN) || Object.keys(DOM_BEREICH);
  // ce qu'un domaine a le droit de faire : demandé au vrai moteur (selbst.domaeneAn, selbst.darf) avec les crans et les clés réglés sur le dessin
  // art : "aus" (clé éteinte = le comportement d'aujourd'hui) · "vorschlag" (≤ 2) · "ja" (3 : prépare et attend un Ja) · "allein" (≥ 4) · null (pas de moteur)
  function domStand(dom, probe) {
    const W = Object.assign({}, MOTOR.w, probe || {}), lesen = (k) => { const s = eins(k); return s ? (Object.prototype.hasOwnProperty.call(W, k) ? W[k] : s.s) : null; };
    const ber = DOM_BEREICH[dom], glob = num(lesen("selbst.global")), eigen = ber ? num(lesen(`selbst.bereich.${ber}`)) : null, stufe = eigen || glob || 2;
    const meister = lesen("autopilot.meister"), dw = dom === "netz" ? meister : lesen(`autopilot.domaene.${dom}`), gelesen = meister != null && dw != null;
    const out = { dom, bereich: ber, name: BEREICHE[ber] || ber, stufe, eigen: !!eigen, gelesen, an: null, art: null };
    if (!E) return out;
    try { E.schalter.setzen("zwilling:autopilot_1214", meister === true); if (dom !== "netz") E.schalter.setzen(E.selbst.domaeneSchalter(dom), dw === true); E.selbst.stufenSetzen({ [dom]: stufe });
      out.an = E.selbst.domaeneAn(dom); out.art = !out.an ? "aus" : E.selbst.darf(dom, E.selbst.REGEL.ALLEIN) ? "allein" : E.selbst.darf(dom, E.selbst.REGEL.NACH_JA) ? "ja" : "vorschlag"; } catch (e) { /* le moteur ne casse jamais la page */ }
    return out;
  }
  const autopilotAn = (dom) => { const d = domStand(dom || "netz"); return d.an === true; };
  // la boucle de réglage de l'app (regelschleife.schritt / starten) : le levier proposé pour la halte où ça coince — rien n'est écrit
  function schleife(gestartet) {
    if (ohneFake() || !E || !WELT) return null;   // HOTFIX 19.12. : clé AN, la boucle ne tourne pas sur l'Übungswelt
    try { const k = E.kette.summe(WELT), soll = E.kette.sollJeGliederVoll(sollZeilen(), {}); let z = E.regelschleife.schritt(null, { kette: E.kette.mitSollEngpass(k, soll), aus: [], jetzt: "2026-12-14T06:00:00.000Z" });
      if (gestartet && z && z.stand === "vorschlag") z = E.regelschleife.starten(z, "2026-12-14T06:10:00.000Z");
      return z ? Object.assign({ messAbstandStd: E.regelschleife.MESS_ABSTAND_MS / 3600000 }, z) : null; } catch (e) { return null; }
  }
  const gliedHebel = (n) => { if (!E) return null; try { return E.regelschleife.gliedHebel(n); } catch (e) { return null; } };

  // les valeurs réelles changent (un réglage fait dans la Steuerung) : on relit le catalogue et on repeint
  function liveSetzen(w) { if (!window.PL_APP) return; window.PL_APP.werte = w || null; STELL = null; NACH_ORT = null; NACH_K = null; HOERER.forEach((f) => { try { f({ live: true }); } catch (e) { /* un écouteur */ } }); }
  PL.motor = { liveSetzen, MOTOR, echt: !!E, an: (fn) => HOERER.push(fn), katalog, fuer, eins, key, hat, wert, schritt, text, pruefen, optSperre, LOHN_SATZ, MACHBAR_SATZ, speichern, zurueck, allesZurueck, darfStellen, LEITUNG, NUR_LEITUNG,
    rolle: (r) => { if (r) rolle = r; return rolle; }, ebene: (e) => { if (e !== undefined) ebene = e; return ebene; },
    start: () => { const ok = echtStarten(); KETTE = null; return ok; }, kette, ketteJetzt, neu: () => { KETTE = null; }, gewichte, sollZeilen, erkennen, ausloeser, ausfall, netz, draht, netzStufe,
    STUFEN, DU, BEREICHE, DOMAENEN, DOM_BEREICH, domStand, schleife, gliedHebel, selbstGlobal, selbstStufe, autopilotAn, stufe5An, version: () => (E ? E.version : null) };
  PL.kette = () => ketteJetzt();
})();
