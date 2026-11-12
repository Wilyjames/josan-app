// ============================================================
//  V10 · BALAYAGE — L'AVANCE RECOUVREE QUE LA PAIE N'A JAMAIS COUPEE.
//  Lecture seule. Aucun reseau. Aucune ecriture. Aucun mois retouche.
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q5) : ON NE RETOUCHE AUCUN MOIS CLOS
//  AUTOMATIQUEMENT. Un mois ferme est une parole donnee au Steuerberater ;
//  une machine n'a pas le droit de la reprendre dans le dos de personne.
//  Ce fichier est donc un INSTRUMENT DE LECTURE : il DIT ou l'argent a pu
//  partir deux fois, il ne repare rien, il ne rouvre rien, il n'ecrit rien.
//  le propriétaire decide ensuite, cas par cas — voir
//  docs/AUTOPILOT/V10/Q5-AVANCES-2026-09-03.md.
//
//  LE DEFAUT QUE CET INSTRUMENT CHERCHE (mesure, et deja ferme en amont).
//  La porte qui retire l'argent — `mitAbzuegen` (src/modules/lohn/logic.js)
//  — demandait la retenue par une EGALITE DE CHAINE NUE (`map.get(A.name)`)
//  alors que la maison a UNE autorite pour indexer un nom depuis le n°321
//  (`namensSchluessel`). Mesure : un Vorschuss de 150,00 EUR saisi
//  « MAX MUSTERMANN », statut `abgezogen` sur 2026-08, ne touchait pas la
//  ligne « Max Mustermann » — `Abzuege` 0,00 EUR, `Auszahlung` 1000,00 EUR
//  au lieu de 850,00 EUR, l'avance restant marquee RECOUVREE cote demande :
//  l'argent est sorti DEUX fois. Le code est repare (03.09.2026), mais un
//  mois DEJA CLOS garde la photo d'avant : c'est ce passe-la qu'on balaie.
//
//  CE QU'IL LIT, ET RIEN D'AUTRE. Un fichier JSON passe en argument — la
//  sauvegarde complete du KV que produit l'ecran Diagnose (`sammleBackup`,
//  src/lib/backup.js). Jamais le reseau, jamais Supabase, jamais le
//  navigateur de quelqu'un. Les quatre clefs qu'il consulte :
//    · state:sonstige_antraege .antraege  — les Vorschuesse (typ vorschuss) ;
//    · state:fuelreq           .lohnabzuege — les coupes carburant ;
//    · state:monatsabschluss              — quels mois sont CLOS, et leur photo ;
//    · app:stammdaten          .mitarbeiter — les noms qui portent une paie.
//  (`state:antraege` — Urlaub/Krank du legacy — est lu AUSSI, au cas ou un
//  Vorschuss y aurait ete depose par une porte ancienne : un typ
//  « vorschuss » qui y dort compte comme les autres, il n'est pas ignore
//  en silence.)
//
//  UNE SEULE AUTORITE PAR CENTIME ET PAR NOM. On ne recopie ni la regle de
//  la retenue ni celle du nom : `abzuegeJeMitarbeiter` (l'onglet Abzuege
//  lui-meme) et `namensSchluessel` / `gleicherName` / `clean` (n°321, n°345)
//  sont IMPORTES. Un instrument qui recopie une regle est un instrument qui
//  divergera, et un balayage qui diverge de la paie ment sur la paie.
//
//  CHOIX SECONDAIRE, PRIS AU PLUS PRUDENT (non tranche, ecrit ici).
//  La photo d'un mois clos (`schnappschuss.lohn.abzuege`, abschluss/logic.js
//  l.207 — c'etait l.188 avant les regles posees le 03.09 au matin ; une
//  reference de ligne se recale, elle ne se laisse pas pourrir) ne garde
//  QU'UN TOTAL — elle n'a jamais porte la ligne par homme.
//  On ne reconstruit donc PAS une paie par personne a partir du plan : ce
//  serait un SECOND calcul, et un second calcul invente des euros. La
//  colonne « retenue trouvee » dit ce que la photo prouve — le total du
//  mois — et le verdict ne s'appuie que sur ce que ce total suffit a
//  prouver. Quand la photo ne dit rien (`abzuege: null`, cas « on n'a pas
//  regarde » du n°240), le verdict est UNBEKANNT : on ne devine pas.
//
//  DEUX REGLES POSEES LE MEME MATIN QUI CHANGENT CE QUE CET INSTRUMENT
//  MESURE — et qu'il faut lire AVANT de juger une ligne.
//   · Q11 (lohn/logic.js l.631) : « le mois sans heures mais avec une coupe
//     OUVRE sa ligne — Brutto 0,00 EUR et Auszahlung negative ». Avant cette
//     regle, un homme sans heures dont l'avance etait marquee recouvree
//     n'avait AUCUNE ligne de paie : sa retenue n'entrait dans aucun total,
//     et la photo du mois clos sortait a 0,00 EUR — c'est-a-dire un FEHLT.
//     Une partie des FEHLT lus sur des mois FERMES AVANT le 03.09 vient donc
//     de la, et non d'une egalite de chaine. Depuis, ce cas-la ne peut plus
//     naitre ; ce qui reste au passe ne se repare pas pour autant tout seul.
//   · Q49 (abschluss/logic.js l.202) : la photo prend desormais le brut
//     EXACT (`summe.brutto`) et non `summe.bruttoGerundet`. La ligne que CET
//     instrument lit — `schnappschuss.lohn.abzuege` — n'est PAS touchee : la
//     retenue n'a jamais ete arrondie. On le note pour qu'aucune main ne
//     croie devoir corriger un centime ici a cause de Q49.
//
//  Usage :
//    node scripts/v10/balayage/avances-doppelt.mjs <sauvegarde.json>
//    node scripts/v10/balayage/avances-doppelt.mjs <sauvegarde.json> --alle
//    node scripts/v10/balayage/avances-doppelt.mjs <sauvegarde.json> --json
//  Sortie 0 en toute lecture reussie — un balayage vide et un balayage
//  plein se distinguent par ce qu'ils DISENT, jamais par un code de sortie
//  qu'un pipeline avalerait. Sortie 2 : le fichier ne se lit pas.
// ============================================================
import { readFileSync } from "node:fs";
import { clean, euro, gleicherName, namensSchluessel } from "../../../src/lib/format.js";
import { abzuegeJeMitarbeiter } from "../../../src/modules/lohn/logic.js";
import { istEinstieg } from "../moteur/einstieg.mjs";

const r2 = (x) => Math.round((+x || 0) * 100) / 100;
const mois = (x) => String(x || "").slice(0, 7);

/** Les verdicts, du plus grave au plus calme. L'ordre EST la gravite : il
 *  sert au tri du tableau, et il se lit. */
export const BEFUNDE = [
  "FEHLT",              // le mois est clos, la photo dit 0,00 EUR de retenue
  "TEILWEISE",          // le mois est clos, la photo retient MOINS que du
  "OHNE STAMMDATEN",    // le nom de l'avance ne designe aucun Mitarbeiter
  "NAMENSABWEICHUNG",   // le total tient, mais le nom diverge : a verifier
  "UNBEKANNT",          // mois clos SANS photo des Abzuege : on ne devine pas
  "OFFEN",              // mois pas clos — rien a reparer, tout est vivant
  "OK",                 // le mois clos porte au moins ce qui etait du
];
/** Ce que le tableau montre par defaut : tout ce qui n'est pas tranquille.
 *  `OFFEN` et `OK` ne se cachent pas, ils s'appellent (`--alle`). */
const ZU_ZEIGEN = new Set(["FEHLT", "TEILWEISE", "OHNE STAMMDATEN",
  "NAMENSABWEICHUNG", "UNBEKANNT"]);

/** Le sac de clefs d'un export, quelle que soit sa forme.
 *  Deux formes acceptees, parce que les deux existent chez le propriétaire :
 *   · la sauvegarde Diagnose entiere — `{ app, typ:"backup", keys:{…} }` ;
 *   · une carte de clefs nue — `{ "state:sonstige_antraege": {…}, … }`.
 *  Rien d'autre : un objet qu'on ne reconnait pas rend un sac VIDE plutot
 *  qu'une lecture inventee. */
export function schluesselAus(obj) {
  if (!obj || typeof obj !== "object") return {};
  if (obj.keys && typeof obj.keys === "object") return obj.keys;
  const aSonstige = Object.keys(obj).some((k) => k.startsWith("state:") || k.startsWith("app:"));
  return aSonstige ? obj : {};
}

/** Les Vorschuesse de l'export. `state:sonstige_antraege.antraege` est leur
 *  maison ; `state:antraege` est visite au cas ou une porte ancienne y en
 *  aurait depose un — un doublon d'`id` ne se compte qu'une fois. */
export function vorschuesseAus(keys) {
  const vu = new Set();
  const out = [];
  const nimm = (liste) => {
    for (const a of Array.isArray(liste) ? liste : []) {
      if (!a || a.typ !== "vorschuss") continue;
      const id = a.id || null;
      if (id && vu.has(id)) continue;
      if (id) vu.add(id);
      out.push(a);
    }
  };
  const S = keys["state:sonstige_antraege"];
  nimm(S && Array.isArray(S.antraege) ? S.antraege : (Array.isArray(S) ? S : []));
  nimm(keys["state:antraege"]);
  return out;
}

/** Les coupes carburant proposees/confirmees (`state:fuelreq.lohnabzuege`).
 *  Le tri « confirme ou non » n'est pas fait ici : `abzuegeJeMitarbeiter`
 *  le fait, et c'est LUI l'autorite. */
export function kraftstoffAus(keys) {
  const F = keys["state:fuelreq"];
  return F && Array.isArray(F.lohnabzuege) ? F.lohnabzuege : [];
}

/** Les mois CLOS et leur photo. `state:monatsabschluss` uniquement :
 *  `state:abschluss` porte des SEMAINES (`abschluss[week.tag].abgerechnet`,
 *  legacy/App.jsx l.2000) — les confondre ferait declarer clos un mois qui
 *  ne l'est pas, et l'instrument accuserait a tort. */
export function abschluesseAus(keys) {
  const A = keys["state:monatsabschluss"];
  return A && typeof A === "object" && !Array.isArray(A) ? A : {};
}

/** Les noms qui portent une paie. Ce sont eux que la ligne du mois porte —
 *  la porte d'AVANT demandait la retenue par egalite de chaine nue avec ce
 *  nom-la. */
export function stammdatenNamenAus(keys) {
  const sd = keys["app:stammdaten"];
  const liste = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [];
  return liste.map((m) => clean(m && m.name)).filter(Boolean);
}

/** Les coupes d'UN Vorschuss telles que la paie les lit — meme lecture
 *  retrocompatible que `abzuegeJeMitarbeiter` (un statut `abgezogen` sans
 *  liste vaut une coupe unique). On ne s'en ecarte pas d'un centime. */
function abzuegeVon(a) {
  if (a && Array.isArray(a.abzuege) && a.abzuege.length) return a.abzuege;
  if (!a || a.status !== "abgezogen") return [];
  return [{ monat: a.abzugMonat || "", betrag: a.abzugBetrag != null ? a.abzugBetrag : a.betrag }];
}

/** LE BALAYAGE. Rend ce qu'il a lu et ce qu'il en conclut — jamais un ordre.
 *  @param {object} exportObj  la sauvegarde Diagnose, deja parsee.
 *  @returns {{monate:object[], zeilen:object[], gefunden:number, quelle:object}}
 */
export function avancenDoppelt(exportObj) {
  const keys = schluesselAus(exportObj);
  const vorschuesse = vorschuesseAus(keys);
  const kraftstoff = kraftstoffAus(keys);
  const abschluesse = abschluesseAus(keys);
  const sdNamen = stammdatenNamenAus(keys);
  const sdSchluessel = new Map();
  for (const n of sdNamen) if (!sdSchluessel.has(namensSchluessel(n))) sdSchluessel.set(namensSchluessel(n), n);

  // (1) Les mois touches par une coupe — ceux-la seuls sont a examiner.
  const monate = new Set();
  for (const a of vorschuesse) for (const z of abzuegeVon(a)) { const m = mois(z && z.monat); if (m) monate.add(m); }
  for (const l of kraftstoff) { const m = mois(l && l.monat); if (m) monate.add(m); }

  // (2) Ce que la paie de chaque mois DEVAIT retenir — demande a l'onglet
  //     Abzuege lui-meme, replie sous la clef du n°321 comme le fait
  //     `mitAbzuegen` (deux ecritures du meme homme s'ADDITIONNENT).
  const erwartetJeMonat = new Map();   // "YYYY-MM" -> Map(clef nom -> EUR)
  for (const m of monate) {
    const brut = abzuegeJeMitarbeiter({ antraege: vorschuesse, kraftstoff, monat: m });
    const je = new Map();
    for (const [n, b] of brut) {
      const k = namensSchluessel(n);
      je.set(k, r2((je.get(k) || 0) + (+b || 0)));
    }
    erwartetJeMonat.set(m, je);
  }

  // (3) Ce que la PHOTO du mois clos prouve. Elle ne garde qu'un total : on
  //     ne lui fait pas dire la ligne d'un homme, on lui fait dire le mois.
  const monatsBefund = new Map();
  const monateOut = [];
  for (const m of [...monate].sort()) {
    const ab = abschluesse[m] || null;
    const geschlossen = !!(ab && ab.status === "geschlossen");
    const foto = ab && ab.schnappschuss && ab.schnappschuss.lohn
      && ab.schnappschuss.lohn.abzuege != null ? r2(ab.schnappschuss.lohn.abzuege) : null;
    const erwartet = r2([...(erwartetJeMonat.get(m) || new Map()).values()].reduce((s, x) => s + x, 0));
    const eintrag = {
      monat: m, geschlossen, status: ab ? (ab.status || "offen") : "unbekannt",
      geschlossenAm: (ab && ab.geschlossenAm) || null,
      geschlossenVon: (ab && ab.geschlossenVon) || null,
      erwartet, fotoAbzuege: foto,
      // La difference n'est calculee QUE quand la photo parle.
      fehlbetrag: foto == null ? null : r2(Math.max(0, erwartet - foto)),
    };
    monatsBefund.set(m, eintrag);
    monateOut.push(eintrag);
  }

  // (4) Une ligne par coupe annoncee cote demande.
  const zeilen = [];
  const eintragen = (name, m, betrag, statusAntrag, herkunft, ref) => {
    const M = monatsBefund.get(m) || null;
    const k = namensSchluessel(name);
    const sdName = sdSchluessel.get(k) || null;
    // La porte d'AVANT : une egalite de chaine NUE avec le nom de la ligne
    // de paie. `abzuegeJeMitarbeiter` pose sa clef en `String(name).trim()`,
    // c'est donc a cela que la comparaison stricte se fait.
    const strengGleich = sdNamen.some((n) => n === String(name || "").trim());
    let befund;
    if (!M || !M.geschlossen) befund = "OFFEN";
    else if (M.fotoAbzuege == null) befund = "UNBEKANNT";
    else if (M.fotoAbzuege === 0 && M.erwartet > 0) befund = "FEHLT";
    else if (M.fotoAbzuege + 0.005 < M.erwartet) befund = "TEILWEISE";
    else if (!sdName) befund = "OHNE STAMMDATEN";
    else if (!strengGleich) befund = "NAMENSABWEICHUNG";
    else befund = "OK";
    zeilen.push({
      mitarbeiter: clean(name) || "(ohne Namen)",
      stammdatenName: sdName,
      // `gleicherName` est l'autorite du n°321/n°345 : elle DIT si c'est le
      // meme homme. On la nomme ici pour que la table le prouve.
      selberMensch: sdName ? gleicherName(name, sdName) : false,
      strengGleich,
      monat: m,
      betrag: r2(betrag),
      statusAntrag,
      herkunft,
      ref,
      monatStatus: M ? M.status : "unbekannt",
      abzugGefunden: M ? M.fotoAbzuege : null,   // TOTAL du mois (la photo)
      erwartetImMonat: M ? M.erwartet : null,
      befund,
    });
  };

  for (const a of vorschuesse) {
    for (const z of abzuegeVon(a)) {
      const m = mois(z && z.monat);
      if (!m) continue;
      eintragen(a.name, m, z && z.betrag != null ? z.betrag : a.betrag,
        a.status || "(ohne Status)", "vorschuss", a.id || null);
    }
  }
  for (const l of kraftstoff) {
    const m = mois(l && l.monat);
    if (!m || l.status !== "bestaetigt") continue;
    eintragen(l.maName, m, l.betrag, l.status, "kraftstoff", l.id || null);
  }

  const rang = (b) => BEFUNDE.indexOf(b);
  zeilen.sort((x, y) => rang(x.befund) - rang(y.befund)
    || String(x.monat).localeCompare(String(y.monat))
    || String(x.mitarbeiter).localeCompare(String(y.mitarbeiter)));

  return {
    monate: monateOut,
    zeilen,
    gefunden: zeilen.filter((z) => ZU_ZEIGEN.has(z.befund)).length,
    quelle: {
      welt: (exportObj && exportObj.welt) || null,
      erstelltAm: (exportObj && exportObj.erstelltAm) || null,
      vorschuesse: vorschuesse.length,
      kraftstoffAbzuege: kraftstoff.length,
      geschlosseneMonate: Object.values(abschluesse).filter((a) => a && a.status === "geschlossen").length,
      mitarbeiter: sdNamen.length,
    },
  };
}

// ------------------------------------------------------------
//  Le tableau. Cinq colonnes demandees — mitarbeiter, mois, montant,
//  statut de la demande, retenue trouvee — plus le VERDICT, sans lequel la
//  liste ne se travaille pas, et la legende qui dit ce que la retenue
//  trouvee prouve exactement (le TOTAL du mois, pas la ligne d'un homme).
// ------------------------------------------------------------
function tabelle(bericht, alle) {
  const zeilen = alle ? bericht.zeilen : bericht.zeilen.filter((z) => ZU_ZEIGEN.has(z.befund));
  const kopf = ["Mitarbeiter", "Monat", "Betrag", "Status (Antrag)", "Abzug im Monat (Foto)", "Befund"];
  // Le nom porte TOUJOURS ce que la comparaison a trouve — meme quand le
  // verdict parle d'autre chose. Un « ⟶ (kein Mitarbeiter) » cache derriere
  // un UNBEKANNT serait une information perdue.
  const nom = (z) => (z.stammdatenName == null ? `${z.mitarbeiter}  ⟶ (kein Mitarbeiter)`
    : (z.stammdatenName !== z.mitarbeiter ? `${z.mitarbeiter}  ⟶ « ${z.stammdatenName} »` : z.mitarbeiter));
  const daten = zeilen.map((z) => [
    nom(z),
    z.monat,
    euro(z.betrag),
    z.statusAntrag,
    z.abzugGefunden == null ? "— (keine Photo)" : euro(z.abzugGefunden),
    z.befund,
  ]);
  const breite = kopf.map((k, i) => Math.max(k.length, ...daten.map((d) => String(d[i]).length), 0));
  const ligne = (d) => d.map((c, i) => String(c).padEnd(breite[i])).join("  ");
  const out = [ligne(kopf), breite.map((b) => "-".repeat(b)).join("  ")];
  for (const d of daten) out.push(ligne(d));
  if (!daten.length) out.push("(keine Zeile)");
  return out.join("\n");
}

// 03.09.2026 (Supervision, K-1799) : point d'entree par chemin resolu,
// jamais par suffixe de nom (une sonde nommee *avances-doppelt.mjs
// declenchait ce runner au lieu de jouer sa mesure).
if (istEinstieg(import.meta.url, process.argv[1])) {
  const args = process.argv.slice(2);
  const datei = args.find((a) => !a.startsWith("--"));
  if (!datei) {
    console.error("Usage : node scripts/v10/balayage/avances-doppelt.mjs <sauvegarde.json> [--alle] [--json]");
    console.error("La sauvegarde s'obtient dans l'app, en Administrator : Diagnose ▸"
      + " « DATENSICHERUNG & WIEDERHERSTELLUNG » ▸ ⬇ Backup herunterladen.");
    process.exit(2);
  }
  let roh;
  try { roh = JSON.parse(readFileSync(datei, "utf8")); }
  catch (e) { console.error(`Fichier illisible (${datei}) : ${e.message}`); process.exit(2); }
  const bericht = avancenDoppelt(roh);
  if (args.includes("--json")) {
    console.log(JSON.stringify(bericht, null, 1));
  } else {
    const q = bericht.quelle;
    console.log(`Sauvegarde : monde=${q.welt || "?"} du ${q.erstelltAm || "?"} — `
      + `${q.vorschuesse} Vorschuss, ${q.kraftstoffAbzuege} Kraftstoff-Abzug, `
      + `${q.geschlosseneMonate} mois clos, ${q.mitarbeiter} Mitarbeiter.\n`);
    console.log(tabelle(bericht, args.includes("--alle")));
    console.log("\nMois touches :");
    for (const m of bericht.monate) {
      console.log(`  ${m.monat}  ${String(m.status).padEnd(12)} `
        + `du: ${euro(m.erwartet).padStart(12)}   photo: `
        + `${m.fotoAbzuege == null ? "— (keine Photo)" : euro(m.fotoAbzuege).padStart(12)}`
        + `${m.fehlbetrag ? `   MANQUE ${euro(m.fehlbetrag)}` : ""}`);
    }
    console.log(`\n${bericht.gefunden} ligne(s) a regarder sur ${bericht.zeilen.length}.`);
    console.log([
      "",
      "Legende — ce que chaque mot PROUVE, et ce qu'il ne prouve pas :",
      "  « Abzug im Monat (Foto) » est le TOTAL retenu par le mois, tel que la",
      "  photo de cloture l'a fige (abschluss/logic.js). La photo n'a jamais",
      "  garde la ligne d'un homme : cet instrument ne la reconstruit pas —",
      "  reconstruire serait un second calcul, et un second calcul invente.",
      "  FEHLT            le mois est CLOS et sa photo retient 0,00 EUR alors",
      "                   qu'une avance y etait marquee recouvree : l'argent a",
      "                   pu sortir deux fois. C'est le cas mesure.",
      "  TEILWEISE        le mois clos retient MOINS que ce qui etait du.",
      "  OHNE STAMMDATEN  le nom de l'avance ne designe aucun Mitarbeiter.",
      "  NAMENSABWEICHUNG le total du mois tient, mais le nom de l'avance ne",
      "                   s'ecrit pas comme celui de la fiche : a verifier a la",
      "                   main, le total pouvait tenir pour une autre raison.",
      "  UNBEKANNT        mois clos SANS photo des Abzuege : on ne devine pas.",
      "  OFFEN / OK       rien a reprendre (montres avec --alle).",
      "",
      "Cet instrument NE REPARE RIEN et NE ROUVRE AUCUN MOIS (Q5, 03.09.2026).",
      "La suite, cas par cas : docs/AUTOPILOT/V10/Q5-AVANCES-2026-09-03.md",
    ].join("\n"));
  }
}
