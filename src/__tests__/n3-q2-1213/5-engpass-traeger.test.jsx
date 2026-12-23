// ============================================================
//  N3 « reste Q2 », contre-audit 6.A1 (13.12.2026) — ENGPASS JE TRÄGER, côté client (clé n3:q2_reste_1213). Données INVENTÉES.
//  Le manque (AUS, le comportement d'hier) : l'Ablauf-Kontrolle range les écarts par PROFIL ; aucune carte ne dit QUI tient le
//  plus d'étapes, aucune porte n'est appelée.
//  La correction (AN) :
//   ① la porte : AUS → null sans appel ; AN mais profil principal hors Leitung → null sans appel ; Leitung → la réponse ;
//      refus du serveur → { fehler, code } ;
//   ② les phrases : titulaire, plus ancienne étape, ce qui attend derrière, heures d'attente, indice de Vertretung ;
//   ③ l'écran : AUS l'Ablauf-Kontrolle d'hier à l'octet ; AN la carte « Engpass je Träger » sous la Kontrolle (premium et
//      classique), pour la Leitung seulement (profil principal : un « chefin » secondaire ne la voit pas) ; « Vertretung
//      vorschlagen » n'est qu'un lien (aucune écriture) ; aucun <select>, aucun texte brut.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import {
  engpassAn, engpassDarf, engpassLesen, traegerName, traegerUnter, wartenText, aeltesterText, blockiertText, vertretungText, traegerTon, engpassSatz,
} from "../../modules/zwillingRegler/q2rest/engpassTraeger.js";
import EngpassKarte from "../../modules/zwillingRegler/q2rest/EngpassKarte.jsx";
import AblaufKontrolle from "../../modules/zwillingRegler/etape6/components/AblaufKontrolle.jsx";

const CLE = "n3:q2_reste_1213";
const AK = "zwilling:ablauf_kontrolle_1213";
function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); }
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); setVerlaufAkteur(null); });

const T1 = { schluessel: "a1b2c3d4e5f6", art: "person", name: "Erik Probe (erfunden)", profil: "einsatzleiter", abwesend: false, offen: 3, verspaetet: 2, max_tage: 5,
  faelle: 2, folgeschritte: 4, wartestunden: 170, aeltester: { name: "Abwesenheit · Ersatz", titel: "Ersatz suchen", nr: 2, anzahl: 4, seit: "2026-12-06", frist: "2026-12-08", tage: 5 },
  vertretung: { art: "person", name: "Tara Beispiel (erfunden)", profil: "teamleiter" } };
const T2 = { schluessel: "0f0e0d0c0b0a", art: "profil", name: null, profil: "verwaltung", abwesend: false, offen: 1, verspaetet: 0, max_tage: 0, faelle: 1, folgeschritte: 0,
  wartestunden: 30, aeltester: { name: "Neuer Auftrag", titel: "Unterlagen prüfen", nr: 1, anzahl: 3, seit: "2026-12-12", frist: "2026-12-17", tage: 0 }, vertretung: null };
const D = { gelesen: true, tag: "2026-12-13", schritte: 4, traeger: [T1, T2] };
const AKD = { gelesen: true, tag: "2026-12-13", alles: true, befunde: [{ art: "verspaetet", kette_id: "funktion_folge:abwesenheit_ersatz:k1", ablauf_id: "abwesenheit_ersatz",
  name: "Abwesenheit · Ersatz", nr: 2, anzahl: 4, titel: "Ersatz suchen", frist: "2026-12-08", tage: 5, traeger: { art: "person", profil: "einsatzleiter" }, ursachen: [] }] };

describe("① la porte", () => {
  it("AUS : null, aucun appel — même pour la Leitung", async () => {
    karte({});
    const rpc = vi.fn(async () => D);
    expect(engpassAn()).toBe(false);
    expect(await engpassLesen({ drole: "chefin", rpc })).toBeNull();
    karte({ [CLE]: "aus" });
    expect(await engpassLesen({ drole: "master", rpc })).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("AN : hors Leitung (profil principal) → null sans appel ; Leitung → la réponse ; refus → { fehler, code }", async () => {
    karte({ [CLE]: "an" });
    const rpc = vi.fn(async () => D);
    for (const p of ["einsatzleiter", "teamleiter", "verwaltung", "lohn", "", undefined]) expect(await engpassLesen({ drole: p, rpc })).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
    expect(engpassDarf("chefin") && engpassDarf("master")).toBe(true);
    expect(await engpassLesen({ drole: "chefin", rpc })).toEqual(D);
    expect(rpc).toHaveBeenCalledWith("n3_engpass_traeger", {});
    expect(await engpassLesen({ drole: "master", rpc: async () => { throw Object.assign(new Error("x"), { code: "42501" }); } })).toEqual({ fehler: true, code: "42501" });
    expect(await engpassLesen({ drole: "master", rpc: async () => ({ gelesen: false, traeger: [] }) })).toEqual({ fehler: true, code: "" });
  });
});

describe("② les phrases", () => {
  it("titulaire, plus ancienne, derrière, attente, Vertretung, ton, tête", () => {
    expect(traegerName(T1)).toBe("Erik Probe (erfunden)");
    expect(traegerUnter(T1)).toBe("Einsatzleitung");
    expect(traegerName(T2)).toBe("Profil Verwaltung");
    expect(traegerName({ art: "ohne" })).toBe("Ohne Träger");
    expect(aeltesterText(T1.aeltester)).toBe("Abwesenheit · Ersatz · Schritt 2/4 · offen seit 06.12. · 5 Tage über der Frist");
    expect(aeltesterText(T2.aeltester)).toBe("Neuer Auftrag · Schritt 1/3 · offen seit 12.12. · Frist 17.12.2026");
    expect(blockiertText(T1)).toBe("2 Abläufe · 4 Folgeschritte warten");
    expect(blockiertText(T2)).toBe("1 Ablauf");
    expect(wartenText(30)).toBe("30 Std.");
    expect(wartenText(170)).toBe("7 Tage");
    expect(vertretungText(T1)).toBe("Tara Beispiel (erfunden) (Teamleiter) ist heute da und als Vertretung eingetragen.");
    expect(vertretungText({ vertretung: { art: "profil", profil: "einsatzleiter" } })).toBe("Profil Einsatzleitung ist als Vertretung eingetragen und heute besetzt.");
    expect(vertretungText(T2)).toBeNull();
    expect([traegerTon(T1), traegerTon(T2), traegerTon({ ...T2, abwesend: true })]).toEqual(["gefahr", "warn", "gefahr"]);
    expect(engpassSatz(D)).toBe("Erik Probe (erfunden) hält 3 offene Schritte, davon 2 über der Frist.");
    expect(engpassSatz({ traeger: [] })).toBe("Kein offener Ablauf-Schritt — niemand hält etwas auf.");
  });
});

describe("③ l'écran", () => {
  it("AUS : l'Ablauf-Kontrolle d'hier, à l'octet — aucune carte Engpass, même pour la Leitung", () => {
    setVerlaufAkteur({ name: "Leitung (erfunden)", drole: "chefin" });
    for (const extra of [{}, { "zwilling:premium_ueberall_1213": "an" }]) {
      karte({ [AK]: "an", ...extra });
      const aus = r(h(AblaufKontrolle, { start: AKD }));
      karte({ [AK]: "an", [CLE]: "aus", ...extra });
      expect(r(h(AblaufKontrolle, { start: AKD }))).toBe(aus);
      expect(aus).not.toMatch(/Engpass je Träger|zwilling\.engpass/);
    }
  });
  it("AN : la carte suit la Kontrolle (classique et premium), pour la Leitung seulement", () => {
    for (const extra of [{}, { "zwilling:premium_ueberall_1213": "an" }]) {
      karte({ [AK]: "an", [CLE]: "an", ...extra });
      setVerlaufAkteur({ name: "Leitung (erfunden)", drole: "master" });
      const an = r(h(AblaufKontrolle, { start: AKD }));
      expect(an).toContain("Engpass je Träger");
      expect(an.indexOf("Engpass je Träger")).toBeGreaterThan(an.indexOf("Ablauf-Kontrolle"));
      setVerlaufAkteur({ name: "Büro (erfunden)", drole: "einsatzleiter", droles: ["chefin"] });   // secondaire « chefin » : ne compte pas
      expect(r(h(AblaufKontrolle, { start: AKD }))).not.toContain("Engpass je Träger");
    }
    karte({ [CLE]: "an" });
    expect(r(h(AblaufKontrolle, { start: AKD }))).toBe("");   // Ablauf-Kontrolle éteinte : rien du tout
  });
  it("AN : la liste — rang, chiffres, plus ancienne, indice de Vertretung en LIEN ; aucun <select>, aucun texte brut", () => {
    karte({ [CLE]: "an" });
    const html = r(h(EngpassKarte, { start: D, drole: "chefin" }));
    expect(html).toContain("Erik Probe (erfunden)");
    expect(html).toContain("Profil Verwaltung");
    expect(html).toContain("2 über der Frist");
    expect(html).toContain("Ersatz suchen — Abwesenheit · Ersatz · Schritt 2/4");
    expect(html).toContain("Tara Beispiel (erfunden) (Teamleiter) ist heute da");
    expect((html.match(/data-geste="vertretung-vorschlagen"/g) || []).length).toBe(2);
    expect(html.indexOf("Erik Probe")).toBeLessThan(html.indexOf("Profil Verwaltung"));
    expect(html).not.toMatch(/<select|type="date"|undefined|null|NaN|\[object/);
    expect(r(h(EngpassKarte, { start: D, drole: "verwaltung" }))).toBe("");
    expect(r(h(EngpassKarte, { start: { fehler: true, code: "42501" }, drole: "master" }))).toContain("Die Engpässe konnten nicht ermittelt werden.");
    expect(r(h(EngpassKarte, { start: { gelesen: true, schritte: 0, traeger: [] }, drole: "master" }))).toContain("Kein Engpass.");
  });
});
