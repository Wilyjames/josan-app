// ============================================================
//  V2 · ZIEL · weltBruecke.js (C2-BANC-CROISE, I37, 19.12.2026) — LE MÊME ÉTAT DE DÉPART DANS LES DEUX SENS (concept 8.1 :
//  « les deux utilisent les mêmes règles et le même état de départ »).
//  Le simulateur direct (szenario/gesamt.js) lit une `Welt` ; le jumeau inversé (ziel/varianten.js, ziel/suche.js) lit un
//  `zustand` (ziel/schnittstelle.js). Ce fichier traduit l'un dans l'autre, SANS PERTE :
//    zustandAusWelt(weltAusZustand(z)) == z   et   weltAusZustand(zustandAusWelt(w)) == w
//  (preuve : ziel/__tests__/banc-croise-8-1-1219.test.js, Übungswelt du ch. 09, 3 états réalistes, ≥ 500 tirages).
//
//  Règles de traduction (tout ce qui n'a pas d'équivalent est PORTÉ tel quel, jamais jeté ni inventé) :
//   engagement  geschuetzt:true ⇄ fest:true ; fahrzeug {…} ⇄ fahrzeuge:1 (+ `fahrzeugBedarf` si l'objet n'est pas vide) ;
//               fahrzeuge ≠ 1 ⇄ `zielFahrzeuge` ; betten / artikel (ziel) ⇄ `zielBetten` / `zielArtikel` ; bett / material
//               (Welt) restent sur l'engagement (le jumeau inversé ne les lit pas : écart de modèle des lits, documenté) ;
//               tout autre champ passe tel quel.
//   personne    format R-B (funktionen objet ou null) : identique des deux côtés (le jumeau inversé la fait juger par R-B,
//               ziel/rbPruefer.js). Format liste (ziel) → R-B : fonctions valides toujours, zulaessig → baustellen,
//               bestaetigt:false → fiktiv ; les champs ajoutés sont listés dans `eigenschaften.zielFelder` et l'original
//               remplacé est gardé dans `eigenschaften.zielOriginal` : le retour les retire et rend l'original.
//   véhicule    Welt → ziel : sitze → plaetze, zulaessigFuer → zulaessig, extern → hebel « miete » + bestaetigt:false
//               (sinon « intern », true) ; les champs ajoutés sont listés dans `eigenschaften.weltFelder`.
//               ziel → Welt : le chemin inverse, champs ajoutés listés dans `eigenschaften.zielFelder`.
//   monde       personal.zuteilungen ⇄ bestehend ; personal.regeln ⇄ regeln ; quellen = personal.quellen ∪ fahrzeug.quellen ;
//               le reste du monde direct (sources séparées, fahrzeug.belegt, betten, material, modell) est porté dans
//               `zustand.welt` ; un monde direct NÉ d'un zustand porte le reste du zustand dans `welt.zielRest`.
//   `pruefer` (une fonction) n'est jamais traduit : il se reconstruit sur l'état (ziel/kreuzRichter.js).
//  PUR : aucun import. Aucune clé : n'est importé par aucun écran ni moteur (banc : seuls les bancs et kreuzRichter.js).
// ============================================================

const liste = (x) => (Array.isArray(x) ? x : []);
const kopie = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
const IMMER = [{ von: -1e12, bis: 1e12 }];
const NIE = [{ von: 0, bis: 1 }];
const hat = (o, k) => Object.prototype.hasOwnProperty.call(o || {}, k);

/** Ajoute à `eig` les champs `neu` absents, et nomme ceux ajoutés sous `marke`. */
function ergaenzen(eig, neu, marke) {
  const out = { ...eig };
  const felder = [];
  for (const [k, v] of Object.entries(neu)) if (!hat(eig, k) && v !== undefined) { out[k] = v; felder.push(k); }
  if (felder.length) out[marke] = felder;
  return out;
}
/** Retire les champs nommés sous `marke` (et `zielOriginal` : l'original remplacé revient). */
function entfernen(eig, marke) {
  const out = { ...eig };
  for (const k of liste(out[marke])) delete out[k];
  delete out[marke];
  if (marke === "zielFelder" && hat(out, "zielOriginal")) { Object.assign(out, out.zielOriginal); delete out.zielOriginal; }
  return out;
}

// ---------- engagements ----------
/** `voll` : le monde direct est NÉ d'un zustand (les marques zielFest / zielOhneFest rendent `fest` tel qu'il était). */
function engagementZuZiel(e, voll = false) {
  const { geschuetzt, fahrzeug, zielFahrzeuge, zielBetten, zielArtikel, zielFest, zielOhneFest, ...rest } = kopie(e);
  const z = { ...rest };
  if (!voll) {
    z.fest = geschuetzt === true;
    if (hat(e, "geschuetzt") && geschuetzt !== true) z.geschuetzt = geschuetzt;      // un `false` explicite est gardé
  } else if (zielOhneFest !== true) z.fest = hat(e, "zielFest") ? zielFest : geschuetzt === true;
  if (fahrzeug) { z.fahrzeuge = 1; if (Object.keys(fahrzeug).length) z.fahrzeugBedarf = fahrzeug; }
  if (zielFahrzeuge !== undefined) z.fahrzeuge = zielFahrzeuge;
  if (zielBetten !== undefined) z.betten = zielBetten;
  if (zielArtikel !== undefined) z.artikel = zielArtikel;
  return z;
}
function engagementZuWelt(z, voll = false) {
  const { fest, fahrzeuge, fahrzeugBedarf, betten, artikel, ...rest } = kopie(z);
  const e = { ...rest };
  if (fest === true) e.geschuetzt = true;
  if (voll) { if (!hat(z, "fest")) e.zielOhneFest = true; else if (fest !== true) e.zielFest = fest; }
  if (hat(z, "fahrzeuge")) {
    if (fahrzeuge > 0) e.fahrzeug = fahrzeugBedarf || {};
    if (fahrzeuge !== 1) e.zielFahrzeuge = fahrzeuge;
  }
  if (betten !== undefined) e.zielBetten = betten;
  if (artikel !== undefined) e.zielArtikel = artikel;
  return e;
}

// ---------- ressources ----------
const istListe = (r) => r && r.typ === "person" && Array.isArray(r.eigenschaften && r.eigenschaften.funktionen);

function personZuWelt(r) {
  const p = kopie(r);
  if (!istListe(r)) return p;                                                       // déjà au format R-B : identique
  const x = p.eigenschaften;
  const original = { funktionen: x.funktionen };
  const eig = { ...x, funktionen: Object.fromEntries(x.funktionen.map((f) => [f, { gueltig: IMMER }])), zielOriginal: original };
  const neu = ergaenzen(eig, { sperren: [], nein: [], unsicher: [], fuehrerschein: "gueltig", anzeige: r.id,
    ...(Array.isArray(x.zulaessig) ? { baustellen: [...x.zulaessig] } : {}), ...(x.bestaetigt === false ? { fiktiv: true } : {}) }, "zielFelder");
  const out = { ...p, eigenschaften: neu };
  if (!liste(r.verfuegbar).length) { out.verfuegbar = NIE; out.eigenschaften.zielVerfuegbar = hat(r, "verfuegbar") ? r.verfuegbar : "fehlt"; }
  return out;
}
function personZuZiel(r) {
  const p = kopie(r);
  const x = p.eigenschaften || {};
  if (!hat(x, "zielFelder") && !hat(x, "zielOriginal")) return p;
  if (hat(x, "zielVerfuegbar")) { if (x.zielVerfuegbar === "fehlt") delete p.verfuegbar; else p.verfuegbar = x.zielVerfuegbar; delete x.zielVerfuegbar; }
  return { ...p, eigenschaften: entfernen(x, "zielFelder") };
}

function fahrzeugZuZiel(f) {
  const p = kopie(f);
  const x = p.eigenschaften || {};
  if (hat(x, "zielFelder")) return { ...p, eigenschaften: entfernen(x, "zielFelder") };   // né d'un zustand : on le rend
  const extern = x.extern === true;
  return { ...p, eigenschaften: ergaenzen(x, { plaetze: Number.isInteger(x.sitze) ? x.sitze : undefined,
    zulaessig: Array.isArray(x.zulaessigFuer) ? [...x.zulaessigFuer] : undefined, hebel: extern ? "miete" : "intern", bestaetigt: !extern }, "weltFelder") };
}
function fahrzeugZuWelt(r) {
  const p = kopie(r);
  const x = p.eigenschaften || {};
  if (hat(x, "weltFelder")) return { ...p, eigenschaften: entfernen(x, "weltFelder") };   // né d'une Welt : on la rend
  return { ...p, eigenschaften: ergaenzen(x, { kennzeichen: r.id, status: "verfuegbar", sitze: Number.isInteger(x.plaetze) ? x.plaetze : undefined,
    zulaessigFuer: Array.isArray(x.zulaessig) ? [...x.zulaessig] : undefined, extern: x.hebel === "miete" || x.bestaetigt === false ? true : undefined }, "zielFelder") };
}

// ---------- monde ----------
/** Welt (szenario/gesamt.js) → zustand (ziel/schnittstelle.js). */
export function zustandAusWelt(welt = {}) {
  const w = welt || {};
  const p = w.personal || {};
  const fz = w.fahrzeug || null;
  const z = {
    engagements: liste(w.engagements).map((e) => engagementZuZiel(e, !!w.zielRest)),
    ressourcen: [...liste(p.ressourcen).map(personZuZiel), ...(fz ? liste(fz.fahrzeuge).map(fahrzeugZuZiel) : [])],
    bestehend: kopie(liste(p.zuteilungen)),
    quellen: { ...(p.quellen || {}), ...((fz && fz.quellen) || {}) },
  };
  if (hat(p, "regeln")) z.regeln = kopie(p.regeln);
  if (w.zielRest) {                                                              // né d'un zustand : le reste revient
    const { ohne = [], ...rest } = kopie(w.zielRest);
    Object.assign(z, rest);
    for (const k of ohne) delete z[k];
    return z;
  }
  const { engagements, personal, fahrzeug, ...andere } = w;
  const { ressourcen, zuteilungen, regeln, ...pRest } = p;
  z.welt = kopie({ personal: pRest, fahrzeug: fz ? (({ fahrzeuge, ...r }) => r)(fz) : null, ...andere,
    ...(hat(w, "personal") ? {} : { ohnePersonal: true }), ...(hat(w, "fahrzeug") ? {} : { ohneFahrzeug: true }) });
  return z;
}

/** zustand (ziel/schnittstelle.js) → Welt (szenario/gesamt.js). */
export function weltAusZustand(zustand = {}) {
  const z = zustand || {};
  const personen = liste(z.ressourcen).filter((r) => r && r.typ === "person");
  const fahrzeuge = liste(z.ressourcen).filter((r) => r && r.typ === "fahrzeug");
  if (z.welt) {                                                                   // né d'une Welt : on la rend
    const { personal: pRest = {}, fahrzeug: fRest, ohnePersonal, ohneFahrzeug, ...andere } = kopie(z.welt);
    const w = { engagements: liste(z.engagements).map((e) => engagementZuWelt(e)), ...andere };
    if (!ohnePersonal) w.personal = { ...pRest, ressourcen: personen.map(personZuWelt), zuteilungen: kopie(liste(z.bestehend)), ...(hat(z, "regeln") ? { regeln: kopie(z.regeln) } : {}) };
    if (!ohneFahrzeug) w.fahrzeug = fRest ? { ...fRest, fahrzeuge: fahrzeuge.map(fahrzeugZuWelt) } : null;
    return w;
  }
  const mitFz = fahrzeuge.length > 0 || liste(z.engagements).some((e) => (e.fahrzeuge || 0) > 0);
  const { engagements, ressourcen, bestehend, quellen, regeln, pruefer, ...rest } = z;
  const ohne = ["bestehend", "regeln", "quellen"].filter((k) => !hat(z, k));
  return {
    engagements: liste(engagements).map((e) => engagementZuWelt(e, true)),
    personal: { ressourcen: personen.map(personZuWelt), zuteilungen: kopie(liste(bestehend)), quellen: { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen" },
      ...(hat(z, "regeln") ? { regeln: kopie(regeln) } : {}) },
    fahrzeug: mitFz ? { fahrzeuge: fahrzeuge.map(fahrzeugZuWelt), belegt: [], quellen: { fuehrerscheine: "gelesen" } } : null,
    betten: null, material: null,
    zielRest: kopie({ ...rest, ...(quellen === undefined ? {} : { quellen }), ...(ohne.length ? { ohne } : {}) }),
  };
}
