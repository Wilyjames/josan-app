// 08.11.2026 · KOMM-DESIGN-7 — câblage client de l'API B.k7-s c, b, a, d (fil Alle typé, rôle de l'auteur, leser, réactions)
// et la garde nurLesen exigée par C.aud-droits (eb0130cc3b) sur f, g et tout ce qui est neuf.
// Mutant : retirer la garde (`nurAnsicht` → false) dans kommServer.js fait rougir le premier bloc.
import { describe, it, expect, vi, beforeEach } from "vitest";

const rpcSpy = vi.fn();
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => rpcSpy(...a) } }));

const { kommServer, alleAnzeige, alleInhalt, alleTypisiert, _alleTypisiertVergessen, gruppeErledigbar } = await import("../kommServer.js");
const { QUICK } = await import("../komm/kommAnsicht.js");
const { REAKTIONEN } = await import("../../chat/reaktionen.js");
const { _kommWeltBauen } = await import("../../../lib/demo/kommWelt.js");

const fehlt = { data: null, error: { code: "PGRST202", message: "Could not find the function public.x" } };
const ok = (data) => ({ data, error: null });

beforeEach(() => { rpcSpy.mockReset(); _alleTypisiertVergessen(); });

describe("komm-design-7 · garde nurLesen (C.aud-droits)", () => {
  it("sous nurLesen : aucune lecture ni écriture serveur (f, g, c, b, 260970), tout rend null", async () => {
    const o = { nurLesen: true };
    rpcSpy.mockResolvedValue(ok([{ id: "x" }]));
    const r = await Promise.all([
      kommServer.statusLesen(o), kommServer.gruppeGelesen("g1", o), kommServer.alleSenden("a1", { text: "t" }, o),
      kommServer.alleErledigt("a1", o), kommServer.alleReaktionenLesen(o), kommServer.alleReagieren("a1", "👍", o), kommServer.gruppeErledigt("n1", o),
    ]);
    expect(r).toEqual([null, null, null, null, null, null, null]);
    expect(rpcSpy).not.toHaveBeenCalled();
  });
  it("sous nurLesen : rien des champs neufs n'est affiché (rôle, Erinnerung, Dringend, coches, réactions)", () => {
    const n = { id: "a1", seite: "dispo", mein: true, drole: "chefin", art: "erinnerung", frist: "2026-11-11", dringend: true, leser: 30 };
    expect(alleAnzeige(n, { nurLesen: true, zaehler: { dispo: 2, baustelle: 1 }, reaktionen: [{ nachricht_id: "a1", emoji: "👍", anzahl: 2 }] }))
      .toEqual({ rolle: "Dispo", art: "nachricht", frist: "", erledigt: false, erledigbar: false, dringend: false, stand: null, reacts: [] });
  });
  it("hors nurLesen : f et g appellent leur RPC", async () => {
    rpcSpy.mockResolvedValue(ok("2026-11-08T08:00:00Z"));
    expect(await kommServer.gruppeGelesen("g1", { nurLesen: false })).toBe("2026-11-08T08:00:00Z");
    expect(rpcSpy).toHaveBeenCalledWith("team_gruppe_gelesen_setzen", { p_gruppe: "g1" });
    rpcSpy.mockResolvedValue(ok([]));
    expect(await kommServer.statusLesen()).toEqual([]);
    expect(rpcSpy).toHaveBeenLastCalledWith("dispo_status_lesen", {});
  });
});

describe("komm-design-7 · API c, a, d, b", () => {
  it("a · DROLE_LABEL pour un auteur Dispo, funktion brute pour un MA, sinon l'ancien repli", () => {
    expect(alleAnzeige({ id: "1", seite: "dispo", drole: "chefin" }).rolle).toBe("Geschäftsführung");
    expect(alleAnzeige({ id: "1", seite: "dispo", drole: "inconnu" }).rolle).toBe("Dispo");
    expect(alleAnzeige({ id: "1", seite: "baustelle", funktion: "SAKRA" }).rolle).toBe("SAKRA");
    expect(alleAnzeige({ id: "1", seite: "baustelle" }).rolle).toBe("");
  });
  it("d · lu par tous si leser ≥ dispo + baustelle − 1 ; sans leser ni zaehler, pas de coche", () => {
    const z = { dispo: 19, baustelle: 8 };
    expect(alleAnzeige({ id: "1", mein: true, leser: 26 }, { zaehler: z }).stand).toBe("gelesen");
    expect(alleAnzeige({ id: "1", mein: true, leser: 30 }, { zaehler: z }).stand).toBe("gelesen");
    expect(alleAnzeige({ id: "1", mein: true, leser: 25 }, { zaehler: z }).stand).toBe("zugestellt");
    expect(alleAnzeige({ id: "1", mein: true }, { zaehler: z }).stand).toBeNull();
    expect(alleAnzeige({ id: "1", mein: true, leser: 3 }).stand).toBeNull();
    expect(alleAnzeige({ id: "1", mein: false, leser: 26 }, { zaehler: z }).stand).toBeNull();
  });
  it("c · Erinnerung : frist, erledigt (le mien), « Als erledigt markieren » seulement vivante et pas faite ; dringend", () => {
    expect(alleAnzeige({ id: "1", art: "erinnerung", frist: "2026-11-11", erledigt: false })).toMatchObject({ art: "erinnerung", frist: "2026-11-11", erledigbar: true, erledigt: false });
    expect(alleAnzeige({ id: "1", art: "erinnerung", frist: "2026-11-11", erledigt: true })).toMatchObject({ erledigbar: false, erledigt: true });
    expect(alleAnzeige({ id: "1", art: "erinnerung", zurueckgezogen: true }).erledigbar).toBe(false);
    expect(alleAnzeige({ id: "1", dringend: true })).toMatchObject({ art: "nachricht", dringend: true, erledigbar: false });
    expect(alleInhalt("t", { art: "erinnerung", frist: "2026-11-11", dringend: true })).toEqual({ text: "t", art: "erinnerung", frist: "2026-11-11", dringend: true });
    expect(alleInhalt("t", { art: "nachricht", frist: "2026-11-11" })).toEqual({ text: "t" });
  });
  it("b · réactions : les lignes du message, dans l'ordre des six emojis, la mienne marquée", () => {
    const rows = [{ nachricht_id: "1", emoji: "🙏", anzahl: 1, meine: true, namen: ["Du"] }, { nachricht_id: "1", emoji: "👍", anzahl: 3, meine: false, namen: [] },
      { nachricht_id: "2", emoji: "👍", anzahl: 9 }, { nachricht_id: "1", emoji: "😮", anzahl: 0 }];
    expect(alleAnzeige({ id: "1" }, { reaktionen: rows, ordnung: QUICK }).reacts).toEqual([
      { emoji: "👍", zahl: 3, mein: false, namen: [] }, { emoji: "🙏", zahl: 1, mein: true, namen: ["Du"] }]);
    expect(alleAnzeige({ id: "1" }, { reaktionen: null }).reacts).toEqual([]);
  });
  it("c · envoi : la RPC typée d'abord ; absente, un texte simple part par l'ancienne, un contenu typé ne part pas amputé", async () => {
    rpcSpy.mockResolvedValueOnce(ok({ id: "a1", neu: true }));
    expect(await kommServer.alleSenden("a1", { text: "t", dringend: true })).toEqual({ id: "a1", neu: true });
    expect(rpcSpy).toHaveBeenCalledWith("team_alle_senden", { p_id: "a1", p_inhalt: { text: "t", dringend: true } });
    expect(alleTypisiert(null)).toBe(true);
    _alleTypisiertVergessen(); rpcSpy.mockReset();
    rpcSpy.mockResolvedValueOnce(fehlt).mockResolvedValueOnce(ok({ id: "a2", neu: true }));
    expect(await kommServer.alleSenden("a2", { text: "t" })).toEqual({ id: "a2", neu: true });
    expect(rpcSpy).toHaveBeenLastCalledWith("team_alle_senden", { p_id: "a2", p_text: "t" });
    expect(alleTypisiert(null)).toBe(false);
    rpcSpy.mockReset(); rpcSpy.mockResolvedValueOnce(fehlt);
    await expect(kommServer.alleSenden("a3", { text: "t", art: "erinnerung", frist: "2026-11-11" })).rejects.toThrow();
    expect(rpcSpy).toHaveBeenCalledTimes(1);
  });
  it("c · le serveur typé se reconnaît à la lecture (champ de c, a ou d) ; l'ancien serveur, non", () => {
    expect(alleTypisiert({ nachrichten: [{ id: "1", text: "x", wer: "A" }] })).toBe(false);
    expect(alleTypisiert({ nachrichten: [{ id: "1", text: "x", funktion: "SAKRA" }] })).toBe(true);
  });
  it("repli SILENCIEUX : RPC absente → null, aucun avertissement ; autre refus d'écriture → lève", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    rpcSpy.mockResolvedValue(fehlt);
    expect(await kommServer.alleErledigt("a1")).toBeNull();
    expect(await kommServer.alleReaktionenLesen()).toBeNull();
    expect(await kommServer.alleReagieren("a1", "👍")).toBeNull();
    expect(await kommServer.gruppeErledigt("n1")).toBeNull();
    expect(warn).not.toHaveBeenCalled();
    expect(rpcSpy).toHaveBeenCalledWith("team_reaktion_setzen", { p_schluessel: "team:alle", p_nachricht: "a1", p_emoji: "👍" });
    expect(rpcSpy).toHaveBeenCalledWith("team_reaktionen_lesen", { p_schluessel: "team:alle" });
    expect(rpcSpy).toHaveBeenCalledWith("dispo_gruppe_erledigt_setzen", { p_id: "n1" });
    rpcSpy.mockResolvedValue({ data: null, error: { code: "22023", message: "keine Erinnerung" } });
    await expect(kommServer.alleErledigt("a1")).rejects.toThrow("keine Erinnerung");
    rpcSpy.mockResolvedValue(ok(null));   // team_reaktion_setzen rend void
    expect(await kommServer.alleReagieren("a1", null)).toBe(true);
    expect(rpcSpy).toHaveBeenLastCalledWith("team_reaktion_setzen", { p_schluessel: "team:alle", p_nachricht: "a1", p_emoji: null });
    warn.mockRestore();
  });
  it("260970 : bouton seulement si dispo_gruppe_lesen rend `erledigt` (RPC posée), pas fait, vivant, hors nurLesen", async () => {
    const { gruppeNormalisieren } = await import("../gruppe.js");
    const n = (x) => gruppeNormalisieren({ nachrichten: [{ id: "n1", von: "a@x", ts: "2026-11-10T08:02:00Z", inhalt: { art: "erinnerung", text: "t", sichtbarAb: "2026-11-13T09:00:00Z" }, ...x }] }).nachrichten[0];
    expect(n({}).erledigt).toBeUndefined();
    expect(gruppeErledigbar(n({}))).toBe(false);                       // serveur d'avant 260970 : pas de bouton
    expect(gruppeErledigbar(n({ erledigt: false }))).toBe(true);
    expect(gruppeErledigbar(n({ erledigt: true }))).toBe(false);
    expect(gruppeErledigbar(n({ erledigt: false }), { nurLesen: true })).toBe(false);
    expect(gruppeErledigbar({ art: "nachricht", erledigt: false })).toBe(false);
    expect(n({ erledigt: "oui" }).erledigt).toBeUndefined();
  });
  it("monde komm : le fil Alle de ph-chat-offen (rôles, Erinnerung, Dringend, lu par tous, réactions des sept emojis du serveur, ✅ comme l'image)", () => {
    const w = _kommWeltBauen(new Date(2026, 10, 12, 9).getTime());   // jeudi
    const a = (id) => alleAnzeige(w.alle.nachrichten.find((n) => n.id === id), { zaehler: w.alle.zaehler, reaktionen: w.alleReaktionen, ordnung: QUICK });
    expect(a("komm-a1")).toMatchObject({ rolle: "Geschäftsführung", stand: "gelesen" });
    expect(a("komm-a1").reacts.map((r) => r.emoji)).toEqual(["👍", "✅"]);
    expect(a("komm-a2")).toMatchObject({ rolle: "Geschäftsführung", art: "erinnerung", frist: "2026-11-18", erledigbar: true });
    expect(a("komm-a3")).toMatchObject({ dringend: true, stand: "gelesen" });
    expect(a("komm-a4").rolle).toBe("Sakra");
    expect(w.alleReaktionen.every((r) => REAKTIONEN.includes(r.emoji))).toBe(true);
  });
});
