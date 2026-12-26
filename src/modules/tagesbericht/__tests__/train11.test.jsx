// ============================================================
//  TAGESBERICHT · M3 train11 (27.11.2026, deux demandes de la propriétaire) — un banc par point :
//   A1 · Mein › Tag (clé design) : Urlaub, Krank, Schulung, Feiertag REPLIENT les zones de saisie (Aufgaben, Geplant) ;
//        une ligne « Urlaub — kein Arbeitstag, kein Bericht nötig » à la couleur du statut, un lien qui rouvre ; rien
//        n'est effacé ni envoyé ; un statut de travail (Büro) les garde ouvertes ; clé AUS : aucune trace. Le statut
//        suffit : Urlaub, Krank, Frei ET (train11, règle de tous) Schulung comptent « saisi » sans tâche.
//   A2 · « Diese Woche » : chaque jour son VRAI statut (pastille tb-status-*) et « erfasst » / « offen » ; la somme compte
//        exactement ce que la liste montre ; « frei » seulement pour un week-end (ou un férié) non saisi ; le jour
//        ouvert tel qu'il est saisi (`lokal`) remplace la lecture tout de suite.
//   B  · le week-end s'ouvre et s'écrit (démo et serveur : aucune garde de jour de semaine), reste FACULTATIF (jamais
//        « offen », jamais dans le Soll), et saisi, il dit « erfasst » avec ses heures.
//  Données inventées (la démo de la maison, des uuid inventés) ; aucune donnée de paie ni de congés.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";

const D = vi.hoisted(() => ({ speicher: null, bericht: null, geschrieben: [] }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => false }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.bericht ? D.bericht : D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async (x) => { D.geschrieben.push(x); return null; }, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useHinweis: () => ({ hinweis: null, laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useHinweisAngaben: () => ({ angaben: null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen, DEMO_THEMEN } from "../demo.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import MiniWoche from "../components/MiniWoche.jsx";
import KwLeiste from "../components/KwLeiste.jsx";
import { wocheAnsicht } from "../kalenderZustand.js";
import { periodenKennzahlen, tagErfasst, tagStatusKlasse, sollTage } from "../logic.js";
import { STATUS, STATUS_KEIN_ARBEITSTAG, STATUS_ERFASST_OHNE_TEXT } from "../konstanten.js";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";

const HEUTE = "2026-11-25";   // mercredi, KW 48 (23.11. – 29.11.)
const KW48 = ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"];
const M = "tagesbericht:modul", DS = "tagesbericht:design";
const AN = { [M]: "an", [DS]: "an", "tagesbericht:schnell": "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

const ZUORDNUNG = [{ funktion_id: "f-1", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }];
const THEMA = { id: "t-1", funktion_id: "f-1", titel: "Touren planen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null };
/** Une semaine inventée ; `heute` (mercredi) au statut demandé, avec un texte DÉJÀ écrit. */
const bericht = (statusHeute, tage = []) => Object.freeze({
  profil_id: "p-ich", standard: { von: "08:00", bis: "16:30" }, person: {},
  funktionen: [{ id: "f-1", name: "Disposition", position: 1 }], themen: [THEMA], zuordnungen: ZUORDNUNG,
  tage: [
    { datum: "2026-11-23", status: "buero", von: "08:00", bis: "16:30", version: 1, eintraege: [{ thema_id: "t-1", erledigt: "Touren geplant" }] },
    { datum: HEUTE, status: statusHeute, von: null, bis: null, version: 2, eintraege: [{ thema_id: "t-1", erledigt: "Schon geschrieben: Liste" }] },
    ...tage,
  ],
});

function mein(b, p = {}) {
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  D.bericht = b; D.geschrieben = [];
  return renderToStaticMarkup(<MeinTagesbericht heute={HEUTE} ansicht="tag" {...p} />);
}
const tagTeil = (h) => { const a = h.indexOf('class="tb-tag"'); return a < 0 ? "" : h.slice(a, h.indexOf('class="tb-zwei-josan"') > a ? h.indexOf('class="tb-zwei-josan"') : undefined); };
const miniTeil = (h) => { const a = h.indexOf('class="tb-miniwoche"'); return a < 0 ? "" : h.slice(a, h.indexOf("</section>", a)); };
const zeile = (h, d) => { const t = miniTeil(h); const a = t.indexOf(`data-datum="${d}"`); return t.slice(a, t.indexOf("</button>", a)); };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-25T10:00:00Z")); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });
afterEach(() => { vi.useRealTimers(); karte(undefined); });

describe("A1 · Mein › Tag : Urlaub, Krank, Schulung (+ Feiertag) replient la saisie", () => {
  it("les libellés du serveur : Urlaub, Krank, Schulung, Feiertag existent ; « Frei » n'est PAS replié", () => {
    const keys = STATUS.map((s) => s.key);
    for (const k of STATUS_KEIN_ARBEITSTAG) expect(keys).toContain(k);
    expect(STATUS_KEIN_ARBEITSTAG).toEqual(["urlaub", "krank", "schulung", "feiertag"]);
    expect(STATUS_ERFASST_OHNE_TEXT).toEqual(["urlaub", "krank", "frei", "schulung"]);
  });
  it.each([
    ["urlaub", "Urlaub — kein Arbeitstag, kein Bericht nötig"],
    ["krank", "Krank — kein Arbeitstag, kein Bericht nötig"],
    ["schulung", "Schulung — kein Bürotag, kein Bericht nötig"],
    ["feiertag", "Feiertag — kein Arbeitstag, kein Bericht nötig"],
  ])("clé AN, %s : une ligne claire à la couleur du statut, les zones repliées, le lien qui rouvre, rien envoyé", (st, satz) => {
    karte(AN);
    const t = tagTeil(mein(bericht(st)));
    expect(t).toMatch(new RegExp(`<div class="tb-ruhe tb-status-${st}" data-status="${st}" data-anker="tagesbericht.ruhe">`));
    expect(t).toContain(`<p class="tb-ruhe-text">${satz}</p>`);
    expect(t).toMatch(/<button type="button" class="tb-ruhe-auf" aria-expanded="false">Trotzdem Bericht schreiben<\/button>/);
    // un texte déjà écrit : il reste (le brouillon le garde) et la ligne le dit ; il n'est simplement pas montré
    expect(t).toContain("Bereits Geschriebenes bleibt gespeichert.");
    expect(t).not.toContain("tb-funktion");
    expect(t).not.toContain("Erledigt — was genau?");
    expect(t).not.toContain("In deinem Tagesbericht gibt es für diesen Tag keine eigenen Aufgabenfelder.");
    expect(D.geschrieben).toEqual([]);
    // le statut reste choisissable (pour rouvrir par un statut de travail)
    expect(t).toMatch(/role="radiogroup"/);
  });
  it("Büro (statut de travail) : aucune ligne, les zones ouvertes avec le texte déjà écrit", () => {
    karte(AN);
    const t = tagTeil(mein(bericht("buero")));
    expect(t).not.toContain("tb-ruhe");
    expect(t).toContain("tb-funktion");
    expect(t).toContain("Schon geschrieben: Liste");
  });
  it("Frei n'est pas replié (hors de la demande) ; un jour sans statut non plus", () => {
    karte(AN);
    expect(tagTeil(mein(bericht("frei")))).not.toContain("tb-ruhe");
    expect(tagTeil(mein(bericht(null)))).not.toContain("tb-ruhe");
  });
  it("clé design AUS (ou lecture d'un autre) : aucune trace, les zones d'hier", () => {
    for (const k of [{ [M]: "an", "tagesbericht:schnell": "an" }, { [M]: "an", [DS]: "aus" }]) {
      karte(k);
      const h = mein(bericht("urlaub"));
      expect(h).not.toContain("tb-ruhe");
      expect(h).toContain("Schon geschrieben: Liste");
    }
    karte(AN);
    const lesen = mein(bericht("urlaub"), { profil: "p-ich", nurLesen: true, bandMelden: false });
    expect(lesen).not.toContain("tb-ruhe");
  });
  it("le statut suffit : Urlaub, Krank, Frei, Schulung sans aucune tâche = saisi ; Büro seul ne l'est pas", () => {
    for (const st of ["urlaub", "krank", "frei", "schulung"]) expect(tagErfasst({ datum: HEUTE, status: st, eintraege: [] }), st).toBe(true);
    for (const st of ["buero", "homeoffice", "einsatz", "aussendienst", "bereitschaft", "feiertag", null]) expect(tagErfasst({ datum: HEUTE, status: st, eintraege: [] }), String(st)).toBe(false);
    // forme Team (n_*) aussi
    expect(tagErfasst({ datum: HEUTE, status: "schulung", n_erledigt: 0, n_geplant: 0, n_ziel: 0 })).toBe(true);
    // une Schulung seule ferme le jour du Soll (n'est plus « offen »)
    const k = periodenKennzahlen([{ datum: "2026-11-24", status: "schulung", eintraege: [] }], "2026-11-23", "2026-11-24", { heute: HEUTE, zuordnungen: ZUORDNUNG });
    expect(k.offeneTage).toEqual(["2026-11-23"]);
    expect(tagStatusKlasse({ datum: "2026-11-24", status: "schulung" }, "2026-11-24", null, HEUTE, { zuordnungen: ZUORDNUNG })).toBe("erfasst");
  });
  it("le serveur n'exige aucune tâche : tagesbericht_tag_schreiben accepte un statut seul (démo : écrit et relu)", () => {
    const s = demoSpeicherErstellen({ heute: HEUTE });
    for (const [d, st] of [["2026-11-23", "urlaub"], ["2026-11-24", "schulung"]]) {
      const alt = (s.lesen({ von: d, bis: d }).tage || []).find((x) => x.datum === d);
      const r = s.tagSchreiben({ datum: d, tag: { status: st, von: null, bis: null, eintraege: [] }, version: alt ? alt.version : null });
      expect(r && r.fehler, d).toBeFalsy();
    }
  });
  it("la feuille : sous .tb-modul[data-design], jetons et --fs-*, aucun hex, aucun !important, aucun z-index", () => {
    const bloc = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf("====== M3 · train11"), TAGESBERICHT_CSS.indexOf("====== fin M3 · train11"));
    expect(bloc.length).toBeGreaterThan(200);
    const regeln = bloc.split("\n").filter((l) => l.includes("{"));
    for (const r of regeln) expect(r.startsWith(".tb-modul[data-design] "), r).toBe(true);
    expect(bloc).not.toMatch(/#[0-9a-fA-F]{3,8}\b|!important|z-index|position:\s*sticky|gold/);
    for (const m of bloc.matchAll(/font-size:([^;}]+)/g)) expect(m[1]).toMatch(/^var\(--fs-/);
    for (const m of bloc.matchAll(/font-family:([^;}]+)/g)) expect(m[1]).toBe("var(--jf)");
  });
});

describe("A2 · « Diese Woche » : le vrai statut, et une somme qui compte la liste", () => {
  const woche = (b, lokal = null) => wocheAnsicht(b, HEUTE, HEUTE, lokal);
  it("un jour Urlaub (ou Krank) : la pastille du statut et « erfasst » — plus jamais « – frei » ; la somme = les lignes", () => {
    for (const st of ["urlaub", "krank", "schulung"]) {
      const { tage, summe } = woche(bericht(st));
      const mi = tage.find((t) => t.datum === HEUTE);
      expect(mi.status, st).toBe(st);
      expect(mi.zustand, st).toBe("erfasst");
      const werktagErfasst = tage.filter((t) => !t.wochenende && !t.feiertag && t.zustand === "erfasst").length;
      expect(summe.erfasst, st).toBe(werktagErfasst);
      expect(summe.erfasst, st).toBe(2);
      expect(summe.arbeitstage).toBe(5);
    }
  });
  it("« frei » seulement pour un week-end non saisi ; un jour dû non saisi est « offen », un jour à venir « kommt »", () => {
    const { tage } = woche(bericht("buero"));
    expect(tage.map((t) => t.zustand)).toEqual(["erfasst", "offen", "erfasst", "kommt", "kommt", "frei", "frei"]);
    expect(tage.map((t) => t.status)).toEqual(["buero", "", "buero", "", "", "", ""]);
  });
  it("un férié RP sans statut : la pastille Feiertag, « frei », hors des Arbeitstage", () => {
    // 2026-12-25 (vendredi) est férié en RP
    const b = { ...bericht("buero"), tage: [] };
    const { tage, summe } = wocheAnsicht(b, "2026-12-25", "2026-12-28");
    const fr = tage.find((t) => t.datum === "2026-12-25");
    expect(fr.status).toBe("feiertag");
    expect(fr.zustand).toBe("frei");
    expect(summe.arbeitstage).toBe(4);   // lundi 21. – jeudi 24.12. comptent, 25.12. (Weihnachten) non ; 26.–27.12. week-end
  });
  it("le rendu (clé AN) : la pastille teintée Urlaub, « erfasst », la ligne « 2 von 5 Arbeitstagen erfasst »", () => {
    karte(AN);
    const h = mein(bericht("urlaub"));
    // M3 · hotfix « Diese Woche » (27.11.2026) : le statut dans la colonne d'état, avec son marqueur U (plus de pastille)
    expect(zeile(h, HEUTE)).toMatch(/<span class="tb-miniwoche-zustand" data-marken="ja" data-art="urlaub"><span class="tb-marke tb-marke--urlaub"[^>]*>U<\/span>Urlaub<\/span>/);
    expect(zeile(h, HEUTE)).toContain("erfasst");
    expect(zeile(h, HEUTE)).not.toContain("frei");
    expect(miniTeil(h)).toContain("2 von 5 Arbeitstagen erfasst · 8,5 Std.");
  });
  it("le jour saisi à l'instant (`lokal`, envoyé par le TagEditor) remplace la lecture : la carte suit tout de suite", () => {
    const b = bericht("buero");
    const vorher = woche(b);
    expect(vorher.tage[2]).toMatchObject({ status: "buero", zustand: "erfasst" });
    const nachher = woche(b, { datum: HEUTE, status: "krank", von: null, bis: null, erfasst: true });
    expect(nachher.tage[2]).toMatchObject({ status: "krank", zustand: "erfasst" });
    const leer = woche(b, { datum: HEUTE, status: "buero", von: "08:00", bis: "12:00", erfasst: false });
    expect(leer.tage[2]).toMatchObject({ status: "buero", zustand: "offen", stunden: 4 });
    expect(leer.summe.erfasst).toBe(1);
    expect(leer.summe.stunden).toBe(12.5);
    // le rendu : MiniWoche lit `lokal`
    const h = renderToStaticMarkup(<MiniWoche bericht={b} datum={HEUTE} heute={HEUTE} onTagOeffnen={() => {}}
      lokal={{ datum: HEUTE, status: "urlaub", von: null, bis: null, erfasst: true }} />);
    expect(h).toContain('data-art="urlaub"><span class="tb-marke tb-marke--urlaub" data-marke="urlaub" aria-hidden="true">U</span>Urlaub</span>');
  });
  it("vue KW (clé AN) : la progression compte la semaine montrée — un jour posé Feiertag sort des Arbeitstage, le week-end saisi se dit à part ; AUS : la règle d'hier", () => {
    const b = { ...bericht("buero"), tage: [
      { datum: "2026-11-16", status: "feiertag", eintraege: [] },
      ...["2026-11-17", "2026-11-18"].map((datum) => ({ datum, status: "urlaub", eintraege: [] })),
      ...["2026-11-19", "2026-11-20"].map((datum) => ({ datum, status: "buero", von: "08:00", bis: "16:30", eintraege: [{ thema_id: "t-1", erledigt: "x" }] })),
      { datum: "2026-11-21", status: "bereitschaft", von: "10:00", bis: "13:30", eintraege: [{ thema_id: "t-1", erledigt: "Rückfragen" }] },
    ] };
    karte(AN);
    const an = renderToStaticMarkup(<KwLeiste bericht={b} datum="2026-11-18" heute={HEUTE} onTagOeffnen={() => {}} />);
    expect(an).toContain('aria-label="KW 47: 4 von 4 Arbeitstagen erfasst · + 1 am Wochenende oder Feiertag · 20,5 Std."');
    expect(an).toContain(">4 / 4 Tage<");
    expect(an).toContain('<span aria-hidden="true">+ 1 am Wochenende oder Feiertag</span>');
    karte({ [M]: "an" });
    const aus = renderToStaticMarkup(<KwLeiste bericht={b} datum="2026-11-18" heute={HEUTE} onTagOeffnen={() => {}} />);
    expect(aus).toContain('aria-label="KW 47: 4 von 5 Arbeitstagen erfasst · 20,5 Std."');
    expect(aus).not.toContain("am Wochenende oder Feiertag");
  });
  it("le TagEditor ne reçoit onLokal que sous la clé design (AUS : aucune prop neuve)", () => {
    const quelle = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/MeinTagesbericht.jsx"), "utf8");
    expect(quelle).toContain("const lokalProp = designFrueh ? { onLokal: setLokal } : {};");
  });
});

describe("B · le week-end s'ouvre, s'écrit, reste facultatif", () => {
  const SA = "2026-11-21", SO = "2026-11-22";
  it("la démo écrit un samedi (statut, heures, texte) — aucune garde de jour de semaine", () => {
    const s = demoSpeicherErstellen({ heute: HEUTE });
    const alt = (s.lesen({ von: SA, bis: SA }).tage || []).find((x) => x.datum === SA);
    const r = s.tagSchreiben({ version: alt ? alt.version : null, datum: SA, tag: { status: "bereitschaft", von: "10:00", bis: "13:30",
      eintraege: [{ thema_id: DEMO_THEMEN.rueckfragen, erledigt: "Demo: zwei Rückfragen geklärt", geplant: null, zielbezug: null }] } });
    expect(r && r.fehler).toBeFalsy();
    const t = s.lesen({ von: SA, bis: SA }).tage.find((x) => x.datum === SA);
    expect(t.status).toBe("bereitschaft");
    expect(tagErfasst(t)).toBe(true);
  });
  it("le serveur : la dernière tagesbericht_tag_schreiben n'a aucune garde de jour de semaine (isodow / dow)", () => {
    const dir = path.join(process.cwd(), "supabase/migrations");
    // n°66 (C3 NP-1220) : une migration dont le NOM est de la paie n'est jamais lue (exclue par le nom AVANT la lecture, comptée : 83 depuis 20261224003700_lohn_freigegeben_frage_1224, 20261224000600_lohn_auszahlung_1224 et 20261223638000_dossier_lohn_einmal_1223, qui ne touchent pas tagesbericht_tag_schreiben).
    // Limite déclarée : « la dernière » s'entend hors migrations de paie.
    const alleSql = fs.readdirSync(dir).filter((f) => f.endsWith(".sql"));
    const ohneLohn = alleSql.filter((f) => !/lohn/i.test(f));
    expect(alleSql.length - ohneLohn.length, "migrations de paie exclues par le nom (limite déclarée, n°66)").toBe(92);   // + 1 : 20261226010500_lohnkosten_ein_monat_nach_dem_anderen_1226 (FONCTIONS-1 ; ne nomme pas tagesbericht_tag_schreiben)   // + 2 : 20261224019900 et 20261224020000 (Planung und Lohn : fragen ist der Standard ; elles ne nomment pas tagesbericht_tag_schreiben)   // + 1 : 20261224017000_mein_feiertagslohn_1225 (MA-3, son propre Feiertagszuschlag)   // + 3 : Zug 43   // + 1 : 20261224011300_material_lohnabzug_1224 (A4, retenue du Material : ses propres tables et portes, rien de ce que cet essai cherche)   // + 1 : 20261224003700_lohn_freigegeben_frage_1224 (A6 : une question oui ou non, lecture seule) ; + 1 : 20261224000600_lohn_auszahlung_1224 (« Lohn bezahlt ») ; + 1 : 20261223638000_dossier_lohn_einmal_1223 (SRV2) : elle crée netz_teile_lohn_schritt_1223 et rien de ce que cet essai cherche (24.12 : 520400 sort de la tête, ordre du Chef)
    const mit = ohneLohn.sort()
      .filter((f) => /create or replace function public\.tagesbericht_tag_schreiben\(/.test(fs.readFileSync(path.join(dir, f), "utf8")));
    const letzte = fs.readFileSync(path.join(dir, mit.at(-1)), "utf8");
    const a = letzte.indexOf("create or replace function public.tagesbericht_tag_schreiben(");
    const koerper = letzte.slice(a, letzte.indexOf("$$;", a));
    expect(koerper.length).toBeGreaterThan(1000);
    expect(koerper).not.toMatch(/isodow|\bdow\b|wochenende/i);
  });
  it("facultatif : jamais dans le Soll, jamais « offen » ; saisi, il compte à part (wochenende) avec ses heures", () => {
    expect(sollTage(SA, SO, { heute: HEUTE, zuordnungen: ZUORDNUNG })).toEqual([]);
    expect(tagStatusKlasse(null, SA, null, HEUTE, { zuordnungen: ZUORDNUNG })).toBe("we");
    const tage = [{ datum: SA, status: "bereitschaft", von: "10:00", bis: "13:30", eintraege: [{ thema_id: "t-1", erledigt: "Rückfragen" }] }];
    const k = periodenKennzahlen(tage, "2026-11-16", SO, { heute: HEUTE, zuordnungen: ZUORDNUNG });
    expect(k.soll).toBe(5);
    expect(k.wochenende).toBe(1);
    expect(k.offeneTage).not.toContain(SA);
    expect(k.offeneTage).not.toContain(SO);
    expect(k.stunden).toBe(3.5);
    expect(tagStatusKlasse(tage[0], SA, null, HEUTE, { zuordnungen: ZUORDNUNG })).toBe("erfasst");
  });
  it("« Diese Woche » : le samedi saisi dit « erfasst » avec ses heures (+ 1 am Wochenende) ; le dimanche vide « frei »", () => {
    const b = { ...bericht("buero"), tage: [{ datum: SA, status: "bereitschaft", von: "10:00", bis: "13:30", eintraege: [{ thema_id: "t-1", erledigt: "Rückfragen" }] }] };
    const { tage, summe } = wocheAnsicht(b, "2026-11-20", HEUTE);
    expect(tage[5]).toMatchObject({ datum: SA, status: "bereitschaft", zustand: "erfasst", stunden: 3.5, wochenende: true });
    expect(tage[6]).toMatchObject({ datum: SO, zustand: "frei" });
    expect(summe.zusaetzlich).toBe(1);
    const h = renderToStaticMarkup(<MiniWoche bericht={b} datum="2026-11-20" heute={HEUTE} onTagOeffnen={() => {}} />);
    const sa = h.slice(h.indexOf(`data-datum="${SA}"`), h.indexOf("</button>", h.indexOf(`data-datum="${SA}"`)));
    expect(sa).toContain("erfasst");
    expect(sa).toContain("3,5 Std.");
    expect(h).toContain("+ 1 am Wochenende oder Feiertag");
  });
  it("cliquable partout : Sa et So sont des boutons sans disabled (Diese Woche, KW), la navigation ‹ › passe par eux", () => {
    karte(AN);
    const h = renderToStaticMarkup(<MiniWoche bericht={bericht("buero")} datum={HEUTE} heute={HEUTE} onTagOeffnen={() => {}} />);
    for (const d of ["2026-11-28", "2026-11-29"]) {
      const tag = h.match(new RegExp(`<button[^>]*data-datum="${d}"[^>]*>`))[0];
      expect(tag).not.toMatch(/disabled|aria-disabled/);
    }
    const kw = renderToStaticMarkup(<KwLeiste bericht={bericht("buero")} datum={HEUTE} heute={HEUTE} onTagOeffnen={() => {}} />);
    for (const d of ["2026-11-28", "2026-11-29"]) expect(kw.match(new RegExp(`<button[^>]*data-datum="${d}"[^>]*>`))[0]).not.toMatch(/disabled/);
    // la vue Tag d'un samedi passé : les zones de saisie s'ouvrent (clé AN), comme un jour de semaine
    D.speicher = demoSpeicherErstellen({ heute: HEUTE });
    D.bericht = bericht("buero");
    const sa = renderToStaticMarkup(<MeinTagesbericht heute={HEUTE} ansicht="tag" datum="2026-11-21" />);
    expect(tagTeil(sa)).toContain("Samstag");
    expect(tagTeil(sa)).toContain("tb-funktion");
    expect(sa).toContain('aria-label="Vorheriger Tag"');
  });
});

describe("KW48 et la démo : sept jours, rien d'inventé", () => {
  it("la semaine du banc", () => { expect(wocheAnsicht(bericht("buero"), HEUTE, HEUTE).tage.map((t) => t.datum)).toEqual(KW48); });
});
