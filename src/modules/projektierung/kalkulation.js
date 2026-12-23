// ============================================================
//  PROJEKTIERUNG · LA KALKULATION (calcul pur)
//
//  Combien de personnes-heures et de matériel-jours une Projektierung
//  demande : de quoi préparer une offre ou vérifier une commande.
//
//  RÈGLE DU PROPRIÉTAIRE (16.11.2026) : aucune donnée de paie, aucun tarif
//  réel dans le dépôt. Ce fichier ne porte AUCUN taux. Les taux sont saisis
//  par la maison dans le dossier (`optionen.kalkulation.saetze`) et nulle
//  part ailleurs. Sans taux : des QUANTITÉS (heures, jours, pièces), pas un
//  euro. Rien n'est lu de la paie (lohn) ni du Leistungsverzeichnis des
//  projets (projekte/lvLose.js : ses prix appartiennent à une commande, pas
//  à une Projektierung).
//
//  D'où viennent les quantités :
//    · postes par rôle        plan.weitere.postenplaene[].anzahl (postenplan()) ;
//    · Überwachungsposten     plan.weitere.ueberwachung[].anzahl (saisi là-bas) ;
//    · Absperrposten          plan.weitere.absperrposten[].anzahl ;
//    · poste à Handschalter   stueckliste().handschalter des feuilles HFE ;
//    · matériel               stueckliste() de chaque feuille d'avertissement,
//                             éléments et poteaux de festeAbsperrung() ;
//    · Sicherungsaufsicht, Bediener ATWS, montage, démontage, déplacements :
//      le plan ne les dit pas — ils se SAISISSENT (ou viennent d'un paramètre
//      de la maison pour le montage), sinon la ligne reste vide et une alerte
//      le dit. Aucun nombre n'est supposé.
//
//  ARRONDIS (les seuls du fichier) :
//    1. une quantité (h, jours, km) est arrondie à 2 décimales, au plus
//       proche, le demi vers le haut ;
//    2. un montant de ligne = quantité arrondie × taux, arrondi au centime
//       (le demi vers le haut) ; tout se compte ensuite en centimes entiers ;
//    3. un sous-total est la SOMME des lignes arrondies (le tableau imprimé
//       s'additionne à la main) ;
//    4. une majoration = sous-total du personnel × part des heures touchées
//       × pour-cent, arrondie au centime ; le montage n'est pas majoré ;
//    5. le total = sous-totaux + majorations, sans nouvel arrondi.
// ============================================================
import { ohneFaProjektierung, planen } from "./logic.js";
import { faNurAbschnitt1An } from "./schalter.js";
import { ueberwachungspostenZahl } from "./besetzung.js";

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const positiv = (x) => (istZahl(x) && x >= 0 ? x : null);
const rund2 = (x) => Math.round(x * 100 + 1e-7) / 100;
const cent = (x) => Math.round(x * 100 + 1e-7);

/** Les postes de coût, dans l'ordre du tableau. `einheit` : celle de la quantité ET du taux. */
export const KALK_POSTEN = Object.freeze([
  { id: "sicherungsaufsicht", gruppe: "personal", einheit: "h" },
  { id: "aussenposten", gruppe: "personal", einheit: "h" },
  { id: "zwischenposten", gruppe: "personal", einheit: "h" },
  { id: "innenposten", gruppe: "personal", einheit: "h" },
  { id: "ueberwachungsposten", gruppe: "personal", einheit: "h" },
  { id: "handschalterposten", gruppe: "personal", einheit: "h" },
  { id: "absperrposten", gruppe: "personal", einheit: "h" },
  { id: "bediener", gruppe: "personal", einheit: "h" },
  { id: "montage", gruppe: "montage", einheit: "h" },
  { id: "demontage", gruppe: "montage", einheit: "h" },
  { id: "zentrale", gruppe: "material", einheit: "Tag" },
  { id: "warngeber", gruppe: "material", einheit: "Tag" },
  { id: "einschaltstelle", gruppe: "material", einheit: "Tag" },
  { id: "handschalter", gruppe: "material", einheit: "Tag" },
  { id: "detektor", gruppe: "material", einheit: "Tag" },
  { id: "sender", gruppe: "material", einheit: "Tag" },
  { id: "ausschaltstelle", gruppe: "material", einheit: "Tag" },
  { id: "repeater", gruppe: "material", einheit: "Tag" },
  { id: "kabel", gruppe: "material", einheit: "m·Tag" },
  { id: "fa_element", gruppe: "material", einheit: "Tag" },
  { id: "fa_pfosten", gruppe: "material", einheit: "Tag" },
  { id: "anfahrt", gruppe: "fahrten", einheit: "Fahrt" },
  { id: "fahrtkm", gruppe: "fahrten", einheit: "km" },
]);
export const KALK_GRUPPEN = Object.freeze(["personal", "montage", "material", "fahrten"]);

/** Les champs de `optionen.kalkulation` (tous facultatifs, tous saisis). */
export const KALK_FELDER = Object.freeze([
  "schichtenQuelle", "schichtenAnzahl", "stundenJeSchicht", "tageAnzahl", "anzahl", "montageStunden", "demontageStunden",
  "fahrtenAnzahl", "kmJeFahrt", "saetze", "nachtProzent", "sonntagProzent", "nachtSchichten", "sonntagSchichten", "vDeltaKmh",
]);

const summe = (liste) => liste.reduce((s, x) => (s == null || x == null ? null : s + x), 0);

/**
 * Ce que le plan calculé dit lui-même des effectifs et du matériel.
 * `null` : le plan devrait le dire et ne le dit pas encore (alerte) ;
 * `undefined` : le plan n'en parle pas (se saisit).
 */
export function mengenAusPlan(plan) {
  const w = (plan && plan.weitere) || {};
  const pp = w.postenplaene || [];
  const rolle = (name) => (pp.length ? summe(pp.map((p) => (p.fehler || !p.anzahl ? null : p.anzahl[name]))) : 0);
  const asp = w.absperrposten || [];
  const blaetter = ((plan && plan.blaetter) || []).filter((b) => b.blattArt === "warnsystem");
  const stk = (lesen) => (blaetter.length ? summe(blaetter.map((b) => (b.stueckliste ? lesen(b.stueckliste, b) : null))) : 0);
  const fa = (plan && plan.festeAbsperrungen) || [];
  const faSumme = (feld) => (fa.length ? summe(fa.map((f) => (f.fehler ? null : f[feld] ?? null))) : 0);
  return {
    mitWarnsystem: blaetter.length > 0,
    aussenposten: rolle("aussenposten"),
    zwischenposten: rolle("zwischenposten"),
    innenposten: rolle("innenposten"),
    ueberwachungsposten: ueberwachungspostenZahl(plan),
    handschalterposten: stk((s, b) => (b.einschaltArt === "handschalter" ? s.handschalter ?? 0 : 0)),
    absperrposten: asp.length ? summe(asp.map((a) => (a.fehler ? null : a.anzahl ?? null))) : 0,
    zentrale: stk((s) => s.zentralen ?? 0),
    warngeber: stk((s) => (s.warngeber ? s.warngeber.gesamt ?? null : 0)),
    einschaltstelle: stk((s) => (s.einschaltstellen || []).length),
    handschalter: stk((s) => s.handschalter ?? 0),
    // Le capteur n'est pas choisi, ou son nombre par point n'est pas publié : « offen », jamais zéro.
    detektor: stk((s, b) => (b.einschaltArt === "technisch" ? s.detektoren ?? null : 0)),
    sender: stk((s) => s.sender ?? 0),
    ausschaltstelle: stk((s) => (s.ausschaltstellen ? s.ausschaltstellen.anzahl ?? 0 : 0)),
    repeater: stk((s) => s.repeater ?? 0),
    kabel: stk((s) => (s.kabel ? s.kabel.gesamtM ?? null : 0)),
    fa_element: faSumme("elemente"),
    fa_pfosten: faSumme("pfosten"),
  };
}

const istSonntag = (iso) => /^\d{4}-\d\d-\d\d$/.test(String(iso || "")) && new Date(`${iso}T00:00:00Z`).getUTCDay() === 0;

/** « 08:00-16:00 » → 8 ; par-dessus minuit « 22:00-06:00 » → 8 ; illisible → null. */
export function stundenAusUhrzeit(text) {
  const m = /^\s*(\d{1,2})[:.](\d\d)\s*(?:Uhr)?\s*[-–]\s*(\d{1,2})[:.](\d\d)/.exec(String(text || ""));
  if (!m || +m[1] > 24 || +m[3] > 24 || +m[2] > 59 || +m[4] > 59) return null;
  const von = +m[1] * 60 + +m[2];
  const bis = +m[3] * 60 + +m[4];
  return rund2((bis > von ? bis - von : bis + 1440 - von) / 60);
}

/**
 * Les Schichten de schichtenZumPlan() avec leurs heures, lues dans la cellule
 * de jour du Wochenplan (`uhrzeit`, « 08:00-16:00 »). C'est la durée de
 * présence : aucune pause n'est retirée (le Wochenplan ne la dit pas). Une
 * heure illisible laisse la Schicht sans `stunden`.
 */
export function schichtenMitStunden(weeks, schichten) {
  const liste = Array.isArray(schichten) ? schichten : (schichten && Array.isArray(schichten.schichten) ? schichten.schichten : []);
  return liste.map((s) => {
    if (positiv(s.stunden) != null) return s;
    const block = weeks && weeks[s.wi] && weeks[s.wi].blocks && weeks[s.wi].blocks[s.bi];
    const tag = block && block.days && block.days[s.tag];
    const h = tag ? stundenAusUhrzeit(tag.uhrzeit) : null;
    return h == null ? s : { ...s, stunden: h };
  });
}

/**
 * Le nombre de Schichten et leurs heures. Des Schichten réelles (celles que
 * rend schichtenZumPlan(), chacune pouvant porter `stunden` et `nacht`)
 * passent devant le nombre saisi, sauf `schichtenQuelle: "eingabe"`.
 * schichtenZumPlan() ne rend pas d'heures : schichtenMitStunden() les lit
 * dans le Wochenplan ; une Schicht sans `stunden` prend `stundenJeSchicht` ; sans l'un ni l'autre, les heures
 * restent inconnues et l'alerte le dit.
 */
export function schichtBasis(k = {}, schichten) {
  const liste = Array.isArray(schichten) ? schichten : (schichten && Array.isArray(schichten.schichten) ? schichten.schichten : []);
  const hinweise = [];
  const je = positiv(k.stundenJeSchicht);
  if (liste.length && k.schichtenQuelle !== "eingabe") {
    const std = liste.map((s) => positiv(s.stunden) ?? je);
    const stunden = summe(std);
    if (stunden == null) hinweise.push({ code: "kalk_schichtstunden_fehlen" });
    const tage = new Set(liste.map((s) => s.datum).filter(Boolean));
    const ohneDatum = liste.some((s) => !s.datum);
    const teil = (wahl) => (stunden == null ? null : liste.reduce((s, x, i) => s + (wahl(x) ? std[i] : 0), 0));
    if (positiv(k.schichtenAnzahl) != null && k.schichtenAnzahl !== liste.length) hinweise.push({ code: "kalk_schichten_aus_wochenplan", wochenplan: liste.length, eingabe: k.schichtenAnzahl });
    return {
      quelle: "wochenplan", anzahl: liste.length, stunden: stunden == null ? null : rund2(stunden),
      kalendertage: ohneDatum ? null : tage.size,
      sonntagStunden: ohneDatum ? null : teil((s) => istSonntag(s.datum)),
      nachtStunden: liste.some((s) => typeof s.nacht === "boolean") ? teil((s) => s.nacht === true) : null,
      hinweise,
    };
  }
  const anzahl = positiv(k.schichtenAnzahl);
  if (anzahl == null) hinweise.push({ code: "kalk_schichten_fehlen" });
  else if (je == null) hinweise.push({ code: "kalk_schichtstunden_fehlen" });
  return { quelle: "eingabe", anzahl, stunden: anzahl != null && je != null ? rund2(anzahl * je) : null, kalendertage: null, sonntagStunden: null, nachtStunden: null, hinweise };
}

/**
 * LA KALKULATION d'un dossier.
 *
 * @param {object} modell  plan lu corrigé (pas lu ici : la signature commune des sections)
 * @param {object} plan    rendu par planen()
 * @param {object} k       `optionen.kalkulation` — voir KALK_FELDER :
 *   { schichtenQuelle?: "eingabe", schichtenAnzahl, stundenJeSchicht, tageAnzahl,
 *     anzahl: { <posten>: nombre de personnes ou de pièces — passe devant le plan },
 *     montageStunden, demontageStunden (personnes-heures), fahrtenAnzahl, kmJeFahrt,
 *     saetze: { <posten>: taux par unité du poste (€/h, €/pièce·jour, €/trajet, €/km) },
 *     nachtProzent, sonntagProzent, nachtSchichten, sonntagSchichten }
 * @param {{haus?:object, schichten?:object|Array}} umfeld
 *   `haus.kalkulation.{montageStunden, demontageStunden}` : paramètre de la maison (heures, jamais un taux) ;
 *   `schichten` : rendu de schichtenZumPlan() ou sa liste.
 * @returns {{ basis, zeilen: Array<{id, gruppe, einheit, anzahl, herkunft, faktor, menge, satz, betrag}>,
 *   mengen: {personenStunden, montageStunden, geraeteTage, fahrten, km},
 *   betrag: null | {personal, montage, material, fahrten, zwischensumme, zuschlagNacht, zuschlagSonntag, gesamt, vollstaendig},
 *   zuschlaege: Array, hinweise: Array<{code:string}> }}
 */
export function kalkulation(modell, plan, k, { haus, schichten } = {}) {
  const o = k && typeof k === "object" ? k : {};
  const eingabe = o.anzahl && typeof o.anzahl === "object" ? o.anzahl : {};
  const saetze = o.saetze && typeof o.saetze === "object" ? o.saetze : {};
  const hausK = (haus && haus.kalkulation) || {};
  const hinweise = [];
  const basis = schichtBasis(o, schichten);
  hinweise.push(...basis.hinweise);
  const ausPlan = mengenAusPlan(plan);

  // Les jours de pose : saisis ; sinon les jours calendaires des Schichten
  // réelles, et l'alerte dit que les jours d'attente entre deux Schichten manquent.
  let tage = positiv(o.tageAnzahl);
  let tageHerkunft = tage != null ? "eingabe" : null;
  if (tage == null && basis.kalendertage != null) { tage = basis.kalendertage; tageHerkunft = "wochenplan"; }

  const fahrten = positiv(o.fahrtenAnzahl);
  const km = positiv(o.kmJeFahrt);
  let tageGebraucht = false;

  const zeilen = KALK_POSTEN.map((p) => {
    let anzahl = null; let herkunft = null; let faktor = null; let menge = null;
    if (p.gruppe === "personal" || p.gruppe === "material") {
      const hand = positiv(eingabe[p.id]);
      if (hand != null) { anzahl = hand; herkunft = "eingabe"; } else if (ausPlan[p.id] != null) { anzahl = ausPlan[p.id]; herkunft = "plan"; } else if (ausPlan[p.id] === null) hinweise.push({ code: "kalk_anzahl_offen", posten: p.id });
      else if (p.id === "sicherungsaufsicht" || (p.id === "bediener" && ausPlan.mitWarnsystem)) hinweise.push({ code: "kalk_anzahl_fehlt", posten: p.id });
      faktor = p.gruppe === "personal" ? basis.stunden : tage;
      if (p.gruppe === "material" && anzahl) tageGebraucht = true;
      menge = anzahl != null && faktor != null ? rund2(anzahl * faktor) : null;
    } else if (p.gruppe === "montage") {
      const feld = `${p.id}Stunden`;
      if (positiv(o[feld]) != null) { menge = rund2(o[feld]); herkunft = "eingabe"; } else if (positiv(hausK[feld]) != null) { menge = rund2(hausK[feld]); herkunft = "haus"; }
    } else if (p.id === "anfahrt") { if (fahrten != null) { menge = rund2(fahrten); herkunft = "eingabe"; } } else if (fahrten != null && km != null) { anzahl = fahrten; faktor = km; menge = rund2(fahrten * km); herkunft = "eingabe"; }
    let satz = null;
    if (saetze[p.id] != null) { if (positiv(saetze[p.id]) != null) satz = saetze[p.id]; else hinweise.push({ code: "kalk_satz_ungueltig", posten: p.id }); }
    return { id: p.id, gruppe: p.gruppe, einheit: p.einheit, anzahl, herkunft, faktor, menge, satz, betrag: satz != null && menge != null ? cent(menge * satz) / 100 : null };
  });

  if (tageGebraucht && tage == null) hinweise.push({ code: "kalk_tage_fehlen" });
  else if (tageGebraucht && tageHerkunft === "wochenplan") hinweise.push({ code: "kalk_tage_aus_schichten", tage });
  const material = zeilen.some((z) => z.gruppe === "material" && z.anzahl);
  if (material && zeilen.filter((z) => z.gruppe === "montage").some((z) => z.menge == null)) hinweise.push({ code: "kalk_montage_fehlt" });

  const von = (gruppe, feld = "menge") => zeilen.filter((z) => z.gruppe === gruppe && z[feld] != null);
  const addiere = (liste, feld = "menge") => rund2(liste.reduce((s, z) => s + z[feld], 0));
  const mengen = {
    personenStunden: addiere(von("personal")),
    montageStunden: addiere(von("montage")),
    geraeteTage: addiere(von("material").filter((z) => z.id !== "kabel")),
    fahrten: fahrten ?? 0,
    km: fahrten != null && km != null ? rund2(fahrten * km) : 0,
  };

  // ── Les montants : seulement si la maison a saisi au moins un taux ──
  const mitSatz = zeilen.some((z) => z.satz != null);
  const zuschlaege = [];
  let betrag = null;
  if (mitSatz) {
    const ohne = zeilen.filter((z) => z.satz == null && z.menge != null && z.menge > 0).map((z) => z.id);
    if (ohne.length) hinweise.push({ code: "kalk_satz_fehlt", posten: ohne });
    const c = Object.fromEntries(KALK_GRUPPEN.map((g) => [g, von(g, "betrag").reduce((s, z) => s + cent(z.betrag), 0)]));
    const zwischen = KALK_GRUPPEN.reduce((s, g) => s + c[g], 0);
    for (const [art, prozentFeld, schichtFeld, stundenAusPlan] of [["nacht", "nachtProzent", "nachtSchichten", basis.nachtStunden], ["sonntag", "sonntagProzent", "sonntagSchichten", basis.sonntagStunden]]) {
      const prozent = positiv(o[prozentFeld]);
      let n = positiv(o[schichtFeld]);
      let stunden = null; let herkunft = null;
      if (n != null && basis.anzahl != null && n > basis.anzahl) { hinweise.push({ code: "kalk_zuschlag_schichten_zu_viele", art, schichten: n, von: basis.anzahl }); n = basis.anzahl; }
      if (n != null && basis.anzahl && basis.stunden != null) { stunden = (basis.stunden * n) / basis.anzahl; herkunft = "eingabe"; } else if (n == null && stundenAusPlan != null) { stunden = stundenAusPlan; herkunft = "wochenplan"; }
      if (!stunden) continue;
      if (prozent == null) { hinweise.push({ code: "kalk_zuschlag_prozent_fehlt", art }); continue; }
      const anteil = basis.stunden ? stunden / basis.stunden : 0;
      zuschlaege.push({ art, prozent, stunden: rund2(stunden), anteil, herkunft, betrag: Math.round(c.personal * anteil * (prozent / 100) + 1e-7) / 100 });
    }
    const z = (art) => { const e = zuschlaege.find((x) => x.art === art); return e ? cent(e.betrag) : 0; };
    betrag = {
      personal: c.personal / 100, montage: c.montage / 100, material: c.material / 100, fahrten: c.fahrten / 100,
      zwischensumme: zwischen / 100, zuschlagNacht: z("nacht") / 100, zuschlagSonntag: z("sonntag") / 100,
      gesamt: (zwischen + z("nacht") + z("sonntag")) / 100, vollstaendig: ohne.length === 0,
    };
  }

  return {
    basis: { quelle: basis.quelle, schichten: basis.anzahl, stunden: basis.stunden, tage, tageHerkunft },
    zeilen, mengen, betrag, zuschlaege, hinweise,
  };
}

/**
 * SENSIBILITÉ — le plan refait avec une vitesse ou une mesure changée.
 * `aenderung` : { vDeltaKmh: +20 } ajoute aux vitesses de travail non nulles ;
 * { gleise: { ngl1: { …champs de la voie… } } } remplace des champs d'une voie
 * (mesure, vitesse, Räumzeit…). Le modèle d'origine n'est pas touché.
 * @param {object} optionen  les options du dossier (dossier.optionen)
 */
export function variantePlanen(modell, optionen, aenderung = {}, { haus } = {}) {
  const delta = istZahl(aenderung.vDeltaKmh) ? aenderung.vDeltaKmh : 0;
  const jeGleis = aenderung.gleise || {};
  const gleise = ((modell && modell.gleise) || []).map((g) => {
    const v = istZahl(g.vArbeitKmh) && g.vArbeitKmh > 0 ? Math.max(0, g.vArbeitKmh + delta) : g.vArbeitKmh;
    return { ...g, vArbeitKmh: v, ...(jeGleis[`${g.art}${g.nr}`] || {}) };
  });
  const variante = { ...modell, gleise };
  const plan = planen(variante, { haus, ...(optionen || {}) });
  return { modell: variante, plan: faNurAbschnitt1An() ? ohneFaProjektierung(plan) : plan };
}

/** Ce qui bouge entre deux Kalkulationen : par poste, et au total (null sans taux). */
export function kalkulationVergleich(basis, variante) {
  const zeilen = basis.zeilen.map((a) => {
    const b = variante.zeilen.find((z) => z.id === a.id) || {};
    const diff = (x, y) => (x == null && y == null ? null : rund2((y ?? 0) - (x ?? 0)));
    return { id: a.id, gruppe: a.gruppe, einheit: a.einheit, anzahl: [a.anzahl, b.anzahl ?? null], menge: [a.menge, b.menge ?? null], deltaAnzahl: diff(a.anzahl, b.anzahl), deltaMenge: diff(a.menge, b.menge), deltaBetrag: diff(a.betrag, b.betrag) };
  }).filter((z) => z.deltaAnzahl || z.deltaMenge || z.deltaBetrag);
  return {
    zeilen,
    deltaPersonenStunden: rund2(variante.mengen.personenStunden - basis.mengen.personenStunden),
    deltaGeraeteTage: rund2(variante.mengen.geraeteTage - basis.mengen.geraeteTage),
    deltaGesamt: basis.betrag && variante.betrag ? rund2(variante.betrag.gesamt - basis.betrag.gesamt) : null,
  };
}

/**
 * La sensibilité en un appel : le plan refait, la Kalkulation refaite avec les
 * MÊMES saisies, et l'écart. Une quantité saisie à la main ne bouge pas : seul
 * ce qui vient du plan réagit.
 */
export function sensitivitaet(modell, plan, optionen, aenderung, umfeld = {}) {
  const k = optionen && optionen.kalkulation;
  const basis = kalkulation(modell, plan, k, umfeld);
  const v = variantePlanen(modell, optionen, aenderung, umfeld);
  const variante = kalkulation(v.modell, v.plan, k, umfeld);
  return { basis, variante, vergleich: kalkulationVergleich(basis, variante) };
}

const de = (x, stellen) => (x == null ? "" : (stellen == null ? String(x) : x.toFixed(stellen)).replace(".", ","));

/**
 * Le tableau de l'export : des lignes de cellules texte (décimale virgule),
 * prêtes pour un CSV à point-virgule. `wort(id, alsZeile)` rend le libellé
 * allemand d'un groupe, d'un poste (alsZeile) ou d'une somme. Sans taux : pas de colonnes Satz / Betrag.
 */
export function kalkulationTabelle(ergebnis, wort = (id) => id) {
  const mit = Boolean(ergebnis.betrag);
  const kopf = ["Gruppe", "Posten", "Anzahl", "Faktor", "Menge", "Einheit", ...(mit ? ["Satz", "Betrag"] : [])];
  const zeilen = ergebnis.zeilen.filter((z) => z.menge != null || z.anzahl != null).map((z) => [
    wort(z.gruppe), wort(z.id, true), de(z.anzahl), de(z.faktor), de(z.menge, 2), z.einheit, ...(mit ? [de(z.satz, 2), de(z.betrag, 2)] : []),
  ]);
  const fuss = [];
  if (mit) {
    const b = ergebnis.betrag;
    const reihe = (id, wert) => ["", wort(id), "", "", "", "", "", de(wert, 2)];
    for (const g of KALK_GRUPPEN) fuss.push(reihe(`summe_${g}`, b[g]));
    fuss.push(reihe("zwischensumme", b.zwischensumme));
    for (const z of ergebnis.zuschlaege) fuss.push(reihe(`zuschlag_${z.art}`, z.betrag));
    fuss.push(reihe(b.vollstaendig ? "gesamt" : "teilsumme", b.gesamt));
  }
  return [kopf, ...zeilen, ...fuss];
}
