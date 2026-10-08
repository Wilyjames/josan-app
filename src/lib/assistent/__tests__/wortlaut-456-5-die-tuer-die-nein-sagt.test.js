// ============================================================
//  BANC · Wortlaut 456 ⑤ (08.10.2026) — « une porte qui refuse sans lever
//  compte comme refus, jamais comme « durch » ».
//
//  Mesuré dans l'hôte : `veilleSetzen` rend `{ ok:false, refus:"speicher_stumm" }`
//  et `ketteStarten` `{ ok:false, refus:"unbekannte_kette" }` sans lever. Le
//  livre des ordres les comptait « durch » et soldait l'ordre « erledigt ».
//  Ce banc joue les trois formes d'un refus rendu, la chaîne qui s'arrête,
//  le livre de l'appareil, et le retour en arrière.
// ============================================================
import { describe, it, expect } from "vitest";
import { TUER } from "../auftragKatalog.js";
import {
  auftragAusfuehren, rueckgaengigAusfuehren, tuerAntwortRefus,
  SCHRITT_STAND, LAUF_REFUS,
} from "../auftragLauf.js";
import { auftraegeLesen, STAND } from "../auftraege.js";

const JETZT = "2026-10-08T09:00:00.000Z";
const AKTEUR = { name: "Banc Person", rolle: "chefin" };
const speicher = () => { let w = "[]"; return { getItem: () => w, setItem: (_k, v) => { w = v; } }; };

const kette = {
  id: "banc-456", titel: "Wache und Weg", stufe: "ausfuehren",
  schritte: [
    { porte: TUER.VEILLE, args: { text: "x" }, text: "Wache setzen" },
    { porte: TUER.GEH_ZU, args: { ziel: "plan" }, text: "Zum Plan" },
  ],
};

describe("UNITÉ · tuerAntwortRefus lit les trois formes d'un refus rendu", () => {
  it("false, { ok:false }, et un refus sans ok:true sont des refus", () => {
    expect(tuerAntwortRefus(false)).toBe(LAUF_REFUS.tuer_nein);
    expect(tuerAntwortRefus({ ok: false })).toBe(LAUF_REFUS.tuer_nein);
    expect(tuerAntwortRefus({ refus: "speicher_stumm" })).toEqual({ code: "speicher_stumm", text: LAUF_REFUS.tuer_nein.text });
    expect(tuerAntwortRefus({ ok: false, refus: { code: "x", text: "Weil." } })).toEqual({ code: "x", text: "Weil." });
  });
  it("un passage reste un passage : undefined, null, un objet ok, un id", () => {
    expect(tuerAntwortRefus(undefined)).toBe(null);
    expect(tuerAntwortRefus(null)).toBe(null);
    expect(tuerAntwortRefus({ ok: true, wache: "w1" })).toBe(null);
    expect(tuerAntwortRefus({ id: "n-1" })).toBe(null);
    expect(tuerAntwortRefus({ ok: true, refus: null })).toBe(null);
    expect(tuerAntwortRefus("n-1")).toBe(null);
  });
});

describe("CHAÎNE · la porte qui dit non sans lever arrête l'ordre", () => {
  it("le compte rendu dit « gescheitert » avec le motif, la suite « nicht versucht », le livre « gescheitert »", async () => {
    const rufe = [];
    const tueren = {
      [TUER.VEILLE]: async () => { rufe.push("veille"); return { ok: false, refus: "speicher_stumm" }; },
      [TUER.GEH_ZU]: async () => { rufe.push("geh"); return { ok: true }; },
      [TUER.LOG]: async () => ({ id: "l" }),
    };
    const sp = speicher();
    const lauf = await auftragAusfuehren(kette, { akteur: AKTEUR, tueren, speicher: sp, jetzt: JETZT });
    expect(lauf.ok).toBe(false);
    expect(lauf.bericht[0].stand).toBe(SCHRITT_STAND.GESCHEITERT);
    expect(lauf.bericht[0].refus.code).toBe("speicher_stumm");
    expect(lauf.bericht[1].stand).toBe(SCHRITT_STAND.NICHT_VERSUCHT);
    expect(rufe).toEqual(["veille"]);
    //  Le refus n'est pas dans ce qui se défait : rien n'est passé.
    expect(lauf.rueckgaengig).toEqual([]);
    const e = auftraegeLesen(sp)[0];
    expect(e.stand).toBe(STAND.GESCHEITERT);
    expect(e.grund).toBe(LAUF_REFUS.tuer_nein.text);
  });
  it("le motif d'un refus objet est celui de la porte, mot pour mot", async () => {
    const tueren = {
      [TUER.VEILLE]: async () => ({ ok: false, refus: { code: "ohne_art", text: "Ohne Art keine Wache." } }),
      [TUER.GEH_ZU]: async () => ({ ok: true }),
    };
    const sp = speicher();
    const lauf = await auftragAusfuehren(kette, { akteur: AKTEUR, tueren, speicher: sp, jetzt: JETZT });
    expect(lauf.bericht[0].refus).toEqual({ code: "ohne_art", text: "Ohne Art keine Wache." });
    expect(auftraegeLesen(sp)[0].grund).toBe("Ohne Art keine Wache.");
  });
  it("deux portes qui passent restent « durch », et l'ordre se solde « erledigt »", async () => {
    const tueren = {
      [TUER.VEILLE]: async () => ({ ok: true, wache: "w1" }),
      [TUER.GEH_ZU]: async () => undefined,
    };
    const sp = speicher();
    const lauf = await auftragAusfuehren(kette, { akteur: AKTEUR, tueren, speicher: sp, jetzt: JETZT });
    expect(lauf.ok).toBe(true);
    expect(lauf.bericht.map((b) => b.stand)).toEqual([SCHRITT_STAND.DURCH, SCHRITT_STAND.DURCH]);
    expect(auftraegeLesen(sp)[0].stand).toBe(STAND.ERLEDIGT);
  });
});

describe("CHAÎNE · le retour en arrière suit la même règle", () => {
  it("un widerruf refusé sans lever est « gescheitert », et ok tombe", async () => {
    const lauf = { rueckgaengig: [{ porte: TUER.VEILLE, args: { wache: "w1" }, text: "Wache setzen" }] };
    const r = await rueckgaengigAusfuehren(lauf, { tueren: { veilleZuruecknehmen: async () => ({ ok: false, refus: "nicht_gefunden" }) } });
    expect(r.ok).toBe(false);
    expect(r.bericht[0].stand).toBe(SCHRITT_STAND.GESCHEITERT);
    expect(r.bericht[0].refus.code).toBe("nicht_gefunden");
  });
});
