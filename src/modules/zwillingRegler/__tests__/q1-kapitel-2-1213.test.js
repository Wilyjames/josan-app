// ============================================================
//  Q1 (13.12.2026) — CONTRE-AUDIT DU CONCEPT, CHAPITRE 2 « LE REGELKREIS » (lignes #13 à #24 du tableau).
//  Chaque ligne du concept ↦ une preuve EXÉCUTÉE ici, sur les vrais modules et leurs fonctions pures. Ce qui manque
//  n'est PAS testé ici (aucun test ne fige un manque) : il est décrit dans le rapport du contre-audit.
//  Les preuves serveur (PGlite) sont celles des bancs existants, relancés à côté de celui-ci :
//   · leitstand/__tests__/leitstand-voll-1213-pglite.test.js › ④ garde du Soll (#21)
//   · __tests__/concept-reste-1213-pglite.test.js › ⑥ R2 — Sperrpause et Panne suivies (#18)
//   · zwillingZustand/__tests__/ausfall-1213-pglite.test.js (blocs b/c du miroir neutralisés, #19)
//  Monde inventé, aucune personne réelle, aucune donnée de paie, aucune donnée de santé.
// ============================================================
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { leererTag } from "../../../lib/woche.js";
import { GLIEDER } from "../stundenKette.js";
import { wocheMessenVoll, ketteVoll, sollJeGliederVoll, profilSollAusGesamt } from "../leitstand/kette.js";
import { profilZieleVoll, HEBEL } from "../leitstand/ziele.js";
import { ausnahmen, zustandKacheln } from "../leitstand/ausnahmen.js";
import { leitstandPorten, refusText } from "../leitstand/laden.js";
import { kettenZieleRechnen } from "../etape7/KettenZiele.jsx";
import { PROFIL_REGELKREISE } from "../etape4/profilRegelkreis.js";
import { feu, ketteAmpel, lueckenTrend } from "../conceptReste/ampel.js";
import { totzeitMessen, TOTZEIT_SCHLEIFEN } from "../conceptReste/totzeit.js";
import { reglerZielZeile } from "../conceptReste/reglerZiele.js";
import { planSchichten } from "../conceptReste/plan.js";
import { STOERUNGEN, stoerungMelden } from "../conceptReste/reglerReste.js";
import { REGEL_ANKER } from "../anker.js";
import { lvBisEnde, lvMitSchaetzung } from "../etape6/vorausblick.js";
import { projektIst } from "../../projekte/logic.js";
import { WEEKS, LN_STATE, DURCH_STATE, JETZT } from "./fixtures/conceptReste.js";

const KATALOG = JSON.parse(fs.readFileSync("docs/ZWILLING-1213/KATALOG-1213.json", "utf8"));
const BY = new Map(KATALOG.map((z) => [z.id, z]));

// Une semaine inventée (même forme que leitstand-voll-1213.test.js) : deux personnes, lundi et mardi, 8 h.
function woche() {
  const tage = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`sid-${i}`) }));
  tage[0].uhrzeit = "06:00-14:00"; tage[1].uhrzeit = "06:00-14:00";
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" }, 1: { gemeldet: n, funktion: "150" } } }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "", "", ""], days: tage, pers }] };
}
const PROJEKT = {
  id: "p1", titel: "Projekt Erfunden", baustellen: ["Baustelle A"],
  zeitraum: { von: "2026-12-07", bis: "2026-12-18" },
  lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz Sicherungsaufsicht", mengeLV: 100 }], abrufe: [] }],
};

describe("Audit A · Chapitre 2 — Le Regelkreis", () => {
  it("#13 · § 2 — Soll : fixé sur la page Regler, par boucle (maillons 2–7) ; le Soll des profils en descend", async () => {
    // L'onglet « Ziele » du Regler : un objectif par maillon de la chaîne (2..7), chacun avec son Soll.
    const r = kettenZieleRechnen({ weeks: WEEKS, lnState: LN_STATE, soll: { soll: [{ ziel: "glied:3", wert: 0.9, einheit: "anteil", art: "ersetzt" }] } }, "2026-12-13");
    expect(r.ziele.map((z) => z.nr)).toEqual([2, 3, 4, 5, 6, 7]);
    expect(r.ziele.every((z) => z.soll && Number.isFinite(z.soll.wert))).toBe(true);
    expect(r.ziele.find((z) => z.nr === 3).soll).toMatchObject({ wert: 0.9, quelle: "leitung" });
    // La porte du Leitstand (clé zwilling:leitstand_voll_1213) écrit par la garde serveur, maillon par maillon.
    const appels = [];
    const P = leitstandPorten(async (name, args) => { appels.push([name, args]); throw Object.assign(new Error("x"), { code: "23514" }); });
    const x = await P.sollSetzen({ ziel: "glied:6", geste: "ersetzen", wert: 0.9, einheit: "anteil" });
    expect(appels[0][0]).toBe("zwilling_leitstand_soll_setzen");
    expect(appels[0][1]).toMatchObject({ p_ziel: "glied:6", p_wert: 0.9 });
    expect(x).toMatchObject({ fehler: true, code: "23514" });
    // Les objectifs des boucles de profil (ch. 11) sont affichés au Regler, préremplis, sans saisie propre.
    const z = reglerZielZeile("einsatzleiter");
    expect(z.ziele.length).toBeGreaterThan(0);
    expect(z.ziele.every((y) => y.herkunft === "Startwert Kap. 11")).toBe(true);
  });

  it("#14 · § 2 — Ist : calculé depuis les données des modules, sans saisie (plan, Bestätigung, constat, LN, Freigabe, Abrufe)", () => {
    const w = woche();
    const sid = w.blocks[0].days[0].sid;
    const m = wocheMessenVoll(w, { lnState: {}, istState: {}, projekte: [], bis: "2026-12-13" });
    const g = m.jeProjekt["Baustelle A"].glieder;
    expect(g[1].stunden).toBeCloseTo(30, 5);   // 2 personnes × 2 jours × 7,5 h nettes (pause déduite), lues dans le Wochenplan
    expect(g[2].stunden).toBeCloseTo(30, 5);
    expect(g[5].quelle).toBe("Leistungsnachweise");
    expect(g[6].quelle).toMatch(/Freigabe/);
    expect(m.einsaetze).toHaveLength(4);
    // Sans lecture du magasin LN / Ist : le maillon n'est pas « 0 », il n'existe pas (« nicht gemessen »).
    const ohne = wocheMessenVoll(w, { projekte: [], bis: "2026-12-13" });
    expect(ohne.jeProjekt["Baustelle A"].glieder[5]).toBeUndefined();
    expect(ohne.jeProjekt["Baustelle A"].glieder[6]).toBeUndefined();
    void sid;
  });

  it("#15 · § 2 — Écart : Soll moins Ist, en feu vert / orange / rouge, avec tendance et prévision « geschätzt »", () => {
    expect(feu(0.97, 0.97)).toBe("gruen");
    expect(feu(0.94, 0.97)).toBe("orange");
    expect(feu(0.80, 0.97)).toBe("rot");
    const k = { glieder: [{ nr: 1, gemessen: true, wirksam: 100 }, { nr: 2, gemessen: true, wirksam: 99 }, { nr: 3, gemessen: false, wirksam: null }] };
    const a = ketteAmpel(k, { 2: { wert: 0.95 }, 3: { wert: 0.9 } });
    expect(a[2]).toMatchObject({ anteil: 0.99, feu: "gruen" });
    expect(a[3].feu).toBeNull();   // non mesuré : pas de feu
    const t = lueckenTrend(WEEKS, { lnState: LN_STATE, bis: "2026-12-31" });
    expect(t.werte).toHaveLength(2);
    expect(["steigt", "faellt", "gleich"]).toContain(t.tendenz);
    expect(t.prognose).toBeGreaterThanOrEqual(0); expect(t.prognose).toBeLessThanOrEqual(1);
    expect(t.geschaetzt).toBe(true);
  });

  it("#16 · § 2 — Régulateur : classe les écarts (par heures en jeu) et calcule 2–3 options par écart", () => {
    const ein = [{ e: { name: "P" }, sid: "s1", iso: "2026-12-14", stunden: 20, baustelle: "B", geplant: true }];
    const a = ausnahmen([
      { id: "1", regel: "kraftstoff_offen", text: "Kraftstoff", aktion: { view: "fuel" } },
      { id: "2", regel: "schicht_unbestaetigt", text: "Unbestätigt", sid: "s1", aktion: { view: "unbest" } },
      { id: "3", regel: "lv_alarm", text: "LV", aktion: { view: "projekte" } },
    ], { einsaetze: ein });
    expect(a[0]).toMatchObject({ regel: "schicht_unbestaetigt", stunden: 20, stundenArt: "plan" });
    for (const x of a) {
      expect(x.optionen.length).toBeGreaterThanOrEqual(2); expect(x.optionen.length).toBeLessThanOrEqual(3);
      expect(x.optionen.every((o) => typeof o.view === "string" && o.view)).toBe(true);
    }
    // Pour chaque profil, la boucle classe ses écarts : 3 actions au plus, triées par heures.
    const k = { gelesen: true, stumm: [], aufgaben: [
      { id: "a", regel: "schicht_unbestaetigt", text: "x", stunden: 4 },
      { id: "b", regel: "schicht_problem", text: "y", stunden: 16 },
      { id: "c", regel: "abwesenheit_offen", text: "z", stunden: 8 },
      { id: "d", regel: "schicht_problem", text: "w", stunden: 1 },
    ] };
    const r = profilZieleVoll("einsatzleiter", k, { heute: "2026-12-13" });
    expect(r.aktionen.map((x) => x.id)).toEqual(["b", "c", "a"]);
  });

  it("#17 · § 2 — Actionneurs : les règles de la file et les leviers renvoient à des lignes réelles du catalogue (1535)", () => {
    expect(KATALOG).toHaveLength(1535);
    const regeln = Object.values(REGEL_ANKER);
    expect(regeln.length).toBeGreaterThanOrEqual(46);
    for (const r of regeln) expect(BY.has(r.id), r.id).toBe(true);
    const hebel = Object.values(HEBEL).flat().filter((h) => h.katalog);
    for (const h of hebel) expect(BY.has(h.katalog), h.text).toBe(true);
    // Mesuré (pas une exigence, voir le rapport #17) : 46 règles + 62 leviers = 99 lignes ; tous rattachements de
    // anker.js confondus (règles, modèles d'Ablauf, chaînes, cloches, événements) : 295 lignes distinctes sur 1535.
    const erreichbar = new Set([...regeln.map((r) => r.id), ...hebel.map((h) => h.katalog)]);
    expect(erreichbar.size).toBe(99);
    const src = fs.readFileSync("src/modules/zwillingRegler/anker.js", "utf8");
    const angebunden = new Set([...src.matchAll(/"([0-9a-f]{10})"/g)].map((m) => m[1]).filter((id) => BY.has(id)));
    expect(angebunden.size).toBe(295);
  });

  it("#18 · § 2 — Perturbations : Sperrpause et Panne se signalent au Zwilling (porte d'événement), objet référencé", async () => {
    expect(Object.keys(STOERUNGEN).sort()).toEqual(["panne", "sicherheitsrisiko", "sperrpause"]);   // Z1 AUTO-VERW (14.12) : + Sicherheitsrisiko (concept §12), seulement clés autopilot AN
    const gesendet = [];
    const melden = async (e) => { gesendet.push(e); return { ok: true }; };
    expect(await stoerungMelden("sperrpause", "KW50 b0 d1", { melden, an: () => true })).toEqual({ ok: true });
    expect(gesendet[0]).toMatchObject({ art: "sperrpause", objektArt: "schicht", objektRef: "KW50-b0-d1", titel: "Sperrpause entfällt" });
    expect(await stoerungMelden("panne", "FZ-1", { melden, an: () => true })).toEqual({ ok: true });
    expect(gesendet[1]).toMatchObject({ art: "panne", objektArt: "fahrzeug" });
    expect(await stoerungMelden("sperrpause", "x", { melden, an: () => false })).toBeNull();   // clé éteinte : rien
    expect(await stoerungMelden("krankmeldung", "x", { melden, an: () => true })).toBeNull();  // pas par cette porte
    // Nachweis qui expire : le miroir serveur des événements le porte (migration 050000, art nachweis_ablauf).
    expect(fs.readFileSync("supabase/migrations/20261213050000_zwilling_ein_zustand.sql", "utf8")).toMatch(/Nachweis läuft ab/);
  });

  it("#19 · § 2 — Anticipation Krankmeldung : HORS PORTÉE vérifié — le bloc maladie du miroir est neutralisé (`if false`)", () => {
    const sql = fs.readFileSync("supabase/migrations/20261213050000_zwilling_ein_zustand.sql", "utf8");
    const i = sql.indexOf("-- b) Krankmeldung");
    expect(i).toBeGreaterThan(0);
    const block = sql.slice(i, sql.indexOf("-- c) Arbeitsunfall", i));
    expect(block).toMatch(/rechte:gesundheit_lesen_katalog_1122/);
    expect(block).toMatch(/if false and to_regclass\('public\.antraege_kv_eintraege'\)/);
  });

  it("#20 · § 2 — Observateur : ce qui existe — l'Ist du projet se lit dans le plan sans LN, la prévision LV est marquée « geschätzt »", () => {
    const ist = projektIst({ weeks: [woche()], projekt: PROJEKT, katalogKunde: {} });
    expect(ist.gesamtStunden).toBeCloseTo(30, 5);   // depuis le plan, aucun LN déposé
    const lv = lvMitSchaetzung(lvBisEnde({ meldungen: [
      { id: "lv:p1:l1:prognose:chefin", titel: "Prognose", text: "", prioritaet: "info" },
      { id: "lv:p1:l2:jetzt:chefin", titel: "Alarm", text: "", prioritaet: "wichtig" },
    ] }));
    expect(lv.alarme.find((a) => a.id === "lv:p1:l1:prognose").geschaetzt).toBe(true);
    expect(lv.alarme.find((a) => a.id === "lv:p1:l2:jetzt").geschaetzt).toBe(false);
    expect(lvBisEnde(null).stand).toBe("nicht_gemessen");
  });

  it("#21 · § 2 — Pas d'objectif sans mesure : au Leitstand, un maillon sans mesure n'a pas de Soll saisissable ; sans source, l'objectif reste « noch nicht messbar »", () => {
    const gemessen = new Set([2, 3]);
    const s = sollJeGliederVoll([], {}, { gemessen });
    expect(s[3].messbar).toBe(true);
    expect(s[6].messbar).toBe(false);   // le bouton du Leitstand est désactivé sur ce drapeau (banc -schirm)
    expect(refusText({ code: "23514" })).toMatch(/nicht gemessen/);
    const r = profilZieleVoll("lohn", { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-13" });
    const au = r.ziele.find((z) => z.id === "au_3t");
    expect(au.stand).toBe("nicht_messbar");
    expect(au.grund).toMatch(/Gesundheitsdaten/);
    expect(r.alleWahr).toBe(false);   // jamais « Alles erledigt » avec un objectif non mesuré
  });

  it("#22 · § 2 — Pas d'objectif sans levier : chaque boucle de profil (15) a au moins un levier relié à une ligne du catalogue qui va à ce profil", () => {
    const profile = Object.keys(PROFIL_REGELKREISE);
    expect(profile.length).toBe(15);
    for (const p of profile) {
      const h = (HEBEL[p] || []).filter((x) => x.katalog && BY.has(x.katalog));
      expect(h.length, p).toBeGreaterThanOrEqual(1);
      expect(h.some((x) => (BY.get(x.katalog).v || []).includes(p)), p).toBe(true);
    }
    const r = profilZieleVoll("lnb", { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-13" });
    expect(r.hebel.length).toBeGreaterThanOrEqual(1);
  });

  it("#23 · § 2 — Temps mort mesuré pour chaque boucle (Schicht, LN, Rücklauf) ; au-delà du seuil, la boucle s'appuie sur l'observateur", () => {
    expect(TOTZEIT_SCHLEIFEN.map((b) => b.key)).toEqual(["durchfuehrung", "ln", "ruecklauf"]);
    const S = planSchichten(WEEKS, { lnState: LN_STATE, durchState: DURCH_STATE });
    const tz = totzeitMessen(S, { jetzt: new Date(JETZT) });
    const t = (k) => tz.find((x) => x.key === k);
    expect(t("durchfuehrung")).toMatchObject({ gemessen: true, n: 2, medianH: 11, beobachter: true });
    expect(t("ln")).toMatchObject({ gemessen: true, n: 3, medianH: 43 });
    expect(t("ruecklauf")).toMatchObject({ gemessen: true, n: 2, medianH: 24 });
    // Rattaché à la boucle du profil qui tient le maillon (matrice du Regler).
    expect(reglerZielZeile("lnb", { totzeit: tz }).totzeit.map((x) => x.key)).toEqual(["ln", "ruecklauf"]);
    expect(reglerZielZeile("einsatzleiter", { totzeit: tz }).totzeit.map((x) => x.key)).toEqual(["durchfuehrung"]);
    // Source non lue : « nicht gemessen », jamais 0.
    expect(totzeitMessen(S, { jetzt: new Date(JETZT), gelesen: { durch: false, ln: false } }).every((b) => !b.gemessen && b.medianH === null)).toBe(true);
  });

  it("#24 · § 2 — Le goulot : ce qui existe — le maillon qui perd le plus d'heures est nommé « Engpass » (tuile) et pèse le plus", () => {
    const { kette } = ketteVoll(WEEKS, { lnState: LN_STATE, bis: "2026-12-13" });
    const max = Math.max(...kette.glieder.map((g) => g.verlust || 0));
    expect(max).toBeGreaterThan(0);
    expect(kette.glieder[kette.engpass - 1].verlust).toBe(max);
    const t = zustandKacheln({ kette, bed: [], aus: [] }).find((x) => x.key === "engpass");
    expect(t.wert).toBe(GLIEDER[kette.engpass - 1].label);
    const soll = sollJeGliederVoll([], {}, {});
    const pr = profilSollAusGesamt(kette, soll, []);
    const schwerste = Object.entries(pr).sort((a, b) => b[1].gewicht - a[1].gewicht)[0][0];
    expect(schwerste).toBe(GLIEDER[kette.engpass - 1].profil);
  });
});
