// ============================================================
//  LES 200 SCÉNARIOS — ③ UNE JOURNÉE ORDINAIRE CHEZ JOSAN (66 à 95)
//
//  Ici on ne teste plus des fonctions : on suit des GENS. Lundi 03.08.2026,
//  chantier Kaiserslautern Hbf. Dorian et Timon y sont planifiés, Anna tient
//  la Verwaltung, Romuald la Materialwirtschaft, Lili la paie.
//
//  Chaque scénario est un geste que quelqu'un fait vraiment dans l'app, et
//  ce que ce geste déclenche AILLEURS. C'est cette traversée qui compte :
//  un module qui marche seul ne prouve rien.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { materialRepository } from "../modules/material/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { notificationsRepository } from "../modules/notifications/repository.js";
import { fahrgemeinschaftRepository } from "../modules/fahrgemeinschaft/repository.js";
import { fahrgemeinschaftEmpfehlung, baustellenMitBedarf } from "../modules/fahrgemeinschaft/logic.js";
import { emptyBlock } from "../lib/woche.js";

const LUNDI_ISO = "2026-08-03";
const LUNDI = new Date(LUNDI_ISO + "T00:00:00").toISOString();

const EQUIPE = [
  { id: "ma-dorian", name: "Enno Sandmark", start: "Hauptstr. 3, 67655 Kaiserslautern" },
  { id: "ma-timon", name: "Linus Tannreich", start: "Mainzer Str. 12, 67655 Kaiserslautern" },
  { id: "ma-fabian", name: "Arvid Brachfeld", start: "Kaiserstr. 40, 76131 Karlsruhe" },
];

function chantier(noms, uhrzeit = "06:00-14:30") {
  const b = emptyBlock();
  b.titles[0] = "Kaiserslautern Hbf";
  b.days[0] = { ...b.days[0], uhrzeit, kunde: "InfraGo", anr: "A-2291", status: "" };
  b.pers = noms.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === 0
    ? { gemeldet: n, abgerechnet: "", funktion: "100 SI" }
    : { gemeldet: "", abgerechnet: "", funktion: "" })) }));
  return b;
}
const SEMAINE = [{ tag: "KW32", monday: LUNDI, blocks: [chantier(EQUIPE.map((m) => m.name))] }];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
describe("③ 05 h 30 — le départ : qui monte avec qui", () => {
  it("066 · l'Einsatzleitung demande quels chantiers valent la question du covoiturage", async () => {
    const liste = baustellenMitBedarf({ weeks: SEMAINE, datumIso: LUNDI_ISO });
    expect(liste[0].baustelle).toBe("Kaiserslautern Hbf");
    expect(liste[0].anzahl, "trois personnes y sont planifiées").toBe(3);
  });

  it("067 · l'app recommande de faire monter ensemble ceux qui HABITENT ensemble", () => {
    const r = fahrgemeinschaftEmpfehlung({ weeks: SEMAINE, datumIso: LUNDI_ISO,
      baustelle: "Kaiserslautern Hbf", mitarbeiter: EQUIPE });
    expect(r.vorschlaege).toHaveLength(1);
    expect(r.vorschlaege[0].mitglieder.map((m) => m.name).sort())
      .toEqual(["Enno Sandmark", "Linus Tannreich"]);
  });

  it("068 · Fabian, qui habite Karlsruhe, n'est pas embarqué de force — et on dit pourquoi", () => {
    const r = fahrgemeinschaftEmpfehlung({ weeks: SEMAINE, datumIso: LUNDI_ISO,
      baustelle: "Kaiserslautern Hbf", mitarbeiter: EQUIPE });
    expect(r.alleine.map((x) => x.name)).toEqual(["Arvid Brachfeld"]);
    expect(r.alleine[0].grund).toMatch(/derselben Wohngegend/);
  });

  it("069 · sans permis au dossier, le Fuhrpark ne peut pas affecter la voiture", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 214", typ: "auto" });
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: "ma-dorian",
      mitarbeiterName: "Enno Sandmark" })).rejects.toThrow(/Führerschein/);
  });

  it("070 · Anna saisit le permis de Dorian — l'affectation passe alors", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 214", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-dorian",
      { nummer: "B-1234", klassen: "B", gueltigBis: "2031-05-31" });
    const r = await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: "ma-dorian",
      mitarbeiterName: "Enno Sandmark", akteur: "Fuhrpark" });
    expect(r.mitarbeiterId).toBe("ma-dorian");
  });

  it("071 · Dorian est prévenu par la cloche qu'il a la voiture", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 214", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-dorian", { nummer: "B-1", klassen: "B", gueltigBis: "2031-01-01" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: "ma-dorian", mitarbeiterName: "Enno Sandmark", akteur: "Fuhrpark" });
    const n = await notificationsRepository.list({ art: "ma", id: "ma-dorian" });
    expect(n.some((x) => /Fahrzeug/.test(x.titel || ""))).toBe(true);
  });

  it("072 · le Fuhrpark retire la voiture à Dorian pour la donner à Timon — Dorian l'apprend", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 214", typ: "auto" });
    for (const id of ["ma-dorian", "ma-timon"])
      await fuhrparkRepository.fuehrerscheinSetzen(id, { nummer: "B-" + id, klassen: "B", gueltigBis: "2031-01-01" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: "ma-dorian", mitarbeiterName: "Enno Sandmark", akteur: "Fuhrpark" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: "ma-timon", mitarbeiterName: "Linus Tannreich", akteur: "Fuhrpark" });
    const n = await notificationsRepository.list({ art: "ma", id: "ma-dorian" });
    expect(n.some((x) => /nicht mehr zugeordnet/i.test(x.titel || "")),
      "sinon il reste comptable d'un véhicule qu'il a rendu").toBe(true);
  });

  it("073 · une voiture AU GARAGE ne peut pas partir en covoiturage (§12)", async () => {
    await expect(fahrgemeinschaftRepository.anlegen({
      datum: LUNDI_ISO, baustelle: "Kaiserslautern Hbf", fahrerId: "ma-dorian",
      fahrerName: "Enno Sandmark", fahrzeugId: "fz-kaputt", plaetze: 3,
      fahrzeuge: [{ id: "fz-kaputt", kennzeichen: "GG-JS 152", typ: "auto", status: "werkstatt", tuevBis: "2031-01-01" }],
    }, "Einsatzleitung")).rejects.toThrow(/Werkstatt/);
  });

  it("074 · une voiture au TÜV expiré non plus — c'est une interdiction légale", async () => {
    await expect(fahrgemeinschaftRepository.anlegen({
      datum: LUNDI_ISO, baustelle: "Kaiserslautern Hbf", fahrerId: "ma-dorian",
      fahrerName: "Enno Sandmark", fahrzeugId: "fz-tuev", plaetze: 3,
      fahrzeuge: [{ id: "fz-tuev", kennzeichen: "GG-JS 200", typ: "auto", status: "verfuegbar", tuevBis: "2020-01-01" }],
    }, "Einsatzleitung")).rejects.toThrow(/TÜV/);
  });

  it("075 · la Fahrt part avec la bonne voiture, et Timon monte dedans", async () => {
    const flotte = [{ id: "fz-ok", kennzeichen: "GG-JS 214", typ: "auto", status: "verfuegbar", tuevBis: "2031-01-01" }];
    const f = await fahrgemeinschaftRepository.anlegen({
      datum: LUNDI_ISO, baustelle: "Kaiserslautern Hbf", abfahrtZeit: "05:30",
      fahrerId: "ma-dorian", fahrerName: "Enno Sandmark", fahrzeugId: "fz-ok",
      plaetze: 4, fahrzeuge: flotte }, "Einsatzleitung");
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-timon", name: "Linus Tannreich" }, "Einsatzleitung");
    const [fahrt] = await fahrgemeinschaftRepository.liste();
    expect(fahrt.mitfahrer.map((m) => m.name)).toEqual(["Linus Tannreich"]);
  });

  it("076 · une deuxième voiture vers le MÊME chantier exige un motif (Bloc 25)", async () => {
    const flotte = [{ id: "fz-ok", kennzeichen: "GG-JS 214", typ: "auto", status: "verfuegbar", tuevBis: "2031-01-01" }];
    const base = { datum: LUNDI_ISO, baustelle: "Kaiserslautern Hbf", fahrzeugId: "fz-ok", plaetze: 4, fahrzeuge: flotte };
    await fahrgemeinschaftRepository.anlegen({ ...base, fahrerId: "ma-dorian", fahrerName: "Enno Sandmark" }, "EL");
    await expect(fahrgemeinschaftRepository.anlegen({ ...base, fahrerId: "ma-fabian", fahrerName: "Arvid Brachfeld" }, "EL"))
      .rejects.toThrow(/Grund/);
  });
});

// ============================================================
describe("③ 06 h 15 — le matériel quitte le Lager", () => {
  const lager = async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "ATWS-Signalgeber", kategorie: "atws", bestand: 12, einheit: "Stk", preis: 320 });
    return a.id;
  };

  it("077 · Romuald sort deux ATWS pour le chantier — le mouvement est tracé", async () => {
    const id = await lager();
    const b = await materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 2, wer: "Romuald Nya",
      empfaenger: "Enno Sandmark", empfaengerId: "ma-dorian", empfaengerGeplant: true });
    expect(b.menge).toBe(2);
    expect(b.empfaenger, "on saura qui relancer si ça ne revient pas").toBe("Enno Sandmark");
  });

  it("078 · une sortie SANS destinataire est refusée (§8)", async () => {
    const id = await lager();
    await expect(materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 2, wer: "Romuald Nya" }))
      .rejects.toThrow(/Empfänger ist Pflicht/);
  });

  it("079 · remettre à quelqu'un de NON planifié exige un motif écrit", async () => {
    const id = await lager();
    await expect(materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 2, wer: "Romuald", empfaenger: "Arvid Brachfeld",
      empfaengerGeplant: false })).rejects.toThrow(/Grund ist Pflicht/);
  });

  it("080 · avec le motif, la sortie passe — et le motif reste écrit", async () => {
    const id = await lager();
    const b = await materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 2, wer: "Romuald", empfaenger: "Arvid Brachfeld",
      empfaengerGeplant: false, abweichungGrund: "holt für das Team ab" });
    expect(b.abweichungGrund).toBe("holt für das Team ab");
  });

  it("081 · on ne sort pas plus que ce qu'il y a au Lager", async () => {
    const id = await lager();
    await expect(materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 99, wer: "Romuald",
      empfaenger: "Enno Sandmark", empfaengerGeplant: true }))
      .rejects.toThrow(/nicht im Lager verfügbar/);
  });

  it("082 · le double scan dans les 10 secondes est reconnu et refusé (Bloc 19)", async () => {
    const id = await lager();
    const arg = { artikelId: id, typ: "ausgabe", baustelle: "Kaiserslautern Hbf", menge: 2,
      wer: "Romuald", empfaenger: "Enno Sandmark", empfaengerGeplant: true };
    await materialRepository.bewegungBuchen(arg);
    await expect(materialRepository.bewegungBuchen(arg)).rejects.toThrow(/Doppelter Scan/);
  });

  it("083 · une quantité différente, elle, passe tout de suite — ce n'est pas un double", async () => {
    const id = await lager();
    const arg = { artikelId: id, typ: "ausgabe", baustelle: "Kaiserslautern Hbf",
      wer: "Romuald", empfaenger: "Enno Sandmark", empfaengerGeplant: true };
    await materialRepository.bewegungBuchen({ ...arg, menge: 2 });
    const b = await materialRepository.bewegungBuchen({ ...arg, menge: 3 });
    expect(b.menge).toBe(3);
  });

  it("084 · le stock du Lager baisse de ce qui est sorti", async () => {
    const id = await lager();
    await materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 5, wer: "Romuald",
      empfaenger: "Enno Sandmark", empfaengerGeplant: true });
    const S = await materialRepository.uebersicht();
    const sorties = S.bewegungen.filter((b) => b.typ === "ausgabe");
    expect(sorties.reduce((s, b) => s + b.menge, 0)).toBe(5);
  });

  it("085 · le matériel DÉPOSÉ sur place attend l'accusé de Dorian — et il le donne", async () => {
    // Nuance du modèle : une remise en MAIN PROPRE n'a rien à confirmer, la
    // personne est devant vous. C'est le DÉPÔT (« am Ausgabeort ablegen »)
    // qui ouvre une confirmation différée — et c'est là que l'accusé compte.
    const id = await lager();
    const b = await materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 2, wer: "Romuald",
      empfaenger: "Enno Sandmark", empfaengerId: "ma-dorian", empfaengerGeplant: true,
      uebergabeArt: "depot" });
    const r = await materialRepository.uebergabeBestaetigen(b.id, "Enno Sandmark",
      { zustand: "einsatzbereit", annahme: "voll" });
    expect(r.empfangBestaetigt || r.annahme, "l'accusé est écrit sur le mouvement").toBeTruthy();
  });

  it("085b · une remise en main propre n'attend AUCUN accusé — la confirmer n'a pas de sens", async () => {
    const id = await lager();
    const b = await materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 2, wer: "Romuald",
      empfaenger: "Enno Sandmark", empfaengerGeplant: true });
    await expect(materialRepository.uebergabeBestaetigen(b.id, "Enno Sandmark", { annahme: "voll" }))
      .rejects.toThrow(/nicht gefunden/);
  });

  it("086 · le matériel transféré vers un AUTRE chantier garde ses deux bouts", async () => {
    const id = await lager();
    await materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 4, wer: "Romuald",
      empfaenger: "Enno Sandmark", empfaengerGeplant: true });
    const t = await materialRepository.transferBuchen({ artikelId: id,
      vonBaustelle: "Kaiserslautern Hbf", nachBaustelle: "Speyer Bf", menge: 2,
      wer: "Romuald", grund: "Bedarf Speyer", empfaenger: "Linus Tannreich", empfaengerGeplant: true });
    expect(t).toBeTruthy();
    const S = await materialRepository.uebersicht();
    expect(S.bewegungen.filter((b) => b.quelle === "transfer")).toHaveLength(2);
  });

  it("087 · un transfert vers un chantier qui n'existe plus est refusé", async () => {
    const id = await lager();
    await materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 4, wer: "R",
      empfaenger: "Enno Sandmark", empfaengerGeplant: true });
    await expect(materialRepository.transferBuchen({ artikelId: id,
      vonBaustelle: "Kaiserslautern Hbf", nachBaustelle: "Chantier Fantôme", menge: 1,
      wer: "R", grund: "x", empfaenger: "Timon", empfaengerGeplant: true,
      gueltigeBaustellen: ["Kaiserslautern Hbf", "Speyer Bf"] }))
      .rejects.toThrow(/existiert nicht mehr/);
  });

  it("088 · une sortie annulée rend le matériel — et l'écriture d'origine RESTE", async () => {
    const id = await lager();
    const b = await materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 3, wer: "Romuald",
      empfaenger: "Enno Sandmark", empfaengerGeplant: true });
    const r = await materialRepository.ausgabeStornieren(b.id, "Romuald Nya", "Falsch gebucht", { rolle: "material" });
    expect(r.storniert.storniert, "l'historique ne se réécrit pas").toBe(true);
    expect(r.rueck.menge).toBe(3);
  });

  it("089 · un storno SANS motif est refusé — il ne se défend pas devant un contrôleur", async () => {
    const id = await lager();
    const b = await materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 1, wer: "R",
      empfaenger: "Enno Sandmark", empfaengerGeplant: true });
    await expect(materialRepository.ausgabeStornieren(b.id, "Romuald", undefined, { rolle: "material" }))
      .rejects.toThrow(/Pflicht/);
  });

  it("090 · le soir, Dorian rend le matériel avec photo — la Prüfung s'ouvre", async () => {
    const id = await lager();
    await materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 2, wer: "Romuald",
      empfaenger: "Enno Sandmark", empfaengerId: "ma-dorian", empfaengerGeplant: true });
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: id,
      baustelle: "Kaiserslautern Hbf", menge: 2, maId: "ma-dorian", maName: "Enno Sandmark",
      fotoId: "foto-1", zustand: "gebraucht" });
    expect(r.id).toBeTruthy();
    const S = await materialRepository.uebersicht();
    expect(S.rueckgaben).toHaveLength(1);
  });
});

// ============================================================
describe("③ 12 h 00 — l'avance sur salaire de Timon", () => {
  it("091 · Timon demande 300 € d'avance depuis son téléphone", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      typ: "vorschuss", maId: "ma-timon", name: "Linus Tannreich", betrag: 300,
      grund: "Kaution Wohnung" });
    expect(a.status).toBe("beantragt");
  });

  it("092 · la Verwaltung approuve — la demande passe en genehmigt", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      typ: "vorschuss", maId: "ma-timon", name: "Linus Tannreich", betrag: 300 });
    const r = await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeiter: "Anna (Verwaltung)" });
    expect(r.status).toBe("genehmigt");
  });

  it("093 · le Lohn VOIT l'avance dans son onglet Abzüge (n°114)", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      typ: "vorschuss", maId: "ma-timon", name: "Linus Tannreich", betrag: 300 });
    await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeiter: "Anna" });
    const u = await sonstigeAntraegeRepository.uebersicht();
    const vors = (u.antraege || []).filter((x) => x.typ === "vorschuss");
    expect(vors, "c'était une liste vide — le Lohn ne les voyait jamais").toHaveLength(1);
    expect(vors[0].status).toBe("genehmigt");
  });

  it("094 · Lili coche « déduit au 15 » — et le bouton ne plante PAS (n°115)", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      typ: "vorschuss", maId: "ma-timon", name: "Linus Tannreich", betrag: 300 });
    await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeiter: "Anna" });
    expect(typeof sonstigeAntraegeRepository.vorschussAbziehen,
      "la méthode n'était pas exportée : le bouton levait à chaque clic").toBe("function");
    const r = await sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id, abgezogenVon: "Lili (Lohn)" });
    expect(r).toBeTruthy();
  });

  it("095 · une fois déduite, l'avance ne ressort plus « à déduire » le mois suivant", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      typ: "vorschuss", maId: "ma-timon", name: "Linus Tannreich", betrag: 300 });
    await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeiter: "Anna" });
    await sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id, abgezogenVon: "Lili" });
    const u = await sonstigeAntraegeRepository.uebersicht();
    const v = (u.antraege || []).find((x) => x.id === a.id);
    expect(v.status).not.toBe("genehmigt");
  });
});
