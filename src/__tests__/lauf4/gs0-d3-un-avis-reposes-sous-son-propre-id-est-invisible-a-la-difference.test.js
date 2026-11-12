// ============================================================
//  LAUF 4 · GS-0 · D3 ⑩ — L'AVIS EST PARTI, LA PORTE LE REND DANS SON RETOUR,
//  ET LA DIFFÉRENCE DE LA BOÎTE NE LE VOIT PAS.
//
//  CE QUE LA PREUVE DIT — ET CE QU'ELLE DIT DANS LA MÊME LIGNE.
//  `dokumentregisterZeigerRepository.zeigerWiederOeffnen` · NOTIFICATION :
//  « aucun avis n'est parti » (BEWEIS-BANC-2026-12-04.jsonl:535). Or le RETOUR
//  du geste, dans la MÊME ligne de preuve, porte l'avis en entier :
//    meldung: { id: "dokumentregister_zeiger:geoeffnet:dr:q:re:RE-VT2609-9001>…",
//               an: "dispo:verwaltung", typ: "dokumentregister_zeiger",
//               titel: "Zurückgenommene Zuordnung wurde wieder geöffnet", … }
//    frage: null          (et c'est juste : `zeiger.bestaetigt` est `true`,
//                          donc il n'y a pas de question à reposer — le
//                          correctif du lot T10 ne s'applique qu'à une
//                          proposition NON confirmée)
//  **L'avis EST parti.** Le contrôle ne le voit pas parce qu'il ne lit que la
//  DIFFÉRENCE de la boîte (`neueMeldungen`, `banc/sandkasten.mjs:370`) et que
//  l'identifiant de cette cloche est DÉTERMINISTE : quand la boîte la portait
//  déjà, à l'identique, la reposer ne change rien — « reposer deux fois ne
//  sonne qu'une fois » (règle 19, citée par le lot T10 à la ligne du correctif).
//
//  CE QUE CE BANC JOUE, DE BOUT EN BOUT, SUR LES VRAIES PORTES :
//   ① premier aller-retour : la cloche ENTRE dans la boîte, la différence la voit ;
//   ② second aller-retour : la porte rend encore son avis (`meldung` non nul),
//      la boîte le porte toujours, et la différence est VIDE — le motif du rejeu,
//      reproduit sans rien simuler ;
//   ③ la question (`frage`) reste nulle pour un lien CONFIRMÉ, et c'est le
//      correctif de T10 qui le veut : on ne repose pas une question que
//      personne n'a posée ;
//   ④ le lecteur du banc compare par identifiant ET par contenu : il sait dire
//      « wieder », il ne sait pas dire « reposé à l'identique ».
//
//  LE REMÈDE EST À PORTÉE, ET IL EST DANS L'INSTRUMENT. Les portes de la maison
//  RENDENT le sort de leur avis — c'est une décision écrite du 23.10 :
//  « ET ELLE REND LE SORT DE L AVIS. Le try/catch etait JUSTE … ce qui
//  manquait, c est le RETOUR : l emetteur ne pouvait pas savoir si l avis etait
//  parti » (`verwaltung/repository.js:53-54`). `zeigerWiederOeffnen` rend
//  `meldung` et `frage` ; le contrôle, lui, jette le retour et ne regarde que
//  le magasin. Lire le retour quand la porte l'offre réglerait cette cellule
//  sans toucher une ligne de produit.
//  PROPRIÉTAIRE : M4/K12 — `banc/pruefer.mjs` (le contrôle ⑩) et
//  `banc/sandkasten.mjs` (`neueMeldungen`). Classe C du §2.
//  **Aucune ligne de produit ne change ici, et surtout pas l'identifiant
//  déterministe** : c'est lui qui empêche la boîte de s'empiler, et le rendre
//  unique par appel ferait sonner trois fois la même ouverture.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const N = await import("../../modules/notifications/repository.js");
const { notificationsRepository, _resetDemo } = N;
const RR = await import("../../modules/datencenter/registerRepository.js");
const { dokumentregisterRepository, dokumentregisterZeigerRepository } = RR;

const SANDKASTEN = "scripts/v10/lauf4/banc/sandkasten.mjs";
const VERWALTUNG = "src/modules/verwaltung/repository.js";
const REGISTRE = "src/modules/datencenter/registerRepository.js";

const WURZEL = "gs0-wurzel-10";
const boite = async () => new Map(((await notificationsRepository.meldungenVomTyp(null)) || []).map((n) => [n.id, n]));
/** `neueMeldungen` du banc, rejoué sur la boîte : ce que le contrôle VOIT. */
const diff = (vor, nach) => [...nach.values()]
  .filter((n) => !vor.has(n.id) || JSON.stringify(vor.get(n.id)) !== JSON.stringify(n));

/** Un Zeiger CONFIRMÉ, posé par la main — comme celui du geste du 04.12
 *  (`herkunft: "hand"`, `bestaetigt: true`). */
async function zeigerPose() {
  await dokumentregisterRepository.ablegen({ wurzel: WURZEL, titel: "Mesure GS-0", art: "rechnung" }, { von: "GS-0" });
  const r = await dokumentregisterZeigerRepository.zeigerSetzen(
    { wurzel: WURZEL, ziel: { art: "kasten", id: "VT2609-B01" }, rolle: "weistNach", herkunft: "hand" },
    { von: "le propriétaire" });
  expect(r.refus).toBe(undefined);
  return r.id;
}
const fermer = (id) => dokumentregisterZeigerRepository.zeigerSchliessen(id,
  { von: "le propriétaire", grund: "LAUF 4, essai : zuordnung zurückgenommen" });
const ouvrir = (id) => dokumentregisterZeigerRepository.zeigerWiederOeffnen(id,
  { von: "le propriétaire", grund: "LAUF 4, essai : wieder geöffnet" });

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  _resetDemo();
  const g = (await notificationsRepository.meldungenVomTyp(null)) || [];
  await notificationsRepository.zurueckziehenAlle(g.map((n) => n.id));
});

describe("LAUF 4 · GS-0 · D3 ⑩ un avis reposé sous son propre id est invisible à la différence", () => {
  it("① premier aller-retour : la cloche entre dans la boîte, et la différence la voit", async () => {
    const id = await zeigerPose();
    await fermer(id);
    const vor = await boite();
    const r = await ouvrir(id);
    expect(r.geaendert).toBe(true);
    expect(r.meldung).toBeTruthy();                       // la porte rend son avis
    expect(r.meldung.an).toBe("dispo:verwaltung");
    const nach = await boite();
    expect(diff(vor, nach).length).toBeGreaterThanOrEqual(1);   // la différence le voit
  });

  // 05.11.2026 (53ddac151, §11.1) — RÉPARÉ DANS LE PRODUIT : chaque fait
  // retire la cloche de son contraire. La clôture retire « wieder geöffnet » ;
  // la seconde réouverture repose donc sa cloche dans une boîte qui ne la
  // porte plus, et la différence la VOIT. (Avant : la cloche d'avant restait,
  // identique, et la différence était vide.)
  it("② RÉPARÉ : second aller-retour, la clôture a retiré l'ancienne cloche, et la différence voit la nouvelle", async () => {
    const id = await zeigerPose();
    await fermer(id); await ouvrir(id);                   // la cloche « geoeffnet » entre dans la boîte
    await fermer(id);                                     // … et la clôture la retire
    const vor = await boite();
    const cloche = [...vor.values()].filter((n) => String(n.id).startsWith("dokumentregister_zeiger:geoeffnet:"));
    expect(cloche.length).toBe(0);                        // elle n'y est plus

    const r = await ouvrir(id);
    expect(r.geaendert).toBe(true);
    expect(r.meldung).toBeTruthy();                       // l'avis EST parti — la porte le dit
    const nach = await boite();
    const neu = diff(vor, nach).map((n) => n.id);
    expect(neu).toContain(`dokumentregister_zeiger:geoeffnet:${id}`); // et le contrôle le VOIT
  });

  it("③ la question reste nulle pour un lien CONFIRMÉ — le correctif de T10 ne vise que la proposition", async () => {
    const id = await zeigerPose();
    await fermer(id);
    const r = await ouvrir(id);
    expect(r.zeiger.bestaetigt).toBe(true);
    expect(r.frage).toBe(null);
    // et la ligne qui le décide, dans le produit
    expect(readFileSync(REGISTRE, "utf8")).toContain("const frage = z.bestaetigt ? null : await vorschlagGlocke(z);");
  });

  it("④ le lecteur du banc sait dire « wieder », pas « reposé à l'identique » — et le retour, il le jette", () => {
    const src = readFileSync(SANDKASTEN, "utf8");
    const corps = src.slice(src.indexOf("export function neueMeldungen"), src.indexOf("export function neueMeldungen") + 600);
    expect(corps).toContain("meldungUnveraendert");       // un contenu INCHANGÉ ne sort pas
    expect(corps).toContain("wieder: true");
    // et la maison, elle, rend exprès le sort de ses avis depuis le 23.10
    expect(readFileSync(VERWALTUNG, "utf8")).toMatch(/ET ELLE REND LE SORT DE L AVIS/);
  });
});
