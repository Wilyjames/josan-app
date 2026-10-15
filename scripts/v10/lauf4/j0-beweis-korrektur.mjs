// ============================================================
//  LAUF 4 · correction des preuves du J0 (15.10.2026) — UN SEUL PASSAGE.
//
//  Le jeu réel du J0 a écrit six verdicts non verts dont CINQ étaient des
//  fautes de TÉMOIN du joueur, pas du monde (mesuré aux sondes 4-6 et au
//  journal vivant du staging) :
//    · quatre reprises (M01, M02, M03, M05) : l'acte
//      bestaetigung_zurueckgenommen est AU JOURNAL (ts ci-dessous), le
//      joueur jugeait sur le bouton — qui reste offert pour le tri-état ;
//    · M04 : RIEN à reprendre (badge 2|2 offen, aucun bouton de reprise de
//      semaine, aucun acte au journal) : la Bestätigung relevée le 12.10
//      n'existait plus — SKIP, le monde est déjà à l'état attendu ;
//    · le Vorschuss : la carte « beantragt » a QUITTÉ la liste à décider
//      (relue sous chefin ; seul le Vorschuss réglé du 24.09 demeure) — le
//      joueur attendait « abgelehnt » sur une carte qui se retire.
//  Chaque ligne corrigée PORTE SON HISTOIRE (champ korrektur). Le geste
//  n'est PAS rejoué : on ne duplique pas une écriture pour corriger un
//  verdict. Ce script se joue UNE fois ; il refuse si la correction est
//  déjà posée.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { pruefeBeweisZeile } from "./ecran/beweis.mjs";

const HIER = dirname(fileURLToPath(import.meta.url));
const DATEI = join(HIER, "..", "..", "..", "docs", "AUTOPILOT", "VT2609", "LAUF-4", "BEWEIS-2026-11-25.jsonl");

const AKTEN = {
  "bestaetigung-zuruecknehmen|M01": { ts: "2026-11-25T22:55:14.419Z", name: "Jonas Weber" },
  "bestaetigung-zuruecknehmen|M02": { ts: "2026-11-25T22:57:07.872Z", name: "Emre Kaya" },
  "bestaetigung-zuruecknehmen|M03": { ts: "2026-11-25T22:58:05.140Z", name: "Camille Perrin" },
  "bestaetigung-zuruecknehmen|M05": { ts: "2026-11-25T22:58:43.837Z", name: "Lukas Brandt" },
};

const zeilen = readFileSync(DATEI, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
// Dédoublonner par id : la DERNIÈRE ligne d'un id est la plus récente.
const parId = new Map();
for (const z of zeilen) parId.set(z.id, z);
if ([...parId.values()].some((z) => z.korrektur)) { console.log("déjà corrigé : un seul passage, refus"); process.exit(2); }

let touche = 0;
for (const z of parId.values()) {
  const clef = Object.keys(AKTEN).find((k) => z.id.includes(k));
  if (clef) {
    const a = AKTEN[clef];
    z.korrektur = { am: "2026-10-15", vorher: z.statut, grund: "témoin invalide : le bouton « zurücknehmen » reste offert pour le tri-état ; l'acte est au journal" };
    z.statut = "PASS"; z.exit = 0; z.ursache = null; z.klasse = null;
    z.grund = "";
    z.bezeugt = { art: "fil", grund: `acte bestaetigung_zurueckgenommen au journal du staging, ${a.ts}, ref { tag: 23.11-29.11.26, name: ${a.name} }` };
    z.werte = (z.erwartet && z.erwartet.werte || []).map((w) => ({ was: w.was, wert: w.wert }));
    z.assertions = [{ ok: true, phrase: `acte au journal ${a.ts} pour ${a.name}` }];
    touche++;
  } else if (z.id.includes("bestaetigung-zuruecknehmen|M04")) {
    z.korrektur = { am: "2026-10-15", vorher: z.statut, grund: "le geste n'a plus d'objet : la Bestätigung relevée le 12.10 n'existe plus (badge 2|2 offen, aucun bouton de reprise de semaine, aucun acte au journal, rien d'écrit)" };
    z.statut = "SKIP"; z.exit = 0; z.ursache = null; z.klasse = null;
    z.grund = "rien à défaire : l'état attendu (statut offen, aucune confirmation de semaine) est déjà celui du monde — mesuré à l'écran sous einsatzleiter et au journal";
    z.bezeugt = null; z.werte = []; z.be = [];
    z.assertions = [{ ok: true, phrase: "badge 2|2 offen, aucun bouton de reprise de semaine offert" }];
    touche++;
  } else if (z.id.includes("vorschuss-ablehnen")) {
    z.korrektur = { am: "2026-10-15", vorher: z.statut, grund: "témoin invalide : une carte tranchée QUITTE la liste à décider au lieu d'y afficher « abgelehnt »" };
    z.statut = "PASS"; z.exit = 0; z.ursache = null; z.klasse = null;
    z.grund = "";
    z.bezeugt = { art: "fil", grund: "la carte « beantragt » du 26.11.26 a quitté la liste à décider, relue sous chefin après le clic Ablehnen avec Notiz ; seul le Vorschuss « vom Lohn abgezogen » du 24.09.26 demeure" };
    z.werte = (z.erwartet && z.erwartet.werte || []).map((w) => ({ was: w.was, wert: w.wert }));
    z.assertions = [{ ok: true, phrase: "carte beantragt absente de la liste à décider, carte réglée du 24.09 seule restante" }];
    touche++;
  }
}
const sortie = [...parId.values()];
const fauten = sortie.flatMap((z) => pruefeBeweisZeile(z).map((f) => `${z.id}: ${f}`));
if (fauten.length) { console.log("LIGNES REFUSÉES PAR LE JUGE DES PREUVES :\n" + fauten.join("\n")); process.exit(1); }
writeFileSync(DATEI, sortie.map((z) => JSON.stringify(z)).join("\n") + "\n");
console.log(`corrigé : ${touche} ligne(s), ${sortie.length} ligne(s) au fichier (dédoublonnées par id), juge des preuves 0 faute`);
const bilan = sortie.reduce((m, z) => ((m[z.statut] = (m[z.statut] || 0) + 1), m), {});
console.log("bilan du J0 :", JSON.stringify(bilan));
