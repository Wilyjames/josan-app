// ============================================================
//  19.12.2026 · C2-ZWEI-TABS-C1 (F48) — AUSFÜHRUNG (v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx, LOT E) à DEUX ONGLETS
//  (méthode R7 B) : deux contextes Chromium, le VRAI écran, les VRAIS exécuteurs de la Vernetzung (jaSagen, neinSagen,
//  rueckgaengigMachen, src/lib/vernetzung/ausfuehren.js) branchés sur le serveur PGlite partagé (toutes les migrations,
//  dont 20261217120400 vernetzung_auftraege et 20261218490000 R6). Le geste « banc.zaehler » compte ses écritures métier
//  côté serveur de banc (comme une écriture réelle : elle survit à l'onglet). Compte : Geschäftsführung (inventé).
//   ① A « Ja, ausführen », puis B (écran d'avant) « Nein » : la porte à états refuse (« Auftrag ist schon … »),
//      B lit « Nicht ausgeführt — bitte erneut versuchen. » et relit — rien de perdu — ÉCARTÉ.
//   ② PERTE / DOUBLE EFFET MUET (it.fails) : A et B « Ja, zurücknehmen » presque ensemble sur le même ordre exécuté.
//      V2Ausfuehrung zurueck() relit l'ordre (« ausgefuehrt ») puis rueckgaengigMachen() exécute le geste de retour
//      AVANT que le serveur ne marque « rueckgaengig » : les deux onglets défont l'écriture métier ; B lit
//      « Nicht ausgeführt » alors que SON retour a bien écrit.
//   ③ B « Zurücknehmen » APRÈS A (séquentiel) : refusé, rien écrit — ÉCARTÉ.
//   ④ double clic sur « Ja, ausführen » : un seul geste exécuté — ÉCARTÉ.
//   ⑤ hors ligne puis en ligne (« Nein ») : refus dit, état inchangé ; en ligne : abgelehnt — ÉCARTÉ.
//  VERSION ROUGE : ZWEI_TABS_ROT=1 lance ② en it(...).
//  RACCORD C1 (19.12) : corrigé sous fix:vernetzung_rueckgaengig_1218 (migration 20261218581000) — ② est un it(...) clé AN ;
//  ZWEI_TABS_AUS=1 : clé AUS, ② redevient it.fails.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen, onglets, BRUECKE, bis, text, warte } from "./_zwei-tabs.js";

// RACCORD C1 §2 (19.12) : corrigé sous fix:vernetzung_rueckgaengig_1218 — ② passe en it(...) clé AN ;
// ZWEI_TABS_AUS=1 rejoue clé AUS en it.fails (le défaut d'hier, intact AUS).
const AUS = process.env.ZWEI_TABS_AUS === "1";
const belegt = AUS ? it.fails : it;

const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { gesteRegistrieren, gesteVon } from "src/lib/vernetzung/gesten.js";
import { jaSagen, neinSagen, rueckgaengigMachen } from "src/lib/vernetzung/ausfuehren.js";
import { V2Ausfuehrung } from "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx";
${BRUECKE}
schalterLeserSetzen(() => ({ "concept:v2_ausfuehrung_1218": "an", "concept:v2_dossier_1218": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an"${AUS ? "" : ', "fix:vernetzung_rueckgaengig_1218": "an"'} }));
const rpc = async (n, a) => { try { const d = await __rpcRoh(n, a); return d == null ? { fehler: true, code: "" } : d; } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; } };
const P = { anlegen: (a) => rpc("zwilling_auftrag_anlegen", a), lesen: (a = {}) => rpc("zwilling_auftraege_lesen", a), ja: (a) => rpc("zwilling_auftrag_ja", a),
  nein: (a) => rpc("zwilling_auftrag_nein", a), erledigt: (a) => rpc("zwilling_auftrag_erledigt", a), rueckgaengig: (a) => rpc("zwilling_auftrag_rueckgaengig", a),
  rueckReservieren: (a) => rpc("zwilling_auftrag_rueckgaengig_reservieren", a), rueckAbschliessen: (a) => rpc("zwilling_auftrag_rueckgaengig_abschliessen", a) };
gesteRegistrieren({ id: "banc.zaehler", text: "Banc: zählen", ablauf: "D9.r6.zeuge", entwurf: () => ({}),
  ausfuehren: async () => { const r = await __rpcRoh("__geschaeft", { art: "ausfuehren" }); return { ok: true, n: r.n }; },
  rueckgaengig: async () => { await __rpcRoh("__geschaeft", { art: "rueckgaengig" }); } });
const dienste = { rpc, gesteVon, ja: (a) => jaSagen(a, {}, P), nein: (a) => neinSagen(a, "", P), rueckgaengig: (a) => rueckgaengigMachen(a, {}, P),
  auftragLesen: async (id) => { const l = await P.lesen({ p_status: ["ausgefuehrt"] }); return Array.isArray(l) ? l.find((x) => x && x.id === id) || null : null; } };
window.__start = () => createRoot(document.getElementById("wurzel")).render(h(V2Ausfuehrung, { dienste, adresse: "" }));
`;

let S; let B; let nr = 0;
const geschaeft = { ausfuehren: 0, rueckgaengig: 0, verzoegerung: 0 };
const auftragStatus = async (id) => (await S.q("select status from public.zwilling_auftraege where id = $1", [id]))[0].status;
/** Un dossier R6 décidé, avec son ordre de la Vernetzung (niveau 3 : « wartet_ja »). → { id, auftrag } */
async function dossierMitAuftrag() {
  nr += 1;
  const id = `ent-${(0xabc000 + nr).toString(16).padStart(16, "0")}`;
  const ok = await S.rpc("zwilling_entscheidung_speichern", { p_id: id, p_objekt: `Baustelle T-${nr}`, p_diagnose: { stichtag: 1 }, p_mandat: {},
    p_optionen: [{ id: "var-erinnern", name: "Erinnern", geste: "banc.zaehler", ablauf: "D9.r6.zeuge" }] });
  if (!ok || ok.__fehler !== undefined) throw new Error("speichern " + JSON.stringify(ok));
  const a = await S.rpc("zwilling_auftrag_anlegen", { p_geste: "banc.zaehler", p_ablauf: "D9.r6.zeuge", p_schritt: null, p_entwurf: {}, p_stufe: 3, p_schluessel: `v2dossier:${id}:var-erinnern` });
  if (!a || a.__fehler !== undefined) throw new Error("anlegen " + JSON.stringify(a));
  const e = await S.rpc("zwilling_entscheidung_entscheiden", { p_id: id, p_option: "var-erinnern", p_effekt: "wartet_ja", p_auftrag_id: a.id });
  if (!e || e.__fehler !== undefined) throw new Error("entscheiden " + JSON.stringify(e));
  return { id, auftrag: a.id };
}
const zeile = (id) => `[data-dossier="${id}"]`;
const knopf = (t, id, name) => t.page.locator(zeile(id)).getByRole("button", { name, exact: true });
const da = (t, id) => bis(t.page, (s) => !!document.querySelector(s), zeile(id));
const meldung = (t, re) => bis(t.page, (r) => new RegExp(r).test(document.body.innerText), re);

beforeAll(async () => {
  S = await serverBauen();
  await S.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.r6.zeuge', 'alle', 2)");
  await S.schalter({ "zwilling:regler_1213": "an", "concept:v2_dossier_1218": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an" });
  S.extra = { __geschaeft: async ({ art }) => { if (geschaeft.verzoegerung) await warte(geschaeft.verzoegerung); geschaeft[art] += 1; return { n: geschaeft[art] }; } };
  B = await onglets(EINGANG, S);
  if (B.grund) throw new Error("Chromium : " + B.grund);
}, 1_800_000);
afterAll(async () => { if (B && B.zu) await B.zu(); if (S) await S.db.close(); });

describe("Ausführung · deux onglets (pose m)", () => {
  it("① A « Ja », puis B « Nein » sur l'écran d'avant : refusé ET dit, l'exécution de A tient", async () => {
    const d = await dossierMitAuftrag();
    const a = await B.tab("A"); const b = await B.tab("B");
    expect(await da(a, d.id)).toBe(true); expect(await da(b, d.id)).toBe(true);
    const vor = geschaeft.ausfuehren;
    await knopf(a, d.id, "Ja, ausführen").click();
    expect(await meldung(a, "Ausgeführt\\.")).toBe(true);
    expect(await auftragStatus(d.auftrag)).toBe("ausgefuehrt");
    expect(geschaeft.ausfuehren).toBe(vor + 1);
    await knopf(b, d.id, "Nein").click();                       // B n'a pas relu : il voit encore « wartet »
    expect(await meldung(b, "Nicht ausgeführt — bitte erneut versuchen")).toBe(true);
    expect(await auftragStatus(d.auftrag)).toBe("ausgefuehrt");   // rien de perdu
    expect(await bis(b.page, (s) => document.querySelector(s)?.getAttribute("data-zustand") === "erfolgreich", zeile(d.id))).toBe(true);   // B relit
  }, 120000);

  belegt("② A et B « Ja, zurücknehmen » presque ensemble : le retour métier n'est écrit qu'UNE fois", async () => {
    const d = await dossierMitAuftrag();
    await S.rpc("zwilling_auftrag_ja", { p_id: d.auftrag });
    await S.rpc("zwilling_auftrag_erledigt", { p_id: d.auftrag, p_ok: true, p_ergebnis: {} });
    const a = await B.tab("A2"); const b = await B.tab("B2");
    expect(await da(a, d.id)).toBe(true); expect(await da(b, d.id)).toBe(true);
    await knopf(a, d.id, "Rückgängig …").click(); await knopf(b, d.id, "Rückgängig …").click();
    const vor = geschaeft.rueckgaengig;
    geschaeft.verzoegerung = 400;                               // le geste de retour prend un peu de temps (réseau, écriture)
    await Promise.all([knopf(a, d.id, "Ja, zurücknehmen").click(), knopf(b, d.id, "Ja, zurücknehmen").click()]);
    await meldung(a, "Rückgängig gemacht|Nicht ausgeführt"); await meldung(b, "Rückgängig gemacht|Nicht ausgeführt");
    await warte(1200); geschaeft.verzoegerung = 0;
    const ergebnis = { retours: geschaeft.rueckgaengig - vor, status: await auftragStatus(d.auftrag),
      a: (await text(a.page)).match(/Rückgängig gemacht|Nicht ausgeführt[^\n]*/)?.[0], b: (await text(b.page)).match(/Rückgängig gemacht|Nicht ausgeführt[^\n]*/)?.[0] };
    expect(ergebnis.status).toBe("rueckgaengig");
    expect(ergebnis.retours, JSON.stringify(ergebnis)).toBe(1);
  }, 120000);

  it("③ B « Ja, zurücknehmen » APRÈS A : refusé et dit, aucun second retour", async () => {
    const d = await dossierMitAuftrag();
    await S.rpc("zwilling_auftrag_ja", { p_id: d.auftrag });
    await S.rpc("zwilling_auftrag_erledigt", { p_id: d.auftrag, p_ok: true, p_ergebnis: {} });
    const a = await B.tab("A3"); const b = await B.tab("B3");
    expect(await da(a, d.id)).toBe(true); expect(await da(b, d.id)).toBe(true);
    const vor = geschaeft.rueckgaengig;
    await knopf(a, d.id, "Rückgängig …").click(); await knopf(a, d.id, "Ja, zurücknehmen").click();
    expect(await meldung(a, "Rückgängig gemacht")).toBe(true);
    await knopf(b, d.id, "Rückgängig …").click(); await knopf(b, d.id, "Ja, zurücknehmen").click();
    expect(await meldung(b, "Nicht ausgeführt — bitte erneut versuchen")).toBe(true);
    expect(geschaeft.rueckgaengig).toBe(vor + 1);
    expect(await auftragStatus(d.auftrag)).toBe("rueckgaengig");
  }, 120000);

  it("④ double clic sur « Ja, ausführen » : un seul geste exécuté", async () => {
    const d = await dossierMitAuftrag();
    const c = await B.tab("C");
    expect(await da(c, d.id)).toBe(true);
    const vor = geschaeft.ausfuehren;
    await knopf(c, d.id, "Ja, ausführen").dblclick();
    expect(await meldung(c, "Ausgeführt\\.")).toBe(true);
    await warte(800);
    expect(geschaeft.ausfuehren).toBe(vor + 1);
    expect(await auftragStatus(d.auftrag)).toBe("ausgefuehrt");
  }, 120000);

  it("⑤ hors ligne : « Nein » refusé et dit, rien changé ; en ligne : abgelehnt", async () => {
    const d = await dossierMitAuftrag();
    const e = await B.tab("E");
    expect(await da(e, d.id)).toBe(true);
    e.offline = true;
    await knopf(e, d.id, "Nein").click();
    expect(await meldung(e, "Nicht ausgeführt — bitte erneut versuchen|nicht gelesen")).toBe(true);
    expect(await auftragStatus(d.auftrag)).toBe("wartet_ja");
    e.offline = false;
    const f = await B.tab("E-wieder");
    expect(await da(f, d.id)).toBe(true);
    await knopf(f, d.id, "Nein").click();
    expect(await meldung(f, "Abgelehnt\\.")).toBe(true);
    expect(await auftragStatus(d.auftrag)).toBe("abgelehnt");
  }, 120000);
});
