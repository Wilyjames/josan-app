// V2-RECETTE (18.12.2026) — les cas de la grille §18 qui n'avaient AUCUN test nommé, rejoués sur les vrais moteurs V2.
// Données inventées (sites A/B/C, personnes P-…, factures RE-…), aucun nom réel. À lancer en TZ=UTC ET TZ=Europe/Berlin.
// Chaque `it` porte l'identifiant du cas : le script de rapport (../werkzeug/recette-bericht.mjs) l'y retrouve.
import { describe, it, expect } from "vitest";
import { berlinMinuten, schichtSegment, tagSegment, verdikt } from "../../kern/index.js";
import { personalPruefen, ZUSTAND } from "../../personal/motor.js";
import { personenLesen } from "../../personal/lesen/personenLesen.js";
import { zielSuche, UNTERBROCHEN } from "../../ziel/index.js";
import { zustand09, mandat09 } from "../../ziel/__tests__/_kapitel09.js";
import { quelleBewerten, antwortGilt, varianteNeuBerechnen, planBestaetigung, verlustFestgestellt, fristStand,
  dokumentDeckung, operationEinmal } from "../../zeit/index.js";
import { signalZustand, meinZwillingStand, dossiersBilden, ereignisseEinmal, signaleBilden } from "../../propagation/index.js";
import { rechnungenAbgleichen } from "../../gedaechtnis/index.js";

const JETZT = berlinMinuten("2026-12-15", "12:00");
const seg = (iso, von, bis) => { const s = schichtSegment(iso, von, bis); return { von: s.von, bis: s.bis }; };
const IMMER = [{ von: -1e9, bis: 1e9 }];
const GELESEN = { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen" };
const person = (id, fk = { SI: { gueltig: IMMER } }) => ({ typ: "person", id, verfuegbar: [], eigenschaften: { funktionen: fk, sperren: [], nein: [], unsicher: [], anzeige: id } });
const bedarf = (id, segment, anzahl = 1) => ({ engagementId: id, baustelle: id, segment, posten: [{ funktion: "SI", anzahl, pflicht: true }] });

describe("§3.4 · essai historique H1 (= R04 rejoué)", () => {
  it("H1 · R04 : frontière dimanche–lundi, même règle de repos qu'en semaine, y compris le dimanche du retour à l'heure d'hiver", () => {
    const paare = [["2026-12-13", "2026-12-14"], ["2026-12-15", "2026-12-16"], ["2026-10-25", "2026-10-26"], ["2026-03-29", "2026-03-30"]];
    const urteile = paare.map(([d1, d2]) => {
      const r = personalPruefen({ quellen: GELESEN, bedarfe: [bedarf("A", seg(d2, "06:00", "14:00"))], ressourcen: [person("P1")],
        zuteilungen: [{ ressourceId: "P1", engagementId: "ALT", segment: seg(d1, "14:00", "22:00"), rolle: "SI" }] });
      return [r.verdikte[0].zustand, r.verdikte[0].detail.teams[0].posten[0].kandidaten[0].text];
    });
    for (const u of urteile) expect(u).toEqual([ZUSTAND.NICHT_MOEGLICH, "weniger als 11 Std. Ruhe zur nächsten Schicht"]);
    // 11 Std. pile : admis des deux côtés de la frontière
    const ok = personalPruefen({ quellen: GELESEN, bedarfe: [bedarf("A", seg("2026-12-14", "09:00", "17:00"))], ressourcen: [person("P1")],
      zuteilungen: [{ ressourceId: "P1", engagementId: "ALT", segment: seg("2026-12-13", "14:00", "22:00"), rolle: "SI" }] });
    expect(ok.verdikte[0].zustand).toBe(ZUSTAND.BEREIT);
  });
});

describe("§18.2 · décisions, propagation", () => {
  it("R23 · une source expire ou cesse de publier : « veraltet » / « nicht gelesen », jamais bereit ; seule une preuve métier clôt", () => {
    const alt = quelleBewerten({ name: "Fahrzeuge", gelesen: true, stand: JETZT - 3 * 60, maxAlter: 60 }, JETZT);
    expect(alt).toMatchObject({ zustand: "veraltet", fuerVerdikt: "nicht gelesen" });
    const still = quelleBewerten({ name: "Unterkunft", gelesen: false }, JETZT);
    expect(still).toMatchObject({ zustand: "nicht gelesen", fuerVerdikt: "nicht gelesen", schluss: "Kein Schluss über den Rest möglich" });
    const v = verdikt({ engagementId: "A", segment: seg("2026-12-15", "22:00", "06:00"), domaene: "fahrzeug", zustand: "bereit",
      quellen: { Fahrzeuge: alt.fuerVerdikt, Unterkunft: still.fuerVerdikt, Wochenplan: "gelesen" } });
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.gruende.filter((g) => g.code === "QUELLE_NICHT_GELESEN").map((g) => g.quelle)).toEqual(["Fahrzeuge", "Unterkunft"]);
    // le silence d'une source ne résout rien : lu, repris, exécuté ≠ résultat vérifié
    for (const m of [{}, { gelesen: true }, { gelesen: true, uebernommen: true }, { gelesen: true, uebernommen: true, ausgefuehrt: true }]) expect(signalZustand(m)).not.toBe("ergebnis_geprueft");
    expect(signalZustand({ ausgefuehrt: true, ergebnisGeprueft: true })).toBe("ergebnis_geprueft");
    const offen = [{ an: { profil: "fuhrpark" }, handeln: "du", zustand: signalZustand({ gelesen: true, ausgefuehrt: true }) }];
    expect(meinZwillingStand(offen, "fuhrpark").eigene).toBe(1);
  });

  it("R25 · une facture couvre trois vacations, puis un avoir : imputations justifiées, avoir traité, aucun double encaissement", () => {
    const r = rechnungenAbgleichen({
      rechnungen: [{ id: "RE-1", betrag: 1200, positionen: [{ dienstId: "D1", betrag: 400 }, { dienstId: "D2", betrag: 400 }, { dienstId: "D3", betrag: 400 }] }],
      gutschriften: [{ id: "GS-1", rechnungId: "RE-1", betrag: 400, positionen: [{ dienstId: "D3", betrag: 400 }] }],
      zahlungen: [{ id: "Z-1", rechnungId: "RE-1", betrag: 800 }, { id: "Z-1", rechnungId: "RE-1", betrag: 800 }],
    });
    expect(r.dienste.map((d) => [d.dienstId, d.berechnet, d.gutgeschrieben, d.netto])).toEqual([["D1", 400, 0, 400], ["D2", 400, 0, 400], ["D3", 400, 400, 0]]);
    expect(r.dienste.every((d) => d.belege.every((b) => b.rechnungId === "RE-1"))).toBe(true);   // chaque imputation dit sa pièce
    expect(r.rechnungen[0]).toMatchObject({ brutto: 1200, gutschrift: 400, netto: 800, bezahlt: 800, offen: 0, ueberzahlung: 0 });
    expect(r.erloes).toBe(800);                                     // la retransmission du paiement ne compte pas deux fois
    expect(r.hinweise.map((h) => h.code)).toEqual(["ZAHLUNG_DOPPELT"]);
    // avoir sans ligne : jamais réparti au hasard ; un paiement au-delà du net n'est pas une recette
    const s = rechnungenAbgleichen({
      rechnungen: [{ id: "RE-2", positionen: [{ dienstId: "D4", betrag: 300 }, { dienstId: "D5", betrag: 300 }] }, { id: "RE-3", positionen: [{ dienstId: "D5", betrag: 300 }] }],
      gutschriften: [{ id: "GS-2", rechnungId: "RE-2", betrag: 100 }],
      zahlungen: [{ id: "Z-2", rechnungId: "RE-2", betrag: 600 }, { id: "Z-3", rechnungId: "RE-3", betrag: 300 }],
    });
    expect(s.dienste.map((d) => [d.dienstId, d.gutgeschrieben, d.netto])).toEqual([["D4", 0, 300], ["D5", 0, 300]]);   // D5 facturé deux fois : compté une fois
    expect(s.hinweise.map((h) => h.code).sort()).toEqual(["DIENST_DOPPELT_BERECHNET", "GUTSCHRIFT_NICHT_ZUGEORDNET", "UEBERZAHLUNG"]);
    expect(s.rechnungen.find((x) => x.rechnungId === "RE-2")).toMatchObject({ netto: 500, bezahlt: 600, ueberzahlung: 100, gutschriftOhneZuordnung: 100 });
    expect(s.erloes).toBe(800);                                     // 500 + 300, jamais 900
    // montant inconnu : « nicht gemessen », jamais 0
    const u = rechnungenAbgleichen({ rechnungen: [{ id: "RE-4", positionen: [{ dienstId: "D6" }] }], zahlungen: [{ id: "Z-4", rechnungId: "RE-4", betrag: 50 }] });
    expect(u.erloes).toBe(null);
    expect(u.text).toMatch(/^Erlös eingegangen: nicht gemessen/);
  });
});

describe("§18.3 · expérience et performance", () => {
  it("R27 · exécution inconnue, confirmations connues : confirmations montrées, source manquante qualifiée, aucune perte certaine", () => {
    const schichten = [{ stunden: 8, bestaetigt: true, beginn: JETZT - 600 }, { stunden: 8, bestaetigt: false, beginn: JETZT - 300 }, { stunden: 8, bestaetigt: true, beginn: JETZT + 600 }];
    const b = planBestaetigung(schichten, JETZT);
    expect([b.gesamt.zaehler.wert, b.gesamt.nenner.wert, b.gesamt.quote.text]).toEqual([16, 24, "66,7 %"]);
    expect(b.faellig.quote.text).toBe("50 %");
    expect(quelleBewerten({ name: "Durchführung", gelesen: false }, JETZT)).toMatchObject({ zustand: "nicht gelesen", fuerVerdikt: "nicht gelesen" });
    const verlust = verlustFestgestellt([{ stunden: 8, zustand: "unbekannt" }, { stunden: 8, zustand: "nicht_bestaetigt" }]);
    expect(verlust.stunden).toBe(0);
    expect(verlust.text).toBe("0 Std. endgültig verloren · 2 Fälle offen, nicht als Verlust gezählt");
  });

  it("R28 · quitter une période pendant son calcul puis ouvrir une autre semaine : aucun résultat tardif sous la nouvelle date", () => {
    const anfrage1 = { montag: "2026-12-14", anfrageId: "q-1" };
    const anfrage2 = { montag: "2026-12-21", anfrageId: "q-2" };
    const anzeigen = [];
    let ausgewaehlt = anfrage1;
    const ankunft = (antwort) => { if (antwortGilt(antwort, ausgewaehlt)) anzeigen.push(antwort); };
    ausgewaehlt = anfrage2;                                          // l'utilisateur change de semaine avant la réponse
    ankunft({ ...anfrage1, ergebnis: "KW 51" });                     // réponse tardive de l'ancienne période
    ankunft({ ...anfrage2, ergebnis: "KW 52" });
    expect(anzeigen.map((a) => a.ergebnis)).toEqual(["KW 52"]);
    // retour sur la même semaine, nouvelle demande : la réponse de la demande abandonnée ne s'affiche pas non plus
    ausgewaehlt = { montag: "2026-12-14", anfrageId: "q-3" };
    ankunft({ ...anfrage1, ergebnis: "KW 51 alt" });
    expect(anzeigen).toHaveLength(1);
    expect(antwortGilt(null, ausgewaehlt)).toBe(false);
    // une variante calculée sur une autre version des données est recalculée, l'originale gardée
    const v = { id: "var-1", basisVersion: "v1", posten: [{ id: "p1", wer: "P1" }] };
    const n = varianteNeuBerechnen(v, { version: "v2" }, () => ({ posten: [{ id: "p1", wer: "P2" }] }));
    expect([n.original.id, n.neu.eltern, n.betroffen]).toEqual(["var-1", "var-1", ["p1"]]);
  });

  it("R35 · navigateurs fermés pendant une échéance : l'étape non observable est signalée, aucun doublon à la reconnexion", () => {
    expect(fristStand({ faelligAm: JETZT - 60, beobachtbar: false, verantwortlich: "Einsatzleitung" }, JETZT))
      .toEqual({ stand: "zu_pruefen", ton: "neutral", text: "zu prüfen: Schritt nicht beobachtbar" });
    expect(fristStand({ faelligAm: JETZT - 60, verantwortlich: "Einsatzleitung" }, JETZT).stand).toBe("ueberfaellig");   // jamais « erledigt » par silence
    // reconnexion : les mêmes faits et la même opération renvoyés → un effet, un dossier, un signal par profil
    const e = { typ: "panne", objektRef: "fz|v1", engagementIds: ["A"], frist: JETZT + 120 };
    const vorher = ereignisseEinmal([{ ...e, kanal: "formular" }]);
    const nachher = ereignisseEinmal([{ ...e, kanal: "formular" }, { ...e, kanal: "formular" }]);
    expect(nachher.map((x) => x.id)).toEqual(vorher.map((x) => x.id));
    expect(nachher[0].meldungen).toBe(2);
    const bauen = (roh) => dossiersBilden({ ereignisse: roh, zuteilungen: [{ ressourceId: "V1", engagementId: "A" }], ressourceVon: { "fz|v1": "V1" }, segmenteJeEngagement: { A: [seg("2026-12-15", "22:00", "06:00")] } }).dossiers;
    const d1 = bauen([{ ...e, kanal: "formular" }]), d2 = bauen([{ ...e, kanal: "formular" }, { ...e, kanal: "formular" }]);
    expect(d2.map((d) => d.id)).toEqual(d1.map((d) => d.id));
    const s1 = signaleBilden(d1, { jetzt: JETZT }), s2 = signaleBilden(d2, { jetzt: JETZT });
    expect(s2.map((s) => s.id)).toEqual(s1.map((s) => s.id));
    const ops = [{ anfrageSchluessel: "k-1", id: "op-1" }, { anfrageSchluessel: "k-1", id: "op-1" }];
    expect(operationEinmal(ops)).toMatchObject({ doppelt: 1 });
    expect(operationEinmal(ops).wirkungen).toHaveLength(1);
  });

  it("R36 · recherche longue interrompue : meilleure variante dite « bisher », aucune fausse preuve d'impossibilité", () => {
    const voll = zielSuche(mandat09(), zustand09());
    expect(voll.vollstaendig).toBe(true);
    expect(voll.hinweise).not.toContain(UNTERBROCHEN);
    const kurz = zielSuche(mandat09(), zustand09(), { limitJeTeilmenge: 1 });
    expect(kurz.vollstaendig).toBe(false);
    expect(kurz.hinweise).toContain(UNTERBROCHEN);
    expect(kurz.satz).toMatch(/^A und B bleiben geschützt\. Beste bisher geprüfte Variante \(Suche nicht vollständig\)/);
    expect(kurz.varianten.every((v) => v.zustand !== "bereit")).toBe(true);
    // sans la location V-L, la recherche complète PROUVE le maximum ; coupée, elle ne prouve rien
    const ohneVL = () => { const z = zustand09(); return { ...z, ressourcen: z.ressourcen.filter((r) => r.id !== "V-L") }; };
    const beweis = zielSuche(mandat09(), ohneVL());
    expect(beweis.satz).toMatch(/Der neue Auftrag ist so nicht haltbar\. Höchstens 32 Std\. von 48 Std\. nachgewiesen\.$/);
    const abgebrochen = zielSuche(mandat09(), ohneVL(), { limitJeTeilmenge: 1 });
    expect(abgebrochen.vollstaendig).toBe(false);
    expect(abgebrochen.satz).not.toMatch(/nicht haltbar|Höchstens/);
    expect(abgebrochen.satz).toMatch(/Unmöglichkeit nicht bewiesen/);
    expect(abgebrochen.maximum.text).toMatch(/^Bisher .* nachgewiesen; Suche nicht vollständig, mehr ist möglich\.$/);
  });
});

describe("§18.4 · cas du 15.12", () => {
  const TAGE = ["2026-12-14"];
  const richter = (lagen) => ({
    abwesenheitAm: () => null, schulungAm: () => null,
    qualifikationFuer: (q, n, c, d, maId) => lagen[maId].alt,
    scheinLage: (q, ma, maId) => lagen[maId].neu,
    maPlanbar: (docs, t, c, d, sd, { maId }) => lagen[maId].planbar,
    nurNichtGeprueft: (u) => !!u && Array.isArray(u.gruende) && u.gruende.every((g) => g.nichtGeprueft),
  });
  // P1 dossier vérifié ; P2 titre expiré sans remplacement ; P3 preuve non lue ; P4 contrôle en attente
  const LAGEN = {
    P1: { alt: "ja", neu: "ja", planbar: { planbar: true } },
    P2: { alt: "abgelaufen", neu: "abgelaufen", planbar: { planbar: true } },
    P3: { alt: "ja", neu: "ungelesen", planbar: { planbar: true } },
    P4: { alt: "ja", neu: "ja", planbar: { planbar: false, gruende: [{ nichtGeprueft: true }] } },
  };
  const lauf = (wer, abdeckungAn) => {
    const { ressourcen, quellen } = personenLesen({ mitarbeiter: wer.map((id) => ({ id, name: id })), qualis: [], antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
      verf: Object.fromEntries(wer.map((id) => [id, { "2026-12-14": "ja" }])), tage: TAGE, funktionen: ["SI"], richter: richter(LAGEN), abdeckungAn });
    return personalPruefen({ bedarfe: [bedarf("A", seg("2026-12-14", "08:00", "16:00"), wer.length > 1 ? 2 : 1)], ressourcen, quellen: { ...quellen, Wochenplan: "gelesen" } }).verdikte[0];
  };
  it("R50 · dossier vérifié, titre expiré, preuve non lue, contrôle en attente : sous correctif, aucun candidat incertain ne rend prêt ; écarts AN/AUS tracés", () => {
    const an = Object.fromEntries(Object.keys(LAGEN).map((p) => [p, lauf([p], true).zustand]));
    expect(an).toEqual({ P1: "bereit", P2: "nicht_moeglich", P3: "zu_bestaetigen", P4: "zu_bestaetigen" });
    const aus = Object.fromEntries(Object.keys(LAGEN).map((p) => [p, lauf([p], false).zustand]));
    expect(aus).toEqual({ P1: "bereit", P2: "nicht_moeglich", P3: "bereit", P4: "nicht_moeglich" });   // l'état historique, tracé
    const unterschiede = Object.keys(LAGEN).filter((p) => an[p] !== aus[p]);
    expect(unterschiede).toEqual(["P3", "P4"]);
    // exclusion justifiée : le titre expiré dit pourquoi ; un candidat incertain + un sûr : toujours pas « bereit »
    const p2 = lauf(["P2"], true);
    expect(JSON.stringify(p2.detail)).toMatch(/Nachweis für SI ist zur Schicht nicht mehr gültig/);
    expect(lauf(["P1", "P3"], true).zustand).toBe("zu_bestaetigen");
    expect(lauf(["P1", "P4"], true).zustand).toBe("zu_bestaetigen");
  });

  it("R53 · 43 journées sur 176, la journée en cours comprise, 356 points partagés : 24 %, 133 ouvertes, dues séparées ; file commune indépendante", () => {
    const heute = "2026-12-15";
    const tage = Array.from({ length: 176 }, (_, i) => {
      const t = new Date(Date.UTC(2026, 11, 15) - (175 - i) * 864e5).toISOString().slice(0, 10);
      return { tag: t, bestimmbar: i >= 133 };                      // les 43 dernières renseignées, dont aujourd'hui
    });
    expect(tage[175]).toEqual({ tag: heute, bestimmbar: true });
    const k = dokumentDeckung(tage);
    expect([k.zaehler.wert, k.nenner.wert, Math.round(k.quote.wert), k.quote.text]).toEqual([43, 176, 24, "24,4 %"]);
    const offen = tage.filter((t) => !t.bestimmbar);
    expect(offen).toHaveLength(133);
    // « dues » : l'échéance d'une journée = son lendemain 12 h ; on compte ce qui est déjà dû et ce qui ne l'est pas encore
    const jetzt = berlinMinuten(heute, "12:00");
    const frist = (iso) => tagSegment(iso).bis + 12 * 60;
    const staende = offen.map((t) => fristStand({ faelligAm: frist(t.tag), verantwortlich: "Bauleitung" }, jetzt).stand);
    expect(staende.every((s) => s === "ueberfaellig")).toBe(true);
    const mitHeuteOffen = [...offen.slice(1), { tag: heute }].map((t) => fristStand({ faelligAm: frist(t.tag) }, jetzt).stand);
    expect(mitHeuteOffen.filter((s) => s === "wartet")).toHaveLength(1);   // la journée en cours n'est pas encore due
    // conclusion personnelle : aucune tâche due ; la file commune (356) est dite à part et ne la change pas
    const gemeinsam = Array.from({ length: 356 }, () => ({ an: { profil: "gemeinsam" }, handeln: "gemeinsam", zustand: "neu" }));
    const ich = meinZwillingStand(gemeinsam, "bauleitung");
    expect(ich).toEqual(meinZwillingStand([], "bauleitung"));
    expect(ich.text).toBe("Keine eigene Aufgabe offen");
    expect(gemeinsam.filter((s) => s.an.profil === "gemeinsam")).toHaveLength(356);
    expect(ich.text).not.toMatch(/alles|erledigt|fertig/i);
  });
});
