// ============================================================
//  TAGESBERICHT · LOT 5 (A12) — ERFASSUNGSSTAND & ERINNERUNG CÔTÉ CLIENT (ordre direct du propriétaire 24.11).
//   ① erinnerung.js : « Mo 23.11. », le message (10 jours, puis « und n weitere Tage »), les trois périodes,
//     l'ordre (en retard d'abord, le plus de jours ouverts en haut ; puis à jour), le nom ;
//   ② le magasin de démo suit le serveur : formes, règles, messages MOT POUR MOT (lus dans la migration),
//     calcul = logic.js, des personnes en retard et à jour, un rappel du jour, le canal Team simulé ;
//   ③ la porte : standLesen / erinnern → tagesbericht_stand, tagesbericht_erinnern, puis le Team AU NOM DE
//     L'EXPÉDITEUR (dispoNachrichtenRepository.senden, message accepté par nachrichtBauen), puis
//     tagesbericht_erinnerung_kanal ("team" ou "fehlgeschlagen") ; un refus du serveur n'envoie rien ;
//   ④ l'écran : l'ordre, les pastilles, « n Tage offen », le bouton ≥ 44 px (tb-knopf), grisé avec sa raison
//     (rappelé aujourd'hui, soi-même), l'aperçu puis « Über Team senden » ; jamais un texte, un statut, une heure ;
//   ④bis la bande : par défaut l'écran s'annonce (« Tagesbericht · Stand ») ; bandMelden={false} (onglet « Stand » de
//     TagesberichteTeam) n'annonce RIEN et garde sa ligne de titre discrète, même quand la bande serait allumée ;
//   ⑤ le complément du câblage (docs/tagesbericht/A12-APP-PATCH.md) : chaque « avant » est l'« après » d'A10,
//     une ligne pour une ligne, et l'« après » n'ajoute que le stand.
//  Pas de DOM : react-dom/server pour le rendu, l'arbre des éléments pour les clics. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { patchStand } from "./_patchStand.js";

const Z = vi.hoisted(() => ({ demo: false, rpc: null, senden: null, stand: null, erinnern: null, band: false, meldungen: [], gefragt: 0 }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({
  enteteVueAn: () => { Z.gefragt += 1; return Z.band; },
  useModulBandMelden: (view, daten) => { Z.meldungen.push([view, daten]); },
}));
vi.mock("../../../lib/storage.js", async (original) => ({ ...(await original()), get DEMO() { return Z.demo; }, kontoAktuell: () => "konto-ich" }));
vi.mock("../../dispoteam/nachrichtenRepository.js", () => ({ dispoNachrichtenRepository: { senden: (...a) => Z.senden(...a) } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));

import { tagKurz, erinnerungText, zeitraumFuer, standListe, offenText, nameVon, STAND_ZEITRAEUME } from "../erinnerung.js";
import { demoSpeicherErstellen, DEMO_PROFILE, DEMO_ICH, _demoZuruecksetzen } from "../demo.js";
import { tagesberichtRepository as repo, _bancClientSetzen, _bancTeamSetzen, TEAM_ID_PREFIX, TEAM_BEZUG, TEAM_NICHT, VERMERK_NICHT, istFehler } from "../repository.js";
import { sollTage, tagErfasst } from "../logic.js";
import { nachrichtBauen } from "../../dispoteam/logic.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import ErfassungsStand, { ErfassungsStandAnsicht, sperrGrund, erinnerungSenden, vermerkNachtragen, namenAusKonten, GRUND_HEUTE, GRUND_SELBST, GESENDET } from "../components/ErfassungsStand.jsx";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261124230000_tagesbericht_erinnerung.sql"), "utf8");
const HEUTE = "2026-11-24";   // mardi
let aufrufe;
beforeEach(() => {
  aufrufe = [];
  Z.demo = false;
  Z.band = false; Z.meldungen = []; Z.gefragt = 0;
  Z.rpc = async (name, args) => { aufrufe.push([name, args]); return { data: null, error: null }; };
  _bancClientSetzen({ rpc: (...a) => Z.rpc(...a) });
  _bancTeamSetzen(null);
  _demoZuruecksetzen();
});
afterEach(() => { _bancClientSetzen(null); _bancTeamSetzen(null); _demoZuruecksetzen(); });

/** Les éléments d'un arbre React qui répondent à `pred` (les composants-fonctions sont déroulés). */
function finde(el, pred, out = []) {
  if (el == null || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((e) => finde(e, pred, out)); return out; }
  if (typeof el.type === "function") return finde(el.type(el.props), pred, out);
  if (pred(el)) out.push(el);
  finde(el.props && el.props.children, pred, out);
  return out;
}
const text = (el) => renderToStaticMarkup(el).replace(/<[^>]+>/g, "");

// ------------------------------------------------------------------ ①
describe("① erinnerung.js", () => {
  it("tagKurz : « Mo 23.11. » ; autre chose → vide", () => {
    expect(tagKurz("2026-11-23")).toBe("Mo 23.11.");
    expect(tagKurz("2026-11-29")).toBe("So 29.11.");
    expect(tagKurz("23.11.2026")).toBe("");
    expect(tagKurz(null)).toBe("");
  });
  it("le message : l'exemple du propriétaire, dédoublonné et trié ; au-delà de 10 jours, « und n weitere Tage »", () => {
    expect(erinnerungText(["2026-11-24", "2026-11-23", "2026-11-24"])).toBe("Erinnerung: Bitte trage deinen Tagesbericht für Mo 23.11., Di 24.11. nach.");
    const tage = (n) => Array.from({ length: n }, (_, i) => berlinTagPlus("2026-11-02", i));
    expect(erinnerungText(tage(10))).toMatch(/Mi 11\.11\. nach\.$/);
    expect(erinnerungText(tage(11))).toMatch(/Mi 11\.11\. und 1 weiteren Tag nach\.$/);
    expect(erinnerungText(tage(14))).toMatch(/Mi 11\.11\. und 4 weitere Tage nach\.$/);
    expect(erinnerungText(tage(14)).match(/\d\d\.\d\d\./g)).toHaveLength(10);
  });
  it("les périodes : cette semaine (lundi → aujourd'hui), ce mois, les 30 derniers jours", () => {
    expect(STAND_ZEITRAEUME.map((z) => z.key)).toEqual(["woche", "monat", "dreissig"]);
    expect(zeitraumFuer("woche", HEUTE)).toEqual({ von: "2026-11-23", bis: HEUTE });
    expect(zeitraumFuer("woche", "2026-11-29")).toEqual({ von: "2026-11-23", bis: "2026-11-29" });
    expect(zeitraumFuer("monat", HEUTE)).toEqual({ von: "2026-11-01", bis: HEUTE });
    expect(zeitraumFuer("dreissig", HEUTE)).toEqual({ von: "2026-10-25", bis: HEUTE });
    expect(zeitraumFuer("woche", "kein Tag")).toBeNull();
  });
  it("l'ordre : en retard d'abord, le plus de jours ouverts en haut (puis le nom) ; à jour ensuite, par nom", () => {
    const p = (n, offen, extra = {}) => ({ profil_id: `p${n}`, email: `${n}@demo.invalid`, offen, erfasst: 1, soll: 1 + offen.length, letzter_tag: null, letzte_erinnerung: null, heute_erinnert: false, ...extra });
    const { verzug, aktuell } = standListe({ personen: [p("zora.zander", []), p("bert.berg", ["2026-11-20"]), p("anton.arndt", []),
      p("carl.conrad", ["2026-11-19", "2026-11-20"]), p("alma.alt", ["2026-11-20"])] });
    expect(verzug.map((z) => z.name)).toEqual(["Carl Conrad", "Alma Alt", "Bert Berg"]);
    expect(aktuell.map((z) => z.name)).toEqual(["Anton Arndt", "Zora Zander"]);
    expect(nameVon({ profil_id: "x", email: "dora.dietz@demo.invalid" }, { x: "Dora D." })).toBe("Dora D.");
    expect(offenText(1)).toBe("1 Tag offen");
    expect(offenText(3)).toBe("3 Tage offen");
  });
});

// ------------------------------------------------------------------ ②
describe("② la démo suit le serveur (formes, règles, messages mot pour mot, calcul logic.js)", () => {
  const neu = (o = {}) => demoSpeicherErstellen({ heute: HEUTE, ...o });
  const VON = "2026-10-25";

  it("le stand a la forme du serveur ; jamais un texte, un statut ni une heure", () => {
    const s = neu().standLesen({ von: VON, bis: HEUTE });
    expect(Object.keys(s).sort()).toEqual(["bis", "heute", "personen", "von"]);
    expect(s.personen.map((p) => p.profil_id).sort()).toEqual([DEMO_PROFILE.anna, DEMO_PROFILE.ben, DEMO_PROFILE.carla, DEMO_PROFILE.david].sort());
    for (const p of s.personen) expect(Object.keys(p).sort()).toEqual(["email", "erfasst", "heute_erinnert", "letzte_erinnerung", "letzter_tag", "offen", "profil_id", "soll"]);
    const json = JSON.stringify({ ...s, personen: s.personen.map((p) => ({ ...p, letzte_erinnerung: null })) });
    for (const w of ["krank", "urlaub", "buero", "status", "Demo:", "erledigt", "eintraege"]) expect(json, w).not.toContain(w);
    expect(json).not.toMatch(/\b\d{2}:\d{2}\b/);
  });

  it("le calcul est celui de logic.js (jusqu'à hier) ; en retard ET à jour ; un rappel d'aujourd'hui, un d'avant-hier", () => {
    const st = neu();
    const roh = st._stand();
    const s = st.standLesen({ von: VON, bis: HEUTE });
    for (const p of s.personen) {
      const zuordnungen = roh.zuordnungen.filter((z) => z.profil_id === p.profil_id && !z.archiviert_am);
      const tage = roh.tage.filter((g) => g.profil_id === p.profil_id && g.datum >= VON && g.datum <= HEUTE);
      const soll = sollTage(VON, HEUTE, { heute: berlinTagPlus(HEUTE, -1), zuordnungen, tage });
      expect(p.offen, p.email).toEqual(soll.filter((d) => !tagErfasst(tage.find((g) => g.datum === d))));
      expect(p.soll).toBe(soll.length);
      expect(p.offen).not.toContain(HEUTE);
    }
    const von = (k) => s.personen.find((p) => p.profil_id === DEMO_PROFILE[k]);
    expect(von("carla").offen, "Carla est à jour sur les trente derniers jours").toEqual([]);
    expect(von("david").offen.length).toBeGreaterThan(5);
    expect(von("ben").heute_erinnert).toBe(true);
    expect(von("david").heute_erinnert).toBe(false);
    expect(von("david").letzte_erinnerung).toBeTruthy();
    expect(von("anna").offen.length).toBeGreaterThan(0);
  });

  it("N4 (TB.2) : une fonction ARCHIVÉE clôt ses jours dus au jour (Berlin) de l'archivage — avant : dus ; après : ni dus ni rappelés", () => {
    const st = neu();
    const vor = st.standLesen({ von: VON, bis: HEUTE });
    const ENDE = "2026-11-17";   // mardi : archivé à 00:30 à Berlin (lundi 23:30 UTC)
    const davidVor = vor.personen.find((p) => p.profil_id === DEMO_PROFILE.david);
    const danach = davidVor.offen.filter((d) => d > ENDE);
    expect(danach.length, "David a des jours ouverts après la fin").toBeGreaterThan(0);
    const archivieren = (iso) => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(iso));
      try {
        // Carla n'a que « verwaltung » ; David « disposition » + « verwaltung » (son « abrechnung » est clos au 30.06)
        for (const [id, name, position] of [["verwaltung", "Verwaltung", 30], ["disposition", "Disposition", 10]]) {
          expect(st.stammSchreiben([{ art: "funktion", id, name, position }])).toEqual({ angewendet: 1 });
          expect(st.stammSchreiben([{ art: "funktion", id, name, position, archiviert: true }])).toEqual({ angewendet: 1 });
        }
      } finally { vi.useRealTimers(); }
    };
    // les jours dus attendus : logic.js sur les affectations, closes au jour de l'archivage de leur fonction
    const erwartet = (von, bis, profil) => {
      const roh = st._stand();
      const zuordnungen = roh.zuordnungen.filter((z) => z.profil_id === profil && !z.archiviert_am).map((z) => {
        const f = roh.funktionen.find((x) => x.id === z.funktion_id);
        if (!f.archiviert_am) return z;
        const ende = berlinTag(f.archiviert_am);
        return { ...z, gueltig_bis: z.gueltig_bis && z.gueltig_bis < ende ? z.gueltig_bis : ende };
      });
      const tage = roh.tage.filter((g) => g.profil_id === profil && g.datum >= von && g.datum <= bis);
      return sollTage(von, bis, { heute: berlinTagPlus(HEUTE, -1), zuordnungen, tage });
    };

    archivieren("2026-11-16T23:30:00Z");
    expect(st._stand().funktionen.find((f) => f.id === "verwaltung").archiviert_am).toBe("2026-11-16T23:30:00.000Z");
    const nach = st.standLesen({ von: VON, bis: HEUTE });
    expect(nach.personen.map((p) => p.profil_id).sort(), "la période touche encore les fonctions").toEqual([DEMO_PROFILE.anna, DEMO_PROFILE.ben, DEMO_PROFILE.carla, DEMO_PROFILE.david].sort());
    const david = nach.personen.find((p) => p.profil_id === DEMO_PROFILE.david);
    expect(david.offen, "avant la fin : dus ; après : non").toEqual(davidVor.offen.filter((d) => d <= ENDE));
    expect(david.offen).toContain(ENDE);
    for (const p of nach.personen) expect(p.soll, p.email).toBe(erwartet(VON, HEUTE, p.profil_id).length);
    expect(st.erinnern({ profil: DEMO_PROFILE.david, tage: [danach[0]] })).toMatchObject({ fehler: "Diese Tage sind nicht offen — bitte neu laden", code: "22023" });

    // rouverte puis archivée AVANT la période : qui n'a plus qu'elles ne paraît pas
    archivieren("2026-10-01T10:00:00Z");
    const frueh = st.standLesen({ von: VON, bis: HEUTE });
    expect(frueh.personen.map((p) => p.profil_id).sort()).toEqual([DEMO_PROFILE.anna, DEMO_PROFILE.ben].sort());
    for (const p of frueh.personen) expect(p.soll, p.email).toBe(erwartet(VON, HEUTE, p.profil_id).length);
    expect(st.erinnern({ profil: DEMO_PROFILE.david, tage: [davidVor.offen[0]] })).toMatchObject({ code: "22023" });
  });

  it("le rappel : règles et messages du serveur, lus dans la migration", () => {
    const st = neu();
    const s = st.standLesen({ von: VON, bis: HEUTE });
    const david = s.personen.find((p) => p.profil_id === DEMO_PROFILE.david);
    const carla = s.personen.find((p) => p.profil_id === DEMO_PROFILE.carla);
    const FAELLE = [
      [st.standLesen({ von: "2026-09-01", bis: HEUTE }), "Zeitraum ungültig (höchstens 62 Tage)"],
      [st.erinnern({ profil: DEMO_PROFILE.david, tage: [] }), "Tage ungültig — 1 bis 62 Tage"],
      [st.erinnern({ profil: DEMO_PROFILE.david, tage: ["kein Tag"] }), "Tage ungültig — 1 bis 62 Tage"],
      [st.erinnern({ profil: DEMO_ICH, tage: [david.offen[0]] }), "Keine Erinnerung an dich selbst"],
      [st.erinnern({ profil: DEMO_PROFILE.eva, tage: [david.offen[0]] }), "Person unbekannt oder kein aktives Büro-Konto"],
      [st.erinnern({ profil: DEMO_PROFILE.ben, tage: ["2026-11-02"] }), "Heute schon erinnert"],
      [st.erinnern({ profil: DEMO_PROFILE.carla, tage: [HEUTE] }), "Diese Tage sind nicht offen — bitte neu laden"],
      [st.erinnern({ profil: DEMO_PROFILE.david, tage: [...david.offen, HEUTE] }), "Diese Tage sind nicht offen — bitte neu laden"],
    ];
    for (const [r, msg] of FAELLE) {
      expect(r, msg).toEqual({ fehler: msg, code: "22023" });
      expect(MIG, msg).toContain(`'${msg}'`);
    }
    expect(carla.offen).toEqual([]);
    const ok = st.erinnern({ profil: DEMO_PROFILE.david, tage: david.offen });
    expect(Object.keys(ok).sort()).toEqual(["id", "text"]);
    expect(ok.text).toBe(erinnerungText(david.offen));
    expect(st.erinnern({ profil: DEMO_PROFILE.david, tage: david.offen })).toEqual({ fehler: "Heute schon erinnert", code: "22023" });
    expect(st.standLesen({ von: VON, bis: HEUTE }).personen.find((p) => p.profil_id === DEMO_PROFILE.david).heute_erinnert).toBe(true);
    // le canal
    expect(st.erinnerungKanal({ id: ok.id, kanal: "mail" })).toEqual({ fehler: "Kanal ungültig (team oder fehlgeschlagen)", code: "22023" });
    expect(st.erinnerungKanal({ id: "7b000000-0000-4000-8000-0000000e9999", kanal: "team" })).toEqual({ fehler: "Erinnerung unbekannt", code: "22023" });
    expect(st.erinnerungKanal({ id: ok.id, kanal: "fehlgeschlagen" })).toEqual({ id: ok.id, kanal: "fehlgeschlagen" });
    expect(st.erinnerungKanal({ id: ok.id, kanal: "team" })).toEqual({ fehler: "Kanal schon vermerkt", code: "22023" });
    for (const m of ["Kanal ungültig (team oder fehlgeschlagen)", "Erinnerung unbekannt", "Kanal schon vermerkt", "Keine Berechtigung — nur der Absender vermerkt den Kanal"]) expect(MIG).toContain(`'${m}'`);
    // échoué = archivé : le rappel du jour peut repartir
    expect(st.erinnern({ profil: DEMO_PROFILE.david, tage: david.offen }).text).toBe(erinnerungText(david.offen));
    // le canal d'un autre expéditeur : 42501
    const ben = st._stand().erinnerungen.find((x) => x.an_profil === DEMO_PROFILE.ben);
    const fremd = demoSpeicherErstellen({ heute: HEUTE, ich: DEMO_PROFILE.david });
    expect(fremd.erinnerungKanal({ id: ben.id, kanal: "fehlgeschlagen" })).toEqual({ fehler: "Keine Berechtigung — nur der Absender vermerkt den Kanal", code: "42501" });
  });

  it("qui entre : leitung ou QM ; un compte bureau simple → 42501 (message du serveur)", () => {
    const msg = "Keine Berechtigung — der Tagesbericht-Stand gehört zum Qualitätsmanagement und zur Leitung";
    expect(MIG).toContain(`'${msg}'`);
    const buero = neu({ leitung: false });
    expect(buero.standLesen({ von: VON, bis: HEUTE })).toEqual({ fehler: msg, code: "42501" });
    expect(buero.erinnern({ profil: DEMO_PROFILE.david, tage: ["2026-11-20"] })).toEqual({ fehler: msg, code: "42501" });
    expect(istFehler(neu({ leitung: false, qm: true }).standLesen({ von: VON, bis: HEUTE }))).toBe(false);
  });

  it("le canal Team simulé : le message est rangé, rien ne part ; même id = un seul message", () => {
    const st = neu();
    expect(st.teamSenden({ id: "tb-erinnerung-x", an: { id: DEMO_PROFILE.david, email: "david.dietz@demo.invalid" }, text: "Erinnerung: …" }).nachricht.text).toBe("Erinnerung: …");
    expect(st.teamSenden({ id: "tb-erinnerung-x", an: { id: DEMO_PROFILE.david }, text: "Erinnerung: …" }).wiederholung).toBe(true);
    expect(st._stand().teamPost).toHaveLength(1);
  });
});

// ------------------------------------------------------------------ ③
describe("③ la porte : standLesen, erinnern (serveur → Team au nom de l'expéditeur → canal)", () => {
  const ICH = { id: "00000000-0000-4000-8000-00000000a0a1", email: "quirin.quast@demo.invalid", name: "Quirin Quast" };
  const AN = { profil: "00000000-0000-4000-8000-00000000a0b2", email: "dora.dietz@demo.invalid" };
  const ID = "00000000-0000-4000-8000-00000000e001";
  const TEXT = "Erinnerung: Bitte trage deinen Tagesbericht für Mo 23.11. nach.";
  const serveur = (ueber = {}) => { Z.rpc = async (name, args) => {
    aufrufe.push([name, args]);
    if (ueber[name]) return ueber[name](args);
    if (name === "tagesbericht_erinnern") return { data: { id: ID, text: TEXT }, error: null };
    if (name === "tagesbericht_erinnerung_kanal") return { data: { id: args.p_id, kanal: args.p_kanal }, error: null };
    return { data: { heute: HEUTE, personen: [] }, error: null };
  }; };

  it("standLesen → tagesbericht_stand { p_von, p_bis }", async () => {
    serveur();
    expect(await repo.standLesen({ von: "2026-11-01", bis: HEUTE })).toEqual({ heute: HEUTE, personen: [] });
    expect(aufrufe).toEqual([["tagesbericht_stand", { p_von: "2026-11-01", p_bis: HEUTE }]]);
  });

  it("erinnern : la ligne, puis le message direct du Team AU NOM DE L'EXPÉDITEUR, puis le canal « team »", async () => {
    serveur();
    Z.senden = vi.fn(async (e) => ({ nachricht: nachrichtBauen(e), liste: [], glocke: true }));
    const r = await repo.erinnern({ ...AN, tage: ["2026-11-23"], absender: ICH });
    expect(r).toEqual({ id: ID, text: TEXT, kanal: "team" });
    expect(aufrufe).toEqual([
      ["tagesbericht_erinnern", { p_profil: AN.profil, p_tage: ["2026-11-23"] }],
      ["tagesbericht_erinnerung_kanal", { p_id: ID, p_kanal: "team" }],
    ]);
    expect(Z.senden).toHaveBeenCalledTimes(1);
    const e = Z.senden.mock.calls[0][0];
    expect(e).toEqual({ id: TEAM_ID_PREFIX + ID, von: { id: ICH.id, email: ICH.email }, vonName: ICH.name,
      an: [{ id: AN.profil, email: AN.email }], text: TEXT, art: "nachricht", bezug: TEAM_BEZUG });
    // la forme est celle que le Team accepte (même constructeur que l'écran du Team)
    const m = nachrichtBauen(e);
    expect(m).toMatchObject({ id: "tb-erinnerung-" + ID, from: ICH.email, fromId: ICH.id, toIds: [AN.profil], to: [AN.email], text: TEXT, bezug: { view: "tagesbericht", titel: "Mein Tagesbericht" } });
    expect(m.art).toBeUndefined();
  });

  it("le Team a pris le message mais le vermerk du canal échoue : c'est un envoi (vermerkFehlt), pas un refus", async () => {
    serveur({ tagesbericht_erinnerung_kanal: () => ({ data: null, error: { code: "08006", message: "connection lost" } }) });
    Z.senden = vi.fn(async (e) => ({ nachricht: nachrichtBauen(e) }));
    const r = await repo.erinnern({ ...AN, tage: ["2026-11-23"], absender: ICH });
    expect(r).toEqual({ id: ID, text: TEXT, kanal: "team", vermerkFehlt: true });
    expect(istFehler(r)).toBe(false);
  });

  // C2 (FIX5) : le serveur derrière la porte est le magasin de démo (mêmes règles que la migration) ; le canal tombe
  // `pannes` fois avant de répondre. Une ligne « ausstehend » restée là bloquerait le jour (« Heute schon erinnert »).
  const magasin = (pannes) => {
    const st = demoSpeicherErstellen({ heute: HEUTE });
    let rest = pannes;
    const antwort = (r) => (istFehler(r) ? { data: null, error: { code: r.code, message: r.fehler } } : { data: r, error: null });
    Z.rpc = async (name, args) => {
      aufrufe.push([name, args]);
      if (name === "tagesbericht_erinnern") return antwort(st.erinnern({ profil: args.p_profil, tage: args.p_tage }));
      if (name === "tagesbericht_erinnerung_kanal") {
        if (rest > 0) { rest -= 1; return { data: null, error: { code: "08006", message: "connection lost" } }; }
        return antwort(st.erinnerungKanal({ id: args.p_id, kanal: args.p_kanal }));
      }
      throw new Error("inattendu : " + name);
    };
    const david = st.standLesen({ von: "2026-10-25", bis: HEUTE }).personen.find((p) => p.profil_id === DEMO_PROFILE.david);
    return { st, david, zeile: () => st._stand().erinnerungen.filter((x) => x.an_profil === DEMO_PROFILE.david && x.tag === HEUTE) };
  };
  const teamKo = () => { Z.senden = vi.fn(async () => { throw new Error("Netzwerkfehler"); }); };

  it("C2 (FIX5) : Team KO, canal KO puis OK au second essai → la ligne est archivée « fehlgeschlagen », rien ne reste « ausstehend », le jour n'est pas bloqué", async () => {
    const { st, david, zeile } = magasin(1);
    teamKo();
    const r = await repo.erinnern({ profil: david.profil_id, email: david.email, tage: david.offen, absender: ICH });
    expect(r).toEqual({ fehler: TEAM_NICHT + " (Netzwerkfehler)", code: null, id: r.id, kanal: "fehlgeschlagen" });
    expect(r.vermerkFehlt).toBeUndefined();
    expect(aufrufe.map((a) => a[0])).toEqual(["tagesbericht_erinnern", "tagesbericht_erinnerung_kanal", "tagesbericht_erinnerung_kanal"]);
    expect(aufrufe.slice(1).map((a) => a[1])).toEqual([{ p_id: r.id, p_kanal: "fehlgeschlagen" }, { p_id: r.id, p_kanal: "fehlgeschlagen" }]);
    expect(zeile().map((x) => x.kanal)).toEqual(["fehlgeschlagen"]);
    expect(zeile().filter((x) => x.kanal === "ausstehend")).toEqual([]);
    expect(st.standLesen({ von: "2026-10-25", bis: HEUTE }).personen.find((p) => p.profil_id === DEMO_PROFILE.david).heute_erinnert).toBe(false);
    // le rappel peut repartir le jour même
    expect(istFehler(st.erinnern({ profil: DEMO_PROFILE.david, tage: david.offen }))).toBe(false);
  });

  it("C2 (FIX5) : Team KO, canal KO deux fois → un message clair et « Erneut versuchen » ; le nouvel essai vermerke l'issue de l'envoi (fehlgeschlagen) et débloque le jour", async () => {
    const { st, david, zeile } = magasin(2);
    teamKo();
    const r = await repo.erinnern({ profil: david.profil_id, email: david.email, tage: david.offen, absender: ICH });
    expect(r).toEqual({ fehler: VERMERK_NICHT + " (Netzwerkfehler)", code: null, id: r.id, kanal: "fehlgeschlagen", vermerkFehlt: true });
    expect(istFehler(r)).toBe(true);
    expect(aufrufe.map((a) => a[0])).toEqual(["tagesbericht_erinnern", "tagesbericht_erinnerung_kanal", "tagesbericht_erinnerung_kanal"]);
    expect(zeile().map((x) => x.kanal), "la ligne reste « ausstehend » : le jour est bloqué").toEqual(["ausstehend"]);
    // l'écran : le message et le bouton
    const m = await erinnerungSenden({ zeile: { profil_id: david.profil_id, email: david.email, offen: david.offen }, erinnern: async () => r, absender: ICH });
    expect(m).toEqual({ profil_id: david.profil_id, fehler: true, text: r.fehler, nachtragen: { id: r.id, kanal: "fehlgeschlagen" } });
    // « Erneut versuchen » : le canal, avec l'issue de l'envoi
    aufrufe = [];
    const k = await repo.erinnerungVermerken(m.nachtragen);
    expect(k).toEqual({ id: r.id, kanal: "fehlgeschlagen" });
    expect(aufrufe).toEqual([["tagesbericht_erinnerung_kanal", { p_id: r.id, p_kanal: "fehlgeschlagen" }]]);
    expect(zeile().map((x) => x.kanal)).toEqual(["fehlgeschlagen"]);
    expect(st.standLesen({ von: "2026-10-25", bis: HEUTE }).personen.find((p) => p.profil_id === DEMO_PROFILE.david).heute_erinnert).toBe(false);
    expect(await vermerkNachtragen({ meldung: m, vermerken: async () => k })).toEqual({ profil_id: david.profil_id, fehler: true, text: TEAM_NICHT });
    // un nouvel essai qui échoue encore : le message et le bouton restent
    const nochmal = await vermerkNachtragen({ meldung: m, vermerken: async () => ({ fehler: "Erinnerung nicht gesendet — bitte erneut versuchen.", code: null }) });
    expect(nochmal).toEqual(m);
    for (const t of [VERMERK_NICHT]) expect(t).toMatch(/Erneut versuchen/);
  });

  it("C2 (FIX5) : le Team a pris le message, le canal tombe une fois → second essai, « team » vermerké", async () => {
    const { david, zeile } = magasin(1);
    Z.senden = vi.fn(async (e) => ({ nachricht: nachrichtBauen(e) }));
    const r = await repo.erinnern({ profil: david.profil_id, email: david.email, tage: david.offen, absender: ICH });
    expect(r).toEqual({ id: r.id, text: erinnerungText(david.offen), kanal: "team" });
    expect(zeile().map((x) => x.kanal)).toEqual(["team"]);
  });

  it("sans id d'expéditeur : le compte de la session (kontoAktuell)", async () => {
    serveur();
    Z.senden = vi.fn(async (e) => ({ nachricht: nachrichtBauen(e) }));
    await repo.erinnern({ ...AN, tage: ["2026-11-23"], absender: { email: "" } });
    expect(Z.senden.mock.calls[0][0].von).toEqual({ id: "konto-ich", email: "" });
  });

  it("le Team refuse : canal « fehlgeschlagen » (la ligne s'archive), l'écran reçoit { fehler } avec la raison", async () => {
    serveur();
    Z.senden = vi.fn(async () => { throw new Error("Keine Berechtigung: Rolle „QM“ darf im Bereich „Nachrichten“ nicht schreiben"); });
    const r = await repo.erinnern({ ...AN, tage: ["2026-11-23"], absender: ICH });
    expect(r).toEqual({ fehler: TEAM_NICHT + " (Keine Berechtigung: Rolle „QM“ darf im Bereich „Nachrichten“ nicht schreiben)", code: null, id: ID, kanal: "fehlgeschlagen" });
    expect(aufrufe.at(-1)).toEqual(["tagesbericht_erinnerung_kanal", { p_id: ID, p_kanal: "fehlgeschlagen" }]);
  });

  it("un refus du serveur (22023 « Heute schon erinnert », 42501) : rien ne part au Team, le message tel quel", async () => {
    Z.senden = vi.fn();
    for (const [c, msg] of [["22023", "Heute schon erinnert"], ["42501", "Tagesbericht-Erinnerung ist ausgeschaltet"]]) {
      aufrufe = [];
      serveur({ tagesbericht_erinnern: () => ({ data: null, error: { code: c, message: msg } }) });
      expect(await repo.erinnern({ ...AN, tage: ["2026-11-23"], absender: ICH })).toEqual({ fehler: msg, code: c });
      expect(aufrufe.map((a) => a[0])).toEqual(["tagesbericht_erinnern"]);
    }
    expect(Z.senden).not.toHaveBeenCalled();
  });

  it("sous DEMO : le magasin répond, le Team simulé reçoit, aucune requête ni vrai Team", async () => {
    Z.demo = true;
    Z.senden = vi.fn();
    const s = await repo.standLesen({ von: "2026-10-25", bis: HEUTE });
    const david = s.personen.find((p) => p.profil_id === DEMO_PROFILE.david);
    const r = await repo.erinnern({ profil: david.profil_id, email: david.email, tage: david.offen, absender: ICH });
    expect(r.kanal).toBe("team");
    expect(r.text).toBe(erinnerungText(david.offen));
    expect(aufrufe).toEqual([]);
    expect(Z.senden).not.toHaveBeenCalled();
    expect((await repo.standLesen({ von: "2026-10-25", bis: HEUTE })).personen.find((p) => p.profil_id === DEMO_PROFILE.david).heute_erinnert).toBe(true);
  });
});

// ------------------------------------------------------------------ ④
describe("④ l'écran « Tagesbericht · Stand »", () => {
  const ICH = "p-ich";
  const STAND = {
    heute: HEUTE, von: "2026-11-23", bis: HEUTE,
    personen: [
      { profil_id: "p-bert", email: "bert.berg@demo.invalid", offen: ["2026-11-23"], erfasst: 0, soll: 1, letzter_tag: "2026-11-20", letzte_erinnerung: "2026-11-24T08:15:00.000Z", heute_erinnert: true },
      { profil_id: "p-carl", email: "carl.conrad@demo.invalid", offen: [], erfasst: 1, soll: 1, letzter_tag: "2026-11-23", letzte_erinnerung: null, heute_erinnert: false },
      { profil_id: "p-dora", email: "dora.dietz@demo.invalid", offen: ["2026-11-19", "2026-11-23", "2026-11-20"], erfasst: 0, soll: 3, letzter_tag: null, letzte_erinnerung: null, heute_erinnert: false },
      { profil_id: ICH, email: "ich.selbst@demo.invalid", offen: ["2026-11-23"], erfasst: 0, soll: 1, letzter_tag: null, letzte_erinnerung: null, heute_erinnert: false },
    ],
  };
  const ansicht = (props = {}) => createElement(ErfassungsStandAnsicht, { stand: STAND, ich: ICH, ...props });

  it("en retard d'abord (le plus de jours ouverts en haut), puis à jour ; pastilles, « n Tage offen », dernier jour, dernier rappel", () => {
    const html = renderToStaticMarkup(ansicht());
    const ordre = [...html.matchAll(/data-profil="([^"]+)"/g)].map((m) => m[1]);
    expect(ordre).toEqual(["p-dora", "p-bert", ICH, "p-carl"]);
    expect(html).toContain("Nicht auf dem Laufenden · 3");
    expect(html).toContain("Auf dem Laufenden · 1");
    expect(html).toContain("3 Tage offen");
    expect(html).toContain('<time dateTime="2026-11-19">Do 19.11.</time>');
    expect(html).toContain("Dora Dietz");
    expect(html).toContain("Zuletzt erfasst: Fr 20.11.2026");
    expect(html).toContain("Zuletzt erinnert: Di 24.11.2026");
    expect(html).toContain("Zuletzt erinnert: noch nie");
    expect(html).toMatch(/class="tb-stand-person tb-stand-person--ok"[^>]*data-profil="p-carl"/);
    expect(html).toContain("23.11.2026 – 24.11.2026 · offen zählt bis gestern");
  });

  it("C1 (FIX5) : « Zuletzt erinnert » = le jour de Berlin seul (comme « Zuletzt erfasst ») — aucune heure nulle part dans le DOM du Stand", () => {
    // 23:30 UTC le 24 = le 25 à Berlin : c'est le jour de Berlin qui s'affiche, jamais l'heure
    const spaet = { ...STAND, personen: STAND.personen.map((p) => (p.profil_id === "p-bert" ? { ...p, letzte_erinnerung: "2026-11-24T23:30:00.000Z" } : p)) };
    expect(renderToStaticMarkup(ansicht({ stand: spaet }))).toContain("Zuletzt erinnert: Mi 25.11.2026");
    const meldung = { profil_id: "p-dora", fehler: true, text: "x", nachtragen: { id: "e1", kanal: "fehlgeschlagen" } };
    for (const props of [{}, { stand: spaet }, { vorschau: "p-dora" }, { meldung }, { laedt: true }, { bandAn: true }]) {
      const html = renderToStaticMarkup(ansicht(props));
      expect(html, JSON.stringify(props)).not.toMatch(/\d{1,2}:\d{2}/);
    }
  });

  it("« Erinnern » : un tb-knopf (44 px), grisé avec sa raison quand rappelé aujourd'hui ou soi-même", () => {
    const knoepfe = finde(ansicht(), (e) => e.type === "button" && e.props["data-aktion"] === "erinnern");
    expect(knoepfe).toHaveLength(3);   // Carl est à jour : pas de bouton
    for (const k of knoepfe) expect(k.props.className).toBe("tb-knopf");
    const [dora, bert, ich] = knoepfe;
    expect(dora.props.disabled).toBe(false);
    expect(bert.props.disabled).toBe(true);
    expect(bert.props["aria-describedby"]).toBe("tb-stand-grund-p-bert");
    expect(ich.props.disabled).toBe(true);
    const html = renderToStaticMarkup(ansicht());
    expect(html).toContain(`<span id="tb-stand-grund-p-bert" class="tb-stand-grund">${GRUND_HEUTE}</span>`);
    expect(html).toContain(GRUND_SELBST);
    expect(sperrGrund({ profil_id: "x", heute_erinnert: false }, ICH)).toBeNull();
  });

  it("le clic ouvre l'aperçu ; l'aperçu montre le message et « Über Team senden » ; Abbrechen le ferme", () => {
    const onVorschau = vi.fn(), onSenden = vi.fn(), onAbbrechen = vi.fn();
    const [dora] = finde(ansicht({ onVorschau }), (e) => e.type === "button" && e.props["data-aktion"] === "erinnern");
    dora.props.onClick();
    expect(onVorschau).toHaveBeenCalledWith("p-dora");
    const offen = ansicht({ vorschau: "p-dora", onSenden, onAbbrechen });
    const html = renderToStaticMarkup(offen);
    expect(html).toContain("Erinnerung: Bitte trage deinen Tagesbericht für Do 19.11., Fr 20.11., Mo 23.11. nach.");
    expect(html).toContain("An: Dora Dietz · über Team");
    const senden = finde(offen, (e) => e.type === "button" && e.props["data-aktion"] === "senden")[0];
    expect(senden.props.className).toBe("tb-knopf-prim");
    expect(text(senden)).toBe("Über Team senden");
    senden.props.onClick();
    expect(onSenden.mock.calls[0][0]).toMatchObject({ profil_id: "p-dora", offen: ["2026-11-19", "2026-11-20", "2026-11-23"] });
    finde(offen, (e) => e.type === "button" && e.props["data-aktion"] === "abbrechen")[0].props.onClick();
    expect(onAbbrechen).toHaveBeenCalled();
    // pendant l'envoi : grisé
    const laeuft = finde(ansicht({ vorschau: "p-dora", laeuft: true }), (e) => e.type === "button" && e.props["data-aktion"] === "senden")[0];
    expect(laeuft.props.disabled).toBe(true);
  });

  it("l'envoi : « Über Team gesendet. » ou le message du refus, sous la bonne personne", async () => {
    const zeile = standListe(STAND).verzug[0];
    const ok = await erinnerungSenden({ zeile, erinnern: async () => ({ id: "e1", text: "…", kanal: "team" }), absender: { id: ICH } });
    expect(ok).toEqual({ profil_id: "p-dora", fehler: false, text: GESENDET });
    const nein = await erinnerungSenden({ zeile, erinnern: async () => ({ fehler: "Heute schon erinnert", code: "22023" }) });
    expect(nein).toEqual({ profil_id: "p-dora", fehler: true, text: "Heute schon erinnert" });
    const html = renderToStaticMarkup(ansicht({ meldung: nein }));
    expect(html).toContain('<p class="tb-stand-meldung tb-fehler" role="alert">Heute schon erinnert</p>');
    expect(renderToStaticMarkup(ansicht({ meldung: ok }))).toContain('class="tb-stand-meldung tb-gespeichert" role="status"');
  });

  it("C2 (FIX5) : le vermerk manqué — le message (role alert) et « Erneut versuchen » (tb-knopf, 44 px) sous la bonne personne ; le clic rend la meldung", () => {
    const meldung = { profil_id: "p-dora", fehler: true, text: VERMERK_NICHT, nachtragen: { id: "e1", kanal: "fehlgeschlagen" } };
    const onNachtragen = vi.fn();
    const el = ansicht({ meldung, onNachtragen });
    const html = renderToStaticMarkup(el);
    expect(html).toContain(`<p class="tb-stand-meldung tb-fehler" role="alert">${VERMERK_NICHT}</p>`);
    const k = finde(el, (e) => e.type === "button" && e.props["data-aktion"] === "vermerk-erneut");
    expect(k).toHaveLength(1);
    expect(k[0].props.className).toBe("tb-knopf");
    expect(text(k[0])).toBe("Erneut versuchen");
    k[0].props.onClick();
    expect(onNachtragen).toHaveBeenCalledWith(meldung);
    expect(finde(ansicht({ meldung, laeuft: true }), (e) => e.type === "button" && e.props["data-aktion"] === "vermerk-erneut")[0].props.disabled).toBe(true);
    // sans vermerk manqué : pas de bouton
    expect(html.match(/data-aktion="vermerk-erneut"/g)).toHaveLength(1);
    expect(renderToStaticMarkup(ansicht({ meldung: { profil_id: "p-dora", fehler: true, text: TEAM_NICHT } }))).not.toContain("vermerk-erneut");
  });

  it("le filtre de période : trois boutons tb-knopf, l'actif tb-knopf-prim et aria-pressed ; le clic change la période", () => {
    const onArt = vi.fn();
    const k = finde(ansicht({ art: "monat", onArt }), (e) => e.type === "button" && e.props["data-zeitraum"]);
    expect(k.map((x) => [x.props["data-zeitraum"], x.props.className, x.props["aria-pressed"]])).toEqual([
      ["woche", "tb-knopf", false], ["monat", "tb-knopf tb-knopf-prim", true], ["dreissig", "tb-knopf", false]]);
    k[2].props.onClick();
    expect(onArt).toHaveBeenCalledWith("dreissig");
  });

  it("jamais un texte, un statut, une heure de travail ; état vide, chargement, refus", () => {
    const html = renderToStaticMarkup(ansicht());
    for (const w of ["krank", "Urlaub", "Status", "Std.", "erledigt"]) expect(html, w).not.toContain(w);
    expect(renderToStaticMarkup(ansicht({ stand: { heute: HEUTE, von: HEUTE, bis: HEUTE, personen: [] } }))).toContain("Im Zeitraum ist niemand zugeordnet.");
    expect(renderToStaticMarkup(ansicht({ stand: null, laedt: true }))).toContain("Wird geladen …");
    expect(renderToStaticMarkup(ansicht({ stand: null, fehler: { fehler: "Tagesbericht-Erinnerung ist ausgeschaltet", code: "42501" } })))
      .toContain('<p class="tb-fehler" role="alert">Tagesbericht-Erinnerung ist ausgeschaltet</p>');
    expect(namenAusKonten([{ id: "a", name: "Anna A." }, { id: "b", name: " " }, null])).toEqual({ a: "Anna A." });
  });

  it("la vue entière (hooks réels, démo) se rend : titre, filtres, aucune requête", () => {
    Z.demo = true;
    const html = renderToStaticMarkup(createElement(ErfassungsStand, { heute: HEUTE, konto: { id: DEMO_ICH } }));
    expect(html).toContain("Tagesbericht · Stand");
    expect(html).toContain('data-zeitraum="woche"');
    expect(aufrufe).toEqual([]);
  });

  it("les écrans du module ne lisent ni n'importent la paie", () => {
    for (const f of ["src/modules/tagesbericht/components/ErfassungsStand.jsx", "src/modules/tagesbericht/erinnerung.js"]) {
      const src = fs.readFileSync(path.join(process.cwd(), f), "utf8");
      expect(src, f).not.toMatch(/from\s+["'][^"']*(lohn|abwesenheit|zeitbefund|stundenzettel)[^"']*["']/i);
      expect(src, f).not.toMatch(/dangerouslySetInnerHTML|style=\{\{/);
    }
  });
});

// ------------------------------------------------------------------ ④bis
describe("④bis la bande : bandMelden (défaut true ; false = onglet de TagesberichteTeam, n'annonce rien)", () => {
  const rendu = (props) => renderToStaticMarkup(createElement(ErfassungsStand, { heute: HEUTE, konto: { id: DEMO_ICH }, ...props }));
  it("par défaut : l'écran s'annonce sous sa vue ; bande allumée → pas de ligne de titre propre", () => {
    Z.demo = true; Z.band = true;
    const html = rendu({});
    expect(Z.meldungen).toHaveLength(1);
    expect(Z.meldungen[0][0]).toBe("tagesbericht_stand");
    expect(Z.meldungen[0][1]).toMatchObject({ bereiche: [], zentrale: { titel: "Tagesbericht · Stand" } });
    expect(html).not.toContain('data-anker="tagesbericht.stand.titel"');
  });
  it("bandMelden={false} : RIEN n'est annoncé (null), la bande n'est pas consultée, la ligne de titre discrète reste", () => {
    Z.demo = true; Z.band = true;
    const html = rendu({ bandMelden: false });
    expect(Z.meldungen).toEqual([["tagesbericht_stand", null]]);
    expect(Z.gefragt).toBe(0);
    expect(html).toContain('<p class="tb-kopf-unter" data-anker="tagesbericht.stand.titel"><strong>Tagesbericht · Stand</strong>');
    expect(html).toContain('data-zeitraum="woche"');
  });
  it("bande éteinte : avec ou sans annonce, la ligne de titre se rend (repli)", () => {
    Z.demo = true; Z.band = false;
    for (const b of [true, false]) expect(rendu({ bandMelden: b }), String(b)).toContain('data-anker="tagesbericht.stand.titel"');
  });
});

// ------------------------------------------------------------------ ⑤
describe("⑤ le complément du câblage (A12-APP-PATCH.md) se pose sur l'après d'A10", () => {
  const lies = (f) => fs.readFileSync(path.join(process.cwd(), "docs", "tagesbericht", f), "utf8");
  const bloecke = (doc) => Object.fromEntries([...doc.matchAll(/## (enteteModell\.js · )?[Ll]igne (\d+)\n[\s\S]*?#### avant\n\n~~~~text\n([\s\S]*?)\n~~~~\n\n#### après\n\n~~~~text\n([\s\S]*?)\n~~~~/g)]
    .map((m) => [(m[1] ? "E" : "A") + m[2], { vorher: m[3], nachher: m[4] }]));
  const A10 = bloecke(lies("A10-APP-PATCH.md"));
  const A12 = bloecke(lies("A12-APP-PATCH.md"));
  it("quatre remplacements, chacun sur l'« après » d'A10, une seule ligne", () => {
    expect(Object.keys(A12).sort()).toEqual(["A4037", "A6127", "A717", "E25"]);
    for (const [k, b] of Object.entries(A12)) {
      expect(A10[k], k).toBeTruthy();
      expect(b.vorher, k).toBe(A10[k].nachher);
      expect(b.nachher.includes("\n"), k).toBe(false);
      expect(b.nachher).not.toBe(b.vorher);
    }
  });
  it("l'« après » n'ajoute que le stand : ôter les fragments A12 rend l'« après » d'A10", () => {
    const ohne = (t) => t
      .replace(",darfTagesberichtStand as tagesberichtStandDarf", "")
      .replace('const TagesberichtStand=faul(()=>import("../modules/tagesbericht/components/ErfassungsStand.jsx"));', "")
      .replace(',"tagesbericht:erinnerung":"an"', "")
      .replace(/ ; A12 \(lot 5\)[^*]*\*\//, " */")
      .replace(",darfStand:tagesberichtStandDarf(sitzung.drole)", "")
      .replace('{view==="tagesbericht_stand"&&<TagesberichtStand konto={props.account}/>}', "")
      .replace(', "tagesbericht_stand"]', "]");
    for (const [k, b] of Object.entries(A12)) expect(ohne(b.nachher), k).toBe(b.vorher);
    expect(A12.A4037.nachher).toContain("istLeitung:istAdmin(sitzung.drole),darfStand:tagesberichtStandDarf(sitzung.drole)}");
    expect(A12.E25.nachher).toContain('"tagesberichte_team", "tagesbericht_stand"]');
  });
  // A10e (25.11.2026) : deux états admis seulement (aide _patchStand.js) — « offen » : les « avant » d'A10 à leurs
  // lignes ; « gesetzt » (jeton 38c00245e8) : les « après » d'A12, et le fichier vivant = base d'hier + A10 + A12
  // + AERSATZ (A-ersatz, App.jsx l.6126 seule ; enteteModell.js n'en a aucune ligne).
  it("App.jsx et enteteModell.js : rien de posé, ou A10 PUIS A12 posés mot pour mot — jamais un état entre deux", () => {
    const S = patchStand();
    expect(S.fehler, `état « ${S.zustand} »`).toEqual([]);
    const app = S.dateien.app, em = S.dateien.entete;
    for (const n of [717, 4037, 6127]) {
      expect(app.basisZeilen[n - 1], `${n} : l'« avant » d'A10 sur la base d'hier`).toBe(A10["A" + n].vorher);
      expect(app.liveZeilen[n - 1], `${n} : ${S.zustand}`).toBe(S.zustand === "gesetzt" ? (n === 6127 ? S.HERKUNFT[0].nachher : A12["A" + n].nachher) : A10["A" + n].vorher);   // 6127 posé : C (C-APP-PATCH) sur l'« après » d'A12, puis SIGNALE (SIGNALE-APP-PATCH, m3/tb-app2) sur l'« après » de C, puis HERKUNFT (HERKUNFT-APP-PATCH, M9) sur celui de SIGNALE
    }
    expect(em.basisZeilen[24]).toBe(A10.E25.vorher);
    expect(em.liveZeilen[24], `enteteModell.js:25 : ${S.zustand}`).toBe(S.zustand === "gesetzt" ? A12.E25.nachher : A10.E25.vorher);
    // la ligne 4041 d'A10 ne change pas avec A12 : posé, c'est l'« après » d'A10
    expect(app.liveZeilen[4040]).toBe(S.zustand === "gesetzt" ? A10.A4041.nachher : A10.A4041.vorher);
    // la ligne 6126 (A-ersatz) : ni A10 ni A12 ne la touchent ; posé, c'est l'« après » d'AERSATZ
    expect(app.basisZeilen[6125]).toBe(S.AERSATZ[0].vorher);
    expect(app.liveZeilen[6125], `6126 : ${S.zustand}`).toBe(S.zustand === "gesetzt" ? S.AERSATZ[0].nachher : S.AERSATZ[0].vorher);
    if (S.zustand === "gesetzt") {
      const hin = (zeilen, plan) => zeilen.map((z, i) => { for (const b of plan) if (b.n === i + 1 && z === b.vorher) z = b.nachher; return z; });
      expect(S.C[0].vorher).toBe(A12.A6127.nachher);
      expect(S.SIGNALE[0].vorher).toBe(S.C[0].nachher); expect(S.HERKUNFT[0].vorher).toBe(S.SIGNALE[0].nachher); expect(S.HINTORANGE.map((b) => b.n)).toEqual([12201, 15039]); expect(S.AUDITA1.map((b) => b.n)).toEqual([332, 20067]);   // M9 : HINTORANGE, deux lignes qu'aucune autre couche ne touche
      expect(hin(hin(hin(hin(hin(hin(hin(app.basisZeilen, app.a10), app.a12), app.aersatz), app.c), app.c2), app.signale), app.herkunft).map((z, i) => { const b = app.hintorange.find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = app.b6bis.find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = app.l1plan.find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = app.audita1.find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = (app.f2flotte || []).find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = app.krankoffen.find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = (app.g2msgs || []).find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = (app.gespraech2 || []).find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = (app.mobilb || []).find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = (app.meinzwilling || []).find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = (app.rechnungnr || []).find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = [...(app.z1modulband || []), ...(app.z1luecken || []), ...(app.z1r7 || []), ...(app.vorspeichern || []), ...(app.z1audit || []), ...(app.z1machat || []), ...(app.z1klartext || []), ...(app.z1antragmodal || []), ...(app.n2ecrans || []), ...(app.f5b || []), ...(app.q10a11y || []), ...(app.z1l202 || []), ...(app.z1wirkung || []), ...(app.v394 || []), ...(app.entlasten || []), ...(app.wochenplan1215 || [])].find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).map((z, i) => { const b = (app.zwsteuerung || []).find((x) => x.n === i + 1); return b && z === b.vorher ? b.nachher : z; }).join("\n") === app.live, "App.jsx = base + A10 + A12 + AERSATZ + C + C2 + SIGNALE + HERKUNFT + HINTORANGE + B6BIS + L1PLAN + AUDITA1 + F2FLOTTE + KRANKOFFEN + G2MSGS + GESPRAECH2 + MOBILB + MEINZWILLING").toBe(true);   /* vague 3 F2 (30.11) : + F2FLOTTE (l.7746, 7754), après AUDITA1 */   // M9 B6bis-2 (30.11) : + B6BIS (docs/einsatzsteuerung/B6BIS-APP-PATCH.md, l.74 et l.13024) (hier : jusqu'à HINTORANGE) ; L1 (30.11) : + L1PLAN après B6BIS   // M9 C24-2 (30.11) : + GESPRAECH2 (GESPRAECH2-APP-PATCH.md, l.403 et l.13540) (hier : jusqu'à G2MSGS)
      expect(em.aersatz).toEqual([]);
      expect(em.c).toEqual([]);
      expect(em.c2).toEqual([]);
      expect(em.signale).toEqual([]); expect(em.herkunft).toEqual([]); expect(em.hintorange).toEqual([]); expect(em.b6bis).toEqual([]); expect(em.l1plan).toEqual([]); expect(em.audita1).toEqual([]); expect(em.krankoffen).toEqual([]); expect(em.g2msgs || []).toEqual([]); expect(em.gespraech2 || []).toEqual([]); expect(em.mobilb || []).toEqual([]);   // L1 (30.11) : L1PLAN, App.jsx seul   // M9 C24-2 (30.11) : + GESPRAECH2 (GESPRAECH2-APP-PATCH.md, l.403 et l.13540) (hier : jusqu'à G2MSGS)
      expect(hin(hin(em.basisZeilen, em.a10), em.a12).join("\n") === em.live, "enteteModell.js = base + A10 + A12").toBe(true);
    }
  });
});
