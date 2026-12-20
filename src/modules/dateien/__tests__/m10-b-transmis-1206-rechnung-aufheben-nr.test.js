// ============================================================
//  M10-L (06.12.2026) · mission 21 point 4 — audit des circuits B2, défaut transmis T1.
//  Baustellen-Postfach « Rechnungs-Zuordnung entfernen » sur un Kasten dont la Nr. vient du PLAN (aucune entrée
//  state:rechnungzuordnung) : `rechnungRepository.aufheben` était appelé SANS `nr` → la porte sortait muette (aucun
//  Verlauf, motif saisi perdu) alors que l'écran efface rechnr et les RE. Le hook LN passe `nr: e.rechnr` (hooks.js).
//  Clé client ln:rechnung_aufheben_nr_1206 (AUS = l'appel d'hier, objet identique clé par clé).
//   ① AUS : les arguments sont EXACTEMENT ceux d'hier → 0 ligne de Verlauf (comportement d'hier) ;
//   ② AN : la Nr. du Kasten part → 1 ligne « rechnung_zuordnung_aufgehoben », avec le motif et la Nr. ;
//   ③ le Postfach appelle bien la porte avec ces arguments (et sous la clé) ; fiche + ETAT-CIBLE.md.
//  DONNÉES INVENTÉES : « Bf Probe », RE-T1.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { sSet } from "../../../lib/storage.js";
import { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } from "../../ln/rechnungRepository.js";
import { lnManagementRepository } from "../../ln/managementRepository.js";

const POSTFACH = readFileSync(new URL("../components/BaustellenPostfach.jsx", import.meta.url), "utf8");
const HILFE_URL = new URL("../postfachRechnungAufheben.js", import.meta.url);
const hilfe = async () => (existsSync(HILFE_URL) ? import("../postfachRechnungAufheben.js") : null);
const verlauf = async () => ((await lnManagementRepository.verlaufListe("ln")) || []).filter((e) => e.aktion === "rechnung_zuordnung_aufgehoben");
const KASTEN = { weekTag: "30.11-06.12.26", bi: 2, wi: 0, title: "Bf Probe", rechnr: " RE-T1 " };
const GRUND = "  falsche Baustelle  ";
// l'appel d'hier, recopié de BaustellenPostfach.jsx (base 4673161e5a, l. 1113)
const GESTERN = { key: `${KASTEN.weekTag}|${KASTEN.bi}`, akteur: "Test lnb", baustelle: KASTEN.title, grund: String(GRUND || "").trim() };

describe("T1 · Postfach « Zuordnung aufheben » : la Nr. du Kasten", () => {
  beforeEach(async () => { await sSet(RECHNUNG_ZUORDNUNG_KEY, {}); setVerlaufAkteur({ name: "Test lnb", drole: "lnb" }); });
  afterAll(() => setVerlaufAkteur(null));

  it("① AUS : les arguments d'hier, clé par clé (et dans le même ordre) → aucune ligne, comme hier", async () => {
    const h = await hilfe();
    expect(h, "postfachRechnungAufheben.js absent").not.toBeNull();
    const a = h.postfachAufhebenArgs({ kasten: KASTEN, akteur: "Test lnb", grund: GRUND }, false);
    expect(JSON.stringify(a)).toBe(JSON.stringify(GESTERN));
    const n0 = (await verlauf()).length;
    await rechnungRepository.aufheben(a);
    expect((await verlauf()).length - n0).toBe(0);
  });

  it("② AN : la Nr. part → UNE ligne de Verlauf, motif et Nr. compris", async () => {
    const h = await hilfe();
    expect(h, "postfachRechnungAufheben.js absent").not.toBeNull();
    const a = h.postfachAufhebenArgs({ kasten: KASTEN, akteur: "Test lnb", grund: GRUND }, true);
    expect(a).toEqual({ ...GESTERN, nr: "RE-T1" });
    const n0 = (await verlauf()).length;
    await rechnungRepository.aufheben(a);
    const neu = await verlauf();
    expect(neu.length - n0).toBe(1);
    expect(neu[neu.length - 1]).toMatchObject({ grund: "falsche Baustelle", ref: GESTERN.key, details: expect.objectContaining({ nr: "RE-T1", baustelle: "Bf Probe" }) });
    // un Kasten SANS Nr. : rien de neuf même AN (l'objet d'hier)
    expect(JSON.stringify(h.postfachAufhebenArgs({ kasten: { ...KASTEN, rechnr: "" }, akteur: "Test lnb", grund: GRUND }, true))).toBe(JSON.stringify(GESTERN));
  });

  it("③ le Postfach passe par ces arguments, sous la clé ; fiche et ETAT-CIBLE.md", async () => {
    const i = POSTFACH.indexOf("const delRechnung = async");
    const corps = POSTFACH.slice(i, POSTFACH.indexOf("\n  };", i));
    expect(corps).toMatch(/rechnungRepository\.aufheben\(postfachAufhebenArgs\(\{ kasten, akteur, grund: a\.text \}, schalterAn\(RECHNUNG_AUFHEBEN_NR_SCHALTER\)\)\)/);
    const h = await hilfe();
    expect(h.RECHNUNG_AUFHEBEN_NR_SCHALTER).toBe("ln:rechnung_aufheben_nr_1206");
    const fiche = new URL("../../../../docs/schalter/ln-rechnung-aufheben-nr-1206.md", import.meta.url);
    expect(existsSync(fiche)).toBe(true);
    expect(readFileSync(new URL("../../../../docs/schalter/ETAT-CIBLE.md", import.meta.url), "utf8")).toContain("`ln:rechnung_aufheben_nr_1206`");
  });
});
