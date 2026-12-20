// ============================================================
//  M3 c3ox (29.11.2026) — LE JOUR D'UNE KENNUNG NEUVE (NK-…, AM-…) EST CELUI
//  DE BERLIN, ET AUCUNE KENNUNG NE SE DOUBLE À LA BASCULE.
//
//  Hier : `am.slice(0, 10)`, le jour UTC. Une NK saisie à 00:30 à Berlin le
//  29.11 recevait `NK-20261128-…`, alors que sa date affichée dit 29.11.
//
//  CE QUE LE BANC TIENT :
//   · hiver 00:30, été 01:30, la bascule du 25.10, un instant sans fuseau
//     (lu en UTC), un jour seul (inchangé), un illisible (l'ancien calcul) ;
//   · L'UNICITÉ À LA BASCULE : un registre qui porte déjà des Kennungen de
//     l'ANCIEN format (jour UTC), dont une au même préfixe-jour que les
//     neuves ; on en fait naître d'autres de part et d'autre de minuit ;
//     aucune ne se double. Le suffixe est le rang dans le registre ENTIER
//     (NK) ou le numéro d'une suite SANS jour (AM, serveur ou repli) : il ne
//     dépend pas du préfixe.
//   · aucune Kennung existante n'est réécrite.
//
//  DONNÉES INVENTÉES. Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as REG, NK_KEY } from "../nichtkonformitaeten.js";
import { auditMappeRepository as AM, AUDIT_MAPPE_KEY, mappeLaufBoden } from "../../../data/repositories/auditMappe.js";
import { _nummernTuerFuerBank } from "../../serverNummer.js";

const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
let lauf = 0;
const nk = (jetzt, titel = `Fall ${++lauf}`) => REG.erfassen({
  herkunft: "kontrolle", herkunftRef: `KON-${lauf}`, ziel: ZIEL, titel, beschreibung: "Muster", jetzt,
});
const nkId = async (jetzt) => { const r = await nk(jetzt); expect(r.art, JSON.stringify(r)).toBe("erfasst"); return r.nichtkonformitaet.id; };
const amId = async (jetzt) => { const r = await AM.anlegen({ titel: `Mappe ${++lauf}`, jetzt }); expect(r.art, JSON.stringify(r)).toBe("angelegt"); return r.mappe.id; };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Gerda Muster", drole: "chefin" });
});
afterEach(() => { _nummernTuerFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

// ------------------------------------------------------------
describe("NK · le jour de Berlin dans la Kennung neuve", () => {
  it("hiver : 00:30 à Berlin le 29.11 (= 23:30Z le 28.11) → NK-20261129", async () => {
    expect(await nkId("2026-11-28T23:30:00.000Z")).toBe("NK-20261129-0001");
  });
  it("été : 01:30 à Berlin le 15.07 (= 23:30Z le 14.07) → NK-20260715", async () => {
    expect(await nkId("2026-07-14T23:30:00.000Z")).toBe("NK-20260715-0001");
  });
  it("bascule du 25.10 : 00:30 CEST, 23:30 CET, puis minuit CET", async () => {
    expect(await nkId("2026-10-24T21:59:00.000Z")).toBe("NK-20261024-0001");   // 24.10 23:59 CEST
    expect(await nkId("2026-10-24T22:30:00.000Z")).toBe("NK-20261025-0002");   // 25.10 00:30 CEST
    expect(await nkId("2026-10-25T22:30:00.000Z")).toBe("NK-20261025-0003");   // 25.10 23:30 CET (jour de 25 h)
    expect(await nkId("2026-10-25T23:00:00.000Z")).toBe("NK-20261026-0004");   // 26.10 00:00 CET
  });
  it("un instant SANS fuseau se lit en UTC", async () => {
    expect(await nkId("2026-11-28T23:30:00")).toBe("NK-20261129-0001");
    expect(await nkId("2026-11-28T12:00")).toBe("NK-20261128-0002");
  });
  it("un jour seul reste ce jour", async () => {
    expect(await nkId("2026-11-20")).toBe("NK-20261120-0001");
  });
  it("un illisible : le calcul d'hier, à l'octet", async () => {
    expect(await nkId("kaputt")).toBe("NK-kaputt-0001");
    expect(await nkId("2026-13-45T25:99:00Z")).toBe("NK-20261345-0002");
  });
  it("la date affichée et la Kennung disent le même jour", async () => {
    const r = await nk("2026-11-28T23:30:00.000Z");
    expect(r.nichtkonformitaet.erfasstAm, "l'instant gardé ne change pas").toBe("2026-11-28T23:30:00.000Z");
    expect(r.nichtkonformitaet.id.slice(3, 11)).toBe("20261129");
  });
});

// ------------------------------------------------------------
describe("NK · L'UNICITÉ À LA BASCULE (ancien format au même préfixe-jour)", () => {
  it("un registre d'hier (jour UTC) + des naissances autour de minuit : aucune Kennung doublée, aucune réécrite", async () => {
    // Ce que l'ANCIEN code a gravé : la n° 5, née le 28.11 à 23:30Z (= 29.11 00:30 à
    // Berlin), porte le jour UTC « 20261128 ».
    const alt = [1, 2, 3, 4].map((i) => ({ id: `NK-2026112${i}-000${i}`, erfasstAm: `2026-11-2${i}T10:00:00.000Z`, titel: `Alt ${i}`, massnahmen: [] }));
    alt.push({ id: "NK-20261128-0005", erfasstAm: "2026-11-28T23:30:00.000Z", titel: "Alt 5", massnahmen: [] });
    await sSet(NK_KEY, alt);

    // Le scénario clé : une NK neuve le 28.11 à 23:10 À BERLIN (= 22:10Z) porte le
    // même préfixe « 20261128 » que la n° 5 d'hier. Son rang est 6, pas 5.
    expect(await nkId("2026-11-28T22:10:00.000Z")).toBe("NK-20261128-0006");

    // Puis une naissance toutes les 10 minutes, de 21:00Z le 28.11 à 02:00Z le 29.11.
    const neu = [];
    for (let ms = Date.parse("2026-11-28T21:00:00Z"); ms <= Date.parse("2026-11-29T02:00:00Z"); ms += 10 * 60 * 1000) {
      neu.push(await nkId(new Date(ms).toISOString()));
    }
    const alle = (await sGet(NK_KEY, [])).map((n) => n.id);
    expect(alle).toHaveLength(5 + 1 + neu.length);
    expect(new Set(alle).size, "aucune Kennung doublée").toBe(alle.length);
    const suffixe = alle.map((id) => id.slice(-4));
    expect(new Set(suffixe).size, "le rang est global : aucun rang doublé, quel que soit le jour").toBe(alle.length);
    expect(alle.slice(0, 5), "les Kennungen d'hier ne sont pas réécrites").toEqual(alt.map((n) => n.id));
    expect(neu.filter((id) => id.startsWith("NK-20261128-")).length, "des neuves partagent le préfixe de la n° 5").toBeGreaterThan(0);
    expect(neu[neu.length - 1]).toBe(`NK-20261129-${String(alle.length).padStart(4, "0")}`);
  });
});

// ------------------------------------------------------------
describe("AM · le jour de Berlin dans la Kennung neuve (repli local, interrupteur AUS)", () => {
  it("hiver, été, bascule, sans fuseau, jour seul, illisible", async () => {
    expect(await amId("2026-11-28T23:30:00.000Z")).toBe("AM-20261129-0001");
    expect(await amId("2026-07-14T23:30:00.000Z")).toBe("AM-20260715-0002");
    expect(await amId("2026-10-24T22:30:00.000Z")).toBe("AM-20261025-0003");
    expect(await amId("2026-10-25T22:30:00.000Z")).toBe("AM-20261025-0004");
    expect(await amId("2026-10-25T23:00:00.000Z")).toBe("AM-20261026-0005");
    expect(await amId("2026-11-28T23:30:00")).toBe("AM-20261129-0006");
    expect(await amId("2026-11-20")).toBe("AM-20261120-0007");
    expect(await amId("kaputt")).toBe("AM-kaputt-0008");
  });
});

describe("AM · L'UNICITÉ À LA BASCULE, serveur EIN et repli AUS", () => {
  const altMappen = () => [
    { id: "AM-20261127-0001", titel: "Alt 1", angelegtAm: "2026-11-27T10:00:00.000Z", version: 1, versionen: [] },
    { id: "AM-20261128-0002", titel: "Alt 2", angelegtAm: "2026-11-28T23:30:00.000Z", version: 1, versionen: [] },   // ancien code : 29.11 00:30 à Berlin, jour UTC
  ];
  const pruefen = async (neu) => {
    const alle = (await sGet(AUDIT_MAPPE_KEY, [])).map((m) => m.id);
    expect(new Set(alle).size, "aucune Kennung doublée").toBe(alle.length);
    expect(new Set(alle.map((id) => id.slice(-4))).size, "aucun numéro doublé").toBe(alle.length);
    expect(alle.slice(0, 2), "les Kennungen d'hier ne sont pas réécrites").toEqual(altMappen().map((m) => m.id));
    expect(neu[0], "même préfixe que la n° 2 d'hier, numéro suivant").toBe("AM-20261128-0003");
    expect(mappeLaufBoden((await sGet(AUDIT_MAPPE_KEY, []))), "le plancher lit le numéro, pas le jour").toBe(alle.length);
  };
  const geburten = async () => {
    const neu = [await amId("2026-11-28T22:10:00.000Z")];   // 28.11 23:10 à Berlin : préfixe « 20261128 »
    for (let ms = Date.parse("2026-11-28T21:00:00Z"); ms <= Date.parse("2026-11-29T02:00:00Z"); ms += 20 * 60 * 1000) neu.push(await amId(new Date(ms).toISOString()));
    return neu;
  };

  it("repli local (AUS) : longueur + 1, aucun doublon", async () => {
    await sSet(AUDIT_MAPPE_KEY, altMappen());
    await pruefen(await geburten());
  });

  it("serveur EIN : la suite unique de nummer_ziehen (zone vide, aucun jour), aucun doublon", async () => {
    // Le serveur tel que 20261111107000 le pose : greatest(stand, boden) + 1, zone '' — le jour n'entre pas.
    let stand = 0; const zonen = new Set();
    _nummernTuerFuerBank({ an: () => true, rpc: async (name, a) => {
      zonen.add(a.p_bereich); stand = Math.max(stand, a.p_boden) + 1; return { ok: true, nummer: stand, wiederholt: false };
    } });
    await sSet(AUDIT_MAPPE_KEY, altMappen());
    await pruefen(await geburten());
    expect([...zonen], "le serveur ne reçoit aucun jour").toEqual([""]);
  });
});
