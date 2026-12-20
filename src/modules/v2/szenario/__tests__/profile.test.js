// §11 — responsabilité par PROFIL, jumeau du bureau, passation et retour. Catalogue : extrait réel du catalogue v2-1216
// (forme identique) ; comptes fictifs « k1… », aucun nom.
import { describe, it, expect } from "vitest";
import katalog from "./_katalog.json";
import { gesamtPruefen } from "../gesamt.js";
import { mitOptionen } from "../krise.js";
import { welt09, OPTIONEN } from "./_welt09.js";
import { schrittFinden, alleSchritte, ergebnisVerantwortung, ergebnisseAusGesamt, bueroZwilling, passationAnlegen, zugriff, rueckkehr, traegerWechsel } from "../profile.js";

const traeger = { profile: [
  { profil: "einsatzleiter", konten: ["k1", "k2"] }, { profil: "fuhrpark", konten: ["k3"] }, { profil: "unterkunft", konten: ["k4"] },
  { profil: "projektmanager", konten: ["k5"] }, { profil: "material", konten: [] }, { profil: "chefin", konten: ["k6"] }, { profil: "statistiker", konten: [] },
] };
const H = 60;

describe("§11.1 une responsabilité par résultat, portée par un profil", () => {
  const g = gesamtPruefen(mitOptionen(welt09(), OPTIONEN.filter((o) => ["E-A", "V-L", "Bett-C"].includes(o.id))));
  const ergebnisse = ergebnisseAusGesamt(g);
  it("ch. 09 : le parc confirme V-R, la Disposition l'équipe, l'hébergement le lit, le chef de projet décide", () => {
    const r = ergebnisVerantwortung({ id: "D09", ergebnisse }, katalog, { traeger });
    const p = (id) => r.beitraege.find((b) => b.ergebnis === id);
    expect(p("B:fahrzeug")).toMatchObject({ profil: "fuhrpark", ressource: "V-R", ablauf: "fahrzeug_schaden", nr: 1, konten: 1, stand: "ok" });
    expect(p("A:team")).toMatchObject({ profil: "einsatzleiter", konten: 2 });
    expect(p("C:bett")).toMatchObject({ profil: "unterkunft", ablauf: "unterkunft", nr: 3 });
    expect(p("dossier:entscheidung")).toMatchObject({ profil: "projektmanager", ablauf: "angebot_auftrag", nr: 5 });
    expect(r.pilot).toEqual({ profil: "projektmanager", rechteZusaetzlich: [], sieht: "Abhängigkeiten und Fristen" });
    expect(r.beitragende).toEqual(["einsatzleiter", "fuhrpark", "unterkunft"]);
    // aucun identifiant de compte, aucune personne ne sort
    expect(JSON.stringify(r)).not.toMatch(/"k\d"/);
    expect(r.cockpit.every((c) => Object.keys(c).sort().join() === "ergebnis,profil,status,verantwortung")).toBe(true);
  });
  it("lu n'est pas fait ; seul le profil métier (ou son suppléant habilité) atteste", () => {
    const ereignisse = { "B:fahrzeug": [{ art: "gelesen", profil: "projektmanager" }, { art: "bestaetigt", profil: "projektmanager" }],
      "C:bett": [{ art: "bestaetigt", profil: "einsatzleiter" }], "A:team": [{ art: "bestaetigt", profil: "einsatzleiter" }] };
    const r = ergebnisVerantwortung({ id: "D09", ergebnisse, ereignisse }, katalog, { traeger });
    const p = (id) => r.beitraege.find((b) => b.ergebnis === id);
    expect(p("B:fahrzeug")).toMatchObject({ gelesen: true, erledigt: false });
    expect(p("B:fahrzeug").abgelehnt[0].profil).toBe("projektmanager");
    expect(p("C:bett")).toMatchObject({ erledigt: true, bestaetigtVon: "einsatzleiter" }); // suppléant du catalogue, habilité
    expect(p("A:team").erledigt).toBe(true);
    expect(r.cockpit.find((c) => c.ergebnis === "B:fahrzeug").status).toBe("gelesen");
  });
  it("Träger non lus → nicht gemessen, jamais 0 ; la paie n'est jamais un pas", () => {
    const r = ergebnisVerantwortung({ id: "D", ergebnisse }, katalog, {});
    expect(r.beitraege.every((b) => b.konten === null && b.stand === "nicht_gemessen")).toBe(true);
    expect(schrittFinden(katalog, "abwesenheit_ersatz", 4)).toBeNull();
    expect(alleSchritte(katalog).some((s) => s.bereich === "lohn")).toBe(false);
  });
});

describe("§11.2 le jumeau des fonctions de bureau : quatre listes", () => {
  const offen = [
    { ablauf: "fahrzeug_schaden", nr: 1, teil: "fuhrpark", frist: 10 * H, dauerMin: 30, engagementId: "B" },
    { ablauf: "fahrzeug_schaden", nr: 2, frist: 30 * H, dauerMin: 60 },
    { ablauf: "unterkunft", nr: 3, frist: 20 * H, engagementId: "C" },
    { ablauf: "abwesenheit_ersatz", nr: 1, frist: 4 * H, dauerMin: 45, engagementId: "A" },
    { ablauf: "wochenbedarf", nr: 1, teil: "material", frist: 8 * H, dauerMin: 20 },
    { ablauf: "abwesenheit_ersatz", nr: 4, frist: 5 * H, dauerMin: 10 },   // paie : jamais lu
  ];
  it("un titulaire absent sur deux : la fonction ne disparaît pas", () => {
    const r = bueroZwilling({ katalog, traeger, abwesend: ["k1", "k3", "k4"], offen, kapazitaet: { chefin: 60, einsatzleiter: null } });
    expect(r.faellig.map((x) => `${x.ablauf}#${x.nr}`)).toEqual(["abwesenheit_ersatz#1", "wochenbedarf#1", "fahrzeug_schaden#1", "unterkunft#3", "fahrzeug_schaden#2"]);
    expect(r.uebernommen.map((x) => [x.ablauf, x.durch, x.anProfil])).toEqual([
      ["abwesenheit_ersatz", "verbleibender Träger", "einsatzleiter"], ["fahrzeug_schaden", "Vertretung", "chefin"]]);
    // V-R : la direction reprend 30 min ; il ne lui reste que 30 min pour l'assurance (60 min) → capacité insuffisante
    expect(r.kapazitaet.map((x) => [x.ablauf, x.nr, x.grund])).toEqual([
      ["wochenbedarf", 1, "Kapazität der Vertretung nicht gemessen"],
      ["unterkunft", 3, "Kapazität der Vertretung nicht gemessen"],
      ["fahrzeug_schaden", 2, "Kapazität der Vertretung reicht nicht"]]);
    expect(r.kapazitaet[2].fehlt).toBe(30);
    expect(r.ohneEmpfaenger).toEqual([]);
    expect(r.faellig.find((x) => x.ablauf === "unterkunft").dauer).toBe("nur Katalogzeile bekannt");
    expect(JSON.stringify(r)).not.toMatch(/"k\d"/);
  });
  it("relais absent aussi → sans destinataire, avec la première échéance à risque", () => {
    const r = bueroZwilling({ katalog, traeger, abwesend: ["k3", "k6", "k4", "k1", "k2"], offen, kapazitaet: {} });
    expect(r.ohneEmpfaenger.map((x) => `${x.ablauf}#${x.nr}`)).toEqual(["abwesenheit_ersatz#1", "wochenbedarf#1", "fahrzeug_schaden#1", "unterkunft#3", "fahrzeug_schaden#2"]);
    expect(r.ersteFrist).toBe(4 * H);
    expect(r.text).toBe("5 fällig · 0 übernommen · 0 Kapazität offen · 5 ohne Empfänger.");
  });
  it("Träger non lus : rien n'est déclaré repris ni perdu", () => {
    const r = bueroZwilling({ katalog, offen });
    expect(r.nichtGemessen.length).toBe(5);
    expect(r.uebernommen.length + r.ohneEmpfaenger.length).toBe(0);
  });
});

describe("§11.3 passation et retour", () => {
  const p = passationAnlegen({ id: "V1", vonProfil: "fuhrpark", anProfil: "chefin", beginn: 0, ende: 48 * H, domaene: ["fuhrpark"],
    rechte: ["fuhrpark", "projekte"], dossiers: [{ id: "V-R", uebertragbar: true, frist: 10 * H }, { id: "Schaden-7", uebertragbar: false, grund: "Versicherung beim Titular" }, { id: "V-L", uebertragbar: true }] });
  it("début, fin, domaine, droits, dossiers transférables et exclus, délais", () => {
    expect(p.rechte).toEqual(["fuhrpark"]);
    expect(p.rechteAbgelehnt).toEqual(["projekte"]);
    expect(p.uebertragen.map((d) => d.id)).toEqual(["V-R", "V-L"]);
    expect(p.ausgeschlossen).toEqual([{ id: "Schaden-7", grund: "Versicherung beim Titular" }]);
    expect(p.fristen).toEqual([600]);
    expect(() => passationAnlegen({ beginn: 10, ende: 10 })).toThrow();
  });
  it("le relais perd la vue à l'échéance, y compris par un ancien lien ou l'assistant", () => {
    expect(zugriff(p, { profil: "chefin", dossierId: "V-R", zeitpunkt: H }).erlaubt).toBe(true);
    for (const kanal of ["ansicht", "link", "assistent"]) expect(zugriff(p, { profil: "chefin", dossierId: "V-R", zeitpunkt: 48 * H, kanal })).toMatchObject({ erlaubt: false, grund: "Vertretung beendet", kanal });
    expect(zugriff(p, { profil: "chefin", dossierId: "Schaden-7", zeitpunkt: H }).erlaubt).toBe(false);
    expect(zugriff(p, { profil: "verwaltung", dossierId: "V-R", zeitpunkt: H }).erlaubt).toBe(false);
  });
  it("au retour : décisions et points ouverts ; un geste après l'échéance n'est pas repris", () => {
    const r = rueckkehr(p, [
      { zeit: 2 * H, dossierId: "V-R", art: "entscheidung", text: "V-R für B bestätigt" },
      { zeit: 3 * H, dossierId: "V-R", art: "erledigt", text: "Übergabe an B erledigt" },
      { zeit: 5 * H, dossierId: "V-L", art: "offen", text: "Mietvertrag angefragt" },
      { zeit: 50 * H, dossierId: "V-L", art: "entscheidung", text: "zu spät" },
    ]);
    expect(r.entscheidungen).toEqual([{ zeit: 120, dossierId: "V-R", text: "V-R für B bestätigt" }]);
    expect(r.offen).toEqual([{ dossierId: "V-L", frist: null, zuletzt: "Mietvertrag angefragt" }]);
    expect(r.ungueltig.length).toBe(1);
    expect(r.text).toBe("1 Entscheidungen während der Vertretung · 1 offen · 1 außerhalb der Vertretung (nicht übernommen).");
  });
  it("le titulaire change : chaque pas reste au profil, seul le nombre de comptes bouge", () => {
    const nachher = { profile: traeger.profile.map((x) => (x.profil === "fuhrpark" ? { profil: "fuhrpark", konten: ["k9"] } : x.profil === "unterkunft" ? { profil: "unterkunft", konten: [] } : x)) };
    const w = traegerWechsel(katalog, traeger, nachher);
    expect(w.schritteBleiben).toBe(true);
    expect(w.zeilen.filter((z) => z.profil === "fuhrpark").every((z) => z.kontenVorher === 1 && z.kontenNachher === 1)).toBe(true);
    expect(w.geaendert.map((z) => [z.ablauf, z.nr, z.standNachher])).toEqual([["unterkunft", 3, "nur_vertreter"], ["wochenbedarf", 1, "nur_vertreter"]]);
    expect(JSON.stringify(w)).not.toMatch(/"k\d"/);
  });
});
