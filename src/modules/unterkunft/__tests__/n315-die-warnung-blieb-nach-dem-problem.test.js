// ============================================================
//  21.08 · DÉFAUT n°315 — L'ALERTE RESTAIT APRÈS LE PROBLÈME.
//
//  Trouvé en jouant la RETEST-QUEUE l.176 : pour prouver à l'écran qu'un
//  `warnung` porte bien un bord non transparent, il fallait en FABRIQUER
//  un. Semis `P-L176-20260821-001`, 1 place, une Zuordnung de 3 planifiés
//  → la cloche sonne, badge 84 → 88. Puis la Zuordnung est CLOSE par son
//  vrai bouton `⏹ beenden` : l'écran repasse à `ZUORDNUNGEN (0)`, la
//  maison affiche `0/1 · 1 Platz frei` — et la cloche répète encore
//  « Kapazität überschritten … 3 geplant, 0 untergebracht — 1 Plätze »,
//  badge immobile à **88**. Il n'existait AUCUN geste, dans toute
//  l'application, capable de retirer cet avis.
//
//  LA RÈGLE N'EST PAS INVENTÉE ICI. Elle est écrite dans le dépôt des
//  notifications lui-même (§11.1, `notifications/repository.js` l.400-404) :
//
//      « la notification disparaît quand le problème est RÉSOLU. Pas quand
//        elle a été LUE […] L'émetteur du fait est celui qui la retire,
//        avec l'id déterministe qu'il avait utilisé pour l'envoyer. »
//
//  Cinq modules la tiennent déjà — `antraege`, `kraftstoff`, `notation`,
//  `material` (MaterialWaechter), le plan (App.jsx). `unterkunft` ne
//  contenait pas une seule occurrence de `zurueckziehen`.
//
//  ET CE N'EST PAS THÉORIQUE : les DEUX `uk-kap` de production nomment
//  `FINALTEST-UK-02`, une maison supprimée par l'écran le 13.08 — le
//  commentaire du n°125, dans ce même repository, raconte cette
//  suppression. Elles sonnent depuis huit jours pour un logement qui
//  n'existe plus.
//
//  FAMILLE (iii) — UN DÉCLENCHEUR MANQUANT : le fait « le débordement est
//  résolu » se produit à `beenden` et à `loeschen`, et là aucun code
//  n'était appelé. Doublée de la forme (ii) : sur `anlegen`/`aendern`,
//  `b.ueberplant === false` était calculé dans `pruefeKapazitaet` et
//  personne ne le lisait.
//
//  CE QUE CE BANC INTERDIT DE PERDRE, DANS LES DEUX SENS :
//   · l'avis PART quand il doit partir (le n°60 ne doit pas régresser) ;
//   · l'avis S'EN VA quand le fait est réglé, par les QUATRE chemins ;
//   · l'avis RESTE quand le fait n'est PAS réglé (contre-épreuve : le
//     retrait est conditionnel, pas aveugle) ;
//   · le retrait ne touche QUE sa propre cloche — les voisines restent ;
//   · `aendern` d'une maison ne pose JAMAIS d'avis neuf (asymétrie voulue).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";

// ⚠ On n'EMPRUNTE pas la place du voisin : le module réel des notifications
// tourne pour de bon (magasin démo en mémoire = I/O, la seule chose qu'on
// ait le droit de simuler). Ce wrapper OBSERVE les appels, il ne les
// remplace pas — l'étage UNIT lit ce journal d'appels, l'étage KETTE lit le
// vrai magasin derrière.
const appels = { sende: [], zurueckziehen: [] };
vi.mock("../../notifications/repository.js", async (importOriginal) => {
  const reel = await importOriginal();
  return {
    ...reel,
    notificationsRepository: {
      ...reel.notificationsRepository,
      async sende(n) { appels.sende.push(n); return reel.notificationsRepository.sende(n); },
      async zurueckziehen(id) {
        appels.zurueckziehen.push(id);
        return reel.notificationsRepository.zurueckziehen(id);
      },
    },
  };
});

const { unterkunftRepository, unterkunftZuordnungRepository,
  UNTERKUNFT_KAPAZITAET_EMPFAENGER, _ukGlockenRuhe } = await import("../repository.js");
const { notificationsRepository, _resetDemo } =
  await import("../../notifications/repository.js");
const { gruppiere, istOffen, zaehleUngelesen } =
  await import("../../notifications/logic.js");
const { prioKlasse } = await import("../../../lib/aktionen.js");

const HEUTE = new Date().toISOString().slice(0, 10);
const UK = { id: "u1", name: "P-BANC-UK-315", plaetze: 1, status: "Aktiv",
  adresse: "Bahnhofstr. 1, 67059 Ludwigshafen", belegungen: [], zahlungen: [] };
const KAP_IDS = UNTERKUNFT_KAPAZITAET_EMPFAENGER.map((d) => `uk-kap:${d}:u1`);

/** Le décor du défaut : une maison d'UNE place, trois personnes prévues. */
async function debordement() {
  return unterkunftZuordnungRepository.anlegen(
    { unterkunftId: "u1", baustelle: "P-BANC-BAU", von: HEUTE, geplant: 3, tatsaechlich: 0 },
    "Unterkunft").finally(_ukGlockenRuhe);
}

/** Ce que la cloche PORTE réellement, vu du profil qui doit l'entendre. */
async function clocheDe(drole) {
  const list = await notificationsRepository.list({ art: "dispo", drole });
  return list.filter((n) => n && n.typ === "unterkunft_kapazitaet_unzureichend");
}

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  MEM["state:unterkunft"] = { unterkuenfte: [{ ...UK }] };
  MEM["state:unterkunft_zuordnungen"] = { zuordnungen: [] };
  appels.sende.length = 0;
  appels.zurueckziehen.length = 0;
});

// ============================================================
//  ÉTAGE UNIT — la règle du module par sa surface exportée.
//  On mesure ce que `unterkunft` DÉCIDE : quels avis il pose, lesquels il
//  retire, et sur quels ids.
// ============================================================
describe("n°315 · UNIT — l'émetteur retire enfin ce qu'il a posé", () => {
  it("① le n°60 ne régresse pas : le débordement SONNE, un avis par destinataire", async () => {
    await debordement();
    const poses = appels.sende.filter((n) => String(n.id || "").startsWith("uk-kap:"));
    expect(poses.map((n) => n.id).sort()).toEqual(KAP_IDS.slice().sort());
    expect(poses.every((n) => n.prioritaet === "warnung"),
      "le mot écrit reste `warnung` — ce banc ne tranche AUCUN rang").toBe(true);
    expect(appels.zurueckziehen, "rien à retirer tant que le fait dure").toHaveLength(0);
  });

  it("② LE CAS DU DÉFAUT — `beenden` : le fait est réglé, l'avis part", async () => {
    const z = await debordement();
    appels.zurueckziehen.length = 0;
    await unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    expect(appels.zurueckziehen.sort(),
      "avant le n°315 : aucun appel, jamais").toEqual(KAP_IDS.slice().sort());
  });

  it("③ `loeschen` : la maison part, son avis aussi", async () => {
    await debordement();
    appels.zurueckziehen.length = 0;
    await unterkunftRepository.loeschen("u1", "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    expect(appels.zurueckziehen.sort()).toEqual(KAP_IDS.slice().sort());
  });

  it("④ `aendern` d'une Zuordnung : le plan redescend sous la capacité, l'avis part", async () => {
    const z = await debordement();
    appels.zurueckziehen.length = 0;
    appels.sende.length = 0;
    await unterkunftZuordnungRepository.aendern(z.id, { geplant: 1 }, "Unterkunft"); await _ukGlockenRuhe();
    expect(appels.zurueckziehen.sort()).toEqual(KAP_IDS.slice().sort());
    expect(appels.sende.filter((n) => String(n.id || "").startsWith("uk-kap:")),
      "et surtout : on ne repose pas ce qu'on vient de retirer").toHaveLength(0);
  });

  it("⑤ `aendern` de la MAISON : relever les places règle le fait, l'avis part", async () => {
    await debordement();
    appels.zurueckziehen.length = 0;
    await unterkunftRepository.aendern("u1", { plaetze: 4 }, "Unterkunft"); await _ukGlockenRuhe();
    expect(appels.zurueckziehen.sort()).toEqual(KAP_IDS.slice().sort());
  });

  it("⑥ ASYMÉTRIE VOULUE — abaisser les places ne pose AUCUN avis neuf", async () => {
    // La maison passe de 1 à 1 place mais sans Zuordnung : rien ne déborde.
    // Puis on l'abaisse à 0 alors que 3 sont prévus : le débordement
    // APPARAÎT — et ce chemin n'a jamais annoncé. Réparer un retrait ne
    // doit pas fabriquer une cloche là où il n'y en avait pas.
    MEM["state:unterkunft_zuordnungen"] = { zuordnungen: [
      { id: "z9", unterkunftId: "u1", baustelle: "P-BANC-BAU", von: HEUTE, bis: "",
        geplant: 3, tatsaechlich: 0, beendet: false }] };
    appels.sende.length = 0;
    await unterkunftRepository.aendern("u1", { plaetze: 2 }, "Unterkunft"); await _ukGlockenRuhe();
    expect(appels.sende.filter((n) => String(n.id || "").startsWith("uk-kap:")),
      "un changement de comportement n'est pas une réparation").toHaveLength(0);
  });

  it("⑦ CONTRE-ÉPREUVE — le fait n'est PAS réglé : l'avis RESTE", async () => {
    // Deux chantiers sous le même toit d'UNE place. On en clôt un ; l'autre
    // déborde toujours. Un retrait aveugle éteindrait un problème vivant.
    const z1 = await debordement();
    await unterkunftZuordnungRepository.anlegen(
      { unterkunftId: "u1", baustelle: "P-BANC-BAU-2", von: HEUTE, geplant: 2, tatsaechlich: 0 },
      "Unterkunft"); await _ukGlockenRuhe();
    appels.zurueckziehen.length = 0;
    await unterkunftZuordnungRepository.beenden(z1.id, HEUTE, "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    expect(appels.zurueckziehen,
      "2 planifiés pour 1 place : le problème vit encore").toHaveLength(0);
  });

  it("⑧ le retrait vise SA cloche, pas celle du voisin", async () => {
    await debordement();
    appels.zurueckziehen.length = 0;
    await unterkunftRepository.loeschen("u1", "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    expect(appels.zurueckziehen.every((id) => String(id).startsWith("uk-kap:u")
      || KAP_IDS.includes(id))).toBe(true);
    expect(appels.zurueckziehen.some((id) => /uk-zahlung|uk-vertrag|uk-belegt/.test(String(id))),
      "aucun autre avis du module n'est emporté").toBe(false);
  });
});

// ============================================================
//  ÉTAGE KETTE — les VRAIS modules voisins.
//  Sens 1 : `unterkunft` → `notifications` (le dépôt réel encaisse et rend).
//  Sens 2 : `notifications`/`aktionen` → l'écran (gruppiere, prioKlasse,
//           zaehleUngelesen lisent ce que `unterkunft` a écrit).
// ============================================================
describe("n°315 · KETTE — de la maison jusqu'au compteur de la cloche", () => {
  it("⑨ SENS unterkunft → notifications : l'avis ENTRE dans la vraie liste, puis en SORT", async () => {
    const z = await debordement();
    const avant = await clocheDe("unterkunft");
    expect(avant, "le vrai dépôt le porte, une fois").toHaveLength(1);
    expect(avant[0].titel).toContain("P-BANC-UK-315");
    expect(avant[0].text).toContain("3 geplant, 0 untergebracht — 1 Plätze");

    await unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    const apres = await clocheDe("unterkunft");
    expect(apres, "le fait réglé, la vraie liste ne le porte plus").toHaveLength(0);
  });

  it("⑩ les DEUX destinataires sont servis, et les DEUX sont libérés", async () => {
    const z = await debordement();
    for (const d of UNTERKUNFT_KAPAZITAET_EMPFAENGER)
      expect(await clocheDe(d), `${d} doit l'entendre`).toHaveLength(1);
    await unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    for (const d of UNTERKUNFT_KAPAZITAET_EMPFAENGER)
      expect(await clocheDe(d), `${d} doit être libéré`).toHaveLength(0);
  });

  it("⑪ SENS notifications → écran : la section et l'habit suivent le retrait", async () => {
    const z = await debordement();
    const who = { art: "dispo", drole: "unterkunft" };
    const listeA = await notificationsRepository.list(who);
    const mienA = listeA.find((n) => n.typ === "unterkunft_kapazitaet_unzureichend");
    // Ce que l'écran en fait AUJOURD'HUI — mesuré, pas décidé (cf. `Q13`) :
    // `warnung` n'est dans aucune des deux tables, donc `prioKlasse` le fait
    // retomber sur `info` et `istOffen` le range dans « Infos ».
    expect(prioKlasse(mienA.prioritaet)).toBe("info");
    expect(istOffen(mienA)).toBe(false);
    expect(gruppiere(listeA).infos.some((n) => n.id === mienA.id)).toBe(true);

    await unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    const listeB = await notificationsRepository.list(who);
    expect(gruppiere(listeB).infos.some((n) => n.typ === "unterkunft_kapazitaet_unzureichend"),
      "la section « Infos » le perd aussi — l'écran ne garde pas de copie").toBe(false);
  });

  it("⑫ le COMPTEUR de la cloche redescend d'EXACTEMENT ce qui a été retiré", async () => {
    // Le SOLL vient de la PRODUCTION, pas du code : le 21.08, poser la
    // Zuordnung a fait passer le badge de **84 à 88** — soit DEUX avis par
    // destinataire (la capacité `warnung` ET le `unterkunft_zuordnung_geaendert`
    // en `info`), pour deux destinataires. Le retrait ne doit en reprendre
    // qu'UN : celui dont le fait est réglé. L'autre RESTE — une Zuordnung
    // close reste une Zuordnung qui a eu lieu.
    const who = { art: "dispo", drole: "unterkunft" };
    const sol = zaehleUngelesen(await notificationsRepository.list(who));
    const z = await debordement();
    const haut = zaehleUngelesen(await notificationsRepository.list(who));
    expect(haut - sol, "capacité + zuordnung : 84 → 88 pour deux destinataires").toBe(2);
    await unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    // ------------------------------------------------------------
    //  24.10.2026 · LOT T10 — LA LECTURE ÉTAIT PLUS LARGE QUE LE TITRE, ET
    //  JE LE DIS FORT. Cette composition mesure CE QUE LE RETRAIT REPREND
    //  (« le retrait est chirurgical ») ; elle le lisait sur le badge NET,
    //  qui additionne aussi ce que le même geste POSE. Depuis le lot T10,
    //  `beenden` prévient les deux profils de UNTERKUNFT_ZUORDNUNG_EMPFAENGER
    //  (repository.js, bloc « LA CLÔTURE DÉPLAÇAIT LE LOYER SANS PRÉVENIR
    //  PERSONNE ») : le badge lit donc 3 là où il lisait 2, non parce que le
    //  retrait a manqué sa cible, mais parce qu'un avis NEUF est arrivé.
    //
    //  L'INVARIANT NE CHANGE PAS D'UN MOT : le retrait reprend UN avis, pas
    //  deux. Ce qui change, c'est qu'on le mesure APRÈS avoir mis de côté ce
    //  que la clôture a posé — nommément, par son type, jamais en gros.
    // ------------------------------------------------------------
    const nachher = await notificationsRepository.list(who);
    const geposted = nachher.filter((n) => n.typ === "unterkunft_zuordnung_beendet");
    expect(geposted.map((n) => n.an), "la clôture prévient son profil (lot T10)")
      .toEqual(["dispo:unterkunft"]);
    expect(zaehleUngelesen(nachher) - zaehleUngelesen(geposted),
      "le badge reprend UN avis, pas deux — le retrait est chirurgical").toBe(sol + 1);
    const reste = nachher
      .filter((n) => n.typ !== "unterkunft_zuordnung_beendet")
      .filter((n) => String(n.titel || "").includes("P-BANC-BAU"));
    expect(reste.map((n) => n.typ), "et le survivant est nommé")
      .toEqual(["unterkunft_zuordnung_geaendert"]);
  });

  it("⑬ le retrait ne fait PAS le ménage des voisines", async () => {
    const who = { art: "dispo", drole: "unterkunft" };
    const z = await debordement();
    const voisinesA = (await notificationsRepository.list(who))
      .filter((n) => n.typ !== "unterkunft_kapazitaet_unzureichend").map((n) => n.id).sort();
    await unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    const voisinesB = (await notificationsRepository.list(who))
      .filter((n) => n.typ !== "unterkunft_kapazitaet_unzureichend").map((n) => n.id).sort();
    // 24.10.2026 · LOT T10 — même correction de lecture qu'en ⑫, et pour la
    // même raison : le titre dit « le retrait ne fait PAS le ménage », donc
    // l'invariant est qu'aucune voisine ne DISPARAÎT. `toEqual` interdisait
    // aussi d'en voir ARRIVER une, ce que le titre ne demande pas — et la
    // clôture en pose désormais une (lot T10). On vérifie donc les deux
    // sens, séparément : rien n'a disparu, et ce qui s'est ajouté est NOMMÉ.
    for (const id of voisinesA)
      expect(voisinesB, "aucune voisine n'a disparu").toContain(id);
    const dazu = voisinesB.filter((id) => !voisinesA.includes(id));
    expect(dazu, "et la seule arrivée est l'avis de clôture du lot T10")
      .toEqual([`uk-zuordnung-beendet:unterkunft:${z.id}`]);
  });

  it("⑭ NO-REENTRY : refaire le geste ne fabrique ni double avis ni double retrait", async () => {
    const z = await debordement();
    await unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    const apres1 = await clocheDe("unterkunft");
    await unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    const apres2 = await clocheDe("unterkunft");
    expect(apres2).toEqual(apres1);
    expect(apres2).toHaveLength(0);
  });

  it("⑮ l'ORPHELIN de production : la maison supprimée emporte son avis", async () => {
    // Le cas exact des deux `uk-kap:FINALTEST-UK-02` qui sonnent depuis le
    // 13.08 : `pruefeKapazitaet` retournait muet sur `if (!u) return`.
    await debordement();
    expect(await clocheDe("unterkunft")).toHaveLength(1);
    await unterkunftRepository.loeschen("u1", "Unterkunft", "Banc n315"); await _ukGlockenRuhe();
    expect(await clocheDe("unterkunft"),
      "plus de maison, plus d'avis — sinon il sonne pour toujours").toHaveLength(0);
    expect(await clocheDe("einsatzleiter")).toHaveLength(0);
  });
});
