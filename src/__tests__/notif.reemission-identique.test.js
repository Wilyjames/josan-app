// ============================================================
//  RÉÉMETTRE À L'IDENTIQUE N'EST PAS ÉMETTRE — mesuré en production 08.08.
//
//  Les Wächter (Material, Kraftstoff, Fuhrpark, Fahrgemeinschaft) renvoient
//  leurs constats à CHAQUE ouverture de l'app, avec un identifiant fixe.
//  `sende` remplaçait l'entrée — donc réécrivait toute la liste des
//  notifications de l'entreprise. Relevé sur josan-cockpit.de : la clé
//  `state:notifv2` passait de la version 18 à la 27 en ouvrant UNE page.
//
//  Deux dégâts, pas un :
//   · la dépense — 10 écritures d'une grosse clé par chargement, × 100 MA ;
//   · le MENSONGE — `created_at` repartait à zéro, donc un « Tankbeleg
//     fehlt » vieux de trois semaines s'affichait « à l'instant », toujours.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { notificationsRepository, meldungUnveraendert,
  KV_NOTIF_V2_KEY, _resetDemo } from "../modules/notifications/repository.js";

const WHO = { art: "dispo", drole: "material" };
const WAECHTER = { id: "mat:bestand:i1", an: "dispo:material", typ: "material_bestand_niedrig",
  titel: "Leitkegel 75 cm — Bestand niedrig", text: "12 Stück im Lager", prioritaet: "wichtig" };

describe("la comparaison elle-même", () => {
  it("deux constats identiques, à la date de naissance près", () => {
    expect(meldungUnveraendert(
      { ...WAECHTER, created_at: "2026-07-15T08:00:00Z" },
      { ...WAECHTER, created_at: "2026-08-08T09:00:00Z" })).toBe(true);
  });

  it("un texte qui change n'est PAS identique", () => {
    expect(meldungUnveraendert(
      { ...WAECHTER, created_at: "2026-07-15T08:00:00Z" },
      { ...WAECHTER, text: "3 Stück im Lager", created_at: "2026-08-08T09:00:00Z" })).toBe(false);
  });

  it("une priorité qui monte n'est PAS identique", () => {
    expect(meldungUnveraendert(
      { ...WAECHTER, created_at: "x" },
      { ...WAECHTER, prioritaet: "kritisch", created_at: "y" })).toBe(false);
  });

  it("un champ EN PLUS n'est pas identique", () => {
    expect(meldungUnveraendert({ ...WAECHTER }, { ...WAECHTER, deadline: "2026-08-10" })).toBe(false);
  });

  it("rien à comparer n'est jamais « identique »", () => {
    expect(meldungUnveraendert(undefined, WAECHTER)).toBe(false);
    expect(meldungUnveraendert(WAECHTER, null)).toBe(false);
  });
});

describe("backend démo — la cloche ne rajeunit plus", () => {
  beforeEach(() => { setDemo(true); _resetDemo(); });

  it("réémettre trois fois ne crée qu'UNE entrée", async () => {
    await notificationsRepository.sende(WAECHTER);
    await notificationsRepository.sende(WAECHTER);
    await notificationsRepository.sende(WAECHTER);
    const liste = await notificationsRepository.list(WHO);
    expect(liste.filter((n) => n.id === WAECHTER.id)).toHaveLength(1);
  });

  it("et la date de naissance NE BOUGE PAS", async () => {
    const a = await notificationsRepository.sende(WAECHTER);
    await new Promise((r) => setTimeout(r, 5));
    const b = await notificationsRepository.sende(WAECHTER);
    expect(b.created_at, "sinon « il y a 3 semaines » redevient « à l'instant »")
      .toBe(a.created_at);
  });

  it("mais un constat qui CHANGE remplace bien l'ancien", async () => {
    await notificationsRepository.sende(WAECHTER);
    await notificationsRepository.sende({ ...WAECHTER, text: "3 Stück im Lager" });
    // (on ne compare pas les horodatages : deux appels tombent dans la même
    //  milliseconde — ce serait tester l'horloge, pas le comportement)
    const liste = await notificationsRepository.list(WHO);
    const mien = liste.filter((n) => n.id === WAECHTER.id);
    expect(mien).toHaveLength(1);
    expect(mien[0].text).toBe("3 Stück im Lager");
  });

  it("sans identifiant, chaque envoi reste un événement distinct", async () => {
    await notificationsRepository.sende({ an: "dispo:material", typ: "info", titel: "A" });
    await notificationsRepository.sende({ an: "dispo:material", typ: "info", titel: "A" });
    const liste = await notificationsRepository.list(WHO);
    expect(liste.filter((n) => n.titel === "A"),
      "deux faits réels sans id ne se confondent pas").toHaveLength(2);
  });
});

describe("backend KV — le magasin n'est plus touché pour rien", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("la première émission écrit, les suivantes n'écrivent plus", async () => {
    await notificationsRepository.sende(WAECHTER);
    const apres1 = JSON.stringify(await sGet(KV_NOTIF_V2_KEY, []));
    await notificationsRepository.sende(WAECHTER);
    await notificationsRepository.sende(WAECHTER);
    await notificationsRepository.sende(WAECHTER);
    expect(JSON.stringify(await sGet(KV_NOTIF_V2_KEY, [])),
      "quatre appels des Wächter, une seule écriture").toBe(apres1);
  });

  it("dix Wächter au démarrage : dix entrées, pas dix réécritures ensuite", async () => {
    for (let i = 0; i < 10; i++)
      await notificationsRepository.sende({ ...WAECHTER, id: "w" + i, titel: "Wächter " + i });
    const apres = JSON.stringify(await sGet(KV_NOTIF_V2_KEY, []));
    // deuxième ouverture de l'app — les mêmes constats reviennent
    for (let i = 0; i < 10; i++)
      await notificationsRepository.sende({ ...WAECHTER, id: "w" + i, titel: "Wächter " + i });
    expect(JSON.stringify(await sGet(KV_NOTIF_V2_KEY, [])), "rien n'a bougé").toBe(apres);
    expect(JSON.parse(apres)).toHaveLength(10);
  });

  it("un vrai changement passe toujours", async () => {
    await notificationsRepository.sende(WAECHTER);
    await notificationsRepository.sende({ ...WAECHTER, prioritaet: "kritisch" });
    const liste = await sGet(KV_NOTIF_V2_KEY, []);
    expect(liste).toHaveLength(1);
    expect(liste[0].prioritaet).toBe("kritisch");
  });
});

// ------------------------------------------------------------
//  LE LOT — une lecture, une écriture au plus, quel que soit le nombre.
//  Les sentinelles émettaient en boucle : 26 lectures de `state:notifv2`
//  par ouverture de page, pour une seule photo de la situation.
// ------------------------------------------------------------
describe("sendeAlle — un lot, une lecture", () => {
  beforeEach(() => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

  const lot = (n) => Array.from({ length: n }, (_, i) => ({
    ...WAECHTER, id: "w" + i, titel: "Wächter " + i }));

  it("vingt notifications d'un coup : vingt entrées", async () => {
    const r = await notificationsRepository.sendeAlle(lot(20));
    expect(r).toHaveLength(20);
    expect(await sGet(KV_NOTIF_V2_KEY, [])).toHaveLength(20);
  });

  it("le même lot une seconde fois n'écrit RIEN", async () => {
    await notificationsRepository.sendeAlle(lot(20));
    const avant = JSON.stringify(await sGet(KV_NOTIF_V2_KEY, []));
    await notificationsRepository.sendeAlle(lot(20));
    expect(JSON.stringify(await sGet(KV_NOTIF_V2_KEY, [])),
      "deuxième ouverture de l'app : rien n'a bougé").toBe(avant);
  });

  it("un seul élément changé dans le lot suffit — et lui seul change", async () => {
    await notificationsRepository.sendeAlle(lot(20));
    const avant = await sGet(KV_NOTIF_V2_KEY, []);
    const modifie = lot(20).map((n) => (n.id === "w7" ? { ...n, prioritaet: "kritisch" } : n));
    await notificationsRepository.sendeAlle(modifie);
    const apres = await sGet(KV_NOTIF_V2_KEY, []);
    expect(apres).toHaveLength(20);
    expect(apres.find((n) => n.id === "w7").prioritaet).toBe("kritisch");
    expect(apres.find((n) => n.id === "w3").created_at,
      "les dix-neuf autres gardent leur âge")
      .toBe(avant.find((n) => n.id === "w3").created_at);
  });

  it("un lot vide ne fait rien du tout", async () => {
    expect(await notificationsRepository.sendeAlle([])).toEqual([]);
    expect(await notificationsRepository.sendeAlle(null)).toEqual([]);
    expect(await sGet(KV_NOTIF_V2_KEY, null)).toBeNull();
  });

  it("le lot rend les entrées, inchangées comprises", async () => {
    await notificationsRepository.sendeAlle(lot(3));
    const r = await notificationsRepository.sendeAlle(lot(3));
    expect(r.map((n) => n.id)).toEqual(["w0", "w1", "w2"]);
  });

  it("le lot et l'envoi simple se mélangent sans se marcher dessus", async () => {
    await notificationsRepository.sendeAlle(lot(3));
    await notificationsRepository.sende({ ...WAECHTER, id: "seul", titel: "Seul" });
    await notificationsRepository.sendeAlle(lot(3));
    const liste = await sGet(KV_NOTIF_V2_KEY, []);
    expect(liste.map((n) => n.id).sort()).toEqual(["seul", "w0", "w1", "w2"]);
  });
});
