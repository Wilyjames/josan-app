// ============================================================
//  TAGESBERICHT · F1 « Saisie éclair » — clé `tagesbericht:schnell` (fiche TB.2 FICHE 3), rendu et gestes.
//  MONDE INVENTÉ : fonctions et tâches de démo, aucune personne, aucune donnée du classeur.
//  ① rendu RÉEL (react-dom/server), la vraie logique (logic.js, A2) :
//     · cas 1 · clé AUS identique : sans carte, module seul, clé « aus », clé sans module → TagEditor, ThemaKarte et
//       MeinTagesbericht = le rendu de d44266ad49, MÊMES OCTETS (empreintes sha256 prises avant F1) ; la lecture
//       reste « von − 1 » ;
//     · AN : puces, « Wie immer », bloc Geplant, barre ; refus nurLesen / au-delà de J+90 ; jour futur ≤ J+90.
//  ② COMPORTEMENT (moteur miniHooks du dépôt, sans navigateur) : propose ≠ écrire (statut, heure, texte), le bloc
//     Geplant (Erledigt / Noch offen / Entfällt / « Alles wie geplant »), le repli au téléphone, la barre, 40001 en
//     deux colonnes, aucun envoi après le démontage, les entwürfe d'autres jours.
//  hooks.js (A3), le client Supabase, la boîte frage() et la bande du Ressort sont des doubles.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";

const D = vi.hoisted(() => ({ schreib: null, neuLaden: null, zuruecksetzen: null, frage: null, bericht: null, lesen: [], bandAn: false, imEffekt: 0 }));
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => D.frage(...a) }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../hooks.js", () => ({
  useTagSpeichern: () => ({ speichern: (...a) => D.schreib(...a), laeuft: false, fehler: null, zuruecksetzen: (...a) => D.zuruecksetzen && D.zuruecksetzen(...a) }),
  tagesberichtNeuLaden: (...a) => D.neuLaden && D.neuLaden(...a),
  useBericht: (profil, von, bis) => { D.lesen.push([profil, von, bis]); return { bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }; },
  useHinweis: () => ({ hinweis: null, laedt: false, fehler: null }),
}));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const SCHNELL = "tagesbericht:schnell";
const MODUL = { "tagesbericht:modul": "an" };
const AN = { ...MODUL, [SCHNELL]: "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const sha = (x) => createHash("sha256").update(x).digest("hex");

const PROFIL = "00000000-0000-4000-8000-0000000000aa";
const T1 = "00000000-0000-4000-8000-000000000001", T2 = "00000000-0000-4000-8000-000000000002";
const T3 = "00000000-0000-4000-8000-000000000003", T4 = "00000000-0000-4000-8000-000000000004";
const T5 = "00000000-0000-4000-8000-000000000005";
const FR = "2026-11-20", MO = "2026-11-23", MI = "2026-11-25";
const WEIT = "2027-02-22";             // J+91 depuis le lundi 23.11 : lecture seule
const HEUTE = new Date("2026-11-23T10:00:00Z");   // lundi 23.11.2026, jour de Berlin

function bericht(tage, extra = {}) {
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
    tage: tage === undefined ? [
      { datum: FR, status: "buero", von: "08:00", bis: "16:30", version: 4, nachgetragen: false, geaendert_am: "2026-11-20T16:00:00Z",
        eintraege: [
          { thema_id: T1, erledigt: "Karten vom Donnerstag geprüft", geplant: "- Touren KW 48 prüfen\n- [x] Schon erledigt\n- Belege sortieren", zielbezug: "Ziel: weniger Fehlbuchungen" },
          { thema_id: T3, erledigt: null, geplant: "Postfach leeren", zielbezug: null },
          { thema_id: T4, erledigt: null, geplant: "Post am Montag verteilen", zielbezug: null },
          { thema_id: T5, erledigt: null, geplant: "Altes Thema abschließen", zielbezug: null },
        ] },
    ] : tage,
    vertretung_aktiv: [{ funktion_id: "verw", datum: MO }],
    ...extra,
  };
}

// Les empreintes du rendu de d44266ad49 (avant F1), prises sur ces mêmes doubles et ces mêmes données.
// FIX8 : les trois empreintes « mein* » reprises — elles portaient les useId décalés par la case en trop d'A+2
//  (TagEditor en _R_f_) ; la case unique du Hinweis rend les useId d'avant A+2 (_R_d_), seul octet qui change.
const EMPREINTE = {
  "editor MO": "58efcca7052f611d97f4d30c1031f5c405160ff9fa7d0555ac778b121cec8cf1",
  "editor FR": "b64ed46d277a6b3139c0a81e3a5b2cd0a5009695ee43cd9261ce4e69c5557f7a",
  "editor MI": "77da725b57994e9dac513d218ec39a08de947a703a92154813ab2085d736af75",
  "editor WEIT": "8ccba9772b3dc421a8058cc1b0b67d7797f29df98248c9ae2e8ac48d779ad300",
  "editor lesen FR": "7c281617b85ac095ce541a98a19a8e9f2edaa8f2bfb85510b538b5ff628f8eae",
  "karte": "c7bd22773de3729ef7492ea69fc51df10c7bbfdc1dc9c0888501b3675eed9fea",
  "karte rest": "4776ea5f548d841e56fd60df21186bd1a9f1200a3ebc382fa8884c51cbf62521",
  "karte lesen": "57f49a0d798c0bc8a60738efa8550b6c49e47931836fe8affcbe9f2adc9caf4b",
  "mein": "d597828eedd870c67d58a402cdbb67c2d226391af4a93e1f12791cdd63b36abd",
  "mein lesen": "d88f8d5d16d322ef2583c2108686759d0c889a7103b3f54e520417be7bcec144",
  "mein band": "e36e6edee475973038b0d871c061c0ad3d3c4cdefcf76ab991d8b5d671c4f1db",
};
/** La grille de novembre 2026 commence le lundi 26.10 : hier, la lecture partait de la veille (25.10). */
const LESEN_GESTERN = [null, "2026-10-25", "2026-12-06"];
const F1_KLASSEN = /tb-(status-puecke|status-puck|zeit-wieimmer|geplant-|thema--zu|thema-vorschau|thema-umschalter|schnell-|konflikt-zwei|konflikt-spalte|entwuerfe)/;

// ① ------------------------------------------------------------------------------------------------
describe("① rendu réel (react-dom/server)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { default: ThemaKarte } = await import("../components/ThemaKarte.jsx");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const editor = (b, datum, nurLesen = false, p = {}) => renderToStaticMarkup(<TagEditor bericht={b} datum={datum} nurLesen={nurLesen} onGespeichert={() => {}} {...p} />);
  const karteHtml = (p) => renderToStaticMarkup(<ThemaKarte thema={{ id: T1, titel: "Tankkarten prüfen" }} nr={1} idPraefix="x" onAendern={() => {}} {...p} />);
  const mein = (p = {}) => renderToStaticMarkup(<MeinTagesbericht heute={MO} {...p} />);
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); D.bericht = bericht(); D.lesen = []; D.bandAn = false; });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });

  const FAELLE = () => ({
    "editor MO": editor(bericht(), MO),
    "editor FR": editor(bericht(), FR),
    "editor MI": editor(bericht(), MI),
    "editor WEIT": editor(bericht(), WEIT),
    "editor lesen FR": editor(bericht(), FR, true),
    "karte": karteHtml({ eintrag: { erledigt: "a", geplant: "", zielbezug: "" } }),
    "karte rest": karteHtml({ eintrag: { erledigt: "a", geplant: "", zielbezug: "" }, rest: { erledigt: "b" }, onRest: () => {} }),
    "karte lesen": karteHtml({ eintrag: { erledigt: "a", geplant: "", zielbezug: "" }, nurLesen: true }),
    "mein": mein(),
    "mein lesen": mein({ profil: "p-x", nurLesen: true, bandMelden: false }),
    "mein band": (() => { D.bandAn = true; const h = mein(); D.bandAn = false; return h; })(),
  });

  it.each([
    ["sans carte", undefined],
    ["module seul", MODUL],
    ["module, clé « aus »", { ...MODUL, [SCHNELL]: "aus" }],
    ["clé « an » sans module", { [SCHNELL]: "an" }],
  ])("cas 1 · clé AUS identique (%s) : TagEditor, ThemaKarte, MeinTagesbericht = le rendu d'hier, mêmes octets ; lecture von − 1", (_n, k) => {
    karte(k);
    const f = FAELLE();
    for (const [name, h] of Object.entries(f)) {
      expect(sha(h), name).toBe(EMPREINTE[name]);
      expect(h, name).not.toMatch(F1_KLASSEN);
    }
    expect(D.lesen).toEqual([LESEN_GESTERN, ["p-x", "2026-10-25", "2026-12-06"], LESEN_GESTERN]);
  });

  it("cas 1 · ThemaKarte sans les props F1 = le rendu d'hier, même sous la clé AN (les props absentes ne changent rien)", () => {
    karte(AN);
    expect(sha(karteHtml({ eintrag: { erledigt: "a", geplant: "", zielbezug: "" } }))).toBe(EMPREINTE.karte);
    expect(sha(karteHtml({ eintrag: { erledigt: "a", geplant: "", zielbezug: "" }, rest: { erledigt: "b" }, onRest: () => {} }))).toBe(EMPREINTE["karte rest"]);
  });

  it("cas 1 · module AUS (clé schnell « an ») : la coque ne monte rien — le menu et la navigation d'hier, les mêmes objets", async () => {
    karte({ [SCHNELL]: "an" });
    const { tagesberichtMenue, tagesberichtNav, tagesberichtSchnellAn } = await import("../schalter.js");
    const menu = ["start"], nav = [["G", [["start", "Start", "i"]]]];
    expect(tagesberichtSchnellAn()).toBe(false);
    expect(tagesberichtMenue(menu, "master", { istHauptprofil: true, istLeitung: true })).toBe(menu);
    expect(tagesberichtNav(nav, ["tagesbericht"], "i")).toBe(nav);
  });

  it("AN · aujourd'hui : puces (radiogroup), « Mehr … », « Wie immer · 08:00–16:30 », le bloc du vendredi, la barre ; aucun select natif", () => {
    karte(AN);
    const h = editor(bericht(), MO);
    expect(h).toMatch(/<div class="tb-status-puecke" role="radiogroup" aria-labelledby="[^"]+-status-label">/);
    const puecke = [...h.matchAll(/<button type="button" role="radio" aria-checked="(true|false)"[^>]*class="(tb-status-puck[^"]*)"[^>]*>([^<]+)<\/button>/g)];
    expect(puecke.map((m) => m[3])).toEqual(["Büro", "Homeoffice", "Außendienst", "Urlaub"]);
    expect(puecke.every((m) => m[1] === "false")).toBe(true);                     // cas 2 : rien n'est choisi
    expect(h).toMatch(/class="jw-wert jw-leer"[^>]*>Mehr …</);
    expect(h).not.toContain("<select");
    expect(h).toMatch(/<button type="button" class="tb-knopf tb-zeit-wieimmer"[^>]*>Wie immer · 08:00–16:30<\/button>/);
    expect(h).not.toContain("Vorschlag");                                        // la proposition d'hier cède la place
    expect(h).toContain("Seit deinem letzten Bericht (Fr 20.11.)");
    expect(h).toMatch(/class="tb-schnell-leiste"/);
    // FIX9 · nit TB.2 : un jour JAMAIS enregistré ne dit pas « ✓ Gespeichert »
    expect(h).toMatch(/class="tb-schnell-stand tb-gespeichert" role="status" aria-live="polite"[^>]*>Noch nichts gespeichert · 0 von 4 Themen</);
    expect(h).not.toContain("✓");
    expect((h.match(/role="status"/g) || []).length).toBe(1);                   // le role="status" déplacé, pas doublé
    expect(h).toContain(">Tag fertig</button>");
    expect(h).not.toContain(">Speichern</button>");
    expect((h.match(/<textarea/g) || []).length).toBe(12);                      // 4 tâches × 3 champs, rien de replié au bureau
    expect(h).not.toContain("tb-thema--zu");
  });

  it("cas 2 · le statut du dernier rapport (Büro) est entouré « wie zuletzt », aria-checked=\"false\"", () => {
    karte(AN);
    const h = editor(bericht(), MO);
    const m = /<button type="button" role="radio" aria-checked="(true|false)" tabindex="0" class="tb-status-puck tb-status-puck--zuletzt" aria-label="Büro \(wie zuletzt\)" data-status="buero">Büro<\/button>/.exec(h);
    expect(m, h.slice(h.indexOf("tb-status-puecke"), h.indexOf("tb-status-puecke") + 900)).toBeTruthy();
    expect(m[1]).toBe("false");
    expect((h.match(/tb-status-puck--zuletzt/g) || []).length).toBe(1);
  });

  it("cas 15 · Krank comme dernier statut : aucune puce entourée", () => {
    karte(AN);
    const b = bericht([{ ...bericht().tage[0], status: "krank" }]);
    expect(editor(b, MO)).not.toContain("tb-status-puck--zuletzt");
    expect(editor(bericht([{ ...bericht().tage[0], status: "schulung" }]), MO)).not.toContain("tb-status-puck--zuletzt");
  });

  it("cas 4 · le bloc : seul le Geplant du dernier rapport, jamais son Erledigt ni son Zielbezug ; `[x]` ignoré ; texte nu", () => {
    karte(AN);
    const h = editor(bericht(), MO);
    const block = h.slice(h.indexOf('class="tb-geplant-block"'), h.indexOf("</section>", h.indexOf('class="tb-geplant-block"')));
    expect(block).toContain("Touren KW 48 prüfen");
    expect(block).toContain("Belege sortieren");
    expect(block).toContain("Postfach leeren");
    expect(block).not.toContain("Karten vom Donnerstag geprüft");                // l'Erledigt d'hier
    expect(block).not.toContain("weniger Fehlbuchungen");                         // le Zielbezug d'hier
    expect(block).not.toContain("Schon erledigt");                                // [x]
    expect(h).not.toContain("Karten vom Donnerstag geprüft");                     // nulle part dans le jour
    expect((block.match(/<li class="tb-geplant-punkt">/g) || []).length).toBe(4);
    for (const w of ["Erledigt", "Noch offen", "Entfällt"]) expect((block.match(new RegExp(">" + w + "</button>", "g")) || []).length).toBe(4);
    expect(block).toContain(">Alles wie geplant</button>");
    expect(block).toContain("Geplant:");
  });

  it("cas 8 · tâche du dernier rapport absente aujourd'hui → aucun Punkt ; tâche de Vertretung présente aujourd'hui → ses Punkts", () => {
    karte(AN);
    const mo = editor(bericht(), MO);
    expect(mo).not.toContain("Altes Thema abschließen");
    expect(mo).toContain("Post am Montag verteilen");                             // Verwaltung, Vertretung du lundi
    const ohne = editor(bericht(undefined, { vertretung_aktiv: [] }), MO);         // sans Vertretung ce lundi : la tâche n'est pas là, ses Punkts non plus
    expect(ohne).not.toContain("Post am Montag verteilen");
    expect(ohne).not.toContain("Post verteilen");
    expect(ohne).toContain("Seit deinem letzten Bericht (Fr 20.11.)");
  });

  it("cas 7 · aucun rapport dans les 14 jours → pas de bloc", () => {
    karte(AN);
    expect(editor(bericht([{ ...bericht().tage[0], datum: "2026-11-08" }]), MO)).not.toContain("tb-geplant-block");
    expect(editor(bericht([]), MO)).not.toContain("tb-geplant-block");
  });

  it("règle 2 · « Wie immer » : seulement Von/Bis vides, jour non futur, statut avec heure", () => {
    karte(AN);
    expect(editor(bericht([{ datum: MO, status: "buero", von: "08:00", bis: "16:30", version: 1, eintraege: [] }]), MO)).not.toContain("tb-zeit-wieimmer");
    for (const st of ["urlaub", "krank", "frei", "feiertag"]) expect(editor(bericht([{ datum: MO, status: st, von: null, bis: null, version: 1, eintraege: [] }]), MO), st).not.toContain("tb-zeit-wieimmer");
    expect(editor(bericht([{ datum: MO, status: "homeoffice", von: null, bis: null, version: 1, eintraege: [] }]), MO)).toContain("tb-zeit-wieimmer");
  });

  it("cas 10 · refus nurLesen (GF, lecteur) : ni puces, ni Wie immer, ni bloc, ni barre — le rendu d'hier", () => {
    karte(AN);
    const h = editor(bericht(), FR, true);
    expect(sha(h)).toBe(EMPREINTE["editor lesen FR"]);
    expect(h).not.toMatch(F1_KLASSEN);
    expect(sha(mein({ profil: "p-x", nurLesen: true, bandMelden: false }))).toBe(EMPREINTE["mein lesen"]);
  });

  it("cas 10 · refus au-delà de J+90 : lecture forcée, rien de F1 — le rendu d'hier", () => {
    karte(AN);
    const h = editor(bericht(), WEIT);
    expect(sha(h)).toBe(EMPREINTE["editor WEIT"]);
    expect(h).not.toMatch(F1_KLASSEN);
  });

  it("cas 10 · jour futur ≤ J+90 : puces Urlaub et Frei seulement, ni bloc ni heure", () => {
    karte(AN);
    const h = editor(bericht(), MI);
    const puecke = [...h.matchAll(/role="radio"[^>]*>([^<]+)<\/button>/g)].map((m) => m[1]);
    expect(puecke).toEqual(["Urlaub", "Frei"]);
    expect(h).not.toContain("tb-geplant-block");
    expect(h).not.toContain("tb-zeit-wieimmer");
    expect(h).not.toContain("tb-tag-stunden");
    expect(h).not.toContain("<textarea");
    expect(h).toMatch(/class="tb-schnell-stand tb-gespeichert"[^>]*>Noch nichts gespeichert</);   // pas de « x von n Themen » : aucune tâche à l'avance ; jamais enregistré : pas de ✓
    expect(h).not.toContain("Themen");
  });

  it("MeinTagesbericht AN · onglet Tag : lecture 14 jours avant la grille (même RPC) ; Jahr/Monat/KW : la veille comme hier", () => {
    karte(AN);
    mein();
    expect(D.lesen.at(-1)).toEqual([null, "2026-10-12", "2026-12-06"]);
    D.lesen = [];
    mein({ ansicht: "monat" });
    expect(D.lesen.at(-1)).toEqual(LESEN_GESTERN);
    D.lesen = [];
    mein({ profil: "p-x", nurLesen: true, bandMelden: false });
    expect(D.lesen.at(-1)).toEqual(["p-x", "2026-10-25", "2026-12-06"]);       // jamais pour un lecteur
  });

  it("source · aucune couleur en dur, aucun style en ligne, aucune liste native, classes tb-* seules, textes par tt() (cas 16)", async () => {
    const { readFileSync } = await import("node:fs");
    const { fileURLToPath } = await import("node:url");
    for (const f of ["StatusPuecke.jsx", "GeplantBlock.jsx", "SchnellLeiste.jsx", "TagEditor.jsx", "ThemaKarte.jsx"]) {
      const q = readFileSync(fileURLToPath(new URL("../components/" + f, import.meta.url)), "utf8");
      expect(q, f).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
      expect(q, f).not.toMatch(/style=\{/);
      expect(q, f).not.toMatch(/<select\b/);
      expect(q, f).not.toMatch(/dangerouslySetInnerHTML|innerHTML/);
      expect(q, f).not.toMatch(/from\s+["'][^"']*(lohn|abwesenheit|zeitbefund|stundenzettel)/i);
      for (const k of q.matchAll(/className=["{]"?([^"}]+)/g)) for (const c of k[1].split(/\s+/).filter((c) => /^[a-z]/.test(c))) expect(c, f).toMatch(/^tb-/);
      expect(q, f).toContain("tt(");
    }
  });

  it("cas 13 · pas d'envoi sans écran ouvert : aucune API serviceWorker, BackgroundSync, sendBeacon, Worker ni minuterie répétée dans le module", async () => {
    const { readdirSync, readFileSync, statSync } = (await import("../../../../scripts/paie-garde.mjs")).gardeFsStreng((await import("node:fs")).default);   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
    const { fileURLToPath } = await import("node:url");
    const wurzel = fileURLToPath(new URL("../", import.meta.url));
    const dateien = [];
    const geh = (d) => { for (const n of readdirSync(d)) { const p = d + "/" + n; if (n === "__tests__") continue; if (statSync(p).isDirectory()) geh(p); else if (/\.(js|jsx)$/.test(n)) dateien.push(p); } };
    geh(wurzel.replace(/\/$/, ""));
    expect(dateien.length).toBeGreaterThan(20);
    const treffer = dateien.filter((p) => /serviceWorker|BackgroundSync|SyncManager|sendBeacon|new Worker\(|SharedWorker|setInterval\(/.test(readFileSync(p, "utf8")));
    expect(treffer).toEqual([]);
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  const AUFRAEUMEN = new Set();
  vi.doMock("react", async () => {
    const m = miniReact(await vi.importActual("react"));
    const useEffect = (fn, deps) => m.useEffect(() => {
      let c;
      D.imEffekt += 1;                                   // FIX9 : ce qui s'efface dans un effet, et non pendant le rendu
      try { c = fn(); } finally { D.imEffekt -= 1; }
      if (typeof c !== "function") return c;
      const w = () => { AUFRAEUMEN.delete(w); c(); };
      AUFRAEUMEN.add(w);
      return w;
    }, deps);
    return { ...m, useEffect, default: { ...m.default, useEffect } };
  });
  const demontieren = () => { for (const w of [...AUFRAEUMEN]) w(); };
  const R = await import("react");
  const SK = await import("../../../lib/schalterKarte.js");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  const an = (k = AN) => SK.schalterLeserSetzen(k === undefined ? null : () => k);

  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const feld = (b, themaId, key) => alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-" + themaId + "-" + key))[0];
  const knoepfe = (b, wort) => alle(b, (n) => n.type === "button" && text(n).includes(wort));
  const knopf = (b, wort) => { const k = knoepfe(b, wort); expect(k.length, wort).toBeGreaterThan(0); return k[0]; };
  const puck = (b, key) => alle(b, (n) => n.type === "button" && n.props.role === "radio" && n.props["data-status"] === key)[0];
  const zeit = (b, welche) => alle(b, (n) => n.type === "input" && String(n.props.id).endsWith("-" + welche))[0];
  const stand = (b) => finden(b, "className", "tb-schnell-stand tb-gespeichert")[0];
  const punkte = (b) => alle(b, (n) => n.type === "li" && n.props.className === "tb-geplant-punkt");
  const punktKnopf = (b, inhalt, wort) => { const li = punkte(b).find((n) => text(n).includes(inhalt)); expect(li, inhalt).toBeTruthy(); return alle(li, (n) => n.type === "button" && text(n) === wort)[0]; };
  const karten = (b) => alle(b, (n) => n.type === "article");
  const tippen = (n, v) => n.props.onChange({ target: { value: v } });

  // Un navigateur minimal : window et document sont des EventTarget, localStorage une Map, matchMedia réglable.
  const umgebung = ({ schmal = false, online = true } = {}) => {
    const daten = new Map();
    const ls = { getItem: (k) => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k), daten,
      get length() { return daten.size; }, key: (i) => [...daten.keys()][i] ?? null };
    const w = new EventTarget();
    Object.defineProperty(w, "localStorage", { get() { return ls; } });
    const mq = { matches: schmal, addEventListener() {}, removeEventListener() {} };
    w.matchMedia = () => mq;
    const d = new EventTarget(); d.visibilityState = "visible";
    vi.stubGlobal("window", w); vi.stubGlobal("document", d); vi.stubGlobal("navigator", { onLine: online });
    return { w, d, ls, mq };
  };
  const SCHLUESSEL = (datum) => "tagesbericht:entwurf:" + PROFIL + ":" + datum;

  let onGespeichert, onTagOeffnen;
  beforeEach(() => {
    zuruecksetzen(); AUFRAEUMEN.clear(); vi.useFakeTimers(); vi.setSystemTime(HEUTE);
    onGespeichert = vi.fn(); onTagOeffnen = vi.fn(); D.neuLaden = vi.fn(); D.zuruecksetzen = vi.fn(); D.frage = vi.fn(async () => true);
    D.schreib = vi.fn(async ({ datum, version }) => ({ datum, status: null, von: null, bis: null, version: (version || 0) + 1, nachgetragen: false, geaendert_am: "2026-11-23T09:42:00Z", eintraege: [] }));
    an();
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); an(undefined); });
  const el = (b, datum, p = {}) => <TagEditor bericht={b} datum={datum} onGespeichert={onGespeichert} onTagOeffnen={onTagOeffnen}
    lesebereich={{ von: "2026-10-12", bis: "2026-12-06" }} {...p} />;

  it("cas 2 · statut jamais posé sans tap : au montage, aucun statut, aucun envoi, aucun brouillon ; un tap → aendern(status), un envoi", async () => {
    const { ls } = umgebung();
    const e = el(bericht(), MO);
    let b = await rendern(e, R);
    expect(puck(b, "buero").props["aria-checked"]).toBe("false");
    expect(puck(b, "buero").props.className).toContain("tb-status-puck--zuletzt");
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
    expect(ls.daten.size).toBe(0);
    puck(b, "homeoffice").props.onClick(); b = await rendern(e, R, 1);
    expect(puck(b, "homeoffice").props["aria-checked"]).toBe("true");
    expect(puck(b, "homeoffice").props.className).toContain("tb-status-puck--an");
    expect(puck(b, "buero").props["aria-checked"]).toBe("false");
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0].tag).toMatchObject({ status: "homeoffice", von: null, bis: null });
  });

  it("« Mehr … » : le JosanWahl d'hier (les 6 autres + « — kein Status — ») ; un choix = onWahl ; « kein Status » sans statut n'écrit rien", async () => {
    const { default: StatusPuecke } = await import("../components/StatusPuecke.jsx");
    const { default: JosanWahl } = await import("../../gemeinsam/JosanWahl.jsx");
    const onWahl = vi.fn();
    const wahlVon = (p) => [].concat(StatusPuecke({ id: "s", labelId: "l", onWahl, ...p }).props.children).find((x) => x && x.type === JosanWahl);
    const w = wahlVon({ wert: "" });
    expect(w.props.platzhalter).toBe("Mehr …");
    expect([].concat(w.props.children).flat().map((o) => [o.props.value, o.props.children]))
      .toEqual([["", "— kein Status —"], ["einsatz", "Einsatz"], ["bereitschaft", "Bereitschaft"], ["schulung", "Schulung"], ["krank", "Krank"], ["frei", "Frei"], ["feiertag", "Feiertag"]]);
    w.props.onChange({ target: { value: "" } });
    expect(onWahl).not.toHaveBeenCalled();                                    // rien → rien : aucun envoi
    w.props.onChange({ target: { value: "krank" } });
    expect(onWahl).toHaveBeenCalledWith("krank");
    expect(wahlVon({ wert: "krank" }).props.value).toBe("krank");             // un statut sous « Mehr » s'y lit
    expect(wahlVon({ wert: "buero" }).props.value).not.toBe("buero");         // une puce choisie : « Mehr … » reste vide
    // jour futur ≤ J+90 : « Mehr … » ne propose que « — kein Status — » (et le statut courant s'il est hors puces)
    expect([].concat(wahlVon({ wert: "", imVoraus: true }).props.children).flat().map((o) => o.props.value)).toEqual([""]);
    // dans l'éditeur : le bouton du JosanWahl (jamais un <select>), aucun envoi au montage
    umgebung();
    const b = await rendern(el(bericht(), MO), R);
    expect(text(alle(b, (n) => n.type === "button" && n.props["aria-haspopup"] === "listbox")[0])).toContain("Mehr …");
    expect(alle(b, (n) => n.type === "select")).toHaveLength(0);
    vi.advanceTimersByTime(3000); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
  });

  it("cas 3 · heure jamais posée sans tap : « Wie immer » visible, Von/Bis vides, aucun envoi ; un tap → les deux posés, UN envoi après la pause", async () => {
    umgebung();
    const e = el(bericht(), MO);
    let b = await rendern(e, R);
    const wi = knopf(b, "Wie immer");
    expect(text(wi)).toBe("Wie immer · 08:00–16:30");
    expect(zeit(b, "von").props.value).toBe("");
    expect(zeit(b, "bis").props.value).toBe("");
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
    wi.props.onClick(); b = await rendern(e, R, 1);
    expect(zeit(b, "von").props.value).toBe("08:00");
    expect(zeit(b, "bis").props.value).toBe("16:30");
    expect(knoepfe(b, "Wie immer")).toHaveLength(0);
    vi.advanceTimersByTime(1499); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0].tag).toMatchObject({ von: "08:00", bis: "16:30", status: null });
  });

  it("cas 4 + 5 · « Erledigt » : ajouté à l'Erledigt d'AUJOURD'HUI ; champ rempli → ancien texte + saut de ligne + Punkt ; jamais l'Erledigt d'hier", async () => {
    umgebung();
    const b0 = bericht([...bericht().tage, { datum: MO, status: null, von: null, bis: null, version: 2, eintraege: [{ thema_id: T1, erledigt: "Schon heute erledigt", geplant: null, zielbezug: null }] }]);
    const e = el(b0, MO);
    let b = await rendern(e, R);
    punktKnopf(b, "Touren KW 48 prüfen", "Erledigt").props.onClick(); b = await rendern(e, R, 1);
    expect(feld(b, T1, "erledigt").props.value).toBe("Schon heute erledigt\n- Touren KW 48 prüfen");
    punktKnopf(b, "Postfach leeren", "Erledigt").props.onClick(); b = await rendern(e, R, 1);
    expect(feld(b, T3, "erledigt").props.value).toBe("Postfach leeren");          // champ vide : le texte seul (pas une liste)
    expect(feld(b, T1, "zielbezug").props.value).toBe("");                        // le Zielbezug d'hier jamais repris
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    const ein = D.schreib.mock.calls[0][0].tag.eintraege;
    expect(JSON.stringify(ein)).not.toContain("Karten vom Donnerstag geprüft");
    expect(D.schreib.mock.calls[0][0].tag).toMatchObject({ status: null, von: null, bis: null });   // ni statut ni heure
  });

  it("cas 5 + 6 · « Noch offen » : ajouté au Geplant d'aujourd'hui sans écraser ; le Punkt repris ne s'affiche plus", async () => {
    umgebung();
    const b0 = bericht([...bericht().tage, { datum: MO, status: null, von: null, bis: null, version: 2, eintraege: [{ thema_id: T1, erledigt: null, geplant: "Eigener Plan", zielbezug: null }] }]);
    const e = el(b0, MO);
    let b = await rendern(e, R);
    expect(punkte(b)).toHaveLength(4);
    punktKnopf(b, "Belege sortieren", "Noch offen").props.onClick(); b = await rendern(e, R, 1);
    expect(feld(b, T1, "geplant").props.value).toBe("Eigener Plan\n- Belege sortieren");
    expect(punkte(b).map((n) => text(n)).join("|")).not.toContain("Belege sortieren");
    expect(punkte(b)).toHaveLength(3);
  });

  it("cas 6 · un Punkt déjà dans le champ est caché ; « Entfällt » → caché, aucun envoi, aucune clé localStorage neuve", async () => {
    const { ls } = umgebung();
    const b0 = bericht([...bericht().tage, { datum: MO, status: null, von: null, bis: null, version: 2, eintraege: [{ thema_id: T3, erledigt: "**Postfach** leeren", geplant: null, zielbezug: null }] }]);
    const e = el(b0, MO);
    let b = await rendern(e, R);
    expect(punkte(b).map((n) => text(n)).join("|")).not.toContain("Postfach leeren");   // déjà dans l'Erledigt (marques ignorées)
    expect(punkte(b)).toHaveLength(3);
    const vorher = [...ls.daten.keys()];
    punktKnopf(b, "Belege sortieren", "Entfällt").props.onClick(); b = await rendern(e, R, 1);
    expect(punkte(b)).toHaveLength(2);
    expect(punkte(b).map((n) => text(n)).join("|")).not.toContain("Belege sortieren");
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
    expect([...ls.daten.keys()]).toEqual(vorher);
    expect(feld(b, T1, "erledigt").props.value).toBe("");
    expect(feld(b, T1, "geplant").props.value).toBe("");
  });

  it("cas 9 · « Alles wie geplant » demande confirmation : Abbrechen → rien ; Übernehmen → les n Punkts en Erledigt, statut et heure intacts", async () => {
    umgebung();
    const e = el(bericht(), MO);
    let b = await rendern(e, R);
    D.frage = vi.fn(async () => false);
    knopf(b, "Alles wie geplant").props.onClick(); await ruhe(); b = await rendern(e, R, 1);
    expect(D.frage).toHaveBeenCalledTimes(1);
    expect(D.frage.mock.calls[0][0]).toMatchObject({ titel: "4 geplante Punkte als erledigt übernehmen?", okLabel: "Übernehmen", abbrechenLabel: "Abbrechen" });
    expect(feld(b, T1, "erledigt").props.value).toBe("");
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
    D.frage = vi.fn(async () => true);
    knopf(b, "Alles wie geplant").props.onClick(); await ruhe(); b = await rendern(e, R, 1);
    expect(feld(b, T1, "erledigt").props.value).toBe("- Touren KW 48 prüfen\n- Belege sortieren");
    expect(feld(b, T3, "erledigt").props.value).toBe("Postfach leeren");
    expect(feld(b, T4, "erledigt").props.value).toBe("Post am Montag verteilen");
    expect(feld(b, T1, "geplant").props.value).toBe("");
    expect(punkte(b)).toHaveLength(0);
    expect(finden(b, "className", "tb-geplant-block")).toHaveLength(0);
    expect(zeit(b, "von").props.value).toBe("");
    expect(puck(b, "buero").props["aria-checked"]).toBe("false");
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0].tag).toMatchObject({ status: null, von: null, bis: null });
  });

  it("règle 5 · au téléphone (< 640 px) : tâches repliées « {nr} · {titre} · {aperçu | „noch leer“} », un tap déplie ; « Alle aufklappen » / « Zuklappen »", async () => {
    umgebung({ schmal: true });
    const b0 = bericht([...bericht().tage, { datum: MO, status: null, von: null, bis: null, version: 2, eintraege: [{ thema_id: T1, erledigt: "- **Karten** geprüft\n- weiter", geplant: null, zielbezug: null }] }]);
    const e = el(b0, MO);
    let b = await rendern(e, R);
    expect(karten(b).every((n) => n.props.className === "tb-thema tb-thema--zu")).toBe(true);
    expect(alle(b, (n) => n.type === "textarea")).toHaveLength(0);
    const zeilen = alle(b, (n) => n.type === "button" && n.props.className === "tb-thema-umschalter");
    expect(zeilen.map((n) => text(n))).toEqual(["Tankkarten prüfen · Karten geprüft", "Belege abgleichen · „noch leer“", "LN-Postfach · „noch leer“", "Post verteilen · „noch leer“"]);
    expect(zeilen.every((n) => n.props["aria-expanded"] === "false")).toBe(true);
    zeilen[1].props.onClick(); b = await rendern(e, R, 1);
    expect(feld(b, T2, "erledigt")).toBeTruthy();
    expect(feld(b, T1, "erledigt")).toBeFalsy();
    knopf(b, "Alle aufklappen").props.onClick(); b = await rendern(e, R, 1);
    expect(alle(b, (n) => n.type === "textarea")).toHaveLength(12);
    knopf(b, "Zuklappen").props.onClick(); b = await rendern(e, R, 1);
    expect(alle(b, (n) => n.type === "textarea")).toHaveLength(0);
  });

  it("règle 5 · au bureau (≥ 640 px) : déplié comme aujourd'hui, ni umschalter ni « Alle aufklappen »", async () => {
    umgebung({ schmal: false });
    const b = await rendern(el(bericht(), MO), R);
    expect(alle(b, (n) => n.type === "textarea")).toHaveLength(12);
    expect(finden(b, "className", "tb-thema-umschalter")).toHaveLength(0);
    expect(knoepfe(b, "Alle aufklappen")).toHaveLength(0);
  });

  it("cas 11 · jamais replié : la tâche qui a le focus (même après « Zuklappen »), une erreur 22023, une saisie proposée (rest)", async () => {
    umgebung({ schmal: true });
    const e = el(bericht(), MO);
    let b = await rendern(e, R);
    alle(b, (n) => n.type === "button" && n.props.className === "tb-thema-umschalter")[0].props.onClick(); b = await rendern(e, R, 1);
    const art = karten(b).find((n) => n.props.className === "tb-thema");
    art.props.onFocus({ target: { tagName: "TEXTAREA" } }); b = await rendern(e, R, 1);
    knopf(b, "Alle aufklappen").props.onClick(); b = await rendern(e, R, 1);
    knopf(b, "Zuklappen").props.onClick(); b = await rendern(e, R, 1);
    expect(feld(b, T1, "erledigt"), "la tâche au focus reste dépliée").toBeTruthy();
    expect(feld(b, T2, "erledigt")).toBeFalsy();
    // 22023 sur T2 : dépliée
    D.schreib = vi.fn(async () => ({ fehler: "Text zu lang", code: "22023" }));
    tippen(feld(b, T1, "erledigt"), "x"); b = await rendern(e, R, 1);
    karten(b).find((n) => n.props.className === "tb-thema").props.onBlur({ relatedTarget: null, currentTarget: null }); await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe(); b = await rendern(e, R, 1);
    expect(D.schreib).toHaveBeenCalledTimes(1);
    // la replier d'un tap (son titre) : l'erreur 22023 (sous le dernier champ touché) la garde dépliée
    const kopf = alle(b, (n) => n.type === "button" && n.props.className === "tb-thema-umschalter" && n.props["aria-expanded"] === "true")[0];
    expect(text(kopf)).toBe("Tankkarten prüfen");
    kopf.props.onClick(); b = await rendern(e, R, 1);
    expect(feld(b, T1, "erledigt"), "l'erreur 22023 (dernier champ touché) garde la tâche dépliée").toBeTruthy();
    // TÉMOIN : sans erreur ni focus, le même tap replie (T2 dépliée puis repliée)
    alle(b, (n) => n.type === "button" && text(n).startsWith("Belege abgleichen"))[0].props.onClick(); b = await rendern(e, R, 1);
    expect(feld(b, T2, "erledigt")).toBeTruthy();
    alle(b, (n) => n.type === "button" && text(n) === "Belege abgleichen")[0].props.onClick(); b = await rendern(e, R, 1);
    expect(feld(b, T2, "erledigt")).toBeFalsy();
    expect(alle(b, (n) => n.props && n.props.role === "alert" && text(n).includes("Text zu lang")).length).toBe(1);
  });

  it("cas 11 · une saisie proposée après 40001 garde sa tâche dépliée au téléphone", async () => {
    const { ls } = umgebung({ schmal: true });
    // un brouillon plus vieux que le serveur : proposé sous son champ, jamais appliqué seul
    ls.setItem(SCHLUESSEL(MO), JSON.stringify({ version: 1, entwurf: { status: "", von: null, bis: null, eintraege: { [T3]: { erledigt: "Meine Eingabe", geplant: "", zielbezug: "" } } }, beruehrt: [T3 + ":erledigt"], am: Date.now() }));
    const b0 = bericht([...bericht().tage, { datum: MO, status: null, von: null, bis: null, version: 2, eintraege: [{ thema_id: T3, erledigt: "Server-Text", geplant: null, zielbezug: null }] }]);
    const b = await rendern(el(b0, MO), R);
    expect(feld(b, T3, "erledigt").props.value).toBe("Server-Text");
    expect(feld(b, T1, "erledigt")).toBeFalsy();
  });

  it("cas 12 · 40001 garde la frappe : deux colonnes ; « Server behalten » → la saisie quitte le brouillon local ; « Meine übernehmen » → envoi avec la version neuve ; aucune fusion", async () => {
    const { ls } = umgebung();
    D.schreib = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }));
    let b0 = bericht([...bericht().tage, { datum: MO, status: null, von: null, bis: null, version: 2, eintraege: [] }]);
    let b = await rendern(el(b0, MO), R);
    tippen(feld(b, T2, "erledigt"), "Meine Fassung");
    tippen(feld(b, T3, "geplant"), "Mein Plan");
    await rendern(el(b0, MO), R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    b = await rendern(el(b0, MO), R, 1);
    // le bandeau et « Neu laden » vivent dans la barre
    const leiste = finden(b, "className", "tb-schnell-leiste")[0];
    expect(text(leiste)).toContain("Ein anderes Gerät war schneller — bitte neu laden.");
    expect(alle(b, (n) => n.props && n.props.role === "alert" && text(n).includes("Ein anderes Gerät")).length).toBe(1);
    alle(leiste, (n) => n.type === "button" && text(n) === "Neu laden")[0].props.onClick();
    b0 = bericht([...bericht().tage, { datum: MO, status: null, von: null, bis: null, version: 5, eintraege: [{ thema_id: T2, erledigt: "Fassung des anderen Geräts", geplant: null, zielbezug: null }] }]);
    b = await rendern(el(b0, MO), R, 2);
    expect(feld(b, T2, "erledigt").props.value).toBe("Fassung des anderen Geräts");     // aucune fusion : le serveur fait foi
    const zwei = finden(b, "className", "tb-konflikt-zwei");
    expect(zwei).toHaveLength(2);
    const t2 = zwei.find((n) => n.props["data-anker"] === "tagesbericht.rest." + T2 + ":erledigt");
    const spalten = finden(t2, "className", "tb-konflikt-spalte");
    expect(text(spalten[0])).toContain("Auf dem Server");
    expect(text(spalten[0])).toContain("Fassung des anderen Geräts");
    expect(text(spalten[1])).toContain("Deine Eingabe (dieses Gerät)");
    expect(text(spalten[1])).toContain("Meine Fassung");
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);                                         // rien n'est parti de lui-même
    // « Server behalten » sur T3 : la saisie quitte la proposition et le brouillon local
    const t3 = zwei.find((n) => n.props["data-anker"] === "tagesbericht.rest." + T3 + ":geplant");
    alle(t3, (n) => n.type === "button" && text(n) === "Server behalten")[0].props.onClick();
    b = await rendern(el(b0, MO), R, 1);
    expect(finden(b, "className", "tb-konflikt-zwei")).toHaveLength(1);
    expect(feld(b, T3, "geplant").props.value).toBe("");
    const roh = JSON.parse(ls.getItem(SCHLUESSEL(MO)));
    expect(roh.beruehrt).not.toContain(T3 + ":geplant");                               // ne reviendra pas au montage
    expect(roh.beruehrt).toContain(T2 + ":erledigt");                                  // l'autre saisie reste proposée
    // « Meine übernehmen » sur T2 : le champ prend la saisie, l'envoi part sur la version relue (5)
    D.schreib = vi.fn(async ({ datum, version }) => ({ datum, version: version + 1, eintraege: [], geaendert_am: "2026-11-23T09:50:00Z" }));
    const t2b = finden(b, "className", "tb-konflikt-zwei")[0];
    alle(t2b, (n) => n.type === "button" && text(n) === "Meine übernehmen")[0].props.onClick();
    b = await rendern(el(b0, MO), R, 1);
    expect(feld(b, T2, "erledigt").props.value).toBe("Meine Fassung");
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0]).toMatchObject({ datum: MO, version: 5 });
    expect(D.schreib.mock.calls[0][0].tag.eintraege.find((x) => x.thema_id === T2).erledigt).toBe("Meine Fassung");
  });

  it("règle 6 · « Tag fertig » = l'envoi tout de suite ; « ✓ Gespeichert · hh:mm · x von n Themen » ; puis « Nächster offener Tag » (aucune navigation imposée)", async () => {
    umgebung();
    const e = el(bericht(), MO);
    let b = await rendern(e, R);
    tippen(feld(b, T1, "erledigt"), "Heute erledigt"); b = await rendern(e, R, 1);
    expect(text(stand(b))).toBe("Nicht gespeichert · 1 von 4 Themen");
    knopf(b, "Tag fertig").props.onClick(); await ruhe(); b = await rendern(e, R, 1);
    expect(D.schreib).toHaveBeenCalledTimes(1);                                         // sans attendre la pause
    expect(text(stand(b))).toBe("✓ Gespeichert · 10:42 · 1 von 4 Themen");            // 09:42Z = 10:42 à Berlin
    // le Soll des 14 derniers jours : seul le vendredi 20.11 est saisi → le plus ancien jour ouvert, le 10.11
    const n = knopf(b, "Nächster offener Tag:");
    expect(text(n)).toBe("Nächster offener Tag: Di 10.11.");
    expect(onTagOeffnen).not.toHaveBeenCalled();
    n.props.onClick();
    expect(onTagOeffnen).toHaveBeenCalledWith("2026-11-10");
  });

  it("règle 6 · l'enregistrement automatique (pause) ne propose aucun « Nächster offener Tag » ; sans onTagOeffnen, jamais", async () => {
    umgebung();
    const e = el(bericht(), MO);
    let b = await rendern(e, R);
    tippen(feld(b, T1, "erledigt"), "x"); await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe(); b = await rendern(e, R, 1);
    expect(knoepfe(b, "Nächster offener Tag")).toHaveLength(0);
    const e2 = el(bericht(), MO, { onTagOeffnen: undefined });
    zuruecksetzen();
    b = await rendern(e2, R);
    knopf(b, "Tag fertig").props.onClick(); await ruhe(); b = await rendern(e2, R, 1);
    expect(knoepfe(b, "Nächster offener Tag")).toHaveLength(0);
  });

  it("cas 13 · pas d'envoi sans écran ouvert : au démontage, l'envoi d'hier seul (une fois) ; après, ni minuterie ni envoi", async () => {
    umgebung();
    const e = el(bericht(), MO);
    let b = await rendern(e, R);
    knopf(b, "Wie immer").props.onClick(); b = await rendern(e, R, 1);
    punktKnopf(b, "Belege sortieren", "Erledigt").props.onClick(); await rendern(e, R, 1);
    vi.advanceTimersByTime(300);
    demontieren(); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(60000); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
  });

  it("cas 14 · copie locale effacée après confirmation (rejoue A4)", async () => {
    const { ls } = umgebung();
    const e = el(bericht(), MO);
    let b = await rendern(e, R);
    punktKnopf(b, "Belege sortieren", "Erledigt").props.onClick(); b = await rendern(e, R, 1);
    expect(ls.getItem(SCHLUESSEL(MO))).toContain("Belege sortieren");
    knopf(b, "Tag fertig").props.onClick(); await ruhe();
    expect(ls.getItem(SCHLUESSEL(MO))).toBeNull();
  });

  it("cas 10 · refus nurLesen : aucun geste F1 n'existe, aucun envoi", async () => {
    umgebung();
    const b = await rendern(el(bericht(), FR, { nurLesen: true }), R);
    expect(alle(b, (n) => n.props && n.props.role === "radio")).toHaveLength(0);
    expect(knoepfe(b, "Wie immer")).toHaveLength(0);
    expect(knoepfe(b, "Tag fertig")).toHaveLength(0);
    expect(punkte(b)).toHaveLength(0);
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
  });

  describe("règle 8 · cas 14 · le bandeau des entwürfe d'autres jours (MeinTagesbericht)", () => {
    const mit = (ls, profil, datum, alter = 0) => ls.setItem("tagesbericht:entwurf:" + profil + ":" + datum,
      JSON.stringify({ version: 1, entwurf: { status: "", von: null, bis: null, eintraege: {} }, beruehrt: [], am: Date.now() - alter }));
    const mein = (p = {}) => <MeinTagesbericht heute={MO} {...p} />;
    const band = (b) => finden(b, "className", "tb-entwuerfe")[0];

    it("un brouillon d'un autre jour du même profil est listé « {TT.MM.} öffnen » ; un autre profil, le jour ouvert, un brouillon de plus de 14 jours : jamais", async () => {
      const { ls } = umgebung();
      D.bericht = bericht();
      mit(ls, PROFIL, "2026-11-19"); mit(ls, PROFIL, MO); mit(ls, "00000000-0000-4000-8000-0000000000bb", "2026-11-18");
      mit(ls, PROFIL, "2026-11-02", 15 * 24 * 3600 * 1000);
      const b = await rendern(mein(), R, 2);
      const bnd = band(b);
      expect(bnd).toBeTruthy();
      expect(text(bnd)).toBe("Nicht gesendete Entwürfe auf diesem Gerät:19.11. öffnen");
      expect(ls.getItem("tagesbericht:entwurf:" + PROFIL + ":2026-11-02")).toBeNull();   // périmé : effacé, jamais lu
    });

    it("ouvrir = le jour (onglet Tag) ; clé AUS ou lecture : pas de bandeau", async () => {
      const { ls } = umgebung();
      D.bericht = bericht();
      mit(ls, PROFIL, "2026-11-19");
      let b = await rendern(mein(), R, 2);
      alle(band(b), (n) => n.type === "button")[0].props.onClick();
      b = await rendern(mein(), R, 2);
      const ed = alle(b, (n) => n.type === "section" && n.props.className === "tb-tag")[0];
      expect(text(ed)).toContain("Donnerstag, 19. November 2026");
      an(MODUL);
      zuruecksetzen();
      b = await rendern(mein(), R, 2);
      expect(band(b)).toBeFalsy();
      an(AN);
      zuruecksetzen();
      b = await rendern(mein({ profil: "p-x", nurLesen: true, bandMelden: false }), R, 2);
      expect(band(b)).toBeFalsy();
    });
  });

  describe("FIX9 · réserves de F1 avant l'allumage (M3-4 n°2, 3, 4, 7 ; nits TB.2)", () => {
    it("M3-4 n°2 · repliée, une tâche qui n'a qu'un Geplant ou qu'un Zielbezug ne dit pas « „noch leer“ » : l'aperçu tombe sur Geplant puis Zielbezug", async () => {
      umgebung({ schmal: true });
      const b0 = bericht([...bericht().tage, { datum: MO, status: null, von: null, bis: null, version: 2, geaendert_am: "2026-11-23T08:00:00Z", eintraege: [
        { thema_id: T1, erledigt: "Karten geprüft", geplant: "Morgen weiter", zielbezug: null },
        { thema_id: T2, erledigt: null, geplant: "- Rückfragen klären\n- Belege sortieren", zielbezug: null },
        { thema_id: T3, erledigt: "", geplant: "", zielbezug: "Weniger Rückläufer" },
      ] }]);
      const b = await rendern(el(b0, MO), R);
      const zeilen = alle(b, (n) => n.type === "button" && n.props.className === "tb-thema-umschalter").map((n) => text(n));
      expect(zeilen).toEqual(["Tankkarten prüfen · Karten geprüft", "Belege abgleichen · Geplant: Rückfragen klären",
        "LN-Postfach · Zielbezug: Weniger Rückläufer", "Post verteilen · „noch leer“"]);
      expect(text(stand(b))).toContain("3 von 4 Themen");                              // la barre et l'aperçu disent la même chose
    });

    it("M3-4 n°3 + n°4 · « Alles wie geplant » : la boîte n'est PAS celle des actes graves (gefahr: false) ; 1 Punkt → le singulier", async () => {
      umgebung();
      const einer = bericht([{ datum: FR, status: "buero", von: "08:00", bis: "16:30", version: 4, geaendert_am: "2026-11-20T16:00:00Z",
        eintraege: [{ thema_id: T3, erledigt: null, geplant: "Postfach leeren", zielbezug: null }] }]);
      D.frage = vi.fn(async () => false);
      let b = await rendern(el(einer, MO), R);
      knopf(b, "Alles wie geplant").props.onClick(); await ruhe();
      expect(D.frage).toHaveBeenCalledTimes(1);
      expect(D.frage.mock.calls[0][0]).toMatchObject({ titel: "1 geplanten Punkt als erledigt übernehmen?", gefahr: false });
      zuruecksetzen();
      D.frage = vi.fn(async () => false);
      b = await rendern(el(bericht(), MO), R);
      knopf(b, "Alles wie geplant").props.onClick(); await ruhe();
      expect(D.frage.mock.calls[0][0]).toMatchObject({ titel: "4 geplante Punkte als erledigt übernehmen?", gefahr: false });
    });

    it("M3-4 n°7 · 40001 : la barre ne porte plus un « Tag fertig » désactivé (inutile pendant le conflit) ; « Neu laden » une fois, dans le bandeau", async () => {
      umgebung();
      D.schreib = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }));
      const b0 = bericht([...bericht().tage, { datum: MO, status: null, von: null, bis: null, version: 2, eintraege: [] }]);
      let b = await rendern(el(b0, MO), R);
      tippen(feld(b, T2, "erledigt"), "Meine Fassung"); await rendern(el(b0, MO), R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      b = await rendern(el(b0, MO), R, 1);
      const leiste = finden(b, "className", "tb-schnell-leiste")[0];
      expect(text(leiste)).toContain("Ein anderes Gerät war schneller — bitte neu laden.");
      expect(alle(leiste, (n) => n.type === "button" && text(n) === "Tag fertig")).toHaveLength(0);
      expect(alle(leiste, (n) => n.type === "button" && text(n) === "Neu laden")).toHaveLength(1);
      expect(finden(leiste, "className", "tb-schnell-aktion")).toHaveLength(0);         // aucune ligne vide sous l'état
    });

    it("nit TB.2 · « ✓ Gespeichert » seulement pour un jour enregistré : jamais enregistré → « Noch nichts gespeichert » ; après « Tag fertig » → ✓ et l'heure", async () => {
      umgebung();
      const e = el(bericht(), MO);
      let b = await rendern(e, R);
      expect(text(stand(b))).toBe("Noch nichts gespeichert · 0 von 4 Themen");
      knopf(b, "Tag fertig").props.onClick(); await ruhe(); b = await rendern(e, R, 1);
      expect(text(stand(b))).toBe("✓ Gespeichert · 10:42 · 0 von 4 Themen");
      // un jour déjà saisi (lu du serveur) : ✓ et son heure, comme hier
      zuruecksetzen();
      const b1 = bericht([...bericht().tage, { datum: MO, status: "buero", von: null, bis: null, version: 2, geaendert_am: "2026-11-23T08:00:00Z", eintraege: [] }]);
      b = await rendern(el(b1, MO), R);
      expect(text(stand(b))).toBe("✓ Gespeichert · 09:00 · 0 von 4 Themen");
    });

    it("nit TB.2 · le bandeau des entwürfe ne purge rien PENDANT le rendu : le brouillon périmé part dans un effet, une fois monté", async () => {
      const { ls } = umgebung();
      D.bericht = bericht();
      const alt = "tagesbericht:entwurf:" + PROFIL + ":2026-11-02";
      ls.setItem(alt, JSON.stringify({ version: 1, entwurf: { status: "", von: null, bis: null, eintraege: {} }, beruehrt: [], am: Date.now() - 15 * 24 * 3600 * 1000 }));
      const geloescht = [];
      const weg = ls.removeItem;
      ls.removeItem = (k) => { geloescht.push([k, D.imEffekt > 0]); return weg(k); };
      const b = await rendern(<MeinTagesbericht heute={MO} />, R, 2);
      expect(ls.getItem(alt)).toBeNull();                                                // effacé, une fois monté
      expect(geloescht.filter(([k]) => k === alt)).toEqual([[alt, true]]);              // et jamais pendant un rendu
      expect(finden(b, "className", "tb-entwuerfe")).toHaveLength(0);                    // jamais rendu
    });
  });
});
