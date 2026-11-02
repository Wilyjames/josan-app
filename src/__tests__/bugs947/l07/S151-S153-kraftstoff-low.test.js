// ============================================================
//  BUGS-947 · L07 — LE CARBURANT, LE BAS DU LOT : CE QUI S ECRIT FAUX.
//
//  Sept defauts du depot et de la logique, plus l annexe R1-26. Aucun ne
//  refuse de l argent ; tous ecrivent, ou lisent, a cote.
//
//  S151-2  `belegByTx` ne filtrait pas `b.geloescht` : un Beleg EFFACE
//          gardait sa Zuordnung, et cette Zuordnung sortait sa demande du
//          pot pauschal. L argent d une piece qui n existe plus manquait au
//          chantier.
//  S151-7  0,04 passait le controle `> 0`, s arrondissait a 0 au dixieme, et
//          le lecteur tient 0 pour « jamais regle » : le manager posait
//          0,04 %, l ecran lui rendait les 20 % standard.
//  S151-8  une Anfrage range son montant demande sous `betragVorschlag` ;
//          le Verlauf lisait `a.betrag`, et portait donc toujours null.
//  S152-1  meme erreur de nom : une Anfrage range le nom sous `name`, la
//          trace du Belegverlust lisait `maName` — et restait anonyme.
//  S152-4  les replis des gardes de mois coupaient un `createdAt` UTC a sept
//          caracteres.
//  S152-7  meme coupe dans `monatAus` : un depot du 30.09 a 22:30 UTC a eu
//          lieu le 1er octobre a Berlin, et la garde interrogeait la cloture
//          de SEPTEMBRE pour une piece d OCTOBRE.
//  S153-5  `gleicheMa` rendait vrai sur (meme id) OU (meme nom) : la demande
//          d un homme dont l homonyme etait planifie changeait de
//          proprietaire dans la semaine.
//  R1-26   `fahrzeug_id` lisait `anfrage.fahrzeugUuid`, un champ que rien
//          n ecrit — il partait TOUJOURS vide.
//
//  LE FUSEAU EST NOMME, PAS AMBIANT. Les clauses de S152-4 et S152-7 jouent
//  un instant choisi pour tomber de part et d autre de minuit a Berlin. Elles
//  passent sous TZ=Europe/Berlin ET sous TZ=UTC : c est tout leur propos —
//  une garde qui n est juste que parce que le poste est a Berlin n est pas
//  une garde.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../../modules/kraftstoff/repository.js";
import { pauschalKraftstoff } from "../../../modules/kraftstoff/logic.js";
import { wochenVerbrauch } from "../../../modules/kraftstoff/verbrauchSchaetzung.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const CHEFIN = "P-DP-CH Chefin";
const schliesse = (monat) => abschlussRepository.schliessen({
  monat, akteur: CHEFIN, rolle: "chefin", notiz: "BUGS-947 L07 · banc" });

const spuren = async () => {
  const log = await sGet(EVENTLOG_KEY, {});
  return Array.isArray(log) ? log : (log.ereignisse || log.events || []);
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
describe("S151-2 — un Beleg efface ne retient plus sa demande hors du pot", () => {
  const welt = (geloescht) => ({
    anfragen: [{ id: "a1", status: "angenommen", besonderheit: true,
      besonderheitGrund: "Materialabholung", name: "Anna", maId: "ma-a",
      betragFreigegeben: 30, createdAt: "2026-05-04T08:00:00.000Z" }],
    transaktionen: [{ id: "tx1", anfrageId: "a1", createdAt: "2026-05-04T08:00:00.000Z" }],
    belege: [{ id: "b1", transaktionId: "tx1", belegBetrag: 30, geloescht }],
  });

  it("un Beleg VIVANT zugeordnet sort bien sa demande du pot — la regle d avant tient", () => {
    const r = pauschalKraftstoff(welt(false), { tankbelegZuordnung: { b1: { baustelleKey: "kasten-1", baustelle: "Karlsruhe Hbf" } } });
    expect(r.anzahlBelege, "zugeordnet : pas pauschal").toBe(0);
  });

  it("mais un Beleg EFFACE ne la retient plus — son argent revient au pot", () => {
    const r = pauschalKraftstoff(welt(true), { tankbelegZuordnung: { b1: { baustelleKey: "kasten-1", baustelle: "Karlsruhe Hbf" } } });
    expect(r.anzahlBelege, "la piece effacee ne decide plus de rien").toBe(1);
    expect(r.summe).toBeCloseTo(30, 2);
  });
});

// ------------------------------------------------------------
describe("S151-7 — un seuil qui s arrondit a zero n est pas un seuil", () => {
  it("0,04 % est REFUSE, dans les bornes que le refus annonce", async () => {
    await expect(kraftstoffRepository.verbrauchRegelnSpeichern({
      schwelleProzent: 0.04, akteur: CHEFIN, rolle: "kraftstoff" }))
      .rejects.toThrow(/zwischen 1 und 500/);
    // Et rien n a ete pose : le lecteur rend toujours le standard.
    const r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.schwelleProzent, "le standard, pas un 0 deguise en 20").toBe(20);
    expect(r.gesetztVon, "personne n a rien regle").toBe(null);
  });

  it("0,9 % aussi — ce que la phrase du refus promet, elle le tient", async () => {
    await expect(kraftstoffRepository.verbrauchRegelnSpeichern({
      schwelleProzent: "0,9", akteur: CHEFIN, rolle: "kraftstoff" }))
      .rejects.toThrow(/zwischen 1 und 500/);
  });

  it("1 %, 12,5 % et 500 % passent — la porte ne s est pas refermee sur le reste", async () => {
    for (const [roh, soll] of [[1, 1], ["12,5", 12.5], [500, 500], ["1,04", 1]]) {
      const n = await kraftstoffRepository.verbrauchRegelnSpeichern({
        schwelleProzent: roh, akteur: CHEFIN, rolle: "kraftstoff" });
      expect(n.schwelleProzent, `« ${roh} »`).toBe(soll);
    }
  });
});

// ------------------------------------------------------------
describe("S151-8 / S152-1 — le Verlauf lit les champs que la piece porte", () => {
  const demande = () => kraftstoffRepository.einreichen({
    maId: "ma-a", name: "Anna Braun", zielAdresse: "Ziel", betragVorschlag: 41.6 });

  it("S151-8 — l acceptation porte le montant DEMANDE, plus un null", async () => {
    const a = await demande();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 38,
      notiz: "Umweg nicht genehmigt", bearbeiter: CHEFIN, rolle: "kraftstoff" });
    const z = (await spuren()).find((x) => x.aktion === "anfrage_angenommen" && x.ref === a.id);
    expect(z, "la ligne existe").toBeTruthy();
    expect(z.details.betragBeantragt, "`betragVorschlag`, le nom que la piece porte").toBe(41.6);
    expect(z.details.betragFreigegeben).toBe(38);
  });

  it("S151-8 — le refus aussi : sans le montant demande, un refus ne se defend pas", async () => {
    const a = await demande();
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Privatfahrt",
      bearbeiter: CHEFIN, rolle: "kraftstoff" });
    const z = (await spuren()).find((x) => x.aktion === "anfrage_abgelehnt" && x.ref === a.id);
    expect(z, "la ligne existe").toBeTruthy();
    expect(z.details.betragBeantragt).toBe(41.6);
  });

  it("S152-1 — la trace du Belegverlust nomme l homme, plus seulement son id", async () => {
    const a = await demande();
    const r = await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40,
      notiz: "ok", bearbeiter: CHEFIN, rolle: "kraftstoff" });
    const v = await kraftstoffRepository.belegverlustErfassen(
      { transaktionId: r.transaktionId, grund: "Beleg im Regen verloren" }, CHEFIN, "kraftstoff");
    expect(v.maName, "`name`, le nom que l Anfrage porte").toBe("Anna Braun");
    expect(v.maId).toBe("ma-a");
  });
});

// ------------------------------------------------------------
describe("S152-7 / S152-4 — le mois d un INSTANT est celui de Berlin", () => {
  // 30.09.2026 23:30 Berlin = 21:30 UTC → les deux cotes disent septembre.
  // 01.10.2026 00:30 Berlin = 30.09 22:30 UTC → Berlin dit OCTOBRE, la coupe
  // a sept caracteres disait septembre. C est la nuit ou l on arrete un mois.
  const AVANT = "2026-09-30T21:30:00.000Z"; // septembre des deux cotes
  const NACH = "2026-09-30T22:30:00.000Z";  // octobre a Berlin, septembre en UTC

  const legeAn = async (createdAt) => {
    const a = await kraftstoffRepository.einreichen({ maId: "ma-a", name: "Anna",
      zielAdresse: "Ziel", betragVorschlag: 40, besonderheit: true,
      besonderheitGrund: "Materialabholung" });
    // Une Besonderheit n a pas de Schicht : son mois est celui du depot, et
    // c est exactement le cas que la coupe UTC faisait glisser.
    const S = await sGet(FUELREQ_KEY, null);
    await sSet(FUELREQ_KEY, { ...S,
      anfragen: S.anfragen.map((x) => (x.id === a.id ? { ...x, createdAt } : x)) });
    return a;
  };

  it("une piece deposee a 00:30 a Berlin le 1er octobre appartient a OCTOBRE", async () => {
    const a = await legeAn(NACH);
    await schliesse("2026-10");
    await expect(kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40,
      notiz: "ok", bearbeiter: CHEFIN, rolle: "kraftstoff" }))
      .rejects.toThrow(/2026-10|abgeschlossen|geschlossen/i);
  });

  it("… et PAS a septembre : fermer septembre ne la bloque pas", async () => {
    const a = await legeAn(NACH);
    await schliesse("2026-09");
    const r = await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40,
      notiz: "ok", bearbeiter: CHEFIN, rolle: "kraftstoff" });
    expect(r.betragFreigegeben, "octobre est ouvert, la piece passe").toBe(40);
  });

  it("une heure plus tot, les deux lectures coincident — rien n a ete deplace", async () => {
    const a = await legeAn(AVANT);
    await schliesse("2026-09");
    await expect(kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40,
      notiz: "ok", bearbeiter: CHEFIN, rolle: "kraftstoff" }))
      .rejects.toThrow(/2026-09|abgeschlossen|geschlossen/i);
  });

  it("S152-4 — plus aucun repli de garde ne coupe un `createdAt` a sept caracteres", () => {
    const src = fs.readFileSync(path.join(process.cwd(),
      "src/modules/kraftstoff/repository.js"), "utf8");
    expect(src, "un repli qui coupe un instant UTC rend le mois de UTC")
      .not.toMatch(/createdAt \|\| ""\)\.slice\(0, 7\)/);
    expect(src, "les replis passent par `monatAus`, qui nomme Berlin")
      .toMatch(/monatsTor\(a \? monatDerAnfrage\(a\) : monatAus\(/);
    expect(src, "et `monatAus` relit un instant a Berlin")
      .toMatch(/if \(\/\^\\d\{4\}-\\d\{2\}-\\d\{2\}\[T \]\/\.test\(s\)\) \{\s*\n\s*const tag = berlinTag\(s\);/);
  });
});

// ------------------------------------------------------------
describe("S153-5 — deux hommes, un meme nom : l id tranche", () => {
  // Un seul homme PLANIFIE, Anna Fahrer (ma-1), deux Schichten avec voiture.
  // L argent qui arrive porte le MEME NOM mais un AUTRE id : c est un second
  // homme. Sa Freigabe doit faire sa propre ligne, pas s asseoir sur celle du
  // planifie — sans quoi la semaine du planifie se met a depasser le seuil
  // pour un argent qui n est pas le sien.
  const BAU = "Bahnhofstr. 5, 76131 Karlsruhe";
  const tagX = (gemeldet, maId) => ({ gemeldet, maId, auto: "X", funktion: "SAKRA" });
  const leer = {};
  const WOCHE = {
    tag: "KW41-2026", monday: "2026-10-05",
    blocks: [{
      titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
      days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" },
        { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, leer, leer, leer, leer, leer],
      pers: [{ perDay: [tagX("Anna Fahrer", "ma-1"), tagX("Anna Fahrer", "ma-1"), {}, {}, {}, {}, {}] }],
    }],
  };
  const MA = [
    { id: "ma-1", name: "Anna Fahrer", start: "Hauptstr. 1, 67346 Speyer" },
    { id: "ma-2", name: "Anna Fahrer", start: "Ringstr. 2, 68159 Mannheim" },
  ];
  const basis = { week: WOCHE, mitarbeiter: MA, fahrzeuge: [], preisEurL: 2 };
  const ANFRAGE = (maId, name) => ({ id: "a-" + maId, maId, name, status: "angenommen",
    schichtId: "KW41-2026_0_0_0", betragFreigegeben: 30 });
  const zeile = (w, maId) => (w.zeilen || []).find((z) => z.maId === maId) || null;

  it("l argent de l homonyme ne se range plus sous le planifie", () => {
    const w = wochenVerbrauch({ ...basis, anfragen: [ANFRAGE("ma-2", "Anna Fahrer")] });
    const eins = zeile(w, "ma-1");
    const zwei = zeile(w, "ma-2");
    expect(eins, "le planifie garde sa ligne").toBeTruthy();
    expect(eins.ausgezahlt, "et pas un centime de l autre homme dessus").toBe(0);
    expect(zwei, "l homonyme a la SIENNE — son argent ne change pas de main").toBeTruthy();
    expect(zwei.ausgezahlt).toBeCloseTo(30, 2);
  });

  it("… et le planifie ne depasse plus un seuil pour l argent d un autre", () => {
    const w = wochenVerbrauch({ ...basis, anfragen: [ANFRAGE("ma-2", "Anna Fahrer")],
      schwelleProzent: 20 });
    expect(zeile(w, "ma-1").ohnePlan, "aucun argent etranger sur sa ligne").toBe(false);
  });

  it("mais une piece SANS id trouve toujours son homme par le nom", () => {
    const w = wochenVerbrauch({ ...basis, anfragen: [ANFRAGE("", "Anna Fahrer")] });
    const eins = zeile(w, "ma-1");
    expect(eins, "le planifie a sa ligne").toBeTruthy();
    expect(eins.ausgezahlt,
      "le nom sert la ou il est seul : un import sans id doit trouver son homme").toBeCloseTo(30, 2);
  });

  it("et la MEME personne, elle, reste une seule ligne", () => {
    const w = wochenVerbrauch({ ...basis, anfragen: [ANFRAGE("ma-1", "Anna Fahrer")] });
    expect((w.zeilen || []).filter((z) => z.maId === "ma-1").length).toBe(1);
    expect(zeile(w, "ma-1").ausgezahlt).toBeCloseTo(30, 2);
    expect(zeile(w, "ma-2"), "l autre n apparait pas : il n a ni plan ni argent").toBe(null);
  });
});

// ------------------------------------------------------------
describe("R1-26 — le `fahrzeug_id` du RPC ne part plus toujours vide", () => {
  // Le RPC exige Supabase : la clause lit la source, comme le fait la maison
  // pour ses autres envois best-effort.
  const SRC = fs.readFileSync(path.join(process.cwd(),
    "src/modules/kraftstoff/repository.js"), "utf8");

  it("il ne lit plus le seul champ que rien n ecrit", () => {
    expect(SRC, "`fahrzeugUuid` seul partait toujours null")
      .not.toMatch(/fahrzeug_id: anfrage\.fahrzeugUuid \|\| null,/);
    expect(SRC, "le vehicule choisi est range sous `fahrzeugId`")
      .toMatch(/const fahrzeugUuid = anfrage\.fahrzeugUuid\s*\n?\s*\|\| \(UUID_RE\.test\(String\(anfrage\.fahrzeugId \|\| ""\)\) \? anfrage\.fahrzeugId : null\);/);
    expect(SRC, "et le payload porte la valeur lue").toMatch(/fahrzeug_id: fahrzeugUuid,/);
  });

  it("et quand il ne peut rien envoyer, il le DIT — plus de silence", () => {
    expect(SRC, "la maison nomme ce qu elle n a pas pu envoyer, comme `rpcBeleg`")
      .toMatch(/if \(!fahrzeugUuid && anfrage\.fahrzeugId\)\s*\n\s*console\.warn\(/);
  });

  it("la forme de l uuid est celle de la norme, pas un `length === 36`", () => {
    const m = /const UUID_RE = (\/\^.*\/i);/.exec(SRC);
    expect(m, "la garde existe").toBeTruthy();
    const re = new RegExp(m[1].slice(1, -2), "i");
    expect(re.test("3f2b1c4a-5d6e-4f70-8a91-2b3c4d5e6f70"), "un vrai uuid").toBe(true);
    expect(re.test("fz-caddy"), "un id v1 n est pas un uuid").toBe(false);
    expect(re.test(""), "le vide non plus").toBe(false);
    expect(re.test("3f2b1c4a5d6e4f708a912b3c4d5e6f70"), "ni la forme sans tirets").toBe(false);
  });
});
