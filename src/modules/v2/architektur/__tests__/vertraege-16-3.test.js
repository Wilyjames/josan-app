// V2 · C2-ARCHI (Los 11) · concept 16.3 : les huit contrats de données, vérifiés sur la SORTIE RÉELLE du moteur qui
// produit chaque ensemble (les formes et leurs validateurs sont déjà prouvés par zeit/__tests__/zeit.test.js §16.3 :
// non refait ici). Noms d'attributs natifs des moteurs (concept : « réutiliser les attributs natifs »).
// Données fictives, aucun nom réel, aucune écriture. TZ=UTC et TZ=Europe/Berlin donnent le même résultat.
import { describe, it, expect, beforeEach } from "vitest";
import { zeileAlsFakten, wertZumZeitpunkt } from "../../gedaechtnis/nachspielen.js";
import { beziehung, neuesteJeId, giltAm } from "../../dossier/beziehung.js";
import { graphBauen } from "../../dossier/graph.js";
import { volumenGetrennt } from "../../modell/auftrag.js";
import { zuteilen } from "../../ressourcen/zuteilung.js";
import { gesamtPruefen, variante } from "../../szenario/gesamt.js";
import { welt09 } from "../../szenario/__tests__/_welt09.js";
import { dossierOeffnen, operationPlanen, antwortEmpfangen } from "../../dossier/entscheidung.js";
import { einmalJeSchluessel } from "../../gedaechtnis/beweis.js";
import { messwert, messText } from "../../l0/messung.js";
import { messungErgaenzen, pruefeOperation, operationEinmal } from "../../zeit/vertraege.js";
import { zuteilungKonflikte } from "../../kern/vertrag.js";
import { grosseWelt } from "../../anschluss/mess/grosseWelt.js";
import { rechnenSchrittweise } from "../../anschluss/rechnen.js";
import { _laufLeeren } from "../../anschluss/echt.js";

const sofort = () => Promise.resolve();

describe("concept 16.3 · Fait : une correction renvoie à la valeur remplacée (gedaechtnis/nachspielen)", () => {
  const zeile = { montag: "2026-12-14", glied: "geleistet", stunden: 42, geschrieben_am: "2026-12-14T18:00:00Z" };
  const korr = [{ am: "2026-12-16T09:00:00Z", vorher: 40, nachher: 42, grund: "Nachtrag" }];
  it("le fait corrigé pointe sur le fait d'origine ; l'origine reste dans la liste", () => {
    const z = zeileAlsFakten(zeile, korr);
    expect(z.fakten).toHaveLength(2);
    const [orig, neu] = z.fakten;
    expect(neu.ersetzt).toBe(orig.id);
    expect(z.original.wert).toBe(40);
    expect(z.widerspruch).toBe(false);
  });
  it("lu à l'instant d'avant la correction : l'ancienne valeur ; après : la nouvelle", () => {
    expect(wertZumZeitpunkt(zeile, korr, "2026-12-15T12:00:00Z")).toMatchObject({ bekannt: true, damals: 40, heute: 42, geaendert: true });
    expect(wertZumZeitpunkt(zeile, korr, "2026-12-17T12:00:00Z")).toMatchObject({ bekannt: true, damals: 42 });
  });
});

describe("concept 16.3 · Relation : périmée ne justifie rien ; nouvelle version remplace sans effacer (dossier/beziehung)", () => {
  const basis = { von: { art: "person", id: "P1" }, nach: { art: "posten", id: "Ost|SI" }, typ: "besetzt", segment: { von: 1000, bis: 2000 }, quelle: "plan" };
  it("hors de sa période, la relation ne vaut pas", () => {
    const b = beziehung({ ...basis, version: "1", gelesenAm: 900 });
    expect(giltAm(b, 1500)).toBe(true);
    expect(giltAm(b, 2000)).toBe(false);
    expect(giltAm(b, 999)).toBe(false);
  });
  it("même relation relue en version 2 : une seule active, la version 1 rendue dans `ersetzt`", () => {
    const v1 = beziehung({ ...basis, version: "1", gelesenAm: 900 });
    const v2 = beziehung({ ...basis, version: "2", gelesenAm: 950 });
    expect(v1.id).toBe(v2.id);
    const r = neuesteJeId([v2, v1]);
    expect(r.beziehungen).toEqual([v2]);
    expect(r.ersetzt).toEqual([v1]);
    expect(graphBauen([v1, v2]).ersetzt).toEqual([v1]);
  });
});

describe("concept 16.3 · Engagement : volumes fermes et exploratoires séparés (modell/auftrag)", () => {
  it("aucune somme ne mélange deux classes ; sans volume → listé, jamais 0 inventé", () => {
    const r = volumenGetrennt([
      { engagementId: "E1", art: "fest", volumen: { menge: 120, einheit: "Std." } },
      { engagementId: "E2", art: "angefragt", volumen: { menge: 80, einheit: "Std." } },
      { engagementId: "E3", art: "hypothese", volumen: { menge: 20, einheit: "Std." } },
      { engagementId: "E4", art: "fest" },
    ]);
    expect(r.je["Std."]).toEqual({ fest: 120, rahmen: 0, erkundend: 100, unbekannt: 0 });
    expect(r.ohneVolumen).toEqual(["E4"]);
  });
});

describe("concept 16.3 · Créneau de ressource : jamais plus que la capacité au même instant (ressourcen/zuteilung)", () => {
  it("2 lits pour 3 demandeurs : 2 servis, priorité d'entrée tenue, capacité respectée", () => {
    const plaetze = new Map([["Haus A|15.12.", 2]]);
    const kandidaten = new Map([["P1", ["Haus A|15.12."]], ["P2", ["Haus A|15.12."]], ["P3", ["Haus A|15.12."]]]);
    const r = zuteilen(plaetze, kandidaten);
    for (const [slot, l] of r) expect(l.length).toBeLessThanOrEqual(plaetze.get(slot));
    expect(r.get("Haus A|15.12.")).toEqual(["P1", "P2"]);
  });
  it("sortie réelle du chapitre 09 : aucune personne deux fois au même instant (kern.zuteilungKonflikte)", () => {
    const g = gesamtPruefen(welt09());
    const personen = g.zuteilungen.filter((z) => g.personal.zuteilungen.includes(z) && !z.zweitfunktion);
    expect(personen.length).toBeGreaterThan(0);
    expect(zuteilungKonflikte(personen)).toEqual([]);
  });
});

describe("concept 16.3 · Scénario : variante sur copie, même base comparée (szenario/gesamt)", () => {
  it("la variante ne modifie pas l'état de référence ; le résultat se dit copie et n'écrit pas", () => {
    const w = welt09();
    const vorher = JSON.stringify(w);
    const ersteId = w.personal.ressourcen[0].id;
    const v = variante(w, { ohneRessourcen: [ersteId] });
    expect(JSON.stringify(w)).toBe(vorher);
    expect(v.personal.ressourcen.some((r) => r.id === ersteId)).toBe(false);
    const r = gesamtPruefen(v);
    expect(r).toMatchObject({ kopie: true, schreibt: false });
  });
});

describe("concept 16.3 · Résultat : la synthèse se réconcilie avec le détail, identifiant de calcul et durée", () => {
  it("chapitre 09 (szenario/gesamt) : gefordert = bereit + bedingt + exponiert, et = somme des engagements", () => {
    const g = gesamtPruefen(welt09());
    const s = g.summe;
    expect(s.minutenBereit + s.minutenBedingt + s.minutenExponiert).toBe(s.minutenGefordert);
    expect(g.jeEngagement.reduce((n, e) => n + e.minuten.gefordert, 0)).toBe(s.minutenGefordert);
  });
  beforeEach(() => _laufLeeren());
  it("chemin des écrans (anschluss/rechnen) : rechnungsId de la base, durée en ms par étape, compte = détail", async () => {
    const e = await rechnenSchrittweise(grosseWelt({ kaesten: 4, personen: 12, seed: 1219 }), { heute: "2026-12-15", pause: sofort });
    expect(e.status).toBe("fertig");
    expect(e.rechnungsId).toMatch(/^rechnung-[0-9a-f]+$/);
    expect(Number.isFinite(e.dauer.lage) && e.dauer.lage >= 0).toBe(true);
    const s = e.lage.summe;
    expect(s.schichten).toBe(e.lage.verdikte.length);
    expect(s.bereit + s.zuBestaetigen + s.nichtMoeglich).toBe(s.schichten);
  });
});

describe("concept 16.3 · Décision et opération : reçue deux fois = un seul effet (dossier/entscheidung, gedaechtnis/beweis)", () => {
  const d0 = dossierOeffnen({ mandat: { objekt: "Ost|16.12.", verantwortlich: "chefin" }, ausgang: { stichtag: 29_918_880, versionen: { plan: "v1" } } });
  const geplant = operationPlanen(d0, { schritt: "ersatz-1", modul: "tauschAuto", geste: "autopilot:tausch", art: "umkehrbar" }).dossier;
  it("planifier deux fois la même étape : une seule opération, clé stable", () => {
    const zweimal = operationPlanen(geplant, { schritt: "ersatz-1", modul: "tauschAuto", geste: "autopilot:tausch", art: "umkehrbar" }).dossier;
    expect(zweimal.operationen).toHaveLength(1);
    expect(zweimal.operationen[0].schluessel).toMatch(/^v2:/);
  });
  it("même confirmation reçue deux fois : la seconde ne change rien", () => {
    const op = geplant.operationen[0];
    const a = antwortEmpfangen(geplant, { schluessel: op.schluessel, status: "bestaetigt", antwortId: "r-1" });
    expect(a.neu).toBe(true);
    const b = antwortEmpfangen(a.dossier, { schluessel: op.schluessel, status: "bestaetigt", antwortId: "r-1" });
    expect(b.neu).toBe(false);
    expect(b.dossier).toBe(a.dossier);
  });
  it("comptage des preuves : une retransmission ne compte pas deux fois ; forme du contrat respectée", () => {
    const op = geplant.operationen[0];
    expect(einmalJeSchluessel([op, { ...op }])).toHaveLength(1);
    const vertrag = { id: op.id, entscheidungId: geplant.id, verantwortlich: "chefin", freigabe: "mandat", version: "v1", anfrageSchluessel: op.schluessel, status: op.status };
    expect(pruefeOperation(vertrag).ok).toBe(true);
    expect(operationEinmal([vertrag, { ...vertrag }]).doppelt).toBe(1);
  });
});

describe("concept 16.3 · Mesure et leçon : absent ≠ 0 ; la prévision d'origine n'est pas réécrite (l0/messung, zeit/vertraege)", () => {
  it("valeur absente → « nicht gemessen » ; un zéro mesuré reste 0 Std.", () => {
    expect(messText(messwert({ wert: null, einheit: "Std." }))).toBe("nicht gemessen");
    expect(messwert({ wert: null, einheit: "Std." }).art).toBe("nicht_gemessen");
    expect(messwert({ wert: 0, einheit: "Std." }).wert).toBe(0);
  });
  it("une nouvelle observation complète la trace, la prévision reste", () => {
    const spur = Object.freeze({ population: "Ost KW51", referenzzeit: "2026-12-14", prognose: { fehlendStd: 8 }, beobachtungen: [] });
    const n = messungErgaenzen(spur, { am: "2026-12-18", fehlendStd: 12 });
    expect(n.prognose).toEqual({ fehlendStd: 8 });
    expect(n.beobachtungen).toHaveLength(1);
    expect(spur.beobachtungen).toHaveLength(0);
  });
});
