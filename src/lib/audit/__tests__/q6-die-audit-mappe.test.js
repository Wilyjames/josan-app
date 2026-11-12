// ============================================================
//  07.10.2026 · Q6 — L'AUDIT-MAPPE.
//
//  ORDRE DE LE PROPRIÉTAIRE : « il doi avoir tout les outils necessaires pour
//  preparer un audit de la DB. ( et ence moment cette preparation est tres
//  mediocre et pas conforfortable) ».
//
//  CE QUE CE BANC GARDE, et ce sont les trois propriétés sans lesquelles la
//  Mappe ne vaudrait rien devant un auditeur :
//   ① LE TIRAGE SE REJOUE. Même graine, même échantillon, quel que soit
//     l'ordre dans lequel le magasin rend les chantiers. Un tirage qu'on ne
//     peut pas rejouer devant lui n'est pas un échantillon, c'est un choix
//     arbitraire qui en a l'apparence.
//   ② SANS GRAINE, PAS DE TIRAGE. On refuse plutôt que de tirer en silence.
//   ③ TROIS ÉTATS, JAMAIS QUATRE, et le troisième ne se confond avec aucun
//     des deux autres : « nous ne l'avons pas regardé » et « il manque » sont
//     deux aveux différents, et l'auditeur fait la différence.
//
//  MONDE INVENTÉ : trois chantiers, aucun nom de personne.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  MAILLONS, MAILLON_STAND, umfangWaehlen, ketteFuer, luecken, mappeFuerPaket, istMaillon,
} from "../auditMappe.js";

const BS = [
  { aNummer: "A-431", kunde: "InfraGo", von: "2026-09-01", bis: "2026-09-30" },
  { aNummer: "A-118", kunde: "InfraGo", von: "2026-09-05", bis: "2026-09-06" },
  { aNummer: "A-990", kunde: "Andere", von: "2026-09-02", bis: "2026-09-03" },
];

describe("Q6 · pas 1 — le périmètre que l'auditeur a annoncé", () => {
  it("par client, et la liste reste triée pour être lisible", () => {
    const r = umfangWaehlen(BS, { kunde: "InfraGo" });
    expect(r.baustellen.map((b) => b.aNummer)).toEqual(["A-118", "A-431"]);
    expect(r.umfang.kunde).toBe("InfraGo");
  });

  it("par A-Nummern nommées", () => {
    const r = umfangWaehlen(BS, { aNummern: ["A-990"] });
    expect(r.baustellen.map((b) => b.aNummer)).toEqual(["A-990"]);
    expect(r.umfang.aNummern).toEqual(["A-990"]);
  });

  it("par période, sur ce qui la touche", () => {
    const r = umfangWaehlen(BS, { zeitraum: { von: "2026-09-04", bis: "2026-09-10" } });
    expect(r.baustellen.map((b) => b.aNummer)).toEqual(["A-118", "A-431"]);
  });

  it("LE TIRAGE SE REJOUE : même graine, même échantillon", () => {
    const a = umfangWaehlen(BS, { stichprobe: 2, graine: "audit-2026-10" });
    const b = umfangWaehlen(BS, { stichprobe: 2, graine: "audit-2026-10" });
    expect(a.baustellen.map((x) => x.aNummer)).toEqual(b.baustellen.map((x) => x.aNummer));
    expect(a.umfang.graine).toBe("audit-2026-10");
    expect(a.umfang.stichprobe).toBe(2);
    expect(a.umfang.ausWievielen).toBe(3);
  });

  it("et il ne dépend PAS de l'ordre dans lequel le magasin rend les chantiers", () => {
    const a = umfangWaehlen(BS, { stichprobe: 2, graine: "g1" });
    const b = umfangWaehlen([...BS].reverse(), { stichprobe: 2, graine: "g1" });
    expect(a.baustellen.map((x) => x.aNummer)).toEqual(b.baustellen.map((x) => x.aNummer));
  });

  it("deux graines différentes ne donnent pas forcément le même échantillon", () => {
    const vus = new Set();
    for (const g of ["a", "b", "c", "d", "e", "f"]) {
      vus.add(umfangWaehlen(BS, { stichprobe: 1, graine: g }).baustellen[0].aNummer);
    }
    // Le tirage brasse vraiment : six graines ne tombent pas toutes sur le
    // même chantier. Sans cela, « rejouable » serait vrai et « au hasard »
    // serait faux.
    expect(vus.size).toBeGreaterThan(1);
  });

  it("SANS GRAINE, PAS DE TIRAGE : on refuse plutôt que de tirer en silence", () => {
    const r = umfangWaehlen(BS, { stichprobe: 2 });
    expect(r.refus).toBe("ohne_graine");
    expect(r.umfang).toBe(null);
  });

  it("un échantillon plus large que le périmètre n'est pas un échantillon", () => {
    const r = umfangWaehlen(BS, { stichprobe: 9, graine: "g" });
    expect(r.refus).toBeUndefined();
    expect(r.baustellen).toHaveLength(3);
    expect(r.umfang.stichprobe).toBe(null);
  });
});

describe("Q6 · pas 2 — la chaîne de preuve, et ses trois états", () => {
  it("les maillons sont dans l'ordre où un auditeur les demande", () => {
    expect(MAILLONS[0].code).toBe("auftrag");
    expect(MAILLONS[MAILLONS.length - 1].code).toBe("paket");
    // Chacun nomme sa source : personne ne doit la chercher.
    for (const m of MAILLONS) {
      expect(m.quelle, `« ${m.code} » doit nommer sa source`).toBeTruthy();
      expect(m.wort, `« ${m.code} » doit porter son mot`).toBeTruthy();
    }
    expect(istMaillon("auftrag")).toBe(true);
    expect(istMaillon("quelque-chose")).toBe(false);
  });

  it("TROIS ÉTATS, JAMAIS QUATRE", () => {
    expect(Object.values(MAILLON_STAND).sort()).toEqual(["fehlt", "nicht_gemessen", "vorhanden"]);
  });

  it("une source qui n'a rien dit rend NON MESURÉ, jamais « manquant »", () => {
    const k = ketteFuer(BS[0], { auftrag: true, sicherungsplan: false });
    expect(k.da).toBe(1);
    expect(k.fehlt).toBe(1);
    expect(k.ungemessen).toBe(MAILLONS.length - 2);
    expect(k.glieder.find((g) => g.code === "betra").stand).toBe("nicht_gemessen");
  });

  it("un monde entièrement non lu ne rend AUCUN maillon manquant", () => {
    const k = ketteFuer(BS[0], {});
    expect(k.fehlt).toBe(0);
    expect(k.da).toBe(0);
    expect(k.ungemessen).toBe(MAILLONS.length);
  });

  it("une source peut aussi répondre par son mot, et il est repris tel quel", () => {
    const k = ketteFuer(BS[0], { betra: "fehlt", psa: "vorhanden" });
    expect(k.glieder.find((g) => g.code === "betra").stand).toBe("fehlt");
    expect(k.glieder.find((g) => g.code === "psa").stand).toBe("vorhanden");
  });
});

describe("Q6 · pas 3 — les lacunes sont déclarées, pas cachées", () => {
  it("ce qui manque ET ce qui n'est pas mesuré entrent, chacun sous son mot", () => {
    const k = ketteFuer(BS[0], { auftrag: true, sicherungsplan: false, betra_hinweis: "Quelle stumm" });
    const l = luecken([k]);
    expect(l).toHaveLength(MAILLONS.length - 1);
    const sipla = l.find((x) => x.glied === "sicherungsplan");
    expect(sipla.stand).toBe("fehlt");
    expect(sipla.aNummer).toBe("A-431");
    const betra = l.find((x) => x.glied === "betra");
    expect(betra.stand).toBe("nicht_gemessen");
    expect(betra.hinweis).toBe("Quelle stumm");
  });

  it("un chantier complet ne déclare aucune lacune", () => {
    const tout = Object.fromEntries(MAILLONS.map((m) => [m.code, true]));
    expect(luecken([ketteFuer(BS[0], tout)])).toEqual([]);
  });
});

describe("Q6 · pas 4 — ce que la Mappe remet au paquet", () => {
  it("le compte ne cache pas son troisième terme", () => {
    const k = ketteFuer(BS[0], { auftrag: true, sicherungsplan: false });
    const p = mappeFuerPaket({ umfang: { kunde: "InfraGo" }, ketten: [k] });
    expect(p.summe).toEqual({
      baustellen: 1, glieder: MAILLONS.length, da: 1, fehlt: 1, ungemessen: MAILLONS.length - 2,
    });
    expect(p.umfang).toEqual({ kunde: "InfraGo" });
    expect(p.luecken).toHaveLength(MAILLONS.length - 1);
  });

  it("une Mappe vide rend des zéros, et pas une erreur", () => {
    const p = mappeFuerPaket({});
    expect(p.summe).toEqual({ baustellen: 0, glieder: 0, da: 0, fehlt: 0, ungemessen: 0 });
    expect(p.luecken).toEqual([]);
  });
});
