// ============================================================
//  LOHN-OUVERTS · m8 (07.11.2026) — DÉCISION DU PROPRIÉTAIRE : les cloches
//  de la PAIE (Monatsabschluss, Lohn-Klärung « Monat frei », VMA-Regel,
//  Kondition) ne vont qu'au profil Lohn + master. La Geschäftsführung
//  (chefin) ne reçoit plus le Monatsabschluss.
//
//  Le routage est CÔTÉ CLIENT : l'émetteur choisit l'adresse (`dispo:lohn`),
//  `passtZuWho` (client) et `glocke_empfaenger` (serveur, 20261029180800)
//  livrent `dispo:lohn` aux porteurs du profil lohn ET au master. Aucune
//  migration n'est donc nécessaire — le banc PGlite voisin
//  (lohn-ouverts-m8-glocke-lohn-pglite.test.js) le mesure sur la base jouée.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../../lib/storage.js";
import { wirdGeliefert } from "../../../notifications/logic.js";

const gesendet = [];
vi.mock("../../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__m8glocken.push(n); return n; } } };
});
globalThis.__m8glocken = gesendet;

const { abschlussRepository } = await import("../../../abschluss/repository.js");

const MONAT = "2026-09";
const FOTO = { monat: MONAT, lohn: { mitarbeiter: 3, brutto: 4200 } };
const LESER = {
  chefin: { art: "dispo", drole: "chefin" },
  lohn: { art: "dispo", drole: "lohn" },
  master: { art: "dispo", drole: "master" },
  einsatzleiter: { art: "dispo", drole: "einsatzleiter" },
  kraftstoff: { art: "dispo", drole: "kraftstoff" },
  ma: { art: "ma", id: "erna-erfunden" },
};
const empfaenger = (glocken) => Object.keys(LESER)
  .filter((w) => glocken.some((n) => wirdGeliefert(n, LESER[w]))).sort();

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  gesendet.length = 0;
});

describe("m8 · la cloche du Monatsabschluss : Lohn + master, et personne d'autre", () => {
  it("clôture : lohn et master la reçoivent ; chefin, einsatzleiter, kraftstoff, MA non", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Lea Lohnfrau",
      rolle: "lohn", schnappschuss: FOTO });
    const g = gesendet.filter((n) => n.typ === "lohn_monat_geschlossen");
    expect(g.length, "la clôture ne sonne plus du tout").toBeGreaterThan(0);
    expect(empfaenger(g)).toEqual(["lohn", "master"]);
    // master voit `dispo:lohn` — une seule cloche, pas de doublon chez lui.
    expect(g.map((n) => n.an)).toEqual(["dispo:lohn"]);
  });

  it("réouverture : même cercle que la clôture (lohn + master)", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Lea Lohnfrau",
      rolle: "lohn", schnappschuss: FOTO });
    gesendet.length = 0;
    await abschlussRepository.oeffnen({ monat: MONAT, akteur: "Lea Lohnfrau",
      rolle: "lohn", grund: "Korrektur Stunden" });
    const g = gesendet.filter((n) => n.typ === "lohn_monat_wieder_geoeffnet");
    expect(g.length).toBeGreaterThan(0);
    expect(empfaenger(g)).toEqual(["lohn", "master"]);
  });
});

describe("m8 · les autres cloches de paie n'adressent plus la chefin (lecture du source)", () => {
  const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  it("abschluss/repository.js : aucune cloche à dispo:chefin", () => {
    expect(src("../../../abschluss/repository.js")).not.toMatch(/["']dispo:chefin["']/);
  });
  it("lohn/klaerung.js : « alle Klärungen erledigt » va au Lohn, pas à la chefin", () => {
    const s = src("../../klaerung.js");
    expect(s).not.toMatch(/["']dispo:chefin["']/);
    expect(s).toMatch(/an: "dispo:lohn", typ: "lohn_klaerung", prioritaet: "wichtig",\s*\n\s*\/\/ `view: "lohn"`/);
  });
  it("lohn/repository.js : VMA-Regel et Kondition ne bouclent plus sur chefin", () => {
    const s = src("../../repository.js");
    expect(s).not.toMatch(/\["chefin", "lohn"\]/);
  });
  // OUVERT — lohn/buero.js:815 et :866 (clôture/réouverture du mois Büro)
  // bouclent encore sur ["dispo:chefin", "dispo:lohn"]. Fichier hors de ce
  // volet (un autre agent y travaille) : correctif décrit dans le rendu
  // fix-notif-pdf.md. Ôter le `.skip` quand il est posé.
  it.skip("lohn/buero.js : la clôture Büro ne sonne plus chez la chefin", () => {
    expect(src("../../buero.js")).not.toMatch(/["']dispo:chefin["']/);
  });
});
