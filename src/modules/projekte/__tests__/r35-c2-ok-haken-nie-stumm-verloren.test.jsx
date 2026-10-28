// ============================================================
//  R35 · 28.10.2026 — C2 [BLOQUANT] (Staging, Écran-Tester) : l'EL coche les
//  18 cases OK (A.1.1–B.4), recharge : toutes à aria-pressed=false.
//
//  Ce banc tient :
//   ① la file (`punktFolge`) joue CHAQUE clic, dans l'ordre, même ceux qui
//     arrivent pendant qu'un autre est en vol ; un refus n'arrête pas la suite ;
//   ② l'hôte n'avale plus de clic (le verrou `punktLaeuft` est parti) ;
//   ③ coche → relecture (le « reload ») → toujours cochée, par la VRAIE porte,
//     avec un Zeitraum choisi comme sans ;
//   ④ sans Akte, les cases sont désactivées (plus des boutons) et la phrase « Erst Akte anlegen —
//     dann abzeichnen » se lit : jamais un bouton qui promet dans le vide.
//  Fixtures inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const { MEM, setDemo, sSet, sGet } = await import("../../../lib/storage.js");
const { AKTEN_KEY, akteKonsolidieren, normAktenRegister } = await import("../../../lib/akte.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { aktenRepository } = await import("../repository.js");
const { punktFolge, OK_OHNE_AKTE } = await import("../punktFolge.js");
const L = await import("../../../lib/checkliste.js");
const { zeitraumWaehlen } = await import("../../../lib/dokument/zeitraumKette.js");
const { emptyBlock } = await import("../../../lib/woche.js");
const { default: Checkliste } = await import("../components/Checkliste.jsx");

const NR = "AKTE-2026-0335";
const EL = { name: "P-Elke Muster", rolle: "Einsatzleiter", drole: "einsatzleiter" };
const DROIT = { drole: "einsatzleiter" };
const PUNKTE = ["A.1.1", "A.1.2", "A.1.3", "A.1.4", "A.2.1", "A.2.2", "A.2.3", "A.3.1", "A.3.2",
  "A.4.1", "A.4.2", "A.4.3", "B.1", "B.2", "B.3.1", "B.3.2", "B.3.3", "B.4"];

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(EL);
});

describe("R35 C2 ① — la file joue chaque clic", () => {
  it("trois clics pendant qu'un premier est en vol : les quatre passent, dans l'ordre", async () => {
    const f = punktFolge();
    const gespielt = [];
    let los;
    const erster = new Promise((r) => { los = r; });
    const p = [f.anstellen(async () => { await erster; gespielt.push(1); })];
    for (const n of [2, 3, 4]) p.push(f.anstellen(async () => { gespielt.push(n); }));
    expect(f.offen).toBe(4);
    los();
    await Promise.all(p);
    expect(gespielt).toEqual([1, 2, 3, 4]);
    expect(f.offen).toBe(0);
  });
  it("un refus rend SON erreur et n'arrête pas les suivants", async () => {
    const f = punktFolge();
    const gespielt = [];
    const a = f.anstellen(async () => { throw new Error("nein"); });
    const b = f.anstellen(async () => { gespielt.push("b"); return "ok"; });
    await expect(a).rejects.toThrow("nein");
    await expect(b).resolves.toBe("ok");
    expect(gespielt).toEqual(["b"]);
  });
});

describe("R35 C2 ② — l'hôte n'avale plus de clic", () => {
  const src = readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");
  it("plus de verrou qui rend sans rien dire ; chaque coche passe par la file", () => {
    expect(src).not.toMatch(/if \(punktLaeuft\.current\) return;/);
    expect(src).toMatch(/punktKette\.current\.anstellen\(\(\) => aktenRepository\.punktGeprueft\(a\.nummer,/);
  });
});

describe("R35 C2 ③ — coche → relecture → toujours cochée (la vraie porte)", () => {
  async function akte() {
    await sSet(AKTEN_KEY, { eintraege: [{ nummer: NR, schluessel: ["a:a-4335", "n:p-strecke"], baustelle: "P-Strecke" }] });
  }
  const gelesen = async (anr) => L.pruefungenDerAnr(
    ((await sGet(AKTEN_KEY, null)).eintraege.find((e) => e.nummer === NR) || {}).pruefungen || {}, anr, { einzigeAnr: false });

  for (const [titel, zeitraum] of [["Standard-Kette", null],
    ["Zeitraum gewählt", zeitraumWaehlen({ von: "2026-10-01", bis: "2026-10-31" })]]) {
    it(`18 Haken, alle in einem Zug geklickt (${titel}) : alle 18 stehen nach dem Neuladen`, async () => {
      await akte();
      const anr = L.pruefAnr("A-4335", zeitraum);
      const f = punktFolge();
      await Promise.all(PUNKTE.map((p) =>
        f.anstellen(() => aktenRepository.punktGeprueft(NR, L.pruefSchluessel(anr, p), true, DROIT))));
      const x = await gelesen(anr);
      for (const p of PUNKTE) {
        expect(x[p] && x[p].geprueft, p).toBe(true);
        expect(x[p].geprueftVon).toBe("P-Elke Muster");
      }
    });
  }
});

describe("R35 C2 ④ — sans Akte : désactivé, et dit", () => {
  // une semaine de plan : trois jours, une personne (même forme que le banc r35-checkliste)
  const W = (() => {
    const b = emptyBlock();
    for (const d of [0, 1, 2]) {
      b.titles[d] = "P-Strecke";
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "P-Kunde AG", anr: "A-4335", pnr: "4711.35",
        z: { eigentum: { massnahme: "josan", material: "josan", personal: "josan" } } };
    }
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d < 3 ? { gemeldet: "P-Anna Muster", funktion: "150 SA" } : {})) }];
    b.mat = [];
    return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
  })();
  const grappe = () => {
    const g = L.checklisteGrappen({ weeks: [W] })[0];
    return g ? { ...g, nurAnr: "A-4335" } : null;
  };
  const schirm = (aktenRegister) => renderToStaticMarkup(createElement(Checkliste, {
    weeks: [W], gruppe: grappe(), aktenRegister, projekte: [], dokumente: [],
    darfSchreiben: true, onPunktGeprueft: () => {},
  }));

  it("(fixture) la grappe existe", () => { expect(grappe()).toBeTruthy(); });

  it("aucune Akte : chaque case OK est désactivée, avec la phrase, et la phrase se lit à l'écran", () => {
    const html = schirm(normAktenRegister(null));
    expect(html, "aucun bouton OK qui promettrait un geste perdu").not.toMatch(/<button[^>]*data-anker="checkliste\.ok\./);
    // une case par ligne de contrôle — autant que de boutons quand l'Akte existe —, chacune désactivée et nommant la raison
    const reg = akteKonsolidieren(normAktenRegister(null), { gruppe: grappe(), kunde: "P-Kunde AG", jahr: "2026" }).register;
    const mitAkte = (schirm(reg).match(/<button[^>]*data-anker="checkliste\.ok\./g) || []).length;
    const kaesten = html.match(/<span[^>]*aria-disabled="true"[^>]*>/g) || [];
    expect(mitAkte).toBeGreaterThanOrEqual(16);
    expect(kaesten.length).toBe(mitAkte);
    for (const k of kaesten) expect(k).toContain(`title="${OK_OHNE_AKTE}"`);
    expect(html).toContain('data-anker="checkliste.ok-ohne-akte"');
    expect(html).toContain(OK_OHNE_AKTE);
  });

  it("avec son Akte : les cases sont actives, la phrase disparaît", () => {
    const reg = akteKonsolidieren(normAktenRegister(null), { gruppe: grappe(), kunde: "P-Kunde AG", jahr: "2026" }).register;
    const html = schirm(reg);
    const kaesten = html.match(/<button[^>]*data-anker="checkliste\.ok\.[^"]*"[^>]*>/g) || [];
    expect(kaesten.length).toBeGreaterThan(0);
    for (const k of kaesten) expect(k).not.toMatch(/disabled/);
    expect(html).not.toContain('data-anker="checkliste.ok-ohne-akte"');
  });
});
