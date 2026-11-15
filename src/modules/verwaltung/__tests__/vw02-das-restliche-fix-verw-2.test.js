// ============================================================
//  VW-02 (train 41, couloir C9) — LE RESTE DE fix-verw-2.
//
//  Source : m2/fix-verw-2-1111 @bfbfabd15b. Cinq modules neufs, cinq
//  interrupteurs, tous AUS au départ :
//
//   ① AV-08 — le nom masqué d'un type médical n'est plus réécrit dans le
//     registre. AUS : la copie masquée repart telle quelle (le vrai nom est
//     perdu, c'est le défaut d'aujourd'hui). AN : le vrai nom revient et le
//     drapeau « maskiert » part.
//   ② AV-16 — DÉJÀ POSÉ DANS LE GEL, par un ordre POSTÉRIEUR à l'audit M2
//     (019-F1/F2 + K3-FIX-BEISEITE, 29-30.10.2026) : le « × » des Stammdaten
//     est `disabled={!maDarf||!personalaktenDarf}` avec
//     `personalaktenDarf = darfSchreiben("verwaltung", …)`, c'est-à-dire la
//     porte elle-même. Rien n'est reposé ici — deux juges pour un geste, c'est
//     précisément le défaut qu'AV-16 dénonce. Ce banc se contente de TENIR
//     l'acquis : si quelqu'un rouvre le bouton au Teamleiter, il devient rouge.
//   ③ AV-22 — une pièce Pflicht passée à « geprueft » sonne chez
//     l'Einsatzleitung ET chez le Lohn, sans jamais nommer le type
//     (Art. 9 DSGVO). AUS : aucune cloche neuve.
//   ④ AV-23 — la cloche d'échéance à J-7 et moins passe en « hoch » ;
//     J-30 et J-14 restent « wichtig ». AUS : rien ne bouge.
//
//  Personnes FICTIVES. Aucune lecture de staging ni de prod.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({
  ...(await orig()),
  schalterAn: (k) => SCHALTER[k] === "an",
})); import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; schalterLeserSetzen(() => SCHALTER); /* 15.11.2026 · VERLAUF n°4 : le module lit désormais le drapeau par le LECTEUR PUR de lib/schalterKarte.js (t40-regel-graph-rein). Dans l app, backendFlag.js pose ce lecteur ; ici, c est ce banc qui le pose, sur SA source, inchangée. La doublure de backendFlag reste pour les autres modules de ce banc. */

const alles = (an) => {
  for (const k of Object.keys(SCHALTER)) delete SCHALTER[k];
  if (!an) return;
  SCHALTER["verwaltung:medizin_name_bewahren"] = "an";
  SCHALTER["verwaltung:pflicht_freigabe_glocke"] = "an";
  SCHALTER["verwaltung:ablauf_j7_hoch"] = "an";
  SCHALTER["verwaltung:papierkorb_spur"] = "an";
  SCHALTER["verwaltung:psa_zweite_lieferung"] = "an";
};

beforeEach(() => alles(false));

// ---------------------------------------------------------------- ① AV-08
describe("① AV-08 : le nom masqué ne repart pas dans le registre", () => {
  it("AUS : la copie masquée ressort telle quelle — le vrai nom reste perdu", async () => {
    const { merkeOriginal, entmaskiert } = await import("../medizinOriginal.js");
    const echt = { id: "t1", name: "Höhentauglichkeit G41" };
    const maske = merkeOriginal({ id: "t1", name: "Pflichtuntersuchung", maskiert: true }, echt);
    expect(entmaskiert(maske)).toBe(maske);
    expect(entmaskiert(maske).name).toBe("Pflichtuntersuchung");
  });

  it("AN : le vrai nom revient et le drapeau part", async () => {
    alles(true);
    const { merkeOriginal, entmaskiert } = await import("../medizinOriginal.js");
    const echt = { id: "t1", name: "Höhentauglichkeit G41", stufe: 2 };
    const maske = merkeOriginal({ id: "t1", name: "Pflichtuntersuchung", stufe: 2, maskiert: true }, echt);
    const raus = entmaskiert(maske);
    expect(raus.name).toBe("Höhentauglichkeit G41");
    expect(raus.stufe).toBe(2);
    expect("maskiert" in raus).toBe(false);
  });

  it("AN : un type NON masqué ressort au même octet (même objet)", async () => {
    alles(true);
    const { entmaskiert } = await import("../medizinOriginal.js");
    const t = { id: "t2", name: "Ersthelfer" };
    expect(entmaskiert(t)).toBe(t);
    expect(entmaskiert(null)).toBe(null);
  });

  it("AN sans original connu : le drapeau part, le nom masqué reste — rien n'est inventé", async () => {
    alles(true);
    const { entmaskiert } = await import("../medizinOriginal.js");
    const raus = entmaskiert({ id: "t3", name: "Pflichtuntersuchung", maskiert: true });
    expect(raus.name).toBe("Pflichtuntersuchung");
    expect("maskiert" in raus).toBe(false);
  });
});

// ---------------------------------------------------------------- ② AV-16
describe("② AV-16 : la porte du retrait est DÉJÀ la bonne — on tient l'acquis", () => {
  it("le juge du retrait est darfSchreiben(verwaltung) : Verwaltung oui, Teamleiter non", async () => {
    const { darfPersonalakte } = await import("../../stammdaten/stammSchirm.js");
    expect(darfPersonalakte("verwaltung")).toBe(true);
    expect(darfPersonalakte("chefin")).toBe(true);
    expect(darfPersonalakte("teamleiter")).toBe(false);
  });

  it("le bouton « × » lit bien ce juge, et pas seulement mitarbeiter.write", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../../stammdaten/StammdatenSchirm.jsx", import.meta.url), "utf8");
    const zeile = src.split("\n").find((l) => l.includes('data-anker="verwaltung-stamm-mitarbeiter-entfernen"'));
    expect(zeile, "la ligne du bouton « × » des Stammdaten").toBeTruthy();
    expect(zeile).toContain("!personalaktenDarf");
    expect(src).toContain('const personalaktenDarf=darfSchreiben("verwaltung",drole,schreibRechte)');
  });

  it("stammGruppeDarf(mitarbeiter) SEUL laisserait passer le Teamleiter — d'où la seconde garde", async () => {
    const { stammGruppeDarf } = await import("../../../lib/roles.js");
    expect(stammGruppeDarf("mitarbeiter", "teamleiter")).toBe(true);
  });
});

// ---------------------------------------------------------------- ③ AV-22
describe("③ AV-22 : la pièce Pflicht contrôlée prévient la dispo et la paie", () => {
  const alt = { id: "d9", mitarbeiterId: "ma-7", typId: "tp-1", pruefung: { status: "unklar" } };
  const typ = { id: "tp-1", pflicht: true, name: "Führerschein C" };

  it("AUS : aucune cloche neuve", async () => {
    const { freigabeMeldungen } = await import("../freigabeMelden.js");
    expect(freigabeMeldungen({ alt, status: "geprueft", typ, maName: "Testperson A" })).toEqual([]);
  });

  it("AN : deux cloches, Einsatzleitung et Lohn, id déterministe", async () => {
    alles(true);
    const { freigabeMeldungen } = await import("../freigabeMelden.js");
    const l = freigabeMeldungen({ alt, status: "geprueft", typ, maName: "Testperson A" });
    expect(l.map((n) => n.an)).toEqual(["dispo:einsatzleiter", "dispo:lohn"]);
    expect(l.map((n) => n.id)).toEqual(["dok-freigabe:d9:dispo:einsatzleiter", "dok-freigabe:d9:dispo:lohn"]);
    expect(freigabeMeldungen({ alt, status: "geprueft", typ, maName: "Testperson A" }).map((n) => n.id)).toEqual(l.map((n) => n.id));
  });

  it("AN : la cloche ne nomme JAMAIS le type (Art. 9 DSGVO)", async () => {
    alles(true);
    const { freigabeMeldungen } = await import("../freigabeMelden.js");
    const l = freigabeMeldungen({ alt, status: "geprueft", typ, maName: "Testperson A" });
    for (const n of l) expect(JSON.stringify(n)).not.toContain("Führerschein");
  });

  it("AN : rien hors du PASSAGE vers geprueft d'une pièce Pflicht", async () => {
    alles(true);
    const { freigabeMeldungen } = await import("../freigabeMelden.js");
    expect(freigabeMeldungen({ alt, status: "unklar", typ })).toEqual([]);
    expect(freigabeMeldungen({ alt, status: "geprueft", typ: { ...typ, pflicht: false } })).toEqual([]);
    expect(freigabeMeldungen({ alt: { ...alt, pruefung: { status: "geprueft" } }, status: "geprueft", typ })).toEqual([]);
    expect(freigabeMeldungen({ alt: { id: "d9" }, status: "geprueft", typ })).toEqual([]);
    expect(freigabeMeldungen({})).toEqual([]);
  });
});

// ---------------------------------------------------------------- ④ AV-23
describe("④ AV-23 : J-7 sonne « hoch », J-30 reste « wichtig »", () => {
  const lot = () => ([
    { id: "ablauf:d1:30", typ: "dokument_ablauf", prioritaet: "wichtig" },
    { id: "ablauf:d2:14", typ: "dokument_ablauf", prioritaet: "wichtig" },
    { id: "ablauf:d3:7", typ: "dokument_ablauf", prioritaet: "wichtig" },
    { id: "ablauf:d4:0", typ: "dokument_ablauf", prioritaet: "hoch" },
    { id: "ablauf:d5:3", typ: "dokument_ablauf", prioritaet: "normal" },
    { id: "andere:x:3", typ: "dokument_freigegeben", prioritaet: "wichtig" },
  ]);

  it("AUS : le lot ressort octet pour octet", async () => {
    const { ablaufPrioritaetSetzen } = await import("../ablaufPrioritaet.js");
    expect(ablaufPrioritaetSetzen(lot())).toEqual(lot());
  });

  it("AN : seuls les paliers ≤ 7 des cloches d'échéance « wichtig » montent", async () => {
    alles(true);
    const { ablaufPrioritaetSetzen } = await import("../ablaufPrioritaet.js");
    expect(ablaufPrioritaetSetzen(lot()).map((n) => n.prioritaet))
      .toEqual(["wichtig", "wichtig", "hoch", "hoch", "normal", "wichtig"]);
  });

  it("AN : le palier se lit dans l'id, et un id sans palier ne bouge pas", async () => {
    alles(true);
    const { ablaufStufeAusId, ablaufPrioritaetSetzen } = await import("../ablaufPrioritaet.js");
    expect(ablaufStufeAusId("ablauf:d1:30")).toBe(30);
    expect(ablaufStufeAusId("ablauf:d1:spaet")).toBe(null);
    expect(ablaufStufeAusId(null)).toBe(null);
    expect(ablaufPrioritaetSetzen([{ id: "ablauf:d1:spaet", typ: "dokument_ablauf", prioritaet: "wichtig" }])[0].prioritaet).toBe("wichtig");
    expect(ablaufPrioritaetSetzen(null)).toBe(null);
  });

  it("le poseur EN PLACE (celui que repository.js appelle) fait la meme chose, sur le meme tableau", async () => {
    const { ablaufPrioritaetImLot } = await import("../ablaufPrioritaet.js");
    const l = lot();
    expect(ablaufPrioritaetImLot(l)).toBe(l);
    expect(l.map((n) => n.prioritaet)).toEqual(lot().map((n) => n.prioritaet));   // AUS : rien ne bouge
    alles(true);
    const { ablaufPrioritaetImLot: imLotAn } = await import("../ablaufPrioritaet.js");
    const m = lot();
    expect(imLotAn(m)).toBe(m);
    expect(m.map((n) => n.prioritaet)).toEqual(["wichtig", "wichtig", "hoch", "hoch", "normal", "wichtig"]);
    expect(imLotAn(null)).toBe(null);
  });
});

// ---------------------------------------------------------------- ⑤ AV-19
describe("⑤ AV-19 : la pièce retirée garde son motif et son auteur", () => {
  it("AUS : rien n'est posé sur la pièce, rien n'est ajouté à la ligne", async () => {
    const { papierkorbSpur, papierkorbZusatz } = await import("../papierkorbSpur.js");
    expect(papierkorbSpur("Testperson B", "abgelaufen")).toBe(null);
    expect(papierkorbZusatz({ geloeschtVon: "Testperson B", geloeschtGrund: "abgelaufen" })).toBe("");
  });

  it("AN : les deux champs sont posés et la ligne les montre", async () => {
    alles(true);
    const { papierkorbSpur, papierkorbZusatz } = await import("../papierkorbSpur.js");
    expect(papierkorbSpur("Testperson B", "abgelaufen")).toEqual({ geloeschtVon: "Testperson B", geloeschtGrund: "abgelaufen" });
    expect(papierkorbZusatz({ geloeschtVon: "Testperson B", geloeschtGrund: "abgelaufen" }, "durch"))
      .toBe(" · durch Testperson B · abgelaufen");
  });

  it("AN : ni auteur ni motif connus — rien n'est posé, rien n'est ajouté", async () => {
    alles(true);
    const { papierkorbSpur, papierkorbZusatz } = await import("../papierkorbSpur.js");
    expect(papierkorbSpur(null, "")).toBe(null);
    expect(papierkorbSpur("  ", "  ")).toBe(null);
    expect(papierkorbZusatz({})).toBe("");
    expect(papierkorbZusatz(null)).toBe("");
  });

  it("AN : un seul des deux suffit", async () => {
    alles(true);
    const { papierkorbSpur, papierkorbZusatz } = await import("../papierkorbSpur.js");
    expect(papierkorbSpur("Testperson B", null)).toEqual({ geloeschtVon: "Testperson B", geloeschtGrund: null });
    expect(papierkorbZusatz({ geloeschtGrund: "abgelaufen" })).toBe(" · abgelaufen");
  });
});

// ---------------------------------------------------------------- ⑥ AV-20
describe("⑥ AV-20 : la seconde livraison se signale, elle ne se rebooke pas", () => {
  const schon = { id: "b1", status: "geliefert", kostenId: "k1" };

  it("AUS : la sortie est l'objet reçu, au même octet, et le chemin dual écrit comme avant", async () => {
    const { schonGeliefertMarkieren, darfKostenBuchen } = await import("../psaZweiteLieferung.js");
    expect(schonGeliefertMarkieren(schon)).toBe(schon);
    expect(darfKostenBuchen({ kostenId: "k1", schonGeliefert: true })).toBe(true);
  });

  it("AN : le drapeau est posé et le chemin dual s'abstient", async () => {
    alles(true);
    const { schonGeliefertMarkieren, darfKostenBuchen } = await import("../psaZweiteLieferung.js");
    const r = schonGeliefertMarkieren(schon);
    expect(r.schonGeliefert).toBe(true);
    expect(r.id).toBe("b1");
    expect(schon.schonGeliefert).toBe(undefined);   // l'objet d'origine n'est pas touché
    expect(darfKostenBuchen(r)).toBe(false);
    expect(darfKostenBuchen({ kostenId: "k1" })).toBe(true);
  });

  it("AN : rien à marquer, rien n'est inventé", async () => {
    alles(true);
    const { schonGeliefertMarkieren } = await import("../psaZweiteLieferung.js");
    expect(schonGeliefertMarkieren(null)).toBe(null);
    expect(schonGeliefertMarkieren(undefined)).toBe(undefined);
  });
});
