// ============================================================
//  PROJEKTIERUNG · LE BESOIN DE MATÉRIEL D'UN DOSSIER (calcul pur)
//
//  Le plan calculé (logic.js `planen`, dossier.js `planVon`) porte déjà tout
//  ce qu'il faut emporter, mais en quatre endroits : la `stueckliste` de
//  chaque feuille d'avertissement (systeme.js), les Feste Absperrungen
//  (festeAbsperrung.js, weitereProjektierungen.js), les signaux de voie
//  fermée et de caténaire (weitereProjektierungen.js) et, à part, la
//  Lf-Signalisierung (lfSignalisierung.js). Ce fichier les rassemble en UNE
//  liste, par famille, avec pour chaque position sa quantité, son unité, la
//  feuille ou la voie d'où elle vient et la source de la règle.
//
//  Trois règles :
//    · aucune quantité n'est inventée. Ce que le plan ne calcule pas sort
//      avec `menge: null` et une alerte « Angabe fehlt » ; le planificateur
//      peut alors saisir la quantité (champ `bedarf.mengen` du dossier), et
//      la position dit qu'elle vient d'une saisie ;
//    · la réserve est un réglage du dossier (`bedarf.reserveProzent`,
//      `bedarf.reserveStueck`), à 0 par défaut et borné : aucune source
//      publique ne fixe de réserve, la maison la décide ;
//    · le matériel reste-t-il posé entre deux Schichten ? C'est une saisie
//      (`bedarf.bleibtLiegen`). Sans elle, seuls les jours de Schicht comptent
//      et l'alerte le dit.
//
//  Tout ce que ce module garde tient dans UN champ du dossier :
//  `optionen.bedarf = { reserveProzent, reserveStueck, bleibtLiegen,
//  jePosten: {signalhorn, fahne, lampe}, mengen: {schluessel: n},
//  zuordnung: {schluessel: artikelId} }`.
// ============================================================
import { PARAMETER } from "./regelwerk.js";
import { PARAMETER_WEITERE } from "./weitereProjektierungen.js";
import { LF_MAGNET, LF_MATERIAL_BUE, LF_MATERIAL_LICHTER, LF_MATERIAL_PFEIL, lfMaterialSignal } from "./blattLfWortlaut.js";
import { kennzifferText } from "./lfSchema.js";
import { kmText } from "./schema.js";
import { EINHEIT_WORT, FAMILIE_WORT, POSITION_WORT, POSTEN_WORT, QUELLE } from "./hinweisTextBedarf.js";
import { materialHausregelnAn } from "./schalter.js";

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const EPS = 1e-9;
const rund2 = (x) => Math.round(x * 100) / 100;
const STUECK = EINHEIT_WORT.stueck;
const METER = EINHEIT_WORT.meter;

/** Le champ du dossier (dossier.js : DOSSIER_ANGABEN) qui porte les réglages du besoin. */
export const BEDARF_FELD = "bedarf";
export const BEDARF_FAMILIEN = Object.freeze(Object.keys(FAMILIE_WORT));
/** Ce qu'un poste porte : rien n'est supposé, le nombre par poste se saisit. */
export const POSTEN_AUSRUESTUNG = Object.freeze(["signalhorn", "fahne", "lampe"]);
/** Ce qu'un Warngeber demande en plus et que le plan ne calcule pas : le nombre par Warngeber est une règle de la maison. */
export const WARNGEBER_ZUBEHOER = Object.freeze(["warngeber_optisch", "warngeber_halterung", "stromversorgung"]);

/** Les réglages, leurs bornes et leur source. `wert` est le défaut ; `null` = pas de défaut. */
export const BEDARF_PARAMETER = Object.freeze({
  reserveProzent: Object.freeze({ wert: 0, einheit: "%", min: 0, max: 50, quelle: QUELLE.reserve }),
  reserveStueck: Object.freeze({ wert: 0, einheit: STUECK, min: 0, max: 20, ganz: true, quelle: QUELLE.reserve }),
  jePosten: Object.freeze({ wert: null, einheit: STUECK, min: 0, max: 5, ganz: true, quelle: QUELLE.posten }),
  jeWarngeber: Object.freeze({ wert: null, einheit: STUECK, min: 0, max: 5, ganz: true, quelle: QUELLE.jeWarngeberHaus }),
  menge: Object.freeze({ wert: null, min: 0, max: 100000, quelle: QUELLE.eingabe }),
});

/** Une valeur hors des bornes d'un réglage ? (`null`/`undefined` = retirer la saisie : admis.) */
export function bedarfWertFehler(feld, wert) {
  const p = BEDARF_PARAMETER[feld];
  if (!p) return true;
  if (wert == null) return false;
  if (!istZahl(wert) || wert < p.min - EPS || wert > p.max + EPS) return true;
  return Boolean(p.ganz) && !Number.isInteger(wert);
}

/** Les règles de la maison pour le matériel (17.11.2026) : les champs admis dans `haus.bedarf`. */
export const BEDARF_HAUS_FELDER = Object.freeze(["reserveProzent", "reserveStueck", "bleibtLiegen", "jePosten", "jeWarngeber"]);
const HAUS_JE = Object.freeze({ jePosten: POSTEN_AUSRUESTUNG, jeWarngeber: WARNGEBER_ZUBEHOER });

/**
 * `haus.bedarf` tel qu'il se range : seulement des champs connus, dans leurs bornes ; `null` retire.
 * @returns {{fehler:true, parameter:string}|{rein:object|undefined}}
 */
export function bedarfHausWerte(wert) {
  if (wert == null) return { rein: undefined };
  if (typeof wert !== "object" || Array.isArray(wert)) return { fehler: true, parameter: BEDARF_FELD };
  const rein = {};
  for (const [k, v] of Object.entries(wert)) {
    if (!BEDARF_HAUS_FELDER.includes(k)) return { fehler: true, parameter: `${BEDARF_FELD}.${k}` };
    if (v == null) continue;
    if (k === "bleibtLiegen") { if (typeof v !== "boolean") return { fehler: true, parameter: `${BEDARF_FELD}.${k}` }; rein[k] = v; continue; }
    if (HAUS_JE[k]) {
      if (typeof v !== "object" || Array.isArray(v)) return { fehler: true, parameter: `${BEDARF_FELD}.${k}` };
      const je = {};
      for (const [art, n] of Object.entries(v)) {
        if (!HAUS_JE[k].includes(art) || (n != null && bedarfWertFehler(k, n))) return { fehler: true, parameter: `${BEDARF_FELD}.${k}.${art}` };
        if (n != null) je[art] = n;
      }
      if (Object.keys(je).length) rein[k] = je;
      continue;
    }
    if (bedarfWertFehler(k, v)) return { fehler: true, parameter: `${BEDARF_FELD}.${k}` };
    rein[k] = v;
  }
  return { rein: Object.keys(rein).length ? rein : undefined };
}

/**
 * Les réglages du besoin : la saisie du dossier, sinon la règle de la maison, sinon le défaut.
 * Une valeur hors bornes n'est PAS appliquée : la suivante vaut, et `verstoesse` la nomme.
 * `herkunft` dit d'où vient chaque réglage : "dossier", "haus" ou "standard".
 * @param {object} optionen  les `optionen` du dossier
 * @param {object} [hausBedarf]  `haus.bedarf` (règles de la maison), déjà filtré par la clé
 */
export function bedarfEinstellungen(optionen = {}, hausBedarf = undefined) {
  const roh = (optionen && optionen[BEDARF_FELD]) || {};
  const h = bedarfHausWerte(hausBedarf);
  const hausW = (!h.fehler && h.rein) || {};
  const verstoesse = [];
  const herkunft = { jePosten: {} };
  const lies = (feld, wert, name = feld, vomHaus = undefined, merke = () => {}) => {
    if (wert != null && !bedarfWertFehler(feld, wert)) { merke("dossier"); return wert; }
    if (wert != null) verstoesse.push({ parameter: name });
    if (vomHaus != null) { merke("haus"); return vomHaus; }
    merke("standard");
    return BEDARF_PARAMETER[feld].wert;
  };
  const jePosten = {};
  for (const k of POSTEN_AUSRUESTUNG) jePosten[k] = lies("jePosten", (roh.jePosten || {})[k], `jePosten.${k}`, (hausW.jePosten || {})[k], (w) => { herkunft.jePosten[k] = w; });
  const mengen = {};
  const ungueltig = [];
  for (const [k, v] of Object.entries(roh.mengen || {})) {
    if (v == null) continue;
    if (bedarfWertFehler("menge", v)) ungueltig.push(k); else mengen[k] = v;
  }
  const zuordnung = {};
  for (const [k, v] of Object.entries(roh.zuordnung || {})) if (typeof v === "string" && v.trim()) zuordnung[k] = v.trim();
  const eigenLiegen = roh.bleibtLiegen === true ? true : roh.bleibtLiegen === false ? false : null;
  herkunft.bleibtLiegen = eigenLiegen != null ? "dossier" : hausW.bleibtLiegen != null ? "haus" : "standard";
  return {
    reserveProzent: lies("reserveProzent", roh.reserveProzent, "reserveProzent", hausW.reserveProzent, (w) => { herkunft.reserveProzent = w; }),
    reserveStueck: lies("reserveStueck", roh.reserveStueck, "reserveStueck", hausW.reserveStueck, (w) => { herkunft.reserveStueck = w; }),
    bleibtLiegen: eigenLiegen != null ? eigenLiegen : hausW.bleibtLiegen != null ? hausW.bleibtLiegen : null,
    jePosten, jeWarngeber: { ...(hausW.jeWarngeber || {}) }, mengen, zuordnung, verstoesse, ungueltig, herkunft, haus: hausW,
  };
}

/**
 * La valeur neuve du champ `bedarf` du dossier après une saisie.
 * `pfad` : ["reserveProzent"], ["mengen", schluessel], ["zuordnung", schluessel], ["jePosten", "fahne"]…
 * `wert` undefined retire la saisie ; un champ vidé rend `undefined`.
 */
export function bedarfOption(optionen, pfad, wert) {
  const alt = (optionen && optionen[BEDARF_FELD]) || {};
  const neu = { ...alt };
  if (pfad.length === 1) {
    if (wert === undefined) delete neu[pfad[0]]; else neu[pfad[0]] = wert;
  } else {
    const teil = { ...(alt[pfad[0]] || {}) };
    if (wert === undefined) delete teil[pfad[1]]; else teil[pfad[1]] = wert;
    if (Object.keys(teil).length) neu[pfad[0]] = teil; else delete neu[pfad[0]];
  }
  return Object.keys(neu).length ? neu : undefined;
}

/** Ce que la réserve ajoute à une quantité : le pourcentage arrondi vers le
 *  haut (une pièce ne se coupe pas, un mètre entamé se pose), puis les
 *  pièces en plus pour ce qui se compte à la pièce. */
export function reserveVon(menge, einheit, einstellungen) {
  if (!istZahl(menge) || menge <= 0) return 0;
  const e = einstellungen || {};
  const prozent = istZahl(e.reserveProzent) ? e.reserveProzent : 0;
  const stueck = einheit === STUECK && istZahl(e.reserveStueck) ? e.reserveStueck : 0;
  const mehr = prozent > 0 ? Math.ceil(menge * (1 + prozent / 100) - EPS) - menge : 0;
  return rund2(Math.max(0, mehr) + stueck);
}

const blattOrt = (b) => (b.schutzgleise || []).join(" / ");
const km = (x) => (istZahl(x) ? `km ${kmText(x)}` : null);

/** Le ramasseur : une position par clé, chaque apport garde d'où il vient. */
function sammler() {
  const positionen = new Map();
  return {
    nimm(def, herkunft) {
      if (!positionen.has(def.schluessel)) {
        positionen.set(def.schluessel, {
          schluessel: def.schluessel, familie: def.familie, art: def.art, bezeichnung: def.bezeichnung || POSITION_WORT[def.art] || def.art,
          einheit: def.einheit || STUECK, quelle: def.quelle, mass: def.mass === true, offen: def.offen === true,
          systemId: def.systemId || null, suchname: def.suchname || null, herkunft: [],
        });
      }
      positionen.get(def.schluessel).herkunft.push({ ort: herkunft.ort || null, gleis: herkunft.gleis || null, menge: istZahl(herkunft.menge) ? herkunft.menge : null, angabe: herkunft.angabe || null, fehlt: herkunft.fehlt || null });
    },
    alle: () => [...positionen.values()],
  };
}

// ── 1. Le système d'avertissement : la stueckliste de chaque feuille ──
function warnsystem(plan, s, einstellungen = {}) {
  const blaetter = ((plan && plan.blaetter) || []).filter((b) => b.blattArt === "warnsystem");
  const f = { familie: "warnsystem" };
  for (const b of blaetter) {
    const ort = blattOrt(b);
    const l = b.stueckliste;
    const systemId = (b.system && b.system.id) || null;
    if (!l) {
      // La feuille n'a pas de liste (profil inconnu, écart ou longueur manquants) : rien n'est repris d'ailleurs.
      for (const art of ["zentrale", "warngeber_funk"]) s.nimm({ ...f, schluessel: art, art, quelle: QUELLE[art] || QUELLE.warngeber }, { ort, menge: null, fehlt: "bedarf_keine_stueckliste" });
      continue;
    }
    s.nimm({ ...f, schluessel: "zentrale", art: "zentrale", quelle: QUELLE.zentrale }, { ort, menge: l.zentralen });
    const wg = l.warngeber || {};
    const wgAngabe = [istZahl(wg.abstandM) ? `Abstand ${String(wg.abstandM).replace(".", ",")} m` : null,
      istZahl(wg.nachAufstellregel) && wg.nachAufstellregel !== wg.gesamt ? `nach Aufstellregel der DB ${wg.nachAufstellregel}` : null].filter(Boolean).join(" · ");
    const wgQuelle = `${QUELLE.warngeber} (${PARAMETER.abstandWarngeberM.quelle})`;
    if (wg.funk > 0) s.nimm({ ...f, schluessel: "warngeber_funk", art: "warngeber_funk", quelle: wgQuelle }, { ort, menge: wg.funk, angabe: wgAngabe });
    if (wg.kabel > 0) s.nimm({ ...f, schluessel: "warngeber_kabel", art: "warngeber_kabel", quelle: wgQuelle }, { ort, menge: wg.kabel, angabe: wgAngabe });
    if (b.einschaltArt === "technisch") {
      const stellen = (l.einschaltstellen || []).map((e) => km(e.km)).filter(Boolean).join(" · ");
      s.nimm({ ...f, schluessel: `detektor|${l.detektor || ""}`, art: "detektor", bezeichnung: l.detektor ? `${POSITION_WORT.detektor} ${l.detektor}` : POSITION_WORT.detektor, quelle: QUELLE.detektor, suchname: l.detektor || null },
        { ort, menge: l.detektoren, angabe: stellen, fehlt: l.detektor ? "bedarf_detektor_anzahl_unbekannt" : "bedarf_detektor_nicht_gewaehlt" });
    }
    if (l.sender > 0) s.nimm({ ...f, schluessel: "sender", art: "sender", quelle: QUELLE.sender }, { ort, menge: l.sender });
    if (l.handschalter > 0) s.nimm({ ...f, schluessel: "handschalter", art: "handschalter", quelle: QUELLE.handschalter }, { ort, menge: l.handschalter });
    if (l.repeater > 0) s.nimm({ ...f, schluessel: "repeater", art: "repeater", quelle: QUELLE.repeater }, { ort, menge: l.repeater });
    if (l.kabel) {
      const ganz = istZahl(l.kabel.gesamtM);
      s.nimm({ ...f, schluessel: "kabel", art: "kabel", einheit: METER, quelle: QUELLE.kabel },
        { ort, menge: ganz ? l.kabel.gesamtM : null, angabe: ganz ? null : `Warngeberkette ${l.kabel.ketteM} m`, fehlt: "bedarf_kabel_strecke_unbekannt" });
    }
    // Le Lager de la maison compte l'ATWS au mètre : la longueur avertie est
    // une MESURE (pas un appareil), rendue pour pouvoir lui apparier un article.
    s.nimm({ ...f, schluessel: "atws_strecke", art: "atws_strecke", einheit: METER, quelle: QUELLE.atws_strecke, mass: true, systemId },
      { ort, menge: istZahl(wg.laengeM) ? wg.laengeM : null, fehlt: "bedarf_warnlaenge_fehlt" });
  }
  // Ce qu'un système demande et que le plan ne calcule pas : nommé, jamais chiffré.
  // Avec une règle de la maison (pièces par Warngeber), la quantité suit le nombre de Warngeber du plan ;
  // 0 = la maison n'en emporte pas ; une saisie du planificateur sur le dossier passe devant.
  if (blaetter.length) {
    const ort = blaetter.map(blattOrt).join(" · ");
    const zahlen = blaetter.map((b) => (b.stueckliste && b.stueckliste.warngeber ? (b.stueckliste.warngeber.funk || 0) + (b.stueckliste.warngeber.kabel || 0) : null));
    const warngeber = zahlen.every(istZahl) ? zahlen.reduce((a, b) => a + b, 0) : null;
    const jeW = einstellungen.jeWarngeber || {};
    const eigen = einstellungen.mengen || {};
    for (const art of WARNGEBER_ZUBEHOER) {
      const je = jeW[art];
      if (istZahl(je) && !istZahl(eigen[art])) {
        if (je === 0) continue;
        if (istZahl(warngeber) && warngeber > 0) { s.nimm({ ...f, schluessel: art, art, quelle: QUELLE.jeWarngeberHaus }, { ort, menge: je * warngeber, angabe: `${warngeber} Warngeber` }); continue; }
      }
      s.nimm({ ...f, schluessel: art, art, quelle: QUELLE.offen, offen: true }, { ort, menge: null, fehlt: "bedarf_nicht_berechnet" });
    }
  }
  return blaetter;
}

// ── 2. La Feste Absperrung : longueur, éléments, poteaux ──
function festeAbsperrungen(plan, s) {
  const reich = plan && plan.weitere && plan.weitere.festeAbsperrungen;
  const liste = (reich && reich.length ? reich : (plan && plan.festeAbsperrungen)) || [];
  const f = { familie: "feste_absperrung" };
  for (const a of liste) {
    const ort = a.name || a.gleis;
    const wo = { ort, gleis: a.gleis };
    if (a.fehler) { s.nimm({ ...f, schluessel: "fa_meter", art: "fa_meter", einheit: METER, quelle: QUELLE.fa_meter }, { ...wo, menge: null, fehlt: a.fehler }); continue; }
    const strecke = [km(a.kmVon), km(a.kmBis)].filter(Boolean).join(" – ");
    s.nimm({ ...f, schluessel: "fa_meter", art: "fa_meter", einheit: METER, quelle: `${QUELLE.fa_meter} (${PARAMETER.faUeberstandM.quelle})` },
      { ...wo, menge: a.gesamtM, angabe: [strecke, a.ueberstandM ? `Überstand ${a.ueberstandM} m je Ende` : null].filter(Boolean).join(" · ") });
    s.nimm({ ...f, schluessel: "fa_element", art: "fa_element", quelle: `${QUELLE.fa_element} (${PARAMETER.faElementLaengeM.quelle})` },
      { ...wo, menge: a.elemente, angabe: istZahl(a.felderMin) ? `mindestens ${a.felderMin} Felder` : null, fehlt: "fa_element_fehlt" });
    s.nimm({ ...f, schluessel: "fa_pfosten", art: "fa_pfosten", quelle: `${QUELLE.fa_pfosten} (${PARAMETER.faPfostenAbstandM.quelle})` },
      { ...wo, menge: a.pfosten, fehlt: "fa_element_fehlt" });
  }
}

// ── 3. Les signaux : Sh 2, El 6, terres ──
function signale(plan, s) {
  const w = (plan && plan.weitere) || {};
  for (const x of w.sperrsignale || []) {
    const wo = { ort: x.name || x.gleis, gleis: x.gleis };
    const def = { familie: "signalisierung", schluessel: "sh2", art: "sh2", quelle: `${QUELLE.sh2} (${PARAMETER_WEITERE.sh2SicherheitsabstandM.quelle})` };
    if (x.fehler) s.nimm(def, { ...wo, menge: null, fehlt: x.fehler });
    else s.nimm(def, { ...wo, menge: x.anzahl, angabe: (x.signale || []).map((z) => km(z.km)).filter(Boolean).join(" · ") });
  }
  const ol = w.oberleitung;
  if (ol && !ol.fehler && ol.ausgeschaltet === true) {
    const ort = [km(ol.schaltKmVon), km(ol.schaltKmBis)].filter(Boolean).join(" – ");
    const vorschlag = (ol.signale || []).some((z) => z.vorschlag);
    s.nimm({ familie: "oberleitung", schluessel: "el6", art: "el6", quelle: QUELLE.el6 },
      { ort, menge: (ol.signale || []).length, angabe: [(ol.signale || []).map((z) => km(z.km)).filter(Boolean).join(" · "), vorschlag ? "Vorschlag" : null].filter(Boolean).join(" · ") });
    s.nimm({ familie: "oberleitung", schluessel: "erdungsgarnitur", art: "erdungsgarnitur", quelle: PARAMETER_WEITERE.erdungsgarniturenAnzahl.quelle },
      { ort, menge: ol.erdungsgarniturenAnzahl, fehlt: "bahnerdung_angaben_fehlen" });
  }
}

// ── 4. La Lf-Signalisierung : le `material` de lfPlanen(), s'il est fourni ──
function lfSignale(lfPlan, s) {
  const m = lfPlan && lfPlan.material;
  if (!m) return;
  const f = { familie: "signalisierung", quelle: QUELLE.lf };
  const ort = "Lf-Signalisierung";
  const kz = Object.entries(m.jeKennziffer || {}).map(([k, n]) => { const [signal, wert] = k.split("|"); return { signal, wert: Number(wert), n }; })
    .sort((a, b) => a.signal.localeCompare(b.signal) || a.wert - b.wert);
  for (const x of kz) {
    s.nimm({ ...f, schluessel: `${x.signal}|${x.wert}`, art: x.signal, bezeichnung: lfMaterialSignal(x.signal, kennzifferText(x.wert)) }, { ort, menge: x.n });
  }
  if (m.lf1Lichter) s.nimm({ ...f, schluessel: "lf1_lichter", art: "lf1_lichter", bezeichnung: LF_MATERIAL_LICHTER }, { ort, menge: m.lf1Lichter });
  if (m.lf2) s.nimm({ ...f, schluessel: "lf2", art: "lf2" }, { ort, menge: m.lf2 });
  if (m.lf3) s.nimm({ ...f, schluessel: "lf3", art: "lf3" }, { ort, menge: m.lf3 });
  if (m.richtungspfeile) s.nimm({ ...f, schluessel: "richtungspfeil", art: "richtungspfeil", bezeichnung: LF_MATERIAL_PFEIL }, { ort, menge: m.richtungspfeile });
  if (m.bueTafeln) s.nimm({ ...f, schluessel: "bue_tafel", art: "bue_tafel", bezeichnung: LF_MATERIAL_BUE }, { ort, menge: m.bueTafeln });
  for (const [art, n] of Object.entries(m.magnete || {})) {
    s.nimm({ ...f, schluessel: `magnet|${art}`, art: "magnet", bezeichnung: LF_MAGNET[art] || String(art), quelle: QUELLE.magnet, suchname: LF_MAGNET[art] || null }, { ort, menge: n });
  }
}

// ── 4 bis. Les listes d'autres calculs, reçues en paramètre : [{ artikel, menge, einheit }] ──
const WEITERE_FAMILIE = { lf: "signalisierung", lfMaterial: "signalisierung", fa: "feste_absperrung", faMaterial: "feste_absperrung" };
const einheitVon = (e) => { const t = String(e || "").trim().toLowerCase(); return ["m", "meter", "lfm", "mtr"].includes(t) ? METER : ["", "stk", "stück", "stueck", "st"].includes(t) ? STUECK : String(e).trim(); };
/**
 * `weitereListen` : { nom: [{ artikel, menge, einheit, ort?, gleis?, quelle? }] } ou
 * [{ name, familie?, quelle?, liste: [...] }]. Aucun import en dur : celui qui
 * calcule la liste (lfMaterial, faMaterial, sonderMaterial…) la passe.
 */
function weitereListenLesen(weitereListen, s) {
  const eintraege = Array.isArray(weitereListen) ? weitereListen : Object.entries(weitereListen || {}).map(([name, liste]) => ({ name, liste }));
  for (const e of eintraege) {
    if (!e) continue;
    const name = e.name || "weitere";
    const familie = BEDARF_FAMILIEN.includes(e.familie) ? e.familie : WEITERE_FAMILIE[name] || "weitere";
    for (const x of Array.isArray(e.liste) ? e.liste : []) {
      if (!x || !String(x.artikel || "").trim()) continue;
      const artikel = String(x.artikel).trim();
      s.nimm({ familie, schluessel: `w|${name}|${artikel}`, art: x.art || "weitere", bezeichnung: artikel, einheit: einheitVon(x.einheit), quelle: x.quelle || e.quelle || QUELLE.weitere, suchname: artikel },
        { ort: x.ort || e.ort || name, gleis: x.gleis, menge: x.menge, fehlt: "bedarf_angabe_fehlt" });
    }
  }
}

/** Les postes que le plan compte, par espèce. `null` = nombre pas encore connu. */
export function postenZahlen(plan, blaetter) {
  const w = (plan && plan.weitere) || {};
  const summe = (werte) => (werte.some((x) => !istZahl(x)) ? null : werte.reduce((a, b) => a + b, 0));
  const plaene = w.postenplaene || [];
  const sicherung = summe(plaene.filter((p) => !p.fehler).flatMap((p) => [p.anzahl.aussenposten, p.anzahl.zwischenposten, p.anzahl.innenposten])
    .concat(plaene.some((p) => p.fehler) ? [null] : []));
  // Le nombre d'Überwachungsposten se saisit une fois : la mesure le porte, sinon le plan de postes.
  const ueberwachung = (w.ueberwachung || []).length ? summe(w.ueberwachung.map((u) => u.anzahl))
    : summe(plaene.filter((p) => !p.fehler).map((p) => p.anzahl.ueberwachungsposten));
  const absperr = summe((w.absperrposten || []).map((a) => (a.fehler ? null : a.anzahl)));
  const handschalter = summe((blaetter || []).filter((b) => b.stueckliste).map((b) => b.stueckliste.handschalter));
  return { sicherungsposten: sicherung, ueberwachungsposten: ueberwachung, absperrposten: absperr, handschalterposten: handschalter };
}

// ── 5. L'équipement des postes : postes du plan × pièces par poste (saisi) ──
function postenAusruestung(plan, blaetter, einstellungen, s) {
  const zahlen = postenZahlen(plan, blaetter);
  const arten = Object.keys(zahlen).filter((k) => zahlen[k] !== 0);
  if (!arten.length) return;
  for (const art of POSTEN_AUSRUESTUNG) {
    const je = einstellungen.jePosten[art];
    if (je === 0) continue;                      // le planificateur a dit : aucun
    for (const k of arten) {
      const n = zahlen[k];
      s.nimm({ familie: "posten", schluessel: art, art, quelle: einstellungen.herkunft && einstellungen.herkunft.jePosten[art] === "haus" ? QUELLE.postenHaus : QUELLE.posten },
        { ort: POSTEN_WORT[k], menge: istZahl(je) && istZahl(n) ? je * n : null, angabe: istZahl(n) ? `${n} Posten` : null, fehlt: istZahl(je) ? "bedarf_postenzahl_unbekannt" : "bedarf_posten_ausruestung_fehlt" });
    }
  }
}

const isoTag = (t) => (/^\d{4}-\d{2}-\d{2}$/.test(String(t || "")) ? String(t) : null);
const FENSTER_MAX_TAGE = 400;
/** Tous les jours de `von` à `bis`, bornes comprises. */
function tageVonBis(von, bis) {
  const aus = [];
  const ende = Date.parse(`${bis}T00:00:00Z`);
  for (let t = Date.parse(`${von}T00:00:00Z`); t <= ende && aus.length < FENSTER_MAX_TAGE; t += 86400000) aus.push(new Date(t).toISOString().slice(0, 10));
  return aus;
}

/**
 * Le besoin vu par Schicht. Le lot complet doit être en place à CHAQUE
 * Schicht ; ce que `bleibtLiegen` change, c'est quand il sort du Lager et
 * quels jours il y manque :
 *   true  → sorti une fois, à la première Schicht, lié du premier au dernier jour ;
 *   false → sorti et rendu à chaque Schicht, lié les seuls jours de Schicht ;
 *   null  → pas dit : seule la première sortie est sûre, et seuls les jours
 *           de Schicht comptent (le minimum certain).
 * @param {Array|{schichten:Array}} schichten  rendu par wochenplan.js `schichtenZumPlan`
 */
export function bedarfJeSchicht(schichten, bleibtLiegen = null) {
  const roh = Array.isArray(schichten) ? schichten : (schichten && schichten.schichten) || [];
  const mit = roh.filter((x) => x && isoTag(x.datum)).sort((a, b) => a.datum.localeCompare(b.datum) || (a.wi - b.wi) || (a.bi - b.bi));
  const zeilen = mit.map((x, i) => ({
    datum: x.datum, baustelle: x.baustelle || "", wi: x.wi, bi: x.bi, tag: x.tag, imZeitraum: x.imZeitraum ?? null,
    ausgabe: i === 0 ? true : bleibtLiegen === true ? false : bleibtLiegen === false ? true : null,
  }));
  const tage = [...new Set(mit.map((x) => x.datum))];
  const von = tage[0] || null;
  const bis = tage[tage.length - 1] || null;
  return {
    zeilen, ohneDatum: roh.length - mit.length,
    fenster: { von, bis, durchgehend: bleibtLiegen === true, tage: bleibtLiegen === true && von ? tageVonBis(von, bis) : tage },
    ausgaben: zeilen.filter((z) => z.ausgabe === true).length, ausgabenOffen: zeilen.filter((z) => z.ausgabe == null).length,
  };
}

/** Une vitesse abaissée sur une voie parcourue : une Langsamfahrstelle est probable. */
const hatLangsamfahrstelle = (modell) => ((modell && modell.gleise) || []).some((g) => g.fahrten !== false
  && istZahl(g.vArbeitKmh) && istZahl(g.vZulKmh) && g.vArbeitKmh > 0 && g.vArbeitKmh < g.vZulKmh);

/**
 * La liste de matériel complète d'un dossier.
 *
 * @param {object} plan   rendu par planen() / planVon()
 * @param {object} mehr
 *   optionen   les `optionen` du dossier (champ `bedarf`) ;
 *   modell     le plan lu (pour reconnaître une Langsamfahrstelle) ;
 *   lfPlan     rendu par lfPlanen(), si la Lf-Signalisierung est projetée ;
 *   schichten  rendu par schichtenZumPlan() ; absent = pas de vue par Schicht ;
 *   weitereListen  listes d'autres calculs, forme [{ artikel, menge, einheit }] (voir weitereListenLesen).
 * @returns {{positionen:Array, familien:Array<{familie:string, wort:string, positionen:Array}>,
 *   summe:{positionen:number, offen:number, stueck:number, meter:number, reserve:number},
 *   einstellungen:object, schichten:object|null, hinweise:Array<{code:string}>}}
 *   Une position : { schluessel, familie, art, bezeichnung, einheit, menge|null, bekannt|null, reserve,
 *   mengeMitReserve|null, herkunft:[{ort, gleis, menge, angabe}], quelle, eingabe, fehlt|null, mass, offen }.
 */
export function bedarfVon(plan, { optionen = {}, modell = null, lfPlan = null, schichten, weitereListen = null, haus = undefined } = {}) {
  // Les règles de la maison pour le matériel ne valent que derrière leur clé (schalter.js) ; éteinte : le calcul d'avant.
  const einstellungen = bedarfEinstellungen(optionen, haus && materialHausregelnAn() ? haus[BEDARF_FELD] : undefined);
  const hinweise = [];
  for (const v of einstellungen.verstoesse) hinweise.push({ code: "bedarf_reserve_ausserhalb", name: v.parameter });
  for (const k of einstellungen.ungueltig) hinweise.push({ code: "bedarf_eingabe_ungueltig", name: k });

  const s = sammler();
  const blaetter = warnsystem(plan, s, einstellungen);
  for (const b of blaetter) if (!b.stueckliste) hinweise.push({ code: "bedarf_keine_stueckliste", gleis: blattOrt(b) });
  festeAbsperrungen(plan, s);
  signale(plan, s);
  lfSignale(lfPlan, s);
  weitereListenLesen(weitereListen, s);
  postenAusruestung(plan, blaetter, einstellungen, s);
  if (!lfPlan && hatLangsamfahrstelle(modell)) hinweise.push({ code: "bedarf_lf_nicht_im_dossier" });

  const positionen = s.alle().map((p) => {
    const offen = p.herkunft.find((h) => h.menge == null);
    const bekannt = rund2(p.herkunft.reduce((a, h) => a + (h.menge || 0), 0));
    let menge = offen ? null : bekannt;
    let fehlt = offen ? offen.fehlt || "bedarf_angabe_fehlt" : null;
    let eingabe = false;
    let quelle = p.quelle;
    // Ce que le plan ne chiffre pas, le planificateur peut le saisir ; une quantité calculée ne se remplace pas.
    if (menge == null && istZahl(einstellungen.mengen[p.schluessel])) { menge = einstellungen.mengen[p.schluessel]; fehlt = null; eingabe = true; quelle = QUELLE.eingabe; }
    const reserve = p.mass || menge == null ? 0 : reserveVon(menge, p.einheit, einstellungen);
    return {
      ...p, quelle, menge, bekannt: offen && p.herkunft.some((h) => h.menge != null) ? bekannt : null, fehlt, eingabe,
      reserve, mengeMitReserve: menge == null ? null : rund2(menge + reserve),
    };
  }).sort((a, b) => BEDARF_FAMILIEN.indexOf(a.familie) - BEDARF_FAMILIEN.indexOf(b.familie));

  for (const p of positionen) {
    if (p.menge != null) continue;
    hinweise.push({ code: p.offen ? "bedarf_nicht_berechnet" : "bedarf_angabe_fehlt", name: p.schluessel, position: p.bezeichnung, grund: p.fehlt });
  }

  let schichtTeil = null;
  if (schichten !== undefined) {
    schichtTeil = bedarfJeSchicht(schichten, einstellungen.bleibtLiegen);
    if (!schichtTeil.zeilen.length) hinweise.push({ code: "bedarf_schichten_fehlen" });
    else if (schichtTeil.zeilen.length > 1 && einstellungen.bleibtLiegen == null) hinweise.push({ code: "bedarf_verbleib_angabe_fehlt" });
    if (schichtTeil.ohneDatum > 0) hinweise.push({ code: "bedarf_schicht_ohne_datum" });
  }

  const gezaehlt = positionen.filter((p) => p.menge != null && !p.mass);
  const summeVon = (einheit, feld) => rund2(gezaehlt.filter((p) => p.einheit === einheit).reduce((a, p) => a + p[feld], 0));
  return {
    positionen,
    familien: BEDARF_FAMILIEN.map((familie) => ({ familie, wort: FAMILIE_WORT[familie], positionen: positionen.filter((p) => p.familie === familie) })).filter((f) => f.positionen.length),
    summe: {
      positionen: positionen.filter((p) => p.menge != null).length, offen: positionen.filter((p) => p.menge == null).length,
      stueck: summeVon(STUECK, "mengeMitReserve"), meter: summeVon(METER, "mengeMitReserve"),
      reserve: rund2(gezaehlt.reduce((a, p) => a + p.reserve, 0)),
    },
    einstellungen, schichten: schichtTeil, hinweise,
  };
}

/**
 * La fonction principale, au contrat commun des calculs du module :
 * (modell, plan, optionen.bedarf, { haus, … }) → { …, hinweise }.
 * `mehr` : { haus, schichten, lfPlan, weitereListen }.
 */
export function bedarf(modell, plan, einstellungen, mehr = {}) {
  return bedarfVon(plan, { optionen: { [BEDARF_FELD]: einstellungen || undefined }, modell, lfPlan: mehr.lfPlan || null, schichten: mehr.schichten, weitereListen: mehr.weitereListen || null, haus: mehr.haus });
}

const deZahl = (x) => (x == null ? "" : String(x).replace(".", ","));

/** La liste en texte simple (presse-papiers, message) : une ligne par position. */
export function bedarfListeText(liste) {
  const zeilen = [];
  for (const f of (liste && liste.familien) || []) {
    zeilen.push(f.wort.toUpperCase());
    for (const p of f.positionen) {
      const menge = p.mengeMitReserve == null ? "Angabe fehlt" : `${deZahl(p.mengeMitReserve)} ${p.einheit}${p.reserve > 0 ? ` (davon Reserve ${deZahl(p.reserve)})` : ""}`;
      zeilen.push(`  ${p.bezeichnung}: ${menge}`);
    }
  }
  return zeilen.join("\n");
}
