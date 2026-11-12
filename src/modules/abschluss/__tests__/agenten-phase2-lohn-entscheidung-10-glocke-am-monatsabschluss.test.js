// ============================================================
//  05.09.2026 · DÉCISION 10 (les 26 du matin) — LA CLOCHE SONNE À LA CLÔTURE
//  DU MOIS, ET NULLE PART AILLEURS.
//
//  LA DÉCISION, mot pour mot (ENTSCHEIDUNGEN-26-2026-09-05.md, A/10, sur
//  S14) : « Cloche à l'export de paie (S14) → Chefin + Lohn, à la clôture du
//  mois seulement : « September : 2 Dateien, 7 Personen ». (reco) ».
//
//  CE QUI ÉTAIT MESURÉ (2026-09-05/14.fix.json, `offen` ②) : « AUCUN EXPORT DE
//  PAIE NE SONNE. La cellule S14 « Notifications : 1 cloche à la chefin —
//  “Lohn September exportiert · 2 Dateien · 7 Personen” » n'a pas d'organe :
//  ni la porte chantier ni la porte bureau n'appellent
//  `notificationsRepository`. Et le texte attendu AGRÈGE deux clics distincts
//  (2 fichiers, 7 personnes) — un seul clic ne peut pas le produire. »
//
//  C'est pour cela que la décision DÉPLACE la cloche : le geste capable de
//  dire « septembre : 2 fichiers » n'est pas l'export — c'est la CLÔTURE, le
//  seul instant où le mois est un tout.
//
//  CE QUE CE BANC GARDE :
//   ① la clôture sonne, chez la chefin ET chez la paie — deux profils nommés ;
//   ② le compte des fichiers vient du JOURNAL (n°378), pas d'un second
//     registre : ce sont les `export_*` de CE mois, et d'aucun autre ;
//   ③ le compte des personnes vient de la PHOTO du mois ;
//   ④ un mois refermé remplace son avis au lieu d'en empiler un second ;
//   ⑤ une cloche qui échoue ne retient JAMAIS une clôture — et un journal
//     illisible fait taire le compte, il ne le remplace pas par zéro ;
//   ⑥ l'export, lui, NE SONNE PAS : « à la clôture du mois seulement ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { logEreignis } from "../../../lib/verlauf.js";

const gesendet = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glocken.push(n); return n; } } };
});
globalThis.__glocken = gesendet;

const { abschlussRepository, ABSCHLUSS_KEY, exportZaehler,
  abschlussMeldungText } = await import("../repository.js");

const MONAT = "2026-09";
const FOTO = { monat: MONAT, lohn: { mitarbeiter: 7, brutto: 5380.2 } };

/** Le journal tel que le n°378 l'écrit : quatre boutons, un `ref` par fichier. */
const exportSpur = (art, monat) => logEreignis({ domaene: "lohn", aktion: `export_${art}`,
  ref: { modul: "Lohn-Monat", monat, datei: `x.${art}`, mitarbeiter: 7 } });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  gesendet.length = 0;
});

describe("Décision 10 · la cloche de la clôture du mois", () => {
  it("① la clôture sonne chez la CHEFIN et chez le LOHN — les deux profils nommés", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Uwe Pfaff",
      rolle: "lohn", schnappschuss: FOTO });
    expect(gesendet.map((n) => n.an).sort(),
      "un seul destinataire, ou aucun").toEqual(["dispo:chefin", "dispo:lohn"]);
    for (const n of gesendet) {
      expect(n.titel, "le titre ne nomme pas le mois").toContain(MONAT);
      expect(n.ziel, "la cloche n'ouvre rien").toEqual({ view: "lohn" });
    }
  });

  it("② le compte des FICHIERS vient du journal, et seulement de ce mois-là", async () => {
    await exportSpur("csv", MONAT);
    await exportSpur("datev", MONAT);
    await exportSpur("pdf", "2026-08"); // un autre mois : il ne compte pas
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Uwe Pfaff",
      rolle: "lohn", schnappschuss: FOTO });
    expect(gesendet[0].text, "« September : 2 Dateien, 7 Personen »")
      .toBe("2 Dateien · 7 Personen");
  });

  it("③ un seul fichier se dit au singulier, et la photo donne les personnes", () => {
    expect(abschlussMeldungText(1, 7)).toBe("1 Datei · 7 Personen");
    expect(abschlussMeldungText(0, 7), "aucun fichier n'est un fait, pas un silence")
      .toBe("0 Dateien · 7 Personen");
    // Ce qu'on n'a PAS pu lire se tait — il ne devient pas zéro.
    expect(abschlussMeldungText(null, 7)).toBe("7 Personen");
    expect(abschlussMeldungText(2, null)).toBe("2 Dateien");
    expect(abschlussMeldungText(null, null)).toBe("");
  });

  it("le compteur du journal — `export_` et l'ancienne graphie à espace comptent tous deux", () => {
    const j = [
      { aktion: "export_csv", ref: { monat: MONAT } },
      { aktion: "export datev", ref: { monat: MONAT } },   // avant le 03.09 (R01/A13)
      { aktion: "export_pdf", ref: { monat: "2026-08" } },
      { aktion: "export_csv", ref: { mitarbeiter: "Krug" } }, // Mitarbeiter-Verlauf : sans mois
      { aktion: "lohn_monat_geschlossen", ref: MONAT },
    ];
    expect(exportZaehler(j, MONAT)).toBe(2);
    expect(exportZaehler(j, "2026-08")).toBe(1);
    expect(exportZaehler(j, ""), "sans mois, aucune question").toBe(0);
    expect(exportZaehler(null, MONAT)).toBe(0);
  });

  it("④ un mois REFERMÉ remplace son avis au lieu d'en empiler un second", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Uwe Pfaff",
      rolle: "lohn", schnappschuss: FOTO });
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur eines Abzugs",
      akteur: "le propriétaire", rolle: "master" });
    gesendet.length = 0;
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Uwe Pfaff",
      rolle: "lohn", schnappschuss: FOTO });
    const ids = gesendet.map((n) => n.id);
    expect(new Set(ids).size, "deux clôtures du même mois font deux avis").toBe(ids.length);
    expect(ids).toEqual([`lohn-monat-geschlossen:${MONAT}:dispo:chefin`,
      `lohn-monat-geschlossen:${MONAT}:dispo:lohn`]);
  });

  it("⑤ une cloche en panne ne retient JAMAIS la clôture", async () => {
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const echt = notificationsRepository.sende;
    notificationsRepository.sende = async () => { throw new Error("Speicher voll"); };
    try {
      const zu = await abschlussRepository.schliessen({ monat: "2026-07", akteur: "Uwe Pfaff",
        rolle: "lohn", schnappschuss: FOTO });
      expect(zu.status, "la panne d'une cloche a fait échouer une clôture").toBe("geschlossen");
      expect(MEM[ABSCHLUSS_KEY]["2026-07"].status).toBe("geschlossen");
    } finally { notificationsRepository.sende = echt; }
  });

  it("⑥ L'EXPORT NE SONNE PAS — « à la clôture du mois seulement »", () => {
    // Les huit portes d'export du module fabriquent un fichier et tracent ;
    // aucune n'appelle la cloche. C'est la moitié « seulement » de la décision,
    // et elle ne se lit que dans la source de l'écran qui les porte.
    const SRC = readFileSync(new URL("../../lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(SRC, "un export s'est mis à sonner — la décision 10 dit « à la clôture seulement »")
      .not.toContain("notificationsRepository");
    expect(SRC, "témoin : les exports tracent toujours (n°378)").toContain("exportSpur(");
  });
});
