// ============================================================
//  05.09.2026 (16 h) · DÉCISION 29 — DEUX CLÔTURES, DEUX CLOCHES, DEUX
//  COMPTES. AUCUNE FUSION, AUCUN GESTE LIÉ.
//
//  LA DÉCISION, mot pour mot (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md,
//  § « Les quatre décisions du 05.09 (16 h) », n° 29, sur S14 / décision 10) :
//  « La cloche de clôture compte 7 personnes, le Büro a sa propre clôture →
//  Deux cloches séparées : une à la clôture chantier, une à la clôture Büro,
//  chacune avec son compte. Aucune fusion, aucun geste lié. »
//
//  CE QUI CLOCHAIT. Le chantier et le bureau sont deux paies séparées depuis
//  le n°143 — deux calculs, deux exports DATEV, deux verrous de mois. Leur
//  unique cloche, elle, mélangeait tout : `exportZaehler` ne regardait que le
//  MOIS, si bien qu'un DATEV du Büro de septembre gonflait le « 2 Dateien »
//  annoncé à la clôture du CHANTIER — et la clôture du bureau, elle, ne
//  sonnait pas du tout. Un chiffre qui additionne deux paies ne se recoupe
//  avec aucune des deux.
//
//  CE QUE CE BANC GARDE :
//   ① la clôture du BUREAU sonne — chez la chefin ET chez la paie, comme
//     celle du chantier (décision 10) ;
//   ② chacune compte SES fichiers : le canal se lit sur le module que le
//     témoin du n°378 nomme déjà, jamais sur un second registre ;
//   ③ le compte du bureau est celui de SA photo (personnes), pas celui du
//     chantier ;
//   ④ deux identifiants qui portent leur canal : les deux avis d'un même mois
//     vivent côte à côte, et un rejeu remplace le SIEN — jamais l'autre ;
//   ⑤ AUCUN GESTE LIÉ : fermer le bureau ne ferme pas le chantier, et ne fait
//     pas sonner sa cloche ;
//   ⑥ une cloche en panne ne retient JAMAIS une clôture — celle du bureau non
//     plus ; et un journal illisible fait taire le compte, il ne dit pas zéro.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { logEreignis } from "../../../lib/verlauf.js";

const gesendet = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glocken29.push(n); return n; } } };
});
globalThis.__glocken29 = gesendet;

const { abschlussRepository, exportZaehler, exportKanal, EXPORT_KANAELE }
  = await import("../repository.js");
const { bueroRepository, BUERO_ABSCHLUSS_KEY, BUERO_KEY }
  = await import("../../lohn/buero.js");

const MONAT = "2026-09";
const FOTO = { monat: MONAT, lohn: { mitarbeiter: 7, brutto: 5380.2 } };

/** Le journal tel que le n°378 l'écrit — le module dit de quelle paie il vient. */
const exportSpur = (art, monat, modul) => logEreignis({ domaene: "lohn",
  aktion: `export_${art}`, ref: { modul, monat, datei: `x.${art}` } });

/** Un jour de bureau VALIDÉ : sans écriture, la porte refuse de fermer. */
const bueroTag = (datum) => ({ id: "bo-29", maId: "ma-1", datum, von: "08:00", bis: "16:00",
  stunden: 8, akteur: "Lohnbüro", ts: new Date().toISOString(),
  geprueft: { von: "Lohnbüro", ts: new Date().toISOString() } });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  gesendet.length = 0;
  MEM[BUERO_KEY] = [bueroTag(`${MONAT}-03`)];
});

describe("Décision 29 · deux clôtures, deux cloches, deux comptes", () => {
  it("① la clôture du BUREAU sonne, chez la chefin ET chez la paie", async () => {
    await bueroRepository.monatSchliessen(MONAT, "Uwe Pfaff", "lohn");
    expect(gesendet.map((n) => n.an).sort(),
      "la clôture du bureau ne sonnait nulle part").toEqual(["dispo:chefin", "dispo:lohn"]);
    for (const n of gesendet) {
      expect(n.titel, "le titre ne nomme pas le mois").toContain(MONAT);
      expect(n.titel, "les deux cloches portent le même titre — on ne les distingue plus")
        .not.toContain("Lohnmonat");
      expect(n.ziel).toEqual({ view: "lohn" });
    }
  });

  it("② chacune compte SES fichiers — le canal se lit sur le module du témoin", () => {
    const j = [
      { aktion: "export_csv", ref: { modul: "Lohn-Monat", monat: MONAT } },
      { aktion: "export_datev", ref: { modul: "Lohn-Monat", monat: MONAT } },
      { aktion: "export_datev", ref: { modul: "Büro-Stunden", monat: MONAT } },
      { aktion: "export_pdf", ref: { modul: "Lohn-Monat", monat: "2026-08" } },
      // Le journal est append-only : les lignes d'avant ne portent pas de
      // module. Elles comptent pour le chantier — c'est là qu'on les écrivait.
      { aktion: "export csv", ref: { monat: MONAT } },
    ];
    expect(exportZaehler(j, MONAT, "baustelle"),
      "un fichier du bureau gonflait le compte du chantier").toBe(3);
    expect(exportZaehler(j, MONAT, "buero"),
      "le bureau ne compte pas ses propres fichiers").toBe(1);
    // Sans canal, la porte compte comme avant la décision : la clause qui
    // laisse vert tout appelant nu (banc de la décision 10).
    expect(exportZaehler(j, MONAT)).toBe(4);
    expect(exportKanal({ modul: "Büro-Stunden" })).toBe("buero");
    expect(exportKanal({ modul: "Buero-Stunden" }), "l'écriture sans tréma compte aussi").toBe("buero");
    expect(exportKanal({ modul: "Lohn-Monat" })).toBe("baustelle");
    expect(exportKanal({}), "une ligne sans module appartient au chantier").toBe("baustelle");
    expect(EXPORT_KANAELE).toEqual(["baustelle", "buero"]);
  });

  it("③ le compte du bureau est celui de SA photo et de SES fichiers", async () => {
    await exportSpur("datev", MONAT, "Büro-Stunden");
    await exportSpur("csv", MONAT, "Lohn-Monat");
    await exportSpur("datev", MONAT, "Lohn-Monat");
    await bueroRepository.monatSchliessen(MONAT, "Uwe Pfaff", "lohn");
    const rec = MEM[BUERO_ABSCHLUSS_KEY][MONAT];
    expect(rec.status).toBe("geschlossen");
    // « <Monat> : N Dateien, N Personen » — UN fichier ici (le DATEV du
    // bureau), et les personnes de la photo du BUREAU. Les deux DATEV/CSV du
    // chantier ne sont pas de cette paie-là.
    const personen = rec.schnappschuss.lohn.mitarbeiter;
    expect(gesendet[0].text,
      "la cloche du bureau annonçait les fichiers du chantier")
      .toBe(`1 Datei · ${personen} Personen`);
    expect(personen, "la photo du bureau ne compte pas ses hommes").toBe(1);
  });

  it("④ deux identifiants qui portent leur canal — aucun n'écrase l'autre", async () => {
    await bueroRepository.monatSchliessen(MONAT, "Uwe Pfaff", "lohn");
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Uwe Pfaff",
      rolle: "lohn", schnappschuss: FOTO });
    const ids = gesendet.map((n) => n.id);
    expect(new Set(ids).size, "deux avis se sont donné le même identifiant").toBe(3);
    expect(ids).toEqual([   // m8 (07.11.2026) : la cloche du chantier ne va plus chez la chefin ; celle du bureau (buero.js, hors volet) encore
      `buero-monat-geschlossen:${MONAT}:dispo:chefin`,
      `buero-monat-geschlossen:${MONAT}:dispo:lohn`,
      `lohn-monat-geschlossen:${MONAT}:dispo:lohn`,
    ]);
    // Et un REJEU du même geste rend le MÊME identifiant : l'avis se remplace,
    // il ne s'empile pas.
    await bueroRepository.monatOeffnen(MONAT, "Korrektur einer Bürostunde", "Wilfrid", "master");
    gesendet.length = 0;
    await bueroRepository.monatSchliessen(MONAT, "Uwe Pfaff", "lohn");
    expect(gesendet.map((n) => n.id)).toEqual([
      `buero-monat-geschlossen:${MONAT}:dispo:chefin`,
      `buero-monat-geschlossen:${MONAT}:dispo:lohn`,
    ]);
  });

  it("⑤ AUCUN GESTE LIÉ — fermer le bureau ne ferme pas le chantier", async () => {
    await bueroRepository.monatSchliessen(MONAT, "Uwe Pfaff", "lohn");
    expect(MEM["state:monatsabschluss"], "la clôture du bureau a fermé le mois du chantier")
      .toBeUndefined();
    expect(gesendet.every((n) => n.typ === "buero_monat_geschlossen"),
      "la clôture du bureau a fait sonner la cloche du chantier").toBe(true);
  });

  it("⑥ une cloche en panne ne retient JAMAIS la clôture du bureau", async () => {
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const echt = notificationsRepository.sende;
    notificationsRepository.sende = async () => { throw new Error("Speicher voll"); };
    try {
      const rec = await bueroRepository.monatSchliessen(MONAT, "Uwe Pfaff", "lohn");
      expect(rec.status, "la panne d'une cloche a fait échouer une clôture").toBe("geschlossen");
      expect(MEM[BUERO_ABSCHLUSS_KEY][MONAT].status).toBe("geschlossen");
    } finally { notificationsRepository.sende = echt; }
  });
});
