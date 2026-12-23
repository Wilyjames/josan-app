// ============================================================
//  03.09.2026 · REPARATIONS DU TICK — R07 (documents Pflicht, echeances)
//
//  Les deux defauts que l'agent R07 a MESURES a 15 h et rendus a « qui possede
//  l'ordonnanceur », repares ici et prouves par des it() VERTS :
//
//   6. (mittel) LE DECLENCHEUR N'EXISTAIT QUE L'ONGLET OUVERT. L'emission
//      vivait dans un `useEffect` de `DokumenteTab` : si personne n'ouvrait
//      « Dokumente & Scheine », aucune alerte d'echeance ne partait jamais.
//      Elle descend au magasin — `verwaltungRepository.dokumentAblaufMelden` —
//      appelee au chargement de la Verwaltung, IDEMPOTENTE (une alerte par
//      echeance et par palier, pas une par rendu) — et SANS rien ecrire : la
//      cloche deja posee est sa propre marque, son identifiant etant
//      deterministe. Un regard ne devient pas une ecriture.
//   7. (leicht) PAS DE PALIER J-30 PUIS J-7. `warnungTage` etait replie sur
//      son MAXIMUM : un type regle [60, 30, 7] n'emettait qu'UNE alerte, a
//      J-60. Chaque palier emet desormais la sienne, une seule fois.
//
//  Tout par les PORTES REELLES, sur le magasin en memoire (MEM / setDemo).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { laeuftAbListe, warnStufe } from "../logic.js";

const MA = [{ id: "P-REP7-ma", name: "P-REP7, Max", funktionen: ["100 SI"] }];
const VERW = { art: "dispo", drole: "verwaltung" };
// Le magasin des notifications porte un semis de demo et survit d'un `it()` a
// l'autre : on ne compte JAMAIS « toutes les cloches », on compte celles de CE
// document — c'est aussi ce que la frontiere R17 promet (un identifiant
// deterministe, donc retrouvable).
const glocken = async (dokId) => (await notificationsRepository.list(VERW))
  .filter((m) => String(m.id || "").startsWith(`dok-ablauf:${dokId}:`));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Un type avec ses paliers et un document controle qui expire au 01.11. */
async function decor(warnungTage) {
  const t = await verwaltungRepository.dokumentTypSpeichern({
    name: "P-REP7-Bahnarzt", kategorie: "medizinisch", pflicht: true, warnungTage });
  const d = await verwaltungRepository.dokumentSpeichern({
    mitarbeiterId: "P-REP7-ma", typId: t.id, ablaufAm: "2026-11-01",
    pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
  return { t, d };
}

// ============================================================
//  ⑥ LE DECLENCHEUR VIT AU MAGASIN, PLUS DANS UN RENDU
// ============================================================
describe("REPARE ⑥ — l'alerte d'echeance part sans que personne n'ouvre l'onglet", () => {
  it("la porte du magasin EMET, sans qu'aucun composant ne soit rendu", async () => {
    const { d } = await decor([30, 7]);
    const r = await verwaltungRepository.dokumentAblaufMelden({
      mitarbeiter: MA, now: new Date("2026-10-20T08:00:00") });   // 12 jours
    expect(r.geprueft, "un papier a l'echeancier").toBe(1);
    expect(r.gesendet, "et une cloche part").toBe(1);
    const g = await glocken(d.id);
    expect(g, "la Verwaltung est prevenue, onglet ferme").toHaveLength(1);
    expect(g[0].id).toBe(`dok-ablauf:${d.id}:2026-11-01:30`);
    expect(g[0].titel).toBe("Dokument läuft ab");
    expect(g[0].prioritaet).toBe("wichtig");
    expect(g[0].text, "le texte NOMME l'homme, le type et la DATE").toContain("P-REP7, Max");
    expect(g[0].text).toContain("P-REP7-Bahnarzt");
    expect(g[0].text).toContain("01.11.2026");   // r29c-04 (11.11.2026) : la date se lit en allemand ; l'ISO reste dans l'identifiant (ligne du dessus)
    expect(g[0].text, "jamais un compte a rebours : il rajeunirait l'alerte")
      .not.toMatch(/\d+ Tage/);
  });

  it("IDEMPOTENTE — vingt appels dans la journee n'emettent qu'une fois (un rendu n'est pas un declencheur)", async () => {
    const { d } = await decor([30, 7]);
    const jour = new Date("2026-10-20T08:00:00");
    const erste = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: jour });
    expect(erste.gesendet).toBe(1);
    for (let i = 0; i < 20; i++) {
      const r = await verwaltungRepository.dokumentAblaufMelden({
        mitarbeiter: MA, now: new Date("2026-10-20T" + String(9 + (i % 10)).padStart(2, "0") + ":00:00") });
      expect(r.gesendet, "un rendu n'est pas un declencheur").toBe(0);
    }
    expect(await glocken(d.id), "une cloche, pas vingt-et-une").toHaveLength(1);
  });

  it("l'homme retire est NOMME dans la cloche, jamais reduit a son id (n°218)", async () => {
    const { d } = await decor([30, 7]);
    const r = await verwaltungRepository.dokumentAblaufMelden({
      mitarbeiter: [], now: new Date("2026-10-20T08:00:00") });   // plus personne
    expect(r.gesendet).toBe(1);
    const g = await glocken(d.id);
    expect(g[0].text, "« nicht mehr vorhanden » — un vide se nomme").toContain("nicht mehr vorhanden");
  });

  it("le passage a « abgelaufen » est un fait NOUVEAU : nouveau titre, nouvelle priorite, nouvelle cloche", async () => {
    const { d } = await decor([30, 7]);
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-27T08:00:00") });
    const r = await verwaltungRepository.dokumentAblaufMelden({
      mitarbeiter: MA, now: new Date("2026-11-02T08:00:00") });
    expect(r.gesendet, "l'expiration se dit").toBe(1);
    const g = await glocken(d.id);
    const weg = g.find((m) => m.id === `dok-ablauf:${d.id}:2026-11-01:abgelaufen`);
    expect(weg, "et elle a son propre identifiant").toBeTruthy();
    expect(weg.titel).toBe("Dokument ABGELAUFEN");
    expect(weg.prioritaet, "elle monte d'un cran").toBe("hoch");
    expect(weg.text).toContain("nicht mehr planbar");
  });

  it("rien a dire, rien d'ecrit : un document valable ne fait pas sonner et n'ecrit pas au magasin", async () => {
    const { d } = await decor([30, 7]);
    const r = await verwaltungRepository.dokumentAblaufMelden({
      mitarbeiter: MA, now: new Date("2026-08-20T08:00:00") });   // 73 jours
    expect([r.geprueft, r.gesendet]).toEqual([0, 0]);
    expect(await glocken(d.id)).toHaveLength(0);
    // ET LA PORTE N'ECRIT RIEN, JAMAIS : elle est appelee au chargement d'un
    // ecran — un simple regard ne doit pas devenir une ecriture (n°158 : une
    // ecriture se raconte, et il n'y a rien a raconter). La cloche deja posee
    // EST la marque, son identifiant etant deterministe.
    const avant = JSON.stringify(await verwaltungRepository.uebersicht());
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-20T08:00:00") });
    expect(JSON.stringify(await verwaltungRepository.uebersicht()),
      "le magasin est bit pour bit celui d'avant").toBe(avant);
  });

  it("l'emission n'est PLUS dans le rendu de l'onglet — le declencheur a change de maison", () => {
    const src = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    expect(src, "aucun composant n'envoie plus la cloche d'echeance")
      .not.toContain("notificationsRepository.sende");
    expect(src, "c'est la porte du magasin qui est appelee au chargement")
      .toContain("vw.dokumentAblaufMelden({ mitarbeiter: ma, now: new Date() })");
  });
});

// ============================================================
//  ⑦ CHAQUE PALIER SONNE, ET UNE SEULE FOIS
// ============================================================
describe("REPARE ⑦ — [60, 30, 7] emet TROIS alertes, une par palier", () => {
  it("le meme document, la meme echeance : trois cloches distinctes aux trois paliers", async () => {
    const { d } = await decor([60, 30, 7]);
    // J-59 — le palier 60 est franchi.
    const a = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-09-03T08:00:00") });
    expect(a.gesendet).toBe(1);
    expect(a.meldungen[0].id).toBe(`dok-ablauf:${d.id}:2026-11-01:60`);
    // J-12 — le palier 30 est franchi : la cloche RE-SONNE (c'etait le defaut).
    const b = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-20T08:00:00") });
    expect(b.gesendet, "J-30 : un rappel neuf, la ou il n'y en avait aucun").toBe(1);
    expect(b.meldungen[0].id).toBe(`dok-ablauf:${d.id}:2026-11-01:30`);
    // J-5 — le palier 7.
    const c = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-27T08:00:00") });
    expect(c.gesendet, "J-7 : le dernier rappel avant l'echeance").toBe(1);
    expect(c.meldungen[0].id).toBe(`dok-ablauf:${d.id}:2026-11-01:7`);
    // Trois cloches, trois identifiants — et pas une de plus.
    const g = await glocken(d.id);
    expect(g).toHaveLength(3);
    expect(g.map((m) => m.id).sort()).toEqual([
      `dok-ablauf:${d.id}:2026-11-01:30`,
      `dok-ablauf:${d.id}:2026-11-01:60`,
      `dok-ablauf:${d.id}:2026-11-01:7`,
    ].sort());
  });

  it("chaque palier ne sonne qu'UNE fois, meme rejoue jour apres jour dans sa fenetre", async () => {
    const { d } = await decor([60, 30, 7]);
    // Toute la fenetre du palier 60 : J-59 → J-31. Une seule cloche.
    for (const j of ["2026-09-03", "2026-09-15", "2026-09-30", "2026-10-01"])
      await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date(j + "T08:00:00") });
    expect(await glocken(d.id), "le palier 60 a parle une fois pour toute sa fenetre").toHaveLength(1);
    // Puis la fenetre du palier 30 : J-30 → J-8.
    for (const j of ["2026-10-02", "2026-10-10", "2026-10-24"])
      await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date(j + "T08:00:00") });
    expect(await glocken(d.id), "deux paliers, deux cloches").toHaveLength(2);
  });

  it("le palier voyage AVEC la ligne de l'echeancier — une seule regle, pas deux", async () => {
    await decor([60, 30, 7]);
    const u = await verwaltungRepository.uebersicht();
    const l = (now) => laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, new Date(now))[0];
    expect(l("2026-09-03").stufe, "et il vient de `warnStufe`, pas d'un calcul de l'appelant").toBe(60);
    expect(l("2026-10-20").stufe).toBe(30);
    expect(l("2026-10-27").stufe).toBe(7);
    expect(l("2026-11-02").stufe).toBe("abgelaufen");
    expect(l("2026-09-03").stufe).toBe(warnStufe("2026-11-01", [60, 30, 7], new Date("2026-09-03")));
    // Le STATUT, lui, ne bouge pas : la porte du planning lit la meme chose
    // qu'avant (la frontiere R8 n'a pas ete deplacee).
    expect(l("2026-09-03").status).toBe("laeuft_ab");
    expect(l("2026-10-27").status).toBe("laeuft_ab");
  });

  it("le reglage par defaut ([30, 7]) garde exactement ses deux paliers", async () => {
    const { d } = await decor(undefined);
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-09-03T08:00:00") });
    expect(await glocken(d.id), "J-59 : hors de toute fenetre, rien ne sonne").toHaveLength(0);
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-20T08:00:00") });
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-27T08:00:00") });
    expect(await glocken(d.id), "deux paliers : J-30 puis J-7").toHaveLength(2);
  });

  it("renouveler l'echeance change l'identifiant — l'ancienne cloche n'a plus lieu d'etre (frontiere R17)", async () => {
    const { t, d } = await decor([30, 7]);
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-20T08:00:00") });
    await verwaltungRepository.dokumentSpeichern({
      id: d.id, mitarbeiterId: "P-REP7-ma", typId: t.id, ablaufAm: "2027-11-01",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const r = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-21T08:00:00") });
    expect([r.geprueft, r.gesendet], "renouvele : plus rien a l'echeancier").toEqual([0, 0]);
    const g = await glocken(d.id);
    // 09.10.2026 : « identifiable, donc retirable » — elle est désormais RETIRÉE.
    // Un Schein prolongé gardait « bis <ancienne date> » à la cloche (FIT 2026 au
    // 31.12.2026) ; la porte qui pose les avis retire d'abord les périmés.
    expect(g.map((m) => m.id), "l'ancienne échéance a quitté la cloche").toEqual([]);
    expect(r.zurueckgezogen).toBe(1);
  });
});
