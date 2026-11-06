// ============================================================
//  H2 · storage.js:819 — les dépôts PRÉ-RÉSEAU (sSet, l.819) et PAGEHIDE
//  (schreibungVormerken) ne gardent aucune base de fusion et reçoivent un
//  horodatage FRAIS (ausstandMerken, `ts:Date.now()`). Après une mort de page
//  ou un rechargement, la copie périmée gagne la fusion à l'heure :
//   ① pagehide qui redépose la MÊME saisie : son heure redevient « maintenant »,
//      et elle bat la décision plus récente d'un collègue ;
//   ② dépôt pré-réseau, page morte pendant la requête : au rejeu, sans base,
//      la clé ENTIÈRE de l'appareil remplace celle du serveur.
//  Attendu : ① l'heure d'une saisie est celle de la décision, pas du dépôt ;
//  ② sans base, un tel dépôt n'est jamais fusionné seul : il est GARÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage, NETZ } from "./_fusion-welt.js";

const K = "state:fahrzeugliste";
const T0 = Date.parse("2026-11-06T07:00:00Z");
let W, P, S;
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(T0);
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("H2 · storage.js:819 · dépôts pré-réseau et pagehide", () => {
  it("① pagehide redépose la même saisie : elle garde l'heure de la décision, le collègue plus récent garde son champ", async () => {
    W.legeAn(K, { km: 1000, farbe: "weiss" }, T0);
    await S.sGet(K, null);
    W.wirf(NETZ());
    vi.setSystemTime(T0 + 10_000);
    await S.sSet(K, { km: 1250, farbe: "weiss" });                 // 07:00:10, ma décision
    W.heile();
    W.fremdSchreibt(K, { km: 1100, farbe: "weiss" }, T0 + 60_000);  // 07:01:00, le bureau décide après moi
    vi.setSystemTime(T0 + 120_000);
    S.schreibungVormerken(K, { km: 1250, farbe: "weiss" });         // 07:02:00, la page passe en arrière-plan
    expect(JSON.parse(P.m.get("ausstand:schreiben"))[K].ts, "l'heure reste celle de la décision").toBe(T0 + 10_000);
    await S.ausstandSenden();
    expect(W.wert(K).km, "la décision la plus récente (le bureau) tient le champ").toBe(1100);
  });

  it("② dépôt pré-réseau, page morte pendant la requête, rejeu sans base : garé, pas de remplacement de la clé entière", async () => {
    W.legeAn(K, { km: 1000, farbe: "weiss" }, T0);
    await S.sGet(K, null);                                          // l'écran lit v1
    W.fremdSchreibt(K, { km: 1000, farbe: "blau" }, T0 + 30_000);    // le bureau, que mon écran ne voit pas
    vi.setSystemTime(T0 + 60_000);
    W.haenge();
    void S.sSet(K, { km: 1250, farbe: "weiss" });                    // dépôt l.819, puis la requête ne revient jamais
    await Promise.resolve(); await Promise.resolve();
    expect(JSON.parse(P.m.get("ausstand:schreiben"))[K], "point de départ : le dépôt pré-réseau est sur le disque").toBeTruthy();
    W.heile();
    S = await ladeStorage(W, P);                                     // rechargement
    expect(P.m.has("ausstand:basis") && JSON.parse(P.m.get("ausstand:basis"))[K], "point de départ : aucune base").toBeFalsy();
    const r = await S.ausstandSenden();
    expect(r.gesendet, "rien n'est parti").toBe(0);
    expect(W.wert(K), "la couleur du bureau n'est pas écrasée").toEqual({ km: 1000, farbe: "blau" });
    const e = S.ausstehendeSchreibungen().find((x) => x.key === K);
    expect(e && e.grund).toBe("kollision");
    expect(e.geparkt, "garée").toBeTruthy();
    expect(e.wartetAufBestaetigung, "visible").toBe(true);
    expect(JSON.parse(P.m.get("ausstand:schreiben"))[K].json, "conservée entière").toBe(JSON.stringify({ km: 1250, farbe: "weiss" }));
  });
  it("③ tour 2 · dépôt pré-réseau, puis l'erreur RÉSEAU redépose la même saisie : la marque vorab reste, rejeu sans base → garé", async () => {
    W.legeAn(K, { km: 1000, farbe: "weiss", halter: "Nowak" }, T0);
    await S.sGet(K, null);
    P.voll("ausstand:basis");                                        // la lecture de départ ne tient pas sur le disque
    W.wirf(NETZ());
    await S.sSet(K, { km: 1250, farbe: "weiss", halter: "Nowak" }).catch(() => {});
    W.heile();
    expect(JSON.parse(P.m.get("ausstand:schreiben"))[K].vorab, "la marque du dépôt pré-réseau survit au redépôt du catch").toBe(true);
    S = await ladeStorage(W, P);                                     // rechargement : la base n'a vécu qu'en mémoire
    W.fremdSchreibt(K, { km: 1000, farbe: "blau", halter: "Nowak" }, T0 + 30_000);
    const r = await S.ausstandSenden();
    expect(r.gesendet, "rien n'est parti").toBe(0);
    expect(W.wert(K), "la couleur du bureau n'est pas écrasée").toEqual({ km: 1000, farbe: "blau", halter: "Nowak" });
    expect(S.ausstehendeSchreibungen().find((x) => x.key === K).geparkt, "garée").toBeTruthy();
  });
});
