// ============================================================
//  CONCEPT DU 30.09 — Unterkunft et Tankgeld, exécuté (Wortlaut 269,
//  docs/KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30.md et son ABGLEICH).
//
//  Les vagues V2 à V5 du classement, chacune par ses mots :
//   §2/§3 « Un signal important dans l'une des deux familles peut suffire »,
//         quatre orientations rapprochées des états existants, motif
//         obligatoire quand on garde la route malgré le signal, candidat
//         ajouté à la main ;
//   §4    Booking et Airbnb « avec les paramètres effectivement acceptés par
//         leurs liens », le reste dans une fiche ; ni nom ni adresse privée ;
//   §5    la charge de conduite à part du montant ;
//   §6    « Besoin confirmé → offre trouvée → solution choisie → réservation
//         confirmée → séjour terminé », le retour avec motif ;
//   §7    le budget carburant Anreise, lokale Fahrten, Abreise, et « un
//         dépassement déclenche une vérification ».
//
//  DEUX ÉTAGES : UNIT sur la logique pure ; KETTE sur la vraie porte
//  `unterkunftEntscheidungRepository` (une clé, deux listes : écrire l'une
//  ne doit jamais effacer l'autre).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  entscheidungFuerMitarbeiter, entscheidungFehler, orientierungVon, suchLinks, suchFiche,
  aufenthaltDaten, fahrLast, schrittFehler, kandidatFehler, tageZwischen, UNTERKUNFT_SCHRITTE,
} from "../entscheidung.js";
import { planSignal, tankUnterkunftPruefung, missionTank, pruefungFehlt } from "../tankgeld.js";
import { unterkunftEntscheidungRepository } from "../repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const REGEL_KM = { fahrtRegel: "km_satz", kmSatzEuro: 0.3 };
const FUENF = ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"];
const MITTEL = { mitarbeiterId: "p-k30-ma", mitarbeiterName: "P-K30-MA", baustelle: "P-K30-BS",
  tage: FUENF, routeKm: 250, heute: "2099-09-01", regeln: REGEL_KM };

describe("§2 et §3 · UNIT — la présélection et les quatre orientations", () => {
  it("① à 250 km, sous le seuil des 400, le signal Tankgeld suffit à faire un candidat", () => {
    const ohne = entscheidungFuerMitarbeiter({ ...MITTEL });
    expect(ohne.orientierung, "sans signal, la distance seule ne suffit pas").not.toBe("unterkunft_pruefen");
    const signal = planSignal({ proTag: 87.5, planTage: 5 });
    expect(signal.aktiv).toBe(true);
    const mit = entscheidungFuerMitarbeiter({ ...MITTEL, signal });
    expect(mit.orientierung).toBe("unterkunft_pruefen");
    expect(mit.motiv.join(" | ")).toContain("täglich pendeln ≈ 437,50 €");
    expect(mit.naechsteAktion).toContain("Unterkunft suchen");
  });

  it("② le prix d'une offre qui manque n'est pas un manque de qualification", () => {
    const d = entscheidungFuerMitarbeiter({ ...MITTEL, tage: FUENF.slice(0, 1), routeKm: 30 });
    expect(d.orientierung).toBe("kein_pruefbedarf");
  });

  it("③ une distance inconnue sans signal : « Angaben fehlen », avec le manque nommé", () => {
    const d = entscheidungFuerMitarbeiter({ ...MITTEL, routeKm: null, plzStufe: "fern" });
    expect(d.orientierung).toBe("angaben_fehlen");
    expect(d.motiv[0]).toContain("Entfernung");
  });

  it("④ un lit déjà là : « Unterkunft vorhanden », et aucun signal ne le contredit", () => {
    const d = entscheidungFuerMitarbeiter({ ...MITTEL, vorhandeneUnterkunft: { id: "u", name: "P-K30-HAUS" },
      signal: planSignal({ proTag: 87.5, planTage: 5, unterkunftVorhanden: { id: "u" } }) });
    expect(d.orientierung).toBe("unterkunft_vorhanden");
  });

  it("⑤ le repos seul suffit : sept jours d'affilée sans aucun Tank connu", () => {
    const s = planSignal({ proTag: null, planTage: 7 });
    expect(s.aktiv).toBe(true);
    expect(s.familien).toEqual(["ruhe"]);
    expect(s.stark).toBe(true);
    expect(orientierungVon({ stand: "kein_kandidat" }, s).orientierung).toBe("unterkunft_pruefen");
  });

  it("⑥ garder la route malgré un signal fort exige un motif ; sans signal, non", () => {
    const basis = { baustelle: "P-K30-BS", mitarbeiterName: "P-K30-MA", wahl: "fahrt",
      von: "2099-10-05", entschiedenVon: "P-K30-DISPO" };
    expect(entscheidungFehler({ ...basis, signalStark: true })).toContain("Grund ist Pflicht");
    expect(entscheidungFehler({ ...basis, signalStark: true, notiz: "Rückfahrt jeden Abend zur Familie" })).toBeNull();
    expect(entscheidungFehler({ ...basis })).toBeNull();
  });

  it("⑦ le candidat à la main : qui, où, du tant au tant ; ses jours se comptent", () => {
    expect(kandidatFehler({ mitarbeiterName: "X", baustelle: "Y", von: "2099-10-05" })).toContain("Ende");
    expect(kandidatFehler({ mitarbeiterName: "X", baustelle: "Y", von: "2099-10-09", bis: "2099-10-05" }))
      .toContain("vor dem Beginn");
    expect(tageZwischen("2099-10-05", "2099-10-09")).toEqual(FUENF);
  });
});

describe("MESURÉ À L'ÉCRAN LE 30.09 — deux défauts trouvés au navigateur (démo, 21 dossiers)", () => {
  it("⑦ bis la règle de trajet absente est un réglage de la maison, pas un manque du dossier", () => {
    // 17 dossiers sur 21 tombaient en « Angaben fehlen · Fahrtkostenregel ».
    const fern = entscheidungFuerMitarbeiter({ ...MITTEL, routeKm: 420, regeln: null });
    expect(fern.stand).toBe("regel_fehlt");
    expect(fern.orientierung, "420 km et cinq jours : un candidat, règle ou pas").toBe("unterkunft_pruefen");
    const ohne = entscheidungFuerMitarbeiter({ ...MITTEL, routeKm: null, regeln: null });
    expect(ohne.orientierung).toBe("angaben_fehlen");
    expect(ohne.motiv[0], "le vrai manque, pas la règle").toBe("fehlt: Entfernung");
    const nah = entscheidungFuerMitarbeiter({ ...MITTEL, routeKm: 30, regeln: null });
    expect(nah.orientierung).toBe("kein_pruefbedarf");
  });

  it("⑦ ter une mission déjà commencée ne part pas « dans -9 jours » : elle court", () => {
    const d = entscheidungFuerMitarbeiter({ ...MITTEL, heute: "2099-10-14" });
    const g = d.dringlichkeit.gruende.join(" | ");
    expect(g).toContain("Einsatz läuft seit 9 Tag(en)");
    expect(g).not.toMatch(/Abfahrt in -/);
  });
});

describe("§4 et §5 · UNIT — la recherche, la fiche, la charge de conduite", () => {
  it("⑧ Booking et Airbnb reçoivent destination, dates, adultes, chambres ; rien d'autre", () => {
    const [b, a] = suchLinks({ ort: "Mannheim Hbf", anreise: "2099-10-05", abreise: "2099-10-09" });
    const ub = new URL(b.url);
    expect(ub.host).toBe("www.booking.com");
    expect(Object.fromEntries(ub.searchParams)).toEqual({ ss: "Mannheim Hbf", checkin: "2099-10-05",
      checkout: "2099-10-09", group_adults: "1", no_rooms: "1", group_children: "0" });
    const ua = new URL(a.url);
    expect(ua.host).toBe("www.airbnb.de");
    expect(decodeURIComponent(ua.pathname)).toBe("/s/Mannheim Hbf/homes");
    expect(Object.fromEntries(ua.searchParams)).toEqual({ checkin: "2099-10-05", checkout: "2099-10-09", adults: "1" });
  });

  it("⑨ pas de lien sans nuit : zéro nuit n'est pas un séjour", () => {
    expect(suchLinks({ ort: "X", anreise: "2099-10-05", abreise: "2099-10-05" })).toEqual([]);
    expect(aufenthaltDaten({ von: "2099-10-05", naechte: 0 })).toEqual({ anreise: "", abreise: "" });
  });

  it("⑩ cinq jours de jour : quatre nuits, départ le vendredi ; de nuit : cinq nuits, départ le samedi", () => {
    expect(aufenthaltDaten({ von: "2099-10-05", naechte: 4 })).toEqual({ anreise: "2099-10-05", abreise: "2099-10-09" });
    expect(aufenthaltDaten({ von: "2099-10-05", naechte: 5 }).abreise).toBe("2099-10-10");
  });

  it("⑪ la fiche porte le budget et les besoins, jamais une personne", () => {
    const f = suchFiche({ ort: "Mannheim Hbf", anreise: "2099-10-05", abreise: "2099-10-09", naechte: 4,
      budgetEuro: 350, beduerfnisse: ["Parkplatz", "Einzelzimmer"] });
    expect(f).toContain("Budget gesamt: bis 350,00 €");
    expect(f).toContain("Bedürfnisse: Parkplatz, Einzelzimmer");
    expect(f).not.toMatch(/P-K30-MA/);
  });

  it("⑫ la charge de conduite : 2 500 km tous les jours contre 500 km avec un lit", () => {
    const l = fahrLast({ kmEinfach: 250, minutenEinfach: 150, planTage: 5 });
    expect(l.taeglichKm).toBe(2500);
    expect(l.mitUnterkunftKm).toBe(500);
    expect(l.taeglichStunden).toBe(25);
    expect(l.mitUnterkunftStunden).toBe(5);
    expect(fahrLast({ kmEinfach: null, planTage: 5 }).taeglichKm, "un aller inconnu reste inconnu").toBeNull();
  });
});

describe("§6 · UNIT — les étapes jusqu'à la réservation", () => {
  it("⑬ avancer dans l'ordre est libre ; reculer exige un motif", () => {
    expect(UNTERKUNFT_SCHRITTE).toEqual(["bedarf_bestaetigt", "angebot_gefunden", "gewaehlt", "gebucht", "beendet"]);
    expect(schrittFehler("gewaehlt", "gebucht")).toBeNull();
    expect(schrittFehler("gebucht", "gewaehlt")).toContain("Grund");
    expect(schrittFehler("gebucht", "gewaehlt", "Pension hat abgesagt")).toBeNull();
    expect(schrittFehler("gebucht", "gebucht")).toContain("bereits");
  });
});

describe("§7 · UNIT — le budget carburant d'une mission avec Unterkunft", () => {
  const TAG = "p-k30-kw41";
  const weeks = [{ tag: TAG, monday: "2099-10-05T12:00:00", blocks: [] }];
  const an = (d, betrag, o = {}) => ({ id: `k${d}`, maId: "p-k30-ma", name: "P-K30-MA", status: "angenommen",
    schichtId: `${TAG}_0_${d}_0`, schichtInfo: { baustelle: "P-K30-BS" },
    betragVorschlag: betrag, betragFreigegeben: betrag, ...o });
  const E = { id: "e1", wahl: "unterkunft", mitarbeiterId: "p-k30-ma", mitarbeiterName: "P-K30-MA",
    baustelle: "P-K30-BS", von: "2099-10-05", bis: "2099-10-09", entschiedenVon: "P-K30-DISPO",
    tankBudget: { anreiseEuro: 43.75, lokaleFahrtenEuro: 10, abreiseEuro: 43.75 } };

  it("⑭ Anreise + lokale Fahrten + Abreise = le budget ; les montants autorisés et versés se lisent", () => {
    const anfragen = [an(0, 43.75, { status: "ausgezahlt" }), an(4, 43.75, { status: "eingereicht" })];
    const m = missionTank({ anfrage: anfragen[1], anfragen, weeks, maId: "p-k30-ma", maName: "P-K30-MA",
      baustelle: "P-K30-BS", tagIso: "2099-10-09", entscheidung: E });
    expect(m.budgetEuro).toBe(97.5);
    expect(m.freigegebenEuro).toBe(43.75);
    expect(m.ausgezahltEuro).toBe(43.75);
    expect(m.mitDieserEuro).toBe(87.5);
    expect(m.ueberBudget).toBe(false);
  });

  it("⑮ le Tank de tous les jours malgré le lit : le budget est dépassé, la vérification s'impose", () => {
    const anfragen = [an(0, 43.75), an(1, 87.5), an(2, 87.5, { status: "eingereicht" })];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[2], anfragen, weeks, entscheidung: E });
    expect(p.mission.ueberBudget).toBe(true);
    expect(p.stufe).toBe("hoch");
    expect(p.gruende[0]).toContain("Tank-Budget der Unterkunft überschritten");
    expect(pruefungFehlt(p, ""), "une décision prise ne dispense pas d'un dépassement").not.toBeNull();
  });

  it("⑯ sans décision Unterkunft, pas de budget, donc rien ne se juge contre lui", () => {
    const anfragen = [an(0, 87.5), an(1, 87.5, { status: "eingereicht" })];
    const m = missionTank({ anfrage: anfragen[1], anfragen, weeks, maId: "p-k30-ma", maName: "P-K30-MA",
      baustelle: "P-K30-BS", tagIso: "2099-10-06", entscheidung: null });
    expect(m.budgetEuro).toBeNull();
    expect(m.ueberBudget).toBe(false);
    expect(m.zeitraum.quelle).toBe("woche");
  });
});

describe("KETTE · la vraie porte : une clé, deux listes", () => {
  const R = unterkunftEntscheidungRepository;
  const K = { mitarbeiterName: "P-K30-MA", baustelle: "P-K30-BS", von: "2099-10-05", bis: "2099-10-09",
    grund: "Chefin: 350 € Tank in vier Tagen" };

  it("⑰ écrire une décision ne perd pas le candidat, et le candidat se retire avec motif", async () => {
    const k = await R.kandidatHinzufuegen(K, "P-K30-DISPO");
    await expect(R.kandidatHinzufuegen(K, "P-K30-DISPO"), "pas de doublon").rejects.toThrow(/bereits/);
    await R.entscheidungFesthalten({ mitarbeiterName: K.mitarbeiterName, baustelle: K.baustelle,
      von: K.von, bis: K.bis, wahl: "fahrt", entschiedenVon: "P-K30-DISPO",
      signalStark: true, notiz: "fährt mit Kollegen, Fahrerwechsel" }, "P-K30-DISPO");
    const kand = await R.kandidatenListe();
    expect(kand.map((x) => x.id), "la décision a gardé le candidat").toEqual([k.id]);
    await expect(R.kandidatEntfernen({ id: k.id, grund: "" })).rejects.toThrow(/Grund/);
    const weg = await R.kandidatEntfernen({ id: k.id, grund: "doppelt", akteur: "P-K30-DISPO" });
    expect(weg.entfernt).toBe(true);
    expect((await R.liste()).length, "le retrait du candidat a gardé la décision").toBe(1);
  });

  it("⑱ une Unterkunft choisie avance jusqu'à « gebucht », et c'est là seulement que la réservation est faite", async () => {
    const e = await R.entscheidungFesthalten({ mitarbeiterName: K.mitarbeiterName, baustelle: K.baustelle,
      von: K.von, bis: K.bis, wahl: "unterkunft", entschiedenVon: "P-K30-DISPO",
      angebotName: "P-K30-PENSION", quelle: "Booking", kostenEuro: 250,
      lien: "https://www.booking.com/hotel/p-k30", kapazitaet: 1, stornoBedingungen: "kostenlos bis 48 h",
      geprueftAm: "2099-10-01", budgetEuro: 350,
      tankBudget: { anreiseEuro: 43.75, lokaleFahrtenEuro: 10, abreiseEuro: 43.75 } }, "P-K30-DISPO");
    expect(e.schritt).toBe("gewaehlt");
    expect(e.gebucht, "choisie n'est pas réservée").toBeNull();
    expect(e.tankBudget.anreiseEuro).toBe(43.75);
    expect(e.lien).toContain("booking.com");
    const g = await R.schrittSetzen({ id: e.id, schritt: "gebucht", akteur: "P-K30-DISPO" });
    expect(g.gebucht).toBe(true);
    await expect(R.schrittSetzen({ id: e.id, schritt: "gewaehlt", akteur: "P-K30-DISPO" })).rejects.toThrow(/Grund/);
    const z = await R.schrittSetzen({ id: e.id, schritt: "gewaehlt", grund: "Pension hat abgesagt", akteur: "P-K30-DISPO" });
    expect(z.gebucht, "revenir avant la réservation la défait").toBeNull();
    expect(z.schritte.map((s) => s.schritt)).toEqual(["gebucht", "gewaehlt"]);
  });
});
