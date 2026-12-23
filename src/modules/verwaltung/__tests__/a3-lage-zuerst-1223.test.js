// A3-PERSONAL · 23.12.2026 — INFO-STANDARD : la première vue du Personal. Règles pures, personnes inventées.
import { describe, it, expect } from "vitest";
import { nachweisLage, antragFaelle, abwesenheitLage, urlaubLage, stammLage, schulungLage, psaLage, gruppeVon, ordnen, personalLageAn } from "../personalLage.js";
import { nachweisZeilen, stammBefund, unterweisungBefund } from "../../zwillingRegler/verhalten/personalZwilling.js";
import { abwesenheitsListe, heuteAbwesend, krankOhneAU } from "../../abwesenheit/logic.js";

const H = "2026-12-23";
const sch = (name, datum, x = {}) => ({ maId: "id-" + name, name, datum, funktion: "100 SI", von: "07:00", bis: "15:00", baustelle: "Musterbau", ...x });
/** Les règles valables pour TOUTE ligne : le nombre est sa liste, les sept réponses y sont, aucun mot banni seul. */
function ganz(lage) {
  for (const f of lage.faelle) {
    expect(f.liste.length, f.id).toBe(f.anzahl);
    for (const k of ["was", "wen", "seit", "warum", "folge", "woher"]) expect(String(f[k]).trim(), `${f.id} ${k}`).not.toBe("");
    expect(f.tun.text && f.tun.dran, f.id).toBeTruthy();
    expect(JSON.stringify(f), f.id).not.toMatch(/undefined|NaN|null|Invalid/);
  }
  expect(lage.satz).not.toMatch(/undefined|NaN/);
}

it("sans la carte des clés : AUS", () => { expect(personalLageAn()).toBe(false); });

describe("l'ordre", () => {
  it("jetzt seulement pendant la Schicht ; nuit comprise ; puis heute, Woche, später", () => {
    const s = sch("A", H); expect(gruppeVon(s, H, "09:30")).toBe("jetzt"); expect(gruppeVon(s, H, "06:59")).toBe("heute"); expect(gruppeVon(s, H, "15:00")).toBe("heute");
    expect(gruppeVon(sch("A", H, { von: "20:00", bis: "05:00" }), H, "23:30")).toBe("jetzt");
    expect(gruppeVon(sch("A", "2026-12-29"), H)).toBe("woche"); expect(gruppeVon(sch("A", "2026-12-30"), H)).toBe("spaeter");
    expect(ordnen([{ id: 1, gruppe: "woche", stunden: 90 }, { id: 2, gruppe: "heute", stunden: 8 }, { id: 3, gruppe: "heute", stunden: 16 }, { id: 4, gruppe: "jetzt", stunden: 1 }].map((x) => ({ anzahl: 1, ...x }))).map((x) => x.id)).toEqual([4, 3, 2, 1]);
  });
});

describe("Dokumente", () => {
  const typ = { id: "sipo", name: "Probe-Schein", kategorie: "befaehigung", pflichtFuer: ["100 SI"], warnungTage: [30, 7] };
  const ma = [{ id: "id-Alba", name: "Alba" }, { id: "id-Bruno", name: "Bruno" }];
  const zeile = (x) => ({ art: "ablauf", wer: "Alba", was: "Probe-Schein", maId: "id-Alba", typId: "sipo", ablaufAm: "2026-12-18", datum: H, betroffen: [sch("Alba", H), sch("Alba", "2026-12-24")], ...x });
  it("une personne, un papier = une ligne avec toutes ses Schichten ; le nombre est la liste", () => {
    const l = nachweisLage({ zeilen: [zeile()], schichten: [sch("Alba", H), sch("Alba", "2026-12-24"), sch("Bruno", H)], heute: H, uhrzeit: "05:00" }); ganz(l);
    expect(l.satz).toBe("1 von 2 eingeplanten Personen der nächsten sechs Wochen ist bereit, bei 1 ist noch etwas zu tun.");
    expect(l.faelle[0]).toMatchObject({ was: "Alba: Probe-Schein ist abgelaufen", wen: "2 Schichten (16 Std.) · Musterbau", gruppe: "heute", stunden: 16, tun: { art: "anfordern", maId: "id-Alba", typId: "sipo" } });
    expect(l.faelle[0].seit).toBe("abgelaufen seit 18.12. · nächste betroffene Schicht heute, 07:00 Uhr");
  });
  it("sort des vraies règles de la planification (nachweisZeilen), champs compris", () => {
    const schichten = [sch("Alba", H), sch("Bruno", "2027-01-04")];
    const zeilen = nachweisZeilen({ mitarbeiter: ma, dokumentTypen: [typ], maDokumente: [{ id: "d1", typId: "sipo", mitarbeiterId: "id-Alba", ablaufAm: "2026-12-18", pruefung: "geprueft" }], schichten, heute: H });
    for (const z of zeilen) { expect(z.betroffen).toHaveLength(z.anzahl); expect(z.typId).toBe("sipo"); }
    ganz(nachweisLage({ zeilen, schichten, heute: H }));
  });
  it("Vorsorge : jamais le nom de la pièce, jamais « anfordern »", () => {
    const med = { id: "m1", name: "GEHEIMTYP", kategorie: "medizinisch", pflichtFuer: ["100 SI"] };
    const schichten = [sch("Alba", H)], zeilen = nachweisZeilen({ art: "medizinisch", mitarbeiter: ma, dokumentTypen: [med], maDokumente: [{ id: "d", typId: "m1", mitarbeiterId: "id-Alba", ablaufAm: "2026-12-01", pruefung: "geprueft" }], schichten, heute: H });
    const l = nachweisLage({ zeilen, schichten, heute: H, vorsorge: true }); expect(JSON.stringify(l)).not.toContain("GEHEIMTYP"); expect(JSON.stringify(l)).not.toContain("m1\""); ganz(l);
  });
  it("périmé sans Schicht : une seule ligne pour tous, jamais compté deux fois ; rien à faire = une phrase", () => {
    const bald = [{ status: "abgelaufen", mitarbeiterId: "id-Alba", typId: "sipo", maName: "Alba", typName: "Probe-Schein", ablaufAm: "2026-12-18" }, { status: "abgelaufen", mitarbeiterId: "id-C", typId: "eh", maName: "Cleo", typName: "Erste Hilfe", ablaufAm: "2026-12-03" }, { status: "laeuft_ab", mitarbeiterId: "id-D", typId: "eh", ablaufAm: "2027-01-03" }];
    const l = nachweisLage({ zeilen: [zeile()], schichten: [sch("Alba", H)], bald, heute: H }); ganz(l); expect(l.faelle).toHaveLength(2); expect(l.faelle[1].liste).toEqual(["Cleo · Erste Hilfe · abgelaufen 03.12."]);
    expect(nachweisLage({ schichten: [sch("Alba", H)], heute: H })).toEqual({ satz: "Die eine eingeplante Person der nächsten sechs Wochen ist nicht wegen eines Nachweises gesperrt.", faelle: [] });
    expect(nachweisLage({ heute: H }).satz).toBe("In den nächsten sechs Wochen ist niemand eingeplant.");
  });
});

describe("ce qui n'est plus à sauver, ce qui est caché", () => {
  it("la Schicht d'aujourd'hui déjà finie ne compte plus, celle de cette nuit oui", () => {
    const z = { art: "ablauf", wer: "Alba", was: "Probe-Schein", maId: "id-Alba", typId: "sipo", ablaufAm: "2026-12-18", betroffen: [sch("Alba", H), sch("Alba", H, { von: "22:00", bis: "06:00" })] };
    const um = (uhrzeit, betroffen = z.betroffen) => nachweisLage({ zeilen: [{ ...z, betroffen }], schichten: betroffen, heute: H, uhrzeit });
    expect(um("14:59").faelle[0].anzahl).toBe(2); expect(um("15:00").faelle[0].anzahl).toBe(1); ganz(um("15:00")); expect(um("15:00", [z.betroffen[0]])).toEqual({ satz: "In den nächsten sechs Wochen ist niemand eingeplant.", faelle: [] });
  });
  it("une pièce que le serveur cache à ce profil : le fait, pas une histoire inventée", () => {
    const schichten = [sch("Alba", H)], l = nachweisLage({ zeilen: [{ art: "pruef", verdeckt: true, wer: "Alba", was: "Pflichtnachweis", maId: "id-Alba", typId: "x", betroffen: schichten }], schichten, heute: H }); ganz(l);
    expect(l.faelle[0].was).toBe("Alba ist dafür noch nicht freigegeben"); expect(l.faelle[0].warum).toContain("für dein Profil nicht sichtbar"); expect(l.faelle[0].tun.art).toBe("akte");
  });
});

describe("Abwesenheiten", () => {
  const antraege = [
    { id: "u1", typ: "urlaub", name: "Nico", von: "2026-12-21", bis: "2026-12-27", status: "genehmigt", grund: "GEHEIM-U" },
    { id: "k1", typ: "krank", name: "Piet", von: "2026-12-20", bis: "2026-12-24", status: "genehmigt", grund: "GEHEIM-K" },
    { id: "a1", typ: "abwesend", name: "Rosa", von: "2026-12-23", bis: "2026-12-23", status: "genehmigt", grund: "GEHEIM-A" },
    { id: "u2", typ: "urlaub", name: "Oda", von: "2026-12-30", bis: "2027-01-03", status: "eingereicht", erstellt: "2026-12-20T08:00:00Z", grund: "GEHEIM-O" }];
  const schichten = [sch("Nico", "2026-12-24"), sch("Piet", H), sch("Rosa", H, { von: "20:00", bis: "04:00" }), sch("Oda", "2026-12-30"), sch("Alba", H)];
  const rechne = (x = {}) => { const liste = abwesenheitsListe({ antraege, heute: H }); return abwesenheitLage({ liste, heuteWeg: heuteAbwesend(liste), gesamt: 5, antraege, schichten, au: krankOhneAU(antraege, H), heute: H, uhrzeit: "09:00", ...x }); };
  it("la phrase, l'ordre, et chaque nombre est sa liste", () => {
    const l = rechne(); ganz(l);
    expect(l.satz).toBe("Heute fehlen 3 von 5 Kollegen. 3 Schichten (24 Std.) der nächsten sechs Wochen sind noch mit Abwesenden besetzt.");
    expect(l.faelle.map((f) => f.id)).toEqual(["weg|piet", "weg|rosa", "weg|nico", "antrag|u2", "au"].map((x) => l.faelle.find((f) => f.id.toLowerCase() === x)?.id));
    expect(l.faelle[0]).toMatchObject({ gruppe: "jetzt", was: "Piet ist abwesend, steht aber noch im Plan" });
  });
  it("jamais un motif ; un absent n'est jamais dit « krank » dans sa ligne", () => {
    const l = rechne(); expect(JSON.stringify(l)).not.toContain("GEHEIM");
    for (const f of l.faelle.filter((x) => x.id.startsWith("weg|"))) expect(JSON.stringify(f)).not.toMatch(/krank|Urlaub/i);
    expect(l.faelle.find((f) => f.id === "weg|rosa").seit).toContain("abwesend 23.12.");
  });
  it("un profil sans la santé : la maladie arrive en « abwesend », aucune ligne AU", () => {
    const masque = antraege.map((a) => (a.typ === "krank" ? { ...a, typ: "abwesend", grund: undefined } : a)), liste = abwesenheitsListe({ antraege: masque, heute: H });
    const l = abwesenheitLage({ liste, heuteWeg: heuteAbwesend(liste), gesamt: 5, antraege: masque, schichten, au: krankOhneAU(masque, H), heute: H }); ganz(l); expect(JSON.stringify(l)).not.toMatch(/krank/i);
  });
  it("Freigabe ouverte : le geste est la décision ; pas lu : pas de faux zéro ; personne : « alle da »", () => {
    expect(rechne({ freigaben: [{ antragId: "u1", status: "offen" }] }).faelle.find((f) => f.id === "weg|nico").tun).toMatchObject({ art: "freigabe", id: "u1" });
    expect(rechne({ gelesen: false })).toEqual({ satz: "Die Abwesenheiten konnten nicht geladen werden. Wer heute fehlt, ist deshalb nicht bekannt.", faelle: [] });
    expect(abwesenheitLage({ gesamt: 5, heute: H }).satz).toBe("Heute fehlt niemand, alle 5 Kollegen sind da. Keine geplante Schicht ist mit einem Abwesenden besetzt.");
  });
});

describe("Urlaub, Stammdaten", () => {
  it("une demande avec ses Schichten ; l'Anspruch manquant une fois pour tous, pressé avant le 31.12", () => {
    const antraege = [{ id: "u2", typ: "urlaub", name: "Oda", von: "2026-12-30", bis: "2027-01-03", status: "eingereicht" }, { id: "x", typ: "krank", name: "P", von: H, status: "eingereicht" }];
    const l = urlaubLage({ antraege, schichten: [sch("Oda", "2026-12-30")], ohneAnspruch: [{ id: "1", name: "A" }, { id: "2", name: "B" }], konten: 5, heute: H }); ganz(l);
    expect(l.satz).toBe("1 Urlaubsantrag wartet auf eine Antwort. Bei 3 von 5 Kollegen ist der Anspruch eingetragen.");
    expect(l.faelle.map((f) => [f.id, f.gruppe])).toEqual([["anspruch", "woche"], ["antrag|u2", "spaeter"]]); expect(l.faelle[1].seit).toContain("Datum der Anfrage nicht eingetragen");
    expect(urlaubLage({ antraege: null, heute: H }).satz).toContain("konnten nicht geladen werden"); expect(antragFaelle({ antraege: [{ ...antraege[0], status: "genehmigt" }], heute: H })).toEqual([]);
  });
  it("Stammdaten : chantier sans adresse, e-mail seulement pour qui écrit les fiches, les Nachweise en renvoi", () => {
    const mitarbeiter = [{ id: "id-A", name: "A", email: "" }, { id: "id-B", name: "B", email: "b@beispiel.test" }], schichten = [sch("A", "2026-12-24"), sch("B", "2027-01-05", { baustelle: "Zweitbau" })];
    const x = { befundZeilen: [{ key: "nw|1" }], mitarbeiter, ohneAdresse: new Set(["Musterbau"]), schichten, heute: H }; const l = stammLage({ ...x, kontaktLesbar: true }); ganz(l);
    expect(l.faelle.map((f) => f.id).sort()).toEqual(["adresse", "email"]); expect(l.verweis.view).toBe("dokumente"); expect(stammLage(x).faelle.map((f) => f.id)).toEqual(["adresse"]);
  });
  it("Austritt et Aufnahme viennent du vrai Befund", () => {
    const sd = { mitarbeiter: [{ id: "id-N", name: "Neu", eintritt: "2026-12-20" }], austritte: {} }, schichten = [sch("Neu", "2026-12-28", { maId: "id-N" })];
    const b = stammBefund({ sd, weeks: [], schichten, heute: H }); const l = stammLage({ befundZeilen: b.zeilen, mitarbeiter: sd.mitarbeiter, schichten, heute: H }); ganz(l);
    const aus = stammLage({ befundZeilen: [{ key: "aus|1", art: "austritt", wer: "Weg", tag: "20.12.", schichten: [sch("Weg", H)] }], schichten: [], heute: H }); ganz(aus); expect(aus.faelle[0].was).toBe("Weg ist ausgetreten, steht aber noch im Plan");
  });
});

describe("Schulungen", () => {
  const ma = [{ id: "id-Alba", name: "Alba" }, { id: "id-Bruno", name: "Bruno" }, { id: "id-Cleo", name: "Cleo" }];
  const schichten = [sch("Alba", H), sch("Alba", "2026-12-28"), sch("Bruno", "2026-12-28"), sch("Cleo", "2026-12-24")];
  const lage = (schulungen) => { const l = schulungLage({ schulungen, unterweisung: unterweisungBefund({ mitarbeiter: ma, schulungen, schichten, heute: H }).zeilen, mitarbeiter: ma, schichten, heute: H, uhrzeit: "05:00" }); ganz(l); return l; };
  it("eine Schicht in der Schulung : nur die der Person ; ohne Person : alle", () => {
    const eine = lage([{ id: "s1", mitarbeiterId: "id-Alba", thema: "Probe-Kurs", von: "2026-12-28", bis: "2026-12-29" }]).faelle.find((f) => f.id === "schulung|s1");
    expect(eine.anzahl).toBe(1); expect(eine.was).toContain("Alba ist in der Schulung"); expect(eine.gruppe).toBe("woche"); expect(eine.tun).toMatchObject({ art: "plan", datum: "2026-12-28" });
    const alle = lage([{ id: "s2", mitarbeiterId: null, thema: "Probe-Kurs", datum: "2026-12-28" }]).faelle.find((f) => f.id === "schulung|s2");
    expect(alle.anzahl).toBe(2); expect(alle.liste.join()).toContain("Bruno");
  });
  it("vorbei oder gelöscht zählt nicht ; ohne Eintrag : eine Zeile für alle", () => {
    const l = lage([{ id: "s3", mitarbeiterId: "id-Alba", thema: "Alt", datum: "2026-12-01" }, { id: "s4", mitarbeiterId: "id-Bruno", thema: "Weg", datum: "2026-12-28", deletedAt: "x" }]);
    expect(l.faelle.map((f) => f.id)).toEqual(["uw|ohne"]); expect(l.faelle[0].anzahl).toBe(2); expect(l.satz).toBe("Heute läuft keine Schulung, geplant ist keine weitere.");
  });
  it("dieselbe abgelaufene Unterweisung bei zwei Kollegen : EINE Zeile, und kein Wort von Sperre als Drohung", () => {
    const l = lage([{ id: "s5", mitarbeiterId: null, thema: "Jahresunterweisung", datum: "2025-12-01", ablaufAm: "2026-12-24" }]);
    const f = l.faelle.find((x) => x.id === "uw|Jahresunterweisung"); expect(f.anzahl).toBe(2); expect(f.folge).toContain("sperrt sie dafür nicht");
  });
});

describe("PSA & Kleidung", () => {
  const artikel = [{ id: "a1", name: "Probe-Helm", bestand: 0, mindest: 5 }, { id: "a2", name: "Probe-Weste", groesse: "L", bestand: 2, mindest: 10 }, { id: "a3", name: "Probe-Schuh", bestand: 9, mindest: 3 }, { id: "a4", name: "Weg", bestand: 0, mindest: 9, deletedAt: "x" }];
  const lage = (bestellungen) => { const l = psaLage({ artikel, bestellungen, schichten: [sch("Alba", H)], heute: H, uhrzeit: "05:00" }); ganz(l); return l; };
  it("nicht bestellt und bestellt sind zwei Ursachen ; geliefert zählt nicht als offen", () => {
    const l = lage([{ id: "b1", artikelId: "a2", status: "bestellt", datum: "2026-12-10" }, { id: "b2", artikelId: "a1", status: "geliefert", datum: "2026-12-01" }]);
    expect(l.satz).toBe("1 von 3 PSA-Artikeln ist ausreichend da."); expect(l.faelle.map((f) => [f.id, f.gruppe, f.anzahl])).toEqual([["psa|offen", "woche", 1], ["psa|bestellt", "spaeter", 1]]);
    expect(l.faelle[0].liste).toEqual(["Probe-Helm · Bestand 0 von mindestens 5"]); expect(l.faelle[1].seit).toContain("10.12.");
  });
  it("nichts erfasst ist kein « alles da »", () => {
    expect(psaLage({ heute: H }).satz).toContain("nicht bekannt"); expect(psaLage({ artikel: [{ id: "a", name: "X", bestand: 1 }], heute: H }).satz).toContain("soweit ein Mindestbestand eingetragen ist");
  });
  it("nur die Quittungen gerechnet : dieselben Zeilen wie mit allen Nachweisen", () => {
    const typen = [{ id: "q", name: "Probe-Quittung", kategorie: "psa_quittung", pflicht: true }, { id: "s", name: "Probe-Schein", kategorie: "schein", pflicht: true }];
    const docs = [{ id: "d1", typId: "q", mitarbeiterId: "id-Alba", ablaufAm: "2026-12-01", pruefung: "geprueft" }, { id: "d2", typId: "s", mitarbeiterId: "id-Alba", ablaufAm: "2026-12-01", pruefung: "geprueft" }];
    const g = { art: "psa", mitarbeiter: [{ id: "id-Alba", name: "Alba" }], schichten: [sch("Alba", H)], heute: H };
    const alle = nachweisZeilen({ ...g, maDokumente: docs, dokumentTypen: typen }); expect(alle).toHaveLength(1);
    expect(nachweisZeilen({ ...g, maDokumente: docs.slice(0, 1), dokumentTypen: typen.slice(0, 1) })).toEqual(alle);
  });
});
