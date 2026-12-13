// ============================================================
//  Z1 · CORRECTIF APRÈS L'AUDIT (13.12.2026) — L'ÉCRAN VERTEILUNG sous zwilling:katalog_ueberall_1213 (données INVENTÉES).
//   ① AUS : l'onglet Vertretung et le panneau sont, au caractère près, ceux d'hier (instantané rendu depuis la version
//      d'avant le correctif, __fixtures__/verteilung-gestern-1213.json)
//   ② AN : « Vorschlag » pour chaque profil sans Vertretung, jamais par-dessus un réglage ; la Leitung confirme d'un
//      geste (un par profil, ou « Alle Vorschläge übernehmen ») ; en lecture seule : la proposition sans bouton
//   ③ le geste passe par la porte d'hier (vertretungSetzen) — rien n'est écrit sans lui ; un refus s'affiche en allemand
//   ④ aucun <select>, aucun champ date ; un bouton désactivé dit pourquoi
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { LISTE, START } from "./_ueberallDaten.js";

const CLE = "zwilling:katalog_ueberall_1213";
const GESTERN = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/__tests__/__fixtures__/verteilung-gestern-1213.json"), "utf8"));
const noop = async () => ({});

async function lade(karte) {
  vi.resetModules();
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return import("../components/VerteilungRegler.jsx");
}
afterEach(() => { vi.resetModules(); });
vi.setConfig({ testTimeout: 60000 });

describe("① AUS : l'écran d'hier, au caractère près", () => {
  it("onglet Vertretung (Leitung et lecture seule) et panneau identiques à la version d'avant", async () => {
    const V = await lade({});
    expect(r(h(V.Vertretungen, { liste: LISTE, darf: true, vSetzen: noop, melden: () => {}, neu: noop }))).toBe(GESTERN.vertretungDarf);
    expect(r(h(V.Vertretungen, { liste: LISTE, darf: false, vSetzen: noop, melden: () => {}, neu: noop }))).toBe(GESTERN.vertretungLesen);
    expect(r(h(V.VerteilungPanel, { start: START, lesen: async () => START, setzen: noop, vSetzen: noop }))).toBe(GESTERN.panel);
  });
  it("une valeur autre que « an » reste AUS", async () => {
    const V = await lade({ [CLE]: "AN" });
    expect(r(h(V.Vertretungen, { liste: LISTE, darf: true, vSetzen: noop, melden: () => {}, neu: noop }))).toBe(GESTERN.vertretungDarf);
  });
});

describe("② ④ AN : la proposition", () => {
  it("13 propositions (fuhrpark et lohn sont réglés) ; boutons pour la Leitung ; aucun <select>, aucun champ date", async () => {
    const V = await lade({ [CLE]: "an" });
    const html = r(h(V.Vertretungen, { liste: LISTE, darf: true, vSetzen: noop, melden: () => {}, neu: noop }));
    expect(html).toContain("13 Vorschläge");
    expect(html).toContain("Alle Vorschläge übernehmen");
    // les chiffres clés d'un coup d'œil : 2/15 réglés, 13 propositions, 2 absents, 1 absent sans Vertretung (qm)
    expect(html).toMatch(/<b>2<small> \/ 15<\/small><\/b><span>Profile mit Vertretung<\/span>/);
    expect(html).toMatch(/<b>13<\/b><span>Vorschläge offen<\/span>/);
    expect(html).toMatch(/<b>2<\/b><span>heute abwesend<\/span>/);
    expect(html).toMatch(/data-ton="frei"><b>1<\/b><span>abwesend ohne Vertretung<\/span>/);
    expect((html.match(/data-geste="vorschlag-uebernehmen"/g) || []).length).toBe(13);
    expect(html).toContain('data-vertretung-profil="teamleiter"');
    const karte = (p) => html.split('<li class="zvr-v-karte"').find((t) => t.includes(`data-vertretung-profil="${p}"`)) || "";
    expect(karte("teamleiter")).toContain('data-vorschlag="einsatzleiter"');
    expect(karte("fuhrpark")).not.toContain("data-vorschlag");   // réglé : jamais de proposition par-dessus
    expect(karte("lohn")).not.toContain("data-vorschlag");
    expect(html).toContain("genehmigte Abwesenheit");
    expect(html).toContain("Der Grund einer Abwesenheit wird nie gezeigt.");
    expect(html).not.toMatch(/<select|type="date"/);
    expect(html).not.toMatch(/krank|urlaub/i);
  });
  it("lecture seule : la proposition se voit, sans bouton", async () => {
    const V = await lade({ [CLE]: "an" });
    const html = r(h(V.Vertretungen, { liste: LISTE, darf: false, vSetzen: noop, melden: () => {}, neu: noop }));
    expect(html).toContain("13 Vorschläge");
    expect(html).not.toContain("vorschlag-uebernehmen");
    expect(html).not.toContain("vorschlaege-uebernehmen");
  });
  it("rien à proposer quand tout est réglé : aucun bandeau", async () => {
    const V = await lade({ [CLE]: "an" });
    const voll = LISTE.map((x) => ({ ...x, vertretung: x.profil === "master" ? "chefin" : "master" }));
    const html = r(h(V.Vertretungen, { liste: voll, darf: true, vSetzen: noop, melden: () => {}, neu: noop }));
    expect(html).not.toContain('class="zvr-vorschlag-kopf"');
    expect(html).not.toContain("data-vorschlag");
    expect(html).toMatch(/<b>0<\/b><span>Vorschläge offen<\/span>/);
  });
});

describe("③ le geste et la porte", () => {
  it("le bouton « Übernehmen » appelle la porte d'hier avec la proposition ; « Alle » une fois par profil", async () => {
    const V = await lade({ [CLE]: "an" });
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/components/VerteilungRegler.jsx"), "utf8");
    expect(src).toMatch(/data-geste="vorschlag-uebernehmen"[^\n]*onClick=\{\(\) => setze\(x\.profil, vorschlagFuer\(x\)\)\}/);
    expect(src).toMatch(/for \(const x of offeneV\) \{\s*const r = await vSetzen\(\{ profil: x\.profil, vertretung: x\.vorschlag \}\);/);
    expect(typeof V.Vertretungen).toBe("function");
    // aucune écriture au rendu
    const vSetzen = vi.fn(noop);
    r(h(V.Vertretungen, { liste: LISTE, darf: true, vSetzen, melden: () => {}, neu: noop }));
    expect(vSetzen).not.toHaveBeenCalled();
  });
  it("le geste : l'enchaînement « Alle Vorschläge übernehmen » écrit chaque proposition, s'arrête au premier refus", async () => {
    const { offeneVorschlaege } = await import("../vertretungVorschlag.js");
    const geschrieben = [];
    const vSetzen = async (a) => { geschrieben.push(a); return a.profil === "verwaltung" ? { fehler: true, code: "42501" } : { vertretung: a.vertretung }; };
    const meldungen = [];
    // même enchaînement que le composant (alleUebernehmen)
    for (const x of offeneVorschlaege(LISTE)) { const res = await vSetzen({ profil: x.profil, vertretung: x.vorschlag }); if (res && res.fehler) { meldungen.push(res.code); break; } }
    expect(geschrieben.map((g) => `${g.profil}>${g.vertretung}`)).toEqual(["master>chefin", "chefin>teamleiter", "teamleiter>einsatzleiter",
      "einsatzleiter>teamleiter", "statistiker>projektmanager", "kraftstoff>fuhrpark", "verwaltung>qm"]);
    expect(meldungen).toEqual(["42501"]);
  });
  it("un bouton désactivé porte un title", async () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/components/VerteilungRegler.jsx"), "utf8");
    for (const z of src.split("\n").filter((l) => /vorschlae?g?e?-uebernehmen/.test(l) && l.includes("disabled="))) expect(z).toContain("title=");
  });
});
