// ============================================================
//  K-DOSSIER-WARUM (compte 3, 19.12) — clé concept:v2_dossier_warum_1219 AN, sur le Wochenplan RÉEL (données inventées).
//  ① modèle pur : dossier en 7 parties (14.1), « Warum? » en clair (règle, sources avec date de lecture TT.MM.JJJJ, résultat),
//    données absentes = « nicht gelesen », jamais un code ni un id ni un nom ni un motif.
//  ② mémoire du contexte : même semaine + même filtre → tout rendu ; semaine ou filtre changés → dit, rien choisi à l'aveugle.
//  ③ rendu réel : lien `?v2dossier=` → le dossier s'ouvre ; ligne ouverte → « Dossier öffnen » ; cas invisible → une phrase ;
//    profil sans droit Plan (Mitarbeiter) → aucun dossier.
//  ④ gardes : EchtAnsicht.jsx même nombre de lignes que la base ; fichiers épinglés intouchés ; aucun lookbehind ; pas de px ;
//    pas de <select> ; aucune paie importée par le lot.
// ============================================================
import { vorModul1224 } from "../../../../../__tests__/zwilling-modul-1224/_komplemente.js";   // Chef, 24.12.2026, 00:05
import fs from "node:fs";
import { ohneBandPlan } from "../../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";
import { AUTOMATIK_KOMPLEMENTE } from "../../../../../__tests__/c4-abnahme3-1223/_komplemente.js";   // 23.12 : la porte des automates (réglages pas lus = rien ne s'écrit seul), ses ajouts exacts
import { vorParcours, WILY_FUSS, PARCOURS_KOMPLEMENTE, P7_KOMPLEMENTE, SPERRE_1223, MA3_QUELLE, WILY_1224, Z5_NEUER_MA } from "../../../../../__tests__/c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses ajouts exacts retirés avant de comparer
import { VERBUNDEN_HOTE } from "../../../../../__tests__/smart-verbunden-1223/_komplementeVerbunden.js";   // S4-VERBUNDEN (23.12, AUS)
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { EchtWochenplan } from "../../../anschluss/EchtAnsicht.jsx";
import { appStandMelden, appStandZeiten, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echterPlan } from "../../../anschluss/echt.js";
import { planSicht, aktuellerLeser } from "../../../anschluss/sicht.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";
import { engagementDossier, warumKlar, quelleZeile, datumZeit, tagDatum, NICHT_GELESEN } from "../modell.js";
import { kontextMerken, kontextZurueck, filterAus, dossierAusSuche, dossierUrl, dossierAdresseVergessen, _kontextLeeren } from "../kontext.js";
import { V2_DOSSIER_WARUM, dossierWarumAn } from "../schalter.js";
import { vorher, essaiDiff, diffFremd, ESSAI_REF } from "../../ueberwachung/__tests__/_komplemente.js";   // outil K-R8 (copie à l'octet)
import { ECHT_DATEI, ECHT_KOMPLEMENTE } from "../../../anschluss/__tests__/_echtKomplemente.js";
import { ohneReiterEmoji, reiterKomplementListe } from "../../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const KARTE = { "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_wochenplan_1217": "an", [V2_DOSSIER_WARUM]: "an" };
const T = Date.UTC(2026, 11, 15, 7, 30);   // Di 15.12.2026 08:30 Berlin
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(T); });
afterEach(() => { schalterLeserSetzen(null); vi.unstubAllGlobals(); vi.useRealTimers(); _appStandLeeren(); rechteLeeren(); _kontextLeeren(); });
const fenster = (search, scrollY = 0) => ({ location: { search, origin: "https://app.invalid", pathname: "/plan", href: `https://app.invalid/plan${search}` }, history: { state: null, replaceState(s, t, u) { this.zuletzt = u; } }, scrollY });
const sichtbar = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
function zeilen(profil = "einsatzleiter") {
  alsProfil(profil); appStandMelden(echtStand());
  return planSicht(echterPlan(echtStand(), { heute: "2026-12-15" }), aktuellerLeser());
}

describe("① le modèle : dossier et « Warum? » en clair", () => {
  it("date de lecture TT.MM.JJJJ, heure de Berlin ; jour ISO → TT.MM.JJJJ", () => {
    expect(datumZeit(Math.floor(T / 60000))).toBe("15.12.2026, 08:30");
    expect(datumZeit(null)).toBe(null);
    expect(tagDatum("2026-12-14")).toBe("14.12.2026");
  });
  it("source lue avec heure, lue sans heure, non lue", () => {
    expect(quelleZeile("Wochenplan", true, { weeks: Math.floor(T / 60000) }).text).toBe("Wochenplan: gelesen am 15.12.2026, 08:30");
    expect(quelleZeile("Wochenplan", true, {}).text).toBe("Wochenplan: gelesen · Zeitpunkt nicht gelesen");
    expect(quelleZeile("Material", false, { material: 1 }).text).toBe("Material: nicht gelesen");
  });
  it("le dossier d'une Schicht réelle : 7 parties, règles en clair, absent = « nicht gelesen »", () => {
    schalterLeserSetzen(() => KARTE);
    const d0 = zeilen();
    const z = d0.zeilen.find((x) => x.verdikt);
    const d = engagementDossier(z, { von: d0.von, bis: d0.bis, zeiten: appStandZeiten() });
    expect(d.teile.map((t) => t.key)).toEqual(["auftrag", "ausgangslage", "varianten", "entscheidung", "ausfuehrung", "pruefung"]);
    expect(d.woche).toBe("14.12.2026 – 20.12.2026");
    expect(d.teile.find((t) => t.key === "ausgangslage").zeilen).toContain("Wochenplan: gelesen am 15.12.2026, 08:30");
    expect(d.teile.find((t) => t.key === "ausgangslage").zeilen).toContain("Material: nicht gelesen");
    for (const k of ["varianten", "entscheidung", "ausfuehrung", "pruefung"]) expect(d.teile.find((t) => t.key === k).zeilen.join(" "), k).toMatch(/nicht gelesen$/);
    expect(d.warum.bedingungen.map((b) => b.key)).toEqual(["besetzung", "abwesenheiten", "fahrzeug", "material", "bett"]);
    for (const b of d.warum.bedingungen) { expect(b.regel.length, b.key).toBeGreaterThan(20); expect(b.ergebnis).toMatch(/^(Offen|Erfüllt|Nicht geprüft)/); }
    const mat = d.warum.bedingungen.find((b) => b.key === "material");
    expect(mat.zustand).toBe("unbekannt"); expect(mat.angewendet).toBe(false); expect(mat.ergebnis).toMatch(/nicht gelesen\.$/);
    expect(d.warum.gesamt.wort).not.toBe("bereit");   // sources obligatoires non lues : jamais « bereit »
    const text = JSON.stringify({ ...d, id: "" });
    for (const p of ['"e01', '"e02', "KW51-2026|"]) expect(text).not.toContain(p);   // aucun id de personne ni de Schicht (les noms : seulement ceux que le profil BÜRO voit déjà)
    expect(text).not.toMatch(/\b0 (Std\.|€)/);
  });
  it("aucun id technique dans les raisons du moteur", () => {
    const k = warumKlar({ id: "v2-1", zustand: "nicht_moeglich", gruende: ["Team nicht vollständig: KW51-2026|0|0 und KW51-2026|1|0 überlappen", "Verdikt v2-36cd8b0639c6f02e"], fehlend: [], quellen: {} }, {}, ["KW51-2026|0|0"]);
    expect(JSON.stringify(k)).not.toMatch(/KW51-2026\||v2-36cd/);
    expect(JSON.stringify(k)).toContain("eine Schicht und eine Schicht");
  });
  it("le motif privé d'une absence ne sort jamais", () => {
    const k = warumKlar({ id: "v2-x", zustand: "nicht_moeglich", gruende: ["Abwesend: krank gemeldet"], fehlend: [], quellen: { Abwesenheiten: "gelesen" } }, {});
    expect(JSON.stringify(k)).not.toMatch(/krank/);
  });
  it("sans ligne : null ; sans verdict : « Warum? » absent, le reste « nicht gelesen »", () => {
    expect(engagementDossier(null)).toBe(null);
    const d = engagementDossier({ id: "e1", baustelle: "Nord", zeit: "Mo 22:00", posten: [] }, {});
    expect(d.warum).toBe(null); expect(d.woche).toBe(NICHT_GELESEN);
  });
});

describe("② le retour au même contexte", () => {
  it("même semaine et même filtre : sélection, position, geste de départ rendus", () => {
    kontextMerken({ woche: "2026-12-14", auswahl: "eng-1", anker: "dossier:eng-2" }, fenster("?ansicht=nacht&v2fall=x", 640));
    const p = kontextZurueck({ woche: "2026-12-14" }, fenster("?v2dossier=eng-2&ansicht=nacht", 0));
    expect(p).toMatchObject({ auswahl: "eng-1", anker: "dossier:eng-2", scrollY: 640, gleicheWoche: true, gleicherFilter: true, ganz: true });
    expect(kontextZurueck({ woche: "2026-12-14" }, fenster(""))).toBe(null);   // une seule fois
  });
  it("autre semaine : dit, et rien n'est choisi ; autre filtre : dit, la position n'est pas rendue", () => {
    kontextMerken({ woche: "2026-12-14", auswahl: "eng-1" }, fenster("?ansicht=nacht"));
    expect(kontextZurueck({ woche: "2026-12-21" }, fenster("?ansicht=nacht"))).toMatchObject({ gleicheWoche: false, ganz: false });
    kontextMerken({ woche: "2026-12-14", auswahl: "eng-1" }, fenster("?ansicht=nacht"));
    expect(kontextZurueck({ woche: "2026-12-14" }, fenster("?ansicht=tag"))).toMatchObject({ gleicheWoche: true, gleicherFilter: false, ganz: false });
  });
  it("filtre = requête sans v2dossier ni v2fall, triée ; adresse du dossier ; retrait sans rechargement", () => {
    expect(filterAus("?b=2&v2fall=x&a=1&v2dossier=y")).toBe("a=1&b=2");
    expect(dossierAusSuche("?a=1&v2dossier=eng%201")).toBe("eng 1");
    expect(dossierUrl("eng-1", fenster("?a=1&v2fall=x"))).toBe("https://app.invalid/plan?a=1&v2dossier=eng-1");
    const f = fenster("?a=1&v2dossier=eng-1");
    expect(dossierAdresseVergessen(f)).toBe(true); expect(f.history.zuletzt).toBe("/plan?a=1");
    expect(dossierAdresseVergessen(null)).toBe(false);
  });
});

describe("③ le Wochenplan réel, clé AN", () => {
  const rendre = (search, profil = "einsatzleiter") => { schalterLeserSetzen(() => KARTE); alsProfil(profil); appStandMelden(echtStand()); vi.stubGlobal("window", fenster(search)); return renderToStaticMarkup(h(EchtWochenplan)); };
  it("la clé se lit « an » seulement", () => {
    for (const [v, e] of [["an", true], ["AN", false], ["aus", false], [undefined, false]]) { schalterLeserSetzen(() => ({ [V2_DOSSIER_WARUM]: v })); expect(dossierWarumAn(), String(v)).toBe(e); }
  });
  it("`?v2dossier=` ouvre le dossier de la Schicht : sept parties, règles, dates, « nicht gelesen », aucun id visible", () => {
    const z = zeilen().zeilen.find((x) => x.verdikt);
    const html = rendre(`?v2dossier=${encodeURIComponent(z.id)}`);
    expect(html).toContain(`data-dossier="${z.id}"`);
    for (const t of ["Auftrag", "Ausgangslage", "Warum?", "Varianten", "Entscheidung", "Ausführung", "Prüfung", "Regel", "gelesen am 15.12.2026, 08:30", "nicht gelesen", "Über einen Link geöffnet.", "Im Wochenplan zeigen", "Dossier schließen"]) expect(html, t).toContain(t);
    const text = sichtbar(html.match(/<section class="v2e-karte" aria-label="Dossier"[\s\S]*?<\/section>/)[0]);
    expect(text).not.toContain(z.id);
    expect(text).not.toMatch(/\d{4}-\d{2}-\d{2}/);   // aucune date ISO à l'écran
  });
  it("lien `?v2fall=` : la ligne ouverte porte « Dossier öffnen » (planning → dossier)", () => {
    schalterLeserSetzen(() => ({ ...KARTE, "concept:v2_warum_1218": "an" }));
    const z = zeilen().zeilen.find((x) => x.verdikt);
    const html = (vi.stubGlobal("window", fenster("?v2fall=" + encodeURIComponent(["v2fall:1", z.verdikt.id].join("|")))), renderToStaticMarkup(h(EchtWochenplan)));
    expect(html).toContain(`data-dossier-start="dossier:${z.id}"`);
    expect(html).toContain("Dossier öffnen");
  });
  it("cas invisible : une phrase, aucun libellé ; Mitarbeiter (sans droit Plan) : aucun dossier", () => {
    const html = rendre("?v2dossier=gibt-es-nicht");
    expect(html).toContain("Das verlinkte Dossier ist hier nicht sichtbar.");
    expect(sichtbar(html.match(/data-dossier-unsichtbar[\s\S]*?<\/div>/)[0])).not.toMatch(/gibt-es-nicht|Nord|Süd|Ost|West/);
    expect(html).not.toContain("data-dossier=");
    const z = zeilen().zeilen.find((x) => x.verdikt);
    const ma = rendre(`?v2dossier=${encodeURIComponent(z.id)}`, "mitarbeiter");
    expect(ma).not.toContain("data-dossier=");
    expect(ma).not.toContain("Auftrag");
  });
});

describe("④ gardes", () => {
  const LOT = ["schalter.js", "modell.js", "kontext.js", "stil.js", "DossierWarum.jsx", "useDossierWarum.jsx"].map((f) => `src/modules/v2/ansicht/dossierwarum/${f}`);
  // C3 (19.12, remarque K-VERIF) : AUCUN sha — outil K-R8 (_komplemente.js) et liste fermée partagée (_echtKomplemente.js) ;
  // le diff vient du point de départ commun avec l'essai (réf calculée par son NOM), réf absente → NON PROUVÉ (rouge).
  it("EchtAnsicht.jsx : même nombre de lignes que le code d'avant (lignes complétées, aucune ajoutée), aucun écart hors liste", () => {
    const neu = lies(ECHT_DATEI);
    expect(vorher(neu, ECHT_KOMPLEMENTE, "EchtAnsicht.jsx").split("\n").length).toBe(neu.split("\n").length);
    const d = essaiDiff(WURZEL, ECHT_DATEI);
    expect(d, `NON PROUVÉ : ${ESSAI_REF} absente`).not.toBeNull();
    expect(diffFremd(d, ECHT_KOMPLEMENTE)).toEqual([]);
  });
  it("fichiers épinglés et styles.js identiques au point de départ commun avec l'essai (0 ligne +/-, aucun sha)", () => {
    const EPINGLES = [":(glob)src/**/App.jsx", "src/styles.js", ":(glob)src/**/AssistentFrage*", ":(glob)src/**/ZwillingModulBand*", ":(glob)src/**/MeinZwilling.jsx", ":(glob)src/**/LeitstandPremium*", ":(glob)src/**/planZwilling*", ":(glob)src/**/NetzCockpit*", ":(glob)src/**/KraftstoffLeitstand*", ":(glob)src/**/PlanspielTor*", ":(glob)src/**/V2MeinZwilling.jsx"];
    const dateien = execFileSync("git", ["ls-files", "--", ...EPINGLES], { cwd: WURZEL, encoding: "utf8" }).split("\n").filter((f) => f && !/lohn/i.test(f));
    expect(dateien.length).toBeGreaterThanOrEqual(10);
    expect(dateien.some((f) => f.endsWith("/App.jsx")) && dateien.includes("src/styles.js")).toBe(true);   // App.jsx (src/legacy/) et styles.js bien couverts
    // 22.12 (C2-PLAN-QUELLEN heute, 77c49ca8f81, fix:planspiel_stand_heute_1222 ; AUS : heuteLaden rend null, rien n'est posé) : LISTE FERMÉE
    // des compléments de PlanspielTor.jsx — 3 lignes complétées, 0 ajoutée ; tout autre écart reste rouge.
    const TOR_HEUTE = [[", heuteLaden(datenLaden)]).then(([gen, alt, heute]) => {", "]).then(([gen, alt]) => {"],
      ['import { neuMalen } from "./neuMalen.js"; import { planZielDa } from "./plan1222/profile/planZiel.js"; import { heuteLaden } from "./plan1222/heute/platz.js"; ', 'import { heuteLaden } from "./plan1222/heute/platz.js"; import { neuMalen } from "./neuMalen.js"; '],   // PLAN T11 « Im Planspiel zeigen » (planspiel:plan_konzept_1222 ; AUS : planZielDa faux)
      ["useState(() => (planZielDa() ? \"planspiel\" : \"zwilling\"));   // PLAN 22.12 : « Im Planspiel zeigen » d'un écran ; AUS : toujours « zwilling »", 'useState("zwilling");'],
      [" if (heute && !app.heute) app.heute = heute;   // PLAN 1222 (fix:planspiel_stand_heute_1222 ; AUS : null, rien)", ""],
      // 23.12 (h95) : le bouton de la nouvelle page (planspiel:fassung_1223 ; AUS : FassungKnopf rend null) — même complément que puls-1218 et dossier-audit-3
      [" import { FassungKnopf } from \"./fassungKnopf1223.jsx\";   /* FASSUNG 1223 (planspiel:fassung_1223 ; AUS : null, rien) */", ""], ["<FassungKnopf profil={profil} />{/* FASSUNG 1223 */}", ""],
      ['onClick={() => setReiter("planspiel")}>{tt("Leitwerk")}</button>', 'onClick={() => setReiter("planspiel")}>{tt("Planspiel")}</button>']];   // 7920a623274 (Chef, 23.12) : « Leitwerk » remplace « Planspiel » dans tout ce qui se lit
    // 22.12 (C2-PLAN-1222) : plan1222/profile/MeinZwilling.jsx est un fichier NEUF qui porte par hasard un nom épinglé. Il n'existe pas au point
    // de départ (vérifié ici) : il n'a pas de « code d'avant » à garder. Le vrai MeinZwilling.jsx reste épinglé.
    const NEU = "src/modules/planspiel1215/host/plan1222/profile/MeinZwilling.jsx";
    // (réunion de h94) l'essai a avancé jusqu'à h93, qui le porte déjà : « neuf » se prouve au commit qui l'a créé, pas au point de départ
    const geburt = execFileSync("git", ["log", "--diff-filter=A", "--format=%H", "--", NEU], { cwd: WURZEL, encoding: "utf8" }).trim().split("\n").pop();
    const start = execFileSync("git", ["rev-parse", `${geburt}^`], { cwd: WURZEL, encoding: "utf8" }).trim();
    expect(execFileSync("git", ["ls-tree", "--name-only", start, "--", NEU], { cwd: WURZEL, encoding: "utf8" }).trim()).toBe("");
    expect(dateien.filter((f) => f !== NEU && f.endsWith("/MeinZwilling.jsx")).length).toBeGreaterThanOrEqual(1);
    // ZwillingModulBand.jsx (PLAN T11, « Im Planspiel zeigen », planspiel:plan_konzept_1222 AUS) porte un bloc de plusieurs lignes : comparé EN ENTIER,
    // aujourd'hui sans les compléments nommés (BAND_PLAN, mot pour mot) = le fichier du point de départ commun, à l'octet
    const BAND = "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx", gemeinsam = execFileSync("git", ["merge-base", "HEAD", ESSAI_REF], { cwd: WURZEL, encoding: "utf8" }).trim();
    expect(dateien).toContain(BAND);
    expect(ohneBandPlan(lies(BAND), BAND) === ohneBandPlan(execFileSync("git", ["show", `${gemeinsam}:${BAND}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 }), BAND)).toBe(true);
    // AssistentFrage.jsx (23.12, Josan handelt : des blocs de plusieurs lignes) : comparé EN ENTIER de la même façon, sans les compléments de la liste générée
    const FRAGE = "src/modules/assistent/components/AssistentFrage.jsx";
    expect(dateien).toContain(FRAGE);
    expect(ohneReiterEmoji(vorParcours(FRAGE, lies(FRAGE)), FRAGE) === ohneReiterEmoji(execFileSync("git", ["show", `${gemeinsam}:${FRAGE}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 }), FRAGE)).toBe(true);
    // KraftstoffLeitstand.jsx (24.12, kraftstoff:nicht_durchgefuehrt_lesen_1224, éteinte : un bloc de plusieurs lignes) : comparé EN ENTIER de la même façon
    const LEIT = "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx";
    expect(dateien).toContain(LEIT);
    expect(ohneReiterEmoji(vorParcours(LEIT, lies(LEIT)), LEIT) === ohneReiterEmoji(execFileSync("git", ["show", `${gemeinsam}:${LEIT}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 }), LEIT)).toBe(true);
    // App.jsx (réunion c638ec8f1d7) : comparé EN ENTIER aussi. Des ajouts voulus tiennent dans une même ligne : retirés dans l'ordre de vorParcours, il reste le point de départ, à l'octet
    const APP = "src/legacy/App.jsx";
    expect(ohneReiterEmoji(vorParcours(APP, lies(APP)), APP) === ohneReiterEmoji(execFileSync("git", ["show", `${gemeinsam}:${APP}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 }), APP)).toBe(true);
    // PlanspielTor.jsx (24.12, le module à trois onglets, liste fermée : des blocs de plusieurs lignes) : comparé EN ENTIER, sans le module ni les compléments de TOR_HEUTE
    const TOR = "src/modules/planspiel1215/host/PlanspielTor.jsx", ohneTor = (t) => TOR_HEUTE.reduce((x, [neu, alt]) => x.split(neu).join(alt), t);
    expect(dateien).toContain(TOR);
    expect(ohneTor(vorModul1224(TOR, lies(TOR)))).toBe(ohneTor(execFileSync("git", ["show", `${gemeinsam}:${TOR}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 })));
    // styles.js (25.12, Chef : « enleve l effet cockpit » : un bloc de plusieurs lignes retiré) : comparé EN ENTIER, sans CSS_COCKPIT_1225 ni CSS_STYLES
    const CSS = "src/styles.js";
    expect(vorParcours(CSS, lies(CSS)) === vorParcours(CSS, execFileSync("git", ["show", `${gemeinsam}:${CSS}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 }))).toBe(true);
    const BLICK_TAG = [['{b.baustelle}{b.tag ? ` · ${b.tag}` : ""}</b>', "{b.baustelle}</b>"]];   // a98a955695b (JUMEAU-2, 24.12) : « Im Blick behalten » nomme le jour de la Schicht
    for (const f of dateien.filter((x) => x !== NEU && x !== BAND && x !== FRAGE && x !== LEIT && x !== APP && x !== TOR && x !== CSS)) {
      const d = essaiDiff(WURZEL, f);
      expect(d, `NON PROUVÉ : ${ESSAI_REF} absente`).not.toBeNull();
      expect(diffFremd(d, [...(MA3_QUELLE[f] || []), ...(WILY_1224[f] || []), ...(AUTOMATIK_KOMPLEMENTE[f] || []), ...reiterKomplementListe(f), ...(PARCOURS_KOMPLEMENTE[f] || []), ...(SPERRE_1223[f] || []), ...(P7_KOMPLEMENTE[f] || []), ...(Z5_NEUER_MA[f] || []), ...(VERBUNDEN_HOTE[f] || []), ...(f.endsWith("/mz/V2MeinZwilling.jsx") ? BLICK_TAG : []), ...(f.endsWith("/AssistentFrageSpaet.jsx") ? WILY_FUSS.flatMap(([neu, alt]) => neu.split("\n").map((z, i) => [z, alt.split("\n")[i]])) : [])]), f).toEqual([]);   // liste vide (hors les compléments nommés de css:v2_reiter_ohne_emoji_1222) : aucune ligne ajoutée ni retirée
    }
    expect(diffFremd("+// neu\n", [])).toEqual(["+ // neu"]);   // contre-épreuve : la moindre ligne rend ROUGE
  });
  it("le lot : aucun lookbehind, aucun px (sauf 1px), aucun <select>, aucune taille hors var(--fs-*), aucun import de paie", () => {
    for (const p of LOT) {
      const s = lies(p);
      expect(s, p).not.toMatch(/\(\?<[!=]/);
      expect(s.replace(/\b1px\b/g, ""), p).not.toMatch(/\d+px\b/);
      expect(s, p).not.toMatch(/<select/);
      expect(s, p).not.toMatch(/font-size:(?!var\(--fs-)/);
      expect(s, p).not.toMatch(/from\s+["'][^"']*lohn/i);
    }
  });
});
