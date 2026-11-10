// ROUGE VOULU : après une écriture du Wochenplan par la porte D9 (plan_woche_schreiben_zeile,
// réponse kv:"server"), une saisie déposée juste avant un rechargement / un changement d'appli
// (fenêtre ≈ 420 ms) part avec la version PÉRIMÉE du miroir et se GARE au retour
// (« vorab_ohne_ausgangsstand ») : bandeau « Jemand anderes hat inzwischen gespeichert » alors
// que personne d'autre n'a écrit, et la saisie n'arrive au serveur qu'après « Prüfen & senden ».
// — à verdir par la correction dans src/lib/storage.js (versionVergessen :255, schreibungVormerken :1386, sSet :819).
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
});
