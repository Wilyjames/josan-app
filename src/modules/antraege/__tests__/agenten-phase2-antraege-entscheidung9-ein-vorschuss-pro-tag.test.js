// ============================================================
//  05.09.2026 · DÉCISION 9 DE WILFRID — « UN VORSCHUSS PAR JOUR ».
//
//  docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, ligne 9 :
//      « Fenêtre anti-doublon des Vorschüsse (S10) : UN PAR JOUR
//        (VORSCHUSS_WIEDERHOLUNG_MS → 24 h). (reco) »
//
//  D'OÙ VIENT LA QUESTION. Scénario S10 (« Vorschuss doppelt ») : Hasan
//  demande 300,00 € « Miete » à 19:40, l'écran tourne, il reclique à 19:41 —
//  DEUX Vorschüsse arrivent chez la gestion. La réparation du matin a posé une
//  fenêtre de DIX MINUTES : elle couvrait le double clic et le retry réseau,
//  rien de plus. Le correcteur l'a rendue à Wilfrid comme ce qu'elle était —
//  une règle d'ARGENT qu'il n'avait pas écrite (10.fix.json, offen ②). Il a
//  tranché : la journée.
//
//  POURQUOI CE BANC EXISTE, ALORS QUE S10 EN A DÉJÀ UN. Le banc S10
//  (agenten-szenario-s10-vorschuss-doppelt.test.js) mesure la fenêtre AVEC LA
//  CONSTANTE : « juste avant `VORSCHUSS_WIEDERHOLUNG_MS` ça rapproche, juste
//  après ça passe ». Cette clause reste vraie si quelqu'un remet 10 minutes —
//  et la décision de Wilfrid disparaîtrait sans qu'un seul banc rougisse.
//  Celui-ci épingle le CHIFFRE, et il le nomme.
//
//  CE QU'IL NE TOUCHE PAS : les trois autres bornes de la règle (statut,
//  montant/motif, `id` explicite) sont à S10, elles n'ont pas bougé, elles ne
//  sont pas rejouées ici. On mesure la borne DU TEMPS, et elle seule.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { wiederholterVorschuss, VORSCHUSS_WIEDERHOLUNG_MS } from "../timeline.js";

const ENTSCHEIDUNGEN = readFileSync(
  new URL("../../../../docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md", import.meta.url), "utf8");

const STUNDE = 60 * 60 * 1000;
// Le geste du terrain : Hasan, 300,00 €, « Miete », un mercredi soir.
const T0 = "2026-09-09T19:40:00.000Z";
const vorschuss = (o = {}) => ({
  id: "a-s10-1", typ: "vorschuss", mitarbeiterId: "ma-hasan", betrag: 300,
  grund: "Miete", status: "beantragt", createdAt: T0, ...o });
const spaeter = (ms) => new Date(Date.parse(T0) + ms).toISOString();
/** Le second dépôt, tel que l'écran du Mitarbeiter le pose : SANS `id` —
 *  c'est le seul cas où la ressemblance a le droit de trancher. */
const nochmal = (t) => wiederholterVorschuss([vorschuss()], vorschuss({ id: undefined }), t);

describe("DÉCISION 9 — la fenêtre anti-doublon d'un Vorschuss est LA JOURNÉE", () => {
  it("la décision est bien celle-là, et elle est écrite", () => {
    expect(ENTSCHEIDUNGEN, "la ligne 9 du tableau A, mot pour mot")
      .toMatch(/Fenêtre anti-doublon des Vorschüsse \(S10\)[^|]*\|\s*\*\*Un par jour\*\*/);
    expect(ENTSCHEIDUNGEN).toContain("VORSCHUSS_WIEDERHOLUNG_MS → 24 h");
  });

  it("la constante VAUT vingt-quatre heures — pas dix minutes", () => {
    expect(VORSCHUSS_WIEDERHOLUNG_MS,
      "décision 9 : la fenêtre est la journée. Si ce chiffre baisse, c'est une règle d'argent qui change.")
      .toBe(24 * STUNDE);
  });

  it("le double clic de 19:41 est toujours reconnu — la réparation de S10 tient", () => {
    const encore = nochmal(spaeter(60 * 1000));
    expect(encore, "une minute plus tard, c'est le MÊME besoin").not.toBeNull();
    expect(encore.id, "et c'est la demande DÉJÀ déposée qu'on rend").toBe("a-s10-1");
  });

  it("… et ce que dix minutes laissaient passer ne passe plus", () => {
    // Le cœur de la décision : entre l'ancienne borne et la neuve, la maison
    // a changé d'avis. Onze minutes, une heure, dix-huit heures — même jour,
    // même besoin.
    for (const ms of [11 * 60 * 1000, STUNDE, 6 * STUNDE, 18 * STUNDE, 23 * STUNDE]) {
      expect(nochmal(spaeter(ms)), `${ms / STUNDE} h plus tard, le même jour`).not.toBeNull();
    }
  });

  it("LE LENDEMAIN, un besoin identique passe — « un par jour », pas « un par mois »", () => {
    expect(nochmal(spaeter(24 * STUNDE + 1000)),
      "passé la journée, une seconde demande est un second besoin").toBeNull();
    expect(nochmal(spaeter(48 * STUNDE)), "et le surlendemain a fortiori").toBeNull();
  });

  it("la borne est FERMÉE à 24 h pile : une seconde avant rapproche, une seconde après passe", () => {
    expect(nochmal(spaeter(24 * STUNDE - 1000))).not.toBeNull();
    expect(nochmal(spaeter(24 * STUNDE))).not.toBeNull();
    expect(nochmal(spaeter(24 * STUNDE + 1000))).toBeNull();
  });

  it("la fenêtre ne regarde jamais EN ARRIÈRE — une demande plus jeune n'en rapproche pas une plus vieille", () => {
    // `t - alt >= 0` : sans cette borne basse, une horloge qui recule (fuseau,
    // resynchronisation) ferait refuser un dépôt par une demande future.
    expect(nochmal(spaeter(-STUNDE)), "le doute ne refuse jamais (n°245)").toBeNull();
  });

  it("la journée n'efface pas les trois autres bornes — une décision rend le geste possible aussitôt", () => {
    // Contre-épreuve : si l'élargissement à 24 h avait été posé SANS elles, un
    // homme dont l'avance vient d'être refusée à 10 h ne pourrait plus rien
    // redemander avant le lendemain. Ce n'est pas la décision de Wilfrid.
    for (const status of ["genehmigt", "abgelehnt", "abgezogen", "rueckfrage"]) {
      expect(wiederholterVorschuss([vorschuss({ status })], vorschuss({ id: undefined }),
        spaeter(2 * STUNDE)), `statut ${status}, deux heures plus tard`).toBeNull();
    }
    expect(wiederholterVorschuss([vorschuss()], vorschuss({ id: undefined, betrag: 250 }),
      spaeter(2 * STUNDE)), "un autre montant est un autre besoin").toBeNull();
    expect(wiederholterVorschuss([vorschuss()], vorschuss({ id: undefined, grund: "Reifen" }),
      spaeter(2 * STUNDE)), "un autre motif aussi").toBeNull();
  });

  it("le commentaire de la maison dit la décision, il ne dit plus l'ancienne borne", () => {
    // Le texte de `timeline.js` est ce que lira le prochain agent : s'il dit
    // encore « dix minutes », il enseignera une règle morte.
    const src = readFileSync(new URL("../timeline.js", import.meta.url), "utf8");
    const bloc = src.slice(src.indexOf("VORSCHUSS_WIEDERHOLUNG_MS") - 1800,
      src.indexOf("export const VORSCHUSS_WIEDERHOLUNG_MS"));
    expect(bloc, "la décision est citée là où le chiffre vit").toMatch(/DÉCISION 9|décision 9/);
  });

  // ------------------------------------------------------------
  //  LA PORTÉE, MESURÉE ET DITE — ce banc ne signe pas plus que ce qui est.
  //
  //  La fenêtre élargie n'est consultée que pour un appelant SANS `id` : la
  //  doctrine S10 pose que « deux id différents sont deux dépôts, et c'est à
  //  l'id — pas à la ressemblance — de trancher quand on l'a »
  //  (antraege/repository.js, `antragStellen`). Or l'écran du Mitarbeiter
  //  porte désormais l'id de son brouillon et en forge un NEUF après chaque
  //  envoi réussi (MaSonstigeAntraege.jsx : `entwurfRef.current = uid()`).
  //  CONSÉQUENCE : depuis cet écran-là, un second dépôt identique deux heures
  //  plus tard passe — la journée de la décision 9 ne le retient pas.
  //
  //  Ce n'est PAS un vert déguisé : la décision de Wilfrid nomme la CONSTANTE
  //  (« VORSCHUSS_WIEDERHOLUNG_MS → 24 h ») et elle est posée. Faire céder la
  //  borne de l'`id` serait une seconde décision d'argent — et elle rendrait
  //  SILENCIEUX le refus d'un second besoin réel. Elle revient à Wilfrid ; ce
  //  banc tient la limite visible jusque-là, pour que personne ne croie la
  //  règle plus large qu'elle n'est.
  // ------------------------------------------------------------
  it("PORTÉE — la fenêtre ne juge que les appelants sans `id`, et l'écran du MA en porte un", () => {
    const repo = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(repo, "la garde de ressemblance reste sous condition d'absence d'id")
      .toMatch(/if \(!\(a && a\.id\)\) \{\s*\n\s*const schonVor = wiederholterVorschuss/);
    const ecran = readFileSync(new URL("../components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");
    expect(ecran, "et l'écran nomme son brouillon…").toContain("id: entwurfRef.current");
    expect(ecran, "…puis en forge un neuf après l'envoi").toContain("entwurfRef.current = uid()");
  });
});
