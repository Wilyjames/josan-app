// ============================================================
//  HOTFIX 20.12. · fix:planspiel_ketten_einzeln_1220 (ordres n°68 et n°72) — banc.
//   ① la clé : seul « an » allume ; AUS (ou sans la clé du hotfix) = le rendu et les plans du hotfix, à l'octet ;
//   ② AN : une Kette qui compte un Ablauf de Projekte n'a aucun bouton de Stufe et affiche le texte ; les autres gardent leurs boutons ;
//   ③ AN : aucun appel de pose pour une telle Kette (espion sur la porte), par aucun chemin de MotorPult ;
//   ④ le Bereich se lit dans GEN, jamais dans pult.domaenen ; un membre inconnu compte comme Projekte ;
//   ⑤ les textes de « … auf Maximum » : pas de bouton « Projekte: auf Maximum », « Projekte bleibt manuell (n Ketten nicht angehoben). ».
//  DONNÉES INVENTÉES pour les cas isolés ; les comptes « réels » viennent de ketten.gen.js et pupitre.gen.json (sans nom).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createHash } from "node:crypto";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Pupitre from "../Pupitre.jsx";
import MotorPult from "../MotorPult.jsx";
import { useRegler, ReglerLeiste } from "../PultRegler.jsx";
import { PROJEKTE_DOMAENE } from "../regeln.js";
import { KETTE_MAX, kettenZeilen, kettePlan, kettenMaximumPlan, kettenProjekteOffen, kettenAnwenden, kettenRueckPlan, istProjekteAblauf } from "../motor.js";
import { KETTEN } from "../../../../../lib/vernetzung/ketten.gen.js";
import { pupitreLesen, DOMAENEN } from "../../../lesen/pupitre.js";
import GEN from "../../../lesen/pupitre.gen.json";
import { KETTEN_EINZELN_SCHALTER, kettenEinzelnAn } from "../../schalter.js";

vi.setConfig({ testTimeout: 120000 });
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => [`vernetzung:wirkung_${d}_1217`, "an"])) };
const lesen = (darf = true) => pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: {}, darf }, autopilot: { plan: 2, verw: 4, res: 5 }, auftraege: [] });
const sha = (s) => createHash("sha256").update(s).digest("hex");
const ZEIT = "Ketten (ein Ablauf startet den nächsten)";
const TEXT = "Enthält Projekte-Abläufe: einzeln einstellen";
const mp = (p, extra = {}) => r(h(MotorPult, { pult: { ...p, netzVerlauf: null }, profil: "chefin", porten: {}, neuLesen: async () => {}, ...extra }));
const zeilenHtml = (html) => [...html.matchAll(/<li[^>]*data-kette="([^"]+)"[^>]*>[\s\S]*?<\/li>/g)].map((m) => ({ id: m[1], html: m[0] }));
// la prod réelle : les Ketten dont un membre (hors paie) est de Projekte d'après GEN
const REAL = kettenZeilen(lesen(), undefined, true, true);
const REAL_PROJEKTE = REAL.filter((z) => z.projekte > 0);

describe("① la clé et l'octet", () => {
  it("seul « an » allume ; illisible ou absente = AUS", () => {
    expect(KETTEN_EINZELN_SCHALTER).toBe("fix:planspiel_ketten_einzeln_1220");
    expect(/projekte/i.test(KETTEN_EINZELN_SCHALTER)).toBe(false);
    expect(kettenEinzelnAn(() => false)).toBe(false);
    expect(kettenEinzelnAn(() => "an")).toBe(false);
    expect(kettenEinzelnAn(() => { throw new Error("x"); })).toBe(false);
    expect(kettenEinzelnAn((k) => k === KETTEN_EINZELN_SCHALTER)).toBe(true);
  });
  const p = lesen();
  const gates = (ohne, einz) => ({ maxOhneProjekteGate: () => ohne, kettenEinzelnGate: () => einz });
  const pupitre = (extra, bereich = "plan", profil = "chefin") => r(h(Pupitre, { start: p, profil, bereich, regelnAn: () => true, motorAn: () => true, ...extra }));
  it("Pupitre : clé AUS = sans porte, hotfix AUS ou AN (aucun octet de plus), sur tous les Bereiche et les profils", () => {
    for (const bereich of ["plan", "projekte", "lohn", "verw"]) for (const profil of ["chefin", "master"]) {
      const ohne = pupitre({}, bereich, profil);
      expect(pupitre(gates(false, false), bereich, profil)).toBe(ohne);
      expect(pupitre(gates(false, true), bereich, profil)).toBe(ohne);      // sans la clé du hotfix, la nôtre ne fait rien
    }
    const hot = pupitre({ maxOhneProjekteGate: () => true });
    expect(pupitre(gates(true, false))).toBe(hot);                            // hotfix AN, la nôtre AUS = le hotfix
    expect(pupitre(gates(true, false), "projekte")).toBe(pupitre({ maxOhneProjekteGate: () => true }, "projekte"));
  });
  it("MotorPult : mêmes octets pour toutes les combinaisons AUS", () => {
    const ref = mp(p);
    expect(mp(p, { einzeln: true })).toBe(ref);                                // sans ohneProjekte, einzeln ne fait rien
    expect(mp(p, { ohneProjekte: true })).toBe(mp(p, { ohneProjekte: true, einzeln: false }));
  });
  it("PultRegler : mêmes octets, bouton « Projekte: auf Maximum » compris, clé AUS", () => {
    const leiste = (extra) => {
      const T = () => { const g = useRegler({ pult: p, profil: "chefin", neuLesen: async () => {}, ...extra }); return h(ReglerLeiste, { r: g, gruppe: p.domaenen.find((d) => d.id === PROJEKTE_DOMAENE) }); };
      return r(h(T));
    };
    const ref = leiste({});
    expect(ref).toContain("pupitre-bereich-maximum");
    expect(leiste({ ohneProjekte: false, einzeln: false })).toBe(ref);
    expect(leiste({ ohneProjekte: false, einzeln: true })).toBe(ref);
    expect(leiste({ ohneProjekte: true, einzeln: false })).toBe(leiste({ ohneProjekte: true }));
  });
  it("lignes et plans : sans le 4e argument, ce que le hotfix donne (champ projekte lu dans pult.domaenen)", () => {
    const hotZeilen = kettenZeilen(p, undefined, true);
    expect(kettenZeilen(p, undefined, true, false)).toEqual(hotZeilen);
    expect(kettenMaximumPlan(hotZeilen, true)).toEqual(kettenMaximumPlan(kettenZeilen(p, undefined, true, false), true));
    const z = kettenZeilen(p);
    expect(z.every((x) => !("projekte" in x))).toBe(true);
    expect(kettePlan(z[0], 0)).toEqual(kettePlan(z[0], 0, false));
  });
  it("empreinte du rendu (sha256 des 3 composants, clé AUS) : écrite pour la comparaison avec les worktrees", () => {
    const h3 = sha([pupitre({}), mp(p), pupitre({}, "projekte")].join("\n#\n"));
    expect(h3).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("② clé AN : les Ketten avec Projekte n'ont aucun bouton", () => {
  const p = lesen();
  it("compte réel : les Ketten (hors paie) qui contiennent au moins un Ablauf de Projekte d'après GEN", () => {
    expect(REAL.length).toBeGreaterThan(0);
    expect(REAL_PROJEKTE.map((z) => z.id).sort()).toEqual([
      "kette:D2.anschlaege.aushangVeroeffentlichen", "kette:D2.bautagebuch.eintrag", "kette:D2.ln.nachtragAbrechnen", "kette:D2.projektierung.besetzung",
      "kette:D2.projektierung.erinnerungen", "kette:D4.audit.auditMappeVorbereiten", "kette:projekte.ablauf.projektDoku"]);
    expect(REAL_PROJEKTE.reduce((s, z) => s + z.projekte, 0)).toBe(39);
  });
  it("chaque ligne de Projekte : texte, 0 bouton ; chaque autre ligne : ses 5 boutons de 0 à 4", () => {
    // MotorPult montre 12 lignes ; on teste toutes celles qu'il montre, et les autres par le plan (③)
    const ids = new Set(REAL_PROJEKTE.map((z) => z.id));
    const html = mp(p, { ohneProjekte: true, einzeln: true });
    const rows = zeilenHtml(html);
    expect(rows.length).toBe(Math.min(12, REAL.length));
    const mitP = rows.filter((x) => ids.has(x.id));
    const ohneP = rows.filter((x) => !ids.has(x.id));
    expect(mitP.length).toBeGreaterThan(0);
    for (const x of mitP) { expect(x.html).not.toContain("<button"); expect(x.html).toContain(TEXT); expect(x.html).not.toContain("pp-stufen"); }
    for (const x of ohneP) { expect((x.html.match(/<button/g) || []).length).toBe(KETTE_MAX + 1); expect(x.html).not.toContain(TEXT); }
    expect(html).not.toMatch(/<select/i);
    console.log("ketten-einzeln: zeilen=" + REAL.length + " sichtbar=" + rows.length + " sichtbarMitProjekte=" + mitP.length + " mitProjekteGesamt=" + REAL_PROJEKTE.length);
  });
  it("clé du hotfix AN, la nôtre AUS : les boutons du hotfix sont là (aucun texte)", () => {
    const html = mp(p, { ohneProjekte: true, einzeln: false });
    expect(html).not.toContain(TEXT);
    expect(zeilenHtml(html).every((x) => (x.html.match(/<button/g) || []).length === KETTE_MAX + 1)).toBe(true);
  });
  it("Pupitre complet clé AN : le texte est là, via les 2 portes", () => {
    const html = r(h(Pupitre, { start: p, profil: "chefin", regelnAn: () => true, motorAn: () => true, maxOhneProjekteGate: () => true, kettenEinzelnGate: () => true }));
    expect(html).toContain(TEXT);
  });
});

describe("③ clé AN : aucun appel de pose pour une Kette avec Projekte", () => {
  it("kettePlan : null pour chaque Stufe 0 à 4, pour chacune des Ketten avec Projekte ; ordinaire inchangé", () => {
    for (const z of REAL_PROJEKTE) for (let n = 0; n <= KETTE_MAX; n++) expect(kettePlan(z, n, true)).toBeNull();
    const ord = REAL.find((z) => !(z.projekte > 0) && z.stufe !== 2);
    expect(kettePlan(ord, 2, true)).toEqual({ ketten: [{ id: ord.id, titel: ord.titel, von: ord.stufe, nach: 2 }] });
  });
  it("« Alle Ketten auf Maximum » : aucune Kette avec Projekte dans le plan", () => {
    const plan = kettenMaximumPlan(REAL, true);
    const ids = new Set(REAL_PROJEKTE.map((z) => z.id));
    expect(plan.ketten.length).toBeGreaterThan(0);
    expect(plan.ketten.some((k) => ids.has(k.id))).toBe(false);
  });
  it("la porte : un plan qui contient une Kette avec Projekte n'envoie RIEN (ni elle, ni les autres)", async () => {
    const porten = { kette: vi.fn(async () => ({ gesetzt: 4 })) };
    const gesperrt = new Set(REAL_PROJEKTE.map((z) => z.id));
    const ord = REAL.find((z) => !gesperrt.has(z.id));
    for (const z of REAL_PROJEKTE) {
      const plan = { ketten: [{ id: ord.id, titel: ord.titel, von: ord.stufe, nach: 4 }, { id: z.id, titel: z.titel, von: z.stufe, nach: 4 }] };
      const res = await kettenAnwenden(plan, "Chefin: Maximum", porten, null, gesperrt);
      expect(res.fehler && res.fehler.code).toBe("einzeln");
      expect(res.gemacht).toEqual([]);
    }
    // le retour (Rückgängig) passe par la même porte
    const rueck = kettenRueckPlan([{ id: REAL_PROJEKTE[0].id, titel: "x", vorher: 1, nach: 4 }]);
    expect((await kettenAnwenden(rueck, "Chefin: zurück", porten, null, gesperrt)).fehler.code).toBe("einzeln");
    expect(porten.kette).toHaveBeenCalledTimes(0);
  });
  it("une Kette ordinaire passe la porte (la garde ne bloque pas tout)", async () => {
    const porten = { kette: vi.fn(async () => ({ gesetzt: 4 })) };
    const gesperrt = new Set(REAL_PROJEKTE.map((z) => z.id));
    const plan = kettenMaximumPlan(REAL, true);
    const res = await kettenAnwenden(plan, "Chefin: Maximum", porten, null, gesperrt);
    expect(res.fehler).toBe(null);
    expect(porten.kette).toHaveBeenCalledTimes(plan.ketten.length);
    expect(porten.kette.mock.calls.some((c) => gesperrt.has(c[0].kette))).toBe(false);
  });
  it("sans la liste (clé AUS) la porte est celle d'avant : elle envoie", async () => {
    const porten = { kette: vi.fn(async () => ({ gesetzt: 4 })) };
    const z = REAL_PROJEKTE[0];
    await kettenAnwenden({ ketten: [{ id: z.id, titel: z.titel, von: null, nach: 4 }] }, "Chefin: Maximum", porten);
    expect(porten.kette).toHaveBeenCalledTimes(1);
  });
});

describe("④ le Bereich vient de GEN", () => {
  const ketten = { "kette:a": [{ id: "a1", titel: "A", paie: false, von: [] }, { id: "a2", titel: "A2", paie: false, von: ["a1"] }], "kette:u": [{ id: "u1", titel: "U", paie: false, von: [] }], "kette:z": [{ id: "z1", titel: "Z", paie: false, von: [] }, { id: "z2", titel: "Z2", paie: true, von: ["z1"] }] };
  const gen = { ablaeufe: { a1: { d: "plan" }, a2: { d: "projekte" }, z1: { d: "plan" }, z2: { d: "lohn" } } };   // u1 : inconnu de GEN
  it("GEN décide : Projekte si d === « projekte » ; un membre inconnu (ou sans d) compte comme Projekte", () => {
    expect(istProjekteAblauf("a1", gen)).toBe(false);
    expect(istProjekteAblauf("a2", gen)).toBe(true);
    expect(istProjekteAblauf("u1", gen)).toBe(true);
    expect(istProjekteAblauf("nix", { ablaeufe: { nix: {} } })).toBe(true);
    expect(istProjekteAblauf("x", null)).toBe(true);
    expect(istProjekteAblauf("toString", gen)).toBe(true);
    const z = kettenZeilen({ domaenen: [] }, ketten, true, true, gen);
    expect(z.map((x) => [x.id, x.projekte])).toEqual([["kette:a", 1], ["kette:u", 1], ["kette:z", 0]]);   // la paie (z2) ne compte pas, z1 est du plan
  });
  it("un pult sans domaenen ne cache pas Projekte (R1) ; un pult qui dit « projekte » ne l'emporte pas sur GEN", () => {
    expect(kettenZeilen({ domaenen: [] }, ketten, true, true, gen).find((x) => x.id === "kette:a").projekte).toBe(1);
    const pultFaux = { domaenen: [{ id: "projekte", ablaeufe: [{ id: "a1" }, { id: "z1" }] }] };
    expect(kettenZeilen(pultFaux, ketten, true, true, gen).find((x) => x.id === "kette:z").projekte).toBe(0);
    expect(kettenZeilen(pultFaux, ketten, true, false, gen).find((x) => x.id === "kette:z").projekte).toBe(1);   // la règle du hotfix (clé AUS) : inchangée
  });
  it("la prod réelle : les 434 membres de Kette sont connus de GEN", () => {
    const m = Object.values(KETTEN).flat();
    expect(m.length).toBe(434);
    expect(m.filter((g) => !Object.prototype.hasOwnProperty.call(GEN.ablaeufe, g.id)).length).toBe(0);
  });
});

describe("⑤ les textes de « … auf Maximum »", () => {
  const p0 = lesen();
  // toutes les Ketten ordinaires à la Stufe 4 ; les membres de Projekte à 2 → Ketten avec Projekte non montées
  const pultAm4 = { ...p0, domaenen: p0.domaenen.map((d) => ({ ...d, ablaeufe: d.ablaeufe.map((a) => ({ ...a, eigen: { stufe: istProjekteAblauf(a.id) ? 2 : 4, quelle: "kette" } })) })) };
  const lauf = (extra) => mp(pultAm4, { ohneProjekte: true, vorschauStart: { plan: kettenMaximumPlan(kettenZeilen(pultAm4, undefined, true, true), true) }, ...extra });
  it("le 2e « Alle Ketten auf Maximum » : « Projekte bleibt manuell (n Ketten nicht angehoben). »", () => {
    const n = kettenProjekteOffen(kettenZeilen(pultAm4, undefined, true, true));
    expect(n).toBe(7);
    const html = lauf({ einzeln: true });
    expect(html).toContain("Projekte bleibt manuell (7 Ketten nicht angehoben).");
    expect(html).not.toContain("Alle Ketten stehen schon am Maximum.");
  });
  it("clé AUS : le texte du hotfix, comme avant", () => {
    const html = lauf({ einzeln: false });
    expect(html).toContain("Alle Ketten stehen schon am Maximum.");
    expect(html).not.toContain("Projekte bleibt manuell");
  });
  it("rien d'écarté : « Alle Ketten stehen schon am Maximum. » reste vrai", () => {
    const am4 = { ...p0, domaenen: p0.domaenen.map((d) => ({ ...d, ablaeufe: d.ablaeufe.map((a) => ({ ...a, eigen: { stufe: 4, quelle: "kette" } })) })) };
    expect(kettenProjekteOffen(kettenZeilen(am4, undefined, true, true))).toBe(0);
    const html = mp(am4, { ohneProjekte: true, einzeln: true, vorschauStart: { plan: kettenMaximumPlan(kettenZeilen(am4, undefined, true, true), true) } });
    expect(html).toContain("Alle Ketten stehen schon am Maximum.");
  });
  it("une seule Kette écartée : « 1 Kette »", () => {
    const k = { "kette:a": [{ id: "a1", titel: "A", paie: false, von: [] }] };
    expect(kettenProjekteOffen(kettenZeilen({ domaenen: [] }, k, true, true, { ablaeufe: { a1: { d: "projekte" } } }))).toBe(1);
  });
  it("le Bereich Projekte choisi : pas de bouton « Projekte: auf Maximum » ; les autres Bereiche l'ont", () => {
    const seite = (bereich, extra) => r(h(Pupitre, { start: p0, profil: "chefin", bereich, regelnAn: () => true, motorAn: () => false, ...extra }));
    const an = { maxOhneProjekteGate: () => true, kettenEinzelnGate: () => true };
    expect(seite("projekte", an)).not.toContain("pupitre-bereich-maximum");
    expect(seite("projekte", an)).not.toContain("Projekte: auf Maximum");
    expect(seite("plan", an)).toContain("pupitre-bereich-maximum");
    expect(seite("projekte", { maxOhneProjekteGate: () => true })).toContain("pupitre-bereich-maximum");   // la nôtre AUS : le hotfix
    expect(seite("projekte", { kettenEinzelnGate: () => true })).toContain("pupitre-bereich-maximum");     // sans la clé du hotfix : rien
  });
});
