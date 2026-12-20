// ============================================================
//  TAGESBERICHT · D5 — LES ÉCRANS DES FRISTEN (clé tagesbericht:fristen) : AUS = le rendu d'hier, AN = ce que dit la fiche.
//   ① AUS : chaque écran existant (Mein Tagesbericht dans ses vues, Tagesberichte Team dans ses onglets, TagEditor)
//     rend LES MÊMES OCTETS avec la clé absente, « aus », « true », ou « an » SANS le module ; aucun hook D5 n'est allumé
//   ② AN, la personne : « Frist: Fr 27.11. » sur la carte de la tâche ; dépassée → ROUGE (tb-fehler) « überfällig » ;
//     « Erledigt » appelle la porte erledigen ; une tâche sans carte ce jour-là → bloc « Fristen » ; JAMAIS en lecture
//   ③ AN, la GF : « Fristen der Woche » sous le Cockpit, par fonction, erledigt / offen / überfällig, aucun profil ;
//     Stamm : « Frist » d'une Aufgabe (règle en clair), l'éditeur à liste fermée et la Vorschau des 3 prochaines dates
//  Le monde : la démo de la maison (noms et uuid inventés), doubles des hooks comme d-aus-empreintes.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false }));
const F = vi.hoisted(() => ({ aufrufe: [], meine: null, woche: null, regeln: null, erledigt: [] }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));
vi.mock("../fristenHooks.js", () => ({
  useMeineFristen: ({ an = true } = {}) => { F.aufrufe.push(["meine", !!an]); return { daten: an ? F.meine : null, laedt: false, fehler: null, neuLaden() {} }; },
  useFristRegeln: ({ an = true } = {}) => { F.aufrufe.push(["regeln", !!an]); return { daten: an ? F.regeln : null, laedt: false, fehler: null, neuLaden() {} }; },
  useFristenWoche: (von, { an = true } = {}) => { F.aufrufe.push(["woche", !!an, von]); return { daten: an ? F.woche : null, laedt: false, fehler: null, neuLaden() {} }; },
  useFristErledigen: () => ({ erledigen: async (a) => { F.erledigt.push(a); return { erledigt: true }; }, laeuft: false, fehler: null }),
  useFristSchreiben: () => ({ schreiben: async () => null, laeuft: false, fehler: null }),
  fristenNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen, DEMO_PROFILE } from "../demo.js";
import { themenAmTag } from "../logic.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import TagEditor from "../components/TagEditor.jsx";
import { FristEditor } from "../components/Fristen.jsx";

const HEUTE = "2026-11-25";
const JETZT = new Date("2026-11-25T10:00:00Z");
const M = "tagesbericht:modul", FR = "tagesbericht:fristen";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

const FAELLE = {
  "mein tag": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" />,
  "mein kw": () => <MeinTagesbericht heute={HEUTE} ansicht="kw" />,
  "mein gestern": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" datum="2026-11-24" />,
  "mein lesen": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" profil={DEMO_PROFILE.ben} nurLesen bandMelden={false} />,
  "team cockpit": () => <TagesberichteTeam heute={HEUTE} start="cockpit" />,
  "team stamm": () => <TagesberichteTeam heute={HEUTE} start="stamm" />,
  "team vertretung": () => <TagesberichteTeam heute={HEUTE} start="vertretung" />,
  "editor heute": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-24", bis: "2026-11-25" })} datum={HEUTE} onGespeichert={() => {}} />,
  "editor lesen": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-24", bis: "2026-11-25" })} datum={HEUTE} nurLesen onGespeichert={() => {}} />,
};
function rendern(fall) {
  D.bandAn = false;
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  return renderToStaticMarkup(FAELLE[fall]());
}
const alle = () => Object.fromEntries(Object.keys(FAELLE).map((f) => [f, rendern(f)]));

let THEMEN;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ }
  F.aufrufe = []; F.erledigt = [];
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  THEMEN = themenAmTag(D.speicher.lesen({ von: "2026-11-24", bis: "2026-11-25" }), HEUTE).flatMap((b) => b.themen || []);
  F.meine = { heute: HEUTE, von: "2026-10-28", bis: "2026-12-02", fristen: [
    { frist_id: "f1", thema_id: THEMEN[0].id, titel: THEMEN[0].titel, funktion_id: "x", funktion: "X", faellig_am: "2026-11-27", erledigt: false, erledigt_am: null, ueberfaellig: false },
    { frist_id: "f2", thema_id: THEMEN[1].id, titel: THEMEN[1].titel, funktion_id: "x", funktion: "X", faellig_am: "2026-11-20", erledigt: false, erledigt_am: null, ueberfaellig: true },
    { frist_id: "f3", thema_id: "fremde-aufgabe", titel: "Fremde Aufgabe", funktion_id: "y", funktion: "Y", faellig_am: "2026-12-01", erledigt: false, erledigt_am: null, ueberfaellig: false },
  ] };
  F.woche = { von: "2026-11-23", bis: "2026-11-29", heute: HEUTE, funktionen: [
    { funktion_id: "buch", funktion: "Buchhaltung", termine: [
      { frist_id: "f1", thema_id: "t1", titel: "Umsatzsteuer", faellig_am: "2026-11-27", zustand: "offen", ungedeckt: false },
      { frist_id: "f9", thema_id: "t9", titel: "Mahnlauf", faellig_am: "2026-11-23", zustand: "ueberfaellig", ungedeckt: true }] },
    { funktion_id: "post", funktion: "Post", termine: [{ frist_id: "f4", thema_id: "t4", titel: "Postausgang", faellig_am: "2026-11-24", zustand: "erledigt", ungedeckt: false }] }] };
  F.regeln = [];
});
afterEach(() => { vi.useRealTimers(); karte(undefined); });

describe("① clé AUS : les octets d'hier, aucun hook D5 allumé", () => {
  it.each([
    ["Modul + fristen « aus »", { [M]: "an" }, { [M]: "an", [FR]: "aus" }],
    ["Modul + fristen « true »", { [M]: "an" }, { [M]: "an", [FR]: "true" }],
    ["fristen « an » SANS module", undefined, { [FR]: "an" }],
    ["fristen absente", { [M]: "an" }, { [M]: "an" }],
  ])("%s", (_n, basis, mit) => {
    karte(basis);
    const vor = alle();
    karte(mit);
    F.aufrufe = [];
    const nach = alle();
    expect(nach).toEqual(vor);
    expect(F.aufrufe.filter(([, an]) => an)).toEqual([]);
    for (const h of Object.values(nach)) expect(h).not.toMatch(/Frist: |Fristen der Woche|tagesbericht\.frist/);
  });
  it("TÉMOIN : allumée, les écrans changent (le banc sait voir)", () => {
    karte({ [M]: "an" });
    const vor = alle();
    karte({ [M]: "an", [FR]: "an" });
    const nach = alle();
    expect(nach["editor heute"]).not.toBe(vor["editor heute"]);
    expect(nach["team cockpit"]).not.toBe(vor["team cockpit"]);
    expect(nach["editor lesen"]).toBe(vor["editor lesen"]);   // en lecture : jamais
    expect(nach["mein lesen"]).toBe(vor["mein lesen"]);
  });
});

describe("② AN, la personne : sur la carte de la tâche", () => {
  beforeEach(() => karte({ [M]: "an", [FR]: "an" }));
  it("« Frist: Fr 27.11. » (dans les 7 jours) sur la carte, « Erledigt » ; la dépassée en ROUGE (tb-fehler) « überfällig »", () => {
    const h = rendern("editor heute");
    expect(h).toMatch(/<p class="tb-hinweis--zukunft" data-anker="tagesbericht\.frist" data-zustand="offen" data-frist="f1" data-faellig="2026-11-27"><span>Frist: Fr 27\.11\.<\/span> <button[^>]*>Erledigt<\/button><\/p>/);
    expect(h).toMatch(/<p class="tb-fehler" data-anker="tagesbericht\.frist" data-zustand="ueberfaellig" data-frist="f2"[^>]*><span>Frist: Fr 20\.11\. · überfällig<\/span>/);
    // la marque est DANS l'en-tête de SA carte
    const karteF1 = h.slice(h.lastIndexOf("<article", h.indexOf('data-frist="f1"')), h.indexOf('data-frist="f1"'));
    expect(karteF1).toContain(THEMEN[0].titel);
    expect(F.aufrufe).toContainEqual(["meine", true]);
  });
  it("une tâche sans carte ce jour-là (un jour que la personne portera) : le bloc « Fristen », avec le titre", () => {
    const h = rendern("editor heute");
    expect(h).toContain('data-anker="tagesbericht.fristen.liste"');
    expect(h).toMatch(/Fremde Aufgabe · Frist: Di 01\.12\./);
  });
  it("en lecture (la GF lit un rapport) : rien, aucune requête allumée", () => {
    F.aufrufe = [];
    const h = rendern("editor lesen");
    expect(h).not.toMatch(/Frist: /);
    expect(F.aufrufe.filter(([n, an]) => n === "meine" && an)).toEqual([]);
  });
  it("rien d'échu : la carte d'hier (aucune marque)", () => {
    F.meine = { ...F.meine, fristen: [] };
    karte({ [M]: "an" });
    const vor = rendern("editor heute");
    karte({ [M]: "an", [FR]: "an" });
    expect(rendern("editor heute")).toBe(vor);
  });
});

describe("③ AN, la GF", () => {
  beforeEach(() => karte({ [M]: "an", [FR]: "an" }));
  it("Cockpit : « Fristen der Woche » par fonction — erledigt / offen / überfällig, ungedeckt ; aucun profil, aucun nom de personne", () => {
    const h = rendern("team cockpit");
    expect(h).toContain("Fristen der Woche");
    expect(h).toMatch(/<h4>Buchhaltung<\/h4>/);
    expect(h).toMatch(/Fr 27\.11\. · Umsatzsteuer<\/span> <span class="tb-hinweis--zukunft">offen<\/span>/);
    expect(h).toMatch(/Mo 23\.11\. · Mahnlauf<\/span> <span class="tb-fehler">überfällig<\/span><span class="tb-hinweis"> · niemand trägt die Funktion<\/span>/);
    expect(h).toMatch(/Di 24\.11\. · Postausgang<\/span> <span class="tb-hinweis">erledigt<\/span>/);
    expect(F.aufrufe).toContainEqual(["woche", true, "2026-11-23"]);
    const block = h.slice(h.indexOf('data-anker="tagesbericht.fristen.woche"'));
    for (const id of Object.values(DEMO_PROFILE)) expect(block).not.toContain(id);
  });
  it("Stamm : « Frist » d'une Aufgabe — fermée : la règle en clair ; ouverte : liste fermée, Vorschau des 3 prochaines dates, Werktag", () => {
    const thema = { id: "t1", titel: "Umsatzsteuer" };
    const zu = renderToStaticMarkup(<FristEditor thema={thema} heute={HEUTE} regel={{ id: "r1", thema_id: "t1", regel: { art: "monatlich", tag: 10 }, gueltig_ab: "2026-11-01", version: 2 }} />);
    expect(zu).toMatch(/Frist: monatlich am 10\./);
    expect(zu).toContain("Frist ändern");
    const ohne = renderToStaticMarkup(<FristEditor thema={thema} heute={HEUTE} />);
    expect(ohne).toMatch(/Keine Frist.*Frist festlegen/);
    const auf = renderToStaticMarkup(<FristEditor thema={thema} heute={HEUTE} offenStart regel={{ id: "r1", thema_id: "t1", regel: { art: "monatlich", tag: 10 }, gueltig_ab: "2026-11-01", version: 2 }} />);
    expect(auf).toContain("Vorschau: Do 10.12.2026 · Fr 08.01.2027 · Mi 10.02.2027");
    expect(auf).toContain("Fällt die Frist auf ein Wochenende oder einen Feiertag (RP), gilt der Werktag davor.");
    expect(auf).toContain("monatlich am Tag …");   // la liste fermée (JosanWahl : seule la valeur choisie se rend fermée)
    expect(auf).toMatch(/<input class="tb-feld-text" type="number"[^>]*name="frist\.tag\.t1" value="10"/);
    expect(auf).not.toMatch(/<select/);   // Wortlaut 459
    expect(auf).toContain("Frist speichern");
    expect(auf).toContain("Frist entfernen");
  });
});
