// ============================================================
//  K0 · 30.09.2026 — LE LECTEUR COMMUN DES DOCUMENTS (`dokumentLeser`).
//  (Concept Datencenter, clause 267, version 3, §6.)
//
//  Wortlaut 267 : « chaque autre abteilung n ont plus a faire des copie
//  particulier mais pointe juste leur zeiger dans le document sur le
//  datencenter ». Le lecteur est le point où les écrans cessent de relire
//  chacun sa forme : il rend UN contrat (identité racine, versions, fichiers,
//  Zeiger, période couverte, réception, validité, état, provenance), le même
//  pour le Datencenter, les Postfächer (clause 266), le LN digital (263), la
//  Personalakte et l'AKTE.
//
//  CE QU'EST LA PHASE K0, ET CE QU'ELLE N'EST PAS. Le registre n'existe pas
//  encore : le lecteur est posé SUR les sources actuelles (`sammleDokumente`
//  et les magasins bruts que `datencenterRepository.quellen()` rend). Il ne
//  migre rien, n'écrit rien, et une pièce lue chez sa source porte
//  `wurzelArt: "abgeleitet"` (même logique que les `sid` `s0-` de
//  `lib/schichtId.js`) : son identité est celle du centre d'aujourd'hui, pas
//  encore une identité posée. Seuls les Ausgangsdokumente, qui ont déjà leur
//  `wurzel` (lib/dokument/objekt.js), sont `persistent`.
//
//  DEUX REMÈDES QUE LA LECTURE PEUT DÉJÀ PORTER, SANS RIEN ÉCRIRE.
//   · C1 : l'import depuis le Datencenter et l'upload groupé écrivent une fiche
//     LN (ou une Rechnung) PAR Kasten avec le MÊME fichier. Le lecteur les rend
//     comme UN document et autant de Zeiger, chacun avec l'état de sa fiche :
//     c'est la forme cible, lue sur les données d'aujourd'hui.
//   · C2 : le PDF tiré et le retour signé d'un Ausgangsdokument, les fichiers
//     d'un même Tankbeleg, sont les représentations d'UN document : une entrée,
//     plusieurs `dateien[]` avec leur rôle.
//
//  LA RÈGLE QUI TIENT LE CONTRAT. `null` veut dire inconnu, `[]` veut dire
//  connu et vide. Une période qu'aucune source ne donne reste `null` ; elle
//  n'est jamais déduite du jour de dépôt. Et aucune pièce du centre ne se
//  perd : chaque ligne de `sammleDokumente` se retrouve dans exactement une
//  entrée (`herkunft.quelleIds`), ce que le banc vérifie.
//
//  Logique pure : aucune I/O, aucun React.
// ============================================================
import { sammleDokumente, wendeOverlayAn } from "../../modules/datencenter/logic.js";
import { dayDate, isoDay, isoWeek, isoJahr, berlinTag, berlinTagPlus } from "../dates.js";
import { schichtVonSchluessel, sidIndex, schluesselTeile } from "../schichtId.js";
import { aktuelleVersion, versionsKette, normDokument } from "./objekt.js";
import { zeigerId as registerZeigerId, verschmelzeMitRegister } from "./register.js";
import { dokumentPruefung } from "../../modules/verwaltung/logic.js";
//  BUGS-947/S051-7 — l'etalon n 252 de la maison (« la fin de l'Einsatz est
//  23:59:59 A BERLIN, jamais dans le fuseau du lecteur »). Il est importe, pas
//  recopie : une seconde lecture de l'heure de Berlin divergerait au premier
//  correctif.
import { berlinTagEnde } from "../../modules/material/logic.js";
import { regelVon } from "../entscheidungen.js";

/** L'autorité des pièces du personnel : le `besitzer` que la file unique
 *  donne déjà à `ma_nicht_planbar`. Lue, jamais recopiée (même geste que
 *  `lib/pflichten/registre.js`). `null` si la règle n'existe plus. */
const autoritaetDokumente = () => {
  const r = regelVon("ma_nicht_planbar");
  return r && r.besitzer ? txt(r.besitzer) : null;
};

/** Version du CONTRAT rendu par ce lecteur. Elle change quand la forme d'une
 *  entrée change, pour qu'un consommateur sache ce qu'il lit. */
export const LESER_VERSION = 1;

/**
 *  Les rôles d'un fichier, les sens d'un Zeiger, les natures d'objet qu'il
 *  peut viser (concept §5 et §5.1). Ils vivent dans le MODÈLE
 *  (`register.js`, K1) et se relisent ici : une seconde liste, écrite à côté,
 *  divergerait au premier rôle ajouté. Les noms exportés ne changent pas.
 */
export { DATEI_ROLLEN, ZEIGER_ROLLEN, ZIEL_ARTEN } from "./register.js";

// ------------------------------------------------------------
//  Petits outils
// ------------------------------------------------------------
const txt = (v) => (v == null ? "" : String(v).trim());
const tagIso = (x) => {
  if (!x) return null;
  const s = String(x).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; // un JOUR reste un jour (n°252)
  const d = x instanceof Date ? x : new Date(s);
  // BUGS-947 (lot L04, 16.10.2026) — `isoDay` lit les champs LOCAUX. Ici
  // l'entree qui arrive jusque la est TOUJOURS un horodatage (un jour nu est
  // rendu tel quel par la ligne du dessus, n°252), donc toujours un INSTANT :
  // le jour auquel il appartient est celui de BERLIN, pas celui du poste qui
  // regarde. C'est la face du dilemme `isoDay` ou nommer le fuseau est JUSTE.
  return isNaN(d.getTime()) ? null : (berlinTag(d) || null);
};
const praefixVon = (id) => {
  const s = txt(id);
  const i = s.indexOf(":");
  return i > 0 ? s.slice(0, i) : "";
};
const nachPraefix = (id) => {
  const s = txt(id);
  const i = s.indexOf(":");
  return i > 0 ? s.slice(i + 1) : "";
};
const woche = (weeks, tag) => (weeks || []).find((w) => w && w.tag === tag) || null;

/** Les jours ISO d'une plage `von..bis`, bornée pour qu'une date aberrante
 *  ne fasse pas tourner la lecture sans fin. */
const MAX_TAGE = 400;
function tageZwischen(von, bis) {
  // `tagIso` laisse passer toute chaîne de la FORME d'un jour, y compris un
  // jour qui n'existe pas (« 2025-02-30 » : le regard n°252 veut qu'un jour
  // écrit reste un jour, il ne vérifie pas le calendrier). `berlinTagPlus(x, 0)`
  // le ramène au jour réel (ici le 02.03) avant qu'il ne serve de borne :
  // sans ça la liste partirait d'une date hors calendrier et sauterait les
  // jours jusqu'au suivant.
  const a = berlinTagPlus(tagIso(von), 0) || null;
  const b = berlinTagPlus(tagIso(bis), 0) || null;
  //  BUGS-947/S051-8 — PORTE D'UN AUTRE LOT, et porte ici parce que ma
  //  reecriture de cette fonction l'aurait efface SANS BRUIT. Une seule borne
  //  est un jour, laquelle que ce soit : le repli ne nommait que `von`, donc
  //  une prestation qui ne porte que son `bis` rendait une liste vide et la
  //  piece tombait dans « sans date » alors qu'elle en portait une. Mesure :
  //  `gruppieren([{leistung:{bis:"2026-10-05"}}], {nach:"tag"})` rend
  //  ["2026-10-05"] avec cette ligne, et [] sans elle. Elle ne fait rien de
  //  neuf une fois que l'integration la porte : c'est la MEME ligne.
  if (!a && b) return [b];
  if (!a || !b || a > b) return a && !b ? [a] : [];
  const out = [];
  // BUGS-947 (lot L04, 16.10.2026) — L'EMPRUNT DE MIDI A DISPARU. Ce `new
  // Date(a + "T12:00:00")` etait un contournement : midi, pour que l'ecart de
  // fuseau du poste ne fasse pas franchir la frontiere du jour a `isoDay`. Ca
  // tenait a Berlin et a Los Angeles, et ca ne disait pas quelle heure il
  // etait. On ne construit plus aucune Date : `berlinTagPlus` avance un JOUR
  // ECRIT d'un jour calendaire, en UTC, ou aucun jour ne dure 23 ni 25 heures.
  // Aucun fuseau de poste ne peut plus changer la liste.
  let t = a;
  while (t && out.length < MAX_TAGE) {
    out.push(t);
    if (t >= b) break;
    t = berlinTagPlus(t, 1);
  }
  return out;
}

/** L'année ISO d'une semaine : celle de son jeudi (1er janvier ≠ semaine 1).
 *  BUGS-947 (lot L04, 16.10.2026) — l'année et le numéro viennent désormais de
 *  LA MÊME autorité, `dates.js`, et ne peuvent donc plus se contredire. Avant,
 *  le jeudi était calculé ici sur les champs LOCAUX d'une Date de midi, et son
 *  `getFullYear()` pouvait désigner une autre année ISO que le numéro rendu par
 *  `isoWeek` — le cas se voit sur le 29.12, qui est en KW 1 de l'année suivante. */
function isoWochenSchluessel(tag) {
  const j = isoJahr(tag);
  const kw = isoWeek(tag);
  if (!Number.isFinite(j) || !Number.isFinite(kw)) return null;
  return `${j}-W${String(kw).padStart(2, "0")}`;
}

// ------------------------------------------------------------
//  LES MAGASINS BRUTS, retrouvés par l'identifiant du centre.
//  Le préfixe de l'identifiant est lu, pas la catégorie : la couche
//  d'affichage peut reclasser une pièce, elle ne change pas son origine.
// ------------------------------------------------------------
function rohFinder(quellen) {
  const q = quellen || {};
  const fr = q.fuelreq || {};
  const fp = q.fuhrpark || {};
  const liste = (x) => (Array.isArray(x) ? x : []);
  const nachId = (arr) => { const m = new Map(); for (const x of liste(arr)) if (x && x.id != null) m.set(String(x.id), x); return m; };
  const belege = nachId(fr.belege);
  const fzDok = nachId(fp.dokumente);
  const protokolle = nachId(fp.protokolle);
  const qualis = nachId(q.qualis);
  const ausgang = nachId(q.ausgangsdokumente);
  // La pièce BRUTE du dossier d'un salarié : c'est elle qui sait si la date
  // que le centre affichait était une ÉMISSION (`ausgestelltAm`) ou le jour
  // de la saisie (`createdAt`). Sans elle, les deux se ressemblent.
  const maDok = nachId((q.verwaltung || {}).maDokumente);
  const fotos = q.fotos || {};
  return {
    ln: (key) => (q.lnState || {})[key] || null,
    rechnung: (key) => (q.rechnungZuordnung || {})[key] || null,
    foto: (kastenKey, fotoId) => liste(fotos[kastenKey]).find((f) => f && String(f.id) === String(fotoId)) || null,
    beleg: (id) => belege.get(String(id)) || null,
    fahrzeugDok: (id) => fzDok.get(String(id)) || null,
    protokoll: (id) => protokolle.get(String(id)) || null,
    quali: (id) => qualis.get(String(id)) || null,
    maDok: (id) => maDok.get(String(id)) || null,
    ausgang: (id) => ausgang.get(String(id)) || null,
    ausgangListe: liste(q.ausgangsdokumente),
  };
}

// ------------------------------------------------------------
//  LES ZEIGER DÉRIVÉS. En K0, un Zeiger est le rattachement que la source
//  porte DÉJÀ (la clé d'un LN, les cibles d'un Tankbeleg, le porteur d'une
//  pièce du personnel, les amarres d'un Ausgangsdokument). Il n'est pas une
//  proposition : c'est un fait métier déjà saisi, d'où `bestaetigt: true` et
//  `herkunft: "quelle"`. Une proposition, elle, n'existe pas encore en K0.
// ------------------------------------------------------------
function zeiger({ art, id, rolle, sids = null, zeitraum = null, gesetztVon = null, gesetztAm = null, stand = null }) {
  const zid = txt(id);
  if (!zid) return null;
  return {
    // L'identifiant se pose à la fin, sur la `wurzel` définitive (`zeigerIds`).
    id: null,
    ziel: { art, id: zid },
    rolle,
    version: "aktuell",
    zeitraum: zeitraum || null,
    sids: Array.isArray(sids) ? sids : null,
    gesetztVon: txt(gesetztVon) || null,
    gesetztAm: gesetztAm || null,
    bestaetigt: true,
    herkunft: "quelle",
    // L'état de la fiche d'origine pour CET usage (un LN accepté sur un Kasten,
    // refusé sur un autre) : l'acceptation vaut pour un usage, pas pour le papier.
    stand: stand == null ? null : txt(stand) || null,
    geschlossenAm: null, geschlossenVon: null, grund: null,
  };
}

/** Pose l'identifiant de chaque Zeiger sur la `wurzel` définitive et réunit
 *  ceux qui visent le même objet dans le même sens : leurs Schichten
 *  s'additionnent, et deux états différents se disent « uneinheitlich » au
 *  lieu que l'un efface l'autre. */
function zeigerIds(wurzel, liste) {
  const out = new Map();
  for (const z of liste || []) {
    // La formule de l'identifiant vit dans le modèle (K1) : deux fois le même
    // rattachement est le même Zeiger, à la lecture comme au registre.
    const id = registerZeigerId(wurzel, z.ziel, z.rolle);
    const alt = out.get(id);
    if (!alt) { out.set(id, { ...z, id }); continue; }
    const sids = alt.sids || z.sids ? [...new Set([...(alt.sids || []), ...(z.sids || [])])] : null;
    const stand = alt.stand === z.stand ? alt.stand : "uneinheitlich";
    const am = [alt.gesetztAm, z.gesetztAm].filter(Boolean).sort();
    out.set(id, { ...alt, sids, stand, gesetztAm: am[0] || null });
  }
  return [...out.values()];
}

/** Les sids des jours `tage` d'un Kasten, quand la semaine est connue. */
function kastenSids(weeks, wtag, bi, tage) {
  const out = [];
  for (const d of tage || []) {
    const s = schichtVonSchluessel(weeks, `${wtag}|${bi}|${d}`);
    if (s && !out.includes(s)) out.push(s);
  }
  return out;
}

// ------------------------------------------------------------
//  UNE ENTRÉE PAR LIGNE DU CENTRE (avant réunion des copies).
// ------------------------------------------------------------
function rohEintrag(dok, { roh, weeks, sidIdx }) {
  const quelleId = txt(dok.id);
  const praefix = praefixVon(quelleId);
  const rest = nachPraefix(quelleId);
  const h = dok.herkunft || {};
  const e = {
    wurzel: quelleId, wurzelArt: "abgeleitet",
    versionId: null, version: null, aktuelleVersionId: null,
    kategorie: dok.kategorie, typ: null, richtung: "eingang", name: dok.name,
    dateien: dok.dateiId ? [{ dateiId: dok.dateiId, rolle: "original", format: null, groesse: null, hash: null }] : [],
    zeiger: [],
    leistung: null,
    eingangAm: dok.datum || null,
    // 01.10.2026 · DÉCISION 27 — « ÉMIS LE » ET « DÉPOSÉ LE » NE SONT PAS LA
    // MÊME DATE, et la fiche doit pouvoir dire laquelle elle montre. L'écran
    // rendait la date d'émission si elle était connue, sinon le jour de la
    // saisie, sans jamais dire laquelle : une date qui ressemble à une réponse
    // se recopie ensuite dans un courrier.
    //
    // TROIS ÉTATS, comme partout ici, et c'est `quelleFeld` qui les sépare :
    //   { am: "2025-10-10", quelleFeld: "ausgestelltAm" }  l'émission est connue ;
    //   { am: null, quelleFeld: "ausgestelltAm" }          la source a ce champ,
    //                                                      il est vide : émission inconnue ;
    //   { am: null, quelleFeld: null }                     cette source n'a pas
    //                                                      de notion d'émission.
    // La date de dépôt n'est JAMAIS empruntée pour remplir `am` : c'est
    // exactement l'emprunt que la décision condamne.
    ausgestellt: { am: null, quelleFeld: null },
    gueltig: { von: null, bis: dok.gueltigBis || null, quelleFeld: null },
    zustand: { bearbeitung: dok.bearbStatus || dok.startStatus || "neu", notiz: dok.bearbNotiz || null, objekt: null },
    herkunft: { modul: praefix || null, quelleId, quelleIds: [quelleId], view: h.view || null, ref: h },
    deckung: null,
    // K2 · 01.10.2026 : L'ACCEPTATION PAR L'AUTORITÉ, quand la source la porte
    // (`{ stand, autoritaet, quelleFeld }`). `null` : cette source n'a pas de
    // notion de contrôle, ou on ne l'a pas lue. Le moteur de couverture ne
    // compte JAMAIS une pièce sans acceptation connue (concept §4 : déposer,
    // rattacher et accepter sont trois gestes).
    pruefung: null,
    geloescht: !!dok.geloescht,
    // Ce que la ligne du centre montrait : le lecteur ne le jette pas, un
    // écran qui passe au lecteur garde ses colonnes d'aujourd'hui.
    anzeige: { bezug: dok.bezug || "", wer: dok.wer || "", datum: dok.datum || null,
      lieferant: dok.lieferant || "", belegNr: dok.belegNr || "", betragCt: dok.betragCt || 0,
      zuordnungHerkunft: dok.zuordnungHerkunft || null },
  };
  const z = (o) => { const x = zeiger(o); if (x) e.zeiger.push(x); };

  if (praefix === "ln") {
    // Clé `wtag|bi|jour` : le Kasten et le jour de la fiche.
    const t = schluesselTeile(rest);
    const rec = roh.ln(rest);
    // UNE SOURCE DISPARUE NE SE RELIE PAS PAR POSITION. La pièce d'un chantier
    // supprimé (S77, `state:dateien_archiv`) garde son identifiant `ln:<clé>`,
    // mais la position `wtag|bi` porte peut-être aujourd'hui un autre Kasten :
    // la relier par cette clé serait refaire le glissement C5. Elle reste sans
    // Zeiger et sans période, et le dit.
    if (!rec) e.herkunft.quelleVerloren = true;
    if (t && rec) {
      const w = woche(weeks, t.weekTag);
      const tageIdx = Array.isArray(rec.tage) && rec.tage.length ? rec.tage.map(Number).filter(Number.isFinite) : [t.d];
      const sids = w ? kastenSids(weeks, t.weekTag, t.bi, tageIdx) : [];
      const tage = w && w.monday ? tageIdx.map((d) => isoDay(dayDate(w.monday, d))).filter(Boolean) : null;
      const zr = rec.zeitraum || null;
      const von = tagIso(rec.von || (zr && zr.von)) || (tage && tage.length ? tage.slice().sort()[0] : null);
      const bis = tagIso(rec.bis || (zr && zr.bis)) || (tage && tage.length ? tage.slice().sort().slice(-1)[0] : null);
      e.leistung = (tage && tage.length) || von ? { von, bis, sids, tage: tage && tage.length ? tage : null } : null;
      z({ art: "kasten", id: `${t.weekTag}|${t.bi}`, rolle: "decktSchichten", sids, zeitraum: von ? { von, bis } : null,
        gesetztVon: rec.wer, gesetztAm: rec.ts || null, stand: rec.st || null });
    }
    // La date du centre est celle du jour quand la fiche n'a pas d'horodatage :
    // ce n'est pas une réception, elle ne se dit donc pas comme telle.
    e.eingangAm = (rec && rec.ts) || null;
  } else if (praefix === "re") {
    const rec = roh.rechnung(rest);
    const t = String(rest).match(/^(.+)\|(\d+)$/);
    if (!rec) e.herkunft.quelleVerloren = true;
    if (t && rec) z({ art: "kasten", id: `${t[1]}|${t[2]}`, rolle: "betrifft", gesetztVon: rec.von || rec.akteur, gesetztAm: rec.ts || null });
    if (rec && rec.nr) z({ art: "rechnung", id: rec.nr, rolle: "betrifft" });
  } else if (praefix === "foto") {
    const f = h.key ? roh.foto(h.key, rest) : null;
    if (!f) e.herkunft.quelleVerloren = true;
    else z({ art: "kasten", id: h.key, rolle: "betrifft", gesetztVon: dok.wer, gesetztAm: dok.datum });
  } else if (praefix === "tb") {
    const belegId = rest.split("#")[0];
    const b = roh.beleg(belegId) || {};
    e.wurzel = "tb:" + belegId;
    z({ art: "beleg", id: belegId, rolle: "betrifft" });
    const ziele = Array.isArray(b.ziele) ? b.ziele : [];
    for (const zi of ziele) if (zi && zi.baustelleKey) z({ art: "kasten", id: zi.baustelleKey, rolle: "betrifft", gesetztVon: zi.von || null, gesetztAm: zi.ts || null });
  } else if (praefix === "anf") {
    z({ art: "antrag", id: rest, rolle: "anlageZu" });
  } else if (praefix === "fz") {
    const d = roh.fahrzeugDok(rest) || {};
    z({ art: "fahrzeug", id: h.id, rolle: d.art === "tuev" ? "weistNach" : "betrifft", gesetztVon: d.wer, gesetztAm: d.ts || null });
    e.typ = d.art || null;
    if (e.gueltig.bis) e.gueltig.quelleFeld = d.gueltigBis ? "gueltigBis" : (d.art === "tuev" ? "tuevBis" : null);
  } else if (praefix === "pr") {
    const p = roh.protokoll(rest) || {};
    if (p.fahrzeugId) z({ art: "fahrzeug", id: p.fahrzeugId, rolle: "betrifft", gesetztVon: p.wer, gesetztAm: p.ts || null });
    if (p.maId) z({ art: "person", id: p.maId, rolle: "betrifft" });
  } else if (praefix === "md") {
    const d = roh.maDok(rest);
    z({ art: "person", id: h.id, rolle: "betrifft" });
    if (e.gueltig.bis) e.gueltig.quelleFeld = "ablaufAm";
    // K2 · 01.10.2026 : CE QUE LA PORTE DE PLANIFICATION SAIT, LE LECTEUR LE
    // PORTE. Trois faits que `maPlanbar` emploie et que l'entrée jetait, si
    // bien que le moteur de couverture jugeait le même papier autrement :
    //  · le TYPE (`typId`) : sans lui, aucune exigence du catalogue ne se
    //    reconnaissait dans la pièce, et un G25 valable se disait « fehlt » ;
    //  · l'ACCEPTATION de la Verwaltung, lue par SA fonction
    //    (`dokumentPruefung`, Bestandsschutz compris) et jamais refaite ici ;
    //  · « SANS ÉCHÉANCE » (Q28) : le champ `ablaufAm` existe et il est vide,
    //    la pièce vaut, distinct d'une source qui n'a pas de validité du tout.
    // L'autorité est celle que la file de décision nomme déjà pour ces pièces
    // (`ma_nicht_planbar`), lue et non recopiée.
    if (d) {
      e.typ = txt(d.typId) || null;
      e.pruefung = { stand: dokumentPruefung(d), autoritaet: autoritaetDokumente(),
        quelleFeld: d.pruefung && d.pruefung.status ? "pruefung.status" : "createdAt" };
      if (!txt(d.ablaufAm)) e.gueltig = { von: null, bis: null, quelleFeld: "ablaufAm", unbefristet: true };
    }
    // `datum` du centre est l'`ausgestelltAm` quand il existe : une date
    // d'émission, pas une réception. La réception inconnue reste inconnue.
    e.eingangAm = null;
    // La pièce du personnel est la SEULE source qui porte une émission. Le
    // champ existe donc toujours ici ; sa valeur peut manquer, et alors la
    // fiche dira « émission inconnue » au lieu du jour de la saisie (`createdAt`).
    e.ausgestellt = { am: (d && tagIso(d.ausgestelltAm)) || null, quelleFeld: "ausgestelltAm" };
  } else if (praefix === "quali") {
    const q = roh.quali(rest) || {};
    z({ art: "person", id: h.maId || q.maId, rolle: "weistNach", gesetztVon: q.von || null });
    if (e.gueltig.bis) e.gueltig.quelleFeld = "ablauf";
    // `datum` du centre retombe sur l'échéance (Q40) : jamais une réception.
    e.eingangAm = q.erstellt || null;
  } else if (praefix === "au") {
    z({ art: "antrag", id: h.id, rolle: "anlageZu" });
  } else if (praefix === "anschlag") {
    if (e.gueltig.bis) e.gueltig.quelleFeld = "gueltigBis";
  } else if (praefix === "ausgangsdokument" || praefix === "ausgangsdokument-rueckgabe") {
    const r = normDokument(roh.ausgang(h.id || rest));
    e.richtung = "ausgang";
    e.dateien = dok.dateiId
      ? [{ dateiId: dok.dateiId, rolle: praefix === "ausgangsdokument" ? "ausgabe" : "rueckgabe", format: null, groesse: null, hash: null }]
      : [];
    if (r) {
      e.wurzel = r.wurzel || r.id;
      e.wurzelArt = "persistent";
      e.versionId = r.id;
      e.version = r.version;
      const akt = aktuelleVersion(roh.ausgangListe, e.wurzel);
      e.aktuelleVersionId = akt ? akt.id : null;
      e.typ = r.vorlage || null;
      e.zustand.objekt = r.zustand || null;
      // UN DOCUMENT QUI SORT DE LA MAISON EST ÉMIS PAR ELLE : le jour de son
      // tirage est son émission, et c'est la seule date d'émission que la
      // maison puisse connaître avec certitude. Un document préparé mais
      // jamais tiré n'a pas d'émission, et le champ le dit.
      e.ausgestellt = { am: (r.ausgabe && tagIso(r.ausgabe.am)) || null, quelleFeld: "ausgabe.am" };
      const sids = Array.isArray(r.sids) ? r.sids : null;
      const zr = r.zeitraum || null;
      const tage = sids && sids.length
        ? sids.map((s) => sidIdx.get(s)).filter(Boolean)
          .map((p) => { const w = woche(weeks, p.weekTag); return w && w.monday ? isoDay(dayDate(w.monday, p.d)) : null; })
          .filter(Boolean).sort()
        : [];
      const von = tagIso(zr && zr.von) || (tage[0] || null);
      const bis = tagIso(zr && zr.bis) || (tage.length ? tage[tage.length - 1] : null);
      e.leistung = von || (sids && sids.length) ? { von, bis, sids: sids || [], tage: tage.length ? tage : null } : null;
      if (r.akte) z({ art: "akte", id: r.akte, rolle: "betrifft" });
      if (r.baustelle) z({ art: "kasten", id: r.baustelle, rolle: "decktSchichten", sids, zeitraum: von ? { von, bis } : null });
      if (praefix === "ausgangsdokument-rueckgabe") z({ art: "dokument", id: r.id, rolle: "rueckgabeVon" });
    }
  }
  e.zeiger = zeigerIds(e.wurzel, e.zeiger);
  return e;
}

// ------------------------------------------------------------
//  LA RÉUNION DES COPIES ET DES REPRÉSENTATIONS (C1, C2).
//  Deux lignes du centre sont un même document quand :
//   · elles sont la même VERSION d'un Ausgangsdokument (le PDF tiré et le
//     retour signé), ou le même Tankbeleg (ses fichiers) ;
//   · ou ce sont deux fiches LN, ou deux Rechnungen, qui portent le MÊME
//     fichier : l'import du Datencenter et l'upload groupé écrivent une fiche
//     par Kasten avec le même `fileId` (ln/hooks.js `lnAusDatencenter`,
//     BaustellenPostfach.jsx `addLn`). Par construction, c'est un seul papier.
//     Une fiche dont la source a disparu (archive S77) ne se réunit pas : sans
//     sa source, on ne sait plus à quel papier vivant elle appartient.
// ------------------------------------------------------------
const KOPIE_KATEGORIEN = new Set(["ln", "re"]);

function vereinen(roheEintraege) {
  const gruppen = new Map();
  const reihenfolge = [];
  for (const e of roheEintraege) {
    const modul = e.herkunft.modul;
    const datei = e.dateien[0] && e.dateien[0].dateiId;
    // Une version d'Ausgangsdokument est une entrée à elle : la v1 signée et la
    // v2 corrigée sont deux papiers, qui partagent seulement leur `wurzel`.
    const schluessel = KOPIE_KATEGORIEN.has(modul) && datei && !e.herkunft.quelleVerloren ? `kopie:${modul}:${datei}`
      : e.versionId ? `version:${e.versionId}` : `wurzel:${e.wurzel}`;
    if (!gruppen.has(schluessel)) { gruppen.set(schluessel, []); reihenfolge.push(schluessel); }
    gruppen.get(schluessel).push(e);
  }
  return reihenfolge.map((k) => zusammenfuehren(gruppen.get(k)));
}

function zusammenfuehren(teile) {
  if (teile.length === 1) return { ...teile[0], zusammengefuehrt: false };
  const [erste] = teile;
  const dateien = [];
  for (const t of teile) for (const d of t.dateien) if (!dateien.some((x) => x.dateiId === d.dateiId && x.rolle === d.rolle)) dateien.push(d);
  const zeigerListe = zeigerIds(erste.wurzel, teile.flatMap((t) => t.zeiger));
  const quelleIds = teile.flatMap((t) => t.herkunft.quelleIds);
  const staende = [...new Set(teile.map((t) => t.zustand.bearbeitung))];
  const jeQuelle = {};
  for (const t of teile) jeQuelle[t.herkunft.quelleId] = t.zustand.bearbeitung;
  // La période couverte d'un papier rattaché à plusieurs Kästen est la réunion
  // de leurs jours ; une partie inconnue ne rend pas le tout inconnu.
  const tage = [...new Set(teile.flatMap((t) => (t.leistung && t.leistung.tage) || []))].sort();
  const sids = [...new Set(teile.flatMap((t) => (t.leistung && t.leistung.sids) || []))];
  const vons = teile.map((t) => t.leistung && t.leistung.von).filter(Boolean).sort();
  const biss = teile.map((t) => t.leistung && t.leistung.bis).filter(Boolean).sort();
  const leistung = vons.length || tage.length
    ? { von: vons[0] || tage[0] || null, bis: biss[biss.length - 1] || tage[tage.length - 1] || null, sids, tage: tage.length ? tage : null }
    : null;
  const eingaenge = teile.map((t) => t.eingangAm).filter(Boolean).sort();
  // L'ÉMISSION D'UN PAPIER EST CELLE DU PAPIER, pas celle d'une de ses copies :
  // deux fiches du même fichier portent la même, et une émission connue ne se
  // perd pas derrière une copie qui l'ignore. Le champ d'origine suit la
  // valeur qu'on garde.
  const mitAusstellung = teile.find((t) => t.ausgestellt && t.ausgestellt.am)
    || teile.find((t) => t.ausgestellt && t.ausgestellt.quelleFeld)
    || erste;
  const rueckgabe = teile.find((t) => t.herkunft.modul === "ausgangsdokument-rueckgabe");
  return {
    ...erste,
    // Une réunion de copies LN n'a pas encore d'identité posée : elle prend
    // celle de la première fiche, et le dit par `zusammengefuehrt`.
    name: erste.name,
    dateien, zeiger: zeigerListe, leistung,
    eingangAm: eingaenge[0] || null,
    ausgestellt: mitAusstellung.ausgestellt,
    zustand: {
      ...erste.zustand,
      bearbeitung: staende.length === 1 ? staende[0] : "uneinheitlich",
      jeQuelle,
      objekt: erste.zustand.objekt || (rueckgabe && rueckgabe.zustand.objekt) || null,
    },
    herkunft: { ...erste.herkunft, quelleIds },
    geloescht: teile.every((t) => t.geloescht),
    zusammengefuehrt: true,
  };
}

// ------------------------------------------------------------
//  L'API DU LECTEUR
// ------------------------------------------------------------

/** Les entrées du contrat, à partir des lignes du centre (après couche
 *  d'affichage) et des magasins bruts. */
export function dokumentEintraege({ dokumente = [], quellen = {}, weeks = [] } = {}) {
  const ctx = { roh: rohFinder(quellen), weeks: weeks || [], sidIdx: sidIndex(weeks || []) };
  return vereinen((dokumente || []).filter(Boolean).map((d) => rohEintrag(d, ctx)));
}

/**
 *  La composition complète : les magasins bruts → les lignes du centre
 *  (`sammleDokumente`) → la couche d'affichage (`wendeOverlayAn`) → le
 *  contrat. `einstellungen` est `state:datencenter`, `statusOverlay`
 *  `state:dateien_status`.
 *
 *  01.10.2026 · K1, LA PASSERELLE. `register` et `zeiger` sont les deux
 *  magasins du registre (`state:dokumentregister`, `state:dokumentregister_zeiger`).
 *  Tant que la bascule de lecture n'est pas décidée (décision ① de le propriétaire),
 *  `sammleDokumente` continue de servir le centre : une pièce inscrite au
 *  registre serait donc lue deux fois, par sa source et par sa fiche. Le
 *  registre tranche, par les `quelleIds` de ses fiches, et l'entrée rendue
 *  devient `persistent` — aucun écran n'a à savoir d'où elle vient. Un registre
 *  vide ne change rien du tout : `[]` laisse la lecture de K0 intacte.
 */
export function leseDatencenter({ quellen = {}, weeks = [], einstellungen = null, statusOverlay = {},
  papierkorb = false, register = [], zeiger = [] } = {}) {
  const dokumente = wendeOverlayAn(
    sammleDokumente({ weeks: weeks || [], ...(quellen || {}) }),
    (einstellungen && einstellungen.dokumente) || {},
    { papierkorb, statusOverlay: statusOverlay || {} });
  const gelesen = dokumentEintraege({ dokumente, quellen, weeks });
  return {
    eintraege: verschmelzeMitRegister(gelesen, register, zeiger),
    stand: stand(quellen),
  };
}

/** Ce que la lecture sait d'elle-même. `fehlendeQuellen: null` veut dire
 *  qu'on ne sait pas (une lecture d'avant K0 ne le rapportait pas) ; `[]` veut
 *  dire que toutes les sources ont répondu. */
export function stand(quellen) {
  const s = quellen && quellen._stand;
  return {
    quelle: "sammleDokumente",
    leserVersion: LESER_VERSION,
    gelesenAm: (s && s.gelesenAm) || null,
    fehlendeQuellen: s && Array.isArray(s.fehlendeQuellen) ? s.fehlendeQuellen.slice() : null,
  };
}

/** Une période `{von, bis}` touche-t-elle celle de l'entrée ? `null` quand
 *  l'entrée n'a pas de période connue : ni oui ni non. */
function ueberlappt(leistung, zeitraum) {
  if (!zeitraum) return true;
  if (!leistung || (!leistung.von && !(leistung.tage && leistung.tage.length))) return null;
  const von = tagIso(zeitraum.von) || "0000-01-01";
  const bis = tagIso(zeitraum.bis) || "9999-12-31";
  if (leistung.tage && leistung.tage.length) return leistung.tage.some((t) => t >= von && t <= bis);
  const a = leistung.von;
  const b = leistung.bis || leistung.von;
  return a <= bis && b >= von;
}

/** L'écran du Datencenter : filtre par catégorie et par période couverte.
 *  Une entrée sans période connue n'est pas écartée en silence par un filtre
 *  de période : elle reste, marquée `zeitraumBekannt: false`. */
export function liste(eintraege, { kategorie = null, zeitraum = null, mitPapierkorb = false } = {}) {
  const out = [];
  for (const e of eintraege || []) {
    if (!e) continue;
    if (!mitPapierkorb && e.geloescht) continue;
    if (kategorie && e.kategorie !== kategorie) continue;
    const ok = ueberlappt(e.leistung, zeitraum);
    if (ok === false) continue;
    out.push(ok === null ? { ...e, zeitraumBekannt: false } : e);
  }
  return out;
}

/** Les documents d'un objet : une personne, un véhicule, un Kasten, une
 *  Schicht, une AKTE. Un Zeiger fermé ne compte pas. Un `stichtag` rend ce
 *  qui était connu à cette date (réception et Zeiger posés avant elle) ; en
 *  K0, une entrée sans date de réception connue reste, marquée
 *  `stichtagBekannt: false`, plutôt que d'être tenue pour connue ou inconnue. */
export function fuerObjekt(eintraege, ziel, { zeitraum = null, stichtag = null } = {}) {
  const art = txt(ziel && ziel.art);
  const id = txt(ziel && ziel.id);
  if (!art || !id) return [];
  //  BUGS-947/S051-7 — UN JOUR NU N'EST PAS SON PREMIER INSTANT. `new
  //  Date("2026-10-05")` vaut minuit UTC, soit 01:00 ou 02:00 a Berlin : un
  //  Zeiger pose a 08:00 ce meme jour tombait APRES la limite, et la piece
  //  sortait de la vue de son propre jour. Un `stichtag` ecrit en JOUR veut
  //  dire « a la fin de ce jour-la », a Berlin (etalon n 252). Un instant
  //  complet, lui, reste l'instant qu'on a donne.
  const nurTag = /^\d{4}-\d{2}-\d{2}$/.test(txt(stichtag));
  const tagEnde = nurTag ? berlinTagEnde(txt(stichtag)) : null;
  const grenze = stichtag ? (tagEnde ? tagEnde.getTime() : new Date(stichtag).getTime()) : null;
  const out = [];
  for (const e of eintraege || []) {
    if (!e || e.geloescht) continue;
    const treffer = (e.zeiger || []).filter((z) => !z.geschlossenAm && (
      (z.ziel.art === art && z.ziel.id === id)
      || (art === "schicht" && Array.isArray(z.sids) && z.sids.includes(id))));
    if (!treffer.length) continue;
    if (grenze != null) {
      const vorher = treffer.filter((z) => !z.gesetztAm || new Date(z.gesetztAm).getTime() <= grenze);
      if (!vorher.length) continue;
      if (e.eingangAm && new Date(e.eingangAm).getTime() > grenze) continue;
    }
    const ok = ueberlappt(e.leistung, zeitraum);
    if (ok === false) continue;
    const zusatz = {};
    if (ok === null) zusatz.zeitraumBekannt = false;
    if (grenze != null && !e.eingangAm) zusatz.stichtagBekannt = false;
    out.push({ ...e, ...zusatz, treffer });
  }
  return out;
}

/** La fiche d'un document : l'entrée, sa chaîne de versions quand elle en a
 *  une, et « qui s'en sert » (ses Zeiger ouverts). */
export function fuerDokument(eintraege, wurzel, { quellen = {} } = {}) {
  const w = txt(wurzel);
  const kandidaten = (eintraege || []).filter((x) => x && (x.wurzel === w || (x.herkunft && x.herkunft.quelleIds.includes(w))));
  if (!kandidaten.length) return null;
  // Plusieurs versions d'une même `wurzel` : la fiche ouvre celle qui fait foi.
  const e = kandidaten.find((x) => x.versionId && x.versionId === x.aktuelleVersionId) || kandidaten[kandidaten.length - 1];
  const versionen = e.wurzelArt === "persistent"
    ? versionsKette((quellen && quellen.ausgangsdokumente) || [], e.wurzel).map((v) => ({ versionId: v.id, version: v.version, zustand: v.zustand || null }))
    : null;
  return { eintrag: e, versionen, verwendetVon: (e.zeiger || []).filter((z) => !z.geschlossenAm) };
}

/** Le rangement de la clause 266 : par jour, semaine, mois ou année, sur l'axe
 *  de la période couverte (`leistung`, par défaut) ou de la réception
 *  (`eingang`). Une entrée apparaît dans chaque groupe qu'elle touche, et
 *  compte UNE fois dans `gesamt` (une seule `wurzel`). Une entrée sans date
 *  sur l'axe choisi va dans `ohneDatum`, jamais nulle part. */
export const GRUPPEN_NACH = ["tag", "woche", "monat", "jahr"];

export function gruppieren(eintraege, { nach = "woche", achse = "leistung" } = {}) {
  if (!GRUPPEN_NACH.includes(nach)) throw new Error("gruppieren: unbekannte Einteilung " + nach);
  const schluesselVon = (tag) => {
    if (!tag) return null;
    if (nach === "tag") return tag;
    if (nach === "monat") return tag.slice(0, 7);
    if (nach === "jahr") return tag.slice(0, 4);
    return isoWochenSchluessel(tag);
  };
  const gruppen = new Map();
  const ohneDatum = [];
  const alle = new Set();
  for (const e of eintraege || []) {
    if (!e) continue;
    alle.add(e.wurzel);
    let tage = [];
    if (achse === "eingang") {
      const t = tagIso(e.eingangAm);
      if (t) tage = [t];
    } else if (e.leistung) {
      tage = e.leistung.tage && e.leistung.tage.length ? e.leistung.tage : tageZwischen(e.leistung.von, e.leistung.bis);
    }
    const schluessel = [...new Set(tage.map(schluesselVon).filter(Boolean))].sort();
    if (!schluessel.length) { ohneDatum.push(e); continue; }
    // 01.10.2026 · DÉCISION 30 — UN LN QUI CHEVAUCHE DEUX PÉRIODES.
    // « Une référence dans chaque groupe traversé, et le groupe du début porte
    // la pièce. » Ranger un LN de fin septembre dans le seul mois de septembre
    // le ferait disparaître de la vue d'octobre, où quelqu'un travaille et le
    // cherchera ; le montrer deux fois sans rien dire le ferait compter deux
    // fois. L'entrée est donc dans CHAQUE groupe qu'elle touche, et chaque
    // exemplaire dit ce qu'il est : `beginnt` pour celui du début, qui porte
    // la pièce, `fortsetzung` pour les suivants, qui n'en sont que la
    // référence et nomment le groupe où elle a commencé.
    // `gesamt` ne bouge pas : il compte des `wurzel`, et une entrée n'en a
    // qu'une, quel que soit le nombre de groupes qu'elle traverse.
    const [beginn] = schluessel;
    for (const k of schluessel) {
      if (!gruppen.has(k)) gruppen.set(k, []);
      gruppen.get(k).push({
        ...e,
        imGruppe: { beginnt: k === beginn, fortsetzung: k !== beginn, beginntIn: beginn },
      });
    }
  }
  return {
    nach, achse,
    gruppen: [...gruppen.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([schluessel, liste]) => ({ schluessel, eintraege: liste, anzahl: liste.length })),
    ohneDatum,
    gesamt: alle.size,
  };
}

/** L'objet unique à importer : `dokumentLeser.liste(...)`, etc. */
export const dokumentLeser = { liste, fuerObjekt, fuerDokument, gruppieren, stand, eintraege: dokumentEintraege, lesen: leseDatencenter };
