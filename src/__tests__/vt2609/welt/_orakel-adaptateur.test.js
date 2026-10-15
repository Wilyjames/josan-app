// ------------------------------------------------------------
//  LA RÈGLE DE RÉSOLUTION DES ONZE GESTES, ÉPROUVÉE SUR LES VRAIES PORTES
//  K3 · 15.10.2026
// ------------------------------------------------------------
//  POURQUOI CE TÉMOIN EXISTE. Six de mes onze rouges d'oracle, et les cinq
//  avances du 09.12, tiennent à une seule chose : l'entrée du Drehbuch ne
//  porte pas l'identifiant que la porte exige. R8 veut qu'un rouge se ferme
//  par une mesure OU nomme sa dépendance. Jusqu'ici je nommais la dépendance
//  en affirmant une règle ; ici je la PROUVE, et le jour où elle cesse d'être
//  vraie ce fichier rougit au lieu que quelqu'un le découvre en la posant.
//
//  CE QUI EST MESURÉ, et c'est l'inverse d'un chiffre remonté : pour chacun
//  des onze gestes, la porte est appelée DEUX FOIS sur le monde de son jour —
//  une fois avec l'entrée du Drehbuch telle quelle, une fois après résolution.
//  Le témoin exige les deux résultats : refus sans la règle, succès avec.
//
//  CE QUE LA RÈGLE N'EST PAS. Elle n'invente aucun identifiant et ne sème
//  aucun objet (clause 480) : les six retenues carburant et les cinq avances
//  sont DÉJÀ dans le monde du sol, la règle ne fait que les retrouver.
//
//  POURQUOI L'IDENTIFIANT NE PEUT PAS ÊTRE ÉCRIT DANS LE DREHBUCH, mesuré et
//  non supposé : `kraftstoff/repository.js:1621` frappe l'identifiant par
//  `uid()`, et le même objet vaut `f14284c9-…` dans une construction du monde
//  et `235cc57b-…` dans la suivante. Il n'existe AUCUN identifiant stable à
//  écrire. Pour les avances, au contraire, `kalender.js` frappe
//  `vt2609-vorschuss-<maId>-<monat>`, qui se CALCULE de l'entrée.
//  Les gestes `#kontrolle` le disent eux-mêmes : ils portent littéralement
//  `"id": "{lohnabzugId}"`, un gabarit que personne n'a résolu.
//
//  QUI POSE QUOI. La règle ci-dessous est à poser dans l'appelant du banc
//  (`scripts/v10/lauf4/banc/aufrufer.mjs`, lot K2), où elle rejoint la forme
//  de `sonstigeAntraegeRepository.checkinBuchen` : un geste qui PORTE sa clef
//  garde la sienne, le banc ne complète que celui qui s'est tu. Je ne touche
//  pas ce fichier — il n'est pas de mon lot — et ce témoin est ma preuve que
//  l'entrée à poser est juste.
//
//  LANCER : ORAKEL_ADAPTER=1 npx vitest run src/__tests__/vt2609/welt/_orakel-adaptateur.test.js
//  Gardé derrière un drapeau parce qu'il CONFIRME des retenues : il mute le
//  monde, et le banc des 224 cas ne doit pas hériter de ses écritures.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import process from "node:process";
import { mondeJusqua } from "./messung.js";
import { DATENSATZ } from "./welt.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";

const AN = process.env.ORAKEL_ADAPTER === "1";

/** Les sept entrées telles que le Drehbuch les écrit — deux orthographes pour
 *  la même porte (`mitarbeiter` en matricule, `maId` en identifiant), et c'est
 *  pour cela que la règle lit les deux et abaisse la casse. */
const ABZUEGE = [
  { tag: "2026-11-29", geste: "lohn|lohnabzug-bestaetigen|M03#v3", eingabe: { mitarbeiter: "M03", betrag: 50, monat: "2026-11" } },
  { tag: "2026-11-30", geste: "lohn|lohnabzug-bestaetigen|M09#v3", eingabe: { mitarbeiter: "M09", betrag: 100, monat: "2026-11" } },
  { tag: "2026-11-30", geste: "lohn|lohnabzug-bestaetigen|M13#v3", eingabe: { mitarbeiter: "M13", betrag: 50, monat: "2026-11" } },
  { tag: "2026-11-30", geste: "lohn|lohnabzug-bestaetigen|M05#v3", eingabe: { mitarbeiter: "M05", betrag: 25, monat: "2026-11" } },
  { tag: "2026-12-01", geste: "lohn|lohnabzug-bestaetigen|M11#v3", eingabe: { mitarbeiter: "M11", betrag: 35, monat: "2026-12" } },
  { tag: "2026-12-03", geste: "lohn|lohnabzug-bestaetigen|M02#v3", eingabe: { maId: "m02", betrag: 30, monat: "2026-12" } },
];

const AVANCES = [
  { maId: "m01", betrag: 300, monat: "2026-12" }, { maId: "m04", betrag: 200, monat: "2026-12" },
  { maId: "m07", betrag: 250, monat: "2026-12" }, { maId: "m12", betrag: 150, monat: "2026-12" },
  { maId: "m14", betrag: 400, monat: "2026-12" },
];

/** LA RÈGLE, pour `kraftstoffRepository.lohnabzugBestaetigen` : l'objet se
 *  résout dans `state:fuelreq.lohnabzuege` sur (maId, betrag, monat) et le
 *  seul statut qu'une confirmation peut prendre, `vorgeschlagen`. */
export function abzugAufloesen(lohnabzuege, eingabe) {
  const ma = String(eingabe.maId || eingabe.mitarbeiter || "").toLowerCase();
  const treffer = lohnabzuege.filter((l) => String(l.maId).toLowerCase() === ma
    && Number(l.betrag) === Number(eingabe.betrag)
    && String(l.monat) === String(eingabe.monat)
    && l.status === "vorgeschlagen");
  return { treffer, id: treffer.length === 1 ? treffer[0].id : null };
}

/** LA RÈGLE, pour `sonstigeAntraegeRepository.vorschussAbziehen` : rien à
 *  chercher, l'identifiant se CALCULE comme `kalender.js` le frappe. */
export function vorschussId(eingabe) {
  const ma = String(eingabe.maId || eingabe.mitarbeiter || "").toLowerCase();
  return `vt2609-vorschuss-${ma}-${String(eingabe.monat).slice(0, 7)}`;
}

const issue = async (f) => { try { await f(); return { ok: true, grund: null }; }
  catch (e) { return { ok: false, grund: e.message }; } };

describe.skipIf(!AN)("la règle de résolution des onze gestes", () => {
  it("les six retenues carburant : refusées sans la règle, confirmées avec, et la résolution est unique", async () => {
    for (const g of ABZUEGE) {
      await mondeJusqua(g.tag);
      const liste = await kraftstoffRepository.lohnabzuege();
      const r = abzugAufloesen(liste, g.eingabe);

      expect(r.treffer.length, `${g.geste} : (maId, betrag, monat, vorgeschlagen) doit désigner UN seul objet`).toBe(1);

      // L'entrée telle quelle : la porte ne trouve rien, et c'est tout le mal.
      const brut = await issue(() => kraftstoffRepository.lohnabzugBestaetigen(g.eingabe));
      expect(brut.ok, `${g.geste} : sans la règle la porte doit refuser`).toBe(false);
      expect(brut.grund, `${g.geste} : et le refus doit être celui de l'objet introuvable`).toContain("nicht gefunden");

      // Avec la règle : la porte fait l'acte, et l'objet porte le statut attendu.
      const avec = await issue(() => kraftstoffRepository.lohnabzugBestaetigen({
        id: r.id, bearbeiter: "Lohnbuchhaltung", monat: g.eingabe.monat }));
      expect(avec.ok, `${g.geste} : avec la règle la porte doit accepter (${avec.grund})`).toBe(true);
      const apres = (await kraftstoffRepository.lohnabzuege()).find((l) => l.id === r.id);
      expect(apres && apres.status, `${g.geste} : l'objet doit être confirmé`).toBe("bestaetigt");
    }
  });

  it("les cinq avances du 09.12 : l'identifiant se calcule, et la retenue s'écrit", async () => {
    await mondeJusqua("2026-12-09");
    for (const a of AVANCES) {
      const nom = `2026-12-09|lohn|vorschuss-abziehen|${a.maId.toUpperCase()}#v3`;
      const brut = await issue(() => sonstigeAntraegeRepository.vorschussAbziehen({ ...a, abgezogenVon: "Lohnbuchhaltung" }));
      expect(brut.ok, `${nom} : sans identifiant la porte doit refuser`).toBe(false);
      expect(brut.grund, `${nom} : et le refus doit être celui de l'objet introuvable`).toContain("nicht gefunden");

      const id = vorschussId(a);
      const avec = await issue(() => sonstigeAntraegeRepository.vorschussAbziehen({
        id, abgezogenVon: "Lohnbuchhaltung", monat: a.monat, betrag: a.betrag }));
      expect(avec.ok, `${nom} : avec l'identifiant calculé la porte doit accepter (${avec.grund})`).toBe(true);

      const u = await sonstigeAntraegeRepository.uebersicht();
      const antrag = (u.antraege || []).find((x) => x.id === id);
      expect(antrag, `${nom} : l'avance ${id} doit exister dans le monde du sol`).toBeTruthy();
      expect((antrag.abzuege || []).length, `${nom} : et porter la retenue que le geste vient d'écrire`).toBe(1);
      expect(Number((antrag.abzuege || [])[0].betrag), `${nom} : du montant que le geste demande`).toBe(a.betrag);
    }
  });

  it("la cardinalité de `nachweise-erzeugen` : un geste, quinze appels, et le refus le prouve", async () => {
    // TRANCHÉ PAR LA COORDINATION LE 15.10.2026, sur la règle qu'elle a donnée :
    // « si l'`erwartet` du geste nomme UN résultat, l'appelant déplie en quinze
    // appels ; s'il nomme les quinze, c'est le geste qui est faux ». LU :
    // `2026-12-03|lohn|nachweise-erzeugen|2026-11#v3` porte
    // `eingabe { monat: "2026-11", maenner: 15 }` et un `erwartet` qui nomme UN
    // `ergebnis` et DEUX AGRÉGATS (30 documents = 15 hommes × 2 mois, delta
    // 0,00 €), jamais quinze résultats. Donc L'APPELANT DÉPLIE — et les deux
    // agrégats le confirment, puisqu'un total ne se vérifie qu'APRÈS les quinze.
    //
    // CE QUE CE BANC PROUVE, sur la vraie porte : l'entrée du geste telle quelle
    // est refusée, et quinze appels passent. L'entrée à poser est donc une
    // boucle sur les hommes du sol, pas un adaptateur de champ.
    await mondeJusqua("2026-12-03");
    const { lohnRepository } = await import("../../../modules/lohn/repository.js");

    // L'entrée du geste telle quelle : `maenner: 15` n'est pas un homme.
    const brut = await issue(() => lohnRepository.nachweisErzeugt({ monat: "2026-11", maenner: 15 }));
    expect(brut.ok, "le geste tel quel doit être refusé").toBe(false);
    expect(brut.grund, "et pour l'absence de l'homme, pas pour autre chose").toMatch(/Mitarbeiter/);

    // Dépliée : un appel par homme du sol, et la porte rend sa clef à chacun.
    const hommes = DATENSATZ.mitarbeiter;
    expect(hommes.length, "le sol porte bien quinze hommes").toBe(15);
    const clefs = [];
    for (const m of hommes) {
      let rendu = null, fehler = null;
      try {
        rendu = await lohnRepository.nachweisErzeugt({
          monat: "2026-11", mitarbeiterId: m.id, name: m.name, bereich: "baustelle" });
      } catch (e) { fehler = e.message; }
      expect(fehler, `${m.id} : l'appel déplié doit passer`).toBe(null);
      expect(rendu && rendu.schluessel, `${m.id} : la porte rend sa clef`).toBeTruthy();
      clefs.push(rendu.schluessel);
    }
    expect(new Set(clefs).size, "quinze clefs DISTINCTES : aucun homme n'écrase son voisin").toBe(15);

    // ET POURQUOI LE DÉPLIAGE EST LA BONNE FORME, et non un détail de confort :
    // un geste unique dont le succès dépend de quinze écritures ne rend qu'UN
    // verdict, et on ne saurait jamais laquelle des quinze a échoué. Mesuré :
    // un seul homme manquant suffit à faire tomber l'appel, sans dire lequel.
    const sansUn = await issue(() => lohnRepository.nachweisErzeugt({ monat: "2026-11", mitarbeiterId: "" }));
    expect(sansUn.ok).toBe(false);
  });

  it("la règle ne sème rien : les onze objets sont déjà au sol avant tout geste", async () => {
    await mondeJusqua("2026-12-09");
    const abz = await kraftstoffRepository.lohnabzuege();
    expect(abz.filter((l) => l.status === "vorgeschlagen").length,
      "six retenues carburant proposées par le calendrier, et aucune confirmée").toBe(6);
    expect(abz.filter((l) => l.status === "bestaetigt").length,
      "le calendrier ne confirme plus rien depuis la décision du 14.10").toBe(0);
    const u = await sonstigeAntraegeRepository.uebersicht();
    const v = (u.antraege || []).filter((x) => x.typ === "vorschuss");
    expect(v.length, "cinq avances au sol").toBe(5);
    expect(v.filter((x) => (x.abzuege || []).length === 0).length,
      "et aucune retenue d'avance écrite par le calendrier").toBe(5);
    for (const a of v) expect(a.id, "chaque avance porte l'identifiant que la règle calcule")
      .toBe(vorschussId({ maId: a.id.split("-")[2], monat: "2026-12" }));
  });

  it("la FORME des arguments : `seriellesRepository` cache la signature, et la garde du mois ne mord plus", async () => {
    // 15.10.2026 · LAUF 4 — TROUVÉ EN CHIFFRANT LE PRIX DE `kalender.js:489-494`,
    // et c'est un rouge de plus que la mesure explique sans toucher à l'app :
    // `2026-12-03|lohn|monat-zu|bueroRepository.monatPruefen#kontrolle` attend
    // un REFUS (« Büro-Monat {monat} ist geschlossen. ») et le banc obtient OK.
    //
    // NI L'APP NI LE DREHBUCH : la garde EXISTE (`wennOffen`, buero.js:162) et
    // l'attente du Drehbuch est JUSTE. Ce qui manque est la FORME de l'appel.
    // `seriellesRepository` (src/lib/storage.js:1559) réenveloppe chaque porte
    // d'écriture en `(...a) => sSeriell(key, () => wert.apply(repo, a))` : vue
    // depuis l'export, la porte N'A PLUS DE PARAMÈTRE NOMMÉ — sa signature ne se
    // lit que sur `_roh`. Le joueur, qui lit la signature et non une table
    // recopiée (aufrufer.mjs:838), passe donc UN SEUL OBJET, que
    // `monatPruefen(monat, akteur)` reçoit comme son `monat` ; `wennOffen`
    // cherche `ab[{objet}]`, ne trouve rien, et LAISSE PASSER.
    //
    // C'est pour cela que `monatSchliessen` a eu droit à un adaptateur écrit à
    // la main (aufrufer.mjs:1869) et que `monatPruefen` n'en a pas.
    const { bueroRepository } = await import("../../../modules/lohn/buero.js");
    const { AKTEURE, alsAkteur } = await import("./welt.js");

    // ① LA SIGNATURE EST BIEN INVISIBLE DEPUIS L'EXPORT — la cause, pas l'effet.
    expect(bueroRepository.monatPruefen.length,
      "l'enveloppe `(...a)` ne déclare aucun paramètre").toBe(0);
    expect(String(bueroRepository.monatPruefen),
      "et son texte est celui de l'enveloppe, pas celui de la porte").toMatch(/\.\.\.a/);

    // ② UN SEUL OBJET : la garde ne mord pas, et le geste se dit réussi.
    await mondeJusqua("2026-12-03");
    const parObjet = await alsAkteur(AKTEURE.lohn, () => issue(() =>
      bueroRepository.monatPruefen({ monat: "2026-11", akteur: AKTEURE.lohn.name })));
    expect(parObjet.ok, "passé en un objet, l'appel PASSE dans un mois clos").toBe(true);

    // ③ POSITIONNEL : le refus exact que le Drehbuch nomme.
    await mondeJusqua("2026-12-03");
    const positionnel = await alsAkteur(AKTEURE.lohn, () => issue(() =>
      bueroRepository.monatPruefen("2026-11", AKTEURE.lohn.name)));
    expect(positionnel.ok, "passé un par un, l'appel est REFUSÉ").toBe(false);
    expect(positionnel.grund, "et c'est le motif du verrou du Büro, mot pour mot")
      .toMatch(/Büro-Monat 2026-11 ist geschlossen\./);

    // ET LA RÈGLE À POSER CHEZ L'APPELANT (lot K2, je n'y touche pas) :
    //   "bueroRepository.monatPruefen": (eingabe, ctx) =>
    //     ({ args: [eingabe.monat, ctx.akteur.name] })
    // exactement sur le modèle de `monatSchliessen`. Et la règle générale, qui
    // vaut pour les 102 portes mesurées au rapport §17.6 : LIRE LA SIGNATURE SUR
    // `_roh`, jamais sur l'export enveloppé.
  });
});
