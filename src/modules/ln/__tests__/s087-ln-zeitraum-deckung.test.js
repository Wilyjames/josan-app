// ============================================================
//  S-087 · UN LN COUVRE SA PÉRIODE — MAIS PAS TOUT CE QU'ELLE CONTIENT.
//
//  Le scénario : « LN couvrant 5 jours travaillés, 1 storniert, 1 Ausfall —
//  quelles missions reçoivent la coche ». C'est une question de FRONTIÈRE, et
//  l'écran dit d'ailleurs le contraire de la règle :
//
//      « Beim Akzeptieren wird der LN auf ALLEN Schichten des Zeitraums gesetzt. »
//
//  La règle réelle (`tageImZeitraum`, commentée 508/509) est plus fine : « les
//  jours qui exigent un Nachweis = tous SAUF Storniert ; un Ausfallschicht payé
//  OU non reste dû ». Un Ausfall se justifie — c'est même là que le
//  justificatif compte le plus. Un Storniert n'a jamais eu lieu.
//
//  Le cas dangereux est le storniert AU MILIEU de la période : il est dans
//  [von, bis] et ne doit pourtant pas recevoir la coche. Ces bancs le tiennent.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { lnBaustellenboxen, tageImZeitraum, boxenImZeitraum } from "../management.js";
import { isoDay } from "../../../lib/dates.js";

const MONTAG = new Date(2026, 7, 10);          // lundi 10.08.2026

/** Une semaine à UN bloc de 7 jours : 5 travaillés, 1 storniert, 1 Ausfall. */
function woche({ storniertAm = 2, ausfallAm = 4 } = {}) {
  const b = emptyBlock();
  for (let d = 0; d < 7; d++) {
    b.titles[d] = "S087-BAU";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", status: "Erfolgreich" };
  }
  b.days[storniertAm] = { ...b.days[storniertAm], status: "Storniert" };
  b.days[ausfallAm] = { ...b.days[ausfallAm], status: "Ausfallschicht bezahlt" };
  return { tag: "10.08-16.08.26", monday: MONTAG.toISOString(), blocks: [b] };
}

const iso = (d) => isoDay(new Date(2026, 7, 10 + d));

describe("S-087 · quelles missions reçoivent la coche du LN", () => {
  it("① six jours sur sept — le storniert est le seul exclu", () => {
    const w = woche();
    const tage = tageImZeitraum(w, 0, iso(0), iso(6));
    expect(tage).toHaveLength(6);
    expect(tage, "mardi est storniert").not.toContain(2);
    expect(tage, "jeudi est un Ausfall — il reste dû").toContain(4);
  });

  it("② un storniert AU MILIEU de la période n'est pas couvert pour autant", () => {
    for (const jour of [1, 2, 3, 4, 5]) {
      const t = tageImZeitraum(woche({ storniertAm: jour, ausfallAm: 6 }), 0, iso(0), iso(6));
      expect(t, `storniert le jour ${jour}`).not.toContain(jour);
      expect(t, "et les six autres restent couverts").toHaveLength(6);
    }
  });

  it("③ un Ausfall — payé ou non — reçoit la coche : c'est là qu'il faut un justificatif", () => {
    for (const st of ["Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Ausfallschicht"]) {
      const w = woche();
      w.blocks[0].days[4] = { ...w.blocks[0].days[4], status: st };
      expect(tageImZeitraum(w, 0, iso(0), iso(6)), st).toContain(4);
    }
  });

  it("④ le Zeitraum PROPOSÉ ne s'appuie pas sur des jours stornierts", () => {
    // Storniert le lundi : le von doit démarrer mardi, pas lundi.
    const w = woche({ storniertAm: 0, ausfallAm: 6 });
    const [box] = lnBaustellenboxen(w, {});
    expect(box.zaehlendTage, "lundi ne compte pas").not.toContain(0);
    expect(box.zaehlendTage[0]).toBe(1);
  });

  it("⑤ …et il s'étend jusqu'à l'Ausfall du dernier jour", () => {
    const [box] = lnBaustellenboxen(woche({ storniertAm: 2, ausfallAm: 6 }), {});
    expect(box.zaehlendTage[box.zaehlendTage.length - 1], "dimanche est un Ausfall dû").toBe(6);
  });

  it("⑥ une période PARTIELLE ne couvre que ce qu'elle contient", () => {
    const tage = tageImZeitraum(woche(), 0, iso(0), iso(3));
    expect(tage).toEqual([0, 1, 3]);          // 2 = storniert
  });

  it("⑦ la box se dit « pas entièrement couverte » quand la période est courte", () => {
    const boxen = lnBaustellenboxen(woche(), {});
    const [teil] = boxenImZeitraum(boxen, 0, 3);
    expect(teil.vollGedeckt, "trois jours sur six : ce n'est pas complet").toBe(false);
    const [ganz] = boxenImZeitraum(boxen, 0, 6);
    expect(ganz.vollGedeckt).toBe(true);
  });

  it("⑧ une box entièrement stornierte ne fait signer AUCUN jour", () => {
    const b = emptyBlock();
    for (let d = 0; d < 3; d++) {
      b.titles[d] = "S087-TOT";
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", status: "Storniert" };
    }
    const w = { tag: "10.08-16.08.26", monday: MONTAG.toISOString(), blocks: [b] };
    expect(tageImZeitraum(w, 0, iso(0), iso(6)), "rien à justifier").toEqual([]);
  });
});
