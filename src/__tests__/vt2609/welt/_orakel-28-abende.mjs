// ============================================================
//  VT2609 · LES 28 SOIRS DE L'ORACLE — l'instrument de la mission de K3.
//
//  Le concept du LAUF 4 (§2) porte un rouge dont K3 est propriétaire :
//  « Oracle : 3 soirs fermés sur 28 », à mener à 28 sur 28. Ce fichier ne
//  raconte pas ce chiffre : il le MESURE, et il sort 1 tant qu'il n'est pas
//  28, pour qu'aucun soir ne puisse se dire fermé sans l'être.
//
//  CE QU'EST UN SOIR FERMÉ, et qui le décide : `bilan.mjs` (l'outil du
//  bilan quotidien) et lui seul. Sa fonction `orakelAusVergleich` juge, pour
//  un jour, les gestes qui CITENT l'oracle (`erwartet.werte[].orakel`) et
//  que le banc a pu jouer ; le soir est fermé si aucun n'est classé A, il
//  est ouvert si l'un l'est, et il n'est NI l'un NI l'autre si aucun geste
//  du jour ne cite l'oracle (`geschlossen: null`, « rien à juger »).
//  La règle est IMPORTÉE, jamais recopiée : si le bilan change d'avis sur
//  ce qu'est un soir fermé, cet instrument change avec lui.
//
//  LE TROISIÈME ÉTAT EST LE FOND DU ROUGE, et c'est ce que la mesure a
//  trouvé : les soirs qui manquent ne sont pas FAUX, ils sont MUETS. Un
//  oracle qu'aucun geste ne cite ne peut pas se fermer, même juste au
//  centime. L'instrument compte donc les trois états séparément et nomme
//  les jours muets, parce que « 3 sur 28 » et « 3 fermés, 4 ouverts, 21
//  muets » ne demandent pas le même travail.
//
//    node src/__tests__/vt2609/welt/_orakel-28-abende.mjs
//    node src/__tests__/vt2609/welt/_orakel-28-abende.mjs --json
//
//  Code de sortie : 0 si les 28 soirs sont fermés, 1 sinon.
// ============================================================
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { orakelAusVergleich } from "../../../../scripts/v10/lauf4/bilan.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..", "..", "..");
const LAUF4 = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
const DREHBUCH = join(LAUF4, "drehbuch");
const ORAKEL = join(ICI, "orakel.json");

/** Les jours du Drehbuch, lus au dossier : jamais une liste écrite en dur. */
export function tageLesen() {
  const jours = new Set();
  for (const f of readdirSync(DREHBUCH)) {
    const m = /^(\d{4}-\d{2}-\d{2})\./.exec(f);
    if (m) jours.add(m[1]);
  }
  return [...jours].sort();
}

/** Les citations d'oracle d'un jour, lues aux gestes du Drehbuch. */
export function zitateLesen(tag) {
  let gesten = 0, zitate = 0;
  const pfade = new Set();
  for (const f of readdirSync(DREHBUCH).filter((x) => x.startsWith(`${tag}.`) && x.endsWith(".json"))) {
    const d = JSON.parse(readFileSync(join(DREHBUCH, f), "utf8"));
    for (const g of (Array.isArray(d) ? d : d.gesten || [])) {
      gesten++;
      for (const w of (g.erwartet && g.erwartet.werte) || []) {
        if (!w || !w.orakel) continue;
        zitate++; pfade.add(String(w.orakel));
      }
    }
  }
  return { gesten, zitate, pfade: [...pfade].sort() };
}

/**
 * Les valeurs que l'oracle porte POUR CE SOIR : le jalon quotidien des 21
 * jours du lauf (`tagesJalon.tage`) et celui des jours d'hiver
 * (`winterJalon.tage`). C'est la matière d'un soir : elle existe pour les
 * 28 jours, et c'est pourquoi un soir muet est un défaut de citation, pas
 * un défaut d'oracle.
 */
export function jalonLesen(orakel, tag) {
  const t = (orakel.tagesJalon && orakel.tagesJalon.tage && orakel.tagesJalon.tage[tag]) || null;
  const w = (orakel.winterJalon && orakel.winterJalon.tage && orakel.winterJalon.tage[tag]) || null;
  const q = t ? "tagesJalon" : w ? "winterJalon" : null;
  const v = t || w;
  return { quelle: q, zaehler: v ? Object.keys(v).length : 0 };
}

/** Un soir : son état au sens du bilan, ses citations, son jalon. */
export function abendMessen(tag, orakel) {
  const datei = join(LAUF4, `VERGLEICH-${tag}.json`);
  const zit = zitateLesen(tag);
  const jalon = jalonLesen(orakel, tag);
  if (!existsSync(datei)) return { tag, stand: "SANS-VERGLEICH", ...zit, jalon, banc: null, a: [] };
  const v = JSON.parse(readFileSync(datei, "utf8"));
  const o = orakelAusVergleich(v.gesten);
  const banc = o && o.banc;
  const stand = !banc ? "SANS-FORME"
    : banc.geschlossen === true ? "FERME"
      : banc.geschlossen === false ? "OUVERT" : "MUET";
  // Les gestes qui tiennent un soir ouvert : ceux qui citent l'oracle et
  // que le comparateur classe A. On les NOMME, avec le chemin cité et le
  // motif du banc, parce qu'un soir ouvert se corrige à la cause.
  const a = (v.gesten || [])
    .filter((e) => e && e.klasse === "A" && e.orakel && Array.isArray(e.orakel.werte)
      && e.orakel.werte.some((w) => w && w.orakel))
    .map((e) => ({
      id: e.id,
      pfade: e.orakel.werte.filter((w) => w.orakel).map((w) => w.orakel),
      gefunden: e.orakel.werte.filter((w) => w.orakel).every((w) => w.orakelGefunden === true),
      verdict: e.banc && e.banc.verdict,
      motif: String(e.motif || "").slice(0, 200),
    }));
  return { tag, stand, ...zit, jalon, banc, a };
}

// ============================================================
//  R8 · NI UN VERT OPTIMISTE, NI UN SILENCE (décision de la coordination,
//  appliquée chez K9 le 14.10 et étendue ici le 15.10).
//
//  Un rouge d'oracle se ferme par une mesure que K3 peut faire, OU il NOMME
//  sa dépendance, avec sa date et son propriétaire. Un rouge qui ne fait ni
//  l'un ni l'autre est SILENCIEUX, et l'instrument sort 1 pour lui.
//
//  LA TABLE EST CONFRONTÉE À LA MESURE DANS LES DEUX SENS, parce qu'un
//  témoin qui s'assèche est un piège (leçon de la nuit du 14 au 15.10 : six
//  témoins se sont taris parce qu'un lot avait RÉUSSI). Un rouge sans
//  déclaration est SILENCIEUX ; une déclaration sans rouge est ORPHELINE, et
//  elle se retire au lieu de rougir. L'instrument dit lequel des deux.
// ============================================================
const R8_GESTES = [
  {
    gestes: [
      "2026-12-09|lohn|vorschuss-abziehen|M01#v3", "2026-12-09|lohn|vorschuss-abziehen|M04#v3",
      "2026-12-09|lohn|vorschuss-abziehen|M07#v3", "2026-12-09|lohn|vorschuss-abziehen|M12#v3",
      "2026-12-09|lohn|vorschuss-abziehen|M14#v3",
    ],
    cause: "la porte cherche l'Antrag par son `id` ; l'entrée du Drehbuch le décrit par ses attributs",
    mesureFaite: "l'acte en double est retiré du calendrier (décision de Wilfrid, 14.10.2026) et l'identifiant SE CALCULE : `vt2609-vorschuss-<maId>-<monat>`",
    dependance: "l'appelant du banc doit poser cet identifiant (adaptateur, comme pour `checkinBuchen`)",
    proprietaire: "K2", date: "2026-10-14",
  },
  {
    gestes: ["2026-12-03|lohn|lohnabzug-bestaetigen|M02#v3"],
    cause: "même cause : `lohnabzugBestaetigen({ id, … })` contre une entrée `{ maId, betrag, monat }`",
    mesureFaite: "l'acte en double est retiré du calendrier (décision du 14.10) ; l'identifiant est TIRÉ, donc il se résout dans `state:fuelreq.lohnabzuege` sur `maId`, `betrag`, `monat` et `status: \"vorgeschlagen\"`",
    dependance: "l'appelant du banc doit résoudre l'objet par ses attributs",
    proprietaire: "K2", date: "2026-10-14",
  },
  {
    gestes: ["2026-12-08|verwaltung|psa-liefern-erneut|bestellung#v3"],
    cause: "`psaBestellungLiefern(id)` prend un identifiant NU, connu seulement à l'exécution",
    mesureFaite: "mesuré que le monde ne pose AUCUNE `psaBestellung` : l'objet naît du Drehbuch, qui porte six gestes `psaBestellungSpeichern`. Rien à mettre dans le monde.",
    dependance: "l'appelant doit retenir l'identifiant rendu par le geste qui crée la commande et le passer à celui qui la livre",
    proprietaire: "K2", date: "2026-10-14",
  },
  {
    gestes: ["2026-12-03|lohn|nachweise-erzeugen|2026-11#v3"],
    cause: "une CARDINALITÉ, pas un objet manquant : le geste entre `{ monat, maenner: 15 }` dans `nachweisErzeugt({ monat, mitarbeiterId, … })`, une porte qui travaille par homme et exige `mitarbeiterId`",
    mesureFaite: "TRANCHÉ ET PROUVÉ le 15.10 : l'`erwartet` du geste nomme UN `ergebnis` et DEUX AGRÉGATS (« 30 » documents = 15 hommes × 2 mois, delta « 0,00 € »), jamais quinze résultats — et un total ne se vérifie qu'APRÈS les quinze écritures, donc l'appelant déplie. Prouvé sur la vraie porte (`_orakel-adaptateur.test.js`, 4e cas, `ORAKEL_ADAPTER=1`) : l'entrée du geste telle quelle est refusée avec le motif `Mitarbeiter`, les quinze appels dépliés passent, et les quinze `schluessel` sont DISTINCTS — sans quoi le compte de 30 serait faux en silence.",
    dependance: "l'appelant déplie en quinze appels : boucler sur les quinze hommes du sol et appeler `nachweisErzeugt({ monat, mitarbeiterId: m.id, name: m.name, bereich })` une fois par homme ; le `maenner: 15` du geste est le COMPTE ATTENDU de la boucle, pas un champ d'entrée. Il reste à l'écrire dans `aufrufer.mjs`, qui n'est pas mon lot.",
    proprietaire: "K2", date: "2026-10-15",
  },
  {
    gestes: ["2026-12-03|lohn|lohn-freigeben|M01#v3", "2026-12-06|lohn|t8-8-freigeben|M01#v3"],
    cause: "la paie attend des dossiers de clarification que DIX-NEUF gestes `lohnKlaerungRepository.anlegen` du lot `kontrolle` ouvrent (K-2026-11-001 et suivants, numérotés par `lohn/klaerung.js:122`) ; la garde est VOULUE",
    mesureFaite: "mesuré sur le soir du 09.12 : `lohnKlaerung.faelle` et `.offen` valent 0 à l'oracle contre 5 au monde JOUÉ. Ce n'est donc pas un zéro muet mais une contradiction avec la décision de coordination du 13.10, qui dit que le monde du rejeu n'ouvre aucun dossier dans la fenêtre.",
    dependance: "une décision : soit le sol prévoit ces dossiers et `lohnKlaerung` cesse d'être nul, soit le lot `kontrolle` ne les ouvre pas. Ni le sol seul ni l'oracle seul.",
    proprietaire: "COORD avec le lot kontrolle", date: "2026-10-15",
  },
  {
    gestes: ["2026-12-03|lohn|t8-4-bueromonat-schliessen|2026-11#v3"],
    cause: "LE DREHBUCH CONTRE LUI-MÊME, et non le monde : il ferme le Büro-Monat de novembre le 26.11 à 13:06 (`2026-11-26|lohn|funktion|lohn-buero-abschluss#v3`, geste qui PASSE), rien ne le rouvre jusqu'au 03.12, donc ce geste-ci, qui attend « ok » à 14:10, est irréalisable par construction et refuse « bereits geschlossen »",
    mesureFaite: "MA PREMIÈRE CAUSE ÉTAIT FAUSSE ET JE L'AI RETIRÉE LE 15.10 en chiffrant le prix de son retrait, comme la coordination l'avait ordonné. J'accusais `kalender.js:489-494`. Or dans la chaîne du banc ce bloc NE JOUE JAMAIS : `tagSpielen` (`spieler.mjs:374`) ne rejoue pas le calendrier par jour, il ne tourne qu'au J0 — `kalenderSpielen(\"2026-11-25\")` (`d0.mjs:53`) — et `bis = (iso) => iso <= bisDatum` (`kalender.js:134`) y rend faux pour le 03.12. MESURÉ : `state:monatsabschluss` et `state:bueroabschluss` valent NULL après `kalenderSpielen(\"2026-11-25\")` comme après `(\"2026-12-02\")`, et novembre n'est `geschlossen` qu'à partir de `(\"2026-12-03\")`. La chronologie du verrou et les verdicts du banc sont au rapport §17.3.",
    dependance: "une ligne du Drehbuch, qui n'est pas mon lot : soit une réouverture du Büro-Monat entre le 26.11 et le 03.12, soit un `erwartet: \"refus\"` qui dise la vérité du monde. Le même défaut tient deux autres rouges : le `bueromonat-oeffnen` du 06.12 à 09:05 échoue parce que SON ENTRÉE NE NOMME PAS DE RÔLE (« Rolle fehlt »), ce qui fait échouer la fermeture de 11:05 ; et le 18:00 du 03.12 attend « ok » après que son propre 14:00 a déjà fermé novembre.",
    proprietaire: "le lot qui tient le Drehbuch, via COORD", date: "2026-10-15",
  },
];

/** Les soirs MUETS : une seule dépendance, la même pour les vingt et un. */
const R8_MUETS = {
  cause: "aucun geste du jour ne cite l'oracle, donc `bilan.mjs` ne rend ni fermé ni ouvert",
  mesureFaite: "l'oracle porte les 28 soirs et les FERME tous les 28 sur le monde du sol (`ORAKEL_SOIR=28`, EXIT=0) ; et la route des citations dans le Drehbuch est mesurée IMPOSSIBLE (`orakel-chemins.mjs` : le Drehbuch lit des objets, un compteur est une somme, et `orakelAusVergleich` compte les gestes qui citent, pas les valeurs)",
  dependance: "le joueur du banc écrit une ligne `art: \"orakel\"` par soir, en appelant `messung.js#abendUrteilMessen` avec le monde du soir ; `scripts/v10/lauf4/orakel-soir.mjs` le fait déjà hors banc",
  proprietaire: "K2", date: "2026-10-14",
};

/**
 * La confrontation R8, dans les deux sens. Rend { couverts, silencieux,
 * orphelines } : un rouge sans déclaration est silencieux, une déclaration
 * sans rouge est orpheline.
 */
export function r8Confronter(mesure) {
  const rougesGestes = new Set(mesure.abende.flatMap((a) => a.a.map((g) => g.id)));
  const declares = new Set(R8_GESTES.flatMap((d) => d.gestes));
  const silencieux = [...rougesGestes].filter((id) => !declares.has(id)).sort();
  const orphelines = [...declares].filter((id) => !rougesGestes.has(id)).sort();
  const muets = mesure.abende.filter((a) => a.stand === "MUET").map((a) => a.tag);
  return { rougesGestes: rougesGestes.size, declares: declares.size, silencieux, orphelines, muets };
}

export function messen() {
  const orakel = JSON.parse(readFileSync(ORAKEL, "utf8"));
  const abende = tageLesen().map((t) => abendMessen(t, orakel));
  const zaehle = (s) => abende.filter((a) => a.stand === s).length;
  return {
    tage: abende.length,
    ferme: zaehle("FERME"),
    ouvert: zaehle("OUVERT"),
    muet: zaehle("MUET"),
    ohneForm: zaehle("SANS-FORME") + zaehle("SANS-VERGLEICH"),
    gestenA: abende.reduce((n, a) => n + a.a.length, 0),
    jalonFehlt: abende.filter((a) => !a.jalon.quelle).map((a) => a.tag),
    abende,
  };
}

function main() {
  const m = messen();
  if (process.argv.includes("--json")) {
    process.stdout.write(`${JSON.stringify(m, null, 1)}\n`);
  } else {
    for (const a of m.abende) {
      const q = `${a.jalon.quelle || "SANS-JALON"}/${a.jalon.zaehler}`;
      console.log(`${a.tag} ${a.stand.padEnd(8)} gestes=${String(a.gesten).padStart(4)} citations=${String(a.zitate).padStart(2)} jalon=${q.padEnd(16)} A=${a.a.length}`);
    }
    for (const a of m.abende.filter((x) => x.a.length)) {
      console.log(`--- ${a.tag} : les gestes qui tiennent ce soir ouvert`);
      for (const g of a.a) console.log(`  ${g.id}\n    cite ${g.pfade.join(", ")} (trouvé: ${g.gefunden})\n    ${g.verdict} · ${g.motif}`);
    }
    console.log(`ORACLE: fermé ${m.ferme} sur ${m.tage} ; ouvert ${m.ouvert} ; muet ${m.muet} ; sans forme ${m.ohneForm} ; gestes A ${m.gestenA}`);
    if (m.jalonFehlt.length) console.log(`JALON ABSENT: ${m.jalonFehlt.join(" ")}`);
    // R8 : chaque rouge se ferme par une mesure ou NOMME sa dépendance.
    const r8 = r8Confronter(m);
    console.log(`R8: ${r8.rougesGestes} gestes rouges, ${r8.declares} déclarés ; ${r8.muets.length} soirs muets sous une dépendance nommée`);
    for (const d of R8_GESTES)
      console.log(`  ${d.gestes.length} geste(s) · dépend de : ${d.dependance} · ${d.proprietaire} · ${d.date}`);
    console.log(`  ${r8.muets.length} soir(s) muet(s) · dépend de : ${R8_MUETS.dependance} · ${R8_MUETS.proprietaire} · ${R8_MUETS.date}`);
    if (r8.silencieux.length) console.log(`R8 SILENCIEUX (ni fermé ni nommé): ${r8.silencieux.join(" ")}`);
    if (r8.orphelines.length) console.log(`R8 ORPHELINES (le rouge a disparu, la déclaration se retire): ${r8.orphelines.join(" ")}`);
  }
  // Le verdict est le code de sortie, et il ne se lit pas au texte : tant
  // qu'un seul soir n'est pas fermé, cet instrument est ROUGE.
  return m.ferme === m.tage && m.tage > 0 ? 0 : 1;
}

if (process.argv[1] && process.argv[1].endsWith("_orakel-28-abende.mjs")) process.exit(main());
