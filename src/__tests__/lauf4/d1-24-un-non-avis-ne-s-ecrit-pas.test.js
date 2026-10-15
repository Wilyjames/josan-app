// ============================================================
//  LAUF 4 · D1 — UN OBJET QUI N'EST PAS UN AVIS NE S'ÉCRIT PAS.
//
//  COMMISSION (COORD, arbitrage du boss, 15.10.2026) : « `sende` accepte
//  aujourd'hui un objet qui n'est pas un avis et lui FABRIQUE un id (`nx-…`),
//  donc elle l'ÉCRIT. Désormais : UN OBJET QUI N'EST PAS UN AVIS SE REFUSE,
//  AVEC MOTIF NOMMÉ, au lieu de s'écrire. »
//
//  LA GARDE À NE PAS DÉPASSER, nommée par le boss : **LA CLAUSE 250 ⑥ TIENT —
//  UN APPELANT MUET PASSE. IDENTITÉ N'EST PAS FORME.** On refuse sur la FORME
//  de l'objet, jamais sur l'identité de celui qui appelle. Clause ④ ci-dessous
//  est exactement ce garde-fou : si le correctif fait refuser un appelant qui
//  ne se nomme pas, il est trop large et ce banc rougit.
//
//  CE QUE J'AI MESURÉ AVANT D'ÉCRIRE UNE LIGNE, et qui dit quel objet c'est :
//  j'ai enveloppé `sende`/`sendeAlle` le temps d'un jour joué (le 26.11 réel)
//  et capturé les objets SANS destinataire. Il n'y en a qu'un, et le voici :
//
//    { n: { id: "schicht-zuweisung:m03:23.11-29.11.26:2:3", an: "ma:m03",
//           typ: "schicht_zuweisung", prioritaet: "wichtig",
//           titel: "Neue Schicht zugewiesen", text: "…", ziel: {…} },
//      akteur: "VT2609 Einsatzleitung · Marek Wolf", drole: "einsatzleiter",
//      rolle: "einsatzleiter", schreibRechte: null }
//
//  C'EST L'ENVELOPPE D'APPEL, AVEC LE VRAI AVIS IMBRIQUÉ SOUS `n`. Une porte
//  POSITIONNELLE appelée en MODE OBJET reçoit l'enveloppe entière dans son
//  premier paramètre — la règle de M4, pour la troisième fois aujourd'hui, et
//  cette fois elle atteint le CHEMIN D'ÉCRITURE de l'app : `sende` étale
//  `...n`, ne trouve ni `an` ni `typ` au premier niveau, FABRIQUE un
//  `nx-<temps>-<hasard>` et RANGE L'ENVELOPPE comme si c'était une cloche.
//  Puis chaque remise du monde la réémet : 4 041 des 4 052 cris
//  « [notif] ohne Empfänger » du 26.11 viennent de là (mesuré par `d1-20`).
//
//  ET AUCUN APPELANT DE L'APP N'OMET `an` — vérifié un par un sur les quinze
//  sites que mon premier relevé accusait. Quatre le passaient en RACCOURCI
//  (`an,`) et dix par un ÉTALEMENT (`...meldung`) ; le quinzième
//  (`lib/audit/nichtkonformitaeten.js:486`) passe par un `melde` local qui
//  pose `an: "dispo:" + an` (`:420`). MON RELEVÉ PAR FENÊTRE DE HUIT LIGNES
//  ÉTAIT UNE RUMEUR : un raccourci n'est pas une absence.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

/** L'enveloppe mesurée, telle quelle. */
const AVIS = Object.freeze({ id: "schicht-zuweisung:m03:23.11-29.11.26:2:3", an: "ma:m03",
  typ: "schicht_zuweisung", prioritaet: "wichtig", titel: "Neue Schicht zugewiesen",
  text: "VT2609-B01 Frankfurt, bitte bestätigen.", ziel: { tab: "plan" } });
const ENVELOPPE = Object.freeze({ n: AVIS, akteur: "VT2609 Einsatzleitung · Marek Wolf",
  drole: "einsatzleiter", rolle: "einsatzleiter", schreibRechte: null });

async function welt() {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); _resetDemo();
}
const toutes = () => notificationsRepository.meldungenVomTyp(null);
/** Le seul marqueur fiable d'un non-avis : l'absence de destinataire. */
const clean = (x) => typeof x === "string" && x.trim() !== "";

describe("D1 · un objet qui n'est pas un avis ne s'écrit pas", () => {
  beforeEach(welt);

  it("① L'ENVELOPPE SE REFUSE, AVEC MOTIF NOMMÉ, ET RIEN N'EST ÉCRIT", async () => {
    const avant = (await toutes()).length;
    await expect(notificationsRepository.sende({ ...ENVELOPPE }))
      .rejects.toThrow(/ohne Empfänger/);
    expect((await toutes()).length, "une enveloppe a été rangée comme une cloche").toBe(avant);
    // 15.10.2026 — CETTE LIGNE CHERCHAIT `nx-`, ET M4 A MESURÉ QUE C'EST UN
    // FAUX MARQUEUR : `nx-<temps>-<hasard>` est l'id que `repository.js:272`
    // fabrique pour TOUTE entrée arrivée sans id — **490 des 1 189 entrées de
    // la boîte finale le portent, la plupart parfaitement adressées.** Elle
    // passait ici parce que le monde d'essai est petit ; elle aurait rougi sur
    // le premier avis légitime envoyé sans id. Le seul marqueur fiable d'un
    // non-avis est l'ABSENCE DE DESTINATAIRE, et c'est lui qu'on lit.
    expect((await toutes()).filter((n) => !clean(n && n.an)).map((n) => n.id),
      "une entrée sans destinataire est restée dans la boîte").toEqual([]);
  });

  it("①bis TÉMOIN DE MON FAUX MARQUEUR — un avis LÉGITIME sans id porte `nx-` lui aussi", async () => {
    // La preuve que l'ancienne assertion était fausse, et pas seulement
    // fragile : cet avis est parfaitement adressé, il PART, et il entre dans
    // la boîte avec un id `nx-…`. Chercher `nx-` pour trouver les intrus
    // aurait donc accusé celui-ci.
    const r = await notificationsRepository.sende({ an: "dispo", typ: "d1_24_legitime", titel: "x" });
    expect(String(r && r.id), "l'id est fabriqué par le squelette").toMatch(/^nx-/);
    const dans = await toutes();
    expect(dans.map((n) => n.id), "et il est bien dans la boîte").toContain(r.id);
    expect(dans.filter((n) => String(n.id || "").startsWith("nx-")).length,
      "l'ancien marqueur aurait compté cet avis-là comme un intrus").toBeGreaterThan(0);
    expect(dans.filter((n) => !clean(n && n.an)), "le bon marqueur, lui, ne voit rien").toEqual([]);
  });

  it("② LE MOTIF NOMME CE QUI CLOCHE — et il nomme l'enveloppe quand c'en est une", async () => {
    await expect(notificationsRepository.sende({ ...ENVELOPPE }))
      .rejects.toThrow(/verschachteltes `n`|Umschlag/);
    // un objet qui n'est ni un avis ni une enveloppe : même refus, sans la
    // seconde phrase — on ne nomme pas une enveloppe là où il n'y en a pas.
    await expect(notificationsRepository.sende({ titel: "ohne alles" }))
      .rejects.toThrow(/ohne Empfänger/);
  });

  it("③ LES FORMES QUI NE SONT PAS DES OBJETS SE REFUSENT AUSSI", async () => {
    for (const x of [undefined, null, "", 0, "une chaîne", 42, []]) {
      await expect(notificationsRepository.sende(x), `forme acceptée : ${JSON.stringify(x)}`)
        .rejects.toThrow(/ohne Empfänger|keine Meldung/);
    }
    // Même correction qu'au ① : on lit l'absence de destinataire, pas `nx-`.
    expect((await toutes()).filter((n) => !clean(n && n.an)).map((n) => n.id)).toEqual([]);
  });

  it("④ LA CLAUSE 250 ⑥ TIENT — UN APPELANT MUET PASSE (identité n'est pas forme)", async () => {
    // Aucun `akteur`, aucun `von`, aucune `rolle` : l'émetteur ne se nomme
    // pas. L'avis PART quand même — refuser remplacerait un défaut de droits
    // par une panne, et ce n'est pas ce qui a été commissionné.
    const r = await notificationsRepository.sende({ ...AVIS });
    expect(r).toBeTruthy();
    expect((await toutes()).some((n) => n.id === AVIS.id)).toBe(true);
    // et le même avis sans id ni priorité, toujours sans émetteur, passe aussi
    const r2 = await notificationsRepository.sende({ an: "dispo:einsatzleiter", typ: "info_d1", titel: "x" });
    expect(r2).toBeTruthy();
  });

  it("⑤ UNE ADRESSE PRÉSENTE MAIS FAUSSE RESTE UN AVIS — elle se signale, elle ne se refuse pas", async () => {
    // `dispo:Teamleiter` (la majuscule) n'atteint personne, et la maison le
    // CRIE depuis l'audit du 24.07 — « on ne corrige PAS l'adresse
    // automatiquement : deviner un destinataire serait pire que de le
    // signaler » (repository.js:1342). Un avis mal adressé EST un avis : le
    // refuser serait une seconde règle sur la même question, et elle
    // contredirait la première.
    const r = await notificationsRepository.sende({ an: "dispo:Teamleiter", typ: "d1_test", titel: "x" });
    expect(r).toBeTruthy();
    expect((await toutes()).some((n) => n.an === "dispo:Teamleiter")).toBe(true);
  });

  it("⑥ `sendeAlle` ÉCRIT SES VALIDES ET REFUSE SES NON-AVIS, MEMBRE PAR MEMBRE", async () => {
    // 15.10.2026 (deux heures après la pose) — CETTE CLAUSE DISAIT « REFUSE
    // LE LOT » ET ELLE ÉTAIT FAUSSE. Mesuré par `d1-26-le-monde-se-remet`,
    // code de sortie nu : un refus du LOT ENTIER tuait 28 des 29 remises
    // d'instantané du LAUF 4 — `zustandSetzen` remet le passé par UN SEUL
    // `sendeAlle`, et le passé porte déjà 217 non-avis, écrits avant que
    // cette porte refuse quoi que ce soit.
    //   CE QUE LA CLAUSE GARDE, MOT POUR MOT : le non-avis NE S'ÉCRIT PAS.
    // CE QU'ELLE CORRIGE : le prix. Un geste se refuse en entier (`sende`
    // lève, clause ①-③ ci-dessus, inchangées) ; un lot se refuse membre par
    // membre, chacun nommé par son motif. Aucune assertion n'est partie :
    // deux sont venues (le valide passe, le cri nomme).
    const cris = [];
    const warn = vi.spyOn(console, "warn").mockImplementation((...a) => cris.push(a.join(" ")));
    const avant = (await toutes()).length;
    const r = await notificationsRepository.sendeAlle([{ ...AVIS }, { ...ENVELOPPE }]);
    warn.mockRestore();
    expect(Array.isArray(r), "le lot rend ce qu'il a écrit").toBe(true);
    const apres = await toutes();
    expect(apres.length, "le valide est écrit, le non-avis non").toBe(avant + 1);
    expect(apres.some((n) => n.an === AVIS.an && n.typ === AVIS.typ),
      "le membre valide du lot est bien arrivé").toBe(true);
    expect(apres.some((n) => n && n.n && typeof n.n === "object"),
      "l'enveloppe d'appel n'a pas été rangée comme une cloche").toBe(false);
    expect(cris.join(" | "), "le refus du membre est NOMMÉ, motif et diagnostic")
      .toMatch(/ohne Empfänger[\s\S]*Umschlag/);
  });
});
