// ============================================================
//  H2-ter · défauts gate-sweep OUVERTS (UEBERGABE-KOORDINATOR.md §13.8 points
//  1, 2, 3, 6) — la file d'écritures et les COMPTES. BANCS ROUGES du plan
//  (aucune correction posée) : ils doivent être rouges sur 4aeeb0f2c.
//
//  ① storage.js:1024 kontoAngleichen (`const meins=fremd[id]`) : au retour
//     d'un compte, ses écritures garées repartent seules, sans regard.
//  ② storage.js:1113/1114 ausstandMerken : une saisie déposée sans compte
//     connu n'est pas signée ; le rejeu l'envoie sous le compte suivant.
//  ③ storage.js:1021/1022 : une entrée sans signature est rangée sous le
//     compte connecté (elle reste dans la file active et part sous lui).
//  ⑥ pas de quarantaine sans sortie : l'entrée retenue par ②/③ doit avoir
//     les deux gestes qui existent déjà (« Prüfen & senden » =
//     ausstandBestaetigen, « Verwerfen » = ausstandVerwerfen).
//
//  Attendu commun : rien ne part tout seul ; l'entrée est conservée, visible
//  (`wartetAufBestaetigung`), et un geste explicite la relâche sous le compte
//  CONNECTÉ, qui l'assume. DONNÉES INVENTÉES. Aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { stubWelt, stubLocalStorage, montieren, platte, TUNNEL, A, B } from "../h2/_file-konten-welt.js";

const K = "state:buero";
const an = (welt, k) => welt.schreibungen.filter((s) => s.k === k);

describe("H2-ter · file et comptes (§13.8 · 1, 2, 3, 6)", () => {
  let welt, ls, S;
  beforeEach(async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    welt = stubWelt(); ls = stubLocalStorage();
    S = await montieren(welt, ls);
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  /** A saisit hors ligne ; B se connecte sur le même appareil (l'entrée de A est garée). */
  async function aSaisitPuisB() {
    welt.anmelden(A);
    welt.wirf(TUNNEL());
    await S.sSet(K, { kosten: 100, von: "A" }).catch(() => {});
    welt.heile();
    expect(platte(ls)[K].konto).toBe(A);
    welt.anmelden(B);
    await S.ausstandSenden();
    expect(an(welt, K), "rien ne part sous B").toHaveLength(0);
  }

  it("① retour de A (storage.js:1024) : ses écritures garées NE repartent PAS seules", async () => {
    await aSaisitPuisB();
    welt.lager.set(K, { kosten: 999, von: "Kollege" });   // entre-temps, un collègue a écrit
    welt.anmelden(A);
    await S.ausstandSenden();
    expect(an(welt, K), "aucun envoi sans regard au retour du compte").toHaveLength(0);
    expect(welt.lager.get(K)).toEqual({ kosten: 999, von: "Kollege" });
    const z = S.ausstehendeSchreibungen().find((x) => x.key === K);
    expect(z, "conservée et visible pour A").toBeTruthy();
    expect(z.wartetAufBestaetigung, "attend un geste explicite").toBe(true);
  });

  it("① témoin du geste : « Prüfen & senden » la relâche sous A", async () => {
    await aSaisitPuisB();
    welt.anmelden(A);
    await S.ausstandSenden();
    expect(S.ausstandBestaetigen(K), "le geste existe pour elle").toBe(true);
    await S.ausstandSenden();
    expect(an(welt, K).map((s) => s.von)).toEqual([A]);
  });

  it("① une entrée déjà garée (spur_zu_gross) revient avec SA cause — jamais rendue envoyable par le retour", async () => {
    welt.anmelden(A);
    ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify({ kosten: 7 }), ts: Date.now(), grund: "kollision", konto: A, geparkt: { ursache: "spur_zu_gross", am: 1 } } }));
    S = await montieren(welt, ls);
    welt.anmelden(B); await S.ausstandSenden();
    welt.anmelden(A); await S.ausstandSenden();
    expect(platte(ls)[K].geparkt.ursache).toBe("spur_zu_gross");
    expect(S.ausstandBestaetigen(K), "toujours sans envoi").toBe(false);
  });

  it("② saisie déposée sans compte connu (storage.js:1113/1114) : le rejeu ne l'envoie pas sous B", async () => {
    welt.anmelden(null);
    welt.wirf(TUNNEL());
    await S.sSet(K, { kosten: 200 }).catch(() => {});
    welt.heile();
    expect(platte(ls)[K], "déposée").toBeTruthy();
    welt.anmelden(B);
    await S.ausstandSenden();
    expect(an(welt, K).filter((s) => s.von === B), "jamais attribuée seule au compte suivant").toHaveLength(0);
    const z = S.ausstehendeSchreibungen().find((x) => x.key === K);
    expect(z && z.wartetAufBestaetigung, "visible, attend un geste").toBe(true);
  });

  it("② geste : « Prüfen & senden » de B la signe B (qui l'assume) et l'envoie sous B, une fois", async () => {
    welt.anmelden(null);
    welt.wirf(TUNNEL());
    await S.sSet(K, { kosten: 210 }).catch(() => {});
    welt.heile();
    welt.anmelden(B);
    await S.ausstandSenden();
    expect(S.ausstandBestaetigen(K)).toBe(true);
    expect(platte(ls)[K].konto, "signée par le compte qui confirme").toBe(B);
    await S.ausstandSenden();
    expect(an(welt, K).map((s) => s.von)).toEqual([B]);
  });

  it("② témoin : un hôte SANS comptes (pas de kontoId — local, démo) garde le comportement d'avant", async () => {
    delete welt.teamSpeicher.kontoId;
    welt.wirf(TUNNEL());
    await S.sSet(K, { kosten: 220 }).catch(() => {});
    welt.heile();
    expect(platte(ls)[K].geparkt, "pas garée").toBeUndefined();
    await S.ausstandSenden();
    expect(an(welt, K)).toHaveLength(1);
  });

  // h2-mineurs-reprise (S10-KONF2) : la MÊME saisie, déjà signée par A au
  // dépôt pré-réseau, est redéposée par le catch alors que la session est
  // tombée (kontoId null). Elle n'est pas « déposée sans compte connu » : son
  // compte EST connu, c'est A. La garer `konto_unbekannt` la ferait signer
  // par le compte suivant au « Prüfen & senden » — le contraire de ② .
  it("② bis : la MÊME saisie signée A, redéposée quand la session tombe, garde la signature de A — jamais attribuée au suivant", async () => {
    welt.anmelden(A);
    const setVor = welt.teamSpeicher.set;
    welt.teamSpeicher.set = async () => { welt.anmelden(null); throw TUNNEL(); };   // la session meurt pendant la requête
    await S.sSet(K, { kosten: 230, von: "A" }).catch(() => {});
    welt.teamSpeicher.set = setVor;
    expect(platte(ls)[K].konto, "la signature du dépôt survit au redépôt").toBe(A);
    expect(platte(ls)[K].geparkt, "son compte est connu : pas garée konto_unbekannt").toBeUndefined();
    welt.anmelden(B);
    await S.ausstandSenden();
    expect(an(welt, K), "rien ne part sous B").toHaveLength(0);
    welt.anmelden(A);
    await S.ausstandSenden();
    const z = S.ausstehendeSchreibungen().find((x) => x.key === K);
    expect(z, "conservée pour A").toBeTruthy();
  });

  it("③ entrée sans signature dans la file (storage.js:1021/1022) : pas rangée sous le compte connecté", async () => {
    ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify({ kosten: 300 }), ts: Date.now() - 3600e3, grund: "netz" } }));
    S = await montieren(welt, ls);
    welt.anmelden(B);
    await S.ausstandSenden();
    expect(an(welt, K), "ne part pas sous B sans geste").toHaveLength(0);
    expect(platte(ls)[K], "conservée").toBeTruthy();
  });

  it("⑥ l'entrée sans signature a ses deux sorties : « Prüfen & senden » (sous le compte connecté) …", async () => {
    ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify({ kosten: 400 }), ts: Date.now() - 3600e3, grund: "netz" } }));
    S = await montieren(welt, ls);
    welt.anmelden(B);
    welt.wirf(TUNNEL());
    await S.ausstandSenden();                              // hors ligne : rien ne part
    welt.heile();
    const z = S.ausstehendeSchreibungen().find((x) => x.key === K);
    expect(z && z.wartetAufBestaetigung, "retenue, visible").toBe(true);
    expect(S.ausstandBestaetigen(K), "« Prüfen & senden » l'accepte").toBe(true);
    await S.ausstandSenden();
    expect(an(welt, K).map((s) => s.von)).toEqual([B]);
  });

  it("⑥ … et « Verwerfen » (Papierkorb, restaurable) — jamais de quarantaine « ? » sans sortie", async () => {
    ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: JSON.stringify({ kosten: 500 }), ts: Date.now() - 3600e3, grund: "netz" } }));
    S = await montieren(welt, ls);
    welt.anmelden(B);
    welt.wirf(TUNNEL());
    await S.ausstandSenden();
    welt.heile();
    expect(S.ausstehendeFremdeKonten().filter((f) => f.konto === "?" || f.konto == null), "pas de dépôt « ? »").toEqual([]);
    expect((await S.ausstandVerwerfen(K, "nicht meine Eingabe", "B")).ok).toBe(true);
    expect(ls.getItem("ausstand:papierkorb")).toContain("500");
    await S.ausstandSenden();
    expect(an(welt, K)).toHaveLength(0);
  });
});

describe("H2-ter · phrases accordées (haltZeile, par tt)", () => {
  it("konto_unbekannt", async () => {
    const { haltZeile } = await import("../../lib/kollisionsText.js");
    const z = haltZeile({ key: "state:buero", grund: "kollision", wartetAufBestaetigung: true, geparkt: { ursache: "konto_unbekannt" } });
    expect(z.warum).toBe("Ohne angemeldetes Konto gespeichert — bitte prüfen");
  });
  it("konto_rueckkehr", async () => {
    const { haltZeile } = await import("../../lib/kollisionsText.js");
    const z = haltZeile({ key: "state:buero", grund: "kollision", wartetAufBestaetigung: true, geparkt: { ursache: "konto_rueckkehr" } });
    expect(z.warum).toBe("Gespeichert, als ein anderes Konto angemeldet war — bitte prüfen");
  });
});
