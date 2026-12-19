// ============================================================
//  C2-VSK-RESTE (I163g, compte 2) · R59 §18.4, moitié restante : « niveaux 1–5 » sur le CHEMIN RÉEL de l'app.
//  Constat VSK-B : autonomie/zulaessigkeit.js gesteZulaessig n'a aucun lecteur dans l'app. Dans l'app, le niveau d'un geste
//  est lu et appliqué par la Vernetzung : lecteur unique lib/vernetzung/leser.js (ablaufStufenLaden → vernetzungQuellen),
//  exécuteur stufeHandeln (ausfuehren.js), appelé par l'écran « Entscheidung anlegen » (EntscheidungAnlegen.jsx → speicher.entscheiden).
//  Ce banc prouve les niveaux 1–5 sur ce chemin, avec :
//   · l'état de l'app par le vrai relais appStandMelden(echtStand()) et le vrai lecteur ECHTE_DIENSTE.lesung (echtLesen),
//     concept:v2_echte_daten_1217 et fix:v2_sans_kopie_1219 « an » (chaînes) ; les droits par setRechteZeilen ;
//   · le niveau lu par le VRAI lecteur (ablaufStufenLaden, RPC zwilling_ablauf_stufen_lesen simulé) — aucun niveau passé à la main ;
//   · seul le serveur est simulé (ordres + dossiers).
//  Attendu (concept §14.6, contrat commun) : 1 → signal, aucun ordre · 2 → Vorschlag · 3 → wartet auf Ja · 4 → allein avec
//  Einspruchsfrist · 5 → plafonné à 4 (jamais forcé). Concordance : gesteZulaessig.vertragsModus dit la même chose niveau par niveau.
//  Contre-épreuves : niveaux non lus → standard (jamais 4) ; lecture forcée sur une copie → le juge rougit ; geste de paie absent.
//  PAIE : ni lue ni chargée (mocks ci-dessous, avant tout import) ; preuve : node --import paie-garde.wache.mjs → « [wache] … 0 paie ».
//  Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import "./_ohnePaie.js";   // EN PREMIER : les modules de paie du graphe sont des attrappes (copie de vsk-a)
vi.mock("react", async (orig) => (await import("../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { VERNETZUNG_SCHALTER } from "../../lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER, KETTE_SCHALTER, ablaufStufenLaden, ablaufStufenSetzen, vernetzungQuellen } from "../../lib/vernetzung/leser.js";
import { gesteRegistrieren, gestenAlle, _bancGestenLeeren } from "../../lib/vernetzung/gesten.js";
import { stufeHandeln, neinSagen } from "../../lib/vernetzung/ausfuehren.js";
import { SPEICHER_SCHALTER } from "../../modules/v2/dossier/speicher.js";
import { ANLEGEN_SCHALTER } from "../../modules/v2/ansicht/entscheidung/schalter.js";
import { EntscheidungAnlegen, ECHTE_DIENSTE } from "../../modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx";
import { WIRKUNG_TEXT } from "../../modules/v2/ansicht/entscheidung/modell.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { vertragsModus } from "../../modules/v2/autonomie/zulaessigkeit.js";
import { ECHTE_DATEN, kopieImBaum } from "../c2-echt-13-19-1219/_echt.js";

const SANS_KOPIE = "fix:v2_sans_kopie_1219";
const ABLAUF = "D9.e.zeuge";
const karte = (an = [ANLEGEN_SCHALTER, SPEICHER_SCHALTER]) => (k) => an.includes(k);
const KOPIE = { stand: [{ quelle: "Wochenplan", stand: "gelesen", version: "v1" }] };
// niveau demandé → ce que l'app doit faire (concept §14.6 ; 5 plafonné à 4)
const ERWARTET = { 1: { effekt: "signal", stufe: null }, 2: { effekt: "vorschlag", stufe: 2 }, 3: { effekt: "wartet_ja", stufe: 3 }, 4: { effekt: "einspruch_frist", stufe: 4 }, 5: { effekt: "einspruch_frist", stufe: 4 } };
const MODUS_ZU_EFFEKT = { vorschlag: ["signal", "vorschlag"], nach_ja: ["wartet_ja"], allein: ["einspruch_frist"] };

function server(stufe) {
  const auftraege = new Map(); const dossiers = new Map();
  const porten = {
    anlegen: async (a) => { const z = { id: `auftrag-${auftraege.size + 1}`, schluessel: a.p_schluessel, geste: a.p_geste, stufe: a.p_stufe, status: "offen" }; auftraege.set(z.id, z); return { ...z, neu: true }; },
    nein: async ({ p_id }) => { const a = auftraege.get(p_id); if (!a) return { fehler: true, code: "22023" }; a.status = "abgelehnt"; return { ...a }; },
  };
  const zeile = (d) => ({ ...d, optionen: d.optionen.map((o) => ({ ...o })) });
  const rpc = vi.fn(async (name, a) => {
    if (name === "zwilling_ablauf_stufen_lesen") return stufe == null ? null : { stufen: { [ABLAUF]: { stufe, quelle: "eigen" } } };
    if (name === "zwilling_entscheidung_speichern") { if (!dossiers.has(a.p_id)) dossiers.set(a.p_id, { id: a.p_id, objekt: a.p_objekt, diagnose: a.p_diagnose, mandat: a.p_mandat, optionen: a.p_optionen, phase: "gespeichert" }); return zeile(dossiers.get(a.p_id)); }
    if (name === "zwilling_entscheidungen_lesen") return [...dossiers.values()].map(zeile);
    const d = dossiers.get(a.p_id);
    if (!d) return { fehler: true, code: "22023" };
    if (name === "zwilling_entscheidung_entscheiden") { Object.assign(d, { phase: "entschieden", effekt: a.p_effekt }); return zeile(d); }
    return { fehler: true, code: "42883" };
  });
  return { auftraege, dossiers, porten, rpc };
}
let S;
/** Les VRAIS services de l'écran ; la main = stufeHandeln SANS niveau passé : il lit vernetzungQuellen() (le lecteur réel). */
const dienste = (extra = {}) => ({ ...ECHTE_DIENSTE, rpc: S.rpc, gesten: () => gestenAlle(),
  handeln: (a) => stufeHandeln(a, null, S.porten), nein: (a, g) => neinSagen(a, g, S.porten),
  jetzt: () => Date.UTC(2026, 11, 16, 9, 30), buero: () => true, ...extra });

async function aufbauen(stufe) {
  S = server(stufe);
  await ablaufStufenLaden(S.rpc);   // le vrai lecteur des niveaux (comme ketteKarteGekommen dans l'app)
}
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:30:00Z"));
  _bancGestenLeeren(); _appStandLeeren(); _laufLeeren(); ablaufStufenSetzen(null);
  schalterLeserSetzen(() => ({ [ECHTE_DATEN]: "an", [SANS_KOPIE]: "an" }));
  akteurLeserSetzen(() => ({ name: "", rolle: "chefin", drole: "chefin" })); setRechteZeilen([]);
  gesteRegistrieren({ id: "e.erinnern", ablauf: ABLAUF, text: "Erinnerung senden", entwurf: () => ({ tage: 3 }), ausfuehren: async () => ({}), rueckgaengig: async () => ({}) });
  vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, KETTE_SCHALTER].includes(k));
});
afterEach(() => { abbauen(); vernetzungLeserKarteSetzen(null); ablaufStufenSetzen(null); _bancGestenLeeren(); schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); _laufLeeren(); vi.useRealTimers(); });

async function bildschirm(d = dienste()) {
  const el = createElement(EntscheidungAnlegen, { dienste: d, karte: karte() });
  zeichnen(el); await ruhe(); await ruhe();
  const r = { el, z: zeichnen(el) };
  r.neu = () => { r.z = zeichnen(el); return r.z; };
  r.knopf = (pred) => r.z.finde((x) => x.tag === "button" && pred(x, r.z.text(x)));
  r.feld = (name) => r.z.finde((x) => x.tag === "input" && x.props["data-feld"] === name)[0];
  return r;
}
async function anlegenUndWaehlen(r) {
  r.feld("objekt").props.onChange({ target: { value: "Baustelle Ost: SAKRA fehlt" } }); r.neu();
  r.feld("option-0").props.onChange({ target: { value: "Erinnern" } }); r.neu();
  r.z.finde((x) => x.tag === "button" && x.props["data-geste-wahl"] === "e.erinnern")[0].props.onClick(); r.neu();
  await r.knopf((x) => x.props["data-v2a"] === "speichern")[0].props.onClick(); await ruhe(); await ruhe(); r.neu();
  await r.knopf((x) => x.props["data-v2a"] === "waehlen")[0].props.onClick(); await ruhe(); await ruhe(); r.neu();
}

describe("R59 — niveaux 1–5 lus par le lecteur réel, appliqués par l'écran réel sur la semaine réelle", () => {
  for (const n of [1, 2, 3, 4, 5]) {
    it(`niveau ${n} → ${ERWARTET[n].effekt}${n === 5 ? " (plafonné à 4)" : ""}`, async () => {
      await aufbauen(n);
      expect(vernetzungQuellen().ablauf).toEqual({ [ABLAUF]: n });   // le niveau vient du lecteur, pas du banc
      expect(appStandMelden(echtStand())).toBe(true);
      const r = await bildschirm(); await anlegenUndWaehlen(r);
      const d = [...S.dossiers.values()][0];
      expect(d.diagnose.versionen.Wochenplan).toMatch(/^fp-[0-9a-f]+$/);   // dossier sur la lecture réelle
      expect(d.effekt).toBe(ERWARTET[n].effekt);
      expect(r.z.allesText()).toContain(WIRKUNG_TEXT[ERWARTET[n].effekt]);
      const a = [...S.auftraege.values()];
      if (ERWARTET[n].stufe == null) expect(a).toEqual([]);
      else { expect(a).toHaveLength(1); expect(a[0].stufe).toBe(ERWARTET[n].stufe); }
      expect(kopieImBaum(r.z)).toBe(0);   // 0 [data-v2-kopie]
      expect(r.z.allesText()).not.toMatch(/€|Lohn|Abwesenheitsgrund/);
    });
  }
  it("concordance : gesteZulaessig (vertragsModus) dit le même contrat que l'app, niveau par niveau", () => {
    for (const n of [1, 2, 3, 4, 5]) expect(MODUS_ZU_EFFEKT[vertragsModus(n)]).toContain(ERWARTET[n].effekt);
  });
});

describe("R59 — contre-épreuves", () => {
  it("niveaux non lus (lecture échouée) → jamais « allein » : au plus Vorschlag, aucun ordre au niveau 4", async () => {
    await aufbauen(null);
    expect(vernetzungQuellen().ablauf).toBeUndefined();
    appStandMelden(echtStand());
    const r = await bildschirm(); await anlegenUndWaehlen(r);
    expect([...S.auftraege.values()].every((x) => x.stufe < 4)).toBe(true);
    expect(r.z.allesText()).not.toContain(WIRKUNG_TEXT.einspruch_frist);
  });
  it("lecture forcée sur une copie figée → le dossier ne porte pas la version réelle (le juge rougit)", async () => {
    await aufbauen(4);
    appStandMelden(echtStand());
    const r = await bildschirm(dienste({ lesung: async () => KOPIE })); await anlegenUndWaehlen(r);
    const d = [...S.dossiers.values()][0];
    expect(d.diagnose.versionen.Wochenplan).not.toMatch(/^fp-/);
  });
  it("geste SANS retour arrière, niveau 4 lu → plafonné à 3 (« wartet auf Ja ») : jamais seul sans Rückweg", async () => {
    _bancGestenLeeren();
    gesteRegistrieren({ id: "e.erinnern", ablauf: ABLAUF, text: "Erinnerung senden", entwurf: () => ({ tage: 3 }), ausfuehren: async () => ({}) });
    await aufbauen(4); appStandMelden(echtStand());
    const r = await bildschirm(); await anlegenUndWaehlen(r);
    expect([...S.auftraege.values()].map((x) => x.stufe)).toEqual([3]);
    expect(r.z.allesText()).toContain(WIRKUNG_TEXT.wartet_ja);
  });
  it("aucun geste de paie n'est proposé par l'écran, même enregistré", async () => {
    gesteRegistrieren({ id: "lohn.freigeben", ablauf: "D9.lohn", text: "Lohn freigeben", entwurf: () => ({}), ausfuehren: async () => ({}) });
    await aufbauen(4); appStandMelden(echtStand());
    const r = await bildschirm();
    expect(r.z.finde((x) => x.tag === "button" && x.props["data-geste-wahl"] === "lohn.freigeben")).toEqual([]);
  });
});
