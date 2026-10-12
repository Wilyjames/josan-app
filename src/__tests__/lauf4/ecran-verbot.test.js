// ============================================================
//  LAUF 4 · K9 · LES ESSAIS INTERDITS, PAR L'INTERFACE PUIS PAR LA BASE (Wortlaut 540, Wortlaut 541).
//
//  Concept §5 : le mauvais acteur se tente deux fois, par l'interface
//  (l'action absente, désactivée, ou refusée avec son motif) puis par la
//  base avec la session du profil (la base doit refuser). Ce banc garde la
//  requête construite, le jugement de chaque réponse, le verdict des deux
//  moitiés, et la retenue d'un DELETE quand l'annulation n'est pas constatée.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  pruefeBasis, basisAnfrage, anfrageBeschreibung, basisUrteil, uiUrteil, verbotVerdikt, loeschenErlaubt, basisNoetig,
} from "../../../scripts/v10/lauf4/ecran/verbot.mjs";

const PATCH = { art: "rest", tabelle: "app_state", methode: "PATCH", filter: { key: "eq.state:lohn" }, body: { value: {} } };

describe("LAUF 4 · K9 · l'essai interdit", () => {
  it("① la requête : vérifiée, avec tx=rollback, et sa description publique sans en-tête", () => {
    expect(pruefeBasis(null).join()).toMatch(/absent/);
    expect(pruefeBasis({ ...PATCH, filter: {} }).join()).toMatch(/toute la table/);
    expect(pruefeBasis({ art: "rest", tabelle: "x; drop", methode: "POST" }).join()).toMatch(/tabelle invalide/);
    expect(pruefeBasis({ art: "rpc", rpc: "lohn_setzen" })).toEqual([]);
    const a = basisAnfrage(PATCH, { supabaseUrl: "https://abcdefgh.supabase.co/", apikey: "k", jeton: "j" });
    expect(a).toMatchObject({ methode: "PATCH", url: "https://abcdefgh.supabase.co/rest/v1/app_state?key=eq.state%3Alohn" });
    expect(a.headers.prefer).toMatch(/tx=rollback/);
    expect(anfrageBeschreibung(a)).toEqual({ methode: "PATCH", pfad: "/rest/v1/app_state?key=eq.state%3Alohn" });
    expect(() => basisAnfrage(PATCH, { supabaseUrl: "https://josan-cockpit.de", apikey: "k", jeton: "j" })).toThrow(/inattendue/);
    expect(basisAnfrage({ art: "rpc", rpc: "lohn_setzen", args: { a: 1 } }, { supabaseUrl: "https://abcdefgh.supabase.co", apikey: "k", jeton: "j" }).pfad).toBe("/rest/v1/rpc/lohn_setzen");
  });

  it("② la réponse de la base : refus, accord, et ce qui ne prouve rien", () => {
    expect(basisUrteil({ status: 401, body: { message: "JWT expired" } })).toMatchObject({ verweigert: true, art: "http-401" });
    expect(basisUrteil({ status: 403, body: { code: "42501", message: "rls" } })).toMatchObject({ verweigert: true, art: "rls-42501" });
    expect(basisUrteil({ status: 400, body: { code: "P0001", message: "Keine Berechtigung" } })).toMatchObject({ verweigert: true, art: "rpc-P0001", motif: "Keine Berechtigung" });
    expect(basisUrteil({ status: 200, body: [], methode: "PATCH" })).toMatchObject({ verweigert: true, art: "rls-0-zeilen" });
    expect(basisUrteil({ status: 201, body: [{ id: 1 }], methode: "POST", preferenceApplied: "tx=rollback" })).toMatchObject({ verweigert: false, annule: true });
    expect(basisUrteil({ status: 404, body: {} }).verweigert).toBe(null);
    expect(basisUrteil({ status: 503, body: "" }).verweigert).toBe(null);
    expect(basisUrteil({ status: 409, body: { code: "23505", message: "duplicate" } }).verweigert).toBe(null);
  });

  it("③ l'interface : absente, désactivée, refusée avec son motif, ou laissée passer", () => {
    expect(uiUrteil({ schirm: true, aktion: { da: false } })).toMatchObject({ verweigert: true, art: "aktion-fehlt" });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true, deaktiviert: true, titel: "Keine Berechtigung" } })).toMatchObject({ verweigert: true, motif: "Keine Berechtigung" });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true }, geklickt: false })).toMatchObject({ verweigert: null, art: "aktion-da" });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true }, geklickt: true, meldung: "Keine Berechtigung: Rolle „statistiker“" }, "keine berechtigung")).toMatchObject({ verweigert: true, art: "meldung" });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true }, geklickt: true, meldung: "Monat geschlossen" }, "Keine Berechtigung")).toMatchObject({ art: "meldung-anders" });
    expect(uiUrteil({ schirm: true, aktion: { da: true, sichtbar: true }, geklickt: true, meldung: null })).toMatchObject({ verweigert: false });
    expect(uiUrteil({ schirm: false }).verweigert).toBe(null);
  });

  it("④ le verdict : vert seulement si les deux refusent ; la base qui accepte est une classe C", () => {
    const uiNein = { verweigert: true, art: "aktion-fehlt", motif: "" };
    expect(verbotVerdikt(uiNein, { verweigert: true, art: "rls-42501" })).toMatchObject({ status: "PASS" });
    expect(verbotVerdikt(uiNein, { verweigert: false, art: "http-200", annule: false })).toMatchObject({ status: "FAIL", klasse: "C", grund: expect.stringMatching(/NON annulée/) });
    expect(verbotVerdikt({ verweigert: false, art: "angenommen" }, { verweigert: true, art: "rls-42501" })).toMatchObject({ status: "FAIL", klasse: "B" });
    expect(verbotVerdikt(uiNein, { verweigert: null, motif: "404" })).toMatchObject({ status: "BLOCKED", klasse: "I" });
    expect(verbotVerdikt(uiNein, undefined, { basisNoetig: false })).toMatchObject({ status: "PASS" });
    expect(basisNoetig({ kontrollen: ["WRONG ACTOR"] })).toBe(true);
    expect(basisNoetig({ kontrollen: ["MISSING REASON"] })).toBe(false);
  });

  it("⑤ un DELETE ne part que si l'annulation est constatée ou permise expressément", () => {
    const del = basisAnfrage({ art: "rest", tabelle: "app_state", methode: "DELETE", filter: { key: "eq.x" } }, { supabaseUrl: "https://abcdefgh.supabase.co", apikey: "k", jeton: "j" });
    expect(del.body).toBe(undefined);
    expect(loeschenErlaubt(del).ok).toBe(false);
    expect(loeschenErlaubt(del, { rollbackBestaetigt: true }).ok).toBe(true);
    expect(loeschenErlaubt(del, { basisLoeschen: true }).ok).toBe(true);
    expect(loeschenErlaubt({ methode: "PATCH" }).ok).toBe(true);
  });
});
