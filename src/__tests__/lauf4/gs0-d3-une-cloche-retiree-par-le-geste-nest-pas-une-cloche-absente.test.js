// ============================================================
//  LAUF 4 · GS-0 · D3 ⑥ — DEUX PORTES DONT TOUT LE TRAVAIL DE CLOCHE EST UN
//  RETRAIT : LE CONTRÔLE ⑩ NE PEUT PAS LES FAIRE PASSER.
//
//  CE QUE LA PREUVE DIT. Deux cellules NOTIFICATION, le même motif, la colonne
//  CODE verte dans les deux cas :
//    · `dokumentregisterZeigerRepository.vorschlagBestaetigen`
//      « aucun avis n'est parti » (BEWEIS-BANC-2026-12-04.jsonl:135)
//    · `durchfuehrungRepository.alleDurchgefuehrt`
//      « aucun avis n'est parti » (BEWEIS-BANC-2026-11-29.jsonl:312)
//
//  POURQUOI LA COLONNE CODE EST VERTE. Le balayage cite, pour preuve de l'avis,
//  la ligne que la porte porte vraiment — et dans les deux cas c'est un
//  RETRAIT, pas un envoi :
//    `registerRepository.js:150`  notificationsRepository.zurueckziehen(glockeId(z))
//    `durchfuehrung/repository.js:65`  notificationsRepository.zurueckziehen(glockenId(tag, schichtKey))
//  « L'avis existe » et « un avis PART » ne sont pas la même mesure : voilà
//  deux verdicts sous un même mot, comme la LOI ㉖ le dit de `stand`.
//
//  POURQUOI LA COLONNE BANC EST ROUGE, ET POURQUOI ELLE LE SERA TOUJOURS. Le
//  contrôle lit `neueMeldungen(k.vor, k.nach)` (`banc/sandkasten.mjs:370`) : la
//  DIFFÉRENCE de la boîte, par identifiant. Un geste qui RETIRE une cloche ne
//  produit aucune entrée nouvelle — il en produit une de moins. Le contrôle
//  conclut « aucun avis n'est parti » et compte un défaut.
//
//  OR LE RETRAIT EST TOUT LE TRAVAIL DE CES DEUX PORTES, et la maison l'écrit
//  en clair, chacune à sa ligne :
//    · « La question est tranchée : on la retire de la file, avec l'id qui l'y
//      avait posée. C'est par sa disparition que le lecteur l'apprend. »
//      (`registerRepository.js:487-489`, et l.149 : « La réponse retire la
//      question. »)
//    · « §11.1 : l'émetteur RETIRE sa cloche quand le fait est réglé … il n'a
//      aucune excuse pour la laisser affirmer “Sie wird nicht vergütet” sur une
//      Schicht que l'Einsatzplanung a rétablie. » (étalon n°184,
//      `durchfuehrung/repository.js:57-62`)
//  Leur faire ENVOYER un avis pour verdir ces deux cellules ajouterait une
//  cloche que personne n'a demandée et déferait deux doctrines écrites. C'est
//  le troisième cas de la même famille : `verwaltungRepository.mitarbeiterEntfernt`
//  (banc `gs0-d3-la-cloche-retiree-nest-pas-une-cloche-absente`) était le
//  premier, et il retirait la cloche d'un partant. Trois portes, un seul mot
//  manquant au contrôle : la différence entre « jamais émise » et « émise, puis
//  retirée par ce geste-ci ».
//
//  LE CONTRÔLE SAIT DÉJÀ VOIR UN CHANGEMENT SOUS UN IDENTIFIANT CONNU — il
//  marque `wieder: true` (`sandkasten.mjs:377`). Il lui manque le signe
//  opposé : une entrée qui DISPARAÎT. Le remède est là, et il est d'une ligne
//  de doctrine, pas d'une ligne de produit.
//  PROPRIÉTAIRE : M4/K12, `banc/pruefer.mjs` et `banc/sandkasten.mjs`.
//  Classe C du §2. **Aucune ligne de produit ne change ici.**
//
//  CE QUE CE BANC NE DIT PAS : que toute cellule « aucun avis n'est parti » soit
//  de cette famille. Il ne joue QUE ces deux portes ; les quatre autres du rejeu
//  se mesurent une par une, et `zeigerWiederOeffnen` en particulier reste à
//  mesurer (sa question se REPOSE sous le même id depuis le lot T10 du 24.10).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const N = await import("../../modules/notifications/repository.js");
const { notificationsRepository, _resetDemo } = N;
const RR = await import("../../modules/datencenter/registerRepository.js");
const { dokumentregisterRepository, dokumentregisterZeigerRepository, VORSCHLAG_GLOCKE, DATEIEN_GLOCKE_AN } = RR;
const D = await import("../../modules/durchfuehrung/repository.js");
const { durchfuehrungRepository } = D;

const REGISTRE = "src/modules/datencenter/registerRepository.js";
const DURCH = "src/modules/durchfuehrung/repository.js";
const SANDKASTEN = "scripts/v10/lauf4/banc/sandkasten.mjs";

/** La boîte entière, par identifiant — la même lecture que le banc. */
const boite = async () => {
  const l = (await notificationsRepository.meldungenVomTyp(null)) || [];
  return new Map(l.map((n) => [n.id, n]));
};
/** `neueMeldungen` du banc, rejoué ici sur la boîte : ce que le contrôle VOIT. */
const avisNouveaux = (vor, nach) => [...nach.values()]
  .filter((n) => !vor.has(n.id) || JSON.stringify(vor.get(n.id)) !== JSON.stringify(n));

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  _resetDemo();
  const g = (await notificationsRepository.meldungenVomTyp(null)) || [];
  await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
});

describe("LAUF 4 · GS-0 · D3 ⑥ une cloche retirée par le geste n'est pas une cloche absente", () => {
  it("① vorschlagBestaetigen : la question était là, la réponse la retire, et la boîte PERD une entrée", async () => {
    // le monde minimal que la porte réclame : la fiche, puis la PROPOSITION
    const f = await dokumentregisterRepository.ablegen(
      { wurzel: "gs0-wurzel-1", titel: "Mesure GS-0", art: "dokument" }, { von: "GS-0" });
    expect(f.refus).toBe(undefined);
    const p = await dokumentregisterZeigerRepository.zeigerSetzen(
      { wurzel: "gs0-wurzel-1", ziel: { art: "dokument", id: "gs0-ziel-1" }, rolle: "betrifft", herkunft: "vorschlag" },
      { von: "GS-0" });
    expect(p.refus).toBe(undefined);
    // la question est DANS la boîte de ceux qui rangent les pièces
    const vor = await boite();
    const frage = [...vor.values()].filter((n) => n.typ === VORSCHLAG_GLOCKE);
    expect(frage.length).toBe(1);
    expect(frage[0].an).toBe(DATEIEN_GLOCKE_AN);

    const r = await dokumentregisterZeigerRepository.vorschlagBestaetigen(p.id, { von: "GS-0" });
    expect(r.refus).toBe(undefined);
    expect(r.geaendert).toBe(true);

    const nach = await boite();
    // CE QUE LE CONTRÔLE VOIT : rien de nouveau — d'où « aucun avis n'est parti »
    expect(avisNouveaux(vor, nach)).toEqual([]);
    // CE QUE LA BOÎTE DIT VRAIMENT : la question a disparu, et c'est le geste
    expect([...nach.values()].filter((n) => n.typ === VORSCHLAG_GLOCKE)).toEqual([]);
    expect(nach.size).toBe(vor.size - 1);
  });

  it("② alleDurchgefuehrt : le constat négatif avait sa cloche, le geste la retire", async () => {
    const TAG = "2026-11-29";
    const E = { name: "GS-0 Baustelle", schichtKey: "s1", datum: TAG, maId: "m15" };
    // le constat NÉGATIF d'abord, par la vraie porte : c'est lui qui sonne
    await durchfuehrungRepository.setzen({ tag: TAG, name: E.name, schichtKey: E.schichtKey,
      status: "nicht_durchgefuehrt", grundId: "krank", notiz: "Mesure GS-0", maId: E.maId,
      akteur: "GS-0 Einsatzleitung" });
    const vor = await boite();
    const cloches = [...vor.values()].filter((n) => String(n.id).startsWith(`durchfuehrung:${TAG}:`));
    expect(cloches.length).toBe(1);

    // puis le geste de masse qui le DÉMENT
    const r = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: [E], akteur: "GS-0 Einsatzplanung" });
    expect(r.anzahl).toBe(1);

    const nach = await boite();
    expect(avisNouveaux(vor, nach)).toEqual([]);      // ce que le contrôle voit
    expect([...nach.values()].filter((n) => String(n.id).startsWith(`durchfuehrung:${TAG}:`))).toEqual([]);
  });

  it("③ la ligne que le balayage cite pour preuve d'avis est un RETRAIT dans les deux portes", () => {
    expect(readFileSync(REGISTRE, "utf8")).toContain("notificationsRepository.zurueckziehen(glockeId(z))");
    expect(readFileSync(DURCH, "utf8")).toContain("notificationsRepository.zurueckziehen(glockenId(tag, schichtKey))");
    // et la doctrine de chacune, à sa ligne, pour qu'on ne la défasse pas
    expect(readFileSync(REGISTRE, "utf8")).toMatch(/C'est par sa disparition que le lecteur l'apprend/);
    expect(readFileSync(DURCH, "utf8")).toMatch(/l'émetteur RETIRE sa cloche quand le fait est réglé/);
  });

  it("④ le lecteur du banc ne regarde que ce qui ENTRE : il sait dire « wieder », pas « disparu »", () => {
    const src = readFileSync(SANDKASTEN, "utf8");
    const i = src.indexOf("export function neueMeldungen");
    const corps = src.slice(i, i + 600);
    // il parcourt `nach` et compare à `vor` : une entrée de `vor` absente de
    // `nach` n'est jamais regardée.
    expect(corps).toMatch(/for \(const n of nach\.meldungen/);
    expect(corps).toContain("wieder: true");
    expect(corps).not.toMatch(/for \(const n of vor\.meldungen/);
  });
});
