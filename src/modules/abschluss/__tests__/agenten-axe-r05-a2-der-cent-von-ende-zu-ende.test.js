// ============================================================
//  R05 · BATTERIE V10, RUBRIQUES A2 (un chiffre suivi de bout en bout),
//  A11 (l'argent) et A13 (la trace) — JOUÉES EN MACHINE LE 03.09.2026.
//
//  CE QUE LE DOSSIER DEMANDE (R05.md, III) :
//   · A2 « Le montant d'un mois AVANT clôture, APRÈS clôture, APRÈS
//     réouverture : le même, au centime, sauf correction tracée. »
//   · A11 « Le verrou protège l'argent : rien ne bouge dans un mois clos, et
//     la réouverture dit qui et pourquoi. »
//   · A13 « Chaque pose, chaque réouverture : qui, quand, pourquoi ;
//     l'historique des verrous se lit. »
//
//  LE CHIFFRE SUIVI : 709,29 € (le brut d'août, l'étalon du n°231/n°240). On
//  le suit depuis le calcul de paie jusqu'à la ligne DATEV qui sort de la
//  maison, en passant par la photo, la réouverture et la re-clôture.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";
import {
  schnappschuss, abweichungZumSchnappschuss, abschlussVermerk,
  vermerkFelder, VERMERK_SPALTEN,
} from "../logic.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";

const MONAT = "2026-08";
const lohnRes = (brutto, auszahlung = null) => ({
  rows: [{ maId: "m1", name: "Anna", netMin: 6000, brutto, auszahlung }],
  summe: {
    mitarbeiter: 1, count: 10, netMin: 6000, grund: brutto - 200,
    zuschlagSum: 200, brutto, bruttoGerundet: Math.round(brutto),
    ...(auszahlung != null ? { abzuege: Math.round((brutto - auszahlung) * 100) / 100, auszahlung } : {}),
  },
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  A2 · LE CHIFFRE DE BOUT EN BOUT
// ------------------------------------------------------------
describe("R05 A2 — 709,29 EUR : avant, après, après réouverture, au centime", () => {
  it("le même centime aux CINQ stations : calcul → photo → mois clos → mois rouvert → mois refermé", async () => {
    const res = lohnRes(709.29, 659.11);
    // ① AVANT — le calcul
    expect(res.summe.brutto).toBe(709.29);
    const foto = schnappschuss({ monat: MONAT, lohnRes: res });
    // ② LA PHOTO — l'exact, jamais l'arrondi (Q49)
    expect(foto.lohn.brutto).toBe(709.29);
    expect(foto.lohn.auszahlung).toBe(659.11);
    // ③ APRÈS CLÔTURE — le dépôt fige ce qu'on lui apporte, sans y toucher
    const a = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin", schnappschuss: foto });
    expect(a.schnappschuss.lohn.brutto).toBe(709.29);
    expect(abweichungZumSchnappschuss(a.schnappschuss, res).differenz, "rien n'a bougé").toBe(0);
    // ④ APRÈS RÉOUVERTURE — la photo survit
    const b = await abschlussRepository.oeffnen({ monat: MONAT, grund: "Abzug korrigiert", rolle: "lohn", akteur: "Lohnbüro" });
    expect(b.schnappschuss.lohn.brutto).toBe(709.29);
    // ⑤ APRÈS RE-CLÔTURE SANS PHOTO — elle survit encore (correctif du 02.09)
    const c = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin" });
    expect(c.schnappschuss.lohn.brutto).toBe(709.29);
    expect(c.schnappschuss.lohn.auszahlung).toBe(659.11);
  });

  it("la correction TRACÉE se voit au centime : 50,62 EUR d'écart nommés, pas avalés", async () => {
    const foto = schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) });
    const rec = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin", schnappschuss: foto });
    // Quelqu'un corrige une Schicht d'août en septembre : 759,91 aujourd'hui.
    const heute = lohnRes(759.91);
    const abw = abweichungZumSchnappschuss(rec.schnappschuss, heute);
    expect(abw).toMatchObject({ damals: 709.29, jetzt: 759.91, differenz: 50.62, auffaellig: true });
    // Le fichier qui SORT de la maison le dit — ni plus ni moins que l'écran.
    expect(vermerkFelder(abschlussVermerk(rec, heute))).toBe("geschlossen;709.29;+50.62;;");
    expect(VERMERK_SPALTEN.split(";").length, "cinq colonnes, cinq champs").toBe(5);
  });

  it("le chiffre PAR HOMME suit aussi : la photo porte la ligne de chacun (Q15)", async () => {
    const res = lohnRes(709.29, 659.11);
    const foto = schnappschuss({ monat: MONAT, lohnRes: res });
    expect(foto.lohn.jeMitarbeiter).toEqual([
      { maId: "m1", name: "Anna", netMin: 6000, brutto: 709.29, abzuege: null, auszahlung: 659.11 },
    ]);
    const rec = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin", schnappschuss: foto });
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "g", rolle: "master", akteur: "L" });
    const apres = await abschlussRepository.fuerMonat(MONAT);
    expect(apres.schnappschuss.lohn.jeMitarbeiter[0].brutto, "la ligne de l'homme survit à la levée").toBe(709.29);
    void rec;
  });

  it("un mois ROUVERT ne prétend plus d'écart — le fichier dit ce que l'écran dit (n°231)", async () => {
    const foto = schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) });
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin", schnappschuss: foto });
    const b = await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur", rolle: "master", akteur: "L" });
    expect(vermerkFelder(abschlussVermerk(b, lohnRes(759.91)))).toBe("offen;;;;");
  });
});

// ------------------------------------------------------------
//  A11 · L'ARGENT — rien ne bouge dans un mois clos
// ------------------------------------------------------------
describe("R05 A11 — le verrou protège l'argent", () => {
  it("un mois clos ne se re-photographie pas en douce : la seconde pose est refusée", async () => {
    const rec = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) }) });
    expect(rec.schnappschuss.lohn.brutto).toBe(709.29);
    await expect(abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(1.0) }) }))
      .rejects.toThrow("Monat ist bereits geschlossen");
    expect((await abschlussRepository.fuerMonat(MONAT)).schnappschuss.lohn.brutto, "l'argent figé n'a pas bougé").toBe(709.29);
  });

  it("un brut ABSENT reste INCONNU, jamais zéro — et l'écart refuse de se calculer contre lui", () => {
    const nu = schnappschuss({ monat: MONAT });
    expect(nu.lohn.brutto, "0,00 EUR figé serait un mensonge qui ne se corrige plus").toBeNull();
    const abw = abweichungZumSchnappschuss(nu, lohnRes(709.29));
    expect(abw.damals).toBeNull();
    expect(abw.differenz, "on n'annonce pas 709,29 EUR de mouvement sur un mois jamais calculé").toBe(0);
    expect(abw.auffaellig).toBe(false);
  });

  it("un montant ILLISIBLE (virgule allemande) sort VIDE du fichier, pas à 0,00", () => {
    const v = { status: "geschlossen", damals: "709,29", jetzt: null, differenz: null,
      auszahlungDamals: null, auszahlungJetzt: null, auszahlungDifferenz: null, auffaellig: false };
    expect(vermerkFelder(v)).toBe("geschlossen;;;;");
  });

  it("l'ARRONDI est symétrique : une perte s'arrondit comme un gain (étalon n°231)", () => {
    const f = (x) => vermerkFelder({ status: "geschlossen", damals: x, differenz: null,
      auszahlungDamals: null, auszahlungDifferenz: null });
    expect(f(0.125)).toBe("geschlossen;0.13;;;");
    expect(f(-0.125), "le mois déficitaire s'écarte du toFixed de l'écran si l'arrondi penche").toBe("geschlossen;-0.13;;;");
  });

  it("un Abzug déplacé APRÈS la clôture bouge le VERSÉ sans bouger le brut — et se voit (n°240)", async () => {
    const foto = schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29, 659.11) });
    const rec = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin", schnappschuss: foto });
    const heute = lohnRes(709.29, 609.11);   // même brut, 50 EUR de retenue en plus
    const abw = abweichungZumSchnappschuss(rec.schnappschuss, heute);
    expect(abw.differenz, "le brut n'a pas bougé").toBe(0);
    expect(abw.auszahlungDifferenz).toBe(-50);
    expect(abw.auffaellig, "« unverändert » serait le silence exact que le n°231 interdit").toBe(true);
    // Le « + » ne s'écrit que sur un mouvement RÉEL : un zéro n'est ni un
    // gain ni une perte, et le versé, lui, porte son signe.
    expect(vermerkFelder(abschlussVermerk(rec, heute))).toBe("geschlossen;709.29;0.00;659.11;-50.00");
  });
});

// ------------------------------------------------------------
//  A13 · LA TRACE — qui, quand, pourquoi
// ------------------------------------------------------------
describe("R05 A13 — l'historique des verrous se lit", () => {
  it("les TROIS gestes (fermer, rouvrir, refermer) existent au Verlauf UNIVERSEL", async () => {
    // L'écran passe le LIBELLÉ DU PROFIL comme akteur (Q30, MonatsAbschluss
    // .jsx:41) — pas un nom de personne. On joue le geste tel qu'il arrive
    // vraiment, et on mesure ce que la trace en fait.
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "chefin", akteur: "Geschäftsführung" });
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Abzug korrigiert", rolle: "lohn", akteur: "Lohnbuchhaltung" });
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "chefin", akteur: "Geschäftsführung" });
    const v = (await verlaufListe("lohn")).filter((e) => e.ref === MONAT).reverse();
    expect(v.map((e) => e.aktion)).toEqual([
      "lohn_monat_geschlossen", "lohn_monat_wieder_geoeffnet", "lohn_monat_geschlossen",
    ]);
    // QUI — n°159 : un mot de PROFIL ne se fait pas passer pour une personne.
    // Il rejoint sa vraie colonne, `rolle` ; la colonne `akteur` ne ment pas.
    expect(v[0].rolle).toBe("Geschäftsführung");
    expect(v[1].rolle).toBe("Lohnbuchhaltung");
    expect(v[0].akteur, "aucune session ouverte ici : la personne est inconnue, pas inventée").toBe("System");
    // POURQUOI, QUAND
    expect(v[1].grund).toBe("Abzug korrigiert");
    expect(v.every((e) => typeof e.ts === "string" && e.ts.length > 10)).toBe(true);
    // L'ÉTAT AVANT ET APRÈS, nommé
    expect(v[0]).toMatchObject({ vorher: "offen", nachher: "geschlossen" });
    expect(v[1]).toMatchObject({ vorher: "geschlossen", nachher: "offen" });
    expect(v[2]).toMatchObject({ vorher: "offen", nachher: "geschlossen" });
  });

  it("avec une session ouverte, le QUI est bien la PERSONNE — et le profil garde sa colonne", async () => {
    setVerlaufAkteur({ name: "Sandra Josan", rolle: "chefin" });
    try {
      await abschlussRepository.schliessen({ monat: MONAT, rolle: "chefin", akteur: "Geschäftsführung" });
      const e = (await verlaufListe("lohn"))[0];
      expect(e.akteur).toBe("Sandra Josan");
      // Le profil DE LA SESSION prime sur le libellé passé par l'écran : la
      // trace nomme la personne et son profil réel, jamais deux fois le rôle.
      expect(e.rolle).toBe("chefin");
    } finally { setVerlaufAkteur(null); }
  });

  it("une clôture FORCÉE dit qu'elle l'était, et ce qu'elle a laissé derrière", async () => {
    const foto = schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29),
      pruefung: { offenGesamt: 4 } });
    const rec = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin",
      schnappschuss: foto, erzwungen: true, notiz: "Steuerberater wartet" });
    expect(rec.erzwungen).toBe(true);
    const e = (await verlaufListe("lohn"))[0];
    expect(e.details).toMatchObject({ erzwungen: true, offenBeimSchliessen: 4 });
    expect(e.grund).toBe("Steuerberater wartet");
  });

  it("le journal LOCAL et le Verlauf universel racontent la même chose, dans le même ordre", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin" });
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "g", rolle: "master", akteur: "Lohn" });
    const rec = await abschlussRepository.fuerMonat(MONAT);
    const local = rec.verlauf.map((x) => x.aktion);
    const global = (await verlaufListe("lohn")).filter((e) => e.ref === MONAT).reverse()
      .map((e) => e.aktion.replace("lohn_monat_wieder_geoeffnet", "geoeffnet").replace("lohn_monat_geschlossen", "geschlossen"));
    expect(local).toEqual(global);
    expect(rec.verlauf.every((x) => x.id && x.ts), "chaque ligne locale est identifiée et datée").toBe(true);
  });

  it("un REFUS ne trace pas — le journal ne se remplit pas de gestes qui n'ont pas eu lieu", async () => {
    await expect(abschlussRepository.schliessen({ monat: MONAT, rolle: "material", akteur: "Lager" })).rejects.toThrow();
    await expect(abschlussRepository.schliessen({ monat: "2026-13", rolle: "master", akteur: "C" })).rejects.toThrow();
    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "g", rolle: "master", akteur: "C" })).rejects.toThrow();
    expect((await verlaufListe("lohn")).length).toBe(0);
  });
});
