// ============================================================
//  Q1 (13.12.2026) — CONTRE-AUDIT DU CONCEPT, CHAPITRE 1 « L'idée en une page », lignes #1 à #12 du tableau.
//  Chaque ligne du concept ↦ une preuve EXÉCUTÉE ici, sur les vrais modules (fonctions pures, catalogue réel, migration
//  réelle). Ce banc n'affirme que ce qui EXISTE ; ce qui manque est nommé dans le rapport du contre-audit, pas figé ici.
//  Clés allumées seulement par les bancs : zwilling:* du lot (jamais une clé interdite).
//  Monde inventé, aucune personne réelle, aucune donnée de paie, aucun montant, aucune donnée de santé.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

import { leererTag, setDurchfuehrung } from "../../../lib/woche.js";
import { namensSchluessel } from "../../../lib/format.js";
import { DROLE_LABEL, ansichtenVon } from "../../../lib/roles.js";
import { ketteRechnen, ketteSumme, GLIEDER, BEDINGUNGEN, STARTWERTE } from "../stundenKette.js";
import { projektSoll, wocheMessenVoll, verlusteJeGlied, anteileAusHistorie, sollJeGliederVoll, profilSollAusGesamt } from "../leitstand/kette.js";
import { ausnahmen, zustandKacheln, OPTIONEN } from "../leitstand/ausnahmen.js";
import { fristenSetzen, fristWirkt, FRISTEN_KATALOG } from "../leitstand/fristenWirken.js";
import { LEITSTAND_SCHALTER, FRISTEN_SCHALTER } from "../leitstand/schalter.js";
import { GLIED_PARAMETER } from "../leitstand/ReglerVoll.jsx";
import { PROFIL_REGELKREISE } from "../etape4/profilRegelkreis.js";
import { MODUL_KARTE } from "../etape5/modulKarte.js";
import { bandStand } from "../etape5/gesten.js";
import { satzStand } from "../verhalten/register.js";
import { verteilungStandSetzen, verteilungStand, verteilungAbonnieren, katalogProfileFuerRegel, profileDerZeile, BUERO_PROFILE } from "../stand.js";
import { REGEL_ANKER, MODELL_ANKER, KETTEN_ANKER, GLOCKE_ANKER, glockeZeile } from "../anker.js";
import { glockenUmleiten } from "../ueberall.js";
import { ZUSTAND_SCHALTER, zustandSetzen, zustandAbonnieren, zustandVersion, MELDEN_MS } from "../../zwillingZustand/zustand.js";
import { LESEN_MS } from "../../zwillingZustand/laden.js";
import { planAenderungEreignis, planGesendetMelden } from "../../zwillingZustand/planAenderung.js";
import { SINNE_SCHALTER, sinneAn, plausibilitaetKonstate, materialKonstate, unterkunftKonstate, lohnPruefKonstate, _bruckeZuruecksetzen } from "../../zwillingZustand/assistenten.js";
import { handDeckt, handVermerk, dauerauftragHand, HAND_NOETIG_SAMMEL, HAND_NOETIG_ALLEIN, EINE_HAND_SCHALTER } from "../../../lib/ketten/eineHand.js";

schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])));
beforeEach(() => { KARTE.an = new Set(); verteilungStandSetzen(null); zustandSetzen(null); fristenSetzen(null); _bruckeZuruecksetzen(); });

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const KATALOG = JSON.parse(lies("docs/ZWILLING-1213/KATALOG-1213.json"));
const IDS = new Set(KATALOG.map((z) => z.id));
const BY = new Map(KATALOG.map((z) => [z.id, z]));
const ALLE_VIEWS = new Set(Object.keys(DROLE_LABEL).flatMap((d) => ansichtenVon(d)));

/** Tous les fichiers source (hors bancs) sous un dossier. */
function quellen(dir) {
  const out = [];
  for (const e of fs.readdirSync(path.join(process.cwd(), dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "browser") out.push(...quellen(p)); }
    else if (/\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(p);
  }
  return out;
}

// Le monde de la chaîne complète (repris du banc leitstand-voll-1213, données inventées).
function woche() {
  const tage = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`sid-${i}`) }));
  tage[0].uhrzeit = "06:00-14:00"; tage[1].uhrzeit = "06:00-14:00";
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" }, 1: { gemeldet: n, funktion: "150" } } }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "", "", ""], days: tage, pers }] };
}
const PROJEKT = {
  id: "p1", titel: "Projekt Erfunden", baustellen: ["Baustelle A"], nachtragModell: true,
  zeitraum: { von: "2026-12-07", bis: "2026-12-18" },
  lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz Sicherungsaufsicht", mengeLV: 100 }],
    abrufe: [{ datum: "2026-12-08", mengen: { "01.01.0010": 6 } }] }],
};
function volleMessung() {
  setDurchfuehrung({ [`KW50-erfunden_${namensSchluessel("Person A (erfunden)")}`]: { schichten: { "b0:t0:p0": { st: "durchgefuehrt" }, "b0:t1:p0": { st: "durchgefuehrt" } } } });
  try {
    const ist = { "KW50-erfunden_0_0_0": { st: "ok", von: "06:00", bis: "14:00" }, "KW50-erfunden_0_1_0": { st: "offen" } };
    return wocheMessenVoll(woche(), { bis: "2026-12-13", projekte: [PROJEKT], istState: ist,
      lnState: { "KW50-erfunden|0|0": { st: "akzeptiert" }, "KW50-erfunden|0|1": { st: "akzeptiert" } } });
  } finally { setDurchfuehrung({}); }
}
const kette = (h) => ketteRechnen({ glieder: Object.fromEntries(h.map((x, i) => [i + 1, { stunden: x }])) });

describe("Audit A · Chapitre 1 — L'idée", () => {
  it("#1 · § 1 — inventaire : 1535 décisions et actions, 91 choix de la propriétaire, posés tels quels en base", () => {
    expect(KATALOG).toHaveLength(1535);
    expect(KATALOG.filter((z) => z.eig === true)).toHaveLength(91);
    expect(IDS.size).toBe(1535);
    const mig = lies("supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql");
    const roh = mig.split("$katalog$")[1];
    const inMig = JSON.parse(roh);
    expect(inMig).toHaveLength(1535);
    expect(new Set(inMig.map((z) => z.id))).toEqual(IDS);
    expect(inMig.filter((z) => z.eig === true).map((z) => z.id).sort()).toEqual(KATALOG.filter((z) => z.eig).map((z) => z.id).sort());
    for (const z of inMig) expect(z.v, z.id).toEqual(BY.get(z.id).v);   // les destinataires de la ligne, à l'identique
    expect(mig).toMatch(/case when coalesce\(\(z ->> 'eig'\)::boolean, false\) then 'inhaberin' else 'vorschlag' end/);
    expect(mig).toMatch(/on conflict \(id\) do nothing/);   // une ligne déjà réglée n'est jamais réécrite
  });

  it("#2 · § 1 — rien hors de l'app : aucun appel externe dans le Zwilling ; Lexoffice seulement chez Kraftstoff", () => {
    const dateien = [...quellen("src/modules/zwillingRegler"), ...quellen("src/modules/zwillingZustand"), "src/lib/ketten/eineHand.js"];
    expect(dateien.length).toBeGreaterThan(50);
    for (const f of dateien) {
      const s = lies(f);
      expect(/https?:\/\//.test(s), f).toBe(false);
      expect(/\bfetch\(|XMLHttpRequest|new WebSocket\(/.test(s), f).toBe(false);
    }
    const lex = KATALOG.filter((z) => /lexoffice/i.test(`${z.e} ${z.fr || ""} ${z.h || ""}`));
    expect(lex.length).toBeGreaterThan(0);
    expect([...new Set(lex.map((z) => z.m))]).toEqual(["kraftstoff"]);
    const rollen = Object.entries(PROFIL_REGELKREISE).filter(([, d]) => /lexoffice/i.test(d.rolle)).map(([p]) => p);
    expect(rollen).toEqual(["kraftstoff"]);
  });

  it("#3 · § 1 — régulateur : Soll, Ist, écart, leviers ; l'écart fermé ne laisse ni Lücke ni exception ; agir selon le niveau", () => {
    // Ist mesuré (maillons 1–5), Soll déduit sans saisie, écart et goulot
    const k = kette([100, 100, 90, 90, 80]);
    expect(k.luecke).toBe(20);
    expect(k.engpass).toBe(3);
    const soll = sollJeGliederVoll([], {}, { gemessen: new Set([1, 2, 3, 4, 5]) });
    expect(soll[4]).toMatchObject({ wert: STARTWERTE[4], quelle: "start" });
    const p = profilSollAusGesamt(k, soll);
    expect(p.einsatzleiter.soll_h).toBeCloseTo(97, 1);   // Soll(4) × maillon 1
    expect(p.einsatzleiter.ist_h).toBe(90);              // Ist < Soll : écart du profil
    // le régulateur propose des leviers réels (des vues de l'app), un fait sans porte n'est pas montré
    const faelle = [{ id: "f1", regel: "schicht_unbestaetigt", text: "Schicht nicht bestätigt", aktion: { view: "unbest" } }, { id: "f2", regel: "ohne_tuer", text: "x" }];
    const aus = ausnahmen(faelle);
    expect(aus).toHaveLength(1);
    expect(aus[0].optionen[0]).toMatchObject({ text: "Jetzt lösen", view: "unbest" });
    expect(aus[0].optionen.length).toBeGreaterThanOrEqual(2);
    for (const o of aus[0].optionen) expect(ALLE_VIEWS.has(o.view), o.view).toBe(true);
    const offen = zustandKacheln({ kette: k, bed: [], aus });
    expect(offen.find((x) => x.key === "luecke")).toMatchObject({ wert: 20, ton: "gefahr" });
    // l'écart a disparu : plus de Lücke, plus d'exception
    const zu = kette([100, 100, 100, 100, 100]);
    expect(zu.luecke).toBe(0);
    const ruhig = zustandKacheln({ kette: zu, bed: [], aus: ausnahmen([]) });
    expect(ruhig.map((x) => x.ton)).toEqual(["ok", "ok", "ok", "ok"]);
    // agir : l'échelle d'autonomie du catalogue (3 = exécute après accord, 4 = seul)
    const def = { code: "abwesenheit" };
    const hand = (stufe) => ({ an: true, kette: { "abwesenheit#2": { stufe, katalog_id: "x" } }, dauerauftrag: { stufe } });
    expect(HAND_NOETIG_SAMMEL).toBe(3);
    expect(HAND_NOETIG_ALLEIN).toBe(4);
    expect(handDeckt(hand(3), def, { nr: 2 })).toBe(true);
    expect(handDeckt(hand(2), def, { nr: 2 })).toBe(false);
    expect(handVermerk(hand(2), def, { nr: 2 }, false).hand.grund).toMatch(/Wartet auf Ja/);
    expect(dauerauftragHand(hand(4)).darf).toBe(true);
    expect(dauerauftragHand(hand(3)).darf).toBe(false);
    expect(handDeckt(null, def, { nr: 2 })).toBe(false);   // clé éteinte : rien de couvert
    expect(EINE_HAND_SCHALTER).toBe("zwilling:alle_sinne_1213");
  });

  it("#4 · § 1 — une seule boucle : de la commande (enveloppe LV) jusqu'au bilan (Abrufe), sept maillons mesurés", () => {
    expect(GLIEDER.map((g) => g.key)).toEqual(["beauftragt", "geplant", "bestaetigt", "durchgefuehrt", "nachgewiesen", "freigegeben", "bilanz"]);
    const r = volleMessung();
    const m = r.jeProjekt["Projekt Erfunden"];
    expect(m.glieder[1]).toMatchObject({ stunden: 50, geschaetzt: true });   // commande : part de l'enveloppe LV
    expect(m.glieder[7].stunden).toBe(6);                                     // bilan : Abrufe de la semaine
    const k = ketteRechnen(m);
    expect(k.glieder.map((g) => g.gemessen)).toEqual([true, true, true, true, true, true, true]);
    expect(k.vollstaendig).toBe(true);
    expect(Math.abs(k.luecke - (k.basis - k.ende))).toBeLessThan(0.11);       // une seule chaîne, aucune heure perdue de vue
    // plusieurs projets : UNE boucle générale, somme maillon par maillon
    const s = ketteSumme({ A: { glieder: { 1: { stunden: 10 }, 2: { stunden: 8 } } }, B: { glieder: { 1: { stunden: 20 }, 2: { stunden: 20 } } } });
    expect(s.luecke).toBe(2);
    expect(s.glieder[1].jeProjekt).toEqual([{ projekt: "A", verlust: 2 }]);
  });

  it("#5 · § 1 — chaque profil tient un maillon : le Soll du profil descend du Soll général, ses pertes remontent", () => {
    for (const p of BUERO_PROFILE) expect(PROFIL_REGELKREISE[p], p).toBeTruthy();
    const ohne = BUERO_PROFILE.filter((p) => !PROFIL_REGELKREISE[p].glied && !PROFIL_REGELKREISE[p].bedingung);
    expect(ohne.filter((p) => p !== "chefin" && p !== "teamleiter")).toEqual([]);
    expect(PROFIL_REGELKREISE.chefin.regler).toBe(true);   // la Geschäftsführung tient le régulateur
    for (const b of BEDINGUNGEN) expect(BUERO_PROFILE).toContain(b.profil);
    // descente : changer le Soll général change le Soll du profil
    const k = kette([100, 100, 90, 90, 80]);
    const a = profilSollAusGesamt(k, { 2: { wert: 1 }, 3: { wert: 0.97 }, 4: { wert: 0.97 }, 5: { wert: 0.95 } }, [{ profil: "qm", stunden: 6 }]);
    const b = profilSollAusGesamt(k, { 2: { wert: 1 }, 3: { wert: 0.97 }, 4: { wert: 0.9 }, 5: { wert: 0.85 } }, [{ profil: "qm", stunden: 6 }]);
    expect(a.einsatzleiter.soll_h).toBeCloseTo(97, 1);
    expect(b.einsatzleiter.soll_h).toBeCloseTo(90, 1);
    expect(a.lnb.soll_h).toBeCloseTo(95, 1);
    expect(b.lnb.soll_h).toBeCloseTo(85, 1);
    // remontée : chaque perte au profil qui la tient, la condition au sien ; les poids font 1
    expect(a.einsatzleiter.verlust_h).toBe(10);
    expect(a.lnb.verlust_h).toBe(10);
    expect(a.qm.blockiert_h).toBe(6);
    expect(Object.values(a).reduce((s, x) => s + x.gewicht, 0)).toBeCloseTo(1, 2);
    const e = (id, sid, st) => ({ e: { id, name: id }, sid, iso: "2026-12-07", stunden: 8, baustelle: "A", geplant: true, stufen: st });
    const v = verlusteJeGlied(3, [e("a", "s1", { 2: true, 3: false })], [{ regel: "schicht_unbestaetigt", sid: "s1", verantwortlich: "einsatzleiter" }], new Set([1, 2, 3]));
    expect(v.jeProfil.find((x) => x.profil === "einsatzleiter").stunden).toBe(8);
  });

  it("#6 · § 1 — Soll et Ist se déduisent seuls : sans aucune saisie de la Leitung, la boucle tourne", () => {
    // Soll : aucune saisie → valeur de départ ; historique → meilleur gardé ; enveloppe LV → maillon 1 ; saisie → leitung
    const leer = sollJeGliederVoll([], {});
    for (const n of [2, 3, 4, 5, 6, 7]) expect(leer[n], String(n)).toMatchObject({ wert: STARTWERTE[n], quelle: "start" });
    const zeilen = [];
    for (let w = 0; w < 6; w++) { const mo = new Date(Date.UTC(2026, 9, 5 + w * 7)).toISOString().slice(0, 10); zeilen.push({ montag: mo, glied: 1, stunden: 100 }, { montag: mo, glied: 3, stunden: 99 }); }
    expect(sollJeGliederVoll([], anteileAusHistorie(zeilen))[3].quelle).toBe("historie");
    expect(projektSoll(PROJEKT)).toEqual({ stunden: 100, quelle: "lv" });
    expect(sollJeGliederVoll([{ ziel: "glied:3", wert: 0.9, einheit: "anteil", art: "ersetzt" }], {})[3].quelle).toBe("leitung");
    // Ist : seulement le plan, rien saisi → maillons 1–3 mesurés, écart calculé
    const r = wocheMessenVoll(woche(), { bis: "2026-12-13" });
    const k = ketteRechnen(r.jeProjekt["Baustelle A"]);
    expect([0, 1, 2].map((i) => k.glieder[i].gemessen)).toEqual([true, true, true]);
    expect(typeof k.luecke).toBe("number");
    expect(profilSollAusGesamt(k, leer)).toBeTypeOf("object");
  });

  it("#7 · § 1 — présent dans chaque module : chaque vue a sa fiche, la bande est montée sur chaque écran ; les comportements codés seulement « fait »", () => {
    for (const v of ALLE_VIEWS) expect(MODUL_KARTE[v], v).toBeTruthy();
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/<ZwillingModulBand view=\{view\} drole=\{drole\}/);
    const band = Object.entries(MODUL_KARTE).filter(([, m]) => !m.ohneBand).map(([v]) => v);
    expect(band.length).toBeGreaterThanOrEqual(60);
    // la bande d'un écran : état, meilleure action (tri par heures), « Was wäre wenn? »
    const s = bandStand({ profil: "einsatzleiter", view: "unbest", ansichten: ["plan", "unbest"], faelle: [
      { id: "a", ziel: "unbest", schwere: "info", regel: "schicht_unbestaetigt", text: "A", stunden: 4 },
      { id: "b", ziel: "unbest", schwere: "rot", regel: "schicht_unbestaetigt", text: "B", stunden: 16 },
      { id: "c", ziel: "plan", schwere: "rot", regel: "schicht_problem", text: "C" }], verhaltenAn: true });
    expect(s.anzahl).toBe(2);
    expect(s.beste.id).toBe("b");
    expect(s.stunden).toBe(20);
    expect(s.simulator.view).toBe("plan");
    expect(s.geplant).toBe(false);
    // une phrase n'est « fait » que si son comportement est codé ET sa clé allumée
    expect(satzStand("unbest", { an: false })).toBe("geplant");
    expect(satzStand("unbest", { an: true })).toBe("fait");
    expect(satzStand("durchfuehrung", { an: true })).toBe("fait");
    const fait = band.filter((v) => satzStand(v, { an: true }) === "fait");
    expect(fait).toEqual(expect.arrayContaining(["unbest", "durchfuehrung"]));
  });

  it("#8 · § 1 — les organes smart reliés : assistants publient dans la file, Ketten/Dauerauftrag suivent l'échelle du catalogue", () => {
    expect(SINNE_SCHALTER).toBe("zwilling:alle_sinne_1213");
    expect(sinneAn()).toBe(false);
    KARTE.an = new Set([SINNE_SCHALTER, ZUSTAND_SCHALTER]);
    expect(sinneAn()).toBe(true);
    // un organe (Plausibilität Kraftstoff) : constat titulaire, ligne du catalogue réelle, heures en jeu ; ni nom ni montant
    const k = plausibilitaetKonstate({ anfragen: [{ id: "anf-1", status: "offen", name: "Person Erfunden", betragVorschlag: 180, schichtInfo: { datum: "2026-12-15", baustelle: "Baustelle Nord", uhrzeit: "06:00-14:30" } }],
      bewerte: () => ({ stufe: "kritisch" }) });
    expect(k).toHaveLength(1);
    expect(k[0]).toMatchObject({ inhaber: ["kraftstoff"], frist: "2026-12-15", daten: { stunden: 8.5 } });
    expect(IDS.has(k[0].katalog_id)).toBe(true);
    expect(JSON.stringify(k)).not.toMatch(/Person Erfunden|180/);
    const mat = materialKonstate([{ id: "art-1", name: "Warnbake", mindest: 10, verfuegbar: 0 }], "2026-12-13");
    expect(mat.length).toBe(1);
    expect(BUERO_PROFILE).toEqual(expect.arrayContaining(mat[0].inhaber));
    expect(Array.isArray(unterkunftKonstate([{ baustelle: "Baustelle Süd", fehlt: 1, mitBedarf: [{ name: "X", start: "2026-12-15" }] }]))).toBe(true);
    // chaque organe est monté dans son module (hook de publication présent dans l'écran hôte)
    const MONTIERT = {
      "src/modules/kraftstoff/components/LeitstandAnfragen.jsx": /useSinnMelden\("kraftstoff_plausibilitaet"/,
      "src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx": /useSinnMelden\("fahrgemeinschaft_probleme"/,
      "src/modules/material/components/MaterialWaechter.jsx": /useSinnMelden\("material_nachbestell_radar"/,
      "src/modules/unterkunft/components/UnterkunftWaechter.jsx": /sinnAbgleichen\("unterkunft_bedarf"/,
      "src/modules/statistik/components/WirtschaftCockpit.jsx": /useSinnMelden\("statistik_entscheidungen"/,
      "src/modules/notation/components/StellungnahmeBereich.jsx": /useSinnMelden\("notation"/,
      "src/modules/projektierung/components/SchichtProjektierung.jsx": /useSinnMelden\("projektierung_besetzung"/,
      "src/modules/ln/components/LnPruefPanel.jsx": /useAssistentMelden\("ln_pruefscore"/,
      "src/modules/ln/components/LnPostfach.jsx": /useAssistentMelden\("ln_postfach_radar"/,
      "src/lib/ketten/kette.js": /handDeckt\(hand, def, s\)/,
      "src/modules/assistent/dauerauftragServer.js": /mitEinerHand\(r\)/,
      "src/modules/assistent/wissen/quellen-zwilling.js": /zwillingZustand\/laden\.js/,
      "src/modules/einsatzsteuerung/components/PlanungsPanel.jsx": /useZwillingStand/,
    };
    for (const [f, re] of Object.entries(MONTIERT)) expect(re.test(lies(f)), f).toBe(true);
    // Lohn-Prüfassistent : la mise en forme existe ({ code, rôle } seulement) ; voir le rapport pour son raccordement
    const lp = lohnPruefKonstate([{ code: "unbekannt_xyz" }], {});
    expect(lp === null || Array.isArray(lp)).toBe(true);
  });

  it("#9 · § 1 — une règle unique et lisible : la ligne du catalogue décide de la file ET des cloches", () => {
    verteilungStandSetzen({ zeilen: KATALOG.map((z) => ({ id: z.id, v: z.v })), vertreten: [] });
    const stand = verteilungStand();
    // file : chaque règle → exactement les profils de SA ligne
    for (const [regel, a] of Object.entries(REGEL_ANKER)) {
      expect(IDS.has(a.id), regel).toBe(true);
      expect(katalogProfileFuerRegel(regel, stand), regel).toEqual(profileDerZeile(BY.get(a.id).v));
    }
    // cloches : une cloche du bureau part aux profils de sa ligne (même id, même texte)
    const typ = Object.keys(GLOCKE_ANKER).find((t) => {
      const z = glockeZeile(t); if (!z) return false;
      const pr = profileDerZeile(BY.get(z).v).filter((p) => BUERO_PROFILE.includes(p));
      return pr.length >= 2 && !pr.includes("master");
    });
    expect(typ).toBeTruthy();
    const zeile = glockeZeile(typ);
    const profile = profileDerZeile(BY.get(zeile).v).filter((p) => BUERO_PROFILE.includes(p));
    const n = { id: "n-erfunden", typ, an: "dispo:master", text: "Erfunden" };
    const lot = glockenUmleiten([n], { [zeile]: { profile } }, { ersetzen: true });
    expect(lot.map((x) => x.an)).toEqual(profile.map((p) => `dispo:${p}`));
    expect(new Set(lot.map((x) => x.id))).toEqual(new Set(["n-erfunden"]));
    expect(lot.every((x) => x.text === "Erfunden")).toBe(true);
    // tous les rattachements nomment une ligne réelle du catalogue
    const ids = new Set([...Object.values(REGEL_ANKER).map((a) => a.id), ...Object.values(MODELL_ANKER).map((a) => (typeof a === "string" ? a : a.id)),
      ...Object.values(KETTEN_ANKER).map((a) => (typeof a === "string" ? a : a.id)), ...Object.values(GLOCKE_ANKER)]);
    for (const id of ids) expect(IDS.has(id), id).toBe(true);
    expect(ids.size).toBeGreaterThanOrEqual(261);
  });

  it("#10 · § 1 — les modules branchés : ils mesurent (règles rattachées, assistants) et proposent des actions réelles", () => {
    expect(Object.keys(REGEL_ANKER)).toHaveLength(46);
    for (const b of BEDINGUNGEN) for (const r of b.regeln) expect(r in REGEL_ANKER || ["fahrzeug_tuev_laeuft_ab", "fuehrerschein_laeuft_ab", "fahrzeug_bedarf", "material_rueckgabe_ueberfaellig", "bestand_niedrig", "beleg_fehlt"].includes(r), r).toBe(true);
    // chaque option d'action proposée est une vraie vue de l'app
    for (const [regel, liste] of Object.entries(OPTIONEN)) {
      expect(regel in REGEL_ANKER, regel).toBe(true);
      for (const [, view] of liste) expect(ALLE_VIEWS.has(view), `${regel} → ${view}`).toBe(true);
    }
    // la bande met la file de CE module sur son écran (mesure) et la meilleure action (agir)
    const s = bandStand({ profil: "kraftstoff", view: "fuel", ansichten: ["fuel"], faelle: [{ id: "k1", ziel: "fuel", schwere: "orange", regel: "kraftstoff_offen", text: "Anfrage offen", stunden: 2 }] });
    expect(MODUL_KARTE.fuel).toBeTruthy();
    expect(s.anzahl).toBe(1);
    expect(s.beste.regel).toBe("kraftstoff_offen");
  });

  it("#11 · § 1 — un changement se propage : même poste à l'instant ; Planänderung → ses profils ; autres postes au prochain passage", async () => {
    let n = 0;
    const weg = zustandAbonnieren(() => { n += 1; });
    const v0 = zustandVersion();
    zustandSetzen({ fakten: [{ id: "f1" }], ich: ["einsatzleiter"] });
    expect(n).toBe(1);                       // synchrone : chaque écran abonné relit au même tour
    expect(zustandVersion()).toBe(v0 + 1);
    weg();
    let m = 0;
    const weg2 = verteilungAbonnieren(() => { m += 1; });
    verteilungStandSetzen({ zeilen: [{ id: KATALOG[0].id, v: ["lohn"] }] });
    expect(m).toBe(1);
    weg2();
    // la Planänderung part à l'envoi du plan
    expect(lies("src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx")).toMatch(/if \(ok === true\) planGesendetMelden\(week, lage\.zuSenden\)/);
    const w = { tag: "KW51-erfunden", monday: "14.12.26" };
    const e = planAenderungEreignis(w, ["Person B", "Person A"]);
    expect(e).toMatchObject({ art: "planaenderung", objektArt: "projekt", titel: "Planänderung" });
    expect(e.objektRef).toMatch(/^[0-9a-f]{16}$/);
    expect(JSON.stringify(e)).not.toMatch(/Person/);
    const rufe = [];
    await planGesendetMelden(w, ["Person A"], { an: () => true, rpc: async (name, args) => { rufe.push([name, args]); return { id: "x", profile: [] }; } });
    expect(rufe.map((r) => r[0])).toEqual(["zwilling_ereignis_melden"]);
    expect(rufe[0][1].p_art).toBe("planaenderung");
    // clé éteinte : rien ne part
    const still = [];
    await planGesendetMelden({ tag: "KW52-erfunden", monday: "21.12.26" }, ["Person A"], { rpc: async (nm) => { still.push(nm); } });
    expect(still).toEqual([]);
    // entre postes : publication au plus une fois par minute, relecture toutes les deux minutes (délai mesuré, pas l'instant)
    expect(MELDEN_MS).toBe(60 * 1000);
    expect(LESEN_MS).toBe(2 * 60 * 1000);
  });

  it("#12 · § 1 — le réglage sur une page : chaque maillon (objectif) montre ses paramètres, leur effet, et ils agissent", () => {
    for (const n of [2, 3, 4, 5, 6, 7]) {
      const ps = GLIED_PARAMETER[n];
      expect(ps && ps.length, String(n)).toBeGreaterThan(0);
      for (const p of ps) {
        expect(FRISTEN_KATALOG.some((f) => f.art === p.art && f.element === p.element && f.einheit === p.einheit), `${n} ${p.element}`).toBe(true);
        expect(p.wirkt).toContain(n);
        for (const w of p.wirkt) expect(w >= 2 && w <= 7).toBe(true);   // effets croisés : vers d'autres maillons réels
      }
    }
    // le paramètre réglé AGIT (clé allumée), dans la bonne unité seulement ; éteinte : la valeur d'hier
    fristenSetzen([{ art: "objektiv", element: "ln_3t", portee: "firma", portee_ref: "", wert: 5, einheit: "werktage" }]);
    expect(fristWirkt("objektiv", "ln_3t", 3, { einheit: "werktage" })).toBe(3);
    KARTE.an = new Set([FRISTEN_SCHALTER, LEITSTAND_SCHALTER]);
    expect(fristWirkt("objektiv", "ln_3t", 3, { einheit: "werktage" })).toBe(5);
    expect(fristWirkt("objektiv", "ln_3t", 3, { einheit: "stunden" })).toBe(3);
    // l'onglet Glieder du Regler peint chaque paramètre et son « Frist einstellen »
    //  (Z1 · HF3 : depuis F2B, l'onglet est GliederVoll de ReglerF2b.jsx ; ReglerVoll.jsx lui passe GLIED_PARAMETER. Même exigence.)
    const src = lies("src/modules/zwillingRegler/leitstand/ReglerVoll.jsx");
    expect(src).toMatch(/<GliederVoll \{\.\.\.props\} parameter=\{GLIED_PARAMETER\} \/>/);
    const f2b = lies("src/modules/zwillingRegler/leitstand/ReglerF2b.jsx");
    expect(f2b).toMatch(/const params = parameter\[g\.nr\] \|\| \[\];[\s\S]*params\.map\(/);
    expect(f2b).toMatch(/Frist einstellen/);
    expect(f2b).toMatch(/wirkt auf/);
  });
});
