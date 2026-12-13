// ============================================================
//  Z1 · REVUE D'INTÉGRATION 13.12 — ARBITRAGE (1) : « Ausnahmen 253 h » contre « Beauftragt 68 h » (clé zwilling:leitstand_voll_1213).
//  Les heures d'une exception venaient de TOUTE la file : le forfait (geschätzt) ou les heures portées d'un fait daté
//  d'une autre semaine, ou sans date, s'additionnaient sans borne. Désormais elles se limitent à la fenêtre affichée —
//  la même que « beauftragt » ({ montag, bis } du curseur ; Nächste Woche : la semaine entière). Un fait hors fenêtre
//  reste compté comme Fall, sans heure. Les heures du plan viennent déjà des Schichten de la fenêtre.
//  Témoin : sans fenêtre (l'appel d'hier), le cumul sans borne reparaît.
// ============================================================
import { describe, it, expect } from "vitest";
import { ausnahmen, zustandKacheln, zeitraumFenster, fallTag, fensterPruefer, ausnahmenDeckel } from "../leitstand/ausnahmen.js";
import { leitstandRechnen } from "../leitstandPremium/modell.js";
import { STUNDEN_JE_FALL } from "../etape4/profilRegelkreis.js";

const HEUTE = "2026-12-13";   // dimanche : la semaine du 07.12
const A = { view: "dokumente" };
const H = STUNDEN_JE_FALL.pflicht_vor_einsatz;
const pflicht = (tag, extra = {}) => ({ id: `p-${tag}-${Math.random()}`, regel: "pflicht_vor_einsatz", text: "Pflicht nicht gedeckt vor dem Einsatz", tag, aktion: A, ...extra });

describe("le jour d'un fait et la fenêtre", () => {
  it("tag, sinon beginn, sinon frist, sinon seit ; sans date : null", () => {
    expect(fallTag({ tag: "2026-12-08" })).toBe("2026-12-08");
    expect(fallTag({ beginn: "2026-12-09T06:00:00Z" })).toBe("2026-12-09");
    expect(fallTag({ frist: "2026-12-10" })).toBe("2026-12-10");
    expect(fallTag({ seit: "2026-12-11 08:00" })).toBe("2026-12-11");
    expect(fallTag({ tag: 3 })).toBeNull();
    expect(fallTag({})).toBeNull();
  });
  it("Diese Woche : lundi → aujourd'hui ; Vorwoche : la semaine passée ; Nächste Woche : les sept jours", () => {
    const w = fensterPruefer(zeitraumFenster("woche", HEUTE));
    expect([w({ tag: "2026-12-07" }), w({ tag: "2026-12-13" }), w({ tag: "2026-12-06" }), w({ tag: "2026-12-14" })]).toEqual([true, true, false, false]);
    const v = fensterPruefer(zeitraumFenster("vorwoche", HEUTE));
    expect([v({ tag: "2026-11-30" }), v({ tag: "2026-12-06" }), v({ tag: "2026-12-07" })]).toEqual([true, true, false]);
    const n = fensterPruefer(zeitraumFenster("naechste", HEUTE));
    expect([n({ tag: "2026-12-14" }), n({ tag: "2026-12-20" }), n({ tag: "2026-12-21" })]).toEqual([true, true, false]);
    expect(fensterPruefer(null)).toBeNull();
  });
});

describe("les heures d'une exception : seulement dans la fenêtre", () => {
  // 21 faits « Pflicht », comme sur la scène : 3 dans la semaine, 18 sur les semaines suivantes
  const tage = ["2026-12-08", "2026-12-10", "2026-12-12", ...Array.from({ length: 18 }, (_, i) => `2026-12-${String(14 + (i % 14)).padStart(2, "0")}`)];
  const faelle = tage.map((t) => pflicht(t));
  it("forfait : 3 faits de la semaine comptent leurs heures, les 21 restent comptés comme Fälle", () => {
    const [a] = ausnahmen(faelle, { fenster: zeitraumFenster("woche", HEUTE) });
    expect(a.faelle).toBe(21);
    expect(a.stunden).toBe(3 * H);
    expect(a.stundenArt).toBe("geschaetzt");
  });
  it("témoin : sans fenêtre (l'appel d'hier), le cumul sans borne reparaît", () => {
    expect(ausnahmen(faelle)[0].stunden).toBe(21 * H);
  });
  it("heures portées par le fait : hors fenêtre, pas comptées ; sans date, pas comptées", () => {
    const f = [pflicht("2026-12-09", { stunden: 7.5 }), pflicht("2026-11-20", { stunden: 40 }), { ...pflicht(null, { stunden: 99 }), tag: null }];
    const [a] = ausnahmen(f, { fenster: zeitraumFenster("woche", HEUTE) });
    expect(a.stunden).toBe(7.5);
    expect(a.faelle).toBe(3);
  });
  it("aucun fait dans la fenêtre : la règle garde ses Fälle, sans heure ; la tuile dit « ohne Stundenbezug », jamais 0 h", () => {
    const aus = ausnahmen([pflicht("2026-12-20"), pflicht("2026-12-21")], { fenster: zeitraumFenster("woche", HEUTE) });
    expect(aus[0].stunden).toBeNull();
    const k = zustandKacheln({ aus }).find((x) => x.key === "ausnahmen");
    expect(k.wert).toBe("2 Fälle");
    expect(k.unter).toContain("ohne Stundenbezug");
  });
  it("heures du plan (Schicht de la fenêtre reliée par sid) : comptées", () => {
    const einsaetze = [{ sid: "s1", stunden: 8, iso: "2026-12-09", geplant: true }];
    const [a] = ausnahmen([{ ...pflicht(null), tag: null, sid: "s1" }], { einsaetze, fenster: zeitraumFenster("woche", HEUTE) });
    expect(a.stunden).toBe(8);
    expect(a.stundenArt).toBe("plan");
  });
  it("le curseur déplace la borne : Nächste Woche compte les faits du 14 au 20", () => {
    const [a] = ausnahmen(faelle, { fenster: zeitraumFenster("naechste", HEUTE) });
    expect(a.stunden).toBe(tage.filter((t) => t >= "2026-12-14" && t <= "2026-12-20").length * H);
  });
});

describe("le plafond : jamais plus d'heures que la semaine n'en porte (scène : 165 h contre 68 h beauftragt)", () => {
  const kette = (b, g) => ({ glieder: [{ nr: 1, gemessen: b != null, wirksam: b }, { nr: 2, gemessen: g != null, wirksam: g }] });
  it("le plafond : le plus grand de beauftragt et geplant mesurés ; rien de mesuré → pas de plafond", () => {
    expect(ausnahmenDeckel(kette(68, 53))).toBe(68);
    expect(ausnahmenDeckel(kette(40, 53))).toBe(53);
    expect(ausnahmenDeckel(kette(null, null))).toBeNull();
    expect(ausnahmenDeckel(null)).toBeNull();
  });
  const naechste = Array.from({ length: 21 }, (_, i) => pflicht(`2026-12-${String(14 + (i % 7)).padStart(2, "0")}`, { stunden: 7.85 }));
  it("une exception au-delà du plafond : « ≤ » le plafond, ses Fälle intacts", () => {
    const [a] = ausnahmen(naechste, { fenster: zeitraumFenster("naechste", HEUTE), deckel: 68 });
    expect(a.stunden).toBe(68);
    expect(a.gedeckelt).toBe(true);
    expect(a.faelle).toBe(21);
  });
  it("témoin : sans plafond, 165 h pour une semaine de 68 h", () => {
    const [a] = ausnahmen(naechste, { fenster: zeitraumFenster("naechste", HEUTE) });
    expect(a.stunden).toBe(165.7);   // 21 × 7,85 h, arrondi au dixième à chaque ajout
    expect(a.gedeckelt).toBe(false);
  });
  it("sous le plafond : rien ne change", () => {
    const [a] = ausnahmen(naechste.slice(0, 3), { fenster: zeitraumFenster("naechste", HEUTE), deckel: 68 });
    expect(a.stunden).toBe(23.7);
    expect(a.gedeckelt).toBe(false);
  });
  it("la tuile : la somme des exceptions plafonnée aussi, et elle le dit", () => {
    const aus = [{ regel: "a", stunden: 50, faelle: 3 }, { regel: "b", stunden: 40, faelle: 2 }];
    const k = zustandKacheln({ kette: kette(68, 53), aus }).find((x) => x.key === "ausnahmen");
    expect(k.wert).toBe(68);
    expect(k.unter).toBe("2 mit Handlung · höchstens die Stunden der Woche");
    const frei = zustandKacheln({ kette: kette(68, 53), aus: [{ regel: "a", stunden: 20, faelle: 1 }] }).find((x) => x.key === "ausnahmen");
    expect([frei.wert, frei.unter]).toEqual([20, "1 mit Handlung"]);
  });
});

describe("le Leitstand (modèle premium) passe sa fenêtre", () => {
  it("leitstandRechnen : les heures de l'exception ne dépassent pas la fenêtre", () => {
    const faelle = [pflicht("2026-12-08"), pflicht("2026-12-28"), pflicht("2027-01-04")];
    const r = leitstandRechnen({ weeks: [], lnState: null, istState: null, projekte: [], stand: null, soll: null, historie: null }, faelle, HEUTE, "woche");
    const a = r.aus.find((x) => x.regel === "pflicht_vor_einsatz");
    expect(a.faelle).toBe(3);
    expect(a.stunden).toBe(H);
  });
});
