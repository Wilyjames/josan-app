// ============================================================
//  SIM5 · LE QM VOIT CE QUI N'A PAS ÉTÉ VITE RÉPONDU
//
//  LE SOLL, vérifié au texte primaire : `CONSIGNES-SIM5.md:278`, branche
//  `origin/sim5/kampagne`, 22.10 à 21 h 05 (heure réelle) — réponse de
//  le propriétaire à la question (1) d'O6, ses mots :
//    « nn il ne decident rien mais il dois lire pour pouvoir voir ce qui
//      n a pas ete vite repondu et pointer cela pour que ca soit
//      rapidemnt fait »
//
//  CE BANC MESURE (a) : l'ÂGE d'une demande ouverte, et le MARQUAGE de
//  celles qui attendent trop. Le geste « Nachfassen » (b) a son banc à lui.
//
//  IL MESURE LA RÈGLE SUR DES CAS DATÉS, pas la forme du code : des
//  instants réels, un vendredi qui traverse un dimanche, et le changement
//  d'heure du 25.10. C'est la leçon des assertions épinglées à la lettre
//  (R08/A15) autant que celle du calcul en millisecondes (S49).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ANTWORT_FRIST_WERKSTUNDEN, ANTWORT_STUFEN,
  TANKANFRAGE_ERLEDIGT, tankanfrageOffen,
  istWerktag, werkStundenZwischen, antwortLage,
} from "../antwortzeit.js";
import { antragOffen, ANTRAG_ERLEDIGT } from "../../modules/antraege/logic.js";
import { KRAFTSTOFF_STATUS } from "../../modules/kraftstoff/logic.js";

describe("SIM5 · le temps de réponse de la maison (§0 bis l.280, 21 h 05)", () => {

  it("① UN SEUL réglage nommé porte le seuil — et il vaut 48 heures ouvrées", () => {
    expect(ANTWORT_FRIST_WERKSTUNDEN, "le seuil propose par la coordination").toBe(48);
    expect(ANTWORT_STUFEN[0].werkstunden, "le premier etage EST le seuil, il ne le recopie pas")
      .toBe(ANTWORT_FRIST_WERKSTUNDEN);
  });

  it("② chaque étage porte un nom et une priorité — l'identité d'une cloche ne tient pas au compte", () => {
    expect(ANTWORT_STUFEN.length, "au moins deux etages : en retard, puis grave").toBeGreaterThanOrEqual(2);
    for (const s of ANTWORT_STUFEN) {
      expect(typeof s.titel, `l etage ${s.werkstunden} h se nomme`).toBe("string");
      expect(s.titel.length, `l etage ${s.werkstunden} h se nomme vraiment`).toBeGreaterThan(0);
      expect(["normal", "wichtig", "kritisch"], `priorite connue de la maison`).toContain(s.prioritaet);
      // n°453 : le TITRE ne porte jamais le compte qui change chaque matin.
      expect(s.titel, "le titre d un etage ne porte pas un compte vivant").not.toMatch(/\bseit \d+ Tagen\b/);
    }
    const ordre = ANTWORT_STUFEN.map((s) => s.werkstunden);
    expect(ordre, "les etages montent").toEqual([...ordre].sort((a, b) => a - b));
  });

  it("③ le Werktag réemploie l'autorité d'arbzg : tout jour SAUF le dimanche", () => {
    expect(istWerktag("2026-10-19"), "lundi").toBe(true);
    expect(istWerktag("2026-10-23"), "vendredi").toBe(true);
    expect(istWerktag("2026-10-24"), "SAMEDI — Werktag legal, arbzg.js:448 le compte").toBe(true);
    expect(istWerktag("2026-10-25"), "dimanche").toBe(false);
  });

  it("④ les heures ouvrées sautent le dimanche — un vendredi soir n'a pas vieilli le lundi matin", () => {
    // vendredi 23.10 18 h → samedi 24.10 18 h : 24 h, toutes ouvrees.
    expect(werkStundenZwischen("2026-10-23T18:00:00+02:00", "2026-10-24T18:00:00+02:00"),
      "vendredi 18 h -> samedi 18 h").toBe(24);
    // samedi 18 h → lundi 18 h : le dimanche ne compte pas, donc 24 h et non 48.
    expect(werkStundenZwischen("2026-10-24T18:00:00+02:00", "2026-10-26T18:00:00+01:00"),
      "samedi -> lundi : le dimanche est saute").toBe(24);
    // un instant contre lui-meme ne vieillit pas.
    expect(werkStundenZwischen("2026-10-20T09:00:00+02:00", "2026-10-20T09:00:00+02:00"),
      "rien ne s est ecoule").toBe(0);
    // un « bis » avant le « von » ne rend pas un negatif : il ne s est rien ecoule.
    expect(werkStundenZwischen("2026-10-22T09:00:00+02:00", "2026-10-20T09:00:00+02:00"),
      "a l envers : jamais un age negatif").toBe(0);
  });

  it("⑤ LE 25 OCTOBRE — la semaine qui dure 169 h ne fait pas mentir le compte", () => {
    // Le changement d'heure tombe le dimanche 25.10.2026. Un comptage en
    // 86 400 000 ms rendrait 169 h pour cette semaine (lecon S49,
    // dates.js:562). Lundi 19 au lundi 26 : SIX Werktage (le dimanche saute),
    // donc 144 h ouvrees exactement — ni 145, ni 143.
    expect(werkStundenZwischen("2026-10-19T08:00:00+02:00", "2026-10-26T08:00:00+01:00"),
      "lundi -> lundi suivant a travers le 25.10 : six Werktage").toBe(144);
  });

  it("⑥ « ouvert » n'est PAS redéfini : l'autorité des Anträge reste celle de la maison", () => {
    // doctrine n°69 : ce qui est CLOS se nomme, tout le reste attend quelqu un.
    expect(ANTRAG_ERLEDIGT, "la liste de la maison, intouchee").toContain("abgelehnt");
    expect(antragOffen("beantragt"), "l autorite de la maison repond").toBe(true);
    expect(antragOffen("rueckfrage"), "une Rueckfrage est OUVERTE — quelqu un doit agir").toBe(true);
    expect(antragOffen("abgelehnt"), "et un refus est clos").toBe(false);
  });

  it("⑦ Kraftstoff reçoit SON autorité « offen », créée une seule fois, sur le même modèle", () => {
    // La maison ne doit une reponse qu en « eingereicht ».
    expect(tankanfrageOffen("eingereicht"), "la maison doit encore repondre").toBe(true);
    for (const s of ["angenommen", "abgelehnt", "ausgezahlt", "beleg_erhalten", "abgeschlossen"])
      expect(tankanfrageOffen(s), `« ${s} » : la maison a repondu`).toBe(false);
    // Et la liste NOMME ce qui est clos — elle ne nomme pas l ouvert.
    expect(TANKANFRAGE_ERLEDIGT.length, "la fin se nomme").toBeGreaterThan(0);
    for (const s of TANKANFRAGE_ERLEDIGT)
      expect(KRAFTSTOFF_STATUS, `« ${s} » est un statut que la maison connait`).toContain(s);
    // Un statut inconnu de demain est OUVERT par defaut : il se voit.
    expect(tankanfrageOffen("ein_neuer_zustand_von_morgen"),
      "n°69 : un etat ajoute demain se voit, au lieu de disparaitre").toBe(true);
  });

  it("⑧ L'ÂGE SE VOIT POUR TOUT CE QUI EST OUVERT — même ce qui attend le Mitarbeiter", () => {
    const vieux = { art: "antrag", status: "rueckfrage", ts: "2026-10-12T09:00:00+02:00" };
    const lage = antwortLage(vieux, { jetzt: "2026-10-22T09:00:00+02:00" });
    expect(lage.offen, "une Rueckfrage est ouverte").toBe(true);
    expect(lage.werkstunden, "et son age se CHIFFRE").toBeGreaterThan(0);
  });

  it("⑨ MAIS LE MARQUAGE NOMME CELUI QU'ON ATTEND — la maison n'est pas accusée du retard d'un autre", () => {
    const jetzt = "2026-10-22T09:00:00+02:00";
    const ts = "2026-10-12T09:00:00+02:00";   // dix jours plus tot : tres en retard

    const haus = antwortLage({ art: "antrag", status: "beantragt", ts }, { jetzt });
    expect(haus.wartetAuf, "« beantragt » : c est la maison qui tarde").toBe("haus");
    expect(haus.ueberfaellig, "donc elle est MARQUEE").toBe(true);
    expect(haus.stufe && haus.stufe.prioritaet, "et son etage est nomme").toBe("kritisch");

    const pruefung = antwortLage({ art: "antrag", status: "pruefung", ts }, { jetzt });
    expect(pruefung.wartetAuf, "« in Pruefung » : quelqu un de la maison la tient").toBe("haus");
    expect(pruefung.ueberfaellig, "marquee aussi").toBe(true);

    const mann = antwortLage({ art: "antrag", status: "rueckfrage", ts }, { jetzt });
    expect(mann.wartetAuf, "« Rueckfrage » : on attend LE MITARBEITER").toBe("mitarbeiter");
    expect(mann.ueberfaellig, "la maison a REPONDU — elle n est pas marquee en retard").toBe(false);

    const kollege = antwortLage({ art: "antrag", status: "kollege", ts }, { jetzt });
    expect(kollege.wartetAuf, "« kollege » : on attend un COLLEGUE").toBe("kollege");
    expect(kollege.ueberfaellig, "pas le retard de la maison non plus").toBe(false);

    const tank = antwortLage({ art: "tankanfrage", status: "eingereicht", ts }, { jetzt });
    expect(tank.wartetAuf, "une Tankanfrage « eingereicht » attend la maison").toBe("haus");
    expect(tank.ueberfaellig, "et elle est marquee").toBe(true);
  });

  it("⑩ sous le seuil, RIEN n'est marqué — une demande du matin n'est pas en retard", () => {
    const lage = antwortLage(
      { art: "antrag", status: "beantragt", ts: "2026-10-22T07:00:00+02:00" },
      { jetzt: "2026-10-22T09:00:00+02:00" });
    expect(lage.werkstunden, "deux heures").toBe(2);
    expect(lage.ueberfaellig, "deux heures ne sont pas un retard").toBe(false);
    expect(lage.stufe, "et aucun etage ne s allume").toBeNull();
  });

  it("⑪ une demande CLOSE n'a pas d'âge de réponse — on ne relance pas ce qui est fini", () => {
    const lage = antwortLage(
      { art: "antrag", status: "abgelehnt", ts: "2026-10-01T09:00:00+02:00" },
      { jetzt: "2026-10-22T09:00:00+02:00" });
    expect(lage.offen, "close").toBe(false);
    expect(lage.ueberfaellig, "donc jamais en retard").toBe(false);
    expect(lage.stufe, "et sans etage").toBeNull();
  });

  it("⑫ L'ÂGE SE COMPTE DEPUIS LE DERNIER REGARD — sinon la cloche resonne à l'identique", () => {
    // Lecon d Unterkunft (logic.js:316-319) : « une relance confirmee le lundi
    // resonnerait le lundi suivant a l identique … on aurait construit une
    // cloche qu on apprend a ne plus lire ». Un Nachfassen REARME l horloge.
    const ts = "2026-10-12T09:00:00+02:00";
    const jetzt = "2026-10-22T09:00:00+02:00";
    const sansRegard = antwortLage({ art: "antrag", status: "beantragt", ts }, { jetzt });
    const avecRegard = antwortLage(
      { art: "antrag", status: "beantragt", ts, nachgefasstAm: "2026-10-21T09:00:00+02:00" }, { jetzt });
    expect(sansRegard.werkstunden, "dix jours sans un regard").toBeGreaterThan(avecRegard.werkstunden);
    expect(avecRegard.ueberfaellig, "pointee hier : elle n est plus en retard aujourd hui").toBe(false);
  });
});
