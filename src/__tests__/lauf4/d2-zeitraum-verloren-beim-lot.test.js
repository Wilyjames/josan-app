// ============================================================
//  LAUF 4 · LOT D2 · LA PÉRIODE PERDUE PAR CELUI QUI VIENT DE S'EN SERVIR
//  (BEFUNDE-M7.jsonl, ligne 2, classe B — « donnée perdue en écriture » ;
//   domaine LN, donc D2.)
//
//  CE QUI A ÉTÉ VU. `rechnungRepository.zeitraumZuordnen` rattache UNE
//  Rechnungs-Nr à tous les Baustellenkästen dont un jour tombe dans
//  [von, bis]. Sur chaque Kasten il écrit `zeitraum: true` — la période est
//  ANNONCÉE — et il n'écrit NI `zr_von` NI `zr_bis`. Sa voisine
//  `bestaetigen`, elle, les écrit tous les deux (l.129). La période que le
//  lot vient d'utiliser — il a interrogé le verrou du mois avec son `von`
//  (l.163) — est donc perdue à la seconde où elle a servi.
//
//  LE LECTEUR, ET C'EST LUI QUI FAIT LE DÉFAUT. Le rapprochement facture du
//  dossier LN (`LnDossierMontage`, src/legacy/App.jsx, en-tête « LE
//  RAPPROCHEMENT FACTURE, BRANCHÉ ») prend le Leistungszeitraum de chaque
//  facture DANS CE SIDECAR, parce que « le registre ne le porte pas » : il
//  réduit les Zuordnungen par Rechnungs-Nr, le plus petit `zr_von` et le plus
//  grand `zr_bis`. Une facture rattachée par LOT lui arrive donc avec
//  `von: null, bis: null`. Et aucune relecture — écran, contrôle du soir,
//  audit — ne peut rejuger le mois concerné : l'invariant
//  GESCHLOSSENER-MONAT-KEINE-SCHRIFT ne juge que ce qui est passé par
//  `bestaetigen`.
//
//  CE QUE CE BANC ÉTABLIT :
//    ① le lecteur existe, il lit bien `zr_von`/`zr_bis`, et `bestaetigen`
//       le nourrit (vert avant comme après) ;
//    ② le LOT garde la période qu'il a utilisée, sur chaque Kasten, et le
//       lecteur la retrouve (ROUGE avant la correction) ;
//    ③ les deux portes écrivent la même chose (la symétrie) ;
//    ④ témoins contraires : l'acteur n'est pas écrasé, rien n'est inventé
//       quand aucune période n'est donnée, et le rejeu à l'identique
//       n'écrit toujours rien (le correctif n°465 tient).
//
//  CE QUE CE BANC NE TOUCHE PAS. Le verrou du mois ne juge que le DÉBUT de la
//  période (constat n°466) : réparer cela resserre un refus d'argent et
//  appartient à le propriétaire, pas à ce banc. Ici, rien n'est refusé de plus et
//  rien n'est permis de plus : une donnée utilisée est écrite.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

// Les cloches sont interceptées : on veut les LIRE, pas les livrer.
const GESENDET = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } = await import("../../modules/ln/rechnungRepository.js");

const SRC = readFileSync(new URL("../../modules/ln/rechnungRepository.js", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

/** Deux mois OUVERTS : aucun verrou ne doit entrer dans ce banc. Le constat
 *  n°466 (le verrou aveugle à la fin de période) se joue ailleurs. */
const VON = "2026-10-05";
const BIS = "2026-11-03";
const NR = "RK-2026-91";
const ANR = "A-2026-4711";
const AKTEUR = "LN-Management";
const K1 = "05.10-11.10.26|0";
const K2 = "02.11-08.11.26|1";

const sidecar = () => S.sGet(RECHNUNG_ZUORDNUNG_KEY, {});

/** LA RÉDUCTION DU LECTEUR, telle que `LnDossierMontage` la fait : par
 *  Rechnungs-Nr, le plus petit `zr_von` et le plus grand `zr_bis`. */
const periodeWieDerLeser = (zu, nr) => {
  let von = null, bis = null;
  for (const z of Object.values(zu || {})) {
    if (!z || String(z.nr || "") !== nr) continue;
    const v = z.zr_von || null, b = z.zr_bis || null;
    if (v && (!von || v < von)) von = v;
    if (b && (!bis || b > bis)) bis = b;
  }
  return { von, bis };
};

const lotZuordnen = (extra = {}) => rechnungRepository.zeitraumZuordnen({
  keys: [K1, K2], nr: NR, betrag: 1200, von: VON, bis: BIS, akteur: AKTEUR,
  baustellen: ["Baustelle Nord", "Baustelle Süd"], ...extra,
});

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LE LECTEUR — CHERCHÉ AVANT DE JUGER L'ÉCRITURE
// ------------------------------------------------------------
describe("① Le lecteur du Leistungszeitraum, et la porte qui le nourrit déjà", () => {
  it("le rapprochement facture prend la période DANS le sidecar, et le dit", () => {
    // La maison : une clé se vérifie chez celui qui la lit.
    expect(APP).toContain("le LEISTUNGSZEITRAUM vient du sidecar d'audit (`zr_von`/`zr_bis`,");
    expect(APP).toContain("const v=clean(z.zr_von),b=clean(z.zr_bis);");
    expect(APP).toContain("von:zrVonNr[n]||null,bis:zrBisNr[n]||null,");
  });

  it("`bestaetigen` écrit les deux bornes — c'est la ligne de référence", () => {
    expect(SRC).toContain("if (zrVon || zrBis) { rec.zeitraum = true; rec.zr_von = zrVon || null; rec.zr_bis = zrBis || null; }");
  });

  it("et le lecteur retrouve bien la période d'une facture confirmée une à une", async () => {
    await rechnungRepository.bestaetigen({ key: K1, nr: NR, betrag: 1200,
      akteur: AKTEUR, baustelle: "Baustelle Nord", manuell: true,
      zrVon: VON, zrBis: BIS });
    expect(periodeWieDerLeser(await sidecar(), NR)).toEqual({ von: VON, bis: BIS });
  });
});

// ------------------------------------------------------------
//  ② LE LOT — LA PÉRIODE QU'IL VIENT D'UTILISER
// ------------------------------------------------------------
describe("② `zeitraumZuordnen` : la période utilisée est-elle écrite ?", () => {
  it("chaque Kasten du lot porte `zr_von` et `zr_bis`, aux bornes du lot", async () => {
    const { zuordnung } = await lotZuordnen();
    for (const k of [K1, K2]) {
      expect(zuordnung[k].zeitraum, k).toBe(true);
      expect(zuordnung[k].zr_von, k).toBe(VON);
      expect(zuordnung[k].zr_bis, k).toBe(BIS);
    }
    // Et c'est bien ce qui est POSÉ dans le magasin, pas seulement rendu.
    const zu = await sidecar();
    expect(zu[K1].zr_bis).toBe(BIS);
    expect(zu[K2].zr_von).toBe(VON);
  });

  it("le lecteur du dossier LN retrouve la période de la facture rattachée par LOT", async () => {
    await lotZuordnen();
    expect(periodeWieDerLeser(await sidecar(), NR)).toEqual({ von: VON, bis: BIS });
  });

  it("le mois concerné redevient rejugeable : les deux mois touchés se lisent", async () => {
    await lotZuordnen();
    const zu = await sidecar();
    const monate = new Set();
    for (const z of Object.values(zu)) {
      if (z && z.zr_von) monate.add(z.zr_von.slice(0, 7));
      if (z && z.zr_bis) monate.add(z.zr_bis.slice(0, 7));
    }
    expect([...monate].sort()).toEqual(["2026-10", "2026-11"]);
  });

  it("la trace d'audit du lot garde elle aussi ses deux bornes (elle les gardait déjà)", async () => {
    await lotZuordnen();
    const spur = (await verlaufListe()).filter((e) => e.aktion === "rechnung_zeitraum_zugeordnet");
    expect(spur).toHaveLength(1);
    expect(spur[0].details).toMatchObject({ nr: NR, von: VON, bis: BIS });
  });
});

// ------------------------------------------------------------
//  ③ LA SYMÉTRIE DES DEUX PORTES
// ------------------------------------------------------------
describe("③ Les deux portes, lues côte à côte", () => {
  it("le même acte écrit la même période, qu'il passe par le lot ou par la confirmation", async () => {
    await lotZuordnen();
    const parLot = (await sidecar())[K1];
    for (const k of Object.keys(S.MEM)) delete S.MEM[k];
    const { rec } = await rechnungRepository.bestaetigen({ key: K1, nr: NR,
      betrag: 1200, akteur: AKTEUR, baustelle: "Baustelle Nord", manuell: true,
      zrVon: VON, zrBis: BIS });
    expect({ zr_von: parLot.zr_von, zr_bis: parLot.zr_bis, zeitraum: parLot.zeitraum })
      .toEqual({ zr_von: rec.zr_von, zr_bis: rec.zr_bis, zeitraum: rec.zeitraum });
  });

  it("le chemin par A-Nummer garde aussi la période dont il s'est servi", async () => {
    // Le lot par A-Nummer interroge le MÊME verrou avec le MÊME `von`
    // (l.163) : il perdait la période pour la même raison.
    const { zuordnung } = await lotZuordnen({ anr: ANR });
    expect(zuordnung[K1].anr).toBe(ANR);
    expect(zuordnung[K1].zeitraum).toBeUndefined();   // par A-Nummer, pas par période
    expect(zuordnung[K1].zr_von).toBe(VON);
    expect(zuordnung[K1].zr_bis).toBe(BIS);
  });
});

// ------------------------------------------------------------
//  ④ LES TÉMOINS CONTRAIRES
// ------------------------------------------------------------
describe("④ Ce que la correction ne doit PAS changer", () => {
  it("`von` reste l'ACTEUR du sidecar, jamais le début de la période", async () => {
    // Le piège : le champ historique `von` du sidecar porte l'acteur. Le
    // confondre avec le `von` de la période effacerait qui a écrit.
    const { zuordnung } = await lotZuordnen();
    expect(zuordnung[K1].von).toBe(AKTEUR);
    expect(zuordnung[K2].von).toBe(AKTEUR);
  });

  it("sans période donnée, rien n'est inventé", async () => {
    const { zuordnung } = await rechnungRepository.zeitraumZuordnen({
      keys: [K1], nr: NR, betrag: 1200, akteur: AKTEUR, baustellen: ["Baustelle Nord"] });
    expect(Object.prototype.hasOwnProperty.call(zuordnung[K1], "zr_von")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(zuordnung[K1], "zr_bis")).toBe(false);
  });

  it("le rejeu du MÊME lot n'écrit toujours rien (correctif n°465)", async () => {
    await lotZuordnen();
    const avant = (await sidecar())[K1].ts;
    GESENDET.length = 0;
    await lotZuordnen();
    expect((await sidecar())[K1].ts).toBe(avant);
    expect(GESENDET).toHaveLength(0);
    expect((await verlaufListe()).filter((e) => e.aktion === "rechnung_zeitraum_zugeordnet"))
      .toHaveLength(1);
  });

  // 28.10.2026 · EXT-05b — CLAUSE ADAPTÉE, datée. Le constat n°466 a été
  // tranché par le propriétaire (Inhaber-Entscheid du 28.10.2026, Koordinator PR #6) :
  // plus de verrou, un Vermerk qui lit le début, la FIN et le Kasten. Ce que
  // cette clause gardait reste vrai : la correction D2 (le Zeitraum du lot)
  // ne touche pas à la règle du mois. Avant : trois appels de
  // `rechnungMonatVerriegelt`, ["tag", "zrVon", "von"].
  // 28.10.2026 (2) · EXT-05b, Abgleich — ADAPTÉE, datée : le lot donne sa
  // période (tous ses mois) ; ses Kästen seulement sans période. Ses Kästen
  // sont ceux dont un jour tombe dans la période (hooks.js#baustellenImZeitraum) :
  // leur lundi ajoutait un mois que le lot ne touche pas (VT2609, 30.11–06.12).
  it("la règle du mois n'est pas touchée par D2 : le lot donne sa période ET ses Kästen au Vermerk", () => {
    const appels = [...SRC.matchAll(/await geschlosseneMonate\((.*)\);$/gm)].map((m) => m[1].trim());
    expect(appels).toContain("...(von || bis ? monateZwischen(von, bis) : keys.map((k) => tagVonKey(k)))");
    expect(SRC).not.toMatch(/rechnungMonatVerriegelt/);
  });
});
