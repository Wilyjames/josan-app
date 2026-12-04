// l-revue-c 11.11 — les corrections de a/rev-lib-1111 (et a/mod-lib-1111) rejouées sur la part C :
//   K4  ladeplan.inBloecken(arr, 0) bouclait sans fin.
//   K5  lnAbgleich.lnTag : un instant ISO « …T22:00:00Z » était lu au jour UTC de son texte.
//   N1  lnwMaterial.zahlVon / nachweis.zahlVon : « 0.125 » lu 125.
//   N2  lnwMaterial.gemeldetTabelle : 1,1 + 2,2 = 3,3000000000000003.
//   T6  maSuche.maPasst : « 0171 » ne trouvait pas « 49171… ».
//   H1/T7  maSuche.suchFalten : ı ł ø đ æ œ ne se pliaient pas.
//   L1  rechte.rechteSetzen : écriture réussie + relecture en échec → erreur.
//   L2  rechteModule.vorschauBerechnen : le même droit « weg » ET « dazu ».
// Noms du banc : inventés.
import { describe, it, expect, vi } from "vitest";
import { inBloecken } from "../../lib/ladeplan.js";
import { lnTag } from "../../lib/lnAbgleich.js";
import { zahlVon as zahlMaterial, gemeldetTabelle } from "../../lib/lnwMaterial.js";
import { zahlVon as zahlNachweis } from "../../lib/nachweis.js";
import { maPasst, suchFalten } from "../../lib/maSuche.js";
import { rechteSetzen } from "../../lib/rechte.js";
import { modulListe, modusVon, vorschauBerechnen } from "../../lib/rechteModule.js";
// Le jour LOCAL de l'appareil est celui de Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

describe("K4 · inBloecken ne boucle jamais sans fin", () => {
  it("taille 0, négative, illisible", () => {
    expect(inBloecken([1, 2, 3], 0).flat()).toEqual([1, 2, 3]);
    expect(inBloecken([1, 2, 3], -5).flat()).toEqual([1, 2, 3]);
    expect(inBloecken([1, 2, 3], "x").flat()).toEqual([1, 2, 3]);
  });
  it("le cas ordinaire ne bouge pas", () => {
    expect(inBloecken([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(inBloecken(null)).toEqual([]);
    expect(inBloecken(Array.from({ length: 45 }, (_, i) => i)).map((b) => b.length)).toEqual([20, 20, 5]);
  });
});

describe("K5 · lnTag lit un instant au jour de la maison", () => {
  it("« 2026-08-31T22:00:00.000Z » est le 1er septembre", () => {
    expect(lnTag("2026-08-31T22:00:00.000Z")).toBe("2026-09-01");
    expect(lnTag("2026-08-31T22:00:00.000Z")).toBe(lnTag(new Date("2026-08-31T22:00:00.000Z")));
  });
  it("un jour et un mois nus ne bougent pas", () => {
    expect(lnTag("2026-08-31")).toBe("2026-08-31");
    expect(lnTag("2026-09")).toBe("2026-09-01");
    expect(lnTag(" 2026-09-15")).toBe("2026-09-15");
    expect(lnTag("")).toBe("");
    expect(lnTag(null)).toBe("");
  });
});

describe("N1 · « 0.125 » reste un huitième", () => {
  for (const [name, lies] of [["lnwMaterial.zahlVon", zahlMaterial], ["nachweis.zahlVon", zahlNachweis]]) {
    it(name, () => {
      expect(lies("0.125")).toBe(0.125);
      expect(lies("0.500")).toBe(0.5);
      expect(lies("5.625")).toBe(5625);
      expect(lies("1.500")).toBe(1500);
      expect(lies("0.1")).toBe(0.1);
      expect(lies("8.5")).toBe(8.5);
      expect(lies("0,125")).toBe(0.125);
      expect(lies("1.234,5")).toBe(1234.5);
    });
  }
});

describe("N2 · deux relevés du même article font une somme exacte", () => {
  it("1,1 m + 2,2 m = 3,3 m", () => {
    expect(gemeldetTabelle([{ artikel: "FA", meter: "1,1" }, { artikel: "FA", meter: "2,2" }]).meter.get("fa")).toBe(3.3);
  });
  it("0,7 + 0,1 = 0,8 (quantité)", () => {
    expect(gemeldetTabelle([{ artikel: "FA", menge: "0,7" }, { artikel: "FA", menge: "0,1" }]).mengen.get("fa")).toBe(0.8);
  });
  it("les entiers s'additionnent comme avant", () => {
    const t = gemeldetTabelle([{ artikel: "FA", menge: 4 }, { artikel: "FA", menge: 2 }, { artikel: "MFW", menge: "0,125" }]);
    expect(t.mengen.get("fa")).toBe(6);
    expect(t.mengen.get("mfw")).toBe(0.125);
  });
});

describe("T6 · le téléphone se trouve par sa forme nationale", () => {
  const ma = { name: "Max Muster", tel: "491711234567" };
  it("« 0171 » trouve « 49171… »", () => {
    expect(maPasst(ma, "0171")).toBe(true);
    expect(maPasst(ma, "0171 1234567")).toBe(true);
    expect(maPasst(ma, "171 123")).toBe(true);
    expect(maPasst(ma, "+49171")).toBe(true);
  });
  it("un autre numéro ne passe pas", () => {
    expect(maPasst(ma, "0172")).toBe(false);
    expect(maPasst(ma, "0999")).toBe(false);
  });
});

describe("H1/T7 · les lettres sans décomposition NFD se plient aussi", () => {
  it("ı ł ø đ æ œ", () => {
    expect(suchFalten("Yıldız")).toBe("yildiz");
    expect(suchFalten("Łukasz")).toBe("lukasz");
    expect(suchFalten("Søren Đorđević")).toBe("soren dordevic");
    expect(suchFalten("Lærke Œuvre")).toBe("laerke oeuvre");
  });
  it("taper sans la lettre spéciale retrouve la fiche, et dans l'autre sens", () => {
    expect(maPasst({ name: "Ayşe Yıldız" }, "yildiz")).toBe(true);
    expect(maPasst({ name: "Łukasz Nowak" }, "Lukasz")).toBe(true);
    expect(maPasst({ name: "Lukasz Nowak" }, "Łukasz")).toBe(true);
    expect(maPasst({ name: "Łukasz Nowak" }, "Lucas")).toBe(false);
    expect(maPasst({ name: "Jörg Rühl" }, "ruhl")).toBe(true);
    expect(maPasst({ name: "Jörg Rühl" }, "meier")).toBe(false);
  });
  it("le reste ne change pas (accents, ß)", () => {
    expect(suchFalten("Dylan Rühl, Straße")).toBe("dylan ruhl strasse");
  });
});

describe("L1 · rechteSetzen — une relecture en échec ne fait pas échouer une écriture réussie", () => {
  const welt = ({ rpcFehler = null, leseFehler = null }) => {
    const rpc = vi.fn(async () => ({ error: rpcFehler }));
    const kette = { select: () => kette, order: () => kette, range: async () => (leseFehler ? { data: null, error: leseFehler } : { data: [], error: null }) };
    return { rpc, from: () => kette };
  };
  it("écriture réussie + relecture en échec → true, pas d'exception", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const sb = welt({ leseFehler: { message: "Failed to fetch" } });
    await expect(rechteSetzen(sb, [{ drole: "dispo", recht: "plan.select", an: true }])).resolves.toBe(true);
    expect(sb.rpc).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
  it("écriture REFUSÉE → toujours une erreur, avec le motif du serveur", async () => {
    const sb = welt({ rpcFehler: { message: "Der Administrator behält jedes Recht" } });
    await expect(rechteSetzen(sb, [{ drole: "master", recht: "plan.select", an: false }])).rejects.toThrow("Der Administrator behält jedes Recht");
  });
  it("écriture et relecture réussies → true", async () => {
    await expect(rechteSetzen(welt({}), [{ drole: "dispo", recht: "plan.select", an: true }])).resolves.toBe(true);
  });
});

describe("L2 · vorschauBerechnen — jamais le même droit « weg » ET « dazu »", () => {
  const drole = "dispo";
  const paare = [];
  const liste = modulListe();
  for (const a of liste) for (const b of liste) {
    if (a === b || a.ansicht === "konto" || b.ansicht === "konto") continue;
    if (a.liest.some((p) => b.liest.includes(p))) paare.push([a, b]);
  }
  const anwenden = (hat, aenderungen) => { const s = new Set(hat); for (const x of aenderungen) x.an ? s.add(x.recht) : s.delete(x.recht); return s; };
  it("le monde du banc a des modules qui partagent un droit", () => { expect(paare.length).toBeGreaterThan(0); });
  it("A → Kein puis B → Lesen (droit partagé) : chaque droit au plus une fois, et seulement s'il change", () => {
    let gekreuzt = 0;
    for (const [a, b] of paare) {
      const hat = new Set(["ansicht." + a.ansicht, ...a.liest]);
      if (modusVon(b.ansicht, hat) !== "kein") continue;
      let r;
      try { r = vorschauBerechnen(drole, { [a.ansicht]: "kein", [b.ansicht]: "lesen" }, hat); } catch { continue; }
      gekreuzt++;
      const namen = r.aenderungen.map((x) => x.recht);
      expect(new Set(namen).size, `${a.ansicht}→kein, ${b.ansicht}→lesen : ${namen.join(",")}`).toBe(namen.length);
      for (const x of r.aenderungen) expect(x.an, `${x.recht} finit comme avant`).not.toBe(hat.has(x.recht));
      expect([...anwenden(hat, r.aenderungen)].sort()).toEqual([...r.danach].sort());
    }
    expect(gekreuzt).toBeGreaterThan(0);
  });
  it("un seul choix : les changements restent ceux d'avant", () => {
    const [a] = paare[0];
    const r = vorschauBerechnen(drole, { [a.ansicht]: "lesen" }, new Set());
    expect(r.aenderungen.map((x) => x.recht).sort()).toEqual(["ansicht." + a.ansicht, ...a.liest].sort());
    expect(r.aenderungen.every((x) => x.an === true && x.drole === drole)).toBe(true);
  });
});
