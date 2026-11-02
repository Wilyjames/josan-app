// ============================================================
//  LAUF 4 · GS-0 · D2 ⑥ — L'HOMME NOMMÉ EN PROSE, SOUS LE MAUVAIS CHAMP :
//  `lohnRepository.nachweisErzeugt`, trois contrôles jamais joués.
//
//  CE QUE LA PREUVE DIT (BEWEIS-BANC-2026-12-16.jsonl:35, geste
//  `stundenzettel-november|M14`) — le geste est refusé, et les trois
//  contrôles tombent ensemble :
//    GOOD ACTOR    NICHT_SPIELBAR  « la porte a refusé pour une raison qui ne
//                   parle pas de droits : Mitarbeiter ist Pflicht »
//    AUDIT         NICHT_SPIELBAR  « un acte refusé n'écrit rien »
//    NOTIFICATION  NICHT_SPIELBAR  idem
//  Trois cellules pour une seule cause, et elle n'est pas dans la porte.
//
//  LA PORTE VEUT UN IDENTIFIANT, LE GESTE DONNE UNE PHRASE. `nachweisErzeugt`
//  (`lohn/repository.js:948`) lit `mitarbeiterId` et refuse sans lui
//  (`if (!id) throw new Error(tt("Mitarbeiter ist Pflicht"))`). L'entrée du
//  drehbuch nomme :
//      mitarbeiter: "Stefan Huber (M14)"
//  Le bon homme est là, son matricule aussi — dans la PROSE d'un champ qui
//  ne porte pas le nom que la porte attend.
//
//  LE CONTRASTE EST DANS LE REGISTRE LUI-MÊME. La fiche de cette porte
//  (`kontrollen.mjs`) nomme `mitarbeiterId: "m01"`, le champ de la porte —
//  et toutes ses cellules de passage se jouent sans un rouge (BEWEIS
//  11-30:276, 11-30:650, 12-03:262, 12-04:376…). C'est le geste NARRATIF du
//  drehbuch (`herkunft: "K7 woche3"`) qui nomme l'homme en prose. Deux
//  écritures du même geste, deux vocabulaires.
//
//  ET LE RÉSOLVEUR SAIT DÉJÀ LIRE « M14 ». `satzWaehlen` (`aufrufer.mjs:2850`)
//  tire le matricule d'une phrase avec exactement ce qu'il faut :
//      const m = phrase.match(/\bM(\d\d)\b/i); if (m) h.maId = `m${m[1]}`;
//  La capacité existe. Elle n'est simplement pas atteignable ici : il n'y a
//  AUCUN adaptateur pour cette porte dans `aufrufer.mjs` (zéro occurrence de
//  `nachweisErzeugt`), et cet indice ne sert qu'à choisir un candidat pour une
//  phrase ENTRE CHEVRONS — « Stefan Huber (M14) » n'en est pas une.
//
//  PROPRIÉTAIRE DU REMÈDE : **K2/K7**, la recette du drehbuch — qu'elle nomme
//  `mitarbeiterId: "m14"` comme la fiche du registre le fait déjà, ou qu'un
//  adaptateur `"lohnRepository.nachweisErzeugt"` tire le matricule de
//  `mitarbeiter` avec la regex que le résolveur porte déjà.
//  **AUCUNE LIGNE DE PRODUIT NE CHANGE** : la porte a raison d'exiger un
//  identifiant — c'est à lui qu'elle adresse la cloche (`an: "ma:" + id`).
//
//  CE QUE CE BANC NE DIT PAS : combien d'autres gestes narratifs nomment
//  leur sujet en prose sous un champ que la porte ne lit pas. Trois cellules
//  ici ; la famille est la même qu'en D1 ⑦ (`nachfuehren`, le dossier nommé
//  dans `ansicht`) et le compte se lit au drehbuch, pas ici.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const { lohnRepository } = await import("../../modules/lohn/repository.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");

const LOHN = "src/modules/lohn/repository.js";
const AUFRUFER = "scripts/v10/lauf4/banc/aufrufer.mjs";
const KONTROLLEN = "scripts/v10/lauf4/kontrollen.mjs";
const DREHBUCH = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-12-16.woche3.json";

/** L'entrée du geste du 16.12, recopiée de sa recette — quatre champs. */
const GESTE = {
  mitarbeiter: "Stefan Huber (M14)",
  monat: "2026-11",
  bereich: "baustelle",
  datei: "Stundenzettel-2026-11-M14-Baustelle.pdf",
};

const ruhe = () => new Promise((r) => setTimeout(r, 0));
const essaie = async (f) => { try { return { ok: await f() }; } catch (e) { return { err: String(e && e.message || e) }; } };
const avis = async () => (await notificationsRepository.meldungenVomTyp(null)) || [];

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "VT2609 Lohnbüro · Sabine Krug", drole: "lohn" });
});

describe("LAUF 4 · GS-0 · D2 ⑥ l'homme nommé en prose, sous le mauvais champ", () => {
  it("① LE ROUGE, REPRODUIT : l'entrée du drehbuch fait refuser la porte", async () => {
    // Le magasin des cloches de la démo est SEMÉ (il ne vit pas dans MEM) : on
    // compte donc ce que le geste AJOUTE, pas ce qui est là.
    const avant = (await avis()).length;
    const r = await essaie(() => lohnRepository.nachweisErzeugt({ ...GESTE }));
    expect(r.ok).toBe(undefined);
    expect(r.err).toBe("Mitarbeiter ist Pflicht");    // le motif exact de la preuve
    // un acte refusé n'écrit rien : les trois contrôles n'avaient RIEN à mesurer
    await ruhe();
    expect((await verlaufListe("lohn")).length).toBe(0);
    expect((await avis()).length).toBe(avant);
    expect((await avis()).some((x) => x.typ === "nachweis_erzeugt")).toBe(false);
  });

  it("② LA MÊME ENTRÉE, LE CHAMP NOMMÉ COMME LA PORTE L'ATTEND : elle écrit, et la cloche part", async () => {
    const r = await essaie(() => lohnRepository.nachweisErzeugt({
      monat: GESTE.monat, mitarbeiterId: "m14", name: "Stefan Huber",
      bereich: GESTE.bereich, datei: GESTE.datei, akteur: "Sabine Krug",
    }));
    expect(r.err).toBe(undefined);
    expect(r.ok.mitarbeiterId).toBe("m14");
    await ruhe();
    const j = (await verlaufListe("lohn")).find((e) => e.aktion === "nachweis_erzeugt");
    expect(j).toBeTruthy();
    expect(j.details.mitarbeiterId).toBe("m14");
    // la cloche s'adresse à l'IDENTIFIANT : c'est pour lui que la porte l'exige
    const n = (await avis()).find((x) => x.typ === "nachweis_erzeugt");
    expect(n).toBeTruthy();
    expect(n.an).toBe("ma:m14");
  });

  it("③ LE CONTRASTE EST DANS LE REGISTRE : la fiche nomme le champ, le drehbuch la prose", () => {
    const k = readFileSync(KONTROLLEN, "utf8");
    const i = k.indexOf('"lohnRepository.nachweisErzeugt":');
    const fiche = k.slice(i, k.indexOf("\n", i));
    expect(fiche).toContain('"mitarbeiterId":"m01"');
    expect(fiche.includes('"mitarbeiter":"')).toBe(false);
    const d = JSON.parse(readFileSync(DREHBUCH, "utf8"));
    const g = d.gesten.find((x) => x.id === "2026-12-16|lohn|stundenzettel-november|M14#woche3");
    expect(g.tor).toBe("lohnRepository.nachweisErzeugt");
    expect(g.herkunft).toBe("K7 woche3");
    expect(Object.keys(g.eingabe)).toEqual(["mitarbeiter", "monat", "bereich", "datei"]);
    expect(g.kontrollen).toEqual(["GOOD ACTOR", "AUDIT", "NOTIFICATION"]);
    // et la porte, elle, est claire sur ce qu'elle veut
    expect(readFileSync(LOHN, "utf8")).toContain('if (!id) throw new Error(tt("Mitarbeiter ist Pflicht"));');
  });

  it("④ LE RÉSOLVEUR SAIT LIRE « M14 » — mais pas d'ici", () => {
    const a = readFileSync(AUFRUFER, "utf8");
    expect(a).toContain('const m = phrase.match(/\\bM(\\d\\d)\\b/i); if (m) h.maId = `m${m[1]}`;');
    // la capacité existe ; aucun adaptateur ne l'amène à cette porte
    expect(a.includes("nachweisErzeugt")).toBe(false);
    // et l'indice ne sert qu'aux phrases entre chevrons : celle-ci n'en est pas une
    const BESCHREIBUNG = /^\s*[<{][^>}]{3,}[>}]\s*$/;
    expect(BESCHREIBUNG.test(GESTE.mitarbeiter)).toBe(false);
    // ce que la regex, elle, aurait trouvé sans peine
    const m = GESTE.mitarbeiter.match(/\bM(\d\d)\b/i);
    expect(m && `m${m[1]}`).toBe("m14");
  });
});
