// ============================================================
//  n°201 — LA NOTE DITE « OBJECTIVE » N'ÉTAIT JAMAIS CALCULÉE
//
//  Wortlaut 19.07 (autorité, cité mot pour mot) :
//    « Note de fiabilité objective en complément de la note manuelle :
//      taux de réponse dans les délais, ponctualité des LN et Belege —
//      CALCULÉE AUTOMATIQUEMENT, incontestable. »
//
//  MESURE D'ORIGINE (production, 17.08) : NOTEN-ÜBERSICHT affichait
//  `OBJEKTIV: —` pour les trois comptes, et `state:notation` v23 ne
//  contenait que 4 événements, tous `manuell`. Amont, dans la MÊME app :
//  `Bestätigungen` KW 34 ne listait que `T14-MA-C` comme non-confirmant —
//  donc la maison SAVAIT qui avait répondu, et n'en faisait rien.
//
//  FAMILLE (iii) — déclencheur manquant : `bestaetigungs_quote` figure dans
//  BEWERTUNG_QUELLE, dans AUTO_QUELLEN, dans `aktiv` et dans les libellés,
//  mais son seul auteur est le semeur de démo.
//
//  CE QUI A ÉTÉ CHOISI, ET CE QUI A ÉTÉ REFUSÉ. Booker des événements aurait
//  exigé un barème (« tardif = −N ») ; or `logic.js` porte la décision du
//  08.08 : « ce qu'un manquement coûte est une décision d'entreprise ». Le
//  chemin retenu CALCULE depuis les quotas vivants : aucun barème, aucune
//  écriture, rien de posé sur personne.
// ============================================================
import { wKey } from "../../bestaetigung/logic.js"; // n°345
import { describe, it, expect } from "vitest";
import { antwortQuote, objektiveNoteAusQuoten, AUTO_QUELLEN } from "../logic.js";
// Les VRAIS voisins — pas des doublures. C'est entre eux que vivait le défaut.
import { alleSchichtenVon, offeneVon, wochenStatus, sKey } from "../../bestaetigung/index.js";
import { emptyBlock } from "../../../lib/woche.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

// ------------------------------------------------------------
//  ① UNIT — la règle du module, seule, par sa surface exportée
// ------------------------------------------------------------
describe("n201 ① le taux de réponse, seul", () => {
  it("compte ce à quoi on a répondu, pas ce qu'on a accepté", () => {
    expect(antwortQuote({ gesamt: 4, ohneAntwort: 0 })).toBe(100);
    expect(antwortQuote({ gesamt: 4, ohneAntwort: 1 })).toBe(75);
    expect(antwortQuote({ gesamt: 4, ohneAntwort: 4 })).toBe(0);
  });

  it("UN REFUS MOTIVÉ EST UNE RÉPONSE — il ne fait pas baisser le taux", () => {
    // L'app exige un motif pour refuser (décision 09.08). Compter ce refus
    // comme un manquement transformerait un droit en faute. Le refus n'entre
    // JAMAIS dans `ohneAntwort` : seul le silence y entre.
    const silencieux = antwortQuote({ gesamt: 3, ohneAntwort: 1 });
    const refusant = antwortQuote({ gesamt: 3, ohneAntwort: 0 });
    expect(refusant, "trois réponses dont un refus = 100 %").toBe(100);
    expect(silencieux, "un silence sur trois = 67 %").toBe(67);
    expect(refusant).toBeGreaterThan(silencieux);
  });

  it("« aucune Schicht » n'est pas « 0 % » — une note vide se dit", () => {
    expect(antwortQuote({ gesamt: 0, ohneAntwort: 0 })).toBeNull();
    expect(antwortQuote({})).toBeNull();
    expect(antwortQuote()).toBeNull();
  });

  it("ne rend jamais un taux hors de 0–100, même sur une entrée absurde", () => {
    expect(antwortQuote({ gesamt: 2, ohneAntwort: 99 })).toBe(0);
    expect(antwortQuote({ gesamt: 2, ohneAntwort: -5 })).toBe(100);
    expect(antwortQuote({ gesamt: 3, ohneAntwort: "x" })).toBe(100);
  });

  it("une composante absente ne compte pas pour zéro : elle ne compte pas", () => {
    // Sans cette règle, une personne sans check-in verrait sa note objective
    // divisée par deux — punie pour une mesure qui n'existe pas.
    const seul = objektiveNoteAusQuoten({ bestaetigtQuote: 80 });
    expect(seul.wert).toBe(80);
    expect(seul.komponenten).toHaveLength(1);
    const deux = objektiveNoteAusQuoten({ bestaetigtQuote: 80, puenktlichkeitQuote: 100 });
    expect(deux.wert).toBe(90);
    expect(objektiveNoteAusQuoten({}).wert).toBeNull();
  });

  it("la quote de confirmation reste une composante OBJECTIVE déclarée", () => {
    expect(AUTO_QUELLEN).toContain("bestaetigungs_quote");
  });
});

// ------------------------------------------------------------
//  ② KETTE — le plan, ses réponses, et la note. Les vrais voisins.
//     caller -> module : le plan de la semaine produit les comptes ;
//     module -> consumer : la note atterrit dans objektiveNoteAusQuoten.
// ------------------------------------------------------------
function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "P-TEST-N201";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b.pers = [mkPers(), mkPers()];
  // ANNA : trois Schichten. BEN : une seule.
  for (const t of [0, 1, 2])
    b.pers[0].perDay[t] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}

// Le magasin de réponses, écrit comme l'app l'écrit : conf2[weekTag_name].
const conf2Mit = (week, name, parSchicht) => ({
  [wKey(week.tag, name)]: { // n°345
    ts: new Date(2026, 6, 14).toISOString(),
    schichten: Object.fromEntries(Object.entries(parSchicht)
      .map(([k, st]) => [k, { st, ts: new Date(2026, 6, 14).toISOString(), quelle: "app" }])),
  },
});

const quoteVon = (week, name, conf2) => {
  const statusMap = wochenStatus(week, {}, conf2);
  const gesamt = alleSchichtenVon(week, name).length;
  const stumm = offeneVon(week, name, statusMap).length;
  return { gesamt, stumm, quote: antwortQuote({ gesamt, ohneAntwort: stumm }) };
};

describe("n201 ② la chaîne réelle : plan -> réponses -> note", () => {
  it("caller -> module : le plan livre le DÉNOMINATEUR, et il est par personne", () => {
    const w = mkWeek();
    // Le dénominateur vient du plan, pas du magasin des réponses. C'est ce
    // qui empêche un taux flatteur calculé sur les seules Schichten touchées.
    expect(alleSchichtenVon(w, "Anna")).toHaveLength(3);
    expect(alleSchichtenVon(w, "Ben")).toHaveLength(1);
    expect(alleSchichtenVon(w, "Personne-Inconnue")).toHaveLength(0);
  });

  it("SANS AUCUNE RÉPONSE, le silence complet donne 0 % — pas « — »", () => {
    const w = mkWeek();
    const a = quoteVon(w, "Anna", {});
    expect(a.gesamt).toBe(3);
    expect(a.stumm, "rien n'a été répondu").toBe(3);
    expect(a.quote).toBe(0);
  });

  it("LE DIFFÉRENTIEL : deux personnes, même semaine, deux taux distincts", () => {
    const w = mkWeek();
    const cles = alleSchichtenVon(w, "Anna").map((s) => s.schichtKey);
    // Anna répond aux trois : deux confirmations et UN REFUS.
    const conf2 = {
      ...conf2Mit(w, "Anna", { [cles[0]]: "bestaetigt", [cles[1]]: "bestaetigt", [cles[2]]: "abgelehnt" }),
      // Ben ne répond pas du tout.
    };
    const anna = quoteVon(w, "Anna", conf2);
    const ben = quoteVon(w, "Ben", conf2);
    expect(anna.quote, "trois réponses sur trois, refus compris").toBe(100);
    expect(ben.quote, "aucune réponse sur une").toBe(0);
    expect(anna.quote).not.toBe(ben.quote);
  });

  it("le SILENCE fait seul baisser le taux — mesure différentielle (P5)", () => {
    const w = mkWeek();
    const cles = alleSchichtenVon(w, "Anna").map((s) => s.schichtKey);
    const avant = quoteVon(w, "Anna",
      conf2Mit(w, "Anna", { [cles[0]]: "bestaetigt", [cles[1]]: "bestaetigt" }));
    const apres = quoteVon(w, "Anna",
      conf2Mit(w, "Anna", { [cles[0]]: "bestaetigt", [cles[1]]: "bestaetigt", [cles[2]]: "abgelehnt" }));
    // On bascule LA MÊME Schicht de « pas répondu » à « refusé » : le taux
    // monte. Un refus est une réponse, et la chaîne entière le respecte.
    expect(avant.quote).toBe(67);
    expect(apres.quote).toBe(100);
  });

  it("module -> consumer : le taux atterrit DANS la note objective affichée", () => {
    const w = mkWeek();
    const cles = alleSchichtenVon(w, "Anna").map((s) => s.schichtKey);
    const { quote } = quoteVon(w, "Anna",
      conf2Mit(w, "Anna", { [cles[0]]: "bestaetigt", [cles[1]]: "bestaetigt" }));
    const note = objektiveNoteAusQuoten({ bestaetigtQuote: quote });
    // Les deux bouts portent LE MÊME nombre (P8) : ce que le plan a dit,
    // et ce que l'écran montre.
    expect(quote).toBe(67);
    expect(note.wert).toBe(67);
    expect(note.komponenten[0].key).toBe("bestaetigt");
  });

  it("LE PIÈGE DES CLÉS : le plan se lit par NOM, la notation par ID", () => {
    // Payé au n°196. Interroger le plan avec un id de Mitarbeiter rend zéro
    // Schicht — donc un « — » qui ressemble à une réponse honnête.
    const w = mkWeek();
    expect(alleSchichtenVon(w, "Anna")).toHaveLength(3);
    expect(alleSchichtenVon(w, "anna-id-42"), "un id ne trouve rien dans le plan").toHaveLength(0);
    expect(antwortQuote({ gesamt: 0, ohneAntwort: 0 }),
      "et zéro Schicht se dit « — », jamais « 0 % »").toBeNull();
  });

  it("une semaine absente ne fabrique aucune note", () => {
    expect(antwortQuote({ gesamt: 0, ohneAntwort: 0 })).toBeNull();
    expect(objektiveNoteAusQuoten({ bestaetigtQuote: null }).wert).toBeNull();
  });

  it("sKey reste la clé partagée entre le plan et le magasin des réponses", () => {
    const w = mkWeek();
    const s = alleSchichtenVon(w, "Anna")[0];
    expect(s.schichtKey).toMatch(/^b\d+:t\d+:p\d+$/);
    expect(typeof sKey).toBe("function");
  });
});
