// ============================================================
//  14.10.2026 · Wortlaut du jour (numéro à poser au registre) — ÜBERTRAGEN :
//  UNE MODIFICATION D UN JOUR, PORTÉE SUR LES AUTRES JOURS DE LA BAUSTELLE.
//
//  « le changement sur un baustelle ( d un jour) doit etre possible d etre
//  übertragen sur les autres jours » ; « en appuyant sur un bouton on doit
//  choisir que le veränderung s aplique sur tout les baustelle ou sur un
//  jour particulier » ; « on doit aussi pouvoir choisir quel changement
//  übertragen...ca doit etre le plus confortable possible ».
//
//  DIFFÉRENCE AVEC `tagDuplizieren` et `tagUebertragen` (Wortlaut 374, concept §8.2) : la duplication copie un
//  jour ENTIER, par trois grandes parts, vers les jours SUIVANTS. Ici le
//  planificateur choisit POSTE PAR POSTE (un champ, une personne, une ligne
//  de matériel) et vers N'IMPORTE QUEL autre jour planifié du Kasten, avant
//  ou après la source.
//
//  CE FICHIER NE SAIT PAS ÉCRIRE. Il prend un Kasten déplié, rend un Kasten
//  déplié et dit ce qu'il a fait. L'écriture reste à la porte du plan (`mut`),
//  la porte des personnes (`kopieDurchDieTuer`) juge chaque nom transféré sur
//  le jour CIBLE.
//
//  UN POSTE est une chaîne :
//    · "titel"            le nom de la Baustelle du jour ;
//    · "info:<champ>"     uhrzeit, kunde, anr, pnr, shareId, sap, tp, ap ;
//    · "marke:<nom>"      ohneMaterial, ohneFahrzeug ;
//    · "zusatz"           le Zusatz du jour (`D.z`) ;
//    · "person:<pi>"      la ligne de personnel `pi` (Funktion, Namen, Auto,
//                         lettre du Leistungsnachweis) ;
//    · "material:<mi>"    la ligne de matériel `mi` de `block.mat` ;
//    · "materialweg:<nom>" (15.10.2026) une ligne de matériel que le jour
//                         source N'A PLUS, nommée en minuscules.
//
//  15.10.2026, Proprietaire : « même une Löschung doit être übertragbar : si je
//  lösche quelque chose, un Mitarbeiter, un Material ou quoi que ce soit, je
//  dois pouvoir l'übertragen ». Un poste VIDE sur le jour source et porté par
//  un autre jour planifié est donc proposé comme « gelöscht » ; coché, il
//  VIDE le même poste sur les jours cibles, dans les deux modes (c'est un
//  choix explicite, pas un remplissage). Les personnes retirées sont rendues
//  dans `bericht.entfernt` pour que l'écran les prévienne comme la corbeille.
//
//  JAMAIS TRANSFÉRÉ (le vécu, même doctrine que la duplication) : le statut,
//  « kritisch », LN/RE/LO, l'état d'un matériel, les confirmations et les
//  Ist-Zeiten. Seuls les postes cochés bougent ; tout le reste de la cible
//  reste exactement ce qu'il était.
//
//  LA CIBLE DOIT ÊTRE PLANIFIÉE : transférer un champ sur un jour vide
//  créerait une Schicht que personne n'a décidée. Le jour s'active d'abord
//  (puce du jour, ou ⧉ Tag duplizieren).
//
//  LES DEUX MODES quand la cible porte déjà quelque chose :
//    · « ueberschreiben » : la cible prend la valeur de la source ;
//    · « ergaenzen » : seule une cible VIDE se remplit.
//  Pour le matériel, la ligne de même nom sur le jour cible est LA cible :
//  elle est mise à jour (ou laissée, en « ergaenzen ») ; sinon une ligne
//  nouvelle s'ajoute. Les autres lignes du jour cible ne sont pas touchées.
// ============================================================
import { clean } from "./format.js"; import { schalterAn as schalterAnKarte } from "./schalterKarte.js";
import { markenVon, markenNormalisieren, tagGeplant } from "./tagMarken.js";
import { effektiveZelle } from "./woche.js";

export const UEB_MODUS = Object.freeze({ UEBERSCHREIBEN: "ueberschreiben", ERGAENZEN: "ergaenzen" });

/** Les champs d'information, dans l'ordre de l'écran, avec leur étiquette. */
export const UEB_INFOS = Object.freeze([
  ["uhrzeit", "Uhrzeit"], ["kunde", "Kunde"], ["anr", "A-Nr."], ["pnr", "Projekt-Nr."],
  ["shareId", "Share-ID (FWD)"], ["sap", "SAP-Nr. (FWD)"], ["tp", "Treffpunkt"], ["ap", "Ansprechpartner"],
]);
export const UEB_MARKEN = Object.freeze([["ohneMaterial", "Kein Material nötig"], ["ohneFahrzeug", "Ohne Fahrzeug"]]);
const PERSON_FELDER = ["funktion", "zweitfunktion", "gemeldet", "maId", "abgerechnet", "abMaId", "auto", "lnwBuchstabe"];
const MAT_VERLEBT = ["status"];

const tief = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
const tagVon = (m) => Number(m && m.tag != null ? m.tag : 0);
const zelleHat = (z) => !!(z && (clean(z.funktion) || clean(z.gemeldet) || clean(z.abgerechnet)));
const zusatzText = (z) => (z && typeof z === "object" ? clean(JSON.stringify(z)) === "{}" ? "" : JSON.stringify(z) : clean(z));
const matSchluessel = (m) => clean(m && m.name).toLowerCase();

/** La forme comparable d'un poste sur un jour : une chaîne, "" quand vide. */
export function postenWert(block, tag, posten) {
  const b = block || {};
  const D = (b.days || [])[tag] || {};
  const [art, k] = String(posten).split(":");
  if (art === "titel") return clean((b.titles || [])[tag]);
  if (art === "info") return clean(D[k]);
  if (art === "marke") return markenVon(D)[k] ? "1" : "";
  if (art === "zusatz") return zusatzText(D.z);
  if (art === "person") {
    const p = (b.pers || [])[Number(k)];
    const z = p && p.perDay && p.perDay[tag];
    if (!zelleHat(z)) return "";
    return [clean(z.funktion), clean(z.zweitfunktion), clean(z.gemeldet), clean(z.abgerechnet), clean(z.auto), clean(z.lnwBuchstabe)].join("|");
  }
  if (art === "materialweg") {
    const m = (b.mat || []).find((x) => x && tagVon(x) === Number(tag) && matSchluessel(x) === String(k || ""));
    if (!m || !clean(m.name)) return "";
    return [matSchluessel(m), clean(m.menge), clean(m.einheit), clean(m.boxen), clean(m.standort)].join("|");
  }
  if (art === "material") {
    // Le poste matériel désigne une ligne de la SOURCE ; sur un autre jour, on
    // compare à la ligne de même nom.
    const quelle = (b.mat || [])[Number(k)];
    if (!quelle) return "";
    const m = tagVon(quelle) === Number(tag) ? quelle
      : (b.mat || []).find((x) => x && tagVon(x) === Number(tag) && matSchluessel(x) === matSchluessel(quelle));
    if (!m || !clean(m.name)) return "";
    return [matSchluessel(m), clean(m.menge), clean(m.einheit), clean(m.boxen), clean(m.standort)].join("|");
  }
  return "";
}

/**
 * Ce que le jour source porte et qu'on peut transférer, groupé pour la
 * feuille. Seuls les postes NON VIDES sont proposés : transférer un vide
 * n'est pas une modification qu'on a faite.
 * @returns {{infos:{posten:string,label:string,wert:string}[], team:{posten:string,label:string,wert:string}[], material:{posten:string,label:string,wert:string}[]}}
 */
export function uebertragbares(block, von) {
  const b = block || {};
  const D = (b.days || [])[von] || {};
  const infos = [];
  const titel = clean((b.titles || [])[von]);
  if (titel) infos.push({ posten: "titel", label: "Baustellen-Name", wert: titel });
  for (const [f, l] of UEB_INFOS) if (clean(D[f])) infos.push({ posten: "info:" + f, label: l, wert: clean(D[f]) });
  const mk = markenVon(D);
  for (const [f, l] of UEB_MARKEN) if (mk[f]) infos.push({ posten: "marke:" + f, label: l, wert: "✓" });
  if (zusatzText(D.z)) infos.push({ posten: "zusatz", label: "Zusatz", wert: "" });
  const team = [];
  (b.pers || []).forEach((p, pi) => {
    const z = p && p.perDay && p.perDay[von];
    if (!zelleHat(z)) return;
    const name = effektiveZelle(z).name;
    team.push({ posten: "person:" + pi, label: clean(z.funktion) || "—", wert: name || "" });
  });
  const material = [];
  (b.mat || []).forEach((m, mi) => {
    if (!m || tagVon(m) !== Number(von) || !clean(m.name)) return;
    material.push({ posten: "material:" + mi, label: clean(m.name),
      wert: [clean(m.menge), clean(m.einheit)].filter(Boolean).join(" ") });
  });
  // 15.10.2026 — CE QUE LE JOUR SOURCE N'A PLUS, et qu'un autre jour planifié
  // porte encore : proposé comme « gelöscht », jamais coché d'office.
  const andere = [];
  for (let d = 0; d < 7; d++) if (d !== Number(von) && tagGeplant((b.days || [])[d])) andere.push(d);
  const anderswo = (posten) => andere.some((d) => postenWert(b, d, posten) !== "");
  if (!titel && anderswo("titel")) infos.push({ posten: "titel", label: "Baustellen-Name", wert: "", geloescht: true });
  for (const [f, l] of UEB_INFOS) if (!clean(D[f]) && anderswo("info:" + f)) infos.push({ posten: "info:" + f, label: l, wert: "", geloescht: true });
  for (const [f, l] of UEB_MARKEN) if (!mk[f] && anderswo("marke:" + f)) infos.push({ posten: "marke:" + f, label: l, wert: "", geloescht: true });
  if (!zusatzText(D.z) && anderswo("zusatz")) infos.push({ posten: "zusatz", label: "Zusatz", wert: "", geloescht: true });
  (b.pers || []).forEach((p, pi) => {
    const z = p && p.perDay && p.perDay[von];
    if (zelleHat(z) || !anderswo("person:" + pi)) return;
    const sonst = andere.map((d) => p.perDay && p.perDay[d]).find(zelleHat);
    const name = sonst ? effektiveZelle(sonst).name : "";
    team.push({ posten: "person:" + pi, label: clean(sonst && sonst.funktion) || "—", wert: name || "", geloescht: true });
  });
  const hier = new Set((b.mat || []).filter((m) => m && tagVon(m) === Number(von) && clean(m.name)).map(matSchluessel));
  const weg = new Map();
  for (const m of b.mat || []) {
    if (!m || !clean(m.name) || !andere.includes(tagVon(m))) continue;
    const schl = matSchluessel(m);
    if (hier.has(schl) || weg.has(schl)) continue;
    weg.set(schl, { posten: "materialweg:" + schl, label: clean(m.name), wert: "", geloescht: true });
  }
  material.push(...weg.values());
  return { infos, team, material };
}

/** Sur le jour `nach`, le poste est-il « gleich », « leer » ou « abweichend » ? */
export function zielStand(block, von, nach, posten) {
  const q = postenWert(block, von, posten);
  const z = postenWert(block, nach, posten);
  // Un poste gelöscht à la source est « gleich » là où la cible n'a rien.
  if (!q) return z ? "abweichend" : "gleich";
  if (!z) return "leer";
  return z === q ? "gleich" : "abweichend";
}

/**
 * @param {object} block  le Kasten déplié (non muté : une copie est rendue)
 * @param {number} von    le jour source, 0..6
 * @param {number} nach   le jour cible, 0..6
 * @param {{posten?:string[], modus?:string}} opts
 * @returns {{block:object, bericht:{infos:number,personen:number[],material:number,geloescht:number,entfernt:object[]}} | {refus:{code:string}}}
 *          `bericht.personen` : les index des lignes de personnel écrites ;
 *          `bericht.entfernt` : les personnes retirées d'une cellule cible
 *          (`{pi, gemeldet, abgerechnet, maId, abMaId}`), à prévenir.
 */
export function aenderungUebertragen(block, von, nach, { posten = [], modus = UEB_MODUS.UEBERSCHREIBEN } = {}) {
  if (!block || !Array.isArray(block.days)) return { refus: { code: "kein_kasten" } };
  if (!Number.isInteger(von) || !Number.isInteger(nach) || von < 0 || nach < 0 || von > 6 || nach > 6)
    return { refus: { code: "tag_ungueltig" } };
  if (von === nach) return { refus: { code: "gleicher_tag" } };
  if (!tagGeplant(block.days[von])) return { refus: { code: "quelle_leer" } };
  if (!tagGeplant(block.days[nach])) return { refus: { code: "ziel_nicht_geplant" } };
  if (!Array.isArray(posten) || !posten.length) return { refus: { code: "nichts_gewaehlt" } };
  const b = tief(block);
  const ueber = modus !== UEB_MODUS.ERGAENZEN;
  const Q = b.days[von];
  const Z = b.days[nach];
  const bericht = { infos: 0, personen: [], material: 0, geloescht: 0, entfernt: [] };
  // Les lignes de matériel ajoutées s'empilent à la fin : les index de la
  // source restent ceux que la feuille a lus.
  const neueMat = []; const matAmAnfang = b.mat || [];   // M10-P (06.12, mission 21 pt 2) : les postes "material:<mi>" désignent les lignes de CE Kasten à l entrée (fin du fichier)

  for (const p of new Set(posten)) {
    const [art, k] = String(p).split(":");
    if (art === "titel") {
      const q = clean((b.titles || [])[von]);
      if (!q) { if (Array.isArray(b.titles) && clean(b.titles[nach])) { b.titles[nach] = ""; bericht.geloescht++; } continue; }
      if (!Array.isArray(b.titles)) b.titles = [];
      if (ueber || !clean(b.titles[nach])) { b.titles[nach] = q; bericht.infos++; }
    } else if (art === "info") {
      if (!UEB_INFOS.some(([f]) => f === k)) continue;
      if (!clean(Q[k])) { if (clean(Z[k])) { delete Z[k]; bericht.geloescht++; } continue; }
      if (ueber || !clean(Z[k])) { Z[k] = Q[k]; bericht.infos++; }
    } else if (art === "marke") {
      if (!UEB_MARKEN.some(([f]) => f === k)) continue;
      const mq = markenVon(Q);
      if (!mq[k]) {
        const mz = markenVon(Z);
        if (mz[k]) { const rest = { ...mz }; delete rest[k]; Z.marken = markenNormalisieren(rest) || {}; bericht.geloescht++; }
        continue;
      }
      const mz = markenVon(Z);
      if (!mz[k]) { const n = markenNormalisieren({ ...mz, [k]: true }); if (n) Z.marken = n; bericht.infos++; }
    } else if (art === "zusatz") {
      if (!zusatzText(Q.z)) { if (zusatzText(Z.z)) { delete Z.z; bericht.geloescht++; } continue; }
      if (ueber || !zusatzText(Z.z)) { Z.z = tief(Q.z); bericht.infos++; }
    } else if (art === "person") {
      const pi = Number(k);
      const zeile = (b.pers || [])[pi];
      if (!zeile || !Array.isArray(zeile.perDay)) continue;
      const q = zeile.perDay[von];
      const z = zeile.perDay[nach] || (zeile.perDay[nach] = {});
      if (!zelleHat(q)) {
        // 15.10.2026 — la cellule source est VIDE : la cible se vide aussi,
        // et la personne retirée est rendue pour être prévenue.
        if (!zelleHat(z)) continue;
        bericht.entfernt.push({ pi, gemeldet: clean(z.gemeldet), abgerechnet: clean(z.abgerechnet),
          maId: clean(z.maId), abMaId: clean(z.abMaId) });
        for (const f of PERSON_FELDER) delete z[f];
        bericht.geloescht++;
        continue;
      }
      // Un poste OUVERT (une Funktion sans nom, par exemple après un refus de
      // la porte) ne remplace jamais une personne : il ne porte que sa
      // Funktion, et seulement là où personne n'est planifié. Mesuré à
      // l'écran le 14.10 : en « Überschreiben », il effaçait l'homme du jour cible.
      if (!clean(q.gemeldet) && !clean(q.abgerechnet)) {
        if (clean(z.gemeldet) || clean(z.abgerechnet)) continue;
        if (!ueber && clean(z.funktion)) continue;
        z.funktion = q.funktion || "";
        if (q.zweitfunktion) z.zweitfunktion = q.zweitfunktion; else delete z.zweitfunktion;
        bericht.personen.push(pi);
        continue;
      }
      // 15.10.2026, Proprietaire : « si on met une Funktion sans nom, et qu'ensuite
      // on ajoute le nom, on doit pouvoir übertragen le nom ». En « Nur leere
      // Felder ergänzen », une cellule qui ne porte qu'une Funktion n'a
      // PERSONNE : le nom la remplit. Seul un homme déjà planifié la garde.
      if (!ueber && (clean(z.gemeldet) || clean(z.abgerechnet))) continue; if (ersetztJemanden(q, z)) bericht.entfernt.push({ pi, gemeldet: clean(z.gemeldet), abgerechnet: clean(z.abgerechnet), maId: clean(z.maId), abMaId: clean(z.abMaId) });   // HF 22.11 (6, clé planung:uebertragen_ersetzt_melden_1122, AUS : jamais) : la personne REMPLACÉE est rendue, pour être prévenue
      for (const f of PERSON_FELDER) { if (q[f] !== undefined) z[f] = q[f]; else delete z[f]; }
      bericht.personen.push(pi);
    } else if (art === "materialweg") {
      const schl = String(k || "");
      if (!schl) continue;
      const vorher = (b.mat || []).length;
      b.mat = (b.mat || []).filter((m) => !(m && tagVon(m) === Number(nach) && matSchluessel(m) === schl));
      if (b.mat.length !== vorher) bericht.geloescht++;
    } else if (art === "material") {
      const quelle = (uebMaterialIndexAn() ? matAmAnfang : (b.mat || []))[Number(k)];   // M10-P (06.12) : AN, un « materialweg » coché AVANT ne décale plus l index de la source
      if (!quelle || tagVon(quelle) !== Number(von) || !clean(quelle.name)) continue;
      const schl = matSchluessel(quelle);
      const ziel = (b.mat || []).find((m) => m && tagVon(m) === Number(nach) && matSchluessel(m) === schl)
        || neueMat.find((m) => matSchluessel(m) === schl);
      const kopie = tief(quelle);
      for (const f of MAT_VERLEBT) kopie[f] = "";
      kopie.tag = nach;
      if (ziel) {
        if (!ueber) continue;
        for (const f of Object.keys(kopie)) if (!MAT_VERLEBT.includes(f) && f !== "tag") ziel[f] = kopie[f];
        if (kopie.boxen === undefined) delete ziel.boxen;
      } else neueMat.push(kopie);
      bericht.material++;
    }
  }
  if (neueMat.length) b.mat = [...(b.mat || []), ...neueMat];
  // La mention « ⧉ von … » dit qu'une case est une copie entière ; un
  // transfert partiel ne la pose pas, et ne retire pas celle qui y est.
  return { block: b, bericht };
}

/** Les jours cibles d'un choix rapide : les AUTRES jours planifiés du Kasten.
 *  `wahl` : "alle" | "werktage" | "danach" | "davor". */
export function uebZielTage(block, von, wahl = "alle") {
  const out = [];
  for (let d = 0; d < 7; d++) {
    if (d === von || !tagGeplant((block && block.days || [])[d])) continue;
    if (wahl === "werktage" && d > 4) continue;
    if (wahl === "danach" && d < von) continue;
    if (wahl === "davor" && d > von) continue;
    out.push(d);
  }
  return out;
}

// ============================================================
//  HOTFIX 22.11.2026 (6) · « ÜBERSCHREIBEN » REND LA PERSONNE QU'IL REMPLACE.
//  Avant : `bericht.entfernt` ne portait que le cas « source vide ». Une personne remplacée par
//  celle du jour source n'était rendue nulle part : ni cloche, ni question si elle avait confirmé —
//  sa Schicht disparaissait de son compte sans un mot (« Tag duplizieren » la rend depuis le 13.11).
//  Sous read_from["planung:uebertragen_ersetzt_melden_1122"] === "an" (AUS par défaut ; fiche
//  docs/schalter/planung-uebertragen-ersetzt-melden-1122.md) : elle est rendue, l'écran la prévient
//  (`meldeEntfernt`, qui existe) et demande d'abord sous la clé du 19.11 (Schicht confirmée).
//  La même personne des deux côtés, une case sans nom : personne n'est rendu.
//  Fin de fichier : aucune ligne décalée plus haut.
// ============================================================
export const UEBERTRAGEN_ERSETZT_SCHALTER = "planung:uebertragen_ersetzt_melden_1122";
export function uebertragenErsetztAn() { try { return schalterAnKarte(UEBERTRAGEN_ERSETZT_SCHALTER) === true; } catch { return false; } }
const effName = (x) => String(clean(x && x.abgerechnet) || clean(x && x.gemeldet) || "").toLocaleLowerCase("de").replace(/\s+/g, " ").trim();
function ersetztJemanden(q, z) {
  const alt = effName(z);
  return !!alt && alt !== effName(q) && uebertragenErsetztAn();
}

// ============================================================
//  06.12.2026 · M10-P (mission 21, point 2 ; défaut transmis par B1, audit des
//  circuits du 04.12, GRAND-CHANTIER/B/plan-dispo.md ligne 14) —
//  « ⇄ ÜBERTRAGEN » : UN « materialweg » COCHÉ DÉCALAIT LES INDEX « material:<mi> ».
//  Un poste "material:<mi>" désigne la ligne `mi` de `block.mat`. Le filtre de
//  "materialweg:<nom>" retire des lignes de `b.mat` : toute ligne de la source
//  placée APRÈS change d'index.
//   ① DANS UN APPEL (corrigé ici) : coché d'abord, « materialweg » passait avant
//     "material:<mi>" (la feuille garde l'ordre des coches) ; la ligne cherchée
//     n'était plus à son index : rien n'était copié, sans refus, même vers UN jour.
//     AN : l'index se lit sur le Kasten tel qu'il est ENTRÉ dans l'appel.
//   ② ENTRE DEUX JOURS (l'appelant, App.jsx uebAusfuehren : trois boucles
//     `for (const d of ziele) aenderungUebertragen(k, von, d, { posten })`) : après
//     le 1er jour, `k.mat` a perdu la ligne retirée et gagné la copie ; au 2e jour
//     "material:1" désignait la copie du 1er jour (tag ≠ source) : le 2e jour ne
//     recevait rien, sans refus. `uebPostenFuer(original, aktuell, von, posten)`
//     réécrit les postes sur le Kasten courant (même nom, même rang parmi les
//     lignes de la source) ; l'appelant l'appelle à chaque tour (App.jsx
//     l.8194 ×2 et l.8200, oui de principe M3 06:00Z).
//  INTERRUPTEUR : `read_from["planung:uebertragen_material_index_1206"] = "an"`.
//  AUS (défaut, carte illisible comprise) : l'index lu sur le Kasten courant,
//  `uebPostenFuer` rend `posten` lui-même = l'app d'hier.
//  Fiche : docs/schalter/planung-uebertragen-material-index-1206.md
//  Banc : src/lib/__tests__/m10p-uebertragen-material-index-1206.test.js
// ============================================================
export const UEB_MATERIAL_INDEX_SCHALTER = "planung:uebertragen_material_index_1206";
export function uebMaterialIndexAn() { try { return schalterAnKarte(UEB_MATERIAL_INDEX_SCHALTER) === true; } catch { return false; } }
const quellRang = (mat, mi, von) => {
  const q = mat[mi];
  if (!q || tagVon(q) !== Number(von) || !clean(q.name)) return null;
  const schl = matSchluessel(q);
  let rang = 0;
  for (let i = 0; i < mi; i++) if (mat[i] && tagVon(mat[i]) === Number(von) && clean(mat[i].name) && matSchluessel(mat[i]) === schl) rang++;
  return { schl, rang };
};
/**
 * Les postes de la feuille, réécrits sur le Kasten `aktuell` (après un ou plusieurs
 * jours déjà transférés) : "material:<mi>" lu sur `original` (le Kasten à l'ouverture
 * du geste) devient l'index de la même ligne de la source dans `aktuell`. Les autres
 * postes ne changent pas. AUS : `posten` lui-même.
 */
export function uebPostenFuer(original, aktuell, von, posten) {
  if (!Array.isArray(posten) || !uebMaterialIndexAn()) return posten;
  const alt = (original && original.mat) || [];
  const neu = (aktuell && aktuell.mat) || [];
  return posten.map((p) => {
    const [art, k] = String(p).split(":");
    if (art !== "material") return p;
    const r = quellRang(alt, Number(k), von);
    if (!r) return p;
    let rang = 0;
    for (let i = 0; i < neu.length; i++) {
      const m = neu[i];
      if (!m || tagVon(m) !== Number(von) || !clean(m.name) || matSchluessel(m) !== r.schl) continue;
      if (rang === r.rang) return "material:" + i;
      rang++;
    }
    return p;
  });
}

/** 23.12.2026 — « Übertragen 9 » restait affiché après le transfert : les marques « zuletzt geändert » ne se vidaient
 *  jamais. Rend les marques que `posten` vient de régler (le matériel est marqué par son NOM, voir uebZuletzt). */
export function erledigteMarken(marken, posten, block) {
  const da = marken instanceof Set ? marken : new Set(marken || []);
  const aus = new Set();
  for (const p of posten || []) {
    if (da.has(p)) aus.add(p);
    if (p.startsWith("materialweg:")) aus.add("matweg:" + p.slice("materialweg:".length));
    else if (p.startsWith("material:")) { const m = ((block && block.mat) || [])[+p.split(":")[1]]; if (m) aus.add("matname:" + clean(m.name).toLowerCase()); }
  }
  return [...aus].filter((x) => da.has(x));
}
