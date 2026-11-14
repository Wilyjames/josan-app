// ============================================================
//  AUDIT MÉTIER 12.11.2026 (M1.ba-15) — FAUTE-BTB-01 — banc rouge à l'audit (m1/audit-ba15-t48-1112 @8dde0de135), VERT avec la correction.
//  Tête T48 @659ce00046. La file hors ligne du Bautagebuch (« bautagebuch:ausstehend ») est
//  rangée par APPAREIL, sans le compte qui l'a saisie, et la déconnexion ne la vide pas
//  (AuthGate.jsx n'oublie que CLE_PROFIL / CLE_WELT ; aucun nettoyage de « bautagebuch: »).
//  Sur un appareil partagé : le compte A (Sakra) enregistre sans réseau, se déconnecte ; le
//  compte B se connecte, le réseau revient → l'entrée de A part par la session de B
//  (bautagebuch_schreiben). Le serveur l'attribue à B (verfasser = auth.uid()) : fausse
//  attribution, ou, si B n'est pas Sakra, un refus au nom de B et l'entrée de A « abgelehnt ».
//  Cause : repository.js (speichern / ausstehendeSenden / wacheStarten) — aucune marque de compte.
//  MONDE INVENTÉ : comptes « konto-a », « konto-b ».
// ============================================================
import "../_ln-abgleich-aus.js";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}
/** Le client RPC : il note SOUS QUELLE SESSION chaque requête part. */
function bancClient() {
  const c = { netz: true, konto: "konto-a", rufe: [] };
  c.rpc = async (name, args) => {
    c.rufe.push({ name, konto: c.konto, args });
    if (!c.netz) throw new TypeError("Failed to fetch");
    return { data: { id: args.p_id, neue_behinderungen: [] }, error: null };
  };
  return c;
}
const EINTRAG = { wetter: "Regen", temperatur: 7, leistung: "Gleis 4 gestopft", behinderungen: [], maengel: [], fotos: [], personal: [{ name: "Kai Kunz", funktion: "SAKRA" }] };

let R, client, warWindow, warStorage;
beforeEach(async () => {
  vi.stubGlobal("localStorage", stubLocalStorage());
  // le compte connecté vient de l'hôte, comme dans l'app (supabase.js : window.storage.kontoId()) ;
  // le banc le lie au compte de son client RPC, pour qu'un changement de compte change les deux
  warWindow = typeof window !== "undefined";
  if (!warWindow) vi.stubGlobal("window", {});
  warStorage = window.storage;
  window.storage = { kontoId: () => client.konto };
  vi.resetModules();
  R = await import("../../modules/bautagebuch/repository.js");
  client = bancClient();
  R._bancClientSetzen(client);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { if (warWindow) window.storage = warStorage; vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("FAUTE-BTB-01 · l'entrée en attente d'un compte ne part jamais sous la session d'un autre", () => {
  it("A saisit hors ligne, B se connecte sur le même appareil : l'entrée de A ne part pas sous B", async () => {
    client.netz = false;
    const r = await R.bautagebuchRepository.speichern({ id: "00000000-0000-4000-8000-0000000b7b01", weekTag: "KW46", block: 0, tag: 2, eintrag: EINTRAG });
    expect(r.wartet, "A : l'entrée attend sur l'appareil").toBe(true);
    // A se déconnecte ; B se connecte sur le même appareil ; le réseau revient.
    client.konto = "konto-b"; client.netz = true;
    await R.bautagebuchRepository.ausstehendeSenden();
    const unterB = client.rufe.filter((x) => x.name === "bautagebuch_schreiben" && x.konto === "konto-b");
    expect(unterB.map((x) => x.args.p_id), "l'entrée de A est partie par la session de B").toEqual([]);
  });
  it("la file porte le compte qui l'a saisie (sans quoi le rejeu ne peut pas la reconnaître)", async () => {
    client.netz = false;
    await R.bautagebuchRepository.speichern({ id: "00000000-0000-4000-8000-0000000b7b02", weekTag: "KW46", block: 0, tag: 3, eintrag: EINTRAG });
    const [x] = R.ausstehend();
    expect(Object.keys(x).some((k) => /konto|profil|user|uid|owner|verfasser/i.test(k)), JSON.stringify(Object.keys(x))).toBe(true);
    expect(x.konto).toBe("konto-a");
  });
  it("sous B, l'entrée de A n'est ni envoyée, ni effacée, ni montrée ; A reconnecté la renvoie, une fois", async () => {
    client.netz = false;
    await R.bautagebuchRepository.speichern({ id: "00000000-0000-4000-8000-0000000b7b03", weekTag: "KW46", block: 0, tag: 4, eintrag: EINTRAG });
    client.konto = "konto-b"; client.netz = true;
    expect(R.ausstehend(), "B ne voit pas le brouillon de A").toEqual([]);
    const rB = await R.bautagebuchRepository.ausstehendeSenden();
    expect(rB).toEqual({ gesendet: 0, abgelehnt: 0, offen: 0 });
    // B enregistre la MÊME Schicht hors ligne : l'entrée de A n'est pas remplacée
    client.netz = false;
    await R.bautagebuchRepository.speichern({ id: "00000000-0000-4000-8000-0000000b7b04", weekTag: "KW46", block: 0, tag: 4, eintrag: EINTRAG });
    expect(JSON.parse(localStorage.getItem(R.AUSSTEHEND_LAGER)).map((x) => x.konto).sort()).toEqual(["konto-a", "konto-b"]);
    client.konto = "konto-a"; client.netz = true; client.rufe.length = 0;
    const rA = await R.bautagebuchRepository.ausstehendeSenden();
    expect(rA).toEqual({ gesendet: 1, abgelehnt: 0, offen: 0 });
    expect(client.rufe.map((x) => [x.konto, x.args.p_id])).toEqual([["konto-a", "00000000-0000-4000-8000-0000000b7b03"]]);
    expect(JSON.parse(localStorage.getItem(R.AUSSTEHEND_LAGER)).map((x) => x.konto), "celle de B attend encore B").toEqual(["konto-b"]);
  });
});
