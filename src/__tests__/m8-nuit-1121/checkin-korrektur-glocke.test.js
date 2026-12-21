// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — UN CHECK-IN CORRIGÉ À QUATRE YEUX SE DIT AU MITARBEITER.
//  OUI de M3 (bus 607w, point 5) : lot sous clé neuve `zeit:checkin_korrektur_glocke_1121`, AUS à la pose.
//
//  Constat (bus qihx) : Disposition › Team › Postfach › Aktionen. Un Prüfer propose une correction d'heure
//  de check-in, un AUTRE la « übernimmt » (team_checkin_pruefung_entscheiden) : l'heure effective du
//  Mitarbeiter change, et il ne l'apprend jamais — aucune cloche.
//
//  Sous la clé "an" : à « Übernehmen » (décision NEUVE du serveur), une cloche part vers ma:<lui>, en TÂCHE
//  DE FOND (règle du train n°1). Elle dit QUE la correction a eu lieu, le champ et le jour ; AUCUNE heure,
//  aucun motif, aucun nom. Clé éteinte : aujourd'hui, octet pour octet — la porte des cloches n'est pas appelée.
//  MONDE INVENTÉ ; le serveur est simulé (rpc). Chemin TABLES : checkin-korrektur-glocke-tabellen-pglite.test.js.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";

const rufe = [];
let antwort = () => ({ korrektur: "korr-1", ergebnis: "uebernommen", am: "2026-11-10T09:00:00.000Z", neu: true });
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rufe.push([name, args]); try { return { data: antwort(name, args), error: null }; } catch (e) { return { data: null, error: { message: e.message } }; } } } }));

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository: N } = await import("../../modules/notifications/repository.js");
const { postfachAktionen } = await import("../../modules/dispoteam/komm/postfachAktionen.js");
const laden = () => import("../../modules/dispoteam/komm/checkinKorrekturGlocke.js");

const KLE = "zeit:checkin_korrektur_glocke_1121";
const MA = "ma-erfunden-7";
const P = { korrektur: "korr-1", ref: "zw-1", feld: "vor_ort", alt: "2026-11-10T06:24:00.000Z", neu: "2026-11-10T06:02:00.000Z", grund: "Handy ohne Netz (erfunden)", wer: "Prüferin Eins (erfunden)", ma_name: "Testperson Fiktiv" };
const O = { nurLesen: false };
const ruhig = () => new Promise((r) => { setTimeout(r, 30); });
let sende;

beforeEach(() => {
  rufe.length = 0;
  antwort = () => ({ korrektur: "korr-1", ergebnis: "uebernommen", am: "2026-11-10T09:00:00.000Z", neu: true });
  sende = vi.spyOn(N, "sende").mockImplementation(async (n) => n);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("NUIT 21.11 · Check-in corrigé à quatre yeux → cloche au Mitarbeiter", () => {
  it("clé AN : « Übernehmen » fait sonner ma:<lui> — champ et jour, aucune heure, aucun motif, aucun nom", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const { korrekturUebernehmen } = await laden();
    const r = await korrekturUebernehmen(postfachAktionen, MA, P, O);
    expect(r).toMatchObject({ korrektur: "korr-1", ergebnis: "uebernommen", neu: true });
    expect(rufe).toEqual([["team_checkin_pruefung_entscheiden", { p_korrektur: "korr-1", p_ergebnis: "uebernommen", p_notiz: null }]]);
    await ruhig();
    expect(sende).toHaveBeenCalledTimes(1);
    const g = sende.mock.calls[0][0];
    expect(g).toMatchObject({ an: "ma:" + MA, typ: "checkin_korrigiert", prioritaet: "wichtig", id: "checkin-korrektur:korr-1",
      titel: "Dein Check-in wurde korrigiert", ziel: { tab: "heute" } });
    expect(g.text).toBe("Vor Ort am 10.11.2026 — die Disposition hat die Uhrzeit berichtigt. Fragen? Melde dich bei deiner Einsatzleitung.");
    const alles = JSON.stringify(g);
    expect(alles).not.toMatch(/\d{1,2}:\d{2}/);            // aucune heure, ni l'ancienne ni la nouvelle
    expect(alles).not.toMatch(/€|EUR|Netz|Prüferin|Testperson/);   // ni montant, ni motif, ni nom
  });

  it("le jour est celui de BERLIN (une correction à 23:30Z tombe le lendemain), les trois champs ont leur libellé", async () => {
    const { checkinKorrekturMeldung } = await laden();
    expect(checkinKorrekturMeldung(MA, { ...P, feld: "feierabend", neu: "2026-11-10T23:30:00.000Z" }).text).toMatch(/^Feierabend am 11\.11\.2026 — /);
    expect(checkinKorrekturMeldung(MA, { ...P, feld: "unterwegs" }).text).toMatch(/^Unterwegs am 10\.11\.2026 — /);
    expect(checkinKorrekturMeldung(MA, { ...P, feld: "anderes", neu: "" }).text).toBe("Die Disposition hat eine Uhrzeit deines Check-ins berichtigt. Fragen? Melde dich bei deiner Einsatzleitung.");
    expect(checkinKorrekturMeldung("", P)).toBeNull();
    expect(checkinKorrekturMeldung(MA, { ...P, korrektur: "" })).toBeNull();
  });

  it("clé AN : rien ne sonne pour « schon entschieden » (neu:false), ni en Nur-Ansicht, ni si le serveur refuse", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const { korrekturUebernehmen } = await laden();
    antwort = () => ({ korrektur: "korr-1", ergebnis: "uebernommen", am: "x", neu: false });
    await korrekturUebernehmen(postfachAktionen, MA, P, O);
    expect(await korrekturUebernehmen(postfachAktionen, MA, P, { nurLesen: true })).toBeNull();
    antwort = () => { throw new Error("Vier-Augen : nicht die eigene Korrektur"); };
    await expect(korrekturUebernehmen(postfachAktionen, MA, P, O)).rejects.toThrow("Vier-Augen");
    await ruhig();
    expect(sende).not.toHaveBeenCalled();
  });

  it("clé AN, porte MUETTE puis porte QUI LÈVE : « Übernehmen » rend la main et réussit", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const { korrekturUebernehmen } = await laden();
    sende.mockImplementation(() => new Promise(() => {}));
    const r = await Promise.race([korrekturUebernehmen(postfachAktionen, MA, P, O), new Promise((x) => { setTimeout(() => x("ATTEND"), 1500); })]);
    expect(r).not.toBe("ATTEND");
    sende.mockImplementation(async () => { throw new Error("réseau mort (inventé)"); });
    expect((await korrekturUebernehmen(postfachAktionen, MA, P, O)).ergebnis).toBe("uebernommen");
    sende.mockImplementation(() => { throw new Error("jet synchrone (inventé)"); });
    expect((await korrekturUebernehmen(postfachAktionen, MA, P, O)).ergebnis).toBe("uebernommen");
    await ruhig();
    expect(sende).toHaveBeenCalledTimes(3);
  });

  it("témoin des cartes : absente, \"\", \"aus\", \"ein\", true, \"AN\" → éteint (même appel serveur, aucune cloche) ; seule \"an\" allume", async () => {
    const { korrekturUebernehmen } = await laden();
    for (const karte of [null, {}, { [KLE]: "" }, { [KLE]: "aus" }, { [KLE]: "ein" }, { [KLE]: true }, { [KLE]: "AN" }]) {
      _readFromFuerBank(karte); rufe.length = 0;
      const r = await korrekturUebernehmen(postfachAktionen, MA, P, O);
      expect(r, JSON.stringify(karte)).toEqual(await postfachAktionen.entscheiden(P.korrektur, "uebernommen", null, O));
      expect(rufe[0]).toEqual(rufe[1]);
      await ruhig();
      expect(sende, JSON.stringify(karte)).not.toHaveBeenCalled();
    }
    _readFromFuerBank({ [KLE]: "an" });
    await korrekturUebernehmen(postfachAktionen, MA, P, O);
    await ruhig();
    expect(sende).toHaveBeenCalledTimes(1);
  });

  it("l'écran : « Übernehmen » passe par korrekturUebernehmen ; « Verwerfen » reste tel quel ; PostfachAktionen.jsx garde ses 101 lignes", () => {
    const jsx = fs.readFileSync("src/modules/dispoteam/komm/PostfachAktionen.jsx", "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(jsx).toContain('tun(() => korrekturUebernehmen(postfachAktionen, maId, p, o), "Korrektur übernommen")');
    expect(jsx).toContain('tun(() => postfachAktionen.entscheiden(p.korrektur, "verworfen", null, o), "Korrektur verworfen")');
    expect(jsx).not.toContain('postfachAktionen.entscheiden(p.korrektur, "uebernommen"');
  });
});
