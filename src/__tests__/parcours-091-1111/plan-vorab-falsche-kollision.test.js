// P091-2 — VERT depuis la correction de src/lib/storage.js `versionVergessen` (11.11.2026, a/l-storage-1111).
// LE FAIT : après une écriture du Wochenplan par la porte D9 (plan_woche_schreiben_zeile,
// réponse kv:"server"), une saisie déposée juste avant un rechargement / un changement d'appli
// (fenêtre ≈ 420 ms) partait avec la version PÉRIMÉE du miroir et se GARAIT au retour
// (« vorab_ohne_ausgangsstand ») : bandeau « Jemand anderes hat inzwischen gespeichert » alors
// que personne d'autre n'avait écrit, et la saisie n'arrivait au serveur qu'après « Prüfen & senden ».
// LA CORRECTION : l'oubli retire aussi `spiegelstand:<clé>` et relit en fond la version du serveur.
//
// PARCOURS 091 (Administrator · Wochenplan), joué au navigateur le 11.11.2026 : Uhrzeit d'une
// Schicht changée, Tab, rechargement 300 ms après → retour sur /lage avec le bandeau ci-dessus ;
// file : { grund: "kollision", vorab: true, erw: { v: 42 }, geparkt: { ursache:
// "vorab_ohne_ausgangsstand", sv: 43 } } — la version 43 était la copie KV écrite par le serveur
// pour la saisie PRÉCÉDENTE du même navigateur.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../h2/_fusion-welt.js";

const K = "plan:week:09.11-15.11.26";
let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

/** La semaine lue (v1), puis MA saisie écrite par la porte D9 : le serveur pose lui-même la
 *  copie KV (v2) et planung.js kvVomServerMerken appelle versionVergessen. */
async function nachD9Schreiben() {
  W.legeAn(K, { uhrzeit: "07:00-15:00" });
  await S.sGet(K, null);                                   // version 1 connue (et au miroir)
  W.fremdSchreibt(K, { uhrzeit: "06:00-14:00" });          // la copie KV de MA saisie, écrite par le serveur (v2)
  S.versionVergessen(K);                                   // kvVomServerMerken (planung.js:1571)
  await new Promise((r) => setTimeout(r, 0));              // le temps passe avant la saisie suivante (secondes au navigateur)
}

describe("PARCOURS 091 · Wochenplan — une saisie déposée avant un rechargement ne se gare pas sur ma propre écriture", () => {
  it("① le dépôt pré-réseau ne porte pas la version périmée du miroir (v1) qu'on vient d'oublier", async () => {
    await nachD9Schreiben();
    S.schreibungVormerken(K, { uhrzeit: "06:30-14:30" });   // la page s'en va dans la fenêtre d'anti-rebond
    const e = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")[K];
    expect(e && e.json, "la saisie est bien déposée").toBe(JSON.stringify({ uhrzeit: "06:30-14:30" }));
    expect(e.erw && e.erw.v, "aucune attente sur la version 1, oubliée par versionVergessen").not.toBe(1);
  });

  it("② au retour, la saisie arrive au serveur sans être garée comme un conflit", async () => {
    await nachD9Schreiben();
    S.schreibungVormerken(K, { uhrzeit: "06:30-14:30" });
    const S2 = await ladeStorage(W, P);                     // rechargement de la page
    await S2.sGet(K, null);
    await S2.ausstandSenden();
    const e = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")[K];
    expect(e && e.geparkt && e.geparkt.ursache, "pas de « Jemand anderes hat inzwischen gespeichert »").toBeUndefined();
    expect(W.wert(K)).toEqual({ uhrzeit: "06:30-14:30" });
  });

  it("③ l'oubli retire la version datée du miroir : rien de périmé ne reste sur le disque", async () => {
    W.legeAn(K, { uhrzeit: "07:00-15:00" });
    await S.sGet(K, null);
    expect(JSON.parse(P.ls.getItem("spiegelstand:" + K)).v).toBe(1);
    W.fremdSchreibt(K, { uhrzeit: "06:00-14:00" });
    S.versionVergessen(K);
    expect(P.ls.getItem("spiegelstand:" + K), "retirée dans le même geste, avant toute relecture").toBeNull();
    await new Promise((r) => setTimeout(r, 0));
    expect(JSON.parse(P.ls.getItem("spiegelstand:" + K)).v, "la relecture de fond a daté le miroir sur la version du serveur").toBe(2);
  });

  it("④ deux écritures D9 de suite : la dernière version du serveur est celle que porte le dépôt", async () => {
    await nachD9Schreiben();                                 // v2
    W.fremdSchreibt(K, { uhrzeit: "05:00-13:00" });          // 2ᵉ saisie par la porte : copie KV v3
    S.versionVergessen(K);
    await new Promise((r) => setTimeout(r, 0));
    S.schreibungVormerken(K, { uhrzeit: "05:30-13:30" });
    const e = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")[K];
    expect(e.erw && e.erw.v).toBe(3);
  });

  it("⑤ un AUTRE a écrit après ma relecture : la saisie déposée reste garée, rien n'est écrasé (fail-closed inchangé)", async () => {
    await nachD9Schreiben();
    S.schreibungVormerken(K, { uhrzeit: "06:30-14:30" });
    W.fremdSchreibt(K, { uhrzeit: "09:00-17:00" });          // quelqu'un d'autre, pendant que la page était fermée (v3)
    const S2 = await ladeStorage(W, P);
    await S2.sGet(K, null);
    await S2.ausstandSenden();
    const e = JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")[K];
    expect(e && e.geparkt && e.geparkt.ursache).toBe("vorab_ohne_ausgangsstand");
    expect(W.wert(K), "la valeur de l'autre reste").toEqual({ uhrzeit: "09:00-17:00" });
  });

  it("⑥ la relecture de fond qui TOMBE ne laisse partir aucune écriture à l'aveugle", async () => {
    W.legeAn(K, { uhrzeit: "07:00-15:00" });
    await S.sGet(K, null);
    W.fremdSchreibt(K, { uhrzeit: "06:00-14:00" });
    W.wirf(new TypeError("Failed to fetch"));
    S.versionVergessen(K);
    await new Promise((r) => setTimeout(r, 0));
    W.heile();
    await S.sSet(K, { uhrzeit: "06:30-14:30" }).catch(() => {});
    expect(W.setsAuf(K).filter((s) => !s.erw || s.erw.v == null), "aucune écriture sans attente").toHaveLength(0);
    expect(W.wert(K)).toEqual({ uhrzeit: "06:00-14:00" });
  });
});
