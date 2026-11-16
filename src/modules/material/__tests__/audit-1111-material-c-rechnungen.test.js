// ============================================================
//  TRAIN 41 · MT-03 — AUDIT 1111 · MATERIAL, banc des calculs purs du
//  wagon ba-05-material, pose tel quel.
//  Mesure du 14.11 sur ma tete : 6 cas sur 7 deja VERTS grace au portage
//  MT-01 (C5, D1, D2, D3, D4, D6) ; le septieme, C4, etait ROUGE — c'est
//  la seule ligne de code que ce banc demande (matBereiche.js).
//  Deux etiquettes de personnes du wagon sont devenues neutres (regle du
//  proprietaire) ; aucun cas, aucun nombre, aucune assertion n'a bouge.
//  Origine : banc ROUGE sur la prod 32i.
//  Fautes D1-D4, D6, C4, C5 du rapport docs/AUDIT-1111/material.md.
//  Données inventées. Ce banc ne corrige rien.
// ============================================================
import { describe, expect, it } from "vitest";
import { artikelStand, baustelleEnde, lagerInventar } from "../logic.js";
import { materialWochenRueckblick } from "../wochenRueckblick.js";
import { baustellenFiltern } from "../baustellenSicht.js";
import { artikelUnterMindest } from "../matBereiche.js";
import { materialAusgabeRueckgabe } from "../ausgabeRueckgabe.js";

const A = { id: "aud-kegel", name: "Aud-Kegel", einheit: "Stück", bestand: 10, kategorie: "sonstiges" };
const b = (id, typ, menge, baustelle, extra = {}) => ({ id, artikelId: A.id, typ, menge, baustelle,
  wer: "Lager Test", ts: "2026-11-02T08:00:00.000Z", ...extra });

describe("AUDIT-MAT D1 · une Baustelle écrite dans une autre casse est la même Baustelle", () => {
  it("5 sortis sur « T12-C », 5 rendus sur « t12-c » : tout est au Lager", () => {
    const st = artikelStand(A, [b("x1", "ausgabe", 5, "T12-C", { empfaenger: "MA probe" }),
      b("x2", "rueckgabe", 5, "t12-c", { ts: "2026-11-03T08:00:00.000Z" })]);
    expect({ draussen: st.draussen, imLager: st.imLager }).toEqual({ draussen: 0, imLager: 10 });
  });
});

describe("AUDIT-MAT D2 · un transfert noté « defekt » n'est pas compté defekt au Lager", () => {
  it("4 sortis sur A, transfert A→B en defekt : 6 au Lager, 4 dehors, 0 defekt", () => {
    const st = artikelStand(A, [b("x1", "ausgabe", 4, "AUD-A", { empfaenger: "MA probe" }),
      b("t1", "rueckgabe", 4, "AUD-A", { zustand: "defekt", quelle: "transfer", transferId: "tr1" }),
      b("t2", "ausgabe", 4, "AUD-B", { zustand: "defekt", quelle: "transfer", transferId: "tr1", vonBaustelle: "AUD-A",
        empfaenger: "MA b2" })]);
    expect({ draussen: st.draussen, defekt: st.defekt, imLager: st.imLager }).toEqual({ draussen: 4, defekt: 0, imLager: 6 });
  });
});

describe("AUDIT-MAT D3 · la fin d'un Einsatz se lit sur le titre du JOUR", () => {
  const T = { uhrzeit: "07:00" };
  const weeks = [{ monday: "2026-11-02", blocks: [{ titles: ["Aud-Alpha", "Aud-Alpha", "Aud-Beta", "Aud-Beta", "Aud-Beta"],
    days: [T, T, T, T, T, null, null] }] }];
  it("Beta a une fin (vendredi) ; Alpha finit mardi, pas vendredi", () => {
    const beta = baustelleEnde(weeks, "Aud-Beta");
    const alpha = baustelleEnde(weeks, "Aud-Alpha");
    expect(beta, "Beta n'a aucune fin").toBeTruthy();
    expect(alpha && alpha.getTime()).toBeLessThan(beta.getTime());
  });
});

describe("AUDIT-MAT D4 · Wochenrückblick : une perte n'est pas comptée deux fois", () => {
  it("10 sortis, 2 perdus, 8 rendus : 2 manquent, pas 4", () => {
    const r = materialWochenRueckblick({ inventar: [A], montag: "2026-11-09", heute: "2026-11-15", bewegungen: [
      b("x1", "ausgabe", 10, "AUD-A", { ts: "2026-11-09T08:00:00.000Z" }),
      b("x2", "verlust", 2, "AUD-A", { ts: "2026-11-11T08:00:00.000Z" }),
      b("x3", "rueckgabe", 8, "AUD-A", { ts: "2026-11-13T08:00:00.000Z" })] });
    expect(r.zeilen[0].fehlend).toBe(2);
  });
});

describe("AUDIT-MAT D6 · le filtre de période lit le jour de Berlin", () => {
  it("un retour à 00:30 le lundi 09.11 (Berlin) est dans la KW46, pas dans la KW45", () => {
    const g = [{ baustelle: "AUD-A", positionen: [], zurueck: [{ name: "Aud-Kegel", kategorie: "sonstiges",
      wer: "Lager Test", ts: "2026-11-08T23:30:00.000Z" }] }];
    const kw46 = baustellenFiltern(g, { von: "2026-11-09", bis: "2026-11-15" });
    expect(kw46.length).toBe(1);
  });
});

describe("AUDIT-MAT C4 · le badge « unter Mindest » compte comme le tableau", () => {
  it("Bestand 12, Mindest 6, 8 sortis : le tableau dit 1, le badge aussi", () => {
    const art = { ...A, bestand: 12, mindest: 6 };
    const bew = [b("x1", "ausgabe", 8, "AUD-A", { empfaenger: "MA probe" })];
    const tabelle = lagerInventar([art], [], { bewegungen: bew }).filter((z) => z.unterMindest).length;
    expect(tabelle).toBe(1);
    expect(artikelUnterMindest([art], bew)).toBe(tabelle);
  });
});

describe("AUDIT-MAT C5 · la liste « Ausgabe » nomme celui qui reçoit", () => {
  it("wer « Lager Test », empfaenger « MA b3 » : le receveur apparaît", () => {
    const r = materialAusgabeRueckgabe({ inventar: [A], bewegungen: [b("x1", "ausgabe", 3, "AUD-A", { empfaenger: "MA b3" })],
      now: new Date("2026-11-03T08:00:00.000Z") });
    expect(r.ausgabe[0].meta.join(" ")).toContain("MA b3");
  });
});
