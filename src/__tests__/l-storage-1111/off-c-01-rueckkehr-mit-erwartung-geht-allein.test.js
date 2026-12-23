// PR-off-c-01 (M2.p-off-c, branche m2/p-off-c-1111 @445b0fe928) — part de src/lib/storage.js.
// LE FAIT (joué au navigateur par M2) : un Mitarbeiter saisit hors ligne (Kraftstoff-Anfrage) ; un autre compte
// passe sur le même téléphone ; le Mitarbeiter revient, réseau présent : sa saisie revient GARÉE
// (`konto_rueckkehr`, H2-ter · 1) et ne part plus jamais seule — et son écran n'a aucun bouton en ligne.
// LA RAISON de H2-ter · 1 (PLAN.md point 1) : « sans `erw` (dépôt vorab, entrée ancienne), la valeur du collègue
// est écrasée sans regard ». Elle ne vaut PAS pour une entrée qui porte sa version attendue : l'envoi
// conditionnel (CAS) puis la fusion la protègent exactement comme une saisie hors ligne ordinaire.
// LA RÈGLE, resserrée (Proprietaire 16.10 / 22.10 : « tout doit se faire automatiquement ») :
//   · entrée signée du compte qui revient, AVEC version attendue, pas un dépôt `vorab` → revient avec son motif
//     d'origine et repart seule ;
//   · sans version attendue, ou `vorab` → reste garée `konto_rueckkehr` (H2-ter · 1 inchangé, banc h2ter-file-comptes ①).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../h2/_fusion-welt.js";

const K = "state:buero", A = "u-ma-a", B = "u-autre-b";
let W, P, konto, ab = 0;
/** Les envois arrivés au serveur APRÈS le tunnel (la doublure note aussi la tentative tombée). */
const gesendet = () => W.setsAuf(K).slice(ab);
const seite = async () => { const S = await ladeStorage(W, P); return S; };
const file = () => JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}");
beforeEach(() => {
  W = welt(); P = platte(); konto = null; ab = 0; W.teamSpeicher.kontoId = () => konto;
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(async () => { await vi.dynamicImportSettled(); /* 23.12 : pas de registre vidé pendant un import en route */ vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

/** A lit (version 1), saisit dans le tunnel ; B prend le téléphone puis le rend. */
async function aSaisitBPasse(saisie) {
  W.legeAn(K, { kosten: 100, notiz: "alt" });
  konto = A; let S = await seite();
  await S.sGet(K, null);
  W.wirf(new TypeError("Failed to fetch"));
  await S.sSet(K, saisie).catch(() => {});
  W.heile(); ab = W.setsAuf(K).length;
  expect(file()[K].erw, "la version lue voyage avec la saisie").toEqual({ da: true, v: 1 });
  konto = B; S = await seite();
  await S.ausstandBeimStart(); await S.ausstandSenden();
  expect(gesendet(), "rien ne part sous B (R24)").toHaveLength(0);
}

describe("PR-off-c-01 · la saisie de A, revenue sous A avec sa version attendue, repart seule", () => {
  it("① personne n'a écrit entre-temps : envoyée sous A, sans geste, plus rien en file", async () => {
    await aSaisitBPasse({ kosten: 150, notiz: "alt" });
    konto = A; const S = await seite();
    await S.ausstandBeimStart(); await S.ausstandSenden();
    expect(W.wert(K)).toEqual({ kosten: 150, notiz: "alt" });
    expect(file()[K], "sortie de la file").toBeUndefined();
    expect(S.ausstehendeSchreibungen().filter((x) => x.key === K)).toHaveLength(0);
  });

  it("② un collègue a changé un AUTRE champ : fusion à trois voies, les deux restent — rien d'écrasé", async () => {
    await aSaisitBPasse({ kosten: 150, notiz: "alt" });
    W.fremdSchreibt(K, { kosten: 100, notiz: "vom Kollegen" });
    konto = A; const S = await seite();
    await S.ausstandBeimStart(); await S.ausstandSenden();
    expect(W.wert(K)).toEqual({ kosten: 150, notiz: "vom Kollegen" });
  });

  it("③ un collègue a changé LE MÊME champ, après la saisie : sa décision plus récente reste, celle de A est gardée (récupérable)", async () => {
    await aSaisitBPasse({ kosten: 150, notiz: "alt" });
    W.fremdSchreibt(K, { kosten: 999, notiz: "alt" }, Date.now() + 60000);
    konto = A; const S = await seite();
    await S.ausstandBeimStart(); await S.ausstandSenden();
    expect(W.wert(K).kosten, "la valeur du collègue n'est pas écrasée").toBe(999);
    const gardé = JSON.stringify(S.ueberschriebeneWerte()[K] || []) + JSON.stringify(file()[K] || null);
    expect(gardé, "la saisie de A reste quelque part (liste des écrasés ou file)").toContain("150");
  });

  it("④ SANS version attendue (clé jamais lue) : reste garée konto_rueckkehr — H2-ter · 1 inchangé", async () => {
    konto = A; let S = await seite();
    W.wirf(new TypeError("Failed to fetch"));
    await S.sSet(K, { kosten: 150 }).catch(() => {});
    W.heile(); ab = W.setsAuf(K).length;
    expect(file()[K].erw).toBeUndefined();
    konto = B; S = await seite(); await S.ausstandBeimStart(); await S.ausstandSenden();
    W.legeAn(K, { kosten: 999 });
    konto = A; S = await seite(); await S.ausstandBeimStart(); await S.ausstandSenden();
    expect(gesendet(), "aucun envoi sans regard").toHaveLength(0);
    expect(file()[K].geparkt.ursache).toBe("konto_rueckkehr");
  });

  it("⑤ dépôt `vorab` (page partie avant la réponse) : reste garé au retour du compte, même avec une version", async () => {
    W.legeAn(K, { kosten: 100 });
    konto = A; let S = await seite();
    await S.sGet(K, null);
    S.schreibungVormerken(K, { kosten: 150 });
    expect(file()[K].vorab).toBe(true); ab = W.setsAuf(K).length;
    konto = B; S = await seite(); await S.ausstandBeimStart(); await S.ausstandSenden();
    konto = A; S = await seite(); await S.ausstandBeimStart(); await S.ausstandSenden();
    expect(gesendet()).toHaveLength(0);
    expect(file()[K].geparkt.ursache).toBe("konto_rueckkehr");
  });

  it("⑥ une entrée déjà garée pour une AUTRE cause revient avec SA cause", async () => {
    konto = A;
    P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify({ kosten: 7 }), ts: Date.now(), grund: "kollision", konto: A, erw: { da: true, v: 1 }, geparkt: { ursache: "spur_zu_gross", am: 1 } } }));
    W.legeAn(K, { kosten: 100 });
    let S = await seite(); await S.ausstandBeimStart();
    konto = B; S = await seite(); await S.ausstandBeimStart(); await S.ausstandSenden();
    konto = A; S = await seite(); await S.ausstandBeimStart(); await S.ausstandSenden();
    expect(file()[K].geparkt.ursache).toBe("spur_zu_gross");
    expect(W.setsAuf(K)).toHaveLength(0);
  });
});
