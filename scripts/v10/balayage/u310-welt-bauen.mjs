// ============================================================
//  V10 · U310 — LE MONDE QUE LES RECETTES D'ÉCRAN RÉCLAMENT.
//  (Wortlaut 310, 326 et 331, 01.10.2026.)
//
//  POURQUOI. Sur les 130 recettes des écrans nés après l'Abbildung, 81
//  sortaient « BLOCKED » le 01.10 : presque toutes faute d'un objet à lire
//  (un client avec sa fiche, un second jour contrôlable, une Schicht passée
//  sans constat, un titre qui expire). Ce fichier FABRIQUE ces objets, par le
//  même empaquetage que l'app (`packWeek`), et les écrit dans
//  docs/AUTOPILOT/SEITENABDECKUNG-310/U310-WELT.json.
//
//  LA RÈGLE DU NOM. Tout ce qui est semé porte « U310 » dans son nom ou
//  « u310- » dans son identifiant. On efface ce qui est NOMMÉ, jamais ce
//  qu'on croit avoir créé : `semis-staging.mjs --welt … --purge` retire
//  exactement ces objets-là, et rien d'autre.
//
//  IDEMPOTENT. Aucun identifiant n'est tiré au hasard : deux constructions
//  rendent le même fichier, et la fusion ne pose pas deux fois le même objet.
//
//  CE QUE CE MONDE NE PORTE PAS, et il faut le lire avant de s'y fier : aucun
//  document signé (une signature ne se fabrique jamais), aucun scan de LN,
//  aucun compte. Les recettes qui en dépendent restent à semer par l'écran.
//
//  Usage :
//    node scripts/v10/balayage/u310-welt-bauen.mjs
//    node scripts/v10/balayage/semis-staging.mjs --welt docs/AUTOPILOT/SEITENABDECKUNG-310/U310-WELT.json
//    node scripts/v10/balayage/semis-staging.mjs --welt docs/AUTOPILOT/SEITENABDECKUNG-310/U310-WELT.json --anwenden
//    node scripts/v10/balayage/semis-staging.mjs --welt docs/AUTOPILOT/SEITENABDECKUNG-310/U310-WELT.json --purge [--anwenden]
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { packWeek } from "../../../src/lib/woche.js";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const ZIEL = join(repo, "docs", "AUTOPILOT", "SEITENABDECKUNG-310", "U310-WELT.json");

const leer7 = () => Array.from({ length: 7 }, () => ({}));

/** Un Kasten U310 : un titre, un client, une A-Nummer, des jours et leurs personnes. */
function kasten(kuerzel, titel, kunde, anr, tage) {
  const titles = Array(7).fill("");
  const days = leer7();
  const zeilen = [];
  for (const [d, { uhrzeit, pers }] of Object.entries(tage)) {
    titles[d] = titel;
    days[d] = { uhrzeit, kunde, anr, ln: "", status: "", ap: "", sid: `u310-${kuerzel}-${d}` };
    pers.forEach(([name, funktion, maId], i) => {
      if (!zeilen[i]) zeilen[i] = { perDay: leer7() };
      zeilen[i].perDay[d] = { gemeldet: name, funktion, abgerechnet: "", maId };
    });
  }
  return { addr: `${titel}, 76870 Musterstadt`, rechnr: "", titles, days, pers: zeilen };
}

const A = ["U310 Person A", "100 SI", "u310-a"];
const B = ["U310 Person B", "150 SA", "u310-b"];
const KUNDE = "U310 Musterkunde FWD";

// KW 40/2026 (lundi 28.09) : la semaine de la campagne. Deux jours pour le
// même Kasten (« deux Schichten dans la semaine du Kasten »), un second Kasten.
const kw40 = {
  tag: "28.09-04.10.26", monday: new Date(2026, 8, 28),
  blocks: [
    kasten("k40a", "U310 Baustelle Muster A", KUNDE, "A-U310-1", {
      3: { uhrzeit: "08:00-16:00", pers: [A, B] },
      // Vendredi : un troisième poste OUVERT (une fonction, aucun nom), pour que
      // « Woche vorschlagen » du Planungsassistent ait quelque chose à proposer.
      4: { uhrzeit: "08:00-16:00", pers: [A, B, ["", "150 SA", ""]] },
    }),
    kasten("k40b", "U310 Baustelle Beispiel B", KUNDE, "A-U310-2", {
      4: { uhrzeit: "22:00-06:00", pers: [B] },
    }),
  ],
};
// KW 39/2026 (lundi 21.09) : une Schicht PASSÉE, sans constat de Durchführung.
const kw39 = {
  tag: "21.09-27.09.26", monday: new Date(2026, 8, 21),
  blocks: [
    kasten("k39a", "U310 Baustelle Muster A", KUNDE, "A-U310-1", {
      2: { uhrzeit: "08:00-16:00", pers: [A] },
    }),
  ],
};

const dump = {
  "app:stammdaten": {
    mitarbeiter: [
      { id: "u310-a", name: "U310 Person A", personalnr: "P-U310-A", sprache: "de", funktionen: ["100 SI", "150 SA"] },
      { id: "u310-b", name: "U310 Person B", personalnr: "P-U310-B", sprache: "de", funktionen: ["150 SA"] },
    ],
    // Un client AVEC sa fiche et son type à gabarit, un client du plan SANS fiche.
    kunden: [KUNDE, "U310 Musterkunde ohne Typ"],
    kundenStammdaten: [{ name: KUNDE, lnwTyp: "FWD" }],
  },
  "plan:index": [kw39.tag, kw40.tag],
  [`plan:week:${kw39.tag}`]: packWeek(kw39),
  [`plan:week:${kw40.tag}`]: packWeek(kw40),
  // Un titre obligatoire qui expire dans quelques jours.
  "state:qualis": [
    { id: "u310-q1", maId: "u310-a", name: "U310 Sakra-Schein", ablauf: "2026-10-06", von: "U310 Probe" },
    { id: "u310-q2", maId: "u310-b", name: "U310 Sakra-Schein", ablauf: "2027-12-31", von: "U310 Probe" },
  ],
  // Un Urlaub approuvé, dans un mois ouvert.
  "state:antraege": [
    { id: "u310-urlaub-b", typ: "urlaub", name: "U310 Person B", mitarbeiterId: "u310-b",
      von: "2026-10-12", bis: "2026-10-14", status: "genehmigt", grund: "U310 Probe",
      createdAt: "2026-10-01T08:00:00.000Z", entschieden: "2026-10-01T09:00:00.000Z" },
  ],
};

const welt = {
  name: "U310", erzeugt: "2026-10-01", bis: "2026-10-04",
  regel: "Tout objet porte « U310 » dans son nom ou « u310- » dans son identifiant.",
  dump,
};
mkdirSync(dirname(ZIEL), { recursive: true });
writeFileSync(ZIEL, JSON.stringify(welt, null, 1) + "\n", "utf8");
console.log(`U310-WELT.json écrit : ${Object.keys(dump).length} clef(s) — ${Object.keys(dump).join(", ")}`);
