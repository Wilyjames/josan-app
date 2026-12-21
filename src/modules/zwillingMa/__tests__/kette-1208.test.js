// M3 · 08.12.2026 — banc de kette.js (jumeau étendu MA) : chaque fil, chaque détecteur de rupture, cas limites.
// Données fictives seulement (MA-1, MA-2) : aucun nom de personne, aucune donnée de paie.
import { describe, it, expect } from "vitest";
import { ketteBauen, bruecheFinden, lesung, istPerson, tagVon, tageZwischen, BEREICHE, aktiveSorten } from "../kette.js";

const MA = { id: "ma-1", name: "MA Eins", email: "ma1@example.test" };
const HEUTE = "2026-12-08";
const ok = (daten) => ({ ok: true, daten });
const fehl = (grund) => ({ ok: false, grund });

const bauen = (quellen, sicht = "ma") => ketteBauen({ ma: MA, heute: HEUTE, sicht, quellen });
const bereich = (k, name) => k.bereiche.find((b) => b.bereich === name);
const faden = (k, id) => k.bereiche.flatMap((b) => b.faeden).find((f) => f.id === id);

describe("Lesung : jamais « rien » pour une lecture manquée", () => {
  it("undefined = nicht gelesen ; ok:false = le motif ; ok:true = lue", () => {
    expect(lesung(undefined)).toEqual({ lesbar: false, daten: null, grund: "nicht gelesen" });
    expect(lesung(fehl("42501"))).toMatchObject({ lesbar: false, grund: "42501" });
    expect(lesung(ok([]))).toMatchObject({ lesbar: true, daten: [] });
  });
  it("aucune source : chaque domaine est « nicht lesbar », aucun fil, aucun « Nichts offen »", () => {
    const k = bauen({});
    expect(k.bereiche.map((b) => b.bereich)).toEqual(BEREICHE.map(([b]) => b));
    for (const b of k.bereiche) { expect(b.lesbar).toBe(false); expect(b.faeden).toEqual([]); expect(b.grund).toBeTruthy(); }
    expect(k.zusammenfassung.nichtLesbar).toHaveLength(BEREICHE.length);
  });
  it("une lecture en échec garde son motif, un domaine lu et vide reste lisible", () => {
    const k = bauen({ ln: fehl("Leistungsnachweise konnten nicht geladen werden"), kraftstoff: ok({ anfragen: [], lohnabzuege: [] }) });
    expect(bereich(k, "ln")).toMatchObject({ lesbar: false, grund: "Leistungsnachweise konnten nicht geladen werden", faeden: [] });
    expect(bereich(k, "kraftstoff")).toMatchObject({ lesbar: true, faeden: [], offen: 0 });
  });
});

describe("Schichten (zu bestätigen, bestätigt, Tausch, Ersatz)", () => {
  it("à confirmer : le MA est dran, geste vers le Plan", () => {
    const k = bauen({ schichten: ok({ faellige: [{ id: "s1", datum: "2026-12-09", baustelle: "B1" }], geaenderte: [], abgelehnte: [], bestaetigt: 2 }) });
    const f = faden(k, "schicht:s1");
    expect(f).toMatchObject({ am: "ma", wer: "Du", zustand: "zu bestätigen", seit: null, geste: { ziel: { tab: "plan" } } });   // le jour de la Schicht (à venir) n'est pas un « seit »
    expect(faden(k, "schicht-ok")).toMatchObject({ erledigt: true, detail: "2" });
  });
  it("semaine non libérée : bloqué, la Dispo est dran, aucun geste", () => {
    const k = bauen({ schichten: ok({ faellige: [{ id: "s1", datum: "2026-12-09" }], gesperrt: true }) });
    expect(faden(k, "schicht:s1")).toMatchObject({ am: "buero", wer: "Einsatzleitung (Dispo)", blockiert: true, geste: null });
  });
  it("modifiée et refusée", () => {
    const k = bauen({ schichten: ok({ geaenderte: [{ id: "g", datum: "2026-12-10" }], abgelehnte: [{ id: "a", datum: "2026-12-11" }] }) }, "buero");
    expect(faden(k, "schicht-neu:g")).toMatchObject({ am: "ma", zustand: "geändert" });
    expect(faden(k, "schicht-ab:a")).toMatchObject({ am: "buero", ton: "rot", geste: { ziel: { view: "unbest" } } });
  });
  it("Tausch demandé : le collègue est dran ; Ersatz demandé À MOI : je suis dran", () => {
    const sonstige = [
      { id: "t1", typ: "tausch", status: "kollege", mitarbeiterId: "ma-1", zielMitarbeiterId: "ma-2", createdAt: "2026-12-01" },
      { id: "t2", typ: "tausch", status: "kollege", mitarbeiterId: "ma-2", zielMitarbeiterId: "ma-1", createdAt: "2026-12-02" },
      { id: "t3", typ: "tausch", status: "genehmigt", mitarbeiterId: "ma-1", createdAt: "2026-12-03" },
    ];
    const k = bauen({ schichten: ok({}), antraege: ok({ alt: [], sonstige }) });
    expect(faden(k, "tausch:t1")).toMatchObject({ titel: "Schichttausch", am: "kollege", wer: "Kollege" });
    expect(faden(k, "tausch:t2")).toMatchObject({ titel: "Ersatz", am: "ma", geste: { ziel: { tab: "antr" } } });
    expect(faden(k, "tausch:t3")).toMatchObject({ am: "buero", wer: "Einsatzleitung (Dispo)" });
  });
  it("homonyme : un Tausch d'une AUTRE fiche du même nom n'est pas le mien (les deux ids existent)", () => {
    const sonstige = [{ id: "t9", typ: "tausch", status: "beantragt", mitarbeiterId: "ma-9", name: "MA Eins" }];
    const k = bauen({ schichten: ok({}), antraege: ok({ alt: [], sonstige }) });
    expect(faden(k, "tausch:t9")).toBeUndefined();
    expect(istPerson("ma-9", "MA Eins", MA)).toBe(false);
    expect(istPerson("", "ma eins", MA)).toBe(true);
  });
  it("Tausch illisible, Schichten lues : dit en note (teil)", () => {
    const k = bauen({ schichten: ok({}) });
    expect(bereich(k, "schichten")).toMatchObject({ lesbar: true, teil: "Tausch/Ersatz nicht lesbar" });
  });
});

describe("Zeiten (Ist, Nachmeldung, Reklamation)", () => {
  it("Ist manquante, Nachmeldung en Rückfrage, Reklamation chez le Lohn", () => {
    const k = bauen({ zeiten: ok({ ohneIst: [{ id: "e1", datum: "2026-12-04", baustelle: "B" }], meldungen: [
      { id: "n1", typ: "nachmeldung", status: "rueckfrage", von: "2026-12-02", grund: "Welche Baustelle?" },
      { id: "r1", typ: "reklamation", status: "beantragt", von: "2026-11-20" },
      { id: "r2", typ: "reklamation", status: "abgelehnt", von: "2026-11-21" },
    ] }) });
    expect(faden(k, "ist:e1")).toMatchObject({ am: "ma", zustand: "noch nicht erfasst" });
    expect(faden(k, "zeit:n1")).toMatchObject({ am: "ma", zustand: "Rückfrage", grund: "Welche Baustelle?" });
    expect(faden(k, "zeit:r1")).toMatchObject({ am: "buero", wer: "Lohnbuchhaltung" });
    expect(faden(k, "zeit:r2")).toMatchObject({ erledigt: true, ton: "rot" });
  });
});

describe("LN (zu hinterlegen, hinterlegt, akzeptiert, abgelehnt, angefordert)", () => {
  it("chaque statut a son porteur", () => {
    const k = bauen({ ln: ok({ eintraege: [
      { key: "a", status: "angefordert", datum: "2026-12-01" },
      { key: "b", status: "eingereicht", datum: "2026-12-02", dateien: [{ fileId: "f" }] },
      { key: "c", status: "akzeptiert", datum: "2026-12-03", dateien: [{ fileId: "g" }] },
      { key: "d", status: "abgelehnt", datum: "2026-12-04", motiv: "unleserlich" },
    ], anfragen: [{ id: "q1", titel: "B7", mahnungen: 2, createdAt: "2026-12-05" }] }) });
    expect(faden(k, "ln:a")).toMatchObject({ am: "ma", zustand: "zu hinterlegen" });
    expect(faden(k, "ln:b")).toMatchObject({ am: "buero", wer: "LN-Management" });
    expect(faden(k, "ln:c")).toMatchObject({ erledigt: true });
    expect(faden(k, "ln:d")).toMatchObject({ am: "ma", ton: "rot", grund: "unleserlich" });
    expect(faden(k, "ln-anfrage:q1")).toMatchObject({ am: "ma", zustand: "erinnert (2×)" });
  });
});

describe("Anträge (Urlaub, Krank/AU, Sonstige, Vorschuss, Gespräch)", () => {
  const alt = [
    { id: "u", typ: "urlaub", status: "beantragt", von: "2026-12-20", bis: "2026-12-24", erstellt: "2026-12-01" },
    { id: "k", typ: "krank", status: "beantragt", von: "2026-12-07", auFehlt: true },
    { id: "s", typ: "sonstiges", status: "genehmigt", von: "2026-11-01" },
    { id: "g", typ: "gespraech", status: "rueckfrage", von: "2026-12-10", grund: "Termin?" },
  ];
  const sonstige = [{ id: "v", typ: "vorschuss", status: "genehmigt", mitarbeiterId: "ma-1", betrag: 200, createdAt: "2026-12-01" },
    { id: "w", typ: "vorschuss", status: "beantragt", mitarbeiterId: "ma-2", betrag: 999 }];
  it("qui est dran pour chaque sorte", () => {
    const k = bauen({ antraege: ok({ alt, sonstige }) });
    expect(faden(k, "antrag:u")).toMatchObject({ am: "buero", wer: "Geschäftsführung", zustand: "wartet auf Entscheidung" });
    expect(faden(k, "antrag:k")).toMatchObject({ am: "ma", zustand: "AU-Bescheinigung fehlt" });
    expect(faden(k, "antrag:s")).toMatchObject({ erledigt: true });
    expect(faden(k, "antrag:g")).toMatchObject({ am: "ma", zustand: "Rückfrage", grund: "Termin?" });
    expect(faden(k, "vorschuss:v")).toMatchObject({ am: "buero", wer: "Lohnbuchhaltung", betrag: "200,00 €" });
    expect(faden(k, "vorschuss:w")).toBeUndefined();   // pas le sien
  });
});

describe("Kraftstoff (Anfrage, Tankbeleg, Rückzahlung, Lohnabzug)", () => {
  it("chaque état ; le montant de SA retenue reste en vue MA", () => {
    const k = bauen({ kraftstoff: ok({ anfragen: [
      { id: "a", status: "eingereicht", createdAt: "2026-12-01" },
      { id: "b", status: "angenommen", belegFehlt: true, createdAt: "2026-11-20" },
      { id: "c", status: "angenommen", rueckzahlungStatus: "offen" },
      { id: "d", status: "abgelehnt", ablehnungsgrund: "doppelt" },
    ], lohnabzuege: [{ id: "l", status: "vorgeschlagen", betrag: 12.5, createdAt: "2026-12-01", monat: "2026-12" }] }) });
    expect(faden(k, "kf:a")).toMatchObject({ am: "buero", wer: "Kraftstoff" });
    expect(faden(k, "kf:b")).toMatchObject({ am: "ma", zustand: "Tankbeleg fehlt", ton: "rot", geste: { ziel: { tab: "tank" } } });
    expect(faden(k, "kf:c")).toMatchObject({ am: "ma", titel: "Rückzahlung" });
    expect(faden(k, "kf:d")).toMatchObject({ erledigt: true, grund: "doppelt" });
    expect(faden(k, "kf-abzug:l")).toMatchObject({ am: "buero", wer: "Lohnbuchhaltung", betrag: "12,50 €" });
  });
});

describe("Fuhrpark (Fahrzeug, Panne, Bußgeld, Einbehalt)", () => {
  it("bureau : Bußgeld avec retenue proposée", () => {
    const k = bauen({ fuhrpark: ok({ fahrzeug: { kennzeichen: "XX-1" }, pannen: [{ id: "p", status: "gemeldet", createdAt: "2026-12-02" }],
      anfragen: [{ id: "f", status: "offen", grund: "Transporter" }], bussgelder: [{ id: "b", typ: "bussgeld", datum: "2026-11-30", kosten: 30, abzug: { status: "vorgeschlagen", betrag: 30 } }] }) }, "buero");
    expect(faden(k, "fz")).toMatchObject({ erledigt: true, detail: "XX-1" });
    expect(faden(k, "panne:p")).toMatchObject({ am: "buero", wer: "Fuhrpark" });
    expect(faden(k, "fz-anfrage:f")).toMatchObject({ am: "buero" });
    expect(faden(k, "bussgeld:b")).toMatchObject({ am: "buero", wer: "Lohnbuchhaltung", betrag: "30,00 €" });
    expect(bereich(k, "fuhrpark").teil).toBeNull();
  });
  it("vue MA : la part MA de state:fuhrpark n'a pas les Bußgelder — dit « nicht lesbar »", () => {
    const k = bauen({ fuhrpark: ok({ fahrzeug: null, pannen: [], anfragen: [] }) });
    expect(bereich(k, "fuhrpark")).toMatchObject({ lesbar: true, teil: "Bußgeld/Lohnabzug nicht lesbar" });
  });
});

describe("Material, Unterkunft, Netz, Glocken, Dokumente", () => {
  it("Material : Übergabe à accepter, matériel chez lui, Verlust", () => {
    const k = bauen({ material: ok({ uebergaben: 2, halte: [{ artikelId: "x" }], verluste: [{ id: "v", typ: "verlust", artikel: "Helm", abzug: { status: "vorgeschlagen", betrag: 15 } }] }) });
    expect(faden(k, "mat-uebergabe")).toMatchObject({ am: "ma", detail: "2 Übergaben" });
    expect(faden(k, "mat-bei-dir")).toMatchObject({ erledigt: true });
    expect(faden(k, "mat-verlust:v")).toMatchObject({ am: "buero", betrag: "15,00 €" });
  });
  it("Unterkunft : affectation du jour ; Kaution (bureau) ; MA : Kaution nicht lesbar", () => {
    const kb = bauen({ unterkunft: ok({ zuweisung: { name: "Haus A", von: "2026-12-01", bis: "2026-12-20" }, kaution: { haus: "Haus A", status: null } }) }, "buero");
    expect(faden(kb, "uk")).toMatchObject({ zustand: "zugewiesen (Einsatztabelle)" });
    expect(faden(kb, "uk-kaution")).toMatchObject({ am: "buero", wer: "Unterkunft", zustand: "nicht erfasst" });
    const km = bauen({ unterkunft: ok({ zuweisung: null }) });
    expect(faden(km, "uk-keine")).toBeTruthy();
    expect(bereich(km, "unterkunft").teil).toBe("Kaution nicht lesbar");
  });
  it("Netz : étapes ouvertes ; illisible pour le MA (42501) = nicht lesbar", () => {
    const k = bauen({ netz: ok({ schritte: [{ aufgabe: { id: "a1" }, nr: 2, anzahl: 4, name: "Urlaubsantrag", schritt: { titel: "Prüfen", profil: "verwaltung" } }] }) }, "buero");
    expect(faden(k, "netz:a1")).toMatchObject({ wer: "Verwaltung", detail: "Urlaubsantrag · Schritt 2/4" });
    expect(bereich(bauen({ netz: fehl("42501") }), "netz")).toMatchObject({ lesbar: false, grund: "42501" });
  });
  it("Glocken : seules les non lues comptent", () => {
    const k = bauen({ glocken: ok([{ id: 1, seit: "2026-12-05" }, { id: 2, gelesen_am: "2026-12-06" }, { id: 3, createdAt: "2026-12-03" }]) });
    expect(faden(k, "glocken")).toMatchObject({ detail: "2", seit: "2026-12-03", am: "ma" });
    expect(bereich(bauen({ glocken: ok([{ id: 2, gelesen_am: "x" }]) }), "glocken").faeden).toEqual([]);
  });
  it("Dokumente : à signer ; en attente de Pflichtangaben (bloqué)", () => {
    const k = bauen({ dokumente: ok({ zuUnterschreiben: [{ id: "d1", wort: "Leistungsnachweis", baustelle: "B" }], wartet: [{ id: "d2", wort: "Checkliste", fehlt: ["Kunde"] }], psaOffen: 1 }) });
    expect(faden(k, "dok:d1")).toMatchObject({ am: "ma", zustand: "zu unterschreiben" });
    expect(faden(k, "dok-w:d2")).toMatchObject({ blockiert: true, grund: "Es fehlt: Kunde" });
    expect(faden(k, "psa")).toMatchObject({ am: "ma" });
  });
});

describe("Vue MA : pas de ruptures, pas de montants d'autrui", () => {
  it("aucune rupture en vue MA", () => {
    const k = bauen({ konten: ok([]) }, "ma");
    expect(k.brueche).toEqual([]);
  });
  it("un montant hors retenue n'est jamais rendu au MA", () => {
    const k = bauen({ kraftstoff: ok({ anfragen: [{ id: "a", status: "eingereicht", betrag: 50 }], lohnabzuege: [] }) });
    expect(JSON.stringify(k)).not.toMatch(/50,00/);
  });
});

describe("Ruptures de chaîne (bureau)", () => {
  const brueche = (quellen) => bruecheFinden({ ma: MA, quellen, heute: HEUTE });
  const ids = (l) => l.map((b) => `${b.stufe}:${b.id}`);
  it("cloche ma:<id> sans compte relié : rouge ; sans cloche : orange", () => {
    expect(ids(brueche({ konten: ok([]), glocken: ok([{ id: 1 }]) }))).toContain("rot:konto-fehlt");
    expect(ids(brueche({ konten: ok([]) }))).toContain("orange:konto-fehlt");
    const satz = brueche({ konten: ok([]), glocken: ok([{ id: 1 }]) })[0].satz;
    expect(satz).toMatch(/ma:ma-1/);
  });
  it("compte relié : pas de rupture ; deux comptes : orange", () => {
    expect(brueche({ konten: ok([{ id: "u1", mitarbeiter_id: "ma-1" }]) })).toEqual([]);
    expect(ids(brueche({ konten: ok([{ id: "u1", mitarbeiter_id: "ma-1" }, { id: "u2", mitarbeiter_id: "ma-1" }]) }))).toContain("orange:konto-doppelt");
  });
  it("compte Mitarbeiter sans mitarbeiter_id (même e-mail) : rouge", () => {
    expect(ids(brueche({ konten: ok([{ id: "u3", role: "mitarbeiter", mitarbeiter_id: null, email: "MA1@example.test" }]) }))).toContain("rot:konto-ohne-akte");
  });
  it("comptes illisibles : aucune rupture inventée", () => {
    expect(brueche({ konten: fehl("403") })).toEqual([]);
  });
  it("homonyme : orange", () => {
    expect(ids(brueche({ stammdaten: ok([{ id: "ma-1", name: "MA Eins" }, { id: "ma-7", name: "ma eins" }]) }))).toEqual(["orange:homonym"]);
  });
  it("étape sans destinataire dans l'Ablauf du fil ouvert ; Ablauf absent", () => {
    const antraege = ok({ alt: [{ id: "u", typ: "urlaub", status: "beantragt", von: "2026-12-20" }, { id: "k", typ: "krank", status: "beantragt", von: "2026-12-07" }], sonstige: [] });
    const ablaeufe = ok([{ id: "urlaub_antrag", name: "Urlaubsantrag", schritte: [{ nr: 1, titel: "Erfassen", funktion_id: "verwaltung" }, { nr: 2, titel: "Prüfen", profil: "verwaltung" }, { nr: 3, titel: "Teile", teile: [{ profil: "lohn" }] }, { nr: 4, titel: "Ablegen" }] }]);
    const l = brueche({ antraege, ablaeufe });
    // n°1 passe par une FONCTION : pas « kein Empfänger-Profil » (faux positif vu en prod : abwesenheit_ersatz n°1, tank_beleg_fehlt n°3)
    expect(ids(l)).toEqual(["orange:schritt-ohne-profil:urlaub_antrag:4", "orange:ablauf-fehlt:abwesenheit_ersatz"]);
    expect(aktiveSorten({ antraege }, MA)).toEqual(["urlaub", "krank"]);
  });
  it("étape par fonction : porteur lu → aucune rupture ; aucun porteur de la semaine → orange ; porteur illisible → rien d'inventé", () => {
    const antraege = ok({ alt: [{ id: "u", typ: "urlaub", status: "beantragt", von: "2026-12-20" }], sonstige: [] });
    const ablaeufe = ok([{ id: "urlaub_antrag", name: "Urlaubsantrag", schritte: [{ nr: 1, titel: "Erfassen", funktion_id: "verwaltung" }, { nr: 2, titel: "Teil", teile: [{ funktion_id: "lohnbuero" }] }] }]);
    const mit = brueche({ antraege, ablaeufe, traeger: ok({ mitTraeger: ["verwaltung", "lohnbuero"] }) }).filter((b) => b.id.startsWith("schritt"));
    expect(mit).toEqual([]);
    const ohne = brueche({ antraege, ablaeufe, traeger: ok({ mitTraeger: ["verwaltung"] }) }).filter((b) => b.id.startsWith("schritt"));
    expect(ids(ohne)).toEqual(["orange:schritt-funktion-ohne-traeger:urlaub_antrag:2"]);
    expect(brueche({ antraege, ablaeufe, traeger: fehl("42501") }).filter((b) => b.id.startsWith("schritt"))).toEqual([]);
  });
  it("traegerAusPlan : haupt/vertretung portent, ungedeckt et konflikt non", async () => {
    const { traegerAusPlan } = await import("../quellen.js");
    const r = traegerAusPlan({ funktionen: [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }], tage: [
      { datum: "2026-12-08", funktion_id: "a", art: "haupt", traeger: "p1" },
      { datum: "2026-12-08", funktion_id: "b", art: "ungedeckt", traeger: null },
      { datum: "2026-12-08", funktion_id: "c", art: "haupt", traeger: "p2", konflikt: true },
      { datum: "2026-12-09", funktion_id: "d", art: "vertretung", traeger: "p3", rang: 1 }] });
    expect(r.mitTraeger.sort()).toEqual(["a", "d"]);
    expect(r.bekannt.sort()).toEqual(["a", "b", "c", "d"]);
  });
  it("étape ouverte sans aucun destinataire : rouge ; besitzerId (le vrai champ) ou une fonction suffisent", () => {
    expect(ids(brueche({ netz: ok({ schritte: [{ aufgabe: { id: "x" }, schritt: { titel: "Prüfen" } }] }) }))).toEqual(["rot:netz-ohne:x"]);
    expect(ids(brueche({ netz: ok({ schritte: [{ aufgabe: { id: "x", kontoId: "k1", an: "k1" }, schritt: { titel: "Prüfen" } }] }) }))).toEqual(["rot:netz-ohne:x"]);   // champs inexistants
    expect(brueche({ netz: ok({ schritte: [{ aufgabe: { id: "x", besitzerId: "k1" }, schritt: { titel: "Prüfen" } }] }) })).toEqual([]);
    expect(brueche({ netz: ok({ schritte: [{ aufgabe: { id: "x", besitzerRolle: "verwaltung" }, schritt: { titel: "Prüfen" } }] }) })).toEqual([]);
    expect(brueche({ netz: ok({ schritte: [{ aufgabe: { id: "x" }, schritt: { titel: "Prüfen", funktion_id: "verwaltung" } }] }) })).toEqual([]);
  });
  it("demande bloquée sur un mois clos : rouge (Antrag et Nachmeldung non marquée)", () => {
    const l = brueche({ monate: ok({ geschlossen: ["2026-11"] }),
      antraege: ok({ alt: [{ id: "u", typ: "urlaub", status: "beantragt", von: "2026-11-28", erstellt: "2026-12-01" }, { id: "z", typ: "urlaub", status: "genehmigt", von: "2026-11-02" }], sonstige: [] }),
      zeiten: ok({ ohneIst: [], meldungen: [{ id: "n", typ: "nachmeldung", status: "beantragt", von: "2026-11-15" }, { id: "m", typ: "reklamation", status: "beantragt", von: "2026-11-16", monatAbgeschlossen: true }] }) });
    expect(ids(l)).toEqual(["rot:antrag-monat-zu:u", "rot:zeit-monat-zu:n"]);
  });
  it("mois illisible : pas de rupture de mois", () => {
    expect(brueche({ monate: fehl("x"), antraege: ok({ alt: [{ id: "u", typ: "urlaub", status: "beantragt", von: "2026-11-28", erstellt: "2026-12-07" }], sonstige: [] }) })).toEqual([]);
  });
  it("LN « vorhanden » sans document : rouge (geprüft) ; orange (seulement le Haken du plan)", () => {
    const l = brueche({ ln: ok({ eintraege: [
      { key: "k1", status: "akzeptiert", datum: "2026-12-01", rec: { st: "geprueft" }, dateien: [] },
      { key: "k2", status: "akzeptiert", datum: "2026-12-02", rec: null, dateien: [] },
      { key: "k3", status: "akzeptiert", rec: { st: "geprueft", fileId: "f" }, dateien: [] },
      { key: "k4", status: "akzeptiert", rec: { st: "whatsapp" }, dateien: [] },
    ] }) });
    expect(ids(l)).toEqual(["rot:ln-ohne-dok:k1", "orange:ln-haken:k2"]);
  });
  it("signal arrivé mais personne n'agit depuis > 14 jours : orange", () => {
    const l = brueche({ kraftstoff: ok({ anfragen: [], lohnabzuege: [{ id: "l", status: "vorgeschlagen", createdAt: "2026-11-01" }] }),
      antraege: ok({ alt: [{ id: "a", typ: "urlaub", status: "beantragt", von: "2027-01-10", erstellt: "2026-11-10" }], sonstige: [] }) });
    expect(ids(l)).toEqual(["orange:kf-abzug-alt:l", "orange:antrag-alt:a"]);
  });
  it("cloche adressée hors de l'id : orange", () => {
    expect(ids(brueche({ glocken: ok([{ id: 1, an: "ma:MA Eins" }, { id: 2, an: "ma:ma-1" }]) }))).toEqual(["orange:glocke-adresse"]);
  });
  it("ketteBauen bureau : ruptures comptées dans la Zusammenfassung", () => {
    const k = bauen({ konten: ok([]), glocken: ok([{ id: 1 }]) }, "buero");
    expect(k.zusammenfassung).toMatchObject({ rot: 1, orange: 0 });
    expect(k.brueche[0].satz).toMatch(/^Kein Konto/);
  });
});

describe("Dates", () => {
  it("tagVon et tageZwischen", () => {
    expect(tagVon("06.11.26")).toBe("2026-11-06");
    expect(tagVon("2026-12-08T23:30:00Z")).toBe("2026-12-08");
    expect(tagVon("")).toBeNull();
    expect(tageZwischen("2026-12-01", "2026-12-08")).toBe(7);
  });
});
