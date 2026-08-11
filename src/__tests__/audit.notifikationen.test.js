// ============================================================
//  AUDIT — le ROUTAGE des notifications, profil par profil (Wortlaut 24.07 :
//  « le systeme de notification du debut a la fin … pour tout les profiles »).
//
//  Deux fautes symétriques sont possibles, et toutes deux détruisent la
//  confiance dans la cloche :
//   · SOUS-livrer — celui qui doit agir ne reçoit rien, le travail s'arrête ;
//   · SUR-livrer — tout le monde reçoit tout, la cloche devient du bruit et
//     plus personne ne la lit (c'est ainsi qu'une alerte importante se perd).
//
//  On vérifie donc les DEUX sens pour chaque domaine, plus la règle du clic :
//  une notification ne doit jamais mener un profil vers un écran qu'il n'a pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { passtZuWho, wirdGeliefert, zielErreichbar, sicheresZiel } from "../modules/notifications/logic.js";
import { DISPO_ALLOW, DROLE_LABEL } from "../lib/roles.js";

const PROFILE = Object.keys(DISPO_ALLOW);
const dispo = (drole) => ({ art: "dispo", drole });
const ma = (id) => ({ art: "ma", id });

/** Les domaines et le profil qui en est responsable. */
const DOMAENEN = [
  { an: "dispo:kraftstoff", besitzer: "kraftstoff", ziel: { view: "fuel" } },
  { an: "dispo:lnb", besitzer: "lnb", ziel: { view: "ln" } },
  { an: "dispo:verwaltung", besitzer: "verwaltung", ziel: { view: "antr" } },
  { an: "dispo:lohn", besitzer: "lohn", ziel: { view: "lohn" } },
  { an: "dispo:material", besitzer: "material", ziel: { view: "material" } },
  { an: "dispo:fuhrpark", besitzer: "fuhrpark", ziel: { view: "fzliste" } },
  { an: "dispo:einsatzleiter", besitzer: "einsatzleiter", ziel: { view: "plan" } },
  { an: "dispo:teamleiter", besitzer: "teamleiter", ziel: { view: "koord" } },
  { an: "dispo:statistiker", besitzer: "statistiker", ziel: { view: "rentab" } },
];

describe("A) chaque domaine atteint SON responsable — et lui seul", () => {
  it.each(DOMAENEN)("$an arrive chez $besitzer", ({ an, besitzer, ziel }) => {
    const n = { an, typ: "test", ziel };
    expect(wirdGeliefert(n, dispo(besitzer)),
      `${DROLE_LABEL[besitzer]} muss seine eigene Domäne bekommen`).toBe(true);
  });

  // n°59 (11.08) — l'Administrator est la SEULE exception, et elle est nommée
  // ici pour qu'on la voie : il reçoit tout le Dispo parce qu'il ouvre tous les
  // écrans. Le jour où un AUTRE profil apparaît dans `fremde`, ce banc tombe —
  // c'est exactement son rôle.
  it.each(DOMAENEN)("$an n'inonde PAS les autres profils", ({ an, besitzer, ziel }) => {
    const n = { an, typ: "test", ziel };
    const fremde = PROFILE.filter((d) => d !== besitzer && wirdGeliefert(n, dispo(d)));
    expect(fremde, `${an} landet auch bei: ${fremde.join(", ")}`)
      .toEqual(besitzer === "master" ? [] : ["master"]);
  });

  it("l'Administrator voit CHAQUE domaine — sa cloche ne peut plus rester muette", () => {
    for (const { an, ziel } of DOMAENEN)
      expect(wirdGeliefert({ an, typ: "test", ziel }, dispo("master")), an).toBe(true);
  });
});

describe("B) le tronc commun ne va qu'à ceux qui peuvent agir", () => {
  it("une notification « dispo » vers un écran donné n'atteint que ceux qui l'ont", () => {
    const n = { an: "dispo", typ: "plan", ziel: { view: "ln" } };
    for (const d of PROFILE) {
      const darf = (DISPO_ALLOW[d] || []).includes("ln");
      expect(wirdGeliefert(n, dispo(d)), `${DROLE_LABEL[d]} (ln erlaubt: ${darf})`).toBe(darf);
    }
  });

  it("une notification sans cible atteint tout le monde (rien à ouvrir, aucun clic mort)", () => {
    const n = { an: "dispo", typ: "info" };
    for (const d of PROFILE) expect(wirdGeliefert(n, dispo(d))).toBe(true);
  });
});

describe("C) côté Mitarbeiter : ciblé ou général, jamais chez le voisin", () => {
  it("« ma:<id> » n'atteint QUE cette personne", () => {
    const n = { an: "ma:anna", typ: "schicht" };
    expect(wirdGeliefert(n, ma("anna"))).toBe(true);
    expect(wirdGeliefert(n, ma("bernd")),
      "ein Mitarbeiter darf NIE die Nachricht eines Kollegen sehen").toBe(false);
  });

  it("« ma:* » atteint tous les Mitarbeiter mais AUCUN profil Dispo", () => {
    const n = { an: "ma:*", typ: "info" };
    expect(wirdGeliefert(n, ma("anna"))).toBe(true);
    expect(wirdGeliefert(n, ma("bernd"))).toBe(true);
    for (const d of PROFILE)
      expect(wirdGeliefert(n, dispo(d)), `${DROLE_LABEL[d]} bekommt Mitarbeiter-Post`).toBe(false);
  });

  it("un Mitarbeiter ne reçoit jamais une notification de service", () => {
    for (const { an } of DOMAENEN)
      expect(passtZuWho({ an }, ma("anna")), `${an} beim Mitarbeiter`).toBe(false);
  });
});

describe("D) aucun clic mort : la cible est toujours ouvrable", () => {
  it("un profil ne reçoit pas de notification vers un écran qu'il n'a pas", () => {
    // Cas réel : une notification « Lohn » routée en tronc commun ne doit pas
    // atterrir chez Kraftstoff, qui n'a pas cet écran.
    const n = { an: "dispo", typ: "lohn", ziel: { view: "lohn" } };
    expect(wirdGeliefert(n, dispo("kraftstoff"))).toBe(false);
    expect(wirdGeliefert(n, dispo("lohn"))).toBe(true);
  });

  it("une notification de domaine reste livrée, et son clic est REROUTÉ", () => {
    // Ciblage explicite : on livre même si l'écran naturel n'est pas le sien —
    // mais le clic doit alors mener quelque part de légitime, pas nulle part.
    const n = { an: "dispo:statistiker", typ: "kraftstoff", ziel: { view: "fuel" } };
    expect(wirdGeliefert(n, dispo("statistiker"))).toBe(true);
    const z = sicheresZiel(n, dispo("statistiker"));
    expect(z, "ein Klick darf nie ins Leere führen").toBeTruthy();
    expect((DISPO_ALLOW.statistiker || []).includes(z.view || z)).toBe(true);
  });

  it.each(PROFILE)("profil %s : toute cible livrée lui est accessible", (drole) => {
    for (const { an, ziel } of DOMAENEN) {
      const n = { an, typ: "t", ziel };
      if (!wirdGeliefert(n, dispo(drole))) continue;
      const z = sicheresZiel(n, dispo(drole));
      expect(z, `${DROLE_LABEL[drole]}: toter Klick auf ${an}`).toBeTruthy();
    }
  });

  it("côté Mitarbeiter, tous les onglets sont ouvrables", () => {
    expect(zielErreichbar({ ziel: { tab: "antr" } }, ma("anna"))).toBe(true);
    expect(zielErreichbar({ ziel: { tab: "plan" } }, ma("anna"))).toBe(true);
  });
});

describe("E) le droit de regard global de la direction", () => {
  it("Administrator et GF peuvent ouvrir toutes les cibles de domaine", () => {
    for (const chef of ["master", "chefin"])
      for (const { ziel } of DOMAENEN)
        expect(zielErreichbar({ an: "dispo", ziel }, dispo(chef)),
          `${DROLE_LABEL[chef]} muss ${ziel.view} öffnen können`).toBe(true);
  });
});
