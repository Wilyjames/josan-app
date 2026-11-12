// ============================================================
//  05.11.2026 · LOT 12 — LE RETRAIT ÉCRASAIT LE MOTIF DE L'ANTRAG.
//
//  MESURÉ (prod 4fcff129a, train 3be2e1fb9) : `abwesenheitTor.zurueckziehen`
//  posait `grund: <motif du retrait>` sur la ligne. Un Antrag déposé avec
//  `grund: "Urlaubsantrag"` relisait ensuite « Termin hat sich erledigt » :
//  le motif d'origine était perdu, sans trace sur la ligne.
//
//  DÉCISION (coordinateur, délégation de le propriétaire) : un champ séparé
//  `zurueckGrund` ; l'ancien `grund` n'est JAMAIS écrasé ni effacé. Les
//  lecteurs lisent `zurueckGrund`, avec repli sur l'ancien comportement pour
//  les Anträge déjà retirés (le motif y est dans `grund`) — sans réécrire la
//  donnée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../repository.js";
import * as regeln from "../regeln.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const VERWALTUNG = readFileSync(join(HIER, "..", "..", "verwaltung", "components", "VerwaltungBereich.jsx"), "utf8");

const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const urlaub = (id, extra = {}) => ({ id, typ: "urlaub", name: "Adem Kılıç", status: "eingereicht",
  von: "2026-11-09", bis: "2026-11-13", erstellt: "2026-10-31T08:00:00.000Z", ...extra });
const magazin = () => sGet(ABWESENHEIT_KEY, []);
const zurueck = (x) => abwesenheitTor.zurueckziehen({ wer: "Adem Kılıç", schalter: true, schreibe,
  jetzt: "2026-11-05T09:00:00.000Z", ...x });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(ABWESENHEIT_KEY, []);
});

describe("Lot 12 — la porte : le motif du retrait a SON champ", () => {
  it("« Urlaubsantrag » reste dans `grund`, le motif du retrait va dans `zurueckGrund`", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("z-1", { grund: "Urlaubsantrag" }), schreibe });
    const r = await zurueck({ id: "z-1", grund: "  Termin hat sich erledigt " });
    expect(r.ok).toBe(true);
    const [a] = await magazin();
    expect(a.grund, "le motif d'origine n'est jamais écrasé").toBe("Urlaubsantrag");
    expect(a.zurueckGrund).toBe("Termin hat sich erledigt");
    expect(a).toMatchObject({ status: "storniert", zurueckgezogenVon: "Adem Kılıç" });
    const spur = (await verlaufListe("antraege")).filter((e) => e && e.aktion === "antrag_zurueckgezogen");
    expect(spur).toHaveLength(1);
    expect(spur[0].grund, "le Verlauf porte le motif du retrait").toBe("Termin hat sich erledigt");
  });

  it("un Antrag sans `grund` n'en reçoit pas un : rien n'est inventé ni effacé", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("z-2"), schreibe });
    expect((await zurueck({ id: "z-2", grund: "doch nicht" })).ok).toBe(true);
    const [a] = await magazin();
    expect("grund" in a, "aucun grund posé sur la ligne").toBe(false);
    expect(a.zurueckGrund).toBe("doch nicht");
  });

  it("rouvert puis retiré de nouveau : le `grund` d'origine tient toujours", async () => {
    await abwesenheitTor.erfassen({ neu: urlaub("z-3", { grund: "Urlaubsantrag" }), schreibe });
    expect((await zurueck({ id: "z-3", grund: "erst mal nicht" })).ok).toBe(true);
    expect((await abwesenheitTor.entscheiden({ id: "z-3", status: "eingereicht", schreibe })).ok).toBe(true);
    expect((await zurueck({ id: "z-3", grund: "endgültig nicht" })).ok).toBe(true);
    const [a] = await magazin();
    expect([a.grund, a.zurueckGrund]).toEqual(["Urlaubsantrag", "endgültig nicht"]);
  });
});

describe("Lot 12 — les lecteurs : `zurueckGrund`, avec repli pour les retraits d'avant", () => {
  it("`antragGruende` sépare le motif d'origine et le motif du retrait", () => {
    expect(typeof regeln.antragGruende, "le lecteur existe").toBe("function");
    const { antragGruende } = regeln;
    // retrait nouveau : les deux champs
    expect(antragGruende({ grund: "Urlaubsantrag", status: "storniert", zurueckgezogenVon: "A",
      zurueckGrund: "erledigt" })).toEqual({ grund: "Urlaubsantrag", rueckzug: "erledigt" });
    // retrait d'AVANT (le motif est dans `grund`) : l'ancien comportement, la donnée intacte
    const alt = Object.freeze({ grund: "erledigt", status: "storniert", zurueckgezogenVon: "A" });
    expect(antragGruende(alt)).toEqual({ grund: null, rueckzug: "erledigt" });
    // aucune reprise : le grund tel quel
    expect(antragGruende({ grund: "falsch erfasst", status: "storniert" }))
      .toEqual({ grund: "falsch erfasst", rueckzug: null });
    expect(antragGruende({})).toEqual({ grund: null, rueckzug: null });
    expect(antragGruende(null)).toEqual({ grund: null, rueckzug: null });
  });

  it("l'écran Verwaltung (liste des Urlaubsanträge) lit par `antragGruende`", () => {
    expect(VERWALTUNG.includes("antragGruende(a)"), "la carte lit le motif par le lecteur").toBe(true);
    expect(VERWALTUNG.includes("{a.grund && <div className=\"kf-item-g\">💬 {a.grund}</div>}"),
      "plus de lecture brute de `a.grund`").toBe(false);
  });
});

describe("Lot 12 · tour 1 — le retrait ne se lit que s'il est le DERNIER acte", () => {
  it("cas 1 : retrait → « → offen » → genehmigt : plus de « zurückgezogen » sur un Antrag accordé", () => {
    const { antragGruende } = regeln;
    // `entscheiden` pose `entschieden` et n'efface ni zurueckgezogenVon ni zurueckGrund
    const a = Object.freeze({ grund: "Urlaubsantrag", status: "genehmigt", zurueckgezogenVon: "A",
      zurueckgezogenAm: "2026-11-01T10:00:00.000Z", zurueckGrund: "erledigt",
      entschieden: "2026-11-02T10:00:00.000Z" });
    expect(antragGruende(a)).toEqual({ grund: "Urlaubsantrag", rueckzug: null });
    // rouvert seulement (eingereicht) : pas de motif de retrait non plus
    expect(antragGruende({ ...a, status: "eingereicht" })).toEqual({ grund: "Urlaubsantrag", rueckzug: null });
    // retrait → offen → storniert par la Disposition : le grund est celui de la Disposition
    expect(antragGruende({ ...a, status: "storniert", grund: "falsch erfasst",
      entschieden: "2026-11-03T10:00:00.000Z" })).toEqual({ grund: "falsch erfasst", rueckzug: null });
  });

  it("cas 2 : repli d'avant le lot — un motif de Disposition ne passe pas pour un retrait", () => {
    const { antragGruende } = regeln;
    expect(antragGruende(Object.freeze({ grund: "passt", status: "genehmigt", zurueckgezogenVon: "A" })))
      .toEqual({ grund: "passt", rueckzug: null });
    // ancien retrait suivi d'une décision : `grund` est celui de la décision
    expect(antragGruende({ grund: "falsch erfasst", status: "storniert", zurueckgezogenVon: "A",
      zurueckgezogenAm: "2026-11-01T10:00:00.000Z", entschieden: "2026-11-02T10:00:00.000Z" }))
      .toEqual({ grund: "falsch erfasst", rueckzug: null });
    // ancien retrait resté le dernier acte : le repli tient
    expect(antragGruende({ grund: "erledigt", status: "storniert", zurueckgezogenVon: "A",
      zurueckgezogenAm: "2026-11-02T10:00:00.000Z", entschieden: "2026-11-01T10:00:00.000Z" }))
      .toEqual({ grund: null, rueckzug: "erledigt" });
  });
});
