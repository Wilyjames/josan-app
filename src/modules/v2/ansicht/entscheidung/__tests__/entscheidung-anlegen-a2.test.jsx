// ============================================================
//  V2 · ENTSCHEIDUNG ANLEGEN (correction A2, 19.12.2026) — l'écran qui crée, pré-vérifie et décide un dossier stocké.
//   ① clé AUS (concept:v2_entscheidung_anlegen_1219, ou le dossier stocké AUS, ou carte en panne) : entscheidungDazu() rend
//      null, rien lu, rien appelé ; droit role_permissions « ansicht.entscheidungen » ; l'hôte MeinZwillingD1 n'a reçu aucune
//      ligne ; modèle pur ; règles d'UI (ni <select>, ni px, ni « h », ni paie)
//   ② modèle : dossier construit (id stable, sources lues / « nicht gelesen »), gestes sans paie, relecture, textes
//   ③ l'écran avec la VRAIE main de la Vernetzung (stufeHandeln, neinSagen ; serveur simulé) : créer → pré-vérifier →
//      décider (un ordre « v2dossier:<id>:<option> ») ; G7 refuse un dossier dont la source a changé (aucun ordre) ; deux
//      onglets : le second lit « Inzwischen geändert — bitte neu laden. », aucun second ordre
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { VERNETZUNG_SCHALTER } from "../../../../../lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../../../../../lib/vernetzung/leser.js";
import { gesteRegistrieren, gestenAlle, _bancGestenLeeren } from "../../../../../lib/vernetzung/gesten.js";
import { stufeHandeln, neinSagen } from "../../../../../lib/vernetzung/ausfuehren.js";
import { hatRecht } from "../../../../../lib/rechte.js"; import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, ZWEI_TABS_SCHALTER, auftragSchluessel } from "../../../dossier/speicher.js";
import { ANLEGEN_SCHALTER, ANLEGEN_RECHT, anlegenAn } from "../schalter.js";
import { dossierBauen, gestenWahl, versionenAus, grundText, WIRKUNG_TEXT } from "../modell.js";
import { EntscheidungAnlegen, entscheidungDazu } from "../EntscheidungAnlegen.jsx";

const DIR = "src/modules/v2/ansicht/entscheidung";
const ALLE = [ANLEGEN_SCHALTER, SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, ZWEI_TABS_SCHALTER];
const karte = (an = ALLE) => (k) => an.includes(k);
const LESUNG = (version = "v1") => ({ stand: [{ quelle: "Wochenplan", stand: "gelesen", version }, { quelle: "Fahrzeuge", stand: "nicht gelesen", version: null }] });

/** serveur simulé : ordres de la Vernetzung + dossiers R6 (speichern, lesen, vorpruefen, reservieren, entscheiden). */
function server() {
  const auftraege = new Map(); const dossiers = new Map(); const reserviert = new Map();
  const porten = {
    anlegen: async (a) => { const z = { id: `auftrag-${auftraege.size + 1}`, schluessel: a.p_schluessel, geste: a.p_geste, stufe: a.p_stufe,
      status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; auftraege.set(z.id, z); return { ...z, neu: true }; },
    nein: async ({ p_id }) => { const a = auftraege.get(p_id); if (!a) return { fehler: true, code: "22023" }; a.status = "abgelehnt"; return { ...a }; },
  };
  const zeile = (d) => ({ ...d, optionen: d.optionen.map((o) => ({ ...o })) });
  const rpc = vi.fn(async (name, a) => {
    if (name === "zwilling_entscheidung_speichern") {
      if (!dossiers.has(a.p_id)) dossiers.set(a.p_id, { id: a.p_id, objekt: a.p_objekt, diagnose: a.p_diagnose, mandat: a.p_mandat, optionen: a.p_optionen, phase: "gespeichert" });
      return zeile(dossiers.get(a.p_id));
    }
    if (name === "zwilling_entscheidungen_lesen") return [...dossiers.values()].filter((d) => !a.p_id || d.id === a.p_id).map(zeile);
    const d = dossiers.get(a.p_id);
    if (!d) return { fehler: true, code: "22023" };
    if (name === "zwilling_entscheidung_vorpruefen") {
      const v = d.diagnose.versionen || {};
      const geaendert = Object.keys(v).filter((q) => a.p_relesen[q] != null && a.p_relesen[q] !== v[q]).map((quelle) => ({ quelle }));
      const nichtGelesen = Object.keys(v).filter((q) => a.p_relesen[q] == null);
      return { gueltig: !geaendert.length && !nichtGelesen.length && Object.keys(v).length > 0, geaendert, nicht_gelesen: nichtGelesen, ohne_quellen: !Object.keys(v).length };
    }
    if (name === "zwilling_entscheidung_reservieren") {
      if (d.phase !== "gespeichert" || (reserviert.has(d.id) && reserviert.get(d.id) !== a.p_option)) return { fehler: true, code: "40001" };
      reserviert.set(d.id, a.p_option); return { id: d.id, option: a.p_option };
    }
    if (name === "zwilling_entscheidung_entscheiden") {
      if (d.phase !== "gespeichert") return { fehler: true, code: "22023" };
      Object.assign(d, { phase: "entschieden", gewaehlt: a.p_option, effekt: a.p_effekt, auftrag_id: a.p_auftrag_id }); return zeile(d);
    }
    return { fehler: true, code: "42883" };
  });
  return { auftraege, dossiers, porten, rpc };
}
let S; let lesung;
const dienste = () => ({ rpc: S.rpc, gesten: () => gestenAlle(), lesung: async () => lesung,
  handeln: (a) => stufeHandeln(a, { ablauf: { "D9.e.zeuge": 3 } }, S.porten), nein: (a, g) => neinSagen(a, g, S.porten),
  jetzt: () => Date.UTC(2026, 11, 19, 9, 30) });
beforeEach(() => {
  S = server(); lesung = LESUNG(); _bancGestenLeeren();
  gesteRegistrieren({ id: "e.erinnern", ablauf: "D9.e.zeuge", text: "Erinnerung senden", entwurf: () => ({ tage: 3 }), ausfuehren: async () => ({}) });
  gesteRegistrieren({ id: "lohn.vorschlag", ablauf: "D9.lohn", text: "Lohnvorschlag", entwurf: () => ({}) });
  vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
});
afterEach(() => { abbauen(); vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); akteurLeserSetzen(null); });

async function bildschirm(k = karte()) {
  const el = createElement(EntscheidungAnlegen, { dienste: dienste(), karte: k });
  zeichnen(el); await ruhe(); await ruhe();
  const r = { el, z: zeichnen(el) };
  r.neu = () => { r.z = zeichnen(el); return r.z; };
  r.knopf = (pred) => r.z.finde((x) => x.tag === "button" && pred(x, r.z.text(x)));
  r.feld = (name) => r.z.finde((x) => x.tag === "input" && x.props["data-feld"] === name)[0];
  return r;
}
async function anlegen(r, objekt, optionen) {
  r.feld("objekt").props.onChange({ target: { value: objekt } }); r.neu();
  for (const [i, [name, geste]] of optionen.entries()) {
    if (i >= 2) { r.knopf((_, t) => t === "Option hinzufügen")[0].props.onClick(); r.neu(); }
    r.feld(`option-${i}`).props.onChange({ target: { value: name } }); r.neu();
    if (geste) { r.z.finde((x) => x.tag === "button" && x.props["data-geste-wahl"] === geste)[i].props.onClick(); r.neu(); }
  }
  await r.knopf((x) => x.props["data-v2a"] === "speichern")[0].props.onClick(); await ruhe(); await ruhe(); r.neu();
}

describe("A2 · ① clé AUS, droit, hôte, pureté, UI", () => {
  it("AUS (une des deux clés absente, carte vide, carte en panne) : null, rien lu, rien appelé", () => {
    const recht = vi.fn(() => true);
    for (const k of [() => false, karte([ANLEGEN_SCHALTER]), karte([SPEICHER_SCHALTER]), () => { throw new Error("x"); }]) {
      expect(anlegenAn(k)).toBe(false);
      expect(entscheidungDazu(k, recht)).toBe(null);
    }
    expect(recht).not.toHaveBeenCalled();
    expect(entscheidungDazu()).toBe(null);   // carte réelle vide en banc
  });
  it("droit : role_permissions « ansicht.entscheidungen » (table vivante, puis standard) ; sans droit → null", () => {
    expect(ANLEGEN_RECHT).toBe("ansicht.entscheidungen");
    expect(entscheidungDazu(karte(), () => false)).toBe(null);
    expect(entscheidungDazu(karte(), () => { throw new Error("x"); })).toBe(null);
    const el = entscheidungDazu(karte(), (n) => n === "ansicht.entscheidungen", () => true);
    expect(el && el.type).toBe(EntscheidungAnlegen);
    expect(hatRecht(ANLEGEN_RECHT, "master")).toBe(true);
    expect(hatRecht(ANLEGEN_RECHT, "mitarbeiter")).toBe(false);
    // G14 (23.12.2026) : dans l'app personne n'appelle setRechteProfil ; le profil est celui de l'acteur (akteurKarte). Avant : refusé à tous.
    akteurLeserSetzen(() => ({ rolle: "mitarbeiter", drole: "mitarbeiter" })); expect(entscheidungDazu(karte(), undefined, () => true)).toBe(null);
    for (const drole of ["master", "chefin"]) { akteurLeserSetzen(() => ({ drole })); expect(entscheidungDazu(karte(), undefined, () => true).type).toBe(EntscheidungAnlegen); }   // A44 : + compte du bureau
    akteurLeserSetzen(() => ({ drole: "master" })); expect(entscheidungDazu(karte(), undefined, () => false)).toBe(null); expect(entscheidungDazu({}, undefined, () => true)).toBe(null);
    akteurLeserSetzen(null); expect(entscheidungDazu(karte(), undefined, () => true)).toBe(null);
  });
  it("l'hôte MeinZwillingD1 : l'import sur une ligne existante, l'appel sur les deux lignes existantes, aucune ligne ajoutée", () => {
    const s = fs.readFileSync("src/modules/zwillingRegler/premium/MeinZwillingD1.jsx", "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(s.match(/\{extra\}\{entscheidungDazu\(\)\}\{ausfuehrerAn\(\) \? <ZwillingAuftraege \/> : null\}\{ausfuehrungDazu\(\)\}<\/ZusatzRahmen>/g).length).toBe(2);
    expect(s).toMatch(/V2Ausfuehrung\.jsx"; import \{ entscheidungDazu \} from "\.\.\/\.\.\/v2\/ansicht\/entscheidung\/EntscheidungAnlegen\.jsx";/);
  });
  it("ni <select>, ni px (sauf 1px), ni « h » pour les heures, ni paie ; modell.js sans I/O", () => {
    for (const f of ["schalter.js", "modell.js", "EntscheidungAnlegen.jsx"]) {
      const src = fs.readFileSync(`${DIR}/${f}`, "utf8").replace(/\/\/.*$/gm, "");
      expect(/<select\b/.test(src)).toBe(false); expect(/\b(?!1px)\d+px\b/.test(src)).toBe(false); expect(/\d\s?h\b/.test(src)).toBe(false);
      expect(/gehalt|stundensatz|betrag/i.test(src)).toBe(false);
      expect(/\(\?<[=!]/.test(src)).toBe(false);
    }
    const m = fs.readFileSync(`${DIR}/modell.js`, "utf8");
    expect(m).not.toMatch(/supabase|fetch\(|Date\.now|new Date/);
  });
});

describe("A2 · ② modèle", () => {
  it("dossier : id stable, sources lues et « nicht gelesen », options avec leur geste", () => {
    const f = { objekt: "Baustelle B-7: Fahrer fehlt", optionen: [{ name: "Erinnern", geste: "e.erinnern" }, { name: "Abwarten", geste: null }, { name: "", geste: null }] };
    const o = { stichtag: 29400000, verantwortlich: "Büro", anschluss: LESUNG(), erlaubt: ["e.erinnern"] };
    const a = dossierBauen(f, o); const b = dossierBauen(f, o);
    expect(a.ok).toBe(true); expect(a.dossier.id).toBe(b.dossier.id); expect(a.dossier.id).toMatch(/^ent-[0-9a-f]{16}$/);
    expect(a.dossier.varianten.map((v) => v.name)).toEqual(["Erinnern", "Abwarten"]);
    expect(Object.values(a.gesten)).toEqual([{ geste: "e.erinnern" }]);
    expect(a.dossier.ausgang.versionen).toEqual({ Wochenplan: "v1" });
    expect(a.dossier.ausgang.fehlendeLesung).toEqual(["Fahrzeuge"]);
    expect(dossierBauen({ ...f, objekt: "B-8" }, o).dossier.id).not.toBe(a.dossier.id);
    expect(dossierBauen(f, { ...o, anschluss: null }).ok).toBe(true);   // rien lu : la pré-vérification le dira
  });
  it("refus : objet, options, doublon, geste inconnu ou de paie, profil", () => {
    const o = { stichtag: 1, verantwortlich: "Büro", erlaubt: ["e.erinnern"] };
    expect(dossierBauen({ objekt: " ", optionen: [{ name: "A" }] }, o).fehler).toBe("Objekt fehlt");
    expect(dossierBauen({ objekt: "X", optionen: [{ name: "" }] }, o).fehler).toBe("Keine Option");
    expect(dossierBauen({ objekt: "X", optionen: [{ name: "A" }, { name: "a" }] }, o).fehler).toBe("Zwei Optionen mit demselben Namen");
    expect(dossierBauen({ objekt: "X", optionen: [{ name: "A", geste: "lohn.vorschlag" }] }, { ...o, erlaubt: ["lohn.vorschlag"] }).fehler).toBe("Unbekannte Geste");
    expect(dossierBauen({ objekt: "X", optionen: [{ name: "A", geste: "x.y" }] }, o).fehler).toBe("Unbekannte Geste");
    expect(dossierBauen({ objekt: "X", optionen: [{ name: "A" }] }, { ...o, verantwortlich: "" }).fehler).toBe("Profil fehlt");
    expect(dossierBauen({ objekt: "X", optionen: Array.from({ length: 7 }, (_, i) => ({ name: `O${i}` })) }, o).fehler).toBe("Höchstens 6 Optionen");
  });
  it("gestes sans paie ; relecture ; textes", () => {
    expect(gestenWahl(gestenAlle()).map((g) => g.id)).toEqual(["e.erinnern"]);
    expect(versionenAus(LESUNG("v2"))).toEqual({ Wochenplan: "v2", Fahrzeuge: null });
    expect(versionenAus(null)).toEqual({});
    expect(grundText({ grund: "inzwischen_geaendert" })).toBe("Inzwischen geändert — bitte neu laden.");
    expect(grundText({ grund: "server", code: "42501" })).toBe("Nur für das Büro.");
    expect(Object.keys(WIRKUNG_TEXT)).toEqual(["nichts", "signal", "vorschlag", "wartet_ja", "einspruch_frist"]);
  });
});

describe("A2 · ③ l'écran avec la main de la Vernetzung", () => {
  it("créer → pré-vérifier → décider : un ordre « v2dossier:<id>:<option> », le dossier quitte « Offene Dossiers »", async () => {
    const r = await bildschirm();
    expect(r.z.allesText()).toContain("Kein offenes Dossier");
    expect(r.z.allesText()).not.toContain("Lohnvorschlag");                 // geste de paie jamais proposé
    await anlegen(r, "Baustelle B-7: Fahrer fehlt", [["Erinnern", "e.erinnern"], ["Abwarten", null], ["Umplanen", null]]);
    expect(r.z.allesText()).toContain("Dossier gespeichert.");
    expect(S.dossiers.size).toBe(1);
    const [d] = [...S.dossiers.values()];
    expect(d.optionen.map((o) => [o.name, o.geste])).toEqual([["Erinnern", "e.erinnern"], ["Abwarten", null], ["Umplanen", null]]);
    expect(d.mandat.verantwortlich).toBe("Büro");
    expect(r.z.allesText()).toContain("Erinnern (Erinnerung senden) · Abwarten (Nur lesen) · Umplanen (Nur lesen)");
    await r.knopf((x) => x.props["data-v2a"] === "pruefen")[0].props.onClick(); await ruhe(); await ruhe(); r.neu();
    expect(r.z.allesText()).toContain("Quellen unverändert.");
    const w = r.knopf((x) => x.props["data-v2a"] === "waehlen");
    expect(w.length).toBe(1);                                              // seules les options avec geste se décident
    await w[0].props.onClick(); await ruhe(); await ruhe(); r.neu();
    expect(r.z.allesText()).toContain("Entschieden. Der Auftrag wartet auf Ja.");
    expect(S.auftraege.size).toBe(1);
    expect([...S.auftraege.values()][0].schluessel).toBe(auftragSchluessel(d.id, d.optionen[0].id));
    expect(d.phase).toBe("entschieden");
    expect(r.z.allesText()).toContain("Kein offenes Dossier");
  });
  it("G7 : la source a changé depuis le diagnostic → aucun ordre, la phrase dit quoi", async () => {
    const r = await bildschirm();
    await anlegen(r, "Baustelle C", [["Erinnern", "e.erinnern"]]);
    lesung = LESUNG("v2");
    await r.knopf((x) => x.props["data-v2a"] === "waehlen")[0].props.onClick(); await ruhe(); await ruhe(); r.neu();
    expect(r.z.allesText()).toContain("Seit der Diagnose geändert: Wochenplan. Neue Freigabe nötig.");
    expect(S.auftraege.size).toBe(0);
    expect([...S.dossiers.values()][0].phase).toBe("gespeichert");
  });
  it("deux onglets : le second lit « Inzwischen geändert — bitte neu laden. », aucun second ordre", async () => {
    const a = await bildschirm();
    await anlegen(a, "Baustelle D", [["Erinnern", "e.erinnern"], ["Nochmal", "e.erinnern"]]);
    const [k1, k2] = a.knopf((x) => x.props["data-v2a"] === "waehlen");
    await k1.props.onClick(); await ruhe(); await ruhe();
    await k2.props.onClick(); await ruhe(); await ruhe(); a.neu();       // l'écran d'avant (même liste) : second onglet
    expect(a.z.allesText()).toContain("Inzwischen geändert — bitte neu laden.");
    expect(S.auftraege.size).toBe(1);
  });
  it("lecture en panne : « Dossiers nicht gelesen » ; enregistrement refusé : dit, sans code brut", async () => {
    S.rpc.mockImplementation(async () => ({ fehler: true, code: "42501" }));
    const r = await bildschirm();
    expect(r.z.allesText()).toContain("Dossiers nicht gelesen");
    await anlegen(r, "Baustelle E", [["Erinnern", "e.erinnern"]]);
    expect(r.z.allesText()).toContain("Nur für das Büro.");
    expect(r.z.allesText()).not.toContain("42501");
  });
});
