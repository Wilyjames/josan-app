// ============================================================
//  08.10.2026 · LOT 522 (LAUF 3, jour zéro, staging) : la fonction `notify`
//  répondait 400 au « Fahrzeug speichern » du profil Fuhrpark, et rien ne
//  le disait. Ce banc tient trois choses, mesurées sur le code :
//   ① la forme : ce que le client envoie est ce que la fonction exige
//     (adresse, titre), et les refus que la fonction rendrait sont connus
//     du client mot pour mot (parité lue dans supabase/functions/notify) ;
//   ② ce qui serait refusé ne part pas, et le refus se dit ;
//   ③ un 400 rendu par la fonction est LU (`functions.invoke` ne jette pas)
//     et dit avec son motif et son statut, au lieu de mourir dans l'onglet
//     réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const faux = vi.hoisted(() => ({ invoke: [], antwort: null }));
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "11111111-1111-4111-8111-111111111111" } } } }) },
    functions: { invoke: async (nom, { body }) => {
      faux.invoke.push({ nom, body });
      return faux.antwort || { data: { ok: true }, error: null };
    } },
    rpc: async (nom) => (nom === "push_kette_bereit"
      ? { data: { bereit: true, eingerichtet: true }, error: null }
      // 23.12.2026 (A5) : le miroir part en lot par glocke_senden ; `notify` reste la voie d'une base sans cette porte, celle que ce banc juge.
      : /^glocke_/.test(nom) ? { data: null, error: { code: "PGRST202", message: "Could not find the function" }, status: 404 } : { data: null, error: null }),
  },
}));

const EDGE = readFileSync(new URL("../../../../supabase/functions/notify/index.ts", import.meta.url), "utf8");
const CLE = "B" + "A".repeat(86);

describe("lot 522 · ① la forme exigée par notify", () => {
  let F;
  beforeEach(async () => { F = await import("../notifyForm.js"); });

  it("les trois refus 400 de la fonction sont ceux que le client connaît, mot pour mot", () => {
    const vierhundert = [...EDGE.matchAll(/json\(\{ error: "([^"]+)" \}, 400\)/g)].map((m) => m[1]);
    expect(new Set(vierhundert)).toEqual(new Set(["an/titel fehlen", "an: unbekanntes Format", "an: unbekannte Konto-Id"]));
  });

  it("un avis qui n'a qu'un texte part avec un titre (la cloche l'admet, la fonction l'exige)", () => {
    const k = F.notifyKoerper({ an: "ma:m01", typ: "fz_panne", text: "Reparatur erledigt" });
    expect(k.titel).toBe("Reparatur erledigt");
    expect(F.notifyKoerperFehler(k)).toBeNull();
    expect(F.notifyKoerper({ an: "ma:m01", typ: "fz_panne" }).titel, "sinon le type").toBe("fz_panne");
  });

  it("et la fonction elle-même ne refuse plus ce titre manquant : elle le prend au texte", () => {
    expect(EDGE).toMatch(/const titel = \(clean\(b\?\.titel\) \|\| clean\(b\?\.text\)\)\.slice\(0, 200\);/);
  });

  it("les formes que la fonction refuse sont nommées avant l'envoi", () => {
    expect(F.notifyKoerperFehler(F.notifyKoerper({ an: "", titel: "x" }))).toBe("an/titel fehlen");
    expect(F.notifyKoerperFehler(F.notifyKoerper({ an: "ma:m01", titel: "" }))).toBe("an/titel fehlen");
    expect(F.notifyKoerperFehler(F.notifyKoerper({ an: "person:Kim", titel: "x" }))).toBe("an: unbekanntes Format");
    expect(F.notifyKoerperFehler(F.notifyKoerper({ an: "konto:", titel: "x" }))).toBe("an: unbekanntes Format");
    expect(F.notifyKoerperFehler(F.notifyKoerper({ an: "konto:u-17", titel: "x" }))).toBe("an: unbekannte Konto-Id");
  });

  it("les formes du chemin Fuhrpark passent toutes (TÜV, Zuordnung, Entzug, Panne)", () => {
    const fuhrpark = [
      { id: "fz-tuev:f1:30:dispo:fuhrpark", an: "dispo:fuhrpark", typ: "fz_tuev", prioritaet: "hoch", titel: "TÜV-Termin planen", text: "B-JS 1, TÜV läuft ab", ziel: { view: "fzwartung" } },
      { id: "fz-tuev:f1:30:dispo:chefin", an: "dispo:chefin", typ: "fz_tuev", prioritaet: "kritisch", titel: "TÜV ist ABGELAUFEN", text: "x", ziel: { view: "fzwartung" } },
      { id: "fz-zuordnung:f1:m01", an: "ma:m01", typ: "fahrzeug_zugeordnet", prioritaet: "wichtig", titel: "Fahrzeug zugeordnet", text: "B-JS 1", ziel: { tab: "profil" } },
      { id: "fz-entzug:f1:m02", an: "ma:m02", typ: "fahrzeug_entzogen", prioritaet: "info", titel: "Fahrzeug nicht mehr zugeordnet", text: "B-JS 1", ziel: { tab: "profil" } },
      { id: "fz-panne:p1", an: "dispo:fuhrpark", typ: "fz_panne", prioritaet: "hoch", titel: "Panne gemeldet", text: "B-JS 1", ziel: { view: "fzereignis" } },
    ];
    for (const n of fuhrpark) {
      const k = F.notifyKoerper(n);
      expect(F.notifyKoerperFehler(k), n.id).toBeNull();
      expect(k).toEqual({ an: n.an, typ: n.typ, prioritaet: n.prioritaet, titel: n.titel, text: n.text, ziel: n.ziel, id: n.id });
    }
  });
});

describe("lot 522 · ② et ③ le refus se dit (vrai repository, miroir push)", () => {
  let repository, storage, F, ereignisse, warn;
  beforeEach(async () => {
    vi.resetModules();
    vi.stubEnv("VITE_VAPID_PUBLIC_KEY", CLE);
    ereignisse = [];
    vi.stubGlobal("window", { dispatchEvent: (e) => { if (e && e.type === "josan:notify-abgewiesen") ereignisse.push(e); return true; } });
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    Object.assign(faux, { invoke: [], antwort: null });
    storage = await import("../../../lib/storage.js");
    storage.setDemo(false);
    for (const k of Object.keys(storage.MEM)) delete storage.MEM[k];
    repository = await import("../repository.js");
    repository._pushKetteVergessen();
    F = await import("../notifyForm.js");
    F._notifyAbweisungVergessen();
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); warn.mockRestore(); });
  const attendre = () => new Promise((r) => setTimeout(r, 1100));

  it("② une adresse konto: qui n'est pas un uuid ne part pas, et le refus est dit", async () => {
    await repository.notificationsRepository.sende({ id: "k-bad", an: "konto:u-17", typ: "recht", titel: "Recht geändert" });
    await attendre();
    expect(faux.invoke.filter((x) => !x.body.aktion), "rien n'est envoyé").toEqual([]);
    expect(ereignisse.map((e) => e.type)).toEqual([F.NOTIFY_ABGEWIESEN]);
    expect(ereignisse[0].detail).toMatchObject({ grund: "an: unbekannte Konto-Id", status: 0 });
  });

  it("② un avis sans titre part AVEC un titre (la forme exigée), et rien n'est refusé", async () => {
    await repository.notificationsRepository.sende({ id: "t1", an: "ma:m01", typ: "fz_panne", text: "Reparatur erledigt" });
    await attendre();
    const p = faux.invoke.filter((x) => !x.body.aktion);
    expect(p.length).toBe(1);
    expect(p[0].body.titel).toBe("Reparatur erledigt");
    expect(ereignisse).toEqual([]);
  });

  it("③ un 400 de la fonction est lu, et dit avec son motif et son statut", async () => {
    const reponse = new Response(JSON.stringify({ error: "an/titel fehlen" }), { status: 400 });
    faux.antwort = { data: null, error: { name: "FunctionsHttpError", message: "Edge Function returned a non-2xx status code", context: reponse } };
    await repository.notificationsRepository.sende({ id: "z1", an: "ma:m01", typ: "fahrzeug_zugeordnet", titel: "Fahrzeug zugeordnet" });
    await attendre();
    expect(ereignisse.length).toBe(1);
    expect(ereignisse[0].detail).toMatchObject({ grund: "an/titel fehlen", status: 400, typ: "fahrzeug_zugeordnet", an: "ma:m01" });
    expect(warn.mock.calls.some((c) => String(c[0]).includes("HTTP 400"))).toBe(true);
  });

  it("③ le retrait (aktion zurueckziehen) lit aussi sa réponse", async () => {
    await repository.notificationsRepository.sende({ id: "r1", an: "ma:m03", typ: "x", titel: "Tankbeleg fehlt" });
    await attendre();
    faux.antwort = { data: null, error: { message: "non-2xx", context: new Response(JSON.stringify({ error: "an/titel fehlen" }), { status: 400 }) } };
    await repository.notificationsRepository.zurueckziehen("r1");
    await attendre();
    expect(ereignisse.map((e) => e.detail.grund)).toEqual(["an/titel fehlen"]);
  });

  it("une rafale du même refus ne fait qu'un message à l'écran", async () => {
    await repository.notificationsRepository.sendeAlle([
      { id: "k1", an: "konto:a", typ: "r", titel: "x" },
      { id: "k2", an: "konto:b", typ: "r", titel: "y" },
    ]);
    await attendre();
    expect(ereignisse.length).toBe(1);
  });
});

describe("lot 522 · l'écran porte la voix du refus", () => {
  const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  const KOMP = readFileSync(new URL("../components/NotifyAbweisung.jsx", import.meta.url), "utf8");
  it("la sentinelle est montée dans la coque Disposition, à côté du FuhrparkWaechter, avec le toast", () => {
    expect(APP).toMatch(/<FuhrparkWaechter(?: data=\{data\})?\/>[\s\S]{0,400}<NotifyAbweisung toast=\{props\.toast\}\/>/);
  });
  it("elle écoute l'événement du refus et parle par tt()", () => {
    expect(KOMP).toMatch(/addEventListener\(NOTIFY_ABGEWIESEN/);
    expect(KOMP).toMatch(/tt\("Push-Benachrichtigung nicht zugestellt, die Glocke in der App hat sie"\)/);
  });
});
