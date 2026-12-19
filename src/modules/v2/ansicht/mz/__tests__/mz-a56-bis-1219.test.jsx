// V2-MZ · A56 (b) — la fin RÉELLE de la suppléance (contrat SELBST : zwilling_vertretung_bis_lesen, migration 20261219620000),
//  sous fix:v2_a53_rueckweg_1219. bis = jour du retour → « Rückgabe am Do 17.12. an … » ; bis null (> 62 jours) → « Rückkehrtag
//  offen », jamais une date inventée ; lecture absente (42883), refusée (42501) ou profil sans ligne → le texte d'hier.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_A53_SCHALTER } from "../../../a53/schalter.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../modell.js";
import { rueckgabeWann, tagKurz } from "../../../a53/rueckgabe.js";
import { mitEntscheidungen } from "../../../a53/rueckgabeLesen.js";
import { createElement as h } from "react";
import { renderToStaticMarkup as rs } from "react-dom/server";
import { V2MeinZwilling } from "../V2MeinZwilling.jsx";
import { V2_ECRAN_MZ } from "../schalter.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ICH = "00000000-0000-4000-8000-00000000000a";
const VT = (extra = {}) => ({ ich_vertrete: [{ funktion_id: "f-unterkunft", funktion: "Unterkunft", datum: "2026-12-14", titular: "Titular U" }], entscheidungen: { ich: ICH, dossiers: [] }, ...extra });
const M = (vertretung) => mzModell({ profile: ["fuhrpark"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14", vertretung });
const R = (v) => M(v).vertretungen[0].rueckgabe;
const HIER_AN = "Rückgabe heute um 24 Uhr an Unterkunft: 0 Entscheidungen während der Vertretung · 2 offen gehen mit.";

describe("A56 (b) · la fin réelle de la suppléance", () => {
  it("① clé éteinte : le texte d'hier, même avec bis lu", () => {
    karte({});
    expect(R(VT({ bisListe: [{ profil: "unterkunft", durch: "fuhrpark", datum: "2026-12-14", bis: "2026-12-17" }] })).text).toBe("Rückgabe heute um 24 Uhr an Unterkunft: 2 offen gehen mit, mit Zusammenfassung.");
  });
  it("② clé allumée, bis = jour du retour : « Rückgabe am Do 17.12. », l'échéance de la passation = début du retour", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    const r = R(VT({ bisListe: [{ profil: "unterkunft", durch: "fuhrpark", datum: "2026-12-14", bis: "2026-12-17" }] }));
    expect(r.text).toBe("Rückgabe am Do 17.12. an Unterkunft: 0 Entscheidungen während der Vertretung · 2 offen gehen mit.");
    expect(r.bis).toMatch(/17\.12\./);
  });
  it("③ bis null (absence > 62 jours) : « Rückkehrtag offen », aucune date", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    const r = R(VT({ bisListe: [{ profil: "unterkunft", durch: "fuhrpark", datum: "2026-12-14", bis: null }] }));
    expect(r.text).toBe("Rückgabe an Unterkunft: Rückkehrtag offen: 0 Entscheidungen während der Vertretung · 2 offen gehen mit.");
    expect(r.bis).toBe(null);
  });
  it("④ non lu, ou aucune ligne pour ce profil : le texte d'hier sous la clé", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    expect(R(VT()).text).toBe(HIER_AN);
    expect(R(VT({ bisListe: [{ profil: "material", bis: "2026-12-16" }] })).text).toBe(HIER_AN);
    expect(R(VT({ bisListe: [{ profil: "unterkunft", bis: "kaputt" }] })).text).toBe(HIER_AN);
  });
  it("⑤ purs : tagKurz sans fuseau, rueckgabeWann", () => {
    expect(tagKurz("2026-12-17")).toBe("Do 17.12.");
    expect(tagKurz("2026-12-20")).toBe("So 20.12.");
    expect(rueckgabeWann(null, "unterkunft")).toBe(null);
    expect(rueckgabeWann([{ profil: "unterkunft", bis: "2026-12-17" }], "")).toBe(null);
    expect(rueckgabeWann([{ profil: "unterkunft", bis: null }], "unterkunft")).toEqual({ art: "offen" });
  });
  it("⑥ lecture : la porte lit zwilling_vertretung_bis_lesen ; fonction absente / refusée → pas de bisListe (repli)", async () => {
    karte({ [SPEICHER_SCHALTER]: "an", [V2_A53_SCHALTER]: "an" });
    const antwort = { heute: "2026-12-14", vertretung: { ich_vertrete: VT().ich_vertrete } };
    const BIS = [{ profil: "unterkunft", durch: "fuhrpark", datum: "2026-12-14", bis: "2026-12-17" }];
    const mit = (bis) => ({ konto: async () => ICH, rpc: async (n) => (n === "zwilling_entscheidungen_lesen" ? [] : n === "zwilling_vertretung_bis_lesen" ? bis() : { fehler: true }) });
    expect((await mitEntscheidungen(antwort, { dienste: mit(() => BIS) })).vertretung.bisListe).toEqual(BIS);
    expect("bisListe" in (await mitEntscheidungen(antwort, { dienste: mit(() => ({ fehler: true, code: "42883" })) })).vertretung).toBe(false);
    expect("bisListe" in (await mitEntscheidungen(antwort, { dienste: mit(() => { throw Object.assign(new Error("x"), { code: "42501" }); }) })).vertretung).toBe(false);
    const r = await mitEntscheidungen(antwort, { dienste: mit(() => { throw new Error("x"); }) });
    expect(r.vertretung.entscheidungen).toEqual({ ich: ICH, dossiers: [] });   // l'échec de bis ne casse pas les décisions
  });
  it("⑦ passage de minuit Berlin : l'échéance = 00:00 heure de Berlin du jour du retour (23:00 UTC la veille), quel que soit le fuseau de la machine", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    const r = R(VT({ bisListe: [{ profil: "unterkunft", durch: "fuhrpark", datum: "2026-12-14", bis: "2026-12-15" }] }));
    expect(r.bis).toBe("Di 15.12., 0 Uhr");
    expect(r.text.startsWith("Rückgabe am Di 15.12. an Unterkunft")).toBe(true);
    // le jour du remplacement reste « heute » (jour Berlin de la réponse), la date du retour vient du serveur, jamais de l'horloge locale
    expect(M(VT({ bisListe: [{ profil: "unterkunft", bis: "2026-12-15" }] })).vertretungen[0].dauer).toBe("heute");
  });
  it("⑧ A53-6 : un Mitarbeiter ne voit jamais « Rückgabe an … », ni « vertritt dich », ni motif d'absence (clé allumée) ; le bureau, si", () => {
    const vt = { ...VT({ bisListe: [{ profil: "unterkunft", bis: "2026-12-17" }] }), mich_vertreten: [{ funktion_id: "f", name: "V", heute: true, grund: "Krank" }] };
    const text = (p) => rs(h(V2MeinZwilling, { profile: [p], daten: { heute: "2026-12-14", vertretung: vt } })).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    karte({ [V2_ECRAN_MZ]: "an" });
    expect(text("mitarbeiter")).toContain("Rückgabe heute um 24 Uhr an Unterkunft");   // AUS : comme hier
    karte({ [V2_ECRAN_MZ]: "an", [V2_A53_SCHALTER]: "an" });
    const ma = text("mitarbeiter");
    expect(ma).not.toMatch(/Rückgabe/);
    expect(ma).not.toMatch(/vertritt dich/);
    expect(ma).not.toMatch(/Krank|Urlaub|Abwesenheitsgrund/);
    expect(ma).toContain("Deine Rolle heute");   // « Du » : A53-5 (sa branche)
    const m = mzModell({ profile: ["mitarbeiter"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14", vertretung: vt });
    expect([m.vertretungen.length, m.michVertreten]).toEqual([0, 0]);
    expect(text("fuhrpark")).toContain("Rückgabe am Do 17.12. an Unterkunft");
    expect(text("fuhrpark")).not.toMatch(/Krank/);
  });
});
