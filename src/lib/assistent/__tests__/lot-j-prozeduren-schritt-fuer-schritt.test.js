// ============================================================
//  LOT J · 02.10.2026 — LES PROCÉDURES PAS À PAS.
//
//  Ordre de la fenêtre intégratrice (clause 340) : « L'assistant mène une
//  personne à travers une procédure de la maison, une étape à la fois, en
//  disant où elle en est et ce qui manque pour passer à la suivante. Une
//  procédure est une DONNÉE, pas du code par procédure. »
//
//  DEUX ÉTAGES.
//   · UNIT  — la forme des procédures, les trois états, le choix de l'étape
//             courante, les phrases, la porte.
//   · KETTE — une clôture de mois menée du début à la fin, en trois temps :
//             rien de lu, une partie lue, tout lu. Ce que l'assistant DIT à
//             chaque temps est relu mot pour mot.
//
//  CE QUE CE BANC GARDE AVANT TOUT : qu'une étape non lue ne soit jamais
//  comptée comme faite, ni comme restant à faire. Les fixtures sont
//  inventées ; aucune donnée personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  PROZEDUREN, SCHRITT_STAND, prozedurVon, prozedurenFuer,
  prozedurStand, prozedurSaetze, prozedurGeste,
} from "../prozeduren.js";

/** Tous les faits d'une procédure, à une même valeur. */
const alle = (id, v) => Object.fromEntries(prozedurVon(id).schritte.map((s) => [s.braucht, v]));

describe("Lot J · UNIT — une procédure est une donnée", () => {
  it("les trois procédures demandées existent, et chaque étape déclare son fait, sa source et sa porte", () => {
    expect(PROZEDUREN.map((p) => p.id))
      .toEqual(["lohn_monatsabschluss", "lnw_vorbereiten", "mitarbeiter_aufnehmen"]);
    for (const p of PROZEDUREN) {
      expect(p.schritte.length, p.id + " a des étapes").toBeGreaterThan(2);
      for (const s of p.schritte) {
        expect(s.id, "chaque étape a un nom").toBeTruthy();
        expect(s.titel, s.id + " a une phrase").toBeTruthy();
        expect(s.braucht, s.id + " nomme le fait qu'elle attend").toBeTruthy();
        expect(s.quelle, s.id + " nomme sa source, pour pouvoir dire ce qui manque").toBeTruthy();
        expect(s.tuer && s.tuer.art, s.id + " nomme sa porte").toBeTruthy();
      }
      // les noms d'étape ne se répètent pas : la trace et le banc s'y réfèrent
      expect(new Set(p.schritte.map((s) => s.id)).size).toBe(p.schritte.length);
    }
  });

  it("une procédure inconnue ne rend rien — jamais une procédure approchante", () => {
    expect(prozedurVon("")).toBeNull();
    expect(prozedurVon("lohn")).toBeNull();
    expect(prozedurStand("lohn_monatsabschluss_2", {})).toBeNull();
  });

  it("le droit se juge avant : sans profil, aucune procédure", () => {
    expect(prozedurenFuer("")).toEqual([]);
    expect(prozedurenFuer(null)).toEqual([]);
    expect(prozedurenFuer("lohnbuchhaltung").map((p) => p.id)).toEqual(["lohn_monatsabschluss"]);
    expect(prozedurenFuer("verwaltung").map((p) => p.id)).toEqual(["mitarbeiter_aufnehmen"]);
  });

  it("LA RÈGLE QUI COMPTE : un fait non lu n'est ni erledigt ni offen", () => {
    const rien = prozedurStand("lohn_monatsabschluss", {});
    for (const s of rien.schritte) expect(s.stand).toBe(SCHRITT_STAND.NICHT_GEPRUEFT);
    expect(rien.fertig, "rien de lu n'est pas « fini »").toBe(false);
    expect(rien.nichtGeprueft.length).toBe(rien.schritte.length);

    // null et undefined disent la même chose : le magasin n'a pas répondu.
    const nul = prozedurStand("lohn_monatsabschluss", { "lohn.ist_stunden_vollstaendig": null });
    expect(nul.schritte[0].stand).toBe(SCHRITT_STAND.NICHT_GEPRUEFT);
    const indef = prozedurStand("lohn_monatsabschluss", { "lohn.ist_stunden_vollstaendig": undefined });
    expect(indef.schritte[0].stand).toBe(SCHRITT_STAND.NICHT_GEPRUEFT);

    // faux veut dire LU et pas fait : c'est autre chose que non lu.
    const faux = prozedurStand("lohn_monatsabschluss", { "lohn.ist_stunden_vollstaendig": false });
    expect(faux.schritte[0].stand).toBe(SCHRITT_STAND.OFFEN);
  });

  it("« fertig » exige que TOUT ait été lu, pas seulement que rien ne soit ouvert", () => {
    const f = alle("lnw_vorbereiten", true);
    expect(prozedurStand("lnw_vorbereiten", f).fertig).toBe(true);
    // on retire UNE lecture : la procédure n'est plus finie, et elle ne dit
    // pas non plus qu'il reste du travail — elle dit qu'elle n'a pas lu.
    delete f["lnw.zugeordnet"];
    const p = prozedurStand("lnw_vorbereiten", f);
    expect(p.fertig).toBe(false);
    expect(p.aktuell.id).toBe("zurueck_im_postfach");
    expect(p.aktuell.stand).toBe(SCHRITT_STAND.NICHT_GEPRUEFT);
  });

  it("l'étape courante est la première qui n'est pas faite", () => {
    const p = prozedurStand("mitarbeiter_aufnehmen", {
      "ma.stammdaten_angelegt": true,
      "ma.pflichtdokumente_vollstaendig": true,
      "ma.unterweisungen_zugewiesen": false,
      "ma.planbar": false,
    });
    expect(p.aktuell.id).toBe("unterweisungen");
    expect(p.fertig).toBe(false);
  });

  it("la porte ne s'ouvre que pour une étape OUVERTE", () => {
    const ouvert = prozedurStand("mitarbeiter_aufnehmen", {
      "ma.stammdaten_angelegt": true, "ma.pflichtdokumente_vollstaendig": false,
      "ma.unterweisungen_zugewiesen": false, "ma.planbar": false,
    });
    expect(prozedurGeste(ouvert)).toEqual({ art: "navigation", ziel: "dateien", schritt: "pflichtdokumente" });

    // non lue : on n'envoie personne travailler sur ce qu'on n'a pas regardé
    const nonLu = prozedurStand("mitarbeiter_aufnehmen", { "ma.stammdaten_angelegt": true });
    expect(nonLu.aktuell.stand).toBe(SCHRITT_STAND.NICHT_GEPRUEFT);
    expect(prozedurGeste(nonLu)).toBeNull();

    // tout fait : plus de porte
    expect(prozedurGeste(prozedurStand("mitarbeiter_aufnehmen", alle("mitarbeiter_aufnehmen", true)))).toBeNull();
  });
});

describe("Lot J · UNIT — ce que l'assistant dit", () => {
  it("il compte ce qui est fait, et il NOMME ce qu'il n'a pas lu, avec sa source", () => {
    const p = prozedurStand("lohn_monatsabschluss", {
      "lohn.ist_stunden_vollstaendig": true,
      "lohn.abweichungen_offen_null": false,
    });
    const s = prozedurSaetze(p);
    expect(s[0].text).toBe("Monatsabschluss der Lohnbuchhaltung: 1 von 4 Schritten erledigt.");
    const reserve = s.find((x) => x.grenze);
    expect(reserve.text).toContain("Nicht geprüft:");
    expect(reserve.text).toContain("Nachweise des Monats vorbereitet (Lohn-Monat)");
    expect(reserve.text).toContain("weder als erledigt noch als offen");
    const suite = s.find((x) => !x.grenze && x.text.startsWith("Als Nächstes"));
    expect(suite.text).toBe("Als Nächstes: Abweichungen geklärt.");
    expect(suite.quelle).toBe("Zeiterfassung, Filter „Abweichung“");
  });

  it("quand l'étape suivante n'a pas été lue, il le DIT au lieu de donner un ordre", () => {
    const p = prozedurStand("lohn_monatsabschluss", { "lohn.ist_stunden_vollstaendig": true });
    const s = prozedurSaetze(p);
    expect(s.some((x) => x.text.startsWith("Als Nächstes"))).toBe(false);
    const d = s.find((x) => x.grenze && x.text.includes("nächste Schritt"));
    expect(d.text).toContain("Abweichungen geklärt");
    expect(d.text).toContain("nicht gelesen");
  });

  it("tout fait : une seule phrase, et aucune réserve", () => {
    const p = prozedurStand("lnw_vorbereiten", alle("lnw_vorbereiten", true));
    const s = prozedurSaetze(p);
    expect(s).toHaveLength(1);
    expect(s[0].text).toBe("Leistungsnachweis vorbereiten bis zur Unterschrift: alle 5 Schritte erledigt.");
    expect(s.some((x) => x.grenze)).toBe(false);
  });

  it("sans procédure, aucune phrase inventée", () => {
    expect(prozedurSaetze(null)).toEqual([]);
    expect(prozedurSaetze(prozedurStand("inconnue", {}))).toEqual([]);
  });
});

describe("Lot J · KETTE — une clôture de mois menée du début à la fin", () => {
  const ID = "lohn_monatsabschluss";

  it("trois temps : rien de lu, une partie lue, tout lu", () => {
    // ① RIEN DE LU. L'assistant ne dit pas « commence par les Ist-Stunden » :
    //    il dit qu'il n'a rien pu lire. Quatre sources manquent, il les nomme.
    const t1 = prozedurStand(ID, {});
    expect(t1.fertig).toBe(false);
    expect(t1.nichtGeprueft.map((s) => s.quelle))
      .toEqual(["Zeiterfassung", "Zeiterfassung, Filter „Abweichung“", "Lohn-Monat", "Lohn-Monat"]);
    const p1 = prozedurSaetze(t1);
    expect(p1[0].text).toContain("0 von 4");
    expect(p1.some((x) => x.text.startsWith("Als Nächstes")), "aucun ordre donné à l'aveugle").toBe(false);
    expect(prozedurGeste(t1), "aucune porte ouverte à l'aveugle").toBeNull();

    // ② UNE PARTIE LUE. Les Ist-Stunden sont complètes, les écarts restent
    //    ouverts, le reste n'a pas été lu. Il mène vers les écarts, et il
    //    continue de nommer ce qu'il n'a pas lu.
    const t2 = prozedurStand(ID, {
      "lohn.ist_stunden_vollstaendig": true,
      "lohn.abweichungen_offen_null": false,
    });
    expect(t2.aktuell.id).toBe("abweichungen_geklaert");
    expect(prozedurGeste(t2)).toEqual({ art: "navigation", ziel: "zeitbefund", schritt: "abweichungen_geklaert" });
    expect(t2.nichtGeprueft.map((s) => s.id)).toEqual(["nachweise_bereit", "monat_geschlossen"]);

    // ③ TOUT LU ET TOUT FAIT. Une seule phrase, aucune réserve, aucune porte.
    const t3 = prozedurStand(ID, alle(ID, true));
    expect(t3.fertig).toBe(true);
    expect(t3.aktuell).toBeNull();
    expect(prozedurGeste(t3)).toBeNull();
    expect(prozedurSaetze(t3)).toHaveLength(1);
  });

  it("le piège : tout LU et tout FAIT sauf une case non lue ne se dit jamais « fini »", () => {
    const f = alle(ID, true);
    delete f["lohn.monat_geschlossen"];
    const p = prozedurStand(ID, f);
    expect(p.fertig, "une seule lecture manquante suffit").toBe(false);
    const s = prozedurSaetze(p);
    expect(s[0].text).toContain("3 von 4");
    expect(s.some((x) => x.grenze && x.text.includes("Nicht geprüft")), "il le dit").toBe(true);
  });

  it("les données sont figées : personne ne modifie une procédure en marchant dessus", () => {
    expect(Object.isFrozen(PROZEDUREN)).toBe(true);
    expect(Object.isFrozen(PROZEDUREN[0])).toBe(true);
    expect(Object.isFrozen(PROZEDUREN[0].schritte)).toBe(true);
    expect(Object.isFrozen(PROZEDUREN[0].schritte[0])).toBe(true);
  });
});
