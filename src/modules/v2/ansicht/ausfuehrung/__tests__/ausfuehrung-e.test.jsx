// ============================================================
//  V2 · AUSFÜHRUNG LOT E (18.12.2026) — l'écran d'exécution des dossiers de décision (concept 14.1, 14.2, 14.4).
//   ① clé AUS (concept:v2_ausfuehrung_1218, ou le dossier stocké AUS) : ausfuehrungDazu() rend null, rien lu ; l'hôte
//      MeinZwillingD1 ne fait que l'appeler (aucune ligne ajoutée) ; brique stand.js pure ; règles d'UI
//   ② états lus de l'ORDRE (jointure) : erfolgreich / abgelehnt / wartet / ohne Wirkung / offen / verworfen / nicht gelesen ;
//      gestes permis ; phrase d'annulation (restaure · demeure « nicht gelesen ») ; reprise = neu entscheiden ; heure de Berlin
//   ③ l'écran avec la VRAIE exécution de la Vernetzung (jaSagen, neinSagen, rueckgaengigMachen, serveur simulé, geste
//      témoin) : Ja → une écriture ; Einspruch ; Rückgängig demande d'abord confirmation et dit ce qu'il restaure
//   ④ lien signal → dossier : ?v2dossier=ent-… met ce dossier en tête, même absent des 200 derniers
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { reinheit } from "../../../kern/__tests__/reinheit.js";
import { VERNETZUNG_SCHALTER } from "../../../../../lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../../../../../lib/vernetzung/leser.js";
import { gesteRegistrieren, gesteVon, _bancGestenLeeren } from "../../../../../lib/vernetzung/gesten.js";
import { stufeHandeln, jaSagen, neinSagen, rueckgaengigMachen } from "../../../../../lib/vernetzung/ausfuehren.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { AUSFUEHRUNG_SCHALTER, v2AusfuehrungAn } from "../schalter.js";
import { ausfuehrungsZustand, erlaubteAktionen, rueckgaengigSatz, dossierZeile, dossierAdresse, dossierAusAdresse, zeitBerlin } from "../stand.js";
import { V2Ausfuehrung, ausfuehrungDazu } from "../V2Ausfuehrung.jsx";

const DIR = "src/modules/v2/ansicht/ausfuehrung";
const BEIDE = (k) => k === AUSFUEHRUNG_SCHALTER || k === SPEICHER_SCHALTER;
const e = (n) => `ent-${String(n).padStart(16, "0")}`;
const auftrag = (status, extra = {}) => ({ id: `a-${status}`, geste: "e.erinnern", status, ...extra });
const entschieden = (a, extra = {}) => ({ id: e(1), objekt: "Baustelle B-7", phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja",
  optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z", diagnose: { fehlendeLesung: ["fuhrpark"] }, auftrag: a, ...extra });
const ZEUGE = { text: "Erinnerung senden", rueckgaengig: async () => {} };

/** serveur simulé : ordres de la Vernetzung (mêmes passages que 20261217120400) + lecture des dossiers (R6, jointure) */
function server() {
  const auftraege = new Map(); const dossiers = [];
  const schritt = (id, von, nach) => { const a = auftraege.get(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; a.status = nach; return { ...a }; };
  const porten = {
    anlegen: async (a) => { const z = { id: `auftrag-${auftraege.size + 1}`, schluessel: a.p_schluessel, geste: a.p_geste, entwurf: a.p_entwurf, stufe: a.p_stufe,
      status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe], einspruch_bis: a.p_stufe === 4 ? "2026-12-19T20:00:00Z" : null }; auftraege.set(z.id, z); return { ...z, neu: true }; },
    lesen: async (a = {}) => [...auftraege.values()].filter((x) => !a.p_status || a.p_status.includes(x.status)).map((x) => ({ ...x })),
    ja: async ({ p_id }) => schritt(p_id, ["wartet_ja"], "faellig"),
    nein: async ({ p_id }) => { const s = auftraege.get(p_id)?.status; return schritt(p_id, ["vorschlag", "wartet_ja", "einspruch_frist"], s === "einspruch_frist" ? "einspruch" : s === "vorschlag" ? "verworfen" : "abgelehnt"); },
    erledigt: async ({ p_id, p_ok, p_ergebnis }) => { const r = schritt(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler"); if (!r.fehler) auftraege.get(p_id).ergebnis = p_ergebnis; return r; },
    rueckgaengig: async ({ p_id }) => schritt(p_id, ["ausgefuehrt"], "rueckgaengig"),
  };
  const zeile = (d) => ({ ...d, auftrag: d.auftrag_id ? { ...auftraege.get(d.auftrag_id) } : null });
  const rpc = vi.fn(async (name, a) => (name === "zwilling_entscheidungen_lesen"
    ? dossiers.filter((d) => !a.p_id || d.id === a.p_id).filter((d) => a.p_id || !d.alt).map(zeile) : { fehler: true, code: "42883" }));
  return { auftraege, dossiers, porten, rpc };
}
let geschrieben; let S;
const dienste = () => ({ rpc: S.rpc, gesteVon, ja: (a) => jaSagen(a, {}, S.porten), nein: (a) => neinSagen(a, "", S.porten),
  rueckgaengig: (a) => rueckgaengigMachen(a, {}, S.porten),
  auftragLesen: async (id) => (await S.porten.lesen({ p_status: ["ausgefuehrt"] })).find((x) => x.id === id) || null });
async function dossierMit(n, stufe, objekt) {
  const r = await stufeHandeln({ geste: "e.erinnern", schluessel: `v2dossier:${e(n)}:var-a` }, { ablauf: { "D9.e.zeuge": stufe } }, S.porten);
  S.dossiers.push({ id: e(n), objekt, phase: "entschieden", gewaehlt: "var-a", effekt: r.effekt, optionen: [{ id: "var-a", name: "Erinnern" }],
    entschieden_am: "2026-12-18T20:05:00Z", diagnose: { fehlendeLesung: [] }, auftrag_id: r.auftrag.id });
  return r.auftrag;
}
beforeEach(() => {
  geschrieben = []; S = server(); _bancGestenLeeren();
  gesteRegistrieren({ id: "e.erinnern", ablauf: "D9.e.zeuge", text: "Erinnerung senden", entwurf: () => ({ tage: 3 }),
    ausfuehren: async (x) => { geschrieben.push(x.tage); return { gesendet: 1 }; }, rueckgaengig: async () => { geschrieben.pop(); } });
  vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
});
afterEach(() => { abbauen(); vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); });

describe("LOT E · ① clé AUS, hôte, pureté, UI", () => {
  it("AUS (une des deux clés absente, carte vide, carte en panne) : rien monté", () => {
    for (const k of [() => false, (x) => x === AUSFUEHRUNG_SCHALTER, (x) => x === SPEICHER_SCHALTER, () => { throw new Error("x"); }]) {
      expect(v2AusfuehrungAn(k)).toBe(false);
      expect(ausfuehrungDazu(k)).toBe(null);
    }
    expect(ausfuehrungDazu()).toBe(null);   // carte réelle vide en banc
    expect(v2AusfuehrungAn(BEIDE)).toBe(true);
  });
  it("l'hôte MeinZwillingD1 : seulement l'appel ausfuehrungDazu() à côté des Aufträge, aucune ligne ajoutée", () => {
    const s = fs.readFileSync("src/modules/zwillingRegler/premium/MeinZwillingD1.jsx", "utf8");
    expect(s.match(/ausfuehrungDazu\(\)/g).length).toBe(2);
    expect(s.match(/<ZwillingAuftraege \/> : null}{ausfuehrungDazu\(\)}<\/ZusatzRahmen>/g).length).toBe(2);
  });
  it("stand.js et schalter.js purs ; ni <select>, ni px (sauf 1px), ni « h » pour les heures", () => {
    for (const f of ["stand.js", "schalter.js"]) expect(reinheit(`${DIR}/${f}`).verboten).toEqual([]);
    expect(fs.readFileSync(`${DIR}/stand.js`, "utf8")).not.toMatch(/^import /m);
    for (const f of ["stand.js", "schalter.js", "V2Ausfuehrung.jsx"]) {
      const src = fs.readFileSync(`${DIR}/${f}`, "utf8").replace(/\/\/.*$/gm, "");
      expect(/<select\b/.test(src)).toBe(false); expect(/\b(?!1px)\d+px\b/.test(src)).toBe(false); expect(/\d\s?h\b/.test(src)).toBe(false);
      expect(/lohn|gehalt|stundensatz/i.test(src)).toBe(false);
    }
  });
});

describe("LOT E · ② états lus de l'ordre, gestes permis, annulation, reprise", () => {
  it("états", () => {
    expect(ausfuehrungsZustand(entschieden(auftrag("ausgefuehrt"))).zustand).toBe("erfolgreich");
    for (const s of ["fehler", "abgelehnt", "einspruch", "verworfen"]) expect(ausfuehrungsZustand(entschieden(auftrag(s))).zustand).toBe("abgelehnt");
    for (const s of ["vorschlag", "wartet_ja", "einspruch_frist", "faellig"]) expect(ausfuehrungsZustand(entschieden(auftrag(s))).zustand).toBe("wartet");
    expect(ausfuehrungsZustand(entschieden(auftrag("rueckgaengig"))).zustand).toBe("rueckgaengig");
    expect(ausfuehrungsZustand(entschieden(null, { effekt: "signal" })).zustand).toBe("ohne_wirkung");
    expect(ausfuehrungsZustand(entschieden(null)).zustand).toBe("nicht_gelesen");
    expect(ausfuehrungsZustand({ phase: "gespeichert" }).zustand).toBe("offen");
    expect(ausfuehrungsZustand({ phase: "verworfen" }).text).toBe("Verworfen (ohne Wirkung)");
    expect(ausfuehrungsZustand(null).text).toBe("nicht gelesen");
  });
  it("gestes permis ; Rückgängig seulement si le geste sait défaire ; reprise = neu entscheiden", () => {
    expect(erlaubteAktionen(entschieden(auftrag("wartet_ja")))).toEqual(["ja", "nein"]);
    expect(erlaubteAktionen(entschieden(auftrag("einspruch_frist")))).toEqual(["einspruch"]);
    expect(erlaubteAktionen(entschieden(auftrag("vorschlag")))).toEqual(["verwerfen"]);
    expect(erlaubteAktionen(entschieden(auftrag("ausgefuehrt")), ZEUGE)).toEqual(["rueckgaengig"]);
    expect(erlaubteAktionen(entschieden(auftrag("ausgefuehrt")), { text: "x" })).toEqual([]);
    expect(erlaubteAktionen(entschieden(auftrag("fehler")))).toEqual(["neu_entscheiden"]);
    expect(erlaubteAktionen(entschieden(auftrag("faellig")))).toEqual([]);
  });
  it("annulation : ce qu'elle restaure, ce qui demeure (« nicht gelesen », rien d'inventé)", () => {
    expect(rueckgaengigSatz(entschieden(auftrag("ausgefuehrt")), ZEUGE)).toEqual({ moeglich: true, stelltHer: "Nimmt zurück: Erinnerung senden", bleibt: "nicht gelesen" });
    expect(rueckgaengigSatz(entschieden(auftrag("wartet_ja")), ZEUGE).moeglich).toBe(false);
  });
  it("ligne : option, heure de Berlin, sources non lues ; lien du dossier", () => {
    const z = dossierZeile(entschieden(auftrag("einspruch_frist", { einspruch_bis: "2026-12-19T23:30:00Z" })));
    expect(z).toMatchObject({ objekt: "Baustelle B-7", option: "Erinnern", entschiedenAm: "18.12. 21:05", einspruchBis: "20.12. 00:30", nichtGelesen: ["fuhrpark"], zustand: "wartet" });
    expect(zeitBerlin("2026-07-01T10:05:00Z")).toBe("01.07. 12:05");
    expect(zeitBerlin(null)).toBe("");
    expect(dossierAdresse(e(7))).toBe(`?v2dossier=${e(7)}`);
    expect(dossierAdresse("ent-x")).toBe("");
    expect(dossierAusAdresse(`https://x.de/a?b=1&v2dossier=${e(7)}#k`)).toBe(e(7));
    expect(dossierAusAdresse("?v2dossier=ent-zz")).toBe(null);
    expect(dossierAusAdresse("")).toBe(null);
  });
});

describe("LOT E · ③ l'écran avec l'exécuteur de la Vernetzung", () => {
  it("Ja → une écriture ; Einspruch ; Rückgängig confirme d'abord et dit ce qu'il restaure", async () => {
    await dossierMit(1, 3, "Baustelle A");
    await dossierMit(2, 4, "Baustelle B");
    const el = createElement(V2Ausfuehrung, { dienste: dienste(), karte: BEIDE, adresse: "" });
    let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
    let t = r.allesText();
    expect(t).toContain("Ausführung der Entscheidungen"); expect(t).toContain("Wartet auf dein Ja"); expect(t).toContain("Einspruch bis 19.12. 21:00");
    expect(t).toContain("Entschieden am 18.12. 21:05"); expect(t).toContain("Gewählt: Erinnern");
    const knopf = (x) => r.finde((k) => k.tag === "button" && r.text(k) === x);
    await knopf("Ja, ausführen")[0].props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(geschrieben).toEqual([3]);
    expect(r.allesText()).toContain("Ausgeführt.");
    await knopf("Einspruch")[0].props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(S.auftraege.get("auftrag-2").status).toBe("einspruch");
    expect(r.allesText()).toContain("Nicht ausgeführt");                     // état abgelehnt
    expect(r.allesText()).toContain("Neu entscheiden");
    await knopf("Rückgängig …")[0].props.onClick(); await ruhe(); r = zeichnen(el);
    expect(geschrieben).toEqual([3]);                                         // rien avant la confirmation
    expect(r.allesText()).toContain("Nimmt zurück: Erinnerung senden · Bleibt: nicht gelesen");
    await knopf("Ja, zurücknehmen")[0].props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(geschrieben).toEqual([]);
    expect(S.auftraege.get("auftrag-1").status).toBe("rueckgaengig");
    expect(r.allesText()).toContain("Rückgängig gemacht");
    expect(S.auftraege.size).toBe(2);                                         // aucun ordre neuf : un seul exécuteur
  });
  it("lecture en panne : « Entscheidungen nicht gelesen » ; aucune décision : dit", async () => {
    let el = createElement(V2Ausfuehrung, { dienste: { ...dienste(), rpc: async () => ({ fehler: true, code: "55000" }) }, karte: BEIDE, adresse: "" });
    let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain("Entscheidungen nicht gelesen");
    abbauen();
    el = createElement(V2Ausfuehrung, { dienste: dienste(), karte: BEIDE, adresse: "" });
    r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain("Keine Entscheidungen gespeichert");
  });
});

describe("LOT E · ④ lien signal → dossier", () => {
  it("?v2dossier=ent-… : ce dossier en tête, même hors des derniers", async () => {
    await dossierMit(1, 3, "Baustelle A");
    await dossierMit(2, 3, "Baustelle Alt");
    S.dossiers[1].alt = true;   // hors de la liste des 200 derniers
    const el = createElement(V2Ausfuehrung, { dienste: dienste(), karte: BEIDE, adresse: `?v2dossier=${e(2)}` });
    let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
    const zeilen = r.finde((k) => k.props && k.props["data-dossier"]);
    expect(zeilen.map((k) => k.props["data-dossier"])).toEqual([e(2), e(1)]);
    expect(zeilen[0].props["data-fokus"]).toBe("ja");
  });
});
