// ============================================================
//  LAUF 4 · D2 — `zeitraumZuordnen` PERD LA PÉRIODE QU'IL VIENT D'UTILISER
//
//  Le défaut, relevé par le lot M7 (`RAPPORTS/M7.md` §6 n°1, classe B
//  « donnée perdue en écriture », `BEFUNDE-M7.jsonl`, « Non réparé ») :
//
//    `rechnungRepository.zeitraumZuordnen` consulte le verrou du mois AVEC la
//    période (`rechnungMonatVerriegelt(von)`), puis écrit sur chaque Kasten
//    `{ nr, betrag, bestaetigt, manuell, zeitraum: true, von: AKTEUR, ts }` —
//    sans `zr_von` ni `zr_bis`. Sa voisine `bestaetigen` les écrit, elle.
//    La période est donc ANNONCÉE (`zeitraum: true`) et jamais inscrite.
//
//  LA CAUSE, nommée : dans le sidecar, le champ `von` est l'ACTEUR (le
//  commentaire d'en-tête de `bestaetigen` le dit : « Ne pas confondre avec
//  `von` (= akteur, champ historique du sidecar) »). L'écrivain du lot avait
//  le `von` de la PÉRIODE en main, et le `von` de l'ACTEUR dans l'objet
//  écrit : c'est le même mot pour deux choses, et c'est le second qui est
//  parti au magasin.
//
//  VÉRIFIÉ CHEZ SES LECTEURS, et ils sont deux, tous deux déjà écrits :
//   · l'invariant `GESCHLOSSENER-MONAT-KEINE-SCHRIFT`
//     (`scripts/v10/lauf4/invarianten/pruefungen.mjs`, branche (c)) relit
//     `rec.zr_von` et `rec.zr_bis` de `state:rechnungzuordnung`. Sans eux il
//     saute la ligne : un rattachement par période est INVISIBLE au contrôle
//     du soir, et le mois concerné n'est plus rejugeable.
//   · l'écran du dossier LN (`src/legacy/App.jsx`, `zrVonNr`/`zrBisNr`) dit
//     déjà, en commentaire : « Une facture attribuée à plusieurs Kästen porte
//     la MÊME période ; on garde la plus large ». Le lecteur était écrit pour
//     cette forme ; l'écrivain ne la livrait pas.
//
//  LE CORRECTIF TIENT EN UNE SEULE LIGNE, ET C'EST MESURÉ. Mon premier essai
//  portait son explication en vingt-quatre lignes de commentaire dans
//  `rechnungRepository.js` : trois bancs sont devenus ROUGES, et ils avaient
//  raison. `kontrollen.test.js` ⑦ (« chaque motif cité se lit à sa ligne de
//  source ») relit une fenêtre de sept lignes autour de chaque ligne citée par
//  `scripts/v10/lauf4/kontrollen.mjs`, qui cite quatorze lignes de ce fichier
//  AU-DESSOUS du point de la correction (l.172 à 255) ; `liens.test.js` ⑦ fait
//  le même travail pour le registre des liens. Un commentaire de vingt-quatre
//  lignes déplaçait tout cela. `kontrollen.mjs` appartient au lot K4 et le
//  registre à K1 : deux lots n'écrivent jamais le même fichier, donc la
//  réparation est chez moi, pas chez eux. Le fichier garde ses 279 lignes ;
//  l'explication vit ICI, dans mon banc, et dans `TABLEAU/D2.md`. Mesuré dans
//  les deux sens : avec le commentaire, `kontrollen` + `liens` sortent 1 ; à
//  décalage nul, 0.
//
//  CE QUE CE BANC NE FAIT PAS, ET C'EST VOULU : il ne touche PAS au verrou du
//  mois. Que le garde ne juge que le DÉBUT de la période est le constat n°466
//  (classe A), et la décision de Wilfrid est de le MONTRER pendant le LAUF 4,
//  pas de le réparer en chemin. Inscrire la période ne resserre aucune garde
//  et ne remonte aucun chiffre : elle rend seulement lisible, après coup, le
//  jugement que la porte a déjà rendu. L'idempotence du lot (la répétition à
//  l'identique n'écrit rien) est mesurée ici comme témoin : elle appartient à
//  D-IDEM, et elle ne doit pas bouger.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// Les cloches sont interceptées : on veut les LIRE, pas les livrer.
const GESENDET = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } =
  await import("../../modules/ln/rechnungRepository.js");
const { invariantenPruefen } = await import("../../../scripts/v10/lauf4/invarianten/index.mjs");
const { beispielWelt, TAG, WOCHE_TAG } =
  await import("../../../scripts/v10/lauf4/invarianten/beispielwelt.mjs");

const NR = "RK-2026-88";
const BETRAG = 1337.5;
/** La période du lot : elle commence dans un mois OUVERT (le verrou du mois
 *  n'a donc rien à refuser, et ce banc ne parle pas de lui). */
const VON = "2026-10-15";
const BIS = "2026-10-29";
const KASTEN = ["26.10-01.11.26|0", "26.10-01.11.26|1"];
const AKTEUR = "LN-Management";

const sidecar = () => S.sGet(RECHNUNG_ZUORDNUNG_KEY, {});

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

const lotSpielen = (extra = {}) => rechnungRepository.zeitraumZuordnen({
  keys: KASTEN, nr: NR, betrag: BETRAG, von: VON, bis: BIS, akteur: AKTEUR,
  baustellen: ["VT2609-B01 Frankfurt", "VT2609-B02 Mainz"], ...extra,
});

// ------------------------------------------------------------
//  ① LE TÉMOIN : la voisine, elle, inscrit la période
// ------------------------------------------------------------
describe("① `bestaetigen` inscrit la période qu'elle a utilisée", () => {
  it("zr_von et zr_bis sont au sidecar après un rattachement unique", async () => {
    await rechnungRepository.bestaetigen({ key: KASTEN[0], nr: NR, betrag: BETRAG,
      akteur: AKTEUR, baustelle: "VT2609-B01 Frankfurt", manuell: true,
      zrVon: VON, zrBis: BIS });
    const rec = (await sidecar())[KASTEN[0]];
    expect(rec.zeitraum).toBe(true);
    expect(rec.zr_von).toBe(VON);
    expect(rec.zr_bis).toBe(BIS);
    // Et `von` reste l'ACTEUR : c'est le mot à deux sens, dit ici une fois.
    expect(rec.von).toBe(AKTEUR);
  });
});

// ------------------------------------------------------------
//  ② LE DÉFAUT : le lot annonce une période et ne l'inscrit pas
// ------------------------------------------------------------
describe("② `zeitraumZuordnen` garde la période sur CHAQUE Kasten du lot", () => {
  it("zr_von et zr_bis sont au sidecar, identiques sur tous les Kästen", async () => {
    await lotSpielen();
    const z = await sidecar();
    for (const k of KASTEN) {
      expect(z[k], `${k} : rien d'écrit`).toBeTruthy();
      expect(z[k].zeitraum, `${k} : la période est annoncée`).toBe(true);
      expect(z[k].zr_von, `${k} : zr_von`).toBe(VON);
      expect(z[k].zr_bis, `${k} : zr_bis`).toBe(BIS);
      expect(z[k].von, `${k} : \`von\` reste l'acteur`).toBe(AKTEUR);
    }
  });

  it("le chemin par A-Nummer la garde aussi : c'est le même verrou qui l'a lue", async () => {
    await lotSpielen({ anr: "A-7788" });
    const z = await sidecar();
    for (const k of KASTEN) {
      expect(z[k].anr, `${k} : l'A-Nummer`).toBe("A-7788");
      expect(z[k].zr_von, `${k} : zr_von`).toBe(VON);
      expect(z[k].zr_bis, `${k} : zr_bis`).toBe(BIS);
    }
  });

  it("témoin contraire : sans période, aucune n'est inventée", async () => {
    await rechnungRepository.zeitraumZuordnen({ keys: [KASTEN[0]], nr: NR,
      betrag: BETRAG, akteur: AKTEUR, baustellen: ["VT2609-B01 Frankfurt"] });
    const rec = (await sidecar())[KASTEN[0]];
    expect(rec.bestaetigt).toBe(true);
    expect("zr_von" in rec, "zr_von inventé").toBe(false);
    expect("zr_bis" in rec, "zr_bis inventé").toBe(false);
  });
});

// ------------------------------------------------------------
//  ③ LE LECTEUR : le contrôle du soir peut enfin juger ce lot
// ------------------------------------------------------------
describe("③ l'invariant du mois clos voit un rattachement par période", () => {
  /** Le monde de l'exemple, dont la ligne de rattachement est REMPLACÉE par
   *  celle que la porte écrit vraiment — la forme vient de la porte, pas de
   *  moi. `ts` tombe entre la fermeture (10:00) et la réouverture (11:00). */
  async function weltMitLotDerPorte() {
    await rechnungRepository.zeitraumZuordnen({ keys: [KASTEN[0]], nr: NR,
      betrag: BETRAG, von: VON, bis: TAG, akteur: AKTEUR,
      baustellen: ["VT2609-B01 Frankfurt"] });
    const rec = { ...(await sidecar())[KASTEN[0]], ts: `${TAG}T10:30:00.000Z` };
    const w = beispielWelt();
    w.kv["state:rechnungzuordnung"] = { [`${WOCHE_TAG}|0`]: rec };
    return { w, rec };
  }

  it("rouge, et le rouge nomme la borne et le montant", async () => {
    const { w, rec } = await weltMitLotDerPorte();
    // La forme écrite par la porte porte bien la période : sans elle,
    // l'invariant saute la ligne et le lot reste invisible.
    expect(rec.zr_bis, "la porte n'a pas inscrit la fin de la période").toBe(TAG);
    const r = invariantenPruefen(w, { nur: ["GESCHLOSSENER-MONAT-KEINE-SCHRIFT"] })
      .ergebnisse[0];
    expect(r.urteil, r.grund || "").toBe("rot");
    const texte = JSON.stringify(r);
    expect(texte).toContain(`${TAG}T10:30:00.000Z`);
    expect(texte).toContain("zr_bis");
    expect(texte).toContain(NR);
  });

  it("… et le même lot écrit APRÈS la réouverture reste vert", async () => {
    const { w } = await weltMitLotDerPorte();
    w.kv["state:rechnungzuordnung"][`${WOCHE_TAG}|0`].ts = `${TAG}T17:00:00.000Z`;
    const r = invariantenPruefen(w, { nur: ["GESCHLOSSENER-MONAT-KEINE-SCHRIFT"] })
      .ergebnisse[0];
    expect(r.urteil, r.grund || "").toBe("gruen");
  });
});

// ------------------------------------------------------------
//  ④ CE QUI NE DOIT PAS BOUGER (D-IDEM, et le verrou du mois)
// ------------------------------------------------------------
describe("④ ni l'idempotence ni le verrou du mois ne bougent", () => {
  it("un lot rejoué à l'identique n'écrit rien et ne sonne pas une seconde fois", async () => {
    await lotSpielen();
    const avant = JSON.stringify(await sidecar());
    const cloches = GESENDET.length;
    expect(cloches).toBeGreaterThan(0);
    await lotSpielen();
    expect(JSON.stringify(await sidecar())).toBe(avant);
    expect(GESENDET.length).toBe(cloches);
  });

  it("le garde n'est consulté que sur le DÉBUT : le constat n°466 reste montré, pas réparé", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../../modules/ln/rechnungRepository.js",
      import.meta.url), "utf8");
    const appels = [...src.matchAll(/rechnungMonatVerriegelt\(([^)]*)\)/g)]
      .map((m) => m[1]).filter((a) => a && !a.includes("datum"));
    expect(appels).toEqual(["zrVon", "von", "`20${wo[3]}-${wo[2]}-01`"]);
    expect(src).not.toMatch(/rechnungMonatVerriegelt\(zrBis\)/);
    expect(src).not.toMatch(/rechnungMonatVerriegelt\(bis\)/);
  });
});
