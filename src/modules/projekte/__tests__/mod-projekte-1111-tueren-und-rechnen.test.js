// ============================================================
//  11.11.2026 · AUDIT MODUL PROJEKTE — les portes et les calculs.
//  Chaque `describe` est une faute lue dans le code puis jouée ; ROUGE sur
//  de4da92466 (train 27+28), VERT après. Mondes inventés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository as R } from "../repository.js";
import { KATALOG_KEY, NACHTRAG_KEY, budgetStand, nachtragKandidaten, projektIstGemerkt, projektIst, mitIstKorrektur } from "../logic.js";
import { projektForecast, forecast, nachtragErkennen, nachtragUebersicht } from "../nachtrag.js";
import { sollMaterialAusText, sollMaterialText, lnMengenAusEingabe, schreibGeste } from "../eingabe.js";
import { fotoAnMangel } from "../kontrolleEntwurf.js";
import { emptyBlock } from "../../../lib/woche.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });
const als = (drole) => setVerlaufAkteur({ drole, name: "P-" + drole + " (erfunden)" });
const spuren = (aktion) => (MEM["state:eventlog"] || []).filter((e) => e && e.aktion === aktion);

describe("① « Kabel: 1,5 » — la virgule décimale n'est pas un séparateur", () => {
  it("le Soll garde 1,5 ; aucun matériel fantôme « 5 »", () => {
    expect(sollMaterialAusText("ATWS: 4, Kabel: 1,5, Funkgerät: 8")).toEqual([
      { name: "ATWS", menge: 4 }, { name: "Kabel", menge: 1.5 }, { name: "Funkgerät", menge: 8 }]);
  });
  it("le format de l'étiquette (« ATWS: 4, Funkgerät: 8 ») se lit comme avant", () => {
    expect(sollMaterialAusText("ATWS: 4, Funkgerät: 8")).toEqual([{ name: "ATWS", menge: 4 }, { name: "Funkgerät", menge: 8 }]);
    expect(sollMaterialAusText(" ATWS ,, Kabel:")).toEqual([{ name: "ATWS", menge: null }, { name: "Kabel", menge: null }]);
    expect(sollMaterialAusText("")).toEqual([]);
    expect(sollMaterialAusText(null)).toEqual([]);
  });
  it("milliers et point décimal : « 1.150,5 » et « 2.5 »", () => {
    expect(sollMaterialAusText("Schotter: 1.150,5, Seil: 2.5")).toEqual([{ name: "Schotter", menge: 1150.5 }, { name: "Seil", menge: 2.5 }]);
  });
  it("un nombre APRÈS une espace reste une entrée à part (comme avant) : seule la décimale collée est recousue", () => {
    expect(sollMaterialAusText("ATWS: 4, 8").map((m) => m.name)).toEqual(["ATWS", "8"]);
  });
  it("aller-retour : ce que le champ montre se relit à l'identique", () => {
    const liste = [{ name: "ATWS", menge: 4 }, { name: "Kabel", menge: 1.5 }];
    expect(sollMaterialText(liste)).toBe("ATWS: 4, Kabel: 1,5");
    expect(sollMaterialAusText(sollMaterialText(liste))).toEqual(liste);
    expect(sollMaterialText([{ name: "ATWS", menge: "" }, null, { name: " " }])).toBe("ATWS");
  });
  it("conséquence métier : 2 Kabel sortis contre un Soll de 1,5 → UN candidat de 0,5, pas « Kabel über Soll 1 » + « 5 nicht im Soll »", () => {
    const sollMaterial = sollMaterialAusText("Kabel: 1,5").map((m) => ({ name: m.name, menge: m.menge == null ? 0 : m.menge }));
    const k = nachtragKandidaten({ projekt: { id: "p", sollMaterial }, ist: { stunden: {}, material: { Kabel: 2 } } });
    expect(k.map((x) => [x.ref, x.menge, x.betreff])).toEqual([["mat:kabel", 0.5, "Kabel: 2 Stück geplant, 1,5 vereinbart"]]);
  });
});

describe("② la saisie d'un Leistungsnachweis lit « 5,5 »", () => {
  it("« 5,5 » compte (avant : NaN, bouton gris « Keine Menge erfasst »)", () => {
    expect(lnMengenAusEingabe({ "01.01.0010": "5,5" })).toEqual({ mengen: { "01.01.0010": 5.5 }, ungueltig: [] });
  });
  it("vide et zéro n'entrent pas ; « 1.150,5 » se lit ; l'illisible est NOMMÉ, pas jeté", () => {
    expect(lnMengenAusEingabe({ a: "", b: "0", c: " 1.150,5 ", d: "zwölf", e: "3" }))
      .toEqual({ mengen: { c: 1150.5, e: 3 }, ungueltig: ["d"] });
    expect(lnMengenAusEingabe(null)).toEqual({ mengen: {}, ungueltig: [] });
  });
});

describe("③ jamais un « ✓ » après un refus", () => {
  it("écrit → true, sans mot ; refusé → false, et le refus parle en « err »", async () => {
    const toasts = [];
    const toast = (t, art) => toasts.push([t, art]);
    expect(await schreibGeste(async () => {}, toast)).toBe(true);
    expect(toasts).toEqual([]);
    expect(await schreibGeste(async () => { throw new Error("Keine Berechtigung"); }, toast)).toBe(false);
    expect(toasts).toEqual([["Keine Berechtigung", "err"]]);
    expect(await schreibGeste(async () => { throw new Error("x"); }, null)).toBe(false);
  });
  it("par la VRAIE porte : un profil sans le droit `projekte` — false, rien d'écrit", async () => {
    als("chefin");
    const p = await R.anlegen({ titel: "P-AUD-1111 (erfunden)", kunde: "K" }, "GF (erfunden)");
    als("kraftstoff");
    const toasts = [];
    const ok = await schreibGeste(() => R.aendern(p.id, (x) => ({ baustellen: [...(x.baustellen || []), "P-Strecke"] }), "KS"), (t, a) => toasts.push(a));
    expect(ok).toBe(false);
    expect(toasts).toEqual(["err"]);
    expect((await R.liste())[0].baustellen).toBeUndefined();
  });
});

describe("④ le cadre du forecast ne compte plus les avenants deux fois", () => {
  const projekt = { id: "p", budget: { gesamt: 600 } };
  const nachtraege = [{ projektId: "p", status: "genehmigt", betrag: 950 }, { projektId: "p", status: "genehmigt", betrag: 500 },
    { projektId: "p", status: "eingereicht", betrag: 300 }];
  it("600 € + 1 450 € accordés, 2 500 € consommés : dépassé de 450 € — comme la barre", () => {
    const stand = budgetStand(projekt, { verbraucht: 2500, gesamtStunden: 50, ohnePreisStunden: 0 }, nachtraege);
    expect(stand).toMatchObject({ basis: 600, nachtrag: 1450, gesamt: 2050, stufe: "ueber", rest: -450 });
    const f = projektForecast({ projekt, stand, nachtraege });
    expect(f.rahmenCt).toBe(205000);
    expect(f.ueberBudget).toBe(true);
    expect((f.kostenGesamtCt - f.rahmenCt) / 100).toBe(450);
    expect(f.nachtragOffenCt, "l'avenant en attente reste un espoir chiffré (euros du magasin lus)").toBe(30000);
    // l'ancien appel de l'écran : `gesamt` passé comme commande → cadre 3 500 €, jeton muet
    const alt = forecast({ budgetCt: stand.gesamt * 100, istKostenCt: 250000, nachtraege });
    expect(alt.rahmenCt).toBe(350000);
    expect(alt.ueberBudget).toBe(false);
  });
  it("dans le cadre : pas de jeton ; sans stand : rien ne casse", () => {
    const stand = budgetStand(projekt, { verbraucht: 2000, gesamtStunden: 40, ohnePreisStunden: 0 }, nachtraege);
    expect(projektForecast({ projekt, stand, nachtraege }).ueberBudget).toBe(false);
    expect(projektForecast().rahmenCt).toBe(0);
  });
});

describe("⑤ le second clic ne rejoue pas un pas du circuit Nachtrag", () => {
  it("« eingereicht » deux fois : UNE ligne au verlauf du Nachtrag, UN événement", async () => {
    als("projektmanager");
    const n = await R.nachtragErfassen({ projektId: "P1", betreff: "Mehrstunden (erfunden)", betrag: 500 }, "PM");
    await R.nachtragStatus(n.id, "pruefung", "PM");
    const a = await R.nachtragStatus(n.id, "eingereicht", "PM");
    const b = await R.nachtragStatus(n.id, "eingereicht", "PM");
    expect(b.status).toBe("eingereicht");
    expect(b.eingereichtTs, "l'heure du pas ne bouge pas").toBe(a.eingereichtTs);
    const gespeichert = (await sGet(NACHTRAG_KEY, [])).find((x) => x.id === n.id);
    expect(gespeichert.verlauf.map((v) => `${v.von}>${v.nach}`)).toEqual(["erfasst>pruefung", "pruefung>eingereicht"]);
    expect(spuren("nachtrag_eingereicht").length).toBe(1);
  });
  it("deux clics qui se croisent (file sérielle) : même résultat", async () => {
    als("projektmanager");
    const n = await R.nachtragErfassen({ projektId: "P1", betreff: "Zusatzfahrzeug (erfunden)", betrag: 80 }, "PM");
    await Promise.all([R.nachtragStatus(n.id, "pruefung", "PM"), R.nachtragStatus(n.id, "pruefung", "PM")]);
    expect((await sGet(NACHTRAG_KEY, [])).find((x) => x.id === n.id).verlauf.length).toBe(1);
    expect(spuren("nachtrag_pruefung").length).toBe(1);
  });
  it("« abgerechnet » rejoué sans numéro n'efface plus la Rechnungs-Nr.", async () => {
    als("chefin");
    const n = await R.nachtragErfassen({ projektId: "P1", betreff: "Verlängerung (erfunden)", betrag: 900 }, "GF");
    await R.nachtragStatus(n.id, "pruefung", "GF");
    await R.nachtragStatus(n.id, "eingereicht", "GF");
    await R.nachtragStatus(n.id, "genehmigt", "GF", "Bestellung 4711", { istGf: true });
    await R.nachtragStatus(n.id, "abgerechnet", "GF", "", { rechnungNr: "26031" });
    const nochmal = await R.nachtragStatus(n.id, "abgerechnet", "GF", "");
    expect(nochmal.rechnungNr).toBe("26031");
    expect((await sGet(NACHTRAG_KEY, [])).find((x) => x.id === n.id).rechnungNr).toBe("26031");
    expect(spuren("nachtrag_abgerechnet").length).toBe(1);
  });
  it("le circuit, lui, n'a pas changé : un pas interdit reste refusé, un statut inconnu aussi", async () => {
    als("projektmanager");
    const n = await R.nachtragErfassen({ projektId: "P1", betreff: "X (erfunden)", betrag: 10 }, "PM");
    await expect(R.nachtragStatus(n.id, "eingereicht", "PM")).rejects.toThrow(/nicht vorgesehen/);
    await expect(R.nachtragStatus(n.id, "quatsch", "PM")).rejects.toThrow(/Unbekannter Status/);
    await expect(R.nachtragStatus("gibt-es-nicht", "pruefung", "PM")).rejects.toThrow(/nicht gefunden/);
  });
});

describe("⑥ le catalogue de prix ne s'écrit que s'il change", () => {
  it("le même prix reposé (blur sans frappe) : ni écriture, ni ligne de Verlauf", async () => {
    als("projektmanager");
    await R.katalogSetzen("P-Kunde AG", "100", "48.5", "PM");
    expect((await sGet(KATALOG_KEY, {}))["P-Kunde AG"]).toEqual({ 100: 48.5 });
    expect(spuren("katalog_preis").length).toBe(1);
    await R.katalogSetzen("P-Kunde AG", "100", "48.5", "PM");
    await R.katalogSetzen("P-Kunde AG", "100", 48.5, "PM");
    expect(spuren("katalog_preis").length).toBe(1);
  });
  it("un champ vide quitté chez un Kunde à moitié tapé ne crée pas ce Kunde", async () => {
    als("projektmanager");
    await R.katalogSetzen("P-Ku", "100", "", "PM");
    expect(await sGet(KATALOG_KEY, {})).toEqual({});
    expect(spuren("katalog_preis").length).toBe(0);
  });
  it("changer et vider écrivent toujours ; ce qui n'est pas un nombre est refusé (il entrait comme `null`)", async () => {
    als("projektmanager");
    await R.katalogSetzen("P-Kunde AG", "100", "48.5", "PM");
    await R.katalogSetzen("P-Kunde AG", "100", "50", "PM");
    expect((await sGet(KATALOG_KEY, {}))["P-Kunde AG"]).toEqual({ 100: 50 });
    await expect(R.katalogSetzen("P-Kunde AG", "100", "abc", "PM")).rejects.toThrow(/keine Zahl/);
    expect((await sGet(KATALOG_KEY, {}))["P-Kunde AG"]).toEqual({ 100: 50 });
    await R.katalogSetzen("P-Kunde AG", "100", "", "PM");
    expect((await sGet(KATALOG_KEY, {}))["P-Kunde AG"]).toEqual({});
    expect(spuren("katalog_preis").length).toBe(3);
  });
});

describe("⑦ un Nachtrag ne se saisit pas à un montant négatif", () => {
  it("−500 € : refusé à la saisie, avec la phrase de la modification ; 0 € et 500 € passent", async () => {
    als("projektmanager");
    await expect(R.nachtragErfassen({ projektId: "P1", betreff: "Minus (erfunden)", betrag: -500 }, "PM")).rejects.toThrow("Betrag darf nicht negativ sein");
    expect(await sGet(NACHTRAG_KEY, [])).toEqual([]);
    expect((await R.nachtragErfassen({ projektId: "P1", betreff: "Null (erfunden)", betrag: 0 }, "PM")).betrag).toBe(0);
    expect((await R.nachtragErfassen({ projektId: "P1", betreff: "Plus (erfunden)", betrag: 500 }, "PM")).betrag).toBe(500);
  });
});

describe("⑧ la photo d'un Mangel arrive sur la saisie COURANTE", () => {
  const vorher = { modus: "app", maengel: [{ id: "M1", beschreibung: "", fotos: [] }, { id: "M2", beschreibung: "Zaun", fotos: ["f0"] }] };
  it("le texte tapé PENDANT l'envoi reste ; la photo va au Mangel visé", () => {
    const waehrend = { ...vorher, maengel: [{ ...vorher.maengel[0], beschreibung: "Absperrung fehlt" }, vorher.maengel[1]] };
    const nach = fotoAnMangel(waehrend, "M1", "f1");
    expect(nach.maengel[0]).toEqual({ id: "M1", beschreibung: "Absperrung fehlt", fotos: ["f1"] });
    expect(nach.maengel[1]).toBe(waehrend.maengel[1]);
  });
  it("deux photos envoyées coup sur coup : les deux restent", () => {
    expect(fotoAnMangel(fotoAnMangel(vorher, "M2", "f1"), "M2", "f2").maengel[1].fotos).toEqual(["f0", "f1", "f2"]);
  });
  it("un Mangel retiré au-dessus pendant l'envoi : la photo suit SON Mangel, pas le rang", () => {
    const ohneErsten = { ...vorher, maengel: [vorher.maengel[1]] };
    expect(fotoAnMangel(ohneErsten, "M2", "f1").maengel[0].fotos).toEqual(["f0", "f1"]);
    expect(fotoAnMangel(ohneErsten, "M1", "f1"), "le Mangel visé est parti : rien ne change").toBe(ohneErsten);
  });
  it("jamais deux fois la même ; sans id (donnée ancienne) le rang sert", () => {
    expect(fotoAnMangel(vorher, "M2", "f0")).toBe(vorher);
    expect(fotoAnMangel({ maengel: [{ beschreibung: "alt" }] }, 0, "f9").maengel[0].fotos).toEqual(["f9"]);
    expect(fotoAnMangel(null, "M1", "f")).toBe(null);
  });
});

describe("⑨ l'écran parle allemand : dates et quantités", () => {
  it("« Verlängerung » : bis 26.11.2026 statt 20.11.2026 (plus l'ISO du magasin)", () => {
    const f = nachtragErkennen({ plan: { bisDatum: "2026-11-20" }, ist: { bisDatum: "2026-11-26" } }).funde[0];
    expect(f).toMatchObject({ art: "verlaengerung", text: "bis 26.11.2026 statt 20.11.2026", menge: "6 Tag(e)" });
  });
  it("le candidat matériel écrit « 2,5 Stück geplant, 1,5 vereinbart »", () => {
    const k = nachtragKandidaten({ projekt: { id: "p", sollMaterial: [{ name: "Kabel", menge: 1.5 }] }, ist: { stunden: {}, material: { Kabel: 2.5 } } });
    expect(k[0].betreff).toBe("Kabel: 2,5 Stück geplant, 1,5 vereinbart");
  });
});

describe("⑩ la liste ne recalcule pas un projet que rien n'a changé", () => {
  const woche = () => {
    const b = emptyBlock();
    b.titles[0] = "P-Strecke";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "P-Kunde AG", pnr: "P-1111" };
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { gemeldet: "P-Anna Muster", funktion: "100 SI" } : {})) }];
    return { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
  };
  it("mêmes plan, projet, catalogue et jour → le MÊME objet ; le résultat est celui du calcul direct", () => {
    const weeks = [woche()], projekt = { id: "p", pnr: "P-1111", istKorrektur: { 100: 9 } }, kat = { 100: 50 };
    const a = projektIstGemerkt({ weeks, projekt, katalogKunde: kat, heute: "2026-11-11" });
    expect(a).toEqual(mitIstKorrektur(projektIst({ weeks, projekt, katalogKunde: kat, heute: "2026-11-11" }), projekt, kat));
    expect(a.verbraucht).toBe(450);
    expect(projektIstGemerkt({ weeks, projekt, katalogKunde: kat, heute: "2026-11-11" })).toBe(a);
  });
  it("un projet sans catalogue (`{}` neuf à chaque rendu) est retenu aussi", () => {
    const weeks = [woche()], projekt = { id: "p", pnr: "P-1111" };
    const a = projektIstGemerkt({ weeks, projekt, katalogKunde: {}, heute: "2026-11-11" });
    expect(projektIstGemerkt({ weeks, projekt, katalogKunde: {}, heute: "2026-11-11" })).toBe(a);
  });
  it("dès qu'une des quatre sources change, on recalcule : projet, plan, catalogue, jour", () => {
    const weeks = [woche()], projekt = { id: "p", pnr: "P-1111" }, kat = { 100: 50 };
    const a = projektIstGemerkt({ weeks, projekt, katalogKunde: kat, heute: "2026-11-11" });
    const korrigiert = projektIstGemerkt({ weeks, projekt: { ...projekt, istKorrektur: { 100: 2 } }, katalogKunde: kat, heute: "2026-11-11" });
    expect(korrigiert.verbraucht).toBe(100);
    expect(projektIstGemerkt({ weeks: [...weeks], projekt, katalogKunde: kat, heute: "2026-11-11" })).not.toBe(a);
    expect(projektIstGemerkt({ weeks, projekt, katalogKunde: { 100: 60 }, heute: "2026-11-11" }).verbraucht).not.toBe(a.verbraucht);
    const gestern = projektIstGemerkt({ weeks, projekt, katalogKunde: kat, heute: "2026-11-01" });
    expect(gestern.schichten, "la Schicht du 02.11 n'est pas encore livrée le 01.11").toBe(0);
    expect(a.schichten).toBe(1);
  });
});

describe("⑪ « liegt seit … » se lit sur ce que la PORTE écrit (ts, <status>Ts), pas sur des champs de fixture", () => {
  const altern = (id, feld, iso) => { MEM[NACHTRAG_KEY] = MEM[NACHTRAG_KEY].map((x) => (x.id === id ? { ...x, [feld]: iso } : x)); };
  it("un Nachtrag saisi par la porte il y a 20 jours et jamais repris est signalé (avant : jamais)", async () => {
    als("projektmanager");
    const n = await R.nachtragErfassen({ projektId: "P1", betreff: "Mehrstunden (erfunden)", betrag: 500 }, "PM");
    expect(n.updatedAt, "la porte n'écrit pas ce champ").toBeUndefined();
    expect(n.createdAt).toBeUndefined();
    altern(n.id, "ts", "2026-10-20T08:00:00.000Z");
    const u = nachtragUebersicht(await sGet(NACHTRAG_KEY, []), { heute: "2026-11-11" });
    expect(u.liegenGeblieben).toMatchObject([{ id: n.id, status: "erfasst", tage: 22, text: "Erfasst seit 22 Tagen" }]);
    expect(nachtragUebersicht(await sGet(NACHTRAG_KEY, []), { heute: "2026-10-25" }).liegenGeblieben).toEqual([]);
  });
  it("genehmigt et non facturé depuis 8 jours : signalé (seuil 7), sur l'heure du PAS, pas de la saisie", async () => {
    als("chefin");
    const n = await R.nachtragErfassen({ projektId: "P1", betreff: "Verlängerung (erfunden)", betrag: 900 }, "GF");
    await R.nachtragStatus(n.id, "pruefung", "GF");
    await R.nachtragStatus(n.id, "eingereicht", "GF");
    await R.nachtragStatus(n.id, "genehmigt", "GF", "Bestellung 4711", { istGf: true });
    altern(n.id, "ts", "2026-08-01T08:00:00.000Z");
    altern(n.id, "genehmigtTs", "2026-11-03T09:00:00.000Z");
    const u = nachtragUebersicht(await sGet(NACHTRAG_KEY, []), { heute: "2026-11-11" });
    expect(u.liegenGeblieben).toMatchObject([{ status: "genehmigt", tage: 8, text: "Vom Kunden genehmigt, seit 8 Tagen nicht abgerechnet" }]);
  });
  it("le jour est celui de BERLIN : un pas du 27.10 à 23:30 UTC est du 28.10 ; une modification récente remet le compte à zéro", async () => {
    als("projektmanager");
    const n = await R.nachtragErfassen({ projektId: "P1", betreff: "Sondermaterial (erfunden)", betrag: 70 }, "PM");
    altern(n.id, "ts", "2026-10-27T23:30:00.000Z");
    expect(nachtragUebersicht(await sGet(NACHTRAG_KEY, []), { heute: "2026-11-11" }).liegenGeblieben[0].tage).toBe(14);
    altern(n.id, "geaendertTs", "2026-11-10T10:00:00.000Z");
    expect(nachtragUebersicht(await sGet(NACHTRAG_KEY, []), { heute: "2026-11-11" }).liegenGeblieben).toEqual([]);
  });
  it("les formes anciennes restent lues : `updatedAt` d'un appelant, une date nue", () => {
    expect(nachtragUebersicht([{ id: "a", status: "pruefung", updatedAt: "2026-10-01" }], { heute: "2026-11-11" }).liegenGeblieben[0].tage).toBe(41);
    expect(nachtragUebersicht([{ id: "b", status: "erfasst" }], { heute: "2026-11-11" }).liegenGeblieben).toEqual([]);
  });
});
