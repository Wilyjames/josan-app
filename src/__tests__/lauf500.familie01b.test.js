// ============================================================
//  500 SCÉNARIOS — FAMILLE 01, situations S002 → S025.
//  Même procédure que S001 (voir `lauf500.familie01.test.js`), données
//  imposées par le titre de chaque scénario.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../lib/woche.js";
import { schichtBereitschaft } from "../lib/bereitschaft.js";
import { nichtPlanbar } from "../modules/verwaltung/logic.js";
import { fahrzeugNutzungssperre } from "../modules/fuhrpark/logic.js";
import { wiederverwendung } from "../modules/material/bestandslage.js";
import { forecast } from "../modules/projekte/nachtrag.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { bestaetigungRepository } from "../modules/bestaetigung/repository.js";
import { sKey, schnappschuss, wochenStatus } from "../modules/bestaetigung/logic.js";

const TAG = "10.08-16.08.26";
const MONTAG = new Date(2026, 7, 10).toISOString();
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function baustelle({ titel = "Kaiserslautern Hbf", tage = [0], uhrzeit = "07:00-17:00",
  team = [] } = {}) {
  const b = emptyBlock();
  for (const d of tage) {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit, kunde: "InfraGo", tp: "Gleis 1" };
  }
  for (const [funktion, name, extra] of team) {
    const row = mkPers();
    for (const d of tage) row.perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: (extra && extra.auto) ? "X" : "" };
    b.pers.push(row);
  }
  return b;
}
const woche = (bloecke) => ({ tag: TAG, monday: MONTAG, blocks: bloecke });
const eins = (w) => weekEinsaetze(w);

function bereitschaftFuer(week, { gesperrt = {}, abwesend = {}, bestaetigt = new Set(),
  fahrer = null, fahrgemeinschaft = "unnoetig", unterkunft = null, material = null,
  ersatzKandidaten = [], fahrerKandidaten = [], unterkunftFrei = 0 } = {}) {
  const E = eins(week).filter((e) => e.wirk.zaehlt || e.unbestaetigt);
  const proTag = new Map();
  for (const e of E) {
    const k = `${e.block}:${e.tag}`;
    if (!proTag.has(k)) proTag.set(k, []);
    proTag.get(k).push(e);
  }
  const doppel = new Map();
  for (const e of E) doppel.set(`${e.name}|${e.tag}`, (doppel.get(`${e.name}|${e.tag}`) || 0) + 1);
  return [...proTag.values()].map((liste) => schichtBereitschaft({
    personen: liste.map((e) => ({
      name: e.name, funktion: e.funktion, bestaetigt: bestaetigt.has(sKey(e)),
      nichtPlanbar: gesperrt[e.name] || null, abwesend: abwesend[e.name] || null,
      doppelt: doppel.get(`${e.name}|${e.tag}`) > 1,
    })),
    zeitOk: !!(liste[0].von && liste[0].bis),
    fahrer, fahrgemeinschaft, unterkunft, material,
    ersatzKandidaten, fahrerKandidaten, unterkunftFrei,
  }));
}
const bereit = (w, o) => bereitschaftFuer(w, o)[0];
const check = (b, bereich) => b.checks.find((c) => c.bereich === bereich);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setBestaetigungsTor(null);
  _resetDemo && _resetDemo();
});

describe("S002 · équipe mixte SAKRA/BÜP", () => {
  it("les deux fonctions coexistent dans la même Schicht, chacune reconnue", () => {
    const w = woche([baustelle({ team: [
      ["300 SAS", "Linus Tannreich"], ["300 SAS", "Sverre Morgental"],
      ["325 BÜP", "Enno Sandmark"], ["325 BÜP", "Arvid Brachfeld"]] })]);
    expect([...new Set(eins(w).map((e) => e.funktion))].sort()).toEqual(["300 SAS", "325 BÜP"]);
  });
  // Wortlaut 04.08 : « pas de fonction sans code ». Une saisie hors catalogue
  // est EFFACÉE — elle ne peut ni s'afficher ni remonter au Lohn. Ce n'est pas
  // une perte silencieuse : le champ devient vide, et une Schicht sans fonction
  // se voit. Mieux vaut un vide visible qu'un code inventé qui paie.
  it("une fonction hors catalogue est effacée, pas gardée à moitié", () => {
    expect(eins(woche([baustelle({ team: [["999 XYZ", "Anna Muster"]] })]))[0].funktion).toBe("");
  });
  it("les écritures anciennes d'une VRAIE fonction sont reconnues, elles", () => {
    // « 150 » seul, sans le kürzel : le nombre en tête fait foi
    expect(eins(woche([baustelle({ team: [["150", "Anna Muster"]] })]))[0].funktion).toMatch(/^150 /);
  });
});

describe("S003 · Baustelle de nuit avec qualifications différentes", () => {
  it("une Schicht qui franchit minuit compte ses heures, jamais un négatif", () => {
    const w = woche([baustelle({ uhrzeit: "22:00-06:00",
      team: [["300 SAS", "Linus Tannreich"], ["100 SI", "Anna Muster"]] })]);
    for (const e of eins(w)) expect(e.net).toBeGreaterThan(0);
  });
  it("l'horaire de nuit reste exploitable pour la Bereitschaft", () => {
    expect(check(bereit(woche([baustelle({ uhrzeit: "22:00-06:00", team: [["300 SAS", "Linus Tannreich"]] })])), "zeit").ok).toBe(true);
  });
});

describe("S004 · Baustelle éloignée avec 3 conducteurs possibles", () => {
  it("les trois candidats sont NOMMÉS quand il manque un conducteur", () => {
    const b = bereit(woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]),
      { fahrer: { noetig: true, vorhanden: false },
        fahrerKandidaten: ["Bernd Klein", "Dario Fenu", "Ali Yildiz"] });
    const f = check(b, "fahrer");
    expect(f.ok).toBe(false);
    for (const n of ["Bernd Klein", "Dario Fenu", "Ali Yildiz"]) expect(f.loesung).toContain(n);
  });
  it("dès qu'un conducteur est là, le point se ferme", () => {
    expect(check(bereit(woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]),
      { fahrer: { noetig: true, vorhanden: true, name: "Bernd Klein" } }), "fahrer").ok).toBe(true);
  });
});

describe("S005 · un seul Mitarbeiter avec un Fahrzeug", () => {
  it("la colonne « mit Auto » désigne la bonne personne, et elle seule", () => {
    const w = woche([baustelle({ team: [
      ["100 SI", "Anna Muster", { auto: true }], ["150 SA", "Bernd Klein"], ["200 ARB", "Carla Weiss"]] })]);
    expect(eins(w).filter((e) => e.auto).map((e) => e.name)).toEqual(["Anna Muster"]);
  });
});

describe("S006 · documents expirant AVANT le début", () => {
  it("un document périmé bloque — il n'avertit pas seulement", () => {
    const b = bereit(woche([baustelle({ team: [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"]] })]),
      { gesperrt: { "Anna Muster": "Bahnärztliche Untersuchung abgelaufen" } });
    expect(check(b, "verwaltung").blockierend).toBe(true);
    expect(b.stufe).not.toBe("bereit");
  });
  it("le canal « documents » existe à part, et lui n'est PAS bloquant", () => {
    expect(check(bereit(woche([baustelle({ team: [["100 SI", "Anna Muster"]] })])), "dokumente").blockierend).toBe(false);
  });
});

describe("S007 · sur 7 jours avec changement de composition", () => {
  it("chaque jour porte SA composition — un retrait ne vide pas la semaine", () => {
    const b = baustelle({ tage: [0, 1, 2, 3, 4, 5, 6],
      team: [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"]] });
    b.pers[1].perDay[3] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
    const proTag = {};
    for (const e of eins(woche([b]))) proTag[e.tag] = (proTag[e.tag] || 0) + 1;
    expect(proTag[3]).toBe(1);
    expect(proTag[4]).toBe(2);
  });
});

describe("S008 · sur 14 jours avec Unterkunft partagée", () => {
  it("une Unterkunft pleine ne promet aucune place", () => {
    const u = check(bereit(woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]),
      { unterkunft: { fehlt: 2, pruefen: 0 }, unterkunftFrei: 0 }), "unterkunft");
    expect(u.loesung).toBe(null);
  });
});

describe("S009 · matériel critique en stock faible", () => {
  it("un problème de matériel se voit, sans bloquer la Schicht à lui seul", () => {
    const m = check(bereit(woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]),
      { material: { geplant: 6, problem: 3 } }), "material");
    expect(m.ok).toBe(false);
    expect(m.blockierend).toBe(false);
  });
});

describe("S010 · deux Schichten le même jour", () => {
  it("la même personne deux fois le même jour est un CONFLIT, pas un total", () => {
    const w = woche([
      baustelle({ titel: "Kaiserslautern Hbf", uhrzeit: "06:00-14:00", team: [["100 SI", "Anna Muster"]] }),
      baustelle({ titel: "Homburg (Saar)", uhrzeit: "15:00-23:00", team: [["100 SI", "Anna Muster"]] }),
    ]);
    const alle = bereitschaftFuer(w);
    expect(alle).toHaveLength(2);
    for (const b of alle) expect(check(b, "konflikt").ok).toBe(false);
  });
});

describe("S011 · Mitarbeiter venant de 3 villes différentes", () => {
  it("trois départs restent trois lignes — rien n'est fusionné d'office", () => {
    const w = woche([baustelle({ team: [
      ["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"], ["200 ARB", "Carla Weiss"]] })]);
    expect(new Set(eins(w).map((e) => e.name)).size).toBe(3);
    expect(check(bereit(w, { fahrgemeinschaft: "vorschlag" }), "fahrgemeinschaft").ok).toBe(false);
  });
});

describe("S012 · deux Mitarbeiter déjà affectés ailleurs", () => {
  it("les DEUX sont nommés dans le conflit, pas seulement le premier", () => {
    const w = woche([
      baustelle({ titel: "Kaiserslautern Hbf", team: [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"]] }),
      baustelle({ titel: "Homburg (Saar)", team: [["200 ARB", "Anna Muster"], ["200 ARB", "Bernd Klein"]] }),
    ]);
    const k = check(bereitschaftFuer(w)[0], "konflikt");
    expect(k.ok).toBe(false);
    expect(k.text).toContain("Anna Muster");
    expect(k.text).toContain("Bernd Klein");
  });
});

describe("S013 · Fahrzeug déjà réservé", () => {
  it("un véhicule au TÜV périmé est refusé — la réservation n'y change rien", () => {
    expect(fahrzeugNutzungssperre({ kennzeichen: "GG-JS 152", tuevBis: "2026-01-04" }, new Date(2026, 7, 10)))
      .toMatch(/TÜV/);
  });
  it("sans TÜV renseigné, on n'invente pas une interdiction", () => {
    expect(fahrzeugNutzungssperre({ kennzeichen: "GG-JS 88" }, new Date(2026, 7, 10))).toBe(null);
  });
});

describe("S014 · une qualification manquante", () => {
  it("une Schicht sans personne est kritisch, et le dit", () => {
    const leer = schichtBereitschaft({ personen: [] });
    expect(leer.stufe).toBe("kritisch");
    expect(leer.checks.find((c) => c.bereich === "personal").text).toMatch(/niemand/);
  });
});

describe("S015 · Team vom Vortag repris puis modifié", () => {
  it("modifier la reprise change le jour repris, pas le jour d'origine", () => {
    const b = baustelle({ tage: [0, 1], team: [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"]] });
    b.pers[1].perDay[1] = { funktion: "150 SA", gemeldet: "Carla Weiss", abgerechnet: "", auto: "" };
    const E = eins(woche([b]));
    expect(E.filter((e) => e.tag === 0).map((e) => e.name).sort()).toEqual(["Anna Muster", "Bernd Klein"]);
    expect(E.filter((e) => e.tag === 1).map((e) => e.name).sort()).toEqual(["Anna Muster", "Carla Weiss"]);
  });
});

describe("S016 · début avancé de 2 heures", () => {
  it("l'horaire change → la Bestätigung TIENT (ordre de Proprietaire du 22.10, 15 h 12) ; la Baustelle, elle, redemande", async () => {
    // Avant le 22.10, l'heure avancée repassait orange. L'ordre (famille
    // clause 553, volet 5 Istzeiten) : l'Uhrzeit ne périme plus une
    // Bestätigung — rien à re-signer, le Mitarbeiter voit le nouvel horaire.
    // Le témoin Baustelle prouve que la règle verte n'est pas désarmée.
    const w = woche([baustelle({ uhrzeit: "07:00-17:00", team: [["100 SI", "Anna Muster"]] })]);
    const e0 = eins(w)[0];
    await bestaetigungRepository.antwort({ tag: TAG, name: "Anna Muster", monday: MONTAG,
      schichtKey: sKey(e0), status: "bestaetigt", snap: schnappschuss(e0, MONTAG) });
    w.blocks[0].days[0].uhrzeit = "05:00-15:00";
    const d = await bestaetigungRepository.list(TAG);
    const st = wochenStatus(w, d.conf, d.conf2).get(eins(w)[0].id);
    expect(st.st).toBe("bestaetigt");
    w.blocks[0].titles[0] = "Worms Hbf";
    const d2 = await bestaetigungRepository.list(TAG);
    const st2 = wochenStatus(w, d2.conf, d2.conf2).get(eins(w)[0].id);
    expect(st2.st).toBe("geaendert");
    expect(st2.aenderungen.map((a) => a.feld)).toContain("Baustelle");
  });
  it("une écriture cosmétique de l'horaire NE redemande rien", async () => {
    const w = woche([baustelle({ uhrzeit: "07:00-17:00", team: [["100 SI", "Anna Muster"]] })]);
    const e0 = eins(w)[0];
    await bestaetigungRepository.antwort({ tag: TAG, name: "Anna Muster", monday: MONTAG,
      schichtKey: sKey(e0), status: "bestaetigt", snap: schnappschuss(e0, MONTAG) });
    w.blocks[0].days[0].uhrzeit = "7:00 - 17:00";
    const d = await bestaetigungRepository.list(TAG);
    expect(wochenStatus(w, d.conf, d.conf2).get(eins(w)[0].id).st).toBe("bestaetigt");
  });
});

describe("S017 · Unterkunft disponible mais presque pleine", () => {
  it("2 places pour 5 personnes : la piste est donnée, pas la solution", () => {
    const u = check(bereit(woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]),
      { unterkunft: { fehlt: 5, pruefen: 0 }, unterkunftFrei: 2 }), "unterkunft");
    expect(u.ok).toBe(false);
    expect(u.text).toContain("5");
    expect(u.loesung).toContain("2");
  });
});

describe("S018 · Fahrgemeinschaft suggérée mais non validée", () => {
  it("« vorschlag », « bestaetigt » et « offen » sont trois états distincts", () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]);
    expect(check(bereit(w, { fahrgemeinschaft: "vorschlag" }), "fahrgemeinschaft").ok).toBe(false);
    expect(check(bereit(w, { fahrgemeinschaft: "bestaetigt" }), "fahrgemeinschaft").ok).toBe(true);
    expect(check(bereit(w, { fahrgemeinschaft: "offen" }), "fahrgemeinschaft").text).toMatch(/nicht organisiert/);
  });
});

describe("S019 · conducteur privé autorisé", () => {
  it("le conducteur est NOMMÉ — pas un « vorhanden » anonyme", () => {
    expect(check(bereit(woche([baustelle({ team: [["100 SI", "Anna Muster", { auto: true }]] })]),
      { fahrer: { noetig: true, vorhanden: true, name: "Anna Muster" } }), "fahrer").text)
      .toContain("Anna Muster");
  });
});

describe("S020 · adresse incomplète", () => {
  it("une Baustelle sans titre le DIT — elle n'invente pas un nom", () => {
    const b = emptyBlock();
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-17:00", kunde: "InfraGo" };
    b.pers = [mkPers()];
    b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
    expect(eins(woche([b]))[0].baustelle).toBe("—");
  });
  it("l'adresse à vérifier se répercute sur le contrôle Unterkunft", () => {
    expect(check(bereit(woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]),
      { unterkunft: { fehlt: 0, pruefen: 3 } }), "unterkunft").text).toMatch(/Adresse prüfen/);
  });
});

describe("S021 · matériel réutilisable depuis une autre Baustelle", () => {
  it("seul ce qui est CONSTATÉ inutilisé compte comme occasion sûre", () => {
    const konstatiert = wiederverwendung({ name: "ATWS", menge: 2 },
      { vorhanden: [{ name: "ATWS", menge: 3, baustelle: "Homburg", lage: "geliefert", benutzt: false }] });
    expect(konstatiert.gedeckt).toBe(2);
    expect(konstatiert.quellen[0].grund).toMatch(/unbenutzt/);
    // `benutzt` absent = personne n'a rien constaté. La pièce reste
    // réutilisable en dernier rang, mais elle n'est PAS « prouvée inutilisée ».
    const unbekannt = wiederverwendung({ name: "ATWS", menge: 2 },
      { vorhanden: [{ name: "ATWS", menge: 3, baustelle: "Homburg", lage: "geliefert" }] });
    expect(unbekannt.quellen[0].grund).not.toMatch(/unbenutzt/);
    expect(unbekannt.quellen[0].grund).toMatch(/Homburg/);
  });
  it("rien de compatible : on le dit, on ne bricole pas", () => {
    const r = wiederverwendung({ name: "ATWS", menge: 2 },
      { vorhanden: [{ name: "Warnweste", menge: 9, lage: "geliefert", benutzt: false }] });
    expect(r.gedeckt).toBe(0);
    expect(r.empfehlung).toMatch(/neu ausgeben/);
  });
});

describe("S022 · budget projet déjà serré", () => {
  it("un Nachtrag non accordé n'est PAS de la recette", () => {
    const f = forecast({ budgetCt: 100000, istKostenCt: 60000, restKostenCt: 30000,
      erloesGesichertCt: 80000,
      nachtraege: [{ betragCt: 25000, status: "eingereicht" }, { betragCt: 10000, status: "genehmigt" }] });
    expect(f.erloesSicherCt).toBe(90000);
    expect(f.erloesMoeglichCt).toBe(25000);
  });
});

describe("S023 · plusieurs A-Nummern possibles", () => {
  it("l'A-Nummer suit le JOUR, pas le bloc : deux jours, deux numéros", () => {
    const b = baustelle({ tage: [0, 1], team: [["100 SI", "Anna Muster"]] });
    b.days[0].anr = "A-2291";
    b.days[1].anr = "A-2305";
    expect(eins(woche([b])).map((e) => e.anr).sort()).toEqual(["A-2291", "A-2305"]);
  });
});

describe("S024 · Baustelle dupliquée volontairement — détecter les doublons", () => {
  it("deux blocs identiques : chaque personne comptée deux fois, et ça se VOIT", () => {
    const team = [["100 SI", "Anna Muster"], ["150 SA", "Bernd Klein"]];
    const w = woche([baustelle({ team }), baustelle({ team })]);
    expect(eins(w)).toHaveLength(4);
    for (const b of bereitschaftFuer(w)) expect(check(b, "konflikt").ok).toBe(false);
  });
  it("les identifiants restent uniques : un doublon n'écrase pas l'autre", () => {
    const team = [["100 SI", "Anna Muster"]];
    const E = eins(woche([baustelle({ team }), baustelle({ team })]));
    expect(new Set(E.map((e) => e.id)).size).toBe(E.length);
    expect(new Set(E.map((e) => sKey(e))).size).toBe(E.length);
  });
});

describe("S025 · un Mitarbeiter non planbar selon Verwaltung", () => {
  it("la Verwaltung fournit la raison, et c'est ELLE qu'on montre", () => {
    const gesperrt = nichtPlanbar(
      [{ id: "m1", name: "Anna Muster" }],
      [{ mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-06-30" }],
      [{ id: "t1", name: "Bahnärztliche Untersuchung", pflicht: true }],
      { m1: ["100 SI"] }, new Date(2026, 7, 10));   // restes 2 A (10.11.2026) : sans fonction elle se lirait Helfer, que le Bahnarzt ne ferme plus — Anna est Sipo
    expect(gesperrt).toHaveLength(1);
    // `gruende` porte des OBJETS (typName + la nature du défaut), pas des
    // phrases : c'est l'écran qui compose la phrase, et c'est ce qui lui
    // permet de dire « (abgelaufen) » ou « (fehlt) » selon le cas.
    expect(gesperrt[0].gruende.map((g) => g.typName)).toContain("Bahnärztliche Untersuchung");
    // la composition telle que l'écran la fait (App.jsx) doit rester lisible
    const satz = gesperrt[0].gruende
      .map((g) => g.typName + (g.fehlt ? " (fehlt)" : " (abgelaufen)")).join(", ");
    expect(satz).toBe("Bahnärztliche Untersuchung (abgelaufen)");
  });
  it("un document en règle ne bloque personne", () => {
    expect(nichtPlanbar(
      [{ id: "m1", name: "Anna Muster" }],
      [{ mitarbeiterId: "m1", typId: "t1", ablaufAm: "2027-06-30" }],
      [{ id: "t1", name: "Bahnärztliche Untersuchung", pflicht: true }],
      {}, new Date(2026, 7, 10))).toHaveLength(0);
  });
});
