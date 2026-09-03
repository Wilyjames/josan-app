// ============================================================
//  R17 — LA BATTERIE JOUEE EN MACHINE, 03.09.2026.
//  A1 (LES DROITS DU LIEU) · A5 (LES BORDS) · A15 (l.22, 39, 173).
//
//  Ce banc ne recite rien : il passe par les PORTES REELLES du module
//  (`notificationsRepository` sur le backend KV — celui qui tourne en
//  production — et les fonctions de `logic.js` que la cloche appelle),
//  sur le magasin en memoire (MEM + setDemo(false)).
//
//  A1 demande : « chacun ne voit QUE ses notifications ; les digests par
//  role ; qui peut marquer lu (le lecteur seul), qui peut nettoyer ».
//  A5 demande : « zero notification ; cent septante et une ; un mot de
//  priorite inconnu ; un groupe d un seul item ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  passtZuWho, wirdGeliefert, istDispoZiel, istKontoZiel, kontoAdresse,
  istOffen, gruppiere, prioNorm, zaehleUngelesen, filterePeriode, ergaenzeOffene,
  SIEHT_ALLE_DISPO,
} from "../logic.js";
import { _kvBackend, KV_STATUS_KEY, _resetDemo } from "../repository.js";

const MA_A = { art: "ma", id: "daniel-hebinger" };
const MA_B = { art: "ma", id: "anna-braun" };
const DISPO_LOHN = { art: "dispo", drole: "lohn" };
const DISPO_MAT = { art: "dispo", drole: "material" };
const ADMIN = { art: "dispo", drole: SIEHT_ALLE_DISPO };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le chemin KV : celui qui tourne en production
  _resetDemo && _resetDemo();
});

// ------------------------------------------------------------
//  A1 — LES DROITS DU LIEU
// ------------------------------------------------------------
describe("R17 · A1 — chacun ne voit QUE ses notifications", () => {
  it("A1 ① — la cloche d'un Mitarbeiter ne porte pas celle de son collegue", async () => {
    await _kvBackend.sende({ id: "a1-daniel", an: "ma:daniel-hebinger",
      typ: "schicht_zuweisung", titel: "Schicht Speyer", prioritaet: "wichtig" });
    await _kvBackend.sende({ id: "a1-anna", an: "ma:anna-braun",
      typ: "schicht_zuweisung", titel: "Schicht Mainz", prioritaet: "wichtig" });

    const chezDaniel = await _kvBackend.list(MA_A);
    const chezAnna = await _kvBackend.list(MA_B);
    expect(chezDaniel.map((n) => n.id)).toEqual(["a1-daniel"]);
    expect(chezAnna.map((n) => n.id)).toEqual(["a1-anna"]);
  });

  it("A1 ② — le digest par role : `dispo:lohn` ne sonne pas chez `dispo:material`", async () => {
    await _kvBackend.sende({ id: "a1-lohn", an: "dispo:lohn", typ: "antrag",
      titel: "Vorschuss beantragt", prioritaet: "wichtig", ziel: { view: "loehne" } });
    const lohn = await _kvBackend.list(DISPO_LOHN);
    const material = await _kvBackend.list(DISPO_MAT);
    expect(lohn.map((n) => n.id)).toContain("a1-lohn");
    expect(material.map((n) => n.id)).not.toContain("a1-lohn");
  });

  it("A1 ③ — l'Administrator voit TOUT le service (n°59) et RIEN des personnes", async () => {
    await _kvBackend.sende({ id: "a1-lohn2", an: "dispo:lohn", typ: "antrag",
      titel: "Vorschuss", prioritaet: "info" });
    await _kvBackend.sende({ id: "a1-perso", an: "ma:daniel-hebinger", typ: "schicht_zuweisung",
      titel: "Schicht", prioritaet: "info" });
    const chezAdmin = (await _kvBackend.list(ADMIN)).map((n) => n.id);
    expect(chezAdmin, "l'avis de service entre").toContain("a1-lohn2");
    expect(chezAdmin, "l'avis personnel n'entre pas").not.toContain("a1-perso");
    // et la regle est bien celle du SERVICE, pas du compte :
    expect(istDispoZiel("dispo:lohn")).toBe(true);
    expect(istDispoZiel("dispo:gibtEsNicht"), "une adresse fautive n'atterrit nulle part").toBe(false);
  });

  it("A1 ④ — une adresse de COMPTE (`konto:<id>`) n'atteint que son porteur", () => {
    const n = { id: "a1-konto", an: kontoAdresse("u-77"), ziel: { view: "konto" } };
    expect(istKontoZiel(n.an)).toBe(true);
    expect(passtZuWho(n, { ...DISPO_LOHN, kontoId: "u-77" }), "l'interessee").toBe(true);
    expect(passtZuWho(n, { ...DISPO_LOHN, kontoId: "u-78" }), "son collegue du MEME profil").toBe(false);
    expect(passtZuWho(n, ADMIN), "l'Administrator non plus").toBe(false);
    expect(passtZuWho(n, DISPO_LOHN), "sans kontoId, personne").toBe(false);
    expect(wirdGeliefert(n, { ...DISPO_LOHN, kontoId: "u-77" }),
      "ciblage explicite = livraison garantie").toBe(true);
  });

  it("A1 ⑤ — marquer lu est un geste PERSONNEL : le lecteur seul", async () => {
    await _kvBackend.sende({ id: "a1-gem", an: "ma:*", typ: "anschlag",
      titel: "Betriebsversammlung", prioritaet: "wichtig" });
    await _kvBackend.markGelesen(MA_A, "a1-gem");

    const [chezDaniel] = await _kvBackend.list(MA_A);
    const [chezAnna] = await _kvBackend.list(MA_B);
    expect(chezDaniel.gelesen_am, "Daniel l'a lue").toBeTruthy();
    expect(chezAnna.gelesen_am, "Anna ne l'a PAS lue — la lecture n'est pas collective").toBeFalsy();

    // et le journal de statut range bien par destinataire, pas par notification
    const brut = MEM[KV_STATUS_KEY];
    const journal = typeof brut === "string" ? JSON.parse(brut) : (brut || {});
    expect(Object.keys(journal)).toEqual(["ma:daniel-hebinger"]);
  });

  it("A1 ⑥ — « alles gelesen » d'un profil n'eteint pas le badge du voisin", async () => {
    await _kvBackend.sende({ id: "a1-b1", an: "dispo", typ: "antrag", titel: "X",
      prioritaet: "wichtig" });
    await _kvBackend.markAlleGelesen(DISPO_LOHN);
    const lohn = await _kvBackend.list(DISPO_LOHN);
    const mat = await _kvBackend.list(DISPO_MAT);
    expect(zaehleUngelesen(lohn), "chez celui qui a clique : eteint").toBe(0);
    expect(zaehleUngelesen(mat), "chez le voisin : intact").toBe(1);
  });
});

// ------------------------------------------------------------
//  A5 — LES BORDS
// ------------------------------------------------------------
describe("R17 · A5 — les bords de la cloche", () => {
  it("A5 ① — ZERO notification : la cloche est muette et rien ne casse", async () => {
    const liste = await _kvBackend.list(MA_A);
    expect(liste).toEqual([]);
    expect(zaehleUngelesen(liste)).toBe(0);
    const { zuErledigen, infos } = gruppiere(liste);
    expect(zuErledigen).toEqual([]);
    expect(infos).toEqual([]);
    // et le geste de masse sur une cloche vide ne jette pas
    await expect(_kvBackend.markAlleGelesen(MA_A)).resolves.not.toThrow?.();
  });

  it("A5 ② — CENT SEPTANTE ET UNE (le sol mesure du 21.08) : le compte est juste", async () => {
    const liste = Array.from({ length: 171 }, (_, i) => ({
      id: "a5-" + i, an: "ma:daniel-hebinger", typ: "schicht_zuweisung",
      titel: "Schicht " + i, prioritaet: i % 3 === 0 ? "kritisch" : "wichtig",
      created_at: new Date(Date.UTC(2026, 7, 21, 8, 0, i)).toISOString(),
    }));
    await _kvBackend.sendeAlle(liste);
    const gelesen = await _kvBackend.list(MA_A);
    expect(gelesen, "les 171 sont la — rien n'est rogne sous le plafond souple").toHaveLength(171);
    expect(zaehleUngelesen(gelesen)).toBe(171);
    const { zuErledigen, infos } = gruppiere(gelesen);
    expect(zuErledigen.length + infos.length, "le panneau montre exactement ce que le badge compte")
      .toBe(171);
    expect(zuErledigen, "aucune n'est lue ni accusee : toutes a traiter").toHaveLength(171);
  });

  it("A5 ③ — un mot de priorite INCONNU : le regime de l'entree 173 le dit", () => {
    // Wortlaut 173 VERBATIM : « `hoch` est entendu comme `wichtig` » ;
    // « `normal` reste sans devoir » ; « `warnung` n'est pas » tranche.
    expect(prioNorm("hoch"), "173 : hoch porte le devoir d'un wichtig").toBe("wichtig");
    for (const mot of ["normal", "warnung", "mittel", "quatsch", "", null, undefined]) {
      expect(istOffen({ prioritaet: mot, gelesen_am: null, bestaetigt_am: null }),
        `« ${mot} » n'entre pas dans « Zu erledigen »`).toBe(false);
    }
    // ce qui n'est PAS un mot connu ne PRETEND pas non plus etre kritisch
    expect(prioNorm("quatsch")).not.toBe("kritisch");
  });

  it("A5 ④ — un groupe d'UN SEUL item se rend, et il porte sa propre couleur", () => {
    const un = [{ id: "a5-solo", an: "ma:daniel-hebinger", prioritaet: "kritisch",
      titel: "Dokument ABGELAUFEN", gelesen_am: null, bestaetigt_am: null,
      created_at: "2026-09-02T08:00:00.000Z" }];
    const { zuErledigen, infos } = gruppiere(un);
    expect(zuErledigen).toHaveLength(1);
    expect(infos).toHaveLength(0);
    expect(zaehleUngelesen(un)).toBe(1);
  });

  it("A5 ⑤ — une notification adressee a PERSONNE ne pretend pas etre livree", async () => {
    await _kvBackend.sende({ id: "a5-nulle", an: "dispo:gibtEsNicht", typ: "x",
      titel: "Perdue", prioritaet: "wichtig" });
    for (const who of [MA_A, DISPO_LOHN, DISPO_MAT, ADMIN]) {
      const ids = (await _kvBackend.list(who)).map((n) => n.id);
      expect(ids, "elle n'atterrit chez personne, pas meme l'Admin").not.toContain("a5-nulle");
    }
  });

  it("A5 ⑥ — le tronc commun (`an:'dispo'`) ne fait jamais de clic mort", async () => {
    // Une notif du tronc commun dont la cible n'est pas ouvrable par le profil
    // n'est PAS livree (livraison stricte) ; ciblee, elle l'est toujours.
    const broadcast = { id: "a5-bc", an: "dispo", ziel: { view: "loehne" } };
    const cible = { id: "a5-ci", an: "dispo:material", ziel: { view: "loehne" } };
    expect(wirdGeliefert(broadcast, DISPO_MAT),
      "le broadcast qui ne le concerne pas ne lui est pas diffuse").toBe(false);
    expect(wirdGeliefert(cible, DISPO_MAT),
      "le ciblage explicite est toujours livre — le clic sera route").toBe(true);
  });

  it("A5 ⑦ — le panneau ne cache jamais ce que le badge compte (A2/A5 · ergaenzeOffene)", () => {
    const NOW = new Date("2026-09-02T10:00:00.000Z");
    const vieille = { id: "a5-vieux", prioritaet: "wichtig", gelesen_am: null,
      created_at: "2026-07-13T00:00:00.000Z" };
    const rendu = ergaenzeOffene(filterePeriode([vieille], "woche", NOW), [vieille]);
    expect(zaehleUngelesen([vieille]), "le badge compte 1").toBe(1);
    expect(rendu, "…et le panneau la rehabilite au lieu de la cacher").toHaveLength(1);
  });
});
