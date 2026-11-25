// ============================================================
//  TAGESBERICHT · B · DIALOG — la logique pure (logic.js, section B), le magasin de démo (demo.js, section B,
//  mêmes règles et messages que 20261125220000) et la porte client (dialogRepository.js). Données inventées.
//   ① logique : fadenVon, offenerPunkt, weitergabeZustand (verfallen), weitergabeBloecke, korrigierbar,
//      ungelesenAmTag, offenePunkteSortiert
//   ② démo : Rückmeldung / Antwort, refus (jour futur, texte, art, autre rapport sans leitung → 42501),
//      correction 15 min, retrait ; Braucht GF (doublon, 10 au plus, Dringend d'abord, erledigt) ; Weitergabe (soi,
//      tâche non tenue 42501, déjà tenue, chaîne, accepter → themenAm du rapport, clé AUS → rien)
//   ③ porte : chaque RPC nommée EN LITTÉRAL existe dans la migration ; arguments ; refus → { fehler, code }
//   ④ non-fuite : la démo d'un collègue ne rend jamais « krank » ni un texte d'autrui
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { fadenVon, offenerPunkt, weitergabeZustand, weitergabeBloecke, korrigierbar, ungelesenAmTag, offenePunkteSortiert } from "../logic.js";
import { demoDialogErstellen, demoSpeicherErstellen, DEMO_PROFILE, DEMO_THEMEN } from "../demo.js";
import { dialogRepository, _bancDialogClientSetzen, dialogKennung } from "../dialogRepository.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { tagesberichtDialogAn } from "../schalter.js";

const HEUTE = "2026-11-25";   // mercredi
const T = DEMO_THEMEN, P = DEMO_PROFILE;
const n = (id, datum, thema, extra = {}) => ({ id, datum, thema_id: thema, art: "rueckmeldung", eigen: false, zurueckgezogen: false,
  erstellt_am: `${datum}T10:00:00.000Z`, korrigierbar_bis: `${datum}T10:15:00.000Z`, ...extra });

describe("① la logique pure du dialogue", () => {
  const dialog = {
    nachrichten: [n("b", "2026-11-24", null, { erstellt_am: "2026-11-24T11:00:00.000Z" }), n("a", "2026-11-24", null), n("c", "2026-11-24", T.rueckfragen),
      n("d", "2026-11-24", null, { eigen: true, art: "antwort", erstellt_am: "2026-11-24T12:00:00.000Z" })],
    gelesen: { "2026-11-24": "2026-11-24T10:30:00.000Z" },
    punkte: [{ id: "p1", datum: "2026-11-24", thema_id: T.rueckfragen, status: "offen" }, { id: "p2", datum: "2026-11-24", thema_id: null, status: "erledigt" }],
    weitergaben: { erhalten: [
      { id: "w1", thema_id: T.post, titel: "Post und Ablage", position: 10, funktion_id: "verwaltung", funktion_name: "Verwaltung", datum: HEUTE, status: "angenommen", von_name: "Carla" },
      { id: "w2", thema_id: T.bewerbungen, titel: "Bewerbungen sichten", position: 20, funktion_id: "verwaltung", funktion_name: "Verwaltung", datum: HEUTE, status: "angeboten" },
      { id: "w3", thema_id: T.nachweise, titel: "LN", funktion_id: "abrechnung", funktion_name: "Abrechnung", datum: "2026-11-26", status: "angenommen" },
    ] },
  };
  it("fadenVon : un fil = (jour, tâche|null), dans l'ordre d'écriture", () => {
    expect(fadenVon(dialog, "2026-11-24", null).map((x) => x.id)).toEqual(["a", "b", "d"]);
    expect(fadenVon(dialog, "2026-11-24", T.rueckfragen).map((x) => x.id)).toEqual(["c"]);
    expect(fadenVon(dialog, "2026-11-23", null)).toEqual([]);
    expect(fadenVon(null, "2026-11-24")).toEqual([]);
  });
  it("offenerPunkt : le point ouvert du fil seulement", () => {
    expect(offenerPunkt(dialog, "2026-11-24", T.rueckfragen).id).toBe("p1");
    expect(offenerPunkt(dialog, "2026-11-24", null)).toBeNull();
  });
  it("weitergabeZustand : offerte et jour passé = verfallen (calculé)", () => {
    expect(weitergabeZustand({ status: "angeboten", datum: "2026-11-24" }, HEUTE)).toBe("verfallen");
    expect(weitergabeZustand({ status: "angeboten", datum: HEUTE }, HEUTE)).toBe("angeboten");
    expect(weitergabeZustand({ status: "angenommen", datum: "2026-11-24" }, HEUTE)).toBe("angenommen");
  });
  it("weitergabeBloecke : seulement les acceptées du jour, sans les tâches déjà montrées, bloc `weitergabe`", () => {
    const b = weitergabeBloecke(dialog, HEUTE, []);
    expect(b).toHaveLength(1);
    expect(b[0]).toMatchObject({ weitergabe: true, vertretung: false, von_name: "Carla", funktion: { id: "verwaltung", name: "Verwaltung" } });
    expect(b[0].themen.map((t) => t.id)).toEqual([T.post]);
    expect(weitergabeBloecke(dialog, HEUTE, [T.post])).toEqual([]);
  });
  it("korrigierbar : le sien, non retiré, dans les 15 minutes", () => {
    const m = n("x", "2026-11-24", null, { eigen: true });
    expect(korrigierbar(m, Date.parse("2026-11-24T10:14:00Z"))).toBe(true);
    expect(korrigierbar(m, Date.parse("2026-11-24T10:16:00Z"))).toBe(false);
    expect(korrigierbar({ ...m, eigen: false }, Date.parse("2026-11-24T10:01:00Z"))).toBe(false);
    expect(korrigierbar({ ...m, zurueckgezogen: true }, Date.parse("2026-11-24T10:01:00Z"))).toBe(false);
  });
  it("ungelesenAmTag : l'autre côté, après la dernière lecture", () => {
    expect(ungelesenAmTag(dialog, "2026-11-24")).toBe(1);   // b (11:00) ; a et c (10:00) avant la lecture (10:30) ; d est le sien
    expect(ungelesenAmTag({ ...dialog, gelesen: {} }, "2026-11-24")).toBe(3);
  });
  it("offenePunkteSortiert : Dringend d'abord, puis le plus ancien", () => {
    const l = offenePunkteSortiert([{ id: "a", dringend: false, gesetzt_am: "1" }, { id: "b", dringend: true, gesetzt_am: "3" }, { id: "c", dringend: false, gesetzt_am: "0" }]);
    expect(l.map((x) => x.id)).toEqual(["b", "c", "a"]);
  });
});

describe("② le magasin de démo suit les règles du serveur", () => {
  let basis, d;
  beforeEach(() => {
    basis = demoSpeicherErstellen({ heute: HEUTE });
    d = demoDialogErstellen({ heute: HEUTE, basis });
  });
  afterEach(() => schalterLeserSetzen(null));
  it("la démo montre un fil de la GF, une réponse, des points ouverts, des offres", () => {
    const l = d.lesen({ von: "2026-11-01", bis: "2026-11-30" });
    expect(l.rolle).toBe("selbst");
    expect(l.nachrichten.some((x) => x.art === "rueckmeldung" && x.von_name === "Geschäftsführung")).toBe(true);
    expect(l.weitergaben.erhalten.map((w) => w.status).sort()).toEqual(["angeboten", "angenommen"]);
    expect(d.punkteOffen().punkte[0].dringend).toBe(true);
  });
  it("Rückmeldung de la GF sur un autre ; refus · jour futur, texte vide, art inconnue, kennung → 22023", () => {
    const r = d.schreiben({ profil: P.ben, datum: "2026-11-24", text: "Danke", clientId: "kennung-test-1" });
    expect(r).toMatchObject({ art: "rueckmeldung", von_name: "Geschäftsführung" });
    expect(d.schreiben({ profil: P.ben, datum: "2026-11-26", text: "x", clientId: "kennung-test-2" }).code).toBe("22023");
    expect(d.schreiben({ datum: HEUTE, text: "  ", clientId: "kennung-test-3" }).code).toBe("22023");
    expect(d.schreiben({ datum: HEUTE, text: "x", art: "rueckmeldung", clientId: "kennung-test-4" }).code).toBe("22023");
    expect(d.schreiben({ datum: HEUTE, text: "x", clientId: "k" }).code).toBe("22023");
    expect(d.schreiben({ profil: P.ben, datum: "2026-11-24", text: "anders", clientId: "kennung-test-1" }).id).toBe(r.id);   // rejeu
  });
  it("refus · un compte bureau simple ne lit ni n'écrit le rapport d'un autre → 42501", () => {
    const b = demoDialogErstellen({ heute: HEUTE, basis, leitung: false });
    expect(b.lesen({ profil: P.ben, von: HEUTE, bis: HEUTE }).code).toBe("42501");
    expect(b.schreiben({ profil: P.ben, datum: HEUTE, text: "x", clientId: "kennung-test-9" }).code).toBe("42501");
    expect(b.punkteOffen().code).toBe("42501");
    expect(b.punktErledigen({ id: "x" }).code).toBe("42501");
  });
  it("correction dans les 15 minutes (korrekturen sans texte), puis retrait : texte plus rendu", () => {
    const r = d.schreiben({ datum: HEUTE, text: "Erst", clientId: "kennung-korr-1" });
    expect(d.korrigieren({ id: r.id, text: "Zweit" })).toMatchObject({ text: "Zweit", korrigiert: true });
    expect(JSON.stringify(d._stand().nachrichten.find((x) => x.id === r.id).korrekturen)).not.toContain("Erst");
    expect(d.zuruecknehmen({ id: r.id })).toMatchObject({ text: null, zurueckgezogen: true });
    const alt = d.lesen({ von: "2026-11-01", bis: "2026-11-30" }).nachrichten.find((x) => x.art === "rueckmeldung");
    expect(d.korrigieren({ id: alt.id, text: "x" }).code).toBe("42501");
  });
  it("Braucht GF : doublon ouvert → 22023 ; au plus 10 ouverts ; Dringend en tête ; erledigt", () => {
    expect(d.punktSetzen({ datum: HEUTE, thema: T.rueckfragen, clientId: "kennung-gf-0" }).code).toBe("22023");   // la démo en a un
    for (let i = 1; i <= 9; i++) expect(d.punktSetzen({ datum: `2026-11-${String(i + 10).padStart(2, "0")}`, clientId: `kennung-gf-${i}` }).status).toBe("offen");
    const zu = d.punktSetzen({ datum: "2026-11-09", clientId: "kennung-gf-x" });
    expect(zu).toEqual({ fehler: "Zu viele offene Punkte — bitte bündeln", code: "22023" });
    expect(d.punktSetzen({ datum: "2026-12-20", clientId: "kennung-gf-y" }).code).toBe("22023");
    const o = d.punkteOffen().punkte;
    expect(d.punktErledigen({ id: o[0].id })).toMatchObject({ status: "erledigt" });
    expect(d.punkteOffen().punkte.map((x) => x.id)).not.toContain(o[0].id);
  });
  it("Weitergabe : refus · soi, tâche non tenue (42501), déjà tenue, notiz ; accepter → la tâche entre dans themenAm (clé an)", () => {
    expect(d.weitergabeAnbieten({ thema: T.fahrzeuge, datum: HEUTE, an: P.anna, clientId: "kennung-wg-1" }).code).toBe("22023");
    expect(d.weitergabeAnbieten({ thema: T.post, datum: HEUTE, an: P.ben, clientId: "kennung-wg-2" }).code).toBe("42501");
    expect(d.weitergabeAnbieten({ thema: T.fahrzeuge, datum: HEUTE, an: P.david, clientId: "kennung-wg-3" }).code).toBe("22023");   // David tient la Disposition
    expect(d.weitergabeAnbieten({ thema: T.fahrzeuge, datum: "2026-11-24", an: P.carla, clientId: "kennung-wg-4" }).code).toBe("22023");
    expect(d.weitergabeAnbieten({ thema: T.fahrzeuge, datum: HEUTE, an: P.eva, clientId: "kennung-wg-5" }).code).toBe("22023");   // inactive
    expect(d.weitergabeAnbieten({ thema: T.fahrzeuge, datum: HEUTE, an: P.carla, notiz: "x".repeat(281), clientId: "kennung-wg-6" }).code).toBe("22023");
    expect(d.weitergabeAnbieten({ thema: T.fahrzeuge, datum: HEUTE, an: P.carla, clientId: "kennung-wg-7" }).status).toBe("angeboten");
    const angebot = d.lesen({ von: HEUTE, bis: HEUTE }).weitergaben.erhalten.find((w) => w.status === "angeboten");
    expect(d.weitergabeEntscheiden({ id: angebot.id, ja: true })).toMatchObject({ status: "angenommen" });
    expect(d.weitergabeEntscheiden({ id: angebot.id, ja: false }).code).toBe("22023");
    expect(d._angenommen(P.anna, HEUTE).sort()).toEqual([T.post, T.bewerbungen].sort());
  });
  it("la clé : tagesberichtDialogAn() exige le module ET tagesbericht:dialog", () => {
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an" }));
    expect(tagesberichtDialogAn()).toBe(false);
    schalterLeserSetzen(() => ({ "tagesbericht:dialog": "an" }));
    expect(tagesberichtDialogAn()).toBe(false);
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:dialog": "aus" }));
    expect(tagesberichtDialogAn()).toBe(false);
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:dialog": "an" }));
    expect(tagesberichtDialogAn()).toBe(true);
  });
});

describe("③ la porte client du dialogue", () => {
  let aufrufe, antwort;
  beforeEach(() => {
    aufrufe = []; antwort = { data: { ok: true }, error: null };
    _bancDialogClientSetzen({ rpc: (name, args) => { aufrufe.push([name, args]); return Promise.resolve(antwort); } });
  });
  afterEach(() => _bancDialogClientSetzen(null));
  it("chaque RPC est écrite EN LITTÉRAL et existe dans la migration 20261125220000", () => {
    const quelle = fs.readFileSync(path.resolve(process.cwd(), "src/modules/tagesbericht/dialogRepository.js"), "utf8");
    const genannt = [...quelle.matchAll(/supabase\.rpc\("([a-z_]+)"/g)].map((m) => m[1]).sort();
    expect(genannt).toHaveLength(12);
    const mig = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations/20261125220000_tagesbericht_dialog.sql"), "utf8");
    for (const x of genannt) expect(mig, x).toContain(`create or replace function public.${x}(`);
    const code = quelle.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(code).not.toMatch(/dispomsgs|app_state|dispo_nachricht_senden|nachrichtenRepository/);
  });
  it("les arguments du contrat ; une kennung neuve à chaque écriture", async () => {
    await dialogRepository.schreiben({ profil: P.ben, datum: HEUTE, text: "Hallo", erledigt: true });
    expect(aufrufe[0][0]).toBe("tagesbericht_rueckmeldung_schreiben");
    expect(aufrufe[0][1]).toMatchObject({ p_profil: P.ben, p_datum: HEUTE, p_thema: null, p_text: "Hallo", p_erledigt: true });
    expect(aufrufe[0][1].p_client_id).toMatch(/^[A-Za-z0-9_:.-]{8,80}$/);
    expect(dialogKennung()).not.toBe(dialogKennung());
    await dialogRepository.weitergabeEntscheiden({ id: "w", ja: false });
    expect(aufrufe[1]).toEqual(["tagesbericht_weitergabe_entscheiden", { p_id: "w", p_ja: false }]);
  });
  it("un refus devient { fehler, code } (le message allemand du serveur)", async () => {
    antwort = { data: null, error: { code: "22023", message: "Zu viele offene Punkte — bitte bündeln" } };
    expect(await dialogRepository.punktSetzen({ datum: HEUTE })).toEqual({ fehler: "Zu viele offene Punkte — bitte bündeln", code: "22023" });
    antwort = { data: null, error: { code: "42501", message: "permission denied for function x" } };
    expect((await dialogRepository.lesen({ von: HEUTE, bis: HEUTE })).code).toBe("42501");
  });
});

describe("④ non-fuite : un collègue ne lit jamais le statut ni le texte d'autrui", () => {
  it("les offres reçues de Carla ne portent ni texte du rapport ni statut", () => {
    const basis = demoSpeicherErstellen({ heute: HEUTE });
    const carla = demoDialogErstellen({ heute: HEUTE, basis, ich: P.carla, leitung: false });
    const anna = demoDialogErstellen({ heute: HEUTE, basis, ich: P.anna, leitung: false });
    for (const x of [carla.lesen({ von: "2026-11-01", bis: "2026-11-30" }), anna.lesen({ von: "2026-11-01", bis: "2026-11-30" })]) {
      expect(JSON.stringify(x)).not.toMatch(/krank|urlaub|"status":"(buero|homeoffice)"/i);
      for (const w of x.weitergaben.erhalten) expect(Object.keys(w).sort()).toEqual(["datum", "funktion_id", "funktion_name", "id", "notiz", "position", "status", "thema_id", "titel", "verfallen", "von_name"]);
    }
  });
});

describe("A+3 / k97p · korrigierbar", () => {
  it("un message schwärzé ne se corrige jamais, même dans les 15 minutes", async () => {
    const { korrigierbar } = await import("../logic.js");
    const n = { eigen: true, zurueckgezogen: false, korrigierbar_bis: "2026-11-25T08:15:00.000Z" };
    expect(korrigierbar(n, Date.parse("2026-11-25T08:10:00.000Z"))).toBe(true);
    expect(korrigierbar({ ...n, geschwaerzt: true }, Date.parse("2026-11-25T08:10:00.000Z"))).toBe(false);
  });
});
