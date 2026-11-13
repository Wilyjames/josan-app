// ============================================================
//  M1.ba-10 (11.11.2026) — BANC .ROUGE : LA LOUPE OUVRE UNE BAUSTELLE DANS
//  SA PLUS VIEILLE SEMAINE, PAS DANS LA SEMAINE COURANTE.
//
//  Vu au navigateur (build local, monde de banc, Einsatzleiter, 1440 et 390) :
//  Ctrl K → « Karls » → Entrée sur « 🛠 Karlsruhe Gbf · Baustelle » ouvre
//  /plan/kw29-2026/kasten-0 (juillet), alors que la Baustelle est planifiée
//  dans la semaine courante (KW 46). Le Disponent atterrit quatre mois en
//  arrière et doit rechercher sa semaine à la main.
//  Wortlaut 407/417 : la navigation « permet d'aller vite à n'importe quel
//  écran, n'importe quelle Baustelle, personne, semaine ou dossier ».
//
//  Cause : src/lib/globalSuche.js, sucheAlles(), boucle « Baustellen » :
//  dédoublonnage par titre + adresse (`seen`) en parcourant `weeks` dans
//  l'ordre du tableau — la PREMIÈRE occurrence gagne, donc la plus ancienne.
//  Fichier de src/lib/** : compte A seulement. Correction proposée dans le
//  RENDU « FAUTE … » de M1.ba-10.
//
//  ROUGE tant que la faute est là ; vert quand la loupe vise la semaine
//  courante (sinon la prochaine à venir, sinon la plus récente passée).
//     node src/modules/suche/__tests__/ba10-baustelle-woche.rouge.mjs
// ============================================================
import assert from "node:assert/strict";
import { sucheAlles } from "../../../lib/globalSuche.js";
import { weekTagFor } from "../../../lib/dates.js";

const montag = (d) => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const tagVon = (d) => weekTagFor(montag(d));
const heute = new Date();
const vor = (tage) => new Date(heute.getTime() - tage * 864e5);
const kasten = { titles: ["Karlsruhe Gbf"], addr: "Güterbahnhof Karlsruhe", days: [{ anr: "A-2270", kunde: "InfraGo" }] };
const weeks = [
  { tag: tagVon(vor(120)), blocks: [kasten] },        // juillet : la plus ancienne, en tête du tableau
  { tag: tagVon(vor(60)), blocks: [{ titles: ["Bruchsal"] }, kasten] },
  { tag: tagVon(heute), blocks: [{ titles: ["Mannheim Rbf"] }, kasten] },   // la semaine courante
];

const treffer = sucheAlles("Karls", { weeks, allow: ["plan"], antraegeNurAntr: false, rechnungenNurRecht: false })
  .filter((t) => t.ziel && t.ziel.weekTag);
assert.equal(treffer.length, 1, "une seule ligne « Baustelle » (dédoublonnée)");
assert.equal(treffer[0].ziel.weekTag, tagVon(heute),
  `la loupe vise ${treffer[0].ziel.weekTag} (la plus ancienne) au lieu de la semaine courante ${tagVon(heute)}`);
assert.equal(treffer[0].ziel.bi, 1, "et le Kasten de CETTE semaine");
console.log("VERT : la loupe ouvre la Baustelle dans la semaine courante.");
