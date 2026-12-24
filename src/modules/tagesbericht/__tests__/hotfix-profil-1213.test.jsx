// ============================================================
//  Z1 HOTFIX 2 (13.12.2026) — « Was bei dir liegt » ultra premium (clé zwilling:fokus_premium_1213) et l'onglet « Träger »
//  de la Verteilung (clé fix:nur_hauptprofil_1213). Rendu statique + logique pure. Données inventées.
//   ① clé AUS (absente, « aus », « AN », « true », premium={false}) : le rendu À L'OCTET de l'écran d'avant le hotfix
//      (empreinte fixtures/hotfix-profil-1213-aus.json, prise sur le composant de 7786e015ba) ;
//   ② logique : groupes d'urgence dans l'ordre (en retard d'abord), jours de retard, « pourquoi » de chaque carte ;
//   ③ clé AN : une carte par étape, groupée Überfällig → Heute → Diese Woche → Später → Ohne Frist, chiffre du groupe ;
//      chaque carte dit pourquoi (Dein Profil / In Vertretung für / Von der Inhaberin zugeteilt / Deine Funktion / Auftrag) ;
//      les gestes d'hier (Erledigt, Übernehmen, Zur Kenntnis, menu) ; le compte master après le fix : aucune étape d'un autre
//      profil ; état vide premium ; aucun <select>, aucun <input type=date> ;
//   ④ Träger : bandeau « ohne Hauptträger » qui nomme les profils, profils sans Träger en tête, marques (von der Inhaberin
//      gewählt / Hauptprofil / Über Zweitprofil), choix par puces (jamais <select>), refus en allemand ; onglet absent clé AUS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MeinZwillingFokus from "../components/MeinZwillingFokus.jsx";
import { fokusStufen, fokusGrund, fristText, tageUeber, fokusEintraege, profilText } from "../meinZwillingFokus.js";
import { fokusPremiumAn, FOKUS_PREMIUM_SCHALTER } from "../schalter.js";
import { FAELLE, H, KATALOG_ALT, DATEN, NETZ, LEER, OHNE } from "./hotfix-profil-1213-faelle.js";
import { VerteilungPanel, TraegerTab } from "../../zwillingRegler/components/VerteilungRegler.jsx";
import { traegerOrdnung, traegerLesen, traegerSetzen, nurHauptprofilAn, NUR_HAUPTPROFIL_SCHALTER } from "../../zwillingRegler/traeger.js";

const FIX = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/hotfix-profil-1213-aus.json"), "utf8"));
/* 24.12.2026 (zug 33) : deux textes de l'état vide ont changé (« Heute keine Funktion »), dits ici un par un ; tout le reste se compare comme avant, à l'octet. */
const worteVorher = (h) => h.replaceAll("Heute keine Funktion", "Heute nichts für dich").replaceAll("stehen hier ihre Schritte. Deine übrigen Aufgaben zeigt die Lage unter „Bei dir“.", "erscheint hier, was bei dir liegt.");
const ohneCss = (h) => worteVorher(h).replace(/<style>([\s\S]*?)<\/style>/g, (m, c) => `<style>§${FIX.css.indexOf(c)}§</style>`);
const rendu = (p, extra = {}) => renderToStaticMarkup(<MeinZwillingFokus heute={H} titel="T" satz="S" leerText="L" {...p} {...extra} />);
afterEach(() => { schalterLeserSetzen(null); });

describe("① clé AUS : l'écran d'avant, à l'octet", () => {
  it("l'empreinte couvre les cas (liste, catalogue, droit de fermer, vide, sans fonction, chargement, échec)", () => {
    expect(Object.keys(FIX.html)).toEqual(FAELLE.map(([n]) => n));
    expect(FIX.css).toHaveLength(1);
  });
  for (const wert of [undefined, "aus", "AN", "true"]) {
    it(`clé ${wert === undefined ? "absente" : `« ${wert} »`} : chaque cas identique`, () => {
      schalterLeserSetzen(() => (wert === undefined ? {} : { [FOKUS_PREMIUM_SCHALTER]: wert }));
      expect(fokusPremiumAn()).toBe(false);
      for (const [name, p] of FAELLE) expect(ohneCss(rendu(p)), name).toBe(FIX.html[name]);
    });
  }
  it("premium={false} explicite (clé AN) : identique aussi ; aucune classe tb-wbl", () => {
    schalterLeserSetzen(() => ({ [FOKUS_PREMIUM_SCHALTER]: "an" }));
    for (const [name, p] of FAELLE) {
      const h = rendu(p, { premium: false });
      expect(ohneCss(h), name).toBe(FIX.html[name]);
      expect(h).not.toContain("tb-wbl");
    }
  });
});

describe("② logique pure", () => {
  const e = (status, extra = {}) => ({ key: Math.random().toString(36), status, art: "netz", z: {}, ...extra });
  it("groupes : en retard d'abord, un groupe vide n'existe pas", () => {
    const s = fokusStufen([e("woche"), e("ohne"), e("ueberfaellig"), e("heute"), e("ueberfaellig")]);
    expect(s.map((x) => [x.stufe, x.eintraege.length])).toEqual([["ueberfaellig", 2], ["heute", 1], ["woche", 1], ["ohne", 1]]);
    expect(fokusStufen([])).toEqual([]);
  });
  it("jours de retard et libellé de Frist", () => {
    expect(tageUeber("2026-12-04", H)).toBe(6);
    expect(tageUeber("2026-12-11", H)).toBe(0);
    expect(fristText({ status: "ueberfaellig", frist: "2026-12-09" }, H)).toBe("Überfällig · 1 Tag");
    expect(fristText({ status: "ueberfaellig", frist: "2026-12-04" }, H)).toBe("Überfällig · 6 Tage");
    expect(fristText({ status: "heute", frist: H }, H)).toBe("Heute fällig");
    expect(fristText({ status: "woche", frist: "2026-12-11" }, H)).toBe("Fr 11.12.");
  });
  it("le pourquoi de chaque sorte de carte", () => {
    expect(fokusGrund({ art: "katalog", z: { profil: "fuhrpark" } })).toEqual({ text: "Dein Profil: Fuhrpark", vertretung: false });
    expect(fokusGrund({ art: "katalog", z: { profil: "fuhrpark", vertretung: true } })).toEqual({ text: "In Vertretung für Fuhrpark", vertretung: true });
    expect(fokusGrund({ art: "katalog", z: { profil: "statistiker", traeger_quelle: "inhaberin" } }).text).toBe("Von der Inhaberin zugeteilt: Statistiker");
    expect(fokusGrund({ art: "netz", z: { funktion: "Administration" } }).text).toBe("Deine Funktion: Administration");
    expect(fokusGrund({ art: "netz", z: { via: "profil", profil: "master" } }).text).toBe("Dein Profil: Administrator");
    expect(fokusGrund({ art: "auftrag", z: {} }).text).toBe("Auftrag der Geschäftsführung");
    expect(fokusGrund({ art: "auftrag", z: { als: "vertretung" } })).toEqual({ text: "Auftrag · in Vertretung", vertretung: true });
    expect(fokusGrund({ art: "schritt", z: {} }).text).toBe("Dein Schritt");
    expect(profilText("lohn")).toBe("Lohnbuchhaltung");
  });
});

describe("③ clé AN : « Was bei dir liegt » premium", () => {
  const an = () => schalterLeserSetzen(() => ({ [FOKUS_PREMIUM_SCHALTER]: "an" }));
  const ordre = (h) => [...h.matchAll(/data-stufe="([a-z]+)"/g)].map((m) => m[1]);
  it("groupé par urgence, chaque groupe avec son chiffre ; une carte par étape", () => {
    an();
    const h = rendu({ daten: DATEN, netzStart: NETZ, katalog: KATALOG_ALT });
    expect(ordre(h)).toEqual(["ueberfaellig", "heute", "woche", "spaeter", "ohne"]);
    const alle = fokusEintraege({ schritte: DATEN.schritte, netz: NETZ, auftraege: DATEN.auftraege, katalog: KATALOG_ALT }, H);
    expect((h.match(/<li class="tb-wbl-karte"/g) || []).length).toBe(alle.length);
    const zahlen = [...h.matchAll(/data-stufe="([a-z]+)"[^>]*>.*?tb-wbl-anzahl">(\d+)</g)].map((m) => [m[1], Number(m[2])]);
    expect(zahlen).toEqual([["ueberfaellig", 4], ["heute", 3], ["woche", 1], ["spaeter", 3], ["ohne", 1]]);
    expect(h).toContain("Überfällig · 6 Tage");
  });
  it("le pourquoi est sur chaque carte ; la Vertretung dit pour qui", () => {
    an();
    const h = rendu({ daten: DATEN, netzStart: NETZ, katalog: KATALOG_ALT });
    expect((h.match(/data-grund=""/g) || []).length).toBe((h.match(/<li class="tb-wbl-karte"/g) || []).length);
    expect(h).toContain("Dein Profil: Fuhrpark");
    expect(h).toContain("In Vertretung für Statistiker");
    expect(h).toContain("Deine Funktion: Administration");
    expect(h).toContain("Dein Profil: Administrator");
    expect(h).toContain("Auftrag · in Vertretung");
  });
  it("les gestes d'hier : Erledigt, Übernehmen, Zur Kenntnis (ou Erledigt si le catalogue donne le droit), menu de relais", () => {
    an();
    const h = rendu({ daten: DATEN, netzStart: NETZ, katalog: KATALOG_ALT });
    expect(h).toContain('data-geste="netz-erledigt"');
    expect(h).toContain('data-geste="erledigt"');
    expect(h).toContain('data-geste="uebernehmen"');
    expect(h).toContain('data-geste="weitergeben"');
    expect((h.match(/data-geste="zur-kenntnis"/g) || []).length).toBe(KATALOG_ALT.length);
    expect(h).toContain("Zur Kenntnis · der Träger schließt ab");
    const s = rendu({ daten: DATEN, netzStart: NETZ, katalog: KATALOG_ALT, katalogSchliessen: true });
    expect((s.match(/data-geste="katalog-erledigt"/g) || []).length).toBe(KATALOG_ALT.length);
  });
  it("le compte master APRÈS le fix (le serveur ne rend plus les étapes des autres profils) : aucune carte Fuhrpark, Lohn, Verwaltung, Projekt-Controlling", () => {
    an();
    const vorher = rendu({ daten: DATEN, netzStart: NETZ, katalog: KATALOG_ALT });
    const nachher = rendu({ daten: DATEN, netzStart: NETZ, katalog: [] });
    for (const t of ["Panne, Schaden oder Unfall", "Fahrzeug nehmen", "Monatsabschluss Stunden und Lohn", "Krankmeldung oder Absage", "Projekt-Controlling"]) {
      expect(vorher).toContain(t);
      expect(nachher).not.toContain(t);
    }
    expect(nachher).toContain("Zugang freigeben");
  });
  it("tuiles = ce qui est listé ; état vide premium ; sans fonction ; aucun <select>, aucun champ date", () => {
    an();
    const h = rendu({ daten: DATEN, netzStart: NETZ, katalog: KATALOG_ALT });
    expect(Number(/data-zahl="offen"[^>]*><strong>(\d+)</.exec(h)[1])).toBe((h.match(/<li class="tb-wbl-karte"/g) || []).length);
    const leer = rendu({ daten: LEER, netzStart: [] });
    expect(leer).toContain('class="tb-wbl-ruhe"');
    expect(leer).toContain("Alles erledigt");
    expect(rendu({ daten: OHNE, netzStart: [] })).toContain("Heute keine Funktion");
    for (const x of [h, leer]) { expect(x).not.toMatch(/<select|type="date"/); }
  });
  it("seulement les jetons de design : aucune couleur en dur dans la feuille premium", async () => {
    const { FOKUS_PREMIUM_CSS } = await import("../components/FokusPremium.jsx");
    expect(FOKUS_PREMIUM_CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(FOKUS_PREMIUM_CSS).toMatch(/--tbd-gefahr/);
  });
});

describe("④ l'onglet « Träger » de la Verteilung", () => {
  const KONTEN = [{ id: "a", name: "Konto A", drole: "material" }, { id: "b", name: "Konto B", drole: "master" }];
  const P = (profil, quelle, konten, gewaehlt = []) => ({ profil, quelle, konten, ohne_haupttraeger: quelle === "ohne", haupt: quelle === "haupt" ? 1 : 0, neben: 1,
    gewaehlt: gewaehlt.map((konto) => ({ konto, am: "2026-12-13T08:00:00Z" })) });
  const DAT = { darf_regeln: true, konten: KONTEN, profile: [P("master", "haupt", ["b"]), P("statistiker", "inhaberin", ["b"], ["b"]), P("fuhrpark", "neben", ["a"]), P("unterkunft", "ohne", [])] };
  it("bandeau « ohne Hauptträger » qui nomme le profil ; profils sans Träger en tête ; marques", () => {
    const h = renderToStaticMarkup(<TraegerTab start={DAT} />);
    expect(h).toContain("1 Profil ohne Hauptträger:");
    expect(h).toContain("Unterkunft");
    expect([...h.matchAll(/data-traeger-profil="([a-z]+)"/g)].map((m) => m[1])).toEqual(["unterkunft", "master", "statistiker", "fuhrpark"]);
    expect(h).toContain("Von der Inhaberin gewählt");
    expect(h).toContain("Hauptprofil");
    expect(h).toContain("Über Zweitprofil");
    expect(h).toContain("Niemand trägt dieses Profil.");
    expect(h).toContain('data-geste="traeger-waehlen"');
    expect(h).not.toMatch(/<select/);
    expect(traegerOrdnung(DAT.profile).map((p) => p.profil)).toEqual(["unterkunft", "master", "statistiker", "fuhrpark"]);
  });
  it("tout porté : message calme ; lecture seule sans bouton ; échec en allemand", () => {
    const voll = { ...DAT, darf_regeln: false, profile: DAT.profile.filter((p) => p.quelle !== "ohne") };
    const h = renderToStaticMarkup(<TraegerTab start={voll} />);
    expect(h).toContain("Jedes Profil hat einen Träger.");
    expect(h).not.toContain('data-geste="traeger-waehlen"');
    expect(renderToStaticMarkup(<TraegerTab start={{ fehler: true, code: "42501" }} />)).toContain("Die Träger konnten nicht gelesen werden.");
  });
  it("les portes : lecture et choix passent par le serveur ; refus en code, jamais le message brut", async () => {
    const appels = [];
    const rpc = async (n, a) => { appels.push([n, a]); if (n === "zwilling_profil_traeger_setzen") return { profil: a.p_profil, konten: a.p_konten, vorher: [] }; return DAT; };
    expect(await traegerLesen({ rpc })).toBe(DAT);
    expect(await traegerSetzen({ profil: "fuhrpark", konten: ["a"] }, { rpc })).toMatchObject({ konten: ["a"] });
    expect(appels.map((x) => x[0])).toEqual(["zwilling_traeger_lesen", "zwilling_profil_traeger_setzen"]);
    expect(appels[1][1]).toEqual({ p_profil: "fuhrpark", p_konten: ["a"] });
    const boom = async () => { const e = new Error("permission denied for function"); e.code = "42501"; throw e; };
    expect(await traegerSetzen({ profil: "fuhrpark", konten: [] }, { rpc: boom })).toEqual({ fehler: true, code: "42501" });
    expect(await traegerLesen({ rpc: boom })).toEqual({ fehler: true, code: "42501" });
  });
  it("clé AUS : pas d'onglet Träger ; AN : l'onglet est là", () => {
    schalterLeserSetzen(() => ({}));
    expect(nurHauptprofilAn()).toBe(false);
    expect(NUR_HAUPTPROFIL_SCHALTER).toBe("fix:nur_hauptprofil_1213");
    const start = { zeilen: [], vertretungen: [], verlauf: [], darf_regeln: true };
    expect(renderToStaticMarkup(<VerteilungPanel start={start} />)).not.toContain('data-tab="traeger"');
    expect(renderToStaticMarkup(<VerteilungPanel start={start} traegerAn={false} />)).not.toContain("Träger");
    expect(renderToStaticMarkup(<VerteilungPanel start={start} traegerAn tStart={DAT} />)).toContain('data-tab="traeger"');
  });
});
