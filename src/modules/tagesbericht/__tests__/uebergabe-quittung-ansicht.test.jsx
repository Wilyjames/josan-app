// ============================================================
//  TAGESBERICHT · KONZEPT-REST B — D4 « Gelesen und übernommen » (clé tagesbericht:uebergabe_quittung) et la
//  Rückgabe-Notiz (clé tagesbericht:rueckgabe), migration 20261126230000 : l'écran et la porte.
//  MONDE INVENTÉ : les doubles et les données du banc D4 (uebergabe-notiz.test.jsx), aucune personne réelle.
//  ① clés AUS = l'écran d'hier : sans D4, « Mein Tagesbericht » = les empreintes d'hier (D4) ; avec D4, le rendu d'une
//     carte où les deux clés sont absentes, au même octet ; aucune requête neuve (les hooks reçoivent an = false).
//  ② « Gelesen » AN : le remplaçant a le bouton, puis l'accusé daté ; l'auteure lit « Gelesen am … » ; la leitung par
//     fonction (Team › Vertretung et l'écran d'hier) — jamais un nom.
//  ③ Rückgabe AN (même sans la clé uebergabe) : écrire (jours portés, rappel, 500 caractères), lire (titulaire) ;
//     la note de D4 n'est pas demandée quand sa clé est AUS.
//  ④ la porte : noms de RPC EN LITTÉRAL (et posés par la migration), paramètres p_* seulement ; règles pures.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const D = vi.hoisted(() => ({ bericht: null, lesen: [], bandAn: false, ueb: null, uebAn: [], schreib: [], antwort: null,
  q: null, qAn: [], quitt: [], rg: null, rgAn: [], rgSchreib: [] }));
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
vi.mock("../uebergabeQuittung.js", async (orig) => ({
  ...(await orig()),
  useQuittungen: ({ an } = {}) => {
    D.qAn.push(!!an);
    return { daten: an ? D.q : null, laedt: false, fehler: null, laeuft: false,
      quittieren: (id) => { D.quitt.push(id); return Promise.resolve({ uebergabe_id: id, version: 1, quittiert_am: "2026-11-23T10:05:00Z" }); } };
  },
  useRueckgabe: ({ an } = {}) => {
    D.rgAn.push(!!an);
    return { daten: an ? D.rg : null, laedt: false, fehler: null, laeuft: false,
      schreiben: (r, v) => { D.rgSchreib.push([r, v]); return Promise.resolve({ ...r, version: (v || 0) + 1 }); } };
  },
}));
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
const FUER_MICH = [{ id: "n-1", funktion_id: "verw", funktion: "Verwaltung", text: "Post liegt im Fach.\nBitte Montag verteilen.", tage: ["2026-11-23", "2026-11-24"] }];
const Q_AN = { ...AN, "tagesbericht:uebergabe_quittung": "an" };
const RG_AN = { ...MODUL, "tagesbericht:vertretung": "an", "tagesbericht:rueckgabe": "an" };
const EIGENE = [{ fenster_id: "f-1", von: "2026-12-14", bis: "2026-12-18",
  funktionen: [{ funktion_id: "tank", name: "Tank", notiz: { id: "n-2", fenster_id: "f-1", funktion_id: "tank", text: "Karten im Fach.", version: 1, archiviert: false } }] }];
const LEITUNG = [{ id: "n-3", funktion_id: "ln", funktion: "LN", text: "Postfach leeren.", von: "2026-11-23", bis: "2026-11-27", profil_id: "00000000-0000-4000-8000-0000000000bb" }];

const zuruecksetzen = () => {
  D.bericht = bericht(); D.lesen = []; D.bandAn = false; D.uebAn = []; D.qAn = []; D.rgAn = []; D.quitt = []; D.rgSchreib = [];
  D.ueb = { fuer_mich: FUER_MICH, eigene: [] }; D.q = null; D.rg = null;
};

describe("① clés AUS = l'écran d'hier", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const mein = (p = {}) => renderToStaticMarkup(<MeinTagesbericht heute={MO} {...p} />);
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); zuruecksetzen();
    D.q = { fuer_mich: [{ uebergabe_id: "n-1", quittiert_am: null }], eigene: [] };
    D.rg = { zu_schreiben: [{ funktion_id: "verw", funktion: "Verwaltung", tage: ["2026-11-23"], rueckgabe: null }], an_mich: [] }; });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });

  it.each([
    ["sans carte", undefined],
    ["module seul", MODUL],
    ["rueckgabe sans vertretung", { ...MODUL, "tagesbericht:rueckgabe": "an" }],
    ["rueckgabe sans module", { "tagesbericht:vertretung": "an", "tagesbericht:rueckgabe": "an" }],
    ["vertretung + rueckgabe « aus »", { ...MODUL, "tagesbericht:vertretung": "an", "tagesbericht:rueckgabe": "aus" }],
    ["vertretung + rueckgabe « AN »", { ...MODUL, "tagesbericht:vertretung": "an", "tagesbericht:rueckgabe": "AN" }],
    ["quittung sans uebergabe", { ...MODUL, "tagesbericht:vertretung": "an", "tagesbericht:uebergabe_quittung": "an" }],
  ])("D4 AUS (%s) : Mein Tagesbericht = les empreintes d'hier ; aucune requête neuve", (_n, k) => {
    karte(k);
    const hier = vertretungWirksam(k) ? EMPREINTE_V : EMPREINTE;
    expect(sha(mein()), "mein").toBe(hier["mein"]);
    expect(sha(mein({ profil: "p-x", nurLesen: true, bandMelden: false })), "mein lesen").toBe(hier["mein lesen"]);
    expect(D.qAn.every((x) => x === false)).toBe(true);
    expect(D.rgAn.every((x) => x === false)).toBe(true);
    expect(D.uebAn).toEqual([]);
  });
  it.each([
    ["quittung « aus »", { ...AN, "tagesbericht:uebergabe_quittung": "aus" }],
    ["quittung « AN »", { ...AN, "tagesbericht:uebergabe_quittung": "AN" }],
    ["rueckgabe « aus »", { ...AN, "tagesbericht:rueckgabe": "aus" }],
  ])("D4 AN, %s : le rendu de D4 seul, au même octet ; aucune requête neuve", (_n, k) => {
    karte(AN);
    const hier = mein();
    D.qAn = []; D.rgAn = [];
    karte(k);
    expect(mein()).toBe(hier);
    expect(D.qAn.every((x) => x === false)).toBe(true);
    expect(D.rgAn.every((x) => x === false)).toBe(true);
    expect(hier).not.toMatch(/Gelesen|Rückgabe/);
  });
});

describe("② « Gelesen und übernommen » (clé AN)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: UebergabeNotiz, UebergabeLeitungAnsicht } = await import("../components/UebergabeNotiz.jsx");
  beforeEach(() => { zuruecksetzen(); });
  afterEach(() => { karte(undefined); });

  it("le remplaçant : le bouton tant qu'il n'a pas lu, puis « Gelesen und übernommen am … » (heure de Berlin)", () => {
    karte(Q_AN);
    D.q = { fuer_mich: [{ uebergabe_id: "n-1", quittiert_am: null }], eigene: [] };
    const h = renderToStaticMarkup(<UebergabeNotiz />);
    expect(h).toMatch(/data-anker="tagesbericht\.uebergabe\.quittieren"[^>]*>Gelesen und übernommen<\/button>/);
    D.q = { fuer_mich: [{ uebergabe_id: "n-1", quittiert_am: "2026-11-23T10:05:00Z" }], eigene: [] };
    const g = renderToStaticMarkup(<UebergabeNotiz />);
    expect(g).toContain("Gelesen und übernommen am 23.11.2026, 11:05");
    expect(g).not.toMatch(/tagesbericht\.uebergabe\.quittieren/);
    expect(D.qAn.every((x) => x === true)).toBe(true);
  });
  it("l'auteure : « Gelesen am … » ou « Noch nicht gelesen » sous SA note — jamais qui", () => {
    karte(Q_AN);
    D.ueb = { fuer_mich: [], eigene: EIGENE };
    D.q = { fuer_mich: [], eigene: [{ uebergabe_id: "n-2", gelesen_am: null }] };
    expect(renderToStaticMarkup(<UebergabeNotiz />)).toContain(">Noch nicht gelesen<");
    D.q = { fuer_mich: [], eigene: [{ uebergabe_id: "n-2", gelesen_am: "2026-11-23T08:00:00Z" }] };
    expect(renderToStaticMarkup(<UebergabeNotiz />)).toContain(">Gelesen am 23.11.2026, 09:00<");
  });
  it("la leitung, PAR FONCTION : l'écran d'hier (design AUS) et Team › Vertretung ; sans la clé : rien", () => {
    karte(Q_AN);
    D.ueb = { fuer_mich: [], eigene: [], leitung: LEITUNG };
    D.q = { fuer_mich: [], eigene: [], leitung: [{ funktion_id: "ln", funktion: "LN", uebergabe_id: "n-3", gelesen_am: null }] };
    const h = renderToStaticMarkup(<UebergabeNotiz />);
    expect(h).toMatch(/data-funktion="ln"[\s\S]*Noch nicht gelesen/);
    const t = renderToStaticMarkup(<UebergabeLeitungAnsicht leitung={LEITUNG} gelesen={{ "n-3": "2026-11-24T07:30:00Z" }} />);
    expect(t).toContain(">Gelesen am 24.11.2026, 08:30<");
    expect(renderToStaticMarkup(<UebergabeLeitungAnsicht leitung={LEITUNG} />)).not.toMatch(/Gelesen|gelesen/);
  });
});

describe("③ Rückgabe-Notiz (clé AN)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const { default: UebergabeNotiz } = await import("../components/UebergabeNotiz.jsx");
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); zuruecksetzen(); });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });

  it("sans la clé uebergabe : la case paraît pour la Rückgabe seule ; la note de D4 n'est PAS demandée", () => {
    karte(RG_AN);
    D.rg = { zu_schreiben: [{ funktion_id: "verw", funktion: "Verwaltung", tage: ["2026-11-23", "2026-11-24"], rueckgabe: null }],
      an_mich: [{ id: "r-1", funktion_id: "tank", funktion: "Tank", text: "Alles erledigt.", geaendert_am: "2026-11-23T09:00:00Z" }] };
    const h = renderToStaticMarkup(<MeinTagesbericht heute={MO} />);
    expect(h).toMatch(/<section class="tb-uebergabe"/);
    expect(h).toContain("Rückgabe schreiben");
    expect(h).toContain("Vertreten am 23.11., 24.11.");
    expect(h).toContain("Bitte keinen Grund der Abwesenheit angeben.");
    expect(h).toMatch(/data-anker="tagesbericht\.rueckgabe\.text"[^>]*maxLength="500"|maxLength="500"[^>]*data-anker="tagesbericht\.rueckgabe\.text"/);
    expect(h).toContain("Rückgabe — zurück in deiner Funktion");
    expect(h).toContain("Alles erledigt.");
    expect(h).not.toContain("Post liegt im Fach");   // la note de D4 : sa clé est AUS
    expect(D.uebAn.every((x) => x === false)).toBe(true);
    expect(D.rgAn.some((x) => x === true)).toBe(true);
    // en lecture d'un autre : rien
    expect(renderToStaticMarkup(<MeinTagesbericht heute={MO} profil="p-x" nurLesen bandMelden={false} />)).not.toContain("Rückgabe");
  });
  it("une Rückgabe déjà écrite : le texte, « Ändern », « Archivieren » ; refus qui dit pourquoi (vide)", () => {
    karte({ ...AN, "tagesbericht:rueckgabe": "an" });
    D.rg = { zu_schreiben: [{ funktion_id: "verw", funktion: "Verwaltung", tage: ["2026-11-23"],
      rueckgabe: { id: "r-2", funktion_id: "verw", text: "Post verteilt.", version: 2, archiviert: false } }], an_mich: [] };
    const h = renderToStaticMarkup(<UebergabeNotiz />);
    expect(h).toContain("Post verteilt.");
    expect(h).toMatch(/tagesbericht\.rueckgabe\.aendern/);
    expect(h).toMatch(/tagesbericht\.rueckgabe\.archivieren/);
    D.rg = { zu_schreiben: [{ funktion_id: "verw", funktion: "Verwaltung", tage: ["2026-11-23"], rueckgabe: null }], an_mich: [] };
    const leer = renderToStaticMarkup(<UebergabeNotiz />);
    expect(leer).toMatch(/data-anker="tagesbericht\.rueckgabe\.speichern"[^>]*disabled=""/);
    expect(leer).toContain("Schreib zuerst die Notiz, dann kannst du speichern.");
  });
  it("NON-FUITE : aucun nom, aucune fenêtre, aucun statut dans la partie Rückgabe", () => {
    karte(RG_AN);
    D.rg = { zu_schreiben: [{ funktion_id: "verw", funktion: "Verwaltung", tage: ["2026-11-23"], rueckgabe: null }],
      an_mich: [{ id: "r-1", funktion_id: "tank", funktion: "Tank", text: "Alles erledigt.", geaendert_am: "2026-11-23T09:00:00Z" }] };
    const h = renderToStaticMarkup(<UebergabeNotiz notizAn={false} />);
    expect(h).not.toMatch(/krank|urlaub|frei|Abwesenheit \d|bis auf Weiteres|00000000-0000/);
  });
});

describe("④ la porte et les règles pures", async () => {
  const Q = await vi.importActual("../uebergabeQuittung.js");
  it("RPC EN LITTÉRAL, p_* seulement ; un champ glissé (motif) n'est jamais transmis ; PT409 lu comme conflit", async () => {
    const aufrufe = [];
    Q._bancQuittungClientSetzen({ rpc: async (n, a) => { aufrufe.push([n, a]); return n.endsWith("lesen") ? { data: { heute: "x" }, error: null }
      : n === "tagesbericht_uebergabe_quittieren" ? { data: { uebergabe_id: a.p_uebergabe_id }, error: null }
        : { data: null, error: { code: "PT409", message: "Ein anderes Gerät war schneller — bitte neu laden" } }; } });
    try {
      expect(await Q.quittungRepository.lesen()).toEqual({ heute: "x" });
      expect(await Q.quittungRepository.quittieren("n-1")).toEqual({ uebergabe_id: "n-1" });
      expect(await Q.rueckgabeRepository.lesen()).toEqual({ heute: "x" });
      const r = await Q.rueckgabeRepository.schreiben({ rueckgabe: { funktion_id: "verw", tag: "2026-11-23", text: "T", grund: "krank", fenster_id: "f" }, version: 2 });
      expect(r.fehler).toBe("Ein anderes Gerät war schneller — bitte neu laden");
      expect(aufrufe).toEqual([["tagesbericht_uebergabe_quittungen_lesen", {}], ["tagesbericht_uebergabe_quittieren", { p_uebergabe_id: "n-1" }],
        ["tagesbericht_rueckgabe_lesen", {}],
        ["tagesbericht_rueckgabe_schreiben", { p_rueckgabe: { funktion_id: "verw", tag: "2026-11-23", text: "T" }, p_version: 2 }]]);
      expect(await Q.quittungRepository.quittieren("")).toMatchObject({ code: "22023" });
      expect(await Q.rueckgabeRepository.schreiben({})).toMatchObject({ code: "22023" });
    } finally { Q._bancQuittungClientSetzen(null); }
  });
  it("les RPC du client sont posées par la migration, pour authenticated", () => {
    const mig = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261126230000_tagesbericht_uebergabe_quittung.sql"), "utf8");
    for (const n of Q.QUITTUNG_RPC) {
      expect(mig, n).toContain(`create or replace function public.${n}(`);
      expect(mig, n).toMatch(new RegExp(`grant execute on function public\\.${n}\\([^)]*\\) to authenticated, service_role;`));
    }
  });
  it("règles pures : mêmes refus que le serveur ; « Gelesen am » à l'heure de Berlin", () => {
    expect(Q.rueckgabePruefen(" \n ")).toBe("Rückgabe: Text fehlt (zum Entfernen archivieren)");
    expect(Q.rueckgabePruefen("ä".repeat(500))).toBeNull();
    expect(Q.rueckgabePruefen("ä".repeat(501))).toBe("Rückgabe: höchstens 500 Zeichen");
    expect(Q.rueckgabePruefen("a\u0007b")).toBe("Rückgabe: nur einfacher Text");
    expect(Q.gelesenText("2026-07-01T10:00:00Z")).toBe("Gelesen am 01.07.2026, 12:00");
    expect(Q.gelesenText(null)).toBe("Noch nicht gelesen");
    expect(Q.nachNotiz([{ uebergabe_id: "a", gelesen_am: null }, null, { uebergabe_id: "b", gelesen_am: "x" }], "gelesen_am")).toEqual({ a: null, b: "x" });
  });
});
