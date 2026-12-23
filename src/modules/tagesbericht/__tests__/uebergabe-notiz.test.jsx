// ============================================================
//  TAGESBERICHT · D4 « Übergabe » — clé `tagesbericht:uebergabe` (migration 20261125320000), l'écran et la porte.
//  MONDE INVENTÉ : fonctions et tâches de démo, aucune personne réelle.
//  ① clé AUS = l'écran d'hier AU BIT PRÈS : « Mein Tagesbericht » (soi, en lecture d'un autre, sous la bande) rend les
//     MÊMES OCTETS que la tête a4b30c6b25 (empreintes sha256 du banc F1, prises avant F1 et inchangées depuis, sur ces
//     mêmes doubles et ces mêmes données) sous 7 états AUS ; même lecture (useBericht) ; aucune classe tb-uebergabe.
//     TÉMOIN : les trois clés « an » et une note → le bloc paraît (et pas en lecture d'un autre).
//  ② rendu réel (react-dom/server) d'UebergabeNotiz : remplaçant (note, jours, jamais un nom), titulaire (saisie,
//     compteur, rappel, refus qui dit pourquoi), plusieurs fenêtres (JosanWahl, aucune liste native), leitung, rien.
//  ③ comportement (moteur miniHooks du dépôt) : écrire, changer, archiver, PT409 → « neu laden », 22023 tel quel.
//  ④ la porte : noms de RPC EN LITTÉRAL, paramètres p_* seulement, rien d'autre ; la démo ; les règles pures.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const D = vi.hoisted(() => ({ bericht: null, lesen: [], bandAn: false, ueb: null, uebAn: [], schreib: [], antwort: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: () => Promise.resolve(false) }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../hooks.js", () => ({
  useTagSpeichern: () => ({ speichern: () => Promise.resolve({}), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => {},
  useBericht: (profil, von, bis) => { D.lesen.push([profil, von, bis]); return { bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }; },
  useHinweis: () => ({ hinweis: null, laedt: false, fehler: null }),
  // intégration TB.2 int2 : MeineVertretung (D3 de tb2/int) se monte sous la clé vertretung — ses hooks, inertes
  useVertretung: () => ({ vertretung: null, laedt: false, fehler: null }),
  useFensterSchreiben: () => ({ schreiben: () => Promise.resolve({}), laeuft: false, fehler: null }),
  useKannNicht: () => ({ kannNicht: () => Promise.resolve({}), laeuft: false, fehler: null }),
  vertretungNeuLaden: () => {},
}));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../uebergabe.js", async (orig) => ({
  ...(await orig()),
  useUebergabe: ({ an } = {}) => {
    D.uebAn.push(!!an);
    return { daten: an ? D.ueb : null, laedt: false, fehler: D.uebFehler || null, laeuft: false,
      schreiben: (notiz, version) => { D.schreib.push([notiz, version]); return Promise.resolve(D.antwort ? D.antwort(notiz, version) : { ...notiz, version: (version || 0) + 1 }); } };
  },
}));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const MODUL = { "tagesbericht:modul": "an" };
const AN = { ...MODUL, "tagesbericht:vertretung": "an", "tagesbericht:uebergabe": "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const sha = (x) => createHash("sha256").update(x).digest("hex");

// Les doubles et les données du banc F1 (schnell-ansicht.test.jsx), à l'identique : mêmes empreintes.
const PROFIL = "00000000-0000-4000-8000-0000000000aa";
const T1 = "00000000-0000-4000-8000-000000000001", T2 = "00000000-0000-4000-8000-000000000002";
const T3 = "00000000-0000-4000-8000-000000000003", T4 = "00000000-0000-4000-8000-000000000004";
const T5 = "00000000-0000-4000-8000-000000000005";
const FR = "2026-11-20", MO = "2026-11-23";
const HEUTE = new Date("2026-11-23T10:00:00Z");
function bericht() {
  return {
    profil_id: PROFIL,
    standard: { von: "09:00", bis: "17:30" },
    person: { std_von: "08:00", std_bis: "16:30", farbe: "saphir" },
    funktionen: [{ id: "tank", name: "Tank", position: 1 }, { id: "ln", name: "LN", position: 2 }, { id: "verw", name: "Verwaltung", position: 3 }],
    zuordnungen: [
      { funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
      { funktion_id: "ln", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
      { funktion_id: "verw", art: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null },
    ],
    themen: [
      { id: T1, funktion_id: "tank", titel: "Tankkarten prüfen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T2, funktion_id: "tank", titel: "Belege abgleichen", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T3, funktion_id: "ln", titel: "LN-Postfach", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T4, funktion_id: "verw", titel: "Post verteilen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T5, funktion_id: "ln", titel: "Altes Thema", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: "2026-11-20" },
    ],
    tage: [
      { datum: FR, status: "buero", von: "08:00", bis: "16:30", version: 4, nachgetragen: false, geaendert_am: "2026-11-20T16:00:00Z",
        eintraege: [
          { thema_id: T1, erledigt: "Karten vom Donnerstag geprüft", geplant: "- Touren KW 48 prüfen\n- [x] Schon erledigt\n- Belege sortieren", zielbezug: "Ziel: weniger Fehlbuchungen" },
          { thema_id: T3, erledigt: null, geplant: "Postfach leeren", zielbezug: null },
          { thema_id: T4, erledigt: null, geplant: "Post am Montag verteilen", zielbezug: null },
          { thema_id: T5, erledigt: null, geplant: "Altes Thema abschließen", zielbezug: null },
        ] },
    ],
    vertretung_aktiv: [{ funktion_id: "verw", datum: MO }],
  };
}
// Les empreintes de « Mein Tagesbericht » d'hier (banc F1, schnell-ansicht.test.jsx : prises avant F1, gardées depuis ;
// intégration TB.2 int2 : celles de FIX8 65df996b10, la case unique du Hinweis, comme schnell-ansicht sur tb2/int).
const EMPREINTE = {
  "mein": "d597828eedd870c67d58a402cdbb67c2d226391af4a93e1f12791cdd63b36abd",
  "mein lesen": "d88f8d5d16d322ef2583c2108686759d0c889a7103b3f54e520417be7bcec144",
  "mein band": "e36e6edee475973038b0d871c061c0ad3d3c4cdefcf76ab991d8b5d671c4f1db",
};
// « Hier » sous la clé vertretung allumée (module ET vertretung) : D3 (MeineVertretung) est rendu sur la base intégrée.
// Verdict TB.2 (concept v7) : hier = la base intégrée tb2/e-fix 0b5cc3a809, mêmes clés, mêmes doubles, SANS D4 — mesuré
// là (rendu de MeinTagesbericht de 0b5cc3a809 sur ce monde). « mein lesen » (nurLesen) : D3 n'y est pas, même empreinte.
const EMPREINTE_V = {
  "mein": "ae2e9bb732440fad21b9a33198b14ebe6482827cc1e620a412b5465e2799ccf9",
  "mein lesen": "d88f8d5d16d322ef2583c2108686759d0c889a7103b3f54e520417be7bcec144",
  "mein band": "3df90bc2d7759e52839cc96f53be41562a9ac54f0785caa3fba05ec56bddab8f",
};
const vertretungWirksam = (k) => !!k && k["tagesbericht:modul"] === "an" && k["tagesbericht:vertretung"] === "an";
const LESEN_GESTERN = [null, "2026-10-25", "2026-12-06"];
const FUER_MICH = [{ id: "n-1", funktion_id: "verw", funktion: "Verwaltung", text: "Post liegt im Fach.\nBitte Montag verteilen.", tage: ["2026-11-23", "2026-11-24"] }];

// ① ------------------------------------------------------------------------------------------------
describe("① clé AUS = l'écran d'hier au bit près", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const mein = (p = {}) => renderToStaticMarkup(<MeinTagesbericht heute={MO} {...p} />);
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); D.bericht = bericht(); D.lesen = []; D.bandAn = false; D.uebAn = []; D.ueb = { fuer_mich: FUER_MICH, eigene: [] }; });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });
  const FAELLE = () => ({
    "mein": mein(),
    "mein lesen": mein({ profil: "p-x", nurLesen: true, bandMelden: false }),
    "mein band": (() => { D.bandAn = true; const h = mein(); D.bandAn = false; return h; })(),
  });

  it.each([
    ["sans carte", undefined],
    ["module seul", MODUL],
    ["module + vertretung", { ...MODUL, "tagesbericht:vertretung": "an" }],
    ["trois clés, uebergabe « aus »", { ...AN, "tagesbericht:uebergabe": "aus" }],
    ["uebergabe « an » sans vertretung", { ...MODUL, "tagesbericht:uebergabe": "an" }],
    ["vertretung et uebergabe sans module", { "tagesbericht:vertretung": "an", "tagesbericht:uebergabe": "an" }],
    ["uebergabe « AN » (autre valeur)", { ...AN, "tagesbericht:uebergabe": "AN" }],
  ])("AUS (%s) : Mein Tagesbericht = les octets d'hier ; même lecture ; aucune requête d'Übergabe", (_n, k) => {
    karte(k);
    const hier = vertretungWirksam(k) ? EMPREINTE_V : EMPREINTE;
    for (const [name, h] of Object.entries(FAELLE())) {
      expect(sha(h), name).toBe(hier[name]);
      expect(h, name).not.toMatch(/tb-uebergabe/);
    }
    expect(D.lesen).toEqual([LESEN_GESTERN, ["p-x", "2026-10-25", "2026-12-06"], LESEN_GESTERN]);
    expect(D.uebAn).toEqual([]);
  });
  it("TÉMOIN · trois clés « an » : le bloc Übergabe paraît sous le panneau (soi) ; en lecture d'un autre : les octets d'hier", () => {
    karte(AN);
    const h = mein();
    expect(h).toMatch(/<section class="tb-uebergabe"/);
    expect(sha(h)).not.toBe(EMPREINTE_V.mein);
    expect(h.indexOf("tb-uebergabe")).toBeGreaterThan(h.indexOf('role="tabpanel"'));
    expect(sha(mein({ profil: "p-x", nurLesen: true, bandMelden: false }))).toBe(EMPREINTE["mein lesen"]);
  });
  it("trois clés « an » sans rien à montrer (aucune fenêtre, aucune note) : rien n'est ajouté, les octets d'hier", () => {
    karte(AN);
    D.ueb = { eigene: [], fuer_mich: [] };
    expect(sha(mein())).toBe(EMPREINTE_V.mein);
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② UebergabeNotiz, rendu réel", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: UebergabeNotiz } = await import("../components/UebergabeNotiz.jsx");
  const html = (daten, p = {}) => { D.ueb = daten; return renderToStaticMarkup(<UebergabeNotiz {...p} />); };
  beforeEach(() => { D.uebFehler = null; });
  const EIGENE = (notiz = null, mehr = []) => [{ fenster_id: "f-1", von: "2026-11-25", bis: "2026-11-27",
    funktionen: [{ funktion_id: "tank", name: "Tank", notiz }, ...mehr] }];

  it("remplaçant : « Für dich — Funktion zu vertreten », la fonction, les jours portés, la note en texte ; jamais un nom ni une fenêtre", () => {
    const h = html({ eigene: [], fuer_mich: [{ ...FUER_MICH[0], text: "<b>fett</b> & Co" }] });
    expect(h).toContain("Für dich — Funktion zu vertreten");
    expect(h).toContain("<h5 class=\"tb-uebergabe-titel\">Verwaltung</h5>");
    expect(h).toContain("Zu vertreten am 23.11., 24.11.");
    expect(h).toContain("&lt;b&gt;fett&lt;/b&gt; &amp; Co");   // du texte, jamais du HTML
    expect(h).not.toMatch(/textarea|Speichern|Abwesenheit|krank|Urlaub/);
  });
  it("titulaire sans note : le rappel fixe, le champ (500), le compteur, « Speichern » refusé qui dit pourquoi ; aucune liste native", () => {
    const h = html({ eigene: EIGENE(), fuer_mich: [] });
    expect(h).toContain("Meine Übergaben");
    expect(h).toContain("Abwesenheit 25.11.2026 – 27.11.2026");
    expect(h).toContain("<p class=\"tb-uebergabe-hinweis\">Bitte keinen Grund der Abwesenheit angeben.</p>");
    expect(h).toMatch(/<textarea[^>]*class="tb-feld-text"[^>]*maxLength="500"/);
    expect(h).toMatch(/class="tb-uebergabe-zaehler"[^>]*>0(<!-- -->)? \/ (<!-- -->)?500</);
    expect(h).toMatch(/<button type="button" class="tb-knopf tb-knopf-prim"[^>]*disabled=""[^>]*title="Schreib zuerst die Notiz, dann kannst du speichern\."/);
    expect(h).not.toContain("<select");
  });
  it("banc 390 · « Speichern » refusé : le motif est aussi une ligne VISIBLE (tb-hinweis), liée par aria-describedby", () => {
    const h = html({ eigene: EIGENE(), fuer_mich: [] });
    const knopf = h.match(/<button type="button" class="tb-knopf tb-knopf-prim"[^>]*data-anker="tagesbericht.uebergabe.speichern"[^>]*>/)[0];
    expect(knopf).toContain('disabled=""');
    const id = (knopf.match(/aria-describedby="([^"]+)"/) || [])[1];
    expect(id, "aria-describedby sur le bouton refusé").toBeTruthy();
    expect(h).toContain(`<p id="${id}" class="tb-hinweis" data-anker="tagesbericht.uebergabe.grund">Schreib zuerst die Notiz, dann kannst du speichern.</p>`);
    // le title garde le même texte (la règle de la maison)
    expect(knopf).toContain('title="Schreib zuerst die Notiz, dann kannst du speichern."');
  });
  it("titulaire avec note : le texte, « Ändern » et « Archivieren » ; la fenêtre ouverte dit « bis auf Weiteres »", () => {
    const e = EIGENE({ id: "n-9", text: "Belege im Fach.", version: 2 });
    e[0].bis = null;
    const h = html({ eigene: e, fuer_mich: [] });
    expect(h).toContain("<p class=\"tb-uebergabe-text\">Belege im Fach.</p>");
    expect(h).toContain(">Ändern</button>");
    expect(h).toContain(">Archivieren</button>");
    expect(h).toContain("Abwesenheit ab 25.11.2026 (bis auf Weiteres)");
    expect(h).not.toContain("<textarea");
  });
  it("plusieurs fenêtres : le choix par JosanWahl (jamais une liste native), la première par défaut", () => {
    const h = html({ eigene: [...EIGENE(), { fenster_id: "f-2", von: "2026-12-14", bis: "2026-12-18", funktionen: [] }], fuer_mich: [] });
    expect(h).toContain("Abwesenheit wählen");
    expect(h).toMatch(/class="jw-/);
    expect(h).not.toContain("<select");
  });
  it("leitung : « Übergaben (Leitung) », lecture seule ; rien à montrer → rien du tout ; an=false → rien", () => {
    const h = html({ eigene: [], fuer_mich: [], leitung: [{ id: "n-3", funktion_id: "tank", funktion: "Tank", text: "Alles da.", von: "2026-11-25", bis: "2026-11-27", profil_id: "p" }] });
    expect(h).toContain("Übergaben (Leitung)");
    expect(h).toContain("25.11.2026 – 27.11.2026");
    expect(h).not.toMatch(/<button/);
    expect(html({ eigene: [], fuer_mich: [], leitung: [] })).toBe("");
    expect(html(null)).toBe("");
    expect(html({ fuer_mich: FUER_MICH }, { an: false })).toBe("");
  });
  it("un refus de lecture : le message du serveur, tel quel", () => {
    D.uebFehler = { fehler: "Übergabe-Funktionen sind ausgeschaltet", code: "42501" };
    expect(html(null)).toContain("<p class=\"tb-fehler\" role=\"alert\">Übergabe-Funktionen sind ausgeschaltet</p>");
  });
  it("données de travers (props absentes, champs nuls) : ni undefined, ni NaN, ni [object Object]", () => {
    const h = html({ eigene: [{ fenster_id: "f", funktionen: [{ funktion_id: "x" }, null] }, null], fuer_mich: [{ id: "a" }, 3], leitung: [{ id: "b" }] });
    expect(h).not.toMatch(/undefined|NaN|\[object Object\]|Invalid Date/);
  });
});

// ③ ------------------------------------------------------------------------------------------------
describe("③ comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: UebergabeNotiz } = await import("../components/UebergabeNotiz.jsx");
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const knopf = (b, wort) => alle(b, (n) => n.type === "button" && text(n) === wort)[0];
  const feld = (b) => alle(b, (n) => n.type === "textarea")[0];
  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  beforeEach(() => { zuruecksetzen(); D.schreib = []; D.antwort = null; D.uebFehler = null;
    D.ueb = { eigene: [{ fenster_id: "f-1", von: "2026-11-25", bis: "2026-11-27", funktionen: [{ funktion_id: "tank", name: "Tank", notiz: null }] }], fuer_mich: [] }; });

  it("écrire : le texte tapé part par la porte (fenster_id, funktion_id, texte coupé aux bords, version null) ; jamais de motif", async () => {
    let b = await rendern(<UebergabeNotiz />, R);
    feld(b).props.onChange({ target: { value: "  Belege im Fach.\r\n " } });
    b = await rendern(<UebergabeNotiz />, R);
    expect(knopf(b, "Speichern").props.disabled).toBe(false);
    expect(knopf(b, "Speichern").props.title).toBeUndefined();   // title seulement quand il refuse
    knopf(b, "Speichern").props.onClick(); await ruhe();
    expect(D.schreib).toEqual([[{ fenster_id: "f-1", funktion_id: "tank", text: "Belege im Fach." }, null]]);
  });
  it("refus · plus de 500 caractères : « Speichern » refusé avec la raison du serveur, rien ne part", async () => {
    let b = await rendern(<UebergabeNotiz />, R);
    feld(b).props.onChange({ target: { value: "x".repeat(501) } });
    b = await rendern(<UebergabeNotiz />, R);
    expect(knopf(b, "Speichern").props.disabled).toBe(true);
    expect(knopf(b, "Speichern").props.title).toBe("Übergabe: höchstens 500 Zeichen");
    expect(D.schreib).toEqual([]);
  });
  it("changer une note : « Ändern » → le champ prérempli ; inchangé : refusé (« Nichts geändert ») ; changé : id + version lue", async () => {
    D.ueb.eigene[0].funktionen[0].notiz = { id: "n-1", text: "Alt.", version: 3 };
    let b = await rendern(<UebergabeNotiz />, R);
    knopf(b, "Ändern").props.onClick();
    b = await rendern(<UebergabeNotiz />, R);
    expect(feld(b).props.value).toBe("Alt.");
    expect(knopf(b, "Speichern").props.title).toBe("Nichts geändert");
    feld(b).props.onChange({ target: { value: "Neu." } });
    b = await rendern(<UebergabeNotiz />, R);
    knopf(b, "Speichern").props.onClick(); await ruhe();
    expect(D.schreib).toEqual([[{ id: "n-1", text: "Neu." }, 3]]);
  });
  it("banc 390 · le motif visible suit le refus : « Nichts geändert » se lit sous le bouton ; un texte changé l'efface (ni ligne ni aria-describedby)", async () => {
    D.ueb.eigene[0].funktionen[0].notiz = { id: "n-1", text: "Alt.", version: 3 };
    let b = await rendern(<UebergabeNotiz />, R);
    knopf(b, "Ändern").props.onClick();
    b = await rendern(<UebergabeNotiz />, R);
    const k = knopf(b, "Speichern");
    expect(k.props["aria-describedby"]).toBeTruthy();
    const grund = (x) => alle(x, (n) => n.type === "p" && n.props["data-anker"] === "tagesbericht.uebergabe.grund");
    expect(grund(b)).toHaveLength(1);
    expect(grund(b)[0].props.id).toBe(k.props["aria-describedby"]);
    expect(grund(b)[0].props.className).toBe("tb-hinweis");
    expect(text(grund(b)[0])).toBe("Nichts geändert");
    feld(b).props.onChange({ target: { value: "Neu." } });
    b = await rendern(<UebergabeNotiz />, R);
    expect(knopf(b, "Speichern").props.disabled).toBe(false);
    expect(knopf(b, "Speichern").props["aria-describedby"]).toBeUndefined();
    expect(grund(b)).toEqual([]);
  });
  it("archiver : { id, archiviert:true } avec la version lue", async () => {
    D.ueb.eigene[0].funktionen[0].notiz = { id: "n-1", text: "Alt.", version: 3 };
    const b = await rendern(<UebergabeNotiz />, R);
    knopf(b, "Archivieren").props.onClick(); await ruhe();
    expect(D.schreib).toEqual([[{ id: "n-1", archiviert: true }, 3]]);
  });
  it("PT409 (version dépassée) → « Ein anderes Gerät war schneller — bitte neu laden » ; 22023 → le message du serveur, tel quel", async () => {
    D.antwort = () => ({ fehler: "x", code: "PT409" });
    let b = await rendern(<UebergabeNotiz />, R);
    feld(b).props.onChange({ target: { value: "Text" } });
    b = await rendern(<UebergabeNotiz />, R);
    knopf(b, "Speichern").props.onClick(); await ruhe();
    b = await rendern(<UebergabeNotiz />, R);
    expect(text(alle(b, (n) => n.props && n.props.role === "alert")[0])).toBe("Ein anderes Gerät war schneller — bitte neu laden");
    D.antwort = () => ({ fehler: "Abwesenheit ist archiviert", code: "22023" });
    knopf(b, "Speichern").props.onClick(); await ruhe();
    b = await rendern(<UebergabeNotiz />, R);
    expect(text(alle(b, (n) => n.props && n.props.role === "alert")[0])).toBe("Abwesenheit ist archiviert");
  });
});

// ④ ------------------------------------------------------------------------------------------------
describe("④ la porte, la démo, les règles pures", async () => {
  const U = await vi.importActual("../uebergabe.js");
  it("les noms de RPC sont écrits EN LITTÉRAL, et chacun existe dans la migration 20261125320000 ; jamais le job des cloches ni la purge", () => {
    const quelle = fs.readFileSync(path.resolve(process.cwd(), "src/modules/tagesbericht/uebergabe.js"), "utf8");
    const genannt = [...quelle.matchAll(/supabase\.rpc\("([a-z_]+)"/g)].map((m) => m[1]).sort();
    expect(genannt).toEqual(["tagesbericht_uebergabe_lesen", "tagesbericht_uebergabe_schreiben"]);
    const mig = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125320000_tagesbericht_uebergabe.sql"), "utf8");
    for (const n of genannt) expect(mig).toContain(`create or replace function public.${n}(`);
    expect(quelle).not.toMatch(/uebergabe_glocken|aufbewahrung_purgen|traeger_am/);
  });
  it("lesen() → tagesbericht_uebergabe_lesen({}) ; schreiben → p_notiz (champs du contrat seuls) et p_version ; refus { fehler, code }", async () => {
    const aufrufe = [];
    U._bancClientSetzen({ rpc: async (n, a) => { aufrufe.push([n, a]); return n.endsWith("lesen") ? { data: { eigene: [] }, error: null }
      : { data: null, error: { code: "PT409", message: "Ein anderes Gerät war schneller — bitte neu laden" } }; } });
    try {
      expect(await U.uebergabeRepository.lesen()).toEqual({ eigene: [] });
      const r = await U.uebergabeRepository.schreiben({ notiz: { fenster_id: "f", funktion_id: "tank", text: "T", grund: "krank", profil_id: "p" }, version: 2 });
      expect(U.KONFLIKT_CODES).toContain(r.code);   // fehlerAus de la maison lit PT409 comme le conflit (40001) des écrans
      expect(r.fehler).toBe("Ein anderes Gerät war schneller — bitte neu laden");
      expect(aufrufe).toEqual([["tagesbericht_uebergabe_lesen", {}],
        ["tagesbericht_uebergabe_schreiben", { p_notiz: { fenster_id: "f", funktion_id: "tank", text: "T" }, p_version: 2 }]]);
      expect(await U.uebergabeRepository.schreiben({})).toMatchObject({ code: "22023" });
    } finally { U._bancClientSetzen(null); }
  });
  it("règles pures : même texte et mêmes refus que le serveur (500 caractères, vide, contrôle) ; jours et fenêtre en clair", () => {
    expect(U.uebergabeText("  a\r\nb \n")).toBe("a\nb");
    expect(U.uebergabePruefen(" \n ")).toBe("Übergabe: Text fehlt (zum Entfernen archivieren)");
    expect(U.uebergabePruefen("ä".repeat(500))).toBeNull();
    expect(U.uebergabePruefen("ä".repeat(501))).toBe("Übergabe: höchstens 500 Zeichen");
    expect(U.uebergabePruefen("a\u0007b")).toBe("Übergabe: nur einfacher Text");
    expect(U.uebergabePruefen("a\n\tb")).toBeNull();
    expect(U.tageText(["2026-11-25", "x", "2026-12-01"])).toBe("25.11., 01.12.");
    expect(U.fensterText({ von: "2026-11-25", bis: null })).toBe("ab 25.11.2026 (bis auf Weiteres)");
    expect(U.fensterText({})).toBe("");
    const mig = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125320000_tagesbericht_uebergabe.sql"), "utf8");
    for (const m of ["Übergabe: Text fehlt (zum Entfernen archivieren)", "Übergabe: höchstens 500 Zeichen", "Übergabe: nur einfacher Text"]) expect(mig).toContain(m);
  });
});
