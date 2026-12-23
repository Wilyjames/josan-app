// ============================================================
//  PROJEKTIERUNG · LA LF-SIGNALISIERUNG DANS LE DOSSIER (pur)
//
//  Trois choses, sans écran :
//    1. la SAISIE d'une Lf-Signalisierung (ce que l'écran tient et ce que le
//       dossier garde dans `optionen.lf`) et son passage vers `lfPlanen()` —
//       le même cœur pour l'outil libre (LfBereich) et pour le dossier
//       (LfAbschnitt) ;
//    2. `lfAusPlan()` : une saisie pré-remplie à partir du Sicherungsplan lu ;
//    3. `lfBerechnen()` : toutes les Lf-Signalisierungen d'un dossier, leurs
//       alertes et leur matériel (`lfMaterial()`).
//
//  Ce que le Sicherungsplan porte, et ce qu'il ne porte pas :
//    · voies, km de l'Arbeitsstelle (2.x), v zul (tableau 2.8) et vitesse à
//      l'Arbeitsstelle (tableau 2.9) : lus, posés tels quels ;
//    · le Bremsweg de la ligne : jamais dans le plan → vide (ou le réglage
//      `lfBremswegM` du dossier s'il a été saisi), l'alerte bloquante de
//      `lfPlanen()` le réclame ;
//    · le sens de marche en kilomètres et le sens habituel d'une voie : le
//      plan écrit « von A nach B », pas des km → les deux sens, avec alerte ;
//    · la Betra lue (betraLesenDb.js) porte ses Langsamfahrstellen, avec les
//      km des Lf 1, Lf 2 et Lf 3 : `lfAusBetra()` en fait une saisie, le sens
//      de marche se déduit de la place du Lf 1 (AVANT la zone), et
//      `lfBetraVergleich()` compare les signaux calculés à ceux de la Betra.
// ============================================================
import { zahlAusDe } from "../../lib/format.js"; import { kmZahl } from "./regeln.js";
import { kmText } from "./schema.js";
import { lfHinweisArt, lfPlanen } from "./lfSignalisierung.js";
import { lfMaterialZeilen } from "./blattLfPlan.js";
import { LF_STUECK } from "./blattLfWortlaut.js";

// Les valeurs de saisie ne portent pas de chiffre dans leur code : le chiffre
// vit dans le mot du métier, que ce tableau rend.
const MAGNET_NAME = Object.freeze({ tausend: "GM 1000 Hz", fuenfhundert: "GM 500 Hz", zweitausend: "GM 2000 Hz" });
const CODE = Object.freeze({ lfeins: "lf1", lfzwei: "lf2", lfdrei: "lf3", lfeinszwei: "lf1_lf2", lfbeginn: "lf12" });
export const LF_MAGNET_WAHL = Object.freeze(Object.entries(MAGNET_NAME));
export const lfCode = (wahl) => CODE[wahl];

/** Le poids des alertes que CE fichier ajoute à celles de lfSignalisierung.js. */
export const LF_AUS_PLAN_ART = Object.freeze({
  lf_aus_plan_richtung_pruefen: "zu_quittieren", lf_aus_plan_ohne_geschwindigkeit: "zu_quittieren",
  lf_aus_plan_keine_gleise: "zu_quittieren", lf_plan_ohne_signalisierung: "info",
  lf_aus_betra_pruefen: "zu_quittieren", lf_aus_betra_richtung_offen: "zu_quittieren", lf_aus_betra_gleis_offen: "zu_quittieren",
  lf_aus_betra_keine_la: "zu_quittieren", lf_betra_ohne_signalisierung: "zu_quittieren",
  lf_betra_signal_weicht_ab: "zu_quittieren", lf_betra_signal_fehlt: "zu_quittieren", lf_betra_kennziffer_weicht_ab: "zu_quittieren",
});
export const lfGewicht = (code) => LF_AUS_PLAN_ART[code] || lfHinweisArt(code);

export const lfZahlOderLeer = (text) => zahlAusDe(String(text ?? "").trim().replace(/^\+/, "")) ?? undefined;   // P1 23.12 : un Bremsweg « 1.000 » se lisait 1 m (aucun kilomètre ne passe ici : kmZahl)
const kmListe = (text) => String(text || "").split(/[;\s]+/).filter(Boolean).map((km) => ({ km }));
const gewaehlt = (wert) => (wert && wert !== "offen" ? wert : undefined);
const wort = (x) => (x == null ? "" : String(x).trim());

/** Une ligne de saisie vide (une Langsamfahrstelle). `id` ne sert qu'à la reconnaître. */
export function lfLeereStelle(id, mehr = {}) {
  return {
    id, gleis: "", kmVon: "", kmBis: "", vKmh: "", vGegen: "", vStrecke: "", bremswegM: "", lfAbstandM: "", verzweigungen: "", zusatz: "", hauptsignale: "",
    richtung: "beide", art: "regel", streckenart: "offen", ort: "offen", gewoehnlicheRichtung: "offen", richtungspfeil: "offen",
    bue: false, anzeigefuehrung: false, pzbRegel: false, etcsAusfahrt: false, magnete: [], ...mehr,
  };
}

/** Une Lf-Signalisierung vide. `start` : { id, kopf, bremsweg, bezug, absteigend, bemerkung, stellen }. */
export function lfLeereEingabe(start) {
  const s = start || {};
  return {
    id: s.id ?? 1,
    kopf: { strecke: "", betriebsstelle: "", betraNr: "", gueltigVom: "", gueltigBis: "", ...(s.kopf || {}) },
    bremsweg: s.bremsweg != null ? String(s.bremsweg) : "", bezug: s.bezug || "offen", absteigend: s.absteigend === true, bemerkung: s.bemerkung || "",
    stellen: s.stellen && s.stellen.length ? s.stellen.map((z, i) => lfLeereStelle(i + 1, z)) : [lfLeereStelle(1)],
    ...(s.planHinweise && s.planHinweise.length ? { planHinweise: [...s.planHinweise] } : {}),
  };
}

export const lfZeileLeer = (z) => !wort(z && z.kmVon) && !wort(z && z.kmBis) && !wort(z && z.vKmh);

/** Une ligne saisie → la zone que `lfPlanen()` attend. */
export function lfStelleAus(z) {
  const v = lfZahlOderLeer(z.vKmh);
  const gegen = lfZahlOderLeer(z.vGegen);
  return {
    gleis: z.gleis, kmVon: z.kmVon, kmBis: z.kmBis,
    vKmh: z.richtung === "beide" && gegen !== undefined ? { steigend: v, fallend: gegen } : v,
    richtungen: z.richtung === "beide" ? undefined : [z.richtung],
    art: z.art === "lfbeginn" ? CODE.lfbeginn : undefined,
    vStreckeKmh: lfZahlOderLeer(z.vStrecke), bremswegM: lfZahlOderLeer(z.bremswegM), lf1AbstandM: lfZahlOderLeer(z.lfAbstandM),
    streckenart: gewaehlt(z.streckenart), ort: gewaehlt(z.ort), gewoehnlicheRichtung: gewaehlt(z.gewoehnlicheRichtung),
    richtungspfeil: CODE[z.richtungspfeil], verzweigungen: kmListe(z.verzweigungen), zusatz: kmListe(z.zusatz), hauptsignale: kmListe(z.hauptsignale),
    bue: z.bue === true, anzeigefuehrung: z.anzeigefuehrung === true, pzbRegel: z.pzbRegel === true, etcsAusfahrt: z.etcsAusfahrt === true,
    magnete: (z.magnete || []).map((m) => ({ art: MAGNET_NAME[m.art], bezug: CODE[m.bezug], versatzM: lfZahlOderLeer(m.versatzM) || 0 })),
  };
}

/**
 * Le cœur commun des deux écrans : une saisie → le plan de `lfPlanen()`.
 * @returns {{plan:object, gefuellt:Array, hinweise:Array, sperrend:number}}
 *   `gefuellt` : les lignes non vides, dans l'ordre des index du plan ;
 *   `hinweise` : celles du pré-remplissage (encore ouvertes) puis celles du calcul.
 */
export function lfEingabePlanen(eingabe) {
  const e = eingabe || {};
  const gefuellt = (e.stellen || []).filter((z) => !lfZeileLeer(z));
  const plan = lfPlanen(gefuellt.map(lfStelleAus), { lfBremswegM: lfZahlOderLeer(e.bremsweg), pzbGm500Bezug: CODE[e.bezug] });
  const hinweise = [...(e.planHinweise || []).map((code) => ({ code })), ...plan.hinweise];
  return { plan, gefuellt, hinweise, sperrend: hinweise.filter((h) => lfGewicht(h.code) === "sperrend").length };
}

/** Le numéro de ligne (« 9999 » dans « 9999-2, von … nach … »), ou null. */
const streckenNr = (name) => { const m = /^\s*(\d{4})\b/.exec(String(name || "")); return m ? m[1] : null; };
const reduziert = (g) => typeof g.vArbeitKmh === "number" && g.vArbeitKmh > 0 && (typeof g.vZulKmh !== "number" || g.vArbeitKmh < g.vZulKmh);
/** Les voies du plan qui sont circulées et dont la vitesse est abaissée à l'Arbeitsstelle. */
export function lfGleiseMitLangsamfahrt(modell) {
  return ((modell && modell.gleise) || []).filter((g) => g && g.fahrten !== false && reduziert(g));
}

/**
 * Une Lf-Signalisierung pré-remplie à partir du Sicherungsplan.
 *
 * @param {object} modell    le plan lu corrigé (siplaModell.js) : kopf, abschnitte1, gleise
 * @param {object} plan      le plan calculé (logic.js) — pas lu ici, gardé pour le contrat
 * @param {object} optionen  dossier.optionen : planKmAbsteigend, lfBremswegM, lf (pour le numéro)
 * @returns {{eingabe:object, hinweise:Array<{code:string}>}}  `eingabe` se range telle quelle dans `optionen.lf`
 */
export function lfAusPlan(modell, plan, optionen = {}) {
  const m = modell || {};
  const o = optionen || {};
  const a1 = (m.abschnitte1 || [])[0] || {};
  const k = m.kopf || {};
  const codes = [];
  const befahren = (m.gleise || []).filter((g) => g && g.fahrten !== false);
  let gleise = befahren.filter(reduziert);
  if (!befahren.length) codes.push("lf_aus_plan_keine_gleise");
  else if (!gleise.length) { gleise = befahren; codes.push("lf_aus_plan_ohne_geschwindigkeit"); }
  const ort = a1.ort === "bahnhof" ? "bahnhof" : a1.ort === "freie_strecke" ? "strecke" : "offen";
  // Deux voies de la même ligne en pleine voie : une ligne à deux voies. Le
  // sens habituel de chacune ne se lit pas en km : il reste ouvert.
  const nummern = (m.gleise || []).map((g) => streckenNr(g && g.name)).filter(Boolean);
  const zweigleisig = ort === "strecke" && nummern.length >= 2 && new Set(nummern).size === 1;
  const km = (x) => { const z = kmZahl(x); return z == null ? "" : kmText(z); };
  const stellen = gleise.map((g, i) => lfLeereStelle(i + 1, {
    gleis: wort(g.name) || `${g.art || ""}${g.nr ?? ""}`, kmVon: km(g.kmVon), kmBis: km(g.kmBis),
    vKmh: reduziert(g) ? String(g.vArbeitKmh) : "", vStrecke: typeof g.vZulKmh === "number" ? String(g.vZulKmh) : "",
    ort, streckenart: zweigleisig ? "zweigleisig" : "offen",
  }));
  if (stellen.length) codes.push("lf_aus_plan_richtung_pruefen");
  const vorhandene = Array.isArray(o.lf) ? o.lf : [];
  const eingabe = lfLeereEingabe({
    id: vorhandene.reduce((max, x) => Math.max(max, Number(x && x.id) || 0), 0) + 1,
    kopf: { strecke: wort(a1.strecke), betriebsstelle: wort(a1.betriebsstelle), betraNr: wort(k.betra), gueltigVom: wort(k.inKraft), gueltigBis: wort(k.ausserKraft) },
    bremsweg: typeof o.lfBremswegM === "number" ? o.lfBremswegM : null, absteigend: o.planKmAbsteigend === true,
    stellen, planHinweise: codes,
  });
  return { eingabe, hinweise: codes.map((code) => ({ code })) };
}

// ============================================================
//  DEPUIS LA BETRA : ses Langsamfahrstellen deviennent une saisie
// ============================================================
/** Un mètre : en dessous, deux km sont le même point. */
const TOL_KM = 0.0015;
const laListe = (betra) => (betra && Array.isArray(betra.langsamfahrstellen) ? betra.langsamfahrstellen.filter((l) => l && typeof l === "object") : []);
/** « Lf 1 », « Lf1 a », « lf 2 » → « lf1 », « lf2 »… (la lettre d'une variante tombe). */
const signalCode = (name) => {
  const t = String(name || "");
  if (/lf\s*1\s*\/\s*2/i.test(t)) return "lf12";
  if (/lf\s*1\s*w/i.test(t)) return "lf1w";            // le Lf 1 répété
  const m = /lf\s*(\d)/i.exec(t);
  return m ? `lf${m[1]}` : null;
};
const istKm = (x) => typeof x === "number" && Number.isFinite(x);

/**
 * Le sens de marche d'une La de la Betra, en kilomètres. Le Lf 1 (annonce) se
 * trouve AVANT la zone dans le sens de la marche : avant le petit km, le train
 * monte ; après le grand km, il descend. Sans Lf 1, le Lf 2 (début) et le Lf 3
 * (fin) le disent aussi. Rien de lisible : null, le planificateur choisit.
 */
export function lfRichtungAusBetra(la) {
  if (!la || !istKm(la.kmVon) || !istKm(la.kmBis)) return null;
  const klein = Math.min(la.kmVon, la.kmBis); const gross = Math.max(la.kmVon, la.kmBis);
  const km = (code) => { const x = (la.signale || []).find((z) => signalCode(z.signal) === code && istKm(z.km)); return x ? x.km : null; };
  const lf1 = km("lf1"); const lf2 = km("lf2"); const lf3 = km("lf3");
  if (lf1 != null && lf1 < klein - TOL_KM) return "steigend";
  if (lf1 != null && lf1 > gross + TOL_KM) return "fallend";
  if (lf2 != null && lf3 != null && Math.abs(lf2 - lf3) > TOL_KM) return lf2 < lf3 ? "steigend" : "fallend";
  if (gross - klein > TOL_KM && lf2 != null) return Math.abs(lf2 - klein) <= TOL_KM ? "steigend" : Math.abs(lf2 - gross) <= TOL_KM ? "fallend" : null;
  return null;
}

/** La voie du plan d'une La : celle que la Betra nomme, sinon LA seule voie circulée à vitesse abaissée dont les km couvrent la zone. */
function gleisDerLa(la, modell) {
  const gleise = ((modell && modell.gleise) || []).filter((g) => g && g.fahrten !== false);
  const name = (g) => wort(g.name) || `${g.art || ""}${g.nr ?? ""}`;
  const genannt = wort(la.planGleis) || wort(la.gleis);
  if (genannt) return { gleis: genannt, g: gleise.find((g) => name(g) === genannt || `${g.art || ""}${g.nr ?? ""}` === genannt) || null };
  if (!istKm(la.kmVon) || !istKm(la.kmBis)) return { gleis: "", g: null };
  const klein = Math.min(la.kmVon, la.kmBis); const gross = Math.max(la.kmVon, la.kmBis);
  const passend = gleise.filter((g) => {
    const a = kmZahl(g.kmVon); const b = kmZahl(g.kmBis);
    if (a == null || b == null) return false;
    return Math.min(a, b) <= gross + TOL_KM && Math.max(a, b) >= klein - TOL_KM && (typeof g.vArbeitKmh !== "number" || g.vArbeitKmh === la.vKmh);
  });
  return passend.length === 1 ? { gleis: name(passend[0]), g: passend[0] } : { gleis: "", g: null };
}

/**
 * Une Lf-Signalisierung pré-remplie à partir de la Betra du dossier
 * (`optionen.betra`, betra.js) : une ligne par Langsamfahrstelle et par sens.
 * Rien n'est inventé : la distance Lf 1 – Lf 2 est celle que la Betra écrit
 * (ses deux km), le sens vient de la place de ses signaux, la voie n'est
 * posée que si elle est nommée ou unique.
 *
 * @param {object} modell    le plan lu corrigé
 * @param {object} plan      le plan calculé — pas lu ici, gardé pour le contrat
 * @param {object} optionen  dossier.optionen : betra, planKmAbsteigend, lfBremswegM, lf (pour le numéro)
 * @returns {{eingabe:object|null, hinweise:Array<{code:string}>}}  `eingabe` null si la Betra ne porte aucune La complète
 */
export function lfAusBetra(modell, plan, optionen = {}) {
  const m = modell || {};
  const o = optionen || {};
  const b = o.betra && typeof o.betra === "object" ? o.betra : {};
  const a1 = (m.abschnitte1 || [])[0] || {};
  const k = m.kopf || {};
  const ganze = laListe(b).filter((l) => istKm(l.kmVon) && istKm(l.kmBis) && typeof l.vKmh === "number" && l.vKmh > 0);
  if (!ganze.length) return { eingabe: null, hinweise: [{ code: "lf_aus_betra_keine_la" }] };
  const codes = ["lf_aus_betra_pruefen"];
  const ort = a1.ort === "bahnhof" ? "bahnhof" : a1.ort === "freie_strecke" ? "strecke" : "offen";
  const stellen = ganze.map((la, i) => {
    const richtung = lfRichtungAusBetra(la);
    const { gleis, g } = gleisDerLa(la, m);
    if (!richtung && !codes.includes("lf_aus_betra_richtung_offen")) codes.push("lf_aus_betra_richtung_offen");
    if (!gleis && !codes.includes("lf_aus_betra_gleis_offen")) codes.push("lf_aus_betra_gleis_offen");
    const km = (code) => { const x = (la.signale || []).find((z) => signalCode(z.signal) === code && istKm(z.km)); return x ? x.km : null; };
    const lf1 = km("lf1"); const lf2 = km("lf2");
    const abstand = lf1 != null && lf2 != null ? Math.round(Math.abs(lf2 - lf1) * 1000) : null;
    // Les Lf 1 répétés (« Lf 1w ») deviennent des signaux supplémentaires de la ligne.
    const wiederholt = (la.signale || []).filter((z) => signalCode(z.signal) === "lf1w" && istKm(z.km)).map((z) => kmText(z.km));
    return lfLeereStelle(i + 1, {
      gleis, kmVon: kmText(Math.min(la.kmVon, la.kmBis)), kmBis: kmText(Math.max(la.kmVon, la.kmBis)), vKmh: String(la.vKmh),
      vStrecke: g && typeof g.vZulKmh === "number" ? String(g.vZulKmh) : "", lfAbstandM: abstand ? String(abstand) : "",
      richtung: richtung || "beide", ort, zusatz: wiederholt.join("; "),
    });
  });
  const vorhandene = Array.isArray(o.lf) ? o.lf : [];
  const eingabe = lfLeereEingabe({
    id: vorhandene.reduce((max, x) => Math.max(max, Number(x && x.id) || 0), 0) + 1,
    kopf: { strecke: wort(a1.strecke), betriebsstelle: wort(a1.betriebsstelle), betraNr: wort(b.nummer) || wort(k.betra), gueltigVom: wort(b.gueltigVon) || wort(k.inKraft), gueltigBis: wort(b.gueltigBis) || wort(k.ausserKraft) },
    bremsweg: typeof o.lfBremswegM === "number" ? o.lfBremswegM : null, absteigend: o.planKmAbsteigend === true,
    stellen, planHinweise: codes,
  });
  return { eingabe, hinweise: codes.map((code) => ({ code })) };
}

/**
 * Les signaux calculés contre ceux que la Betra écrit, Langsamfahrstelle par
 * Langsamfahrstelle : même signal, même km (à un mètre), même Kennziffer.
 * Seules les La de la Betra dont la zone est calculée dans le dossier sont
 * comparées ; les autres sortent en « lf_betra_ohne_signalisierung ».
 * @param {Array<object>} plaene  les plans de `lfPlanen()` du dossier
 * @param {object} betra           optionen.betra
 * @returns {Array<{code:string}>}
 */
export function lfBetraVergleich(plaene, betra) {
  const aus = [];
  const gleich = (x, y) => istKm(x) && istKm(y) && Math.abs(x - y) <= TOL_KM;
  laListe(betra).forEach((la, i) => {
    if (!istKm(la.kmVon) || !istKm(la.kmBis)) return;
    const klein = Math.min(la.kmVon, la.kmBis); const gross = Math.max(la.kmVon, la.kmBis);
    const wo = { la: i + 1, kmVon: klein, kmBis: gross, vKmh: la.vKmh ?? null };
    const richtung = lfRichtungAusBetra(la);
    // Les signaux calculés de CETTE zone : même tronçon (à un mètre), même sens s'il est connu.
    const eigene = [];
    for (const p of plaene || []) {
      const zonen = new Set(((p && p.stellen) || []).filter((z) => z && !z.fehler && gleich(z.kmVon, klein) && gleich(z.kmBis, gross)).map((z) => z.index));
      if (!zonen.size) continue;
      for (const x of (p.signale || [])) if (zonen.has(x.stelle) && (!richtung || x.richtung === richtung)) eigene.push(x);
    }
    if (!eigene.length) { aus.push({ code: "lf_betra_ohne_signalisierung", ...wo }); return; }
    for (const s of la.signale || []) {
      const code = signalCode(s.signal);
      if (!code || !istKm(s.km)) continue;
      const gleiche = eigene.filter((x) => istKm(x.km) && (code === "lf1w" ? x.signal === "lf1" && x.zweck !== "regel" : x.signal === code && (x.zweck || "regel") === "regel"));
      if (!gleiche.length) { aus.push({ code: "lf_betra_signal_fehlt", ...wo, signal: s.signal, km: s.km }); continue; }
      const naechstes = gleiche.reduce((a, x) => (Math.abs(x.km - s.km) < Math.abs(a.km - s.km) ? x : a));
      if (!gleich(naechstes.km, s.km)) aus.push({ code: "lf_betra_signal_weicht_ab", ...wo, signal: s.signal, km: s.km, berechnetKm: naechstes.km, differenzM: Math.round(Math.abs(naechstes.km - s.km) * 1000) });
      else if (typeof s.kennziffer === "number" && typeof naechstes.kennziffer === "number" && s.kennziffer !== naechstes.kennziffer) aus.push({ code: "lf_betra_kennziffer_weicht_ab", ...wo, signal: s.signal, km: s.km, kennziffer: s.kennziffer, berechnet: naechstes.kennziffer });
    }
  });
  return aus;
}

/** `optionen.lf` ramené à une liste de saisies. */
export const lfListe = (lf) => (Array.isArray(lf) ? lf.filter((x) => x && typeof x === "object") : []);

/**
 * La liste de matériel, pour celui qui rassemble le matériel du dossier.
 * @param {object} ergebnis  ce que rend `lfPlanen()`, `lfEingabePlanen()` ou `lfBerechnen()`
 * @returns {Array<{artikel:string, menge:number, einheit:string}>}  une ligne par article, quantités additionnées
 */
export function lfMaterial(ergebnis) {
  const e = ergebnis || {};
  const plaene = Array.isArray(e.signalisierungen) ? e.signalisierungen.map((s) => s.plan) : [e.plan && e.plan.material ? e.plan : e];
  const summe = new Map();
  for (const p of plaene) for (const [artikel, menge] of lfMaterialZeilen(p && p.material)) summe.set(artikel, (summe.get(artikel) || 0) + menge);
  return [...summe].map(([artikel, menge]) => ({ artikel, menge, einheit: LF_STUECK }));
}

/**
 * Toutes les Lf-Signalisierungen d'un dossier (fonction principale, règle 16).
 *
 * @param {object} modell  le plan lu corrigé
 * @param {object} plan    le plan calculé (logic.js) — pas lu ici
 * @param {Array}  lf      dossier.optionen.lf : la liste des saisies
 * @param {object} [betra] dossier.optionen.betra : ses Langsamfahrstellen sont comparées au calcul
 * @returns {{signalisierungen:Array<{id:any, index:number, plan:object, hinweise:Array, sperrend:number}>,
 *   hinweise:Array<{code:string, signalisierung?:number}>, material:Array, sperrend:number}}
 */
export function lfBerechnen(modell, plan, lf, betra = null) {
  const hinweise = [];
  const signalisierungen = lfListe(lf).map((eingabe, index) => {
    const r = lfEingabePlanen(eingabe);
    for (const h of r.hinweise) hinweise.push({ ...h, signalisierung: index });
    return { id: eingabe.id, index, plan: r.plan, hinweise: r.hinweise, sperrend: r.sperrend };
  });
  // Le plan abaisse une vitesse et le dossier ne porte aucune Lf-Signalisierung :
  // dit, pas décidé — la Langsamfahrstelle peut être signalée par un autre.
  if (!signalisierungen.length) for (const g of lfGleiseMitLangsamfahrt(modell)) hinweise.push({ code: "lf_plan_ohne_signalisierung", gleis: `${g.art}${g.nr}` });
  // La Betra du dossier porte des Langsamfahrstellen : chaque signal qu'elle écrit est comparé au calcul.
  if (laListe(betra).length) hinweise.push(...lfBetraVergleich(signalisierungen.map((x) => x.plan), betra));
  const ergebnis = { signalisierungen, hinweise, sperrend: hinweise.filter((h) => lfGewicht(h.code) === "sperrend").length };
  return { ...ergebnis, material: lfMaterial(ergebnis) };
}
