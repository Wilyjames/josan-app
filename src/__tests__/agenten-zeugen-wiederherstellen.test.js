// ============================================================
//  LE BANC DE `scripts/v10/balayage/zeugen-wiederherstellen.mjs` (05.09.2026).
//
//  Décision de le propriétaire du 05.09 : les 9 témoins de mesure reviennent, et
//  restent. L'outil remet leur TRANCHE depuis la photo complète et les
//  sauvegarades clef-par-clef, sans écraser ce que la base porte. Ce banc
//  éprouve le plan PUR (`plan`), la lecture des noms de sauvegarde, le choix de
//  la plus ancienne, et la serrure d'écriture.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  plan, backupNameLesen, aeltesteJeClef, zeugenFinden, schreibSperrePruefen, MEIN_PRAEFIX,
} from "../../scripts/v10/balayage/zeugen-wiederherstellen.mjs";
import { MESSZEUGEN, BACKUP_PRAEFIX, STAMMDATEN_KEY, LOHNSAETZE_KEY, VERWALTUNG_KEY, PERSONALAKTE_KEY, QUALIS_KEY } from "../../scripts/v10/balayage/reset-september.mjs";

const QUELLE = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "scripts", "v10", "balayage", "zeugen-wiederherstellen.mjs"), "utf8");

const MZ = "w3a8s42", ECHT = "ma-echt-1", DOK = "dok-mz-1";
const foto = () => ({
  [STAMMDATEN_KEY]: { wert: { funktionen: ["150 SA"], mitarbeiter: [{ id: ECHT, name: "Alain Pierre Nguemnang" }, { id: MZ, name: "P-R01-VOLLZEIT" }] } },
  [LOHNSAETZE_KEY]: { wert: { loehne: { [ECHT]: { std: "21,50" }, [MZ]: { std: "16,50" } }, zuschlaege: { nacht: "25" } } },
  [VERWALTUNG_KEY]: { wert: { maDokumente: [{ id: DOK, maId: MZ, typId: "t1", fileId: "f-mz" }, { id: "dok-echt", maId: ECHT }], urlaubKonto: { [MZ]: { anspruch: 20 }, [ECHT]: { anspruch: 25 } } } },
  [PERSONALAKTE_KEY]: { wert: { dokumente: { [DOK]: { fname: "mz.pdf" }, "dok-echt": { fname: "echt.pdf" } }, medizinischZugriffe: [{ maId: MZ, ts: "2026-08-01" }] } },
  [QUALIS_KEY]: { wert: [{ id: "q1", maId: MZ }, { id: "q2", maId: ECHT }] },
  "state:lohn": { wert: { "2026-08": { [MZ]: 8, [ECHT]: 8 } } },   // un objet indexé par identifiant
  "state:msgs": { wert: [{ id: "m1", an: MZ }, { id: "m2", an: ECHT }] },
  "state:eventlog": { wert: [{ id: "e1", ts: "2026-08-01T00:00:00Z", ref: MZ }, { id: "e2", ts: "2026-08-02T00:00:00Z", ref: ECHT }] },
  "file:f-mz": { wert: "data:application/pdf;base64,AAA" },
  "state:jamais-vue": { wert: [{ ref: MZ }] },
});
const heute = () => ({
  [STAMMDATEN_KEY]: { funktionen: ["150 SA"], mitarbeiter: [{ id: ECHT, name: "Alain Pierre Nguemnang" }] },
  [LOHNSAETZE_KEY]: { loehne: { [ECHT]: { std: "22,00" } }, zuschlaege: { nacht: "25" } },
  [VERWALTUNG_KEY]: { maDokumente: [{ id: "dok-echt", maId: ECHT }], urlaubKonto: { [ECHT]: { anspruch: 25 } } },
  [PERSONALAKTE_KEY]: { dokumente: { "dok-echt": { fname: "echt.pdf" } }, medizinischZugriffe: [] },
  [QUALIS_KEY]: [{ id: "q2", maId: ECHT }],
  "state:lohn": {},
  "state:msgs": [{ id: "m3", an: ECHT }],
  "state:eventlog": [{ id: "e3", ts: "2026-09-05T00:00:00Z", ref: ECHT }],
  "file:f-mz": null,
});

describe("zeugen-wiederherstellen · le plan pur", () => {
  it("reconnaît les témoins par la liste nommée, jamais par ressemblance", () => {
    const z = zeugenFinden({ mitarbeiter: [{ id: MZ, name: "P-R01-VOLLZEIT" }, { id: "x", name: "P-R99-AUTRE" }, { id: ECHT, name: "Alain" }] });
    expect([...z.ids]).toEqual([MZ]);
    expect(z.fehlend).toHaveLength(MESSZEUGEN.length - 1);
  });

  it("remet la tranche du témoin dans chaque clef, sans toucher au réel ni écraser l'actuel", () => {
    const P = plan({ backups: foto(), aktuell: heute() });
    const neu = P.neu;
    expect(neu[STAMMDATEN_KEY].mitarbeiter.map((m) => m.name)).toEqual(["Alain Pierre Nguemnang", "P-R01-VOLLZEIT"]);
    expect(neu[LOHNSAETZE_KEY].loehne[ECHT]).toEqual({ std: "22,00" });      // l'actuel gagne
    expect(neu[LOHNSAETZE_KEY].loehne[MZ]).toEqual({ std: "16,50" });
    expect(neu[VERWALTUNG_KEY].maDokumente.map((d) => d.id)).toEqual(["dok-echt", DOK]);
    expect(neu[VERWALTUNG_KEY].urlaubKonto).toEqual({ [ECHT]: { anspruch: 25 }, [MZ]: { anspruch: 20 } });
    expect(Object.keys(neu[PERSONALAKTE_KEY].dokumente).sort()).toEqual(["dok-echt", DOK].sort());
    expect(neu[PERSONALAKTE_KEY].medizinischZugriffe).toEqual([{ maId: MZ, ts: "2026-08-01" }]);
    expect(neu[QUALIS_KEY].map((q) => q.id)).toEqual(["q2", "q1"]);
    expect(neu["state:lohn"]).toEqual({ "2026-08": { [MZ]: 8 } });
    expect(neu["state:msgs"]).toEqual([{ id: "m3", an: ECHT }, { id: "m1", an: MZ }]);
    // le journal est trié et garde sa fenêtre vive
    expect(neu["state:eventlog"].map((e) => e.id)).toEqual(["e1", "e3"]);
    // le blob du document du témoin revient, parce que son document le nomme
    expect(neu["file:f-mz"]).toBe("data:application/pdf;base64,AAA");
    // une clef sauvegardée mais absente de la base n'est pas recréée — et c'est dit
    expect(neu["state:jamais-vue"]).toBeUndefined();
    expect(P.warnungen.some((w) => w.includes("state:jamais-vue"))).toBe(true);
    // et chaque témoin manquant de la sauvegarde est nommé
    expect(P.warnungen.some((w) => w.includes("T4-MA-STORNO"))).toBe(true);
  });

  it("une semaine de plan revient BLOC PAR BLOC à sa place, avec ses clefs positionnelles et son index", () => {
    const bloc = (name, p) => ({ name, t: [1, 1, 1, 1, 1, 0, 0], d: [], p, m: [] });
    const W = "24.08-30.08.26";
    const backups = {
      ...foto(),
      ["plan:week:" + W]: { wert: { tag: W, monday: "2026-08-24", blocks: [
        bloc("Ludwigshafen Hbf", [{ id: "p-echt", name: "Alain Pierre Nguemnang" }]),   // réel → coquille
        bloc("P-R01-Gleis", [{ id: "p-mz", name: "P-R01-VOLLZEIT" }]),               // témoin → entier, index 1
      ] } },
      "plan:index": { wert: ["03.08-09.08.26", W, "07.09-13.09.26"] },
      "state:ist": { wert: { [`${W}_1_2_0`]: { st: "ok", von: "08:00", bis: "16:00" }, [`${W}_0_2_0`]: { st: "ok" } } },
      "state:wa": { wert: { [`${W}_p-r01-vollzeit`]: { x: 1 }, [`${W}_alain`]: { x: 2 } } },
    };
    const aktuell = { ...heute(), ["plan:week:" + W]: { tag: W, monday: "2026-08-24", blocks: [] }, "plan:index": ["07.09-13.09.26"], "state:ist": {}, "state:wa": {} };
    const P = plan({ backups, aktuell });
    const w = P.neu["plan:week:" + W];
    expect(w.blocks).toHaveLength(2);
    expect(w.blocks[0].p).toEqual([]);                                   // la coquille tient la place
    expect(w.blocks[0].name).toBe("Ludwigshafen Hbf");
    expect(w.blocks[1].p.map((x) => x.name)).toEqual(["P-R01-VOLLZEIT"]); // le bloc témoin, entier, à l'index 1
    expect(P.neu["plan:index"]).toEqual([W, "07.09-13.09.26"]);         // l'ordre de la photo
    expect(P.neu["state:ist"]).toEqual({ [`${W}_1_2_0`]: { st: "ok", von: "08:00", bis: "16:00" } });
    expect(P.neu["state:wa"]).toEqual({ [`${W}_p-r01-vollzeit`]: { x: 1 } });
  });

  it("une seconde passe ne réécrit RIEN (idempotence)", () => {
    const P1 = plan({ backups: foto(), aktuell: heute() });
    const apres = { ...heute(), ...P1.neu };
    const P2 = plan({ backups: foto(), aktuell: apres });
    expect(Object.keys(P2.neu)).toEqual([]);
  });

  it("refuse sans sauvegarde des Stammdaten, ou sans aucun témoin dedans", () => {
    expect(() => plan({ backups: {}, aktuell: {} })).toThrow(/aucune sauvegarde/);
    expect(() => plan({ backups: { [STAMMDATEN_KEY]: { wert: { mitarbeiter: [{ id: ECHT, name: "Alain" }] } } }, aktuell: {} })).toThrow(/aucun témoin/);
  });
});

describe("zeugen-wiederherstellen · les sauvegardes et la serrure", () => {
  it("lit le nom d'une sauvegarde par la fin (la clef porte des « : ») et retient la plus ancienne", () => {
    expect(backupNameLesen(`${BACKUP_PRAEFIX}:state:lohn:2026-09-04T20-24-01-123Z`)).toEqual({ clef: "state:lohn", ts: "2026-09-04T20-24-01-123Z" });
    expect(backupNameLesen("backup:werksreset:latest")).toBeNull();
    const b = aeltesteJeClef([
      { key: `${BACKUP_PRAEFIX}:state:lohn:2026-09-04T20-24-01-123Z`, wert: "tard" },
      { key: `${BACKUP_PRAEFIX}:state:lohn:2026-09-04T15-54-00-000Z`, wert: "tot" },
      { key: `${BACKUP_PRAEFIX}:app:stammdaten:2026-09-04T20-24-01-123Z`, wert: "sd" },
    ]);
    expect(b["state:lohn"].wert).toBe("tot");
    expect(b["app:stammdaten"].wert).toBe("sd");
  });

  it("--pruefen n'écrit rien : la serrure jette, et la source n'écrit que par ses deux portes", () => {
    expect(() => schreibSperrePruefen()).toThrow(/SERRURE/);
    expect(MEIN_PRAEFIX).toBe("backup:zeugen-wiederherstellen");
    const portes = (QUELLE.match(/async function schluessel(Schreiben|Anlegen)\(/g) || []).length;
    expect(portes).toBe(2);
    // chaque porte interroge la serrure en première ligne
    for (const p of ["schluesselSchreiben", "schluesselAnlegen"]) {
      const i = QUELLE.indexOf(`async function ${p}(`);
      expect(koerperAb(QUELLE, i)).toMatch(/schreibSperrePruefen\(\);/);
    }
    // aucun verbe d'écriture SQL hors des deux portes
    const corps = QUELLE.replace(/async function schluessel(Schreiben|Anlegen)\([\s\S]*?\n\}/g, "");
    expect(corps).not.toMatch(/\b(update|insert|delete)\s+(public\.|\$\{APP_STATE\})/i);
  });
});
