// ============================================================
//  LAUF 4 · D2 — `D-AVIS-SANS-IDENTITE-AUTRES` : LA CLOCHE DU
//  LEISTUNGSZEITRAUM REMIS À ZÉRO N'A PAS D'IDENTITÉ, ET SA SŒUR EN A UNE.
//
//  LA FILE. `FILE-DES-DEFAUTS.md` (M4) me range deux gestes
//  `D-AVIS-SANS-IDENTITE-AUTRES`, « même forme que le premier, sur 3 portes
//  dont les avis ne passent pas par `ereignisse.js` : la correction du train
//  66 ne les touche pas », verdict **PRÉSUMÉ, non instruit**. Les voici
//  instruits, et ils ne disent pas la même chose :
//
//   · `lohnRepository.vmaRegelSetzen` — **PAS UN DÉFAUT**. Son avis porte
//     déjà un id déterministe, `vma-regel:<wer>:<gueltigAb>:<modus>`
//     (`lohn/repository.js`), et le registre des contrôles l'écrit noir sur
//     blanc : « les cloches gardent leur id déterministe et ne s'empilent
//     pas ». Rien à réparer ici. (Son registre nomme un AUTRE doute, sur
//     DOUBLE CLICK et IDEMPOTENCE — famille du patron d'idempotence, chez
//     D-IDEM, et la file ne me l'attribue pas.)
//
//   · `statistikRepository.rechnungZeitraumZuruecksetzen` — **DÉFAUT
//     CONFIRMÉ**, et le remède est écrit à trente lignes de là, par la maison
//     elle-même. Son avis part SANS `id`. Sa SŒUR sur le même objet,
//     `rechnungZeitraumSetzen`, en porte un :
//     `statistik-zeitraum:<nr>:<von>:<bis>`, et le registre explique ce qu'il
//     achète : « répéter la même correction … ne fait plus sonner la cloche :
//     son id déterministe … a déjà été envoyé ». Le registre de la remise à
//     zéro, lui, a `doppel: null` et `idempotenz: null` : jamais instruite.
//
//  CE QUE L'ABSENCE D'ID COÛTE. La règle de la maison est écrite et mesurée
//  en production depuis le 08.08 : « RÉÉMETTRE À L'IDENTIQUE N'EST PAS
//  ÉMETTRE ». `sende` la tient dans ses deux backends — AVEC un id stable.
//  Sans id, chaque répétition EMPILE une ligne de plus dans la boîte du
//  statisticien, mot pour mot la même. C'est exactement le défaut que le
//  train 66 a corrigé sur `bestaetigungRepository.antwort`
//  (`befunde-08`, 326 gestes) ; celle-ci n'a pas été touchée parce qu'elle ne
//  passe pas par `ereignisse.js`.
//
//  L'ID CHOISI, ET POURQUOI PAS CELUI DE SA SŒUR. Il aurait été tentant de
//  reprendre `statistik-zeitraum:<nr>:…` : la remise à zéro REMPLACERAIT
//  alors la ligne de la correction, comme le Monatsabschluss remplace la
//  sienne. Je ne l'ai pas fait, pour deux raisons. D'abord c'est une décision
//  de forme sur ce que le statisticien doit voir, et elle ne m'appartient pas.
//  Ensuite — et c'est mesuré au §⑨/§⑩ de ma page — un avis REMPLACÉ sous un
//  id partagé est invisible à la lecture du banc (`neueMeldungen` ne compare
//  que les id) : j'aurais réparé un défaut en fabriquant le bruit
//  d'instrument que je viens de nommer. La remise à zéro reçoit donc SON
//  identité, `statistik-zeitraum-zurueck:<nr>:<von>:<bis>`, qui distingue
//  deux remises à zéro de périodes différentes et ne touche à rien d'autre.
//
//  ET LE CORRECTIF NE DÉPLACE AUCUNE LIGNE. `scripts/v10/lauf4/kontrollen.mjs`
//  cite trente-quatre lignes de ce fichier, dont onze SOUS le point de la
//  correction (543 à 698), et le registre cite cette cloche même à la
//  l.514. Une ligne ajoutée les décalerait toutes et rendrait
//  `kontrollen.test.js` ⑦ et `liens.test.js` ⑦ rouges — mesuré une fois,
//  payé une fois (§②bis). L'id est donc posé SUR la ligne existante.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const EMIS = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => {
      const retour = await echt.notificationsRepository.sende(n);
      EMIS.push({ id: n.id === undefined ? "SANS-ID" : n.id, typ: n.typ, an: n.an,
        // Ce que le magasin REND : avec un id stable, une réémission à
        // l'identique rend l'entrée d'origine ET SA DATE ; sans id, elle
        // fabrique une entrée neuve. C'est la mesure exacte de l'empilement,
        // et elle ne dépend pas de la résolution du destinataire.
        rendu: retour && retour.id, le: retour && retour.created_at });
      return retour; } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { statistikRepository } = await import("../../modules/statistik/repository.js");

const SRC = readFileSync(new URL("../../modules/statistik/repository.js", import.meta.url), "utf8");
const SRC_LOHN = readFileSync(new URL("../../modules/lohn/repository.js", import.meta.url), "utf8");

const NR = "RK-2026-91";
const VORHER = { von: "2026-09-01", bis: "2026-09-30" };
const APPEL = { nr: NR, akteur: "Statistiker", drole: "statistiker",
  grund: "Periode falsch übernommen", vorher: VORHER };

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  EMIS.length = 0;
});

// ------------------------------------------------------------
//  ① LE DÉFAUT : rejouée, la remise à zéro EMPILE sa cloche
// ------------------------------------------------------------
describe("① la remise à zéro du Leistungszeitraum, jouée deux fois", () => {
  it("la boîte du statisticien ne porte QU'UNE ligne, pas deux", async () => {
    await statistikRepository.rechnungZeitraumZuruecksetzen({ ...APPEL });
    await statistikRepository.rechnungZeitraumZuruecksetzen({ ...APPEL });
    expect(EMIS.map((e) => e.typ), "la porte émet bien deux fois")
      .toEqual(["statistik_zeitraum_zurueck", "statistik_zeitraum_zurueck"]);
    // Mais ÉMETTRE DEUX FOIS À L'IDENTIQUE N'EST PAS EMPILER : avec un id
    // stable, le magasin rend l'entrée d'origine et sa date. Deux entrées
    // distinctes en retour = deux lignes dans la boîte du statisticien.
    expect(EMIS[1].rendu, "la seconde émission fabrique une entrée de plus")
      .toBe(EMIS[0].rendu);
    expect(EMIS[1].le, "et elle lui donne une date neuve").toBe(EMIS[0].le);
  });

  it("et l'avis porte une identité, comme tous les avis de la maison", async () => {
    await statistikRepository.rechnungZeitraumZuruecksetzen({ ...APPEL });
    expect(EMIS.length).toBe(1);
    expect(EMIS[0].id, "l'avis part sans `id`").not.toBe("SANS-ID");
    expect(EMIS[0].id).toBe(`statistik-zeitraum-zurueck:${NR}:${VORHER.von}:${VORHER.bis}`);
  });

  it("deux remises à zéro de périodes DIFFÉRENTES restent deux avis", async () => {
    await statistikRepository.rechnungZeitraumZuruecksetzen({ ...APPEL });
    await statistikRepository.rechnungZeitraumZuruecksetzen({ ...APPEL,
      vorher: { von: "2026-08-01", bis: "2026-08-31" } });
    expect(new Set(EMIS.map((e) => e.id)).size, "deux identités distinctes").toBe(2);
  });

  it("et l'identité ne se confond pas avec celle de sa sœur", async () => {
    await statistikRepository.rechnungZeitraumZuruecksetzen({ ...APPEL });
    expect(EMIS[0].id, "sinon la remise à zéro effacerait la ligne de la correction")
      .not.toMatch(/^statistik-zeitraum:/);
  });
});

// ------------------------------------------------------------
//  ② LE TÉMOIN : sa sœur sait le faire depuis toujours
// ------------------------------------------------------------
describe("② le remède était écrit à trente lignes de là", () => {
  it("`rechnungZeitraumSetzen` identifie sa cloche par nr, von et bis", () => {
    expect(SRC).toContain("id: `statistik-zeitraum:${clean(nr)}:${neu.von || \"\"}:${neu.bis || \"\"}`");
  });

  it("les deux portes du même objet portent désormais chacune son identité", () => {
    const ids = [...SRC.matchAll(/id: `(statistik-zeitraum[^:]*):/g)].map((m) => m[1]);
    expect(ids.sort()).toEqual(["statistik-zeitraum", "statistik-zeitraum-zurueck"]);
  });
});

// ------------------------------------------------------------
//  ③ L'AUTRE GESTE DE LA FAMILLE : PAS UN DÉFAUT
// ------------------------------------------------------------
describe("③ `lohnRepository.vmaRegelSetzen` avait déjà son identité", () => {
  it("son avis porte un id déterministe, et ce banc le nomme pour qu'on ne le rouvre pas", () => {
    expect(SRC_LOHN).toContain("id: `vma-regel:${wer}:${neu.gueltigAb || \"sofort\"}:${neu.modus}`");
  });
});

// ------------------------------------------------------------
//  ④ CE QUI NE DOIT PAS BOUGER : le fichier garde son compte de lignes
// ------------------------------------------------------------
describe("④ le correctif ne déplace aucune ligne citée", () => {
  it("la cloche reste à la ligne que le registre cite (514)", () => {
    const l = SRC.split("\n");
    expect(l[513], "l.514, citée par kontrollen.mjs pour cette glocke")
      .toContain('typ: "statistik_zeitraum_zurueck"');
  });
});
