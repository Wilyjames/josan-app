// ============================================================
//  PROJEKTIERUNG · LE BESOIN FACE AU LAGER DE LA MAISON (calcul pur)
//
//  bedarf.js dit ce qu'il faut emporter. Ce fichier le confronte au module
//  Material, avec les juges de ce module et aucun autre :
//    · un article se trouve par son nom plié (`materialName.js#artikelZuName` :
//      un seul article répond, sinon la question reste posée) ;
//    · ce qui est au Lager est `logic.js#artikelStand().imLager` ;
//    · le besoin des autres Baustellen se compte par `lagerBedarf.js`
//      (`lagerPositionen`, `lagerVerteilen` : par article et par Baustelle,
//      dans l'unité de l'article, la Vorhaltung vaut son plus gros jour).
//
//  L'appariement position ↔ article, dans l'ordre :
//    1. la saisie du planificateur, champ `bedarf.zuordnung` du dossier
//       ({ schluessel de la position : id de l'article }) ;
//    2. la table de correspondance (ZUORDNUNG_STANDARD, que la maison peut
//       compléter) : des noms, essayés un à un ;
//    3. le nom de la position lui-même ;
//    4. la catégorie de l'article, seulement là où une catégorie ne porte
//       qu'une espèce (Sh 2, El 6, Erdungsgarnitur) et un seul article.
//  Rien n'est deviné : deux articles qui répondent restent une question.
//
//  « Réservé aux dates des Schichten » : le besoin d'une AUTRE Baustelle lie
//  l'article de son premier jour planifié jusqu'au dernier jour planifié de
//  cette Baustelle (`logic.js#baustelleEnden`) ; il compte ici quand cette
//  période touche la fenêtre des Schichten du dossier.
//
//  « À louer » : la part du manque que la maison ne POSSÈDE pas (besoin au-delà
//  du Bestand en état) ; le reste du manque est possédé mais lié ailleurs.
//
//  Le chemin d'écriture : le besoin d'une Schicht vit dans le Kasten du
//  Wochenplan (`week.blocks[bi].mat`, une ligne { tag, artikelId, name,
//  menge, einheit, status, standort }). `lagerMeldung()` rend ces lignes
//  prêtes ; ce fichier n'écrit nulle part.
// ============================================================
import { artikelEinheit, artikelZuName, einheitFamilie, gleichesMaterial } from "../material/materialName.js";
import { artikelLager, artikelStand, baustelleEnden, bewegungenJeArtikel, keinMaterialAusgang, materialVerlauf, mengeZahl } from "../material/logic.js";
import { lagerPositionen, lagerVerteilen } from "../material/lagerBedarf.js";
import { istArchiviert, mieteTag } from "../material/miete.js";
import { csvFeld } from "../../lib/export/datev.js";
import { berlinTag } from "../../lib/dates.js";
import { LAGE_WORT } from "./hinweisTextBedarf.js";

const rund2 = (x) => Math.round(x * 100) / 100;
const plie = (s) => String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");

const z = (namen, kategorien, eigen = false) => Object.freeze({ namen: Object.freeze(namen), kategorien: Object.freeze(kategorien), eigen });
const LF = ["lf_signale", "signalmittel"];

/**
 * La table de correspondance par défaut : par espèce de position, les noms
 * sous lesquels un Lager la range, et les catégories du module Material
 * (`MAT_KATEGORIEN`) où chercher des candidats. `eigen` : la catégorie ne
 * porte que cette espèce, un article seul s'y apparie de lui-même.
 * `atws_strecke` n'a aucun nom : la maison compte l'ATWS au mètre, quel
 * article vaut pour quel système est une décision du Lager (appariement manuel).
 */
export const ZUORDNUNG_STANDARD = Object.freeze({
  zentrale: z(["Zentrale", "ATWS Zentrale", "Warnzentrale"], ["atws_komponenten"]),
  warngeber_funk: z(["Warngeber Funk", "Funkwarngeber", "Warngeber", "Warnsignalgeber"], ["atws_komponenten"]),
  warngeber_kabel: z(["Warngeber Kabel", "Kabelwarngeber", "Warngeber", "Warnsignalgeber"], ["atws_komponenten"]),
  warngeber_optisch: z(["Optischer Warngeber", "Blitzleuchte"], ["atws_komponenten"]),
  warngeber_halterung: z(["Warngeber Stativ", "Stativ"], ["atws_komponenten"]),
  detektor: z(["Zugdetektor", "Schienenkontakt"], ["atws_komponenten"]),
  sender: z(["Sender", "Funksender"], ["atws_komponenten"]),
  handschalter: z(["Handschalter", "Funkhandschalter"], ["atws_komponenten"]),
  repeater: z(["Repeater"], ["atws_komponenten"]),
  kabel: z(["ATWS Kabel", "Warnkabel", "Kabel"], ["atws_komponenten"]),
  stromversorgung: z(["Akku", "Batterie"], ["atws_komponenten"]),
  atws_strecke: z([], ["atws"]),
  fa_meter: z(["Feste Absperrung", "FA"], ["feste_absperrung", "absperrung"]),
  fa_element: z(["FA Element", "FA Holm"], ["feste_absperrung", "absperrung"]),
  fa_pfosten: z(["FA Pfosten"], ["feste_absperrung", "absperrung"]),
  sh2: z(["SH2 Scheibe", "Wärterhaltscheibe"], ["sh2_scheiben"], true),
  el6: z(["EL6 Signal"], ["el6_signale"], true),
  erdungsgarnitur: z(["Erdungsgarnitur"], ["erdungsgarnitur"], true),
  lf1: z(["Lf 1"], LF), lf2: z(["Lf 2"], LF), lf3: z(["Lf 3"], LF), lf12: z(["Lf 1/2"], LF),
  lf1_lichter: z([], LF), richtungspfeil: z(["Richtungspfeil"], LF), bue_tafel: z(["Tafel BÜ"], LF),
  magnet: z([], ["signalmittel"]),
  signalhorn: z(["Mehrklangsignalhorn", "Signalhorn"], ["signalmittel"]),
  fahne: z(["Signalfahne"], ["signalmittel"]),
  lampe: z(["Handlampe", "Signallampe"], ["signalmittel"]),
});

/** La table de la maison posée sur celle par défaut : ses noms passent d'abord. */
export function zuordnungTabelle(haus) {
  if (!haus || typeof haus !== "object") return ZUORDNUNG_STANDARD;
  const aus = { ...ZUORDNUNG_STANDARD };
  for (const [art, e] of Object.entries(haus)) {
    if (!e || typeof e !== "object") continue;
    const basis = ZUORDNUNG_STANDARD[art] || z([], []);
    aus[art] = z([...(Array.isArray(e.namen) ? e.namen : []), ...basis.namen], Array.isArray(e.kategorien) ? e.kategorien : [...basis.kategorien], e.eigen ?? basis.eigen);
  }
  return aus;
}

/**
 * L'article du Lager qu'une position désigne.
 * @returns {{artikel:object|null, weg:"manuell"|"tabelle"|"name"|"kategorie"|null, kandidaten:Array, verwaist:boolean}}
 *   `verwaist` : l'article apparié à la main n'existe plus au Lager.
 */
export function artikelFuerPosition(position, inventar, { tabelle = ZUORDNUNG_STANDARD, manuell = {} } = {}) {
  const liste = (Array.isArray(inventar) ? inventar : []).filter((a) => a && a.id && artikelLager(a) !== "buero");
  const von = manuell && manuell[position.schluessel];
  let verwaist = false;
  if (von) {
    const a = liste.find((x) => String(x.id) === String(von));
    if (a) return { artikel: a, weg: "manuell", kandidaten: [], verwaist: false };
    verwaist = true;
  }
  const eintrag = tabelle[position.art] || z([], []);
  const kandidaten = new Map();
  const merke = (liste2) => { for (const a of liste2) kandidaten.set(a.id, a); };
  let mehrdeutig = false;
  const namen = [[position.suchname, "tabelle"], ...eintrag.namen.map((n) => [n, "tabelle"]), [position.bezeichnung, "name"]];
  for (const [name, weg] of namen) {
    if (!name) continue;
    const t = artikelZuName(name, liste);
    if (t.artikel) return { artikel: t.artikel, weg, kandidaten: [], verwaist };
    merke(t.kandidaten);
    // Deux articles répondent à un nom : la question est posée, les noms suivants ne la tranchent pas.
    if (t.kandidaten.length > 1) { mehrdeutig = true; break; }
  }
  const familie = einheitFamilie(position.einheit);
  const inKategorie = liste.filter((a) => eintrag.kategorien.includes(a.kategorie) && einheitFamilie(artikelEinheit(a)) === familie);
  if (!mehrdeutig && eintrag.eigen && inKategorie.length === 1) return { artikel: inKategorie[0], weg: "kategorie", kandidaten: [], verwaist };
  merke(inKategorie);
  return { artikel: null, weg: null, kandidaten: [...kandidaten.values()], verwaist };
}

const artikelKurz = (a) => ({ id: a.id, name: a.name, einheit: artikelEinheit(a), kategorie: a.kategorie || null });
const istZurueck = (m) => Boolean(m && (mieteTag(m.rueckgabeIst) || m.status === "zurueckgegeben"));

/** Le titre du jour d'un Kasten, comme `logic.js#materialVerlauf` le lit. */
function kastenTitel(weeks, wi, bi, tag) {
  const b = weeks && weeks[wi] && weeks[wi].blocks && weeks[wi].blocks[bi];
  if (!b) return null;
  const titel = b.titles || [];
  return String(titel[tag] || "").trim() || titel.find(Boolean) || `Baustelle ${bi + 1}`;
}

/** Ce Kasten porte-t-il un vrai titre ? Sans titre, « Baustelle 1 » est un numéro de rang : deux semaines le partagent. */
const mitTitel = (weeks, wi, bi) => (((((weeks || [])[wi] || {}).blocks || [])[bi] || {}).titles || []).some((t) => String(t || "").trim());

/**
 * Le rapprochement de la liste avec le Lager.
 *
 * @param {object} liste   rendu par bedarf.js `bedarfVon()` (avec `schichten` pour les dates)
 * @param {object|null} lager  { inventar, bewegungen, miete } — ce que `useMaterial()` rend ; null = pas chargé
 * @param {object} mehr
 *   weeks     le Wochenplan (`data.weeks`) : besoins des autres Baustellen, lignes déjà au Kasten ;
 *   tabelle   table de correspondance (défaut ZUORDNUNG_STANDARD, voir zuordnungTabelle()).
 * @returns {{zeilen:Array, summe:object, hinweise:Array, lagerBekannt:boolean, fenster:object|null, baustellen:string[]}}
 *   Une ligne = la position de bedarf.js, plus : bedarf, artikel|null, weg, kandidaten, einheitKonflikt,
 *   bestand, imLager, schonDort, gemietet, reserviertAndere|null, frei, ausLager, fehlt, zuMieten, gebunden,
 *   imPlan, nochZuMelden, konflikte:[{baustelle, menge, einheit, ab, bis}], lage.
 */
export function lagerAbgleich(liste, lager, { weeks = [], tabelle = ZUORDNUNG_STANDARD } = {}) {
  const positionen = (liste && liste.positionen) || [];
  const manuell = (liste && liste.einstellungen && liste.einstellungen.zuordnung) || {};
  const schichten = (liste && liste.schichten) || null;
  const fenster = schichten && schichten.fenster && schichten.fenster.von ? schichten.fenster : null;
  const hinweise = [];
  const lagerBekannt = Boolean(lager && Array.isArray(lager.inventar));
  if (!lagerBekannt) hinweise.push({ code: "bedarf_lager_nicht_geladen" });
  const inventar = lagerBekannt ? lager.inventar : [];
  const teilVon = bewegungenJeArtikel((lager && lager.bewegungen) || []);
  const staende = new Map();
  const stand = (a) => { if (!staende.has(a.id)) staende.set(a.id, artikelStand(a, teilVon(a.id))); return staende.get(a.id); };

  // ── Les Kästen du dossier, et les noms de Baustelle sous lesquels le Lager les connaît ──
  const bloecke = new Set();
  const namen = new Set();
  for (const s of (schichten && schichten.zeilen) || []) {
    bloecke.add(`${s.wi}|${s.bi}`);
    const t = kastenTitel(weeks, s.wi, s.bi, s.tag) || s.baustelle;
    if (t) namen.add(plie(t));
  }
  const verlauf = lagerBekannt && weeks && weeks.length ? materialVerlauf(weeks) : [];
  const meinKasten = (v) => bloecke.has(`${v.wi}|${v.bi}`);
  for (const v of verlauf) if (meinKasten(v)) namen.add(plie(v.baustelle));
  const meine = (v) => meinKasten(v) || (mitTitel(weeks, v.wi, v.bi) && namen.has(plie(v.baustelle)));
  const leser = { weeks, ohneAusgang: keinMaterialAusgang, mengeZahl };

  // ── Ce que les Kästen du dossier demandent déjà, par article ──
  const imPlanJe = new Map();
  for (const p of lagerPositionen(verlauf.filter(meinKasten), inventar, leser)) {
    if (p.artikel) imPlanJe.set(p.artikel.id, rund2((imPlanJe.get(p.artikel.id) || 0) + p.benoetigt));
  }

  // ── Ce que les autres Baustellen lient pendant la fenêtre des Schichten ──
  const reserviert = new Map();
  const konflikte = new Map();
  if (fenster && verlauf.length) {
    const ende = baustelleEnden(weeks);
    const andere = verlauf.filter((v) => !meine(v) && v.dateIso && v.dateIso <= fenster.bis);
    for (const p of lagerVerteilen(lagerPositionen(andere, inventar, leser), { stand })) {
      if (!p.artikel || !(p.nochNoetig > 0)) continue;
      const letzter = ende(p.baustelle);
      const bis = letzter ? berlinTag(letzter) : null;
      if (bis && bis < fenster.von) continue;       // cette Baustelle a fini avant la première Schicht
      reserviert.set(p.artikel.id, rund2((reserviert.get(p.artikel.id) || 0) + p.nochNoetig));
      if (!konflikte.has(p.artikel.id)) konflikte.set(p.artikel.id, []);
      konflikte.get(p.artikel.id).push({ baustelle: p.baustelle, menge: p.nochNoetig, einheit: p.einheit, ab: p.dateIso || null, bis });
    }
  }

  // ── Les locations ouvertes sur les Baustellen du dossier ──
  const mieten = ((lager && lager.miete) || []).filter((m) => m && !istArchiviert(m) && !istZurueck(m) && namen.has(plie(m.baustelle))
    && (!fenster || !mieteTag(m.beginn) || mieteTag(m.beginn) <= fenster.bis));
  const gemietetFuer = (p, artikel) => rund2(mieten.filter((m) => gleichesMaterial(m.bezeichnung, p.bezeichnung) || (artikel && gleichesMaterial(m.bezeichnung, artikel.name)))
    .reduce((a, m) => a + (mengeZahl(m.menge) || 0), 0));

  const vergeben = new Map();     // ce que les positions précédentes de CETTE liste ont pris au Lager
  const besitzVergeben = new Map();
  const zeilen = positionen.map((p) => {
    const bedarf = p.mengeMitReserve;
    const leer = { bestand: null, imLager: null, schonDort: null, gemietet: null, reserviertAndere: null, frei: null, ausLager: null, fehlt: null, zuMieten: null, gebunden: null, imPlan: null, nochZuMelden: bedarf, konflikte: [] };
    if (!lagerBekannt) return { ...p, bedarf, artikel: null, weg: null, kandidaten: [], einheitKonflikt: false, ...leer, lage: bedarf == null ? "angabe_fehlt" : "lager_unbekannt" };
    const t = artikelFuerPosition(p, inventar, { tabelle, manuell });
    const kandidaten = t.kandidaten.map(artikelKurz);
    if (t.verwaist) hinweise.push({ code: "bedarf_zuordnung_artikel_fehlt", name: p.schluessel, position: p.bezeichnung });
    if (!t.artikel) {
      if (bedarf != null) hinweise.push({ code: kandidaten.length > 1 ? "bedarf_mehrere_kandidaten" : "bedarf_artikel_nicht_zugeordnet", name: p.schluessel, position: p.bezeichnung });
      return { ...p, bedarf, artikel: null, weg: null, kandidaten, einheitKonflikt: false, ...leer, gemietet: gemietetFuer(p, null), lage: bedarf == null ? "angabe_fehlt" : kandidaten.length > 1 ? "mehrere_kandidaten" : "nicht_zugeordnet" };
    }
    const a = t.artikel;
    const st = stand(a);
    const kopf = { ...p, bedarf, artikel: artikelKurz(a), weg: t.weg, kandidaten, imPlan: imPlanJe.get(a.id) || 0 };
    const einheitKonflikt = einheitFamilie(p.einheit) !== einheitFamilie(artikelEinheit(a));
    if (einheitKonflikt) {
      if (bedarf != null) hinweise.push({ code: "bedarf_einheit_passt_nicht", name: p.schluessel, position: p.bezeichnung });
      return { ...leer, ...kopf, einheitKonflikt, bestand: st.bestand, imLager: st.imLager, lage: bedarf == null ? "angabe_fehlt" : "einheit_passt_nicht" };
    }
    const schonDort = rund2(Object.entries(st.jeBaustelle || {}).filter(([k, n]) => namen.has(plie(k)) && n > 0).reduce((s, [, n]) => s + n, 0));
    const reserviertAndere = fenster ? reserviert.get(a.id) || 0 : null;
    const frei = rund2(Math.max(0, st.imLager - (reserviertAndere || 0) - (vergeben.get(a.id) || 0)));
    const gemietet = gemietetFuer(p, a);
    const basis = { ...leer, ...kopf, einheitKonflikt, bestand: st.bestand, imLager: st.imLager, schonDort, gemietet, reserviertAndere, frei, konflikte: konflikte.get(a.id) || [] };
    if (bedarf == null) return { ...basis, lage: "angabe_fehlt" };
    const offen = rund2(Math.max(0, bedarf - schonDort - gemietet));
    const ausLager = Math.min(offen, frei);
    vergeben.set(a.id, rund2((vergeben.get(a.id) || 0) + ausLager));
    const fehlt = rund2(offen - ausLager);
    // Ce que la maison possède en état, moins ce que cette liste en a déjà compté.
    const besitz = Math.max(0, st.bestand - (st.defekt || 0) - (besitzVergeben.get(a.id) || 0));
    const eigenBedarf = Math.max(0, bedarf - gemietet);
    besitzVergeben.set(a.id, (besitzVergeben.get(a.id) || 0) + Math.min(eigenBedarf, besitz));
    const zuMieten = rund2(Math.min(fehlt, Math.max(0, eigenBedarf - besitz)));
    const gebunden = rund2(fehlt - zuMieten);
    if (fehlt > 0) hinweise.push({ code: "bedarf_lager_reicht_nicht", name: p.schluessel, position: p.bezeichnung, fehlt });
    if (zuMieten > 0) hinweise.push({ code: "bedarf_zu_mieten", name: p.schluessel, position: p.bezeichnung, menge: zuMieten });
    if (gebunden > 0 && basis.konflikte.length) hinweise.push({ code: "bedarf_konflikt_andere_baustelle", name: p.schluessel, position: p.bezeichnung, baustelle: basis.konflikte.map((k) => k.baustelle).join(", ") });
    return {
      ...basis, ausLager, fehlt, zuMieten, gebunden, nochZuMelden: rund2(Math.max(0, bedarf - basis.imPlan)),
      lage: fehlt <= 0 ? "gedeckt" : ausLager + schonDort + gemietet > 0 ? "teilweise" : "fehlt",
    };
  });

  const zahl = (f) => zeilen.filter(f).length;
  return {
    zeilen, hinweise, lagerBekannt, fenster, baustellen: [...namen],
    summe: {
      positionen: zahl((x) => x.bedarf != null), angabeFehlt: zahl((x) => x.bedarf == null),
      gedeckt: zahl((x) => x.lage === "gedeckt"), fehlt: zahl((x) => x.fehlt > 0), zuMieten: zahl((x) => x.zuMieten > 0),
      nichtZugeordnet: zahl((x) => x.lage === "nicht_zugeordnet" || x.lage === "mehrere_kandidaten"),
      einheitKonflikt: zahl((x) => x.lage === "einheit_passt_nicht"), konflikte: zahl((x) => x.gebunden > 0 && x.konflikte.length > 0),
    },
  };
}

const deZahl = (x) => (x == null ? "" : String(x).replace(".", ","));

/**
 * La demande au Lager, prête et NON écrite : les lignes à poser dans les
 * Kästen du Wochenplan (`weeks[wi].blocks[bi].mat.push(zeile)`), et les
 * locations à ouvrir (à compléter par la Materialverwaltung : Vermieter, prix).
 *
 * Une ligne par position et par Schicht ; quand le matériel reste posé
 * (`bleibtLiegen`), une seule ligne par Kasten, au jour de sa première
 * Schicht. La même quantité sur plusieurs jours d'une Baustelle ne s'additionne
 * pas au Lager (Vorhaltung = le plus gros jour, `lagerBedarf.js`). Ce que CE
 * Kasten demande déjà pour l'article (ce jour-là, ou n'importe quel jour quand
 * le matériel reste posé) est déduit : redemander ne double rien, et une
 * Schicht ajoutée plus tard reçoit sa part.
 *
 * @param {object} abgleich  rendu par lagerAbgleich()
 * @param {object} liste     rendu par bedarfVon() (les Schichten et le réglage `bleibtLiegen`)
 * @param {{weeks?:Array}} mehr
 * @returns {{zeilen:Array<{wi:number, bi:number, wochenTag:string|null, tag:number, datum:string, baustelle:string, schluessel:string, zeile:object}>,
 *   miete:Array, ausgelassen:Array<{schluessel:string, grund:string}>, text:string}}
 */
export function lagerMeldung(abgleich, liste, { weeks = [] } = {}) {
  const schichten = (liste && liste.schichten && liste.schichten.zeilen) || [];
  const bleibt = liste && liste.einstellungen && liste.einstellungen.bleibtLiegen === true;
  const ziele = [];
  const gesehen = new Set();
  for (const s of schichten) {
    const k = `${s.wi}|${s.bi}`;
    if (bleibt && gesehen.has(k)) continue;
    gesehen.add(k);
    ziele.push(s);
  }
  /** Ce que le Kasten de cette Schicht demande déjà pour cette position ; null = Kasten pas lu. */
  const schonDa = (s, p) => {
    const b = weeks && weeks[s.wi] && weeks[s.wi].blocks && weeks[s.wi].blocks[s.bi];
    if (!b || !Array.isArray(b.mat)) return null;
    const jeTag = new Map();
    for (const m of b.mat) {
      if (!m || (!bleibt && +(m.tag ?? 0) !== s.tag)) continue;
      const gleich = m.artikelId && p.artikel ? String(m.artikelId) === String(p.artikel.id)
        : gleichesMaterial(m.name, p.bezeichnung) || Boolean(p.artikel && gleichesMaterial(m.name, p.artikel.name));
      if (!gleich || (m.einheit && einheitFamilie(m.einheit) !== einheitFamilie(p.einheit))) continue;
      jeTag.set(+(m.tag ?? 0), (jeTag.get(+(m.tag ?? 0)) || 0) + (mengeZahl(m.menge) || 0));
    }
    return Math.max(0, ...jeTag.values());
  };
  const zeilen = [];
  const miete = [];
  const ausgelassen = [];
  const fenster = abgleich && abgleich.fenster;
  for (const p of (abgleich && abgleich.zeilen) || []) {
    if (p.bedarf == null) { ausgelassen.push({ schluessel: p.schluessel, grund: "angabe_fehlt" }); continue; }
    if (p.einheitKonflikt) { ausgelassen.push({ schluessel: p.schluessel, grund: "einheit_passt_nicht" }); continue; }
    // Une mesure (la longueur avertie) n'est une demande que rattachée à un article du Lager.
    if (p.mass && !p.artikel) { ausgelassen.push({ schluessel: p.schluessel, grund: "nicht_zugeordnet" }); continue; }
    // Une personne ne se commande pas au Lager.
    if (p.person) { ausgelassen.push({ schluessel: p.schluessel, grund: "personal" }); continue; }
    const jeZiel = ziele.map((s) => { const da = schonDa(s, p); return [s, da == null ? p.nochZuMelden : rund2(Math.max(0, p.bedarf - da))]; }).filter(([, menge]) => menge > 0);
    if (!jeZiel.length) { ausgelassen.push({ schluessel: p.schluessel, grund: "schon_im_plan" }); continue; }
    for (const [s, menge] of jeZiel) {
      zeilen.push({
        wi: s.wi, bi: s.bi, wochenTag: (weeks[s.wi] && weeks[s.wi].tag) || null, tag: s.tag, datum: s.datum, baustelle: s.baustelle, schluessel: p.schluessel,
        zeile: { tag: s.tag, artikelId: p.artikel ? p.artikel.id : "", name: p.artikel ? p.artikel.name : p.bezeichnung, menge: deZahl(menge), einheit: p.artikel ? p.artikel.einheit : p.einheit, status: "", standort: "" },
      });
    }
    if (p.zuMieten > 0) {
      miete.push({
        bezeichnung: p.artikel ? p.artikel.name : p.bezeichnung, menge: p.zuMieten, einheit: p.artikel ? p.artikel.einheit : p.einheit,
        baustelle: (ziele[0] && kastenTitel(weeks, ziele[0].wi, ziele[0].bi, ziele[0].tag)) || (ziele[0] && ziele[0].baustelle) || "",
        beginn: fenster ? fenster.von : null, rueckgabeGeplant: fenster ? fenster.bis : null, offen: ["vermieter", "preisArt", "preis"],
      });
    }
  }
  const kopf = `Materialbedarf der Projektierung: ${zeilen.length ? new Set(zeilen.map((x) => x.schluessel)).size : 0} Positionen, ${ziele.length} ${ziele.length === 1 ? "Schicht" : "Schichten"}`;
  const text = [kopf, ...(abgleich ? abgleich.zeilen : []).filter((p) => p.bedarf != null).map((p) => `- ${p.artikel ? p.artikel.name : p.bezeichnung}: ${deZahl(p.bedarf)} ${p.einheit}${p.fehlt > 0 ? ` (fehlt ${deZahl(p.fehlt)})` : ""}`)].join("\n");
  return { zeilen, miete, ausgelassen, text };
}

const CSV_KOPF = ["Familie", "Position", "Menge", "Reserve", "Menge mit Reserve", "Einheit", "Herkunft", "Quelle", "Artikel im Lager", "Im Lager",
  "Schon auf der Baustelle", "Gemietet", "Für andere Baustellen reserviert", "Fehlt", "Zu mieten", "Stand"];

/**
 * La liste en CSV (« ; », virgule décimale, CRLF ; le BOM se pose au
 * téléchargement). Accepte le rapprochement (`lagerAbgleich`) ou, sans Lager,
 * la liste seule (`bedarfVon`).
 */
export function bedarfCsv(abgleichOderListe, familienWort = {}) {
  const zeilen = (abgleichOderListe && (abgleichOderListe.zeilen || abgleichOderListe.positionen)) || [];
  const aus = [CSV_KOPF.map((f) => csvFeld(f)).join(";")];
  for (const p of zeilen) {
    const herkunft = (p.herkunft || []).map((h) => [h.ort, h.menge != null ? deZahl(h.menge) : null].filter(Boolean).join(": ")).join(" | ");
    aus.push([
      familienWort[p.familie] || p.familie, p.bezeichnung, deZahl(p.menge), p.menge == null ? "" : deZahl(p.reserve), deZahl(p.mengeMitReserve), p.einheit, herkunft, p.quelle,
      p.artikel ? p.artikel.name : "", deZahl(p.imLager), deZahl(p.schonDort), deZahl(p.gemietet), deZahl(p.reserviertAndere), deZahl(p.fehlt), deZahl(p.zuMieten),
      p.menge == null ? LAGE_WORT.angabe_fehlt : LAGE_WORT[p.lage] || "",
    ].map((f) => csvFeld(f)).join(";"));
  }
  return `${aus.join("\r\n")}\r\n`;
}
