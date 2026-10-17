// ============================================================
//  R21 · DATEIEN ET POSTFACH — BATTERIE V10 JOUEE EN MACHINE (03.09.2026)
//  A4 (les declencheurs) · A11 (l'argent) · A12 (le temps) ·
//  A15 (ses clauses du Wortlaut, une par une)
//
//  CE QUE LA BATTERIE DEMANDE, mot pour mot (DOSSIERS/R21.md §III) :
//   A4 — « Le rangement automatique (31) a sa regle exacte ; ce qui entre
//        notifie qui doit lire (l'osmose de 36, frontiere R17). »
//   A11 — « Les justificatifs SONT des preuves d'argent : le ticket range
//        (31) nourrit R3 et R19 ; la frontiere prouvee des deux cotes. »
//   A12 — « Le fichier du mois clos (frontiere R5) ; la photo datee ;
//        l'annulation du jour dite au dossier (n259). »
//   A15 — « Les charnieres : 36 (l'osmose), 31 (le rangement) ; VERBATIM a
//        la source. »
//
//  LOI ANTI-SIMPLIFICATION (REVIERE.md 1bis) : le texte des clauses n'est PAS
//  recopie ici — il est LU a la source (docs/ANFORDERUNGEN-WORTLAUT.md,
//  docs/TEST-ULTIME-COMPLET.md) au moment de jouer, et chaque phrase du texte
//  est ensuite jouee par une porte reelle du module.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { bisMarke } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import {
  postfachBaustellen, postfachLn, postfachKraftstoff, postfachMaterial, postfachEreignisse, zielBefund,
} from "../logic.js";
import { dubletten, vollstaendigkeit, qualitaet, DUBLETTE_SICHER, DUBLETTE_WAHRSCHEINLICH } from "../qualitaet.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY } from "../repository.js";
import { notificationsRepository, postfachEingangNotif, POSTFACH_EINGANG_PRAEFIX } from "../../notifications/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setActiveLang, ttFor } from "../../../i18n.js";

const WORTLAUT = readFileSync(new URL("../../../../docs/ANFORDERUNGEN-WORTLAUT.md", import.meta.url), "utf8");
const LEDGER = readFileSync(new URL("../../../../docs/TEST-ULTIME-COMPLET.md", import.meta.url), "utf8");

const TAG = "15.02-21.02.27";
const MONDAY = new Date(2027, 1, 15).toISOString();

function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "T12-B";
  b.addr = "Kaiserslautern Hbf";
  b.days[0] = { ...b.days[0], uhrzeit: "08:00-16:00", kunde: "InfraGo", anr: "A-77", ln: "X", re: "X", status: "Erfolgreich" };
  b.days[1] = { ...b.days[1], uhrzeit: "08:00-16:00", kunde: "InfraGo", anr: "A-77", ln: "", re: "", status: "Storniert" };
  b.mat = [{ tag: 0, name: "Schotter", menge: "12", einheit: "t" }, { tag: 1, name: "Absperrgitter", menge: "8", einheit: "St" }];
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

// ------------------------------------------------------------
describe("A15 · les clauses du Wortlaut, lues a la source puis jouees", () => {
  it("(31) le texte EXISTE a la source, avec ses trois exigences et son « sans geste supplementaire »", () => {
    const i = WORTLAUT.indexOf("(31) UN JUSTIFICATIF DÉPOSÉ PORTE SA BAUSTELLE");
    expect(i, "la clause 31 se lit VERBATIM, jamais de memoire").toBeGreaterThan(0);
    const clause = bisMarke(WORTLAUT, i, "(32)");
    expect(clause).toContain("l'EINSATZZEITRAUM, le NOM DU CHANTIER et");
    expect(clause).toContain("l'A-NUMMER");
    expect(clause).toContain("le Tankbeleg par le KRAFTSTOFF, le LN\n   par le LN-MANAGER");
    expect(clause).toContain("DANS LE BAUSTELLEN-POSTFACH. Sans geste");
  });

  it("(31) ses trois exigences se jouent : periode + nom + A-Nummer designent LE dossier, et lui seul", () => {
    const weeks = [mkWeek()];
    const kriterien = { name: "T12-B", anr: "A-77", vonISO: "2027-02-15", bisISO: "2027-02-21" };
    const { ziele } = zielBefund(weeks, kriterien);
    expect(ziele.map((z) => z.key), "les trois entrees ensemble designent UN dossier").toEqual([`${TAG}|0`]);
    expect(ziele[0].tage, "et seulement son jour TRAVAILLE — le mardi annule ne recoit rien").toEqual([0]);
    // Le nom seul, l'A-Nummer seule : chaque critere est un filtre, aucun n'est feint.
    expect(zielBefund(weeks, { name: "T12-C" }).ziele, "un nom qui n'existe pas ne designe rien").toEqual([]);
    expect(zielBefund(weeks, { anr: "A-99" }).ziele).toEqual([]);
    expect(zielBefund(weeks, {}).ziele, "sans aucun critere, on ne range rien « quelque part »").toEqual([]);
    // La periode borne : hors fenetre, le dossier n'est pas une cible.
    expect(zielBefund(weeks, { name: "T12-B", vonISO: "2027-03-01", bisISO: "2027-03-07" }).ziele).toEqual([]);
    // Le refus DIT POURQUOI : le chantier existait, c'est son jour qui est annule.
    const nurStorno = { ...weeks[0], blocks: [{ ...weeks[0].blocks[0], days: weeks[0].blocks[0].days.map((D, i) => (i === 0 ? { ...D, uhrzeit: "", kunde: "", anr: "" } : D)) }] };
    expect(zielBefund([nurStorno], { name: "T12-B" }).storniert).toEqual(["T12-B"]);
  });

  it("(36) le texte EXISTE a la source, avec la STRUCTURE et l'OSMOSE", () => {
    const i = WORTLAUT.indexOf("(36) LE BAUSTELLEN-POSTFACH, RESTRUCTURÉ ET EN OSMOSE.");
    expect(i, "la clause 36 se lit VERBATIM").toBeGreaterThan(0);
    const clause = bisMarke(WORTLAUT, i, "(37)");
    expect(clause).toContain("LN, Rechnungen, Tankbelege, documents,");
    expect(clause).toContain("par période et par type");
    expect(clause).toContain("sans double saisie");
    expect(clause).toContain("ce qui s'y passe doit se refléter chez les modules");
  });

  it("(36) la STRUCTURE promise est celle que le module rend : LN, Rechnungen, Tankbelege, Material, Ereignisse", () => {
    const weeks = [mkWeek()];
    const kasten = postfachBaustellen(weeks)[0];
    const ln = postfachLn(weeks[0], 0, {});
    const kraft = postfachKraftstoff({ belege: [], transaktionen: [], anfragen: [] }, kasten, {});
    const mat = postfachMaterial(weeks[0], 0);
    const ev = postfachEreignisse(weeks[0], 0, []);
    // « par période » : chaque volet est date, et le dossier porte ses bornes.
    expect(kasten.von instanceof Date && kasten.bis instanceof Date).toBe(true);
    expect(ln.tage.every((t) => t.dd instanceof Date)).toBe(true);
    expect(mat.every((m) => m.dd instanceof Date)).toBe(true);
    expect(ev.every((e) => e.dd instanceof Date || e.dd === null)).toBe(true);
    // « par type » : les cinq volets existent et ne se melangent pas.
    expect(Object.keys(kraft).sort()).toEqual(["anfragenAnzahl", "belege", "betrag", "hatLiter", "km", "liter"]);
    expect(mat.map((m) => m.name)).toEqual(["Schotter", "Absperrgitter"]);
  });

  it("TEST 88 du ledger : ses quatre epreuves sont nommees a la source", () => {
    const i = LEDGER.indexOf("# TEST 88 — BAUSTELLEN-POSTFACH");
    expect(i).toBeGreaterThan(0);
    const t = bisMarke(LEDGER, i, "\n# ");
    expect(t).toContain("dépôt d'un document sur un chantier");
    expect(t).toContain("affectation");
    expect(t).toContain("retrait avec\nconfirmation");
    expect(t).toContain("les LN et les Tankbelege qui y transitent");
  });
});

// ------------------------------------------------------------
describe("A4 · les declencheurs — le rangement automatique a sa regle EXACTE", () => {
  it("la Zuordnung ecrite par le KRAFTSTOFF suffit : le Beleg apparait sans geste au Postfach", () => {
    const weeks = [mkWeek()];
    const kasten = postfachBaustellen(weeks)[0];
    const fuelreq = {
      anfragen: [{ id: "a1", name: "Milan Alder" }],
      transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 8140, liter: 48.2, km: 320 }],
      belege: [{ id: "b1", transaktionId: "t1", dateiId: "beleg-1", belegBetrag: 6240 }],
    };
    // AVANT approbation : aucune Zuordnung ⇒ le dossier ne montre rien.
    expect(postfachKraftstoff(fuelreq, kasten, {}).belege).toHaveLength(0);
    // APRES : la SEULE ecriture du Kraftstoff declenche le rangement.
    const nach = postfachKraftstoff(fuelreq, kasten, { b1: { baustelleKey: kasten.key, wer: "Kraftstoff", ts: "2027-02-16T08:00:00.000Z" } });
    expect(nach.belege.map((b) => b.belegId)).toEqual(["b1"]);
  });

  it("un Beleg a PLUSIEURS cibles se range dans chacune — la regle lit `ziele`, pas seulement `baustelleKey`", () => {
    const weeks = [mkWeek()];
    const kasten = postfachBaustellen(weeks)[0];
    const fuelreq = { anfragen: [], transaktionen: [], belege: [{ id: "b2", transaktionId: "tX", dateiId: "d2", belegBetrag: 3000 }] };
    const z = { b2: { ziele: [{ baustelleKey: kasten.key }, { baustelleKey: `${TAG}|7` }] } };
    expect(postfachKraftstoff(fuelreq, kasten, z).belege).toHaveLength(1);
    // et PAS dans un dossier qui n'est pas cible
    expect(postfachKraftstoff(fuelreq, { ...kasten, key: `${TAG}|3` }, z).belege).toHaveLength(0);
  });

  it("l'OSMOSE (36) est cablee : ce qui entre au Postfach previent le lecteur, immediatement", async () => {
    const { queryClient } = await import("../../../data/queryClient.js");
    const gesehen = [];
    const echt = queryClient.invalidateQueries.bind(queryClient);
    queryClient.invalidateQueries = (a) => { gesehen.push(JSON.stringify(a && a.queryKey)); return echt(a); };
    try {
      await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { fileId: "f1", name: "Bild", von: "Dorian Hellmann" });
    } finally { queryClient.invalidateQueries = echt; }
    expect(gesehen).toContain('["dateien","fotos"]');
    // « sans double saisie » : la clef est ecrite EN TOUTES LETTRES a l'unique
    // endroit qui invalide `["dateien", …]` — sinon le garde-fou du n°250 ne
    // la voit pas et l'ecran attend 15 s en silence.
    const src = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(src).toContain('queryKey: ["dateien", "fotos"]');
    expect(src).toContain('queryKey: ["dateien", "status"]');
  });

  it("REPARE · l'osmose DEPASSE le cache : la piece qui entre fait SONNER l'Einsatzleitung", async () => {
    // 03.09.2026, R21 A4 (defaut ⑤) — REPARE. A 15 h, l'osmose s'arretait au
    // cache : `invalidateFotos()` rafraichissait l'ecran DEJA OUVERT, et
    // AUCUNE Benachrichtigung ne partait. Un rafraichissement n'est pas un
    // avis — personne qui ne regardait pas cet ecran-la n'apprenait qu'une
    // piece etait arrivee, alors que l'entree 36 demande que ce qui entre
    // « rayonne vers les modules qui le lisent ».
    // L'avis va a l'EINSATZLEITUNG du chantier (datencenter/logic.js declare
    // la categorie « Baustellen-Fotos » `rollen: ["einsatzleiter"]`), et son
    // `ziel` mene au Postfach — jamais au Wochenplan (n°33).
    _resetDemo();
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { fileId: "f-osmose", name: "Gleisbereich", von: "Dorian Hellmann" });
    const box = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    const cloches = box.filter((n) => n && n.typ === "postfach_eingang");
    expect(cloches, "une cloche par piece").toHaveLength(1);
    expect(cloches[0].id).toBe(`${POSTFACH_EINGANG_PRAEFIX}${TAG}|0:f-osmose`);
    expect(cloches[0].an).toBe("dispo:einsatzleiter");
    expect(cloches[0].ziel).toMatchObject({ view: "postfach", weekTag: TAG, bi: 0 });
    expect(cloches[0].text, "elle nomme la piece et qui l'a deposee").toContain("Gleisbereich");
    expect(cloches[0].text).toContain("Dorian Hellmann");
  });

  it("REPARE · UNE cloche par piece, JAMAIS DEUX — la garde de repetition tient", async () => {
    _resetDemo();
    const key = `${TAG}|0`;
    const geburt = await dateienRepository.fotoHinzufuegen(key, { fileId: "f-dop", name: "Absperrung", von: "Timon Neuber" });
    expect(geburt[key]).toHaveLength(1);
    const eins = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .find((n) => n.typ === "postfach_eingang");
    // (a) le rejeu STRICTEMENT identique (le double-clic de l'A6) : le magasin
    // est idempotent, la cloche aussi — et elle garde sa date de naissance.
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f-dop", name: "Absperrung", von: "Timon Neuber" });
    // (b) la SECONDE VERSION nommee : un fait du dossier, pas une arrivee.
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f-dop", name: "Absperrung (v2)", von: "Timon Neuber" });
    const nach = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .filter((n) => n.typ === "postfach_eingang");
    expect(nach, "trois depots, une seule cloche").toHaveLength(1);
    expect(nach[0].created_at, "et elle n'a pas rajeuni").toBe(eins.created_at);
    // Une AUTRE piece, elle, sonne pour son compte.
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f-zwei", name: "Materiallieferung", von: "Dorian Hellmann" });
    expect((await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .filter((n) => n.typ === "postfach_eingang")).toHaveLength(2);
  });

  it("REPARE · le texte de la cloche passe par tt(), et ses CINQ traductions sont rendues", () => {
    // Les trois clefs employees existent dans les cinq langues — verifie ici
    // par le TRADUCTEUR, pas par le dictionnaire : c'est ce que l'homme lit.
    const n = postfachEingangNotif({ baustelleKey: `${TAG}|0`, fileId: "f1", name: "Bild", von: "Dorian Hellmann" });
    const alt = "de";
    try {
      for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
        setActiveLang(lang);
        for (const clef of ["Baustellen-Postfach", "Foto hinzugefügt", "Baustelle"]) {
          expect(ttFor(lang, clef), `${clef} / ${lang}`).toBeTruthy();
          expect(ttFor(lang, clef), `${clef} / ${lang} : traduit, pas recopie`).not.toBe(clef);
        }
        const uebersetzt = postfachEingangNotif({ baustelleKey: `${TAG}|0`, fileId: "f1", name: "Bild", von: "Dorian Hellmann" });
        expect(uebersetzt.titel, `titre / ${lang}`).not.toBe(n.titel);
        expect(uebersetzt.text, `texte / ${lang}`).toContain("Bild");
      }
    } finally { setActiveLang(alt); }
  });

  it("l'emetteur refuse de fabriquer un avis sans objet — ni Baustelle, ni fichier, ni rien", () => {
    expect(postfachEingangNotif()).toBe(null);
    expect(postfachEingangNotif({ baustelleKey: `${TAG}|0` })).toBe(null);
    expect(postfachEingangNotif({ fileId: "f1" })).toBe(null);
    expect(postfachEingangNotif({ baustelleKey: "", fileId: "" })).toBe(null);
  });
});

// ------------------------------------------------------------
describe("A11 · l'argent — les justificatifs SONT des preuves d'argent", () => {
  it("le centime du Beleg traverse la frontiere R19 sans arrondi ni perte", () => {
    const weeks = [mkWeek()];
    const kasten = postfachBaustellen(weeks)[0];
    const fuelreq = {
      anfragen: [{ id: "a1", name: "Milan Alder" }],
      transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 8140, liter: 48.2, km: 320 }],
      belege: [{ id: "b1", transaktionId: "t1", dateiId: "beleg-1", belegBetrag: 6240 }],
    };
    const v = postfachKraftstoff(fuelreq, kasten, { b1: { baustelleKey: kasten.key } });
    expect(v.belege[0].belegBetrag).toBe(6240);       // 62,40 € au centime
    expect(v.belege[0].maName, "et il ramene QUI a paye").toBe("Milan Alder");
  });

  it("la MEME facture photographiee PUIS scannee est rapprochee (deux empreintes, un seul argent)", () => {
    // Le Tankbeleg Shell R-1, 62,40 €, du 10.08 : le Mitarbeiter le
    // photographie, la Verwaltung recoit le meme justificatif scanne par mail.
    // Jamais le meme octet, toujours le meme argent.
    const g = dubletten([
      { id: "d1", name: "Tankbeleg Shell", hash: "a1b2", lieferant: "Shell", referenz: "R-1", betragCt: 6240, datum: "2027-08-10" },
      { id: "d2", name: "Tankbeleg Shell", hash: "c3d4", lieferant: "Shell", referenz: "R-1", betragCt: 6240, datum: "2027-08-10" },
    ]);
    expect(g, "le double paiement est VU").toHaveLength(1);
    expect(g[0].art, "il rapproche, il ne tranche pas").toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(g[0].anzahl).toBe(2);
    expect(g[0].text).toContain("62,40");
    expect(g[0].grund).toBe("gleicher Lieferant und gleiche Belegnummer");
  });

  it("le MEME octet reste « identisch » — et le couple n'est annonce QU'UNE fois", () => {
    const g = dubletten([
      { id: "d1", name: "Rechnung 900", hash: "z9", lieferant: "InfraGo", referenz: "RE-900", betragCt: 120000, datum: "2027-08-10" },
      { id: "d2", name: "Rechnung 900", hash: "z9", lieferant: "InfraGo", referenz: "RE-900", betragCt: 120000, datum: "2027-08-10" },
    ]);
    expect(g).toHaveLength(1);
    expect(g[0].art).toBe(DUBLETTE_SICHER);
  });

  it("aucun FAUX positif : deux Belegnummern differentes du meme fournisseur restent deux pieces", () => {
    expect(dubletten([
      { id: "d1", name: "Tankbeleg", lieferant: "Shell", referenz: "R-1", betragCt: 6240, datum: "2027-08-10" },
      { id: "d2", name: "Tankbeleg", lieferant: "Shell", referenz: "R-2", betragCt: 6240, datum: "2027-08-10" },
    ])).toEqual([]);
  });

  it("le dossier ne reclame PAS d'argent pour un jour ou personne n'est alle (n°116 · frontiere R3)", () => {
    const v = postfachLn(mkWeek(), 0, {});
    expect(v.tage).toHaveLength(2);
    expect(v.ohneRe, "aucune Rechnung n'est due pour le mardi ANNULE").toBe(0);
    expect(v.ohneLn).toBe(0);
    expect(v.komplett, "et le dossier peut enfin se declarer complet").toBe(true);
  });
});

// ------------------------------------------------------------
describe("A12 · le temps", () => {
  it("la validite ne depend pas de L'HEURE a laquelle on ouvre le Postfach (n°252)", () => {
    const arg = (heure) => ({
      baustelle: "T12-B",
      erwartet: [{ typ: "Sicherheitsplan" }],
      vorhanden: [{ typ: "Sicherheitsplan", gueltigBis: "2027-03-01" }],
      heute: new Date(2027, 2, 2, heure, 30),   // le MEME jour local, deux heures
    });
    const nacht = vollstaendigkeit(arg(0));
    const mittag = vollstaendigkeit(arg(12));
    expect(nacht.zeilen[0].zustand, "a 00:30, le plan perime hier est ECHU").toBe("abgelaufen");
    expect(nacht.vollstaendig).toBe(false);
    expect(nacht.quote).toBe(0);
    expect(mittag, "et le meme jour rend EXACTEMENT le meme verdict a midi").toEqual(nacht);
  });

  it("un `gueltigBis` HORODATE se lit au jour LOCAL, jamais au jour UTC", () => {
    // Le Datencenter livre des horodatages (dok() passe tout par toISOString()).
    const heute = new Date(2027, 2, 2, 9, 0);
    const jourLocal = new Date(2027, 2, 2, 0, 0).toISOString();  // minuit LOCAL du 02.03
    const v = vollstaendigkeit({ erwartet: [{ typ: "SiPo" }], vorhanden: [{ typ: "SiPo", gueltigBis: jourLocal }], heute });
    expect(v.zeilen[0].zustand, "valable jusqu'a AUJOURD'HUI = encore valable").toBe("vorhanden");
    // et un objet Date ne devient jamais « Mon Mar 0 », plus grand que tout jour ISO
    const v2 = vollstaendigkeit({ erwartet: [{ typ: "SiPo" }], vorhanden: [{ typ: "SiPo", gueltigBis: new Date(2027, 1, 28) }], heute });
    expect(v2.zeilen[0].zustand).toBe("abgelaufen");
  });

  it("sans echeance, aucune peremption n'est INVENTEE", () => {
    const v = vollstaendigkeit({ erwartet: [{ typ: "Foto" }], vorhanden: [{ typ: "Foto" }], heute: new Date(2027, 2, 2) });
    expect(v).toMatchObject({ vollstaendig: true, abgelaufen: 0, quote: 100 });
  });

  it("la photo est DATEE, et sa date ne se reecrit pas au second depot", async () => {
    const key = `${TAG}|0`;
    await dateienRepository.fotoHinzufuegen(key, { fileId: "p1", name: "Bild", von: "A", ts: "2027-02-15T07:12:00.000Z" });
    await dateienRepository.fotoHinzufuegen(key, { fileId: "p1", name: "Bild (Nachtrag)", von: "B" });
    const [f] = (await sGet(BAUSTELLENFOTOS_KEY, {}))[key];
    expect(f.ts).toBe("2027-02-15T07:12:00.000Z");
  });

  it("l'annulation du jour est DITE dans les trois volets du dossier (n°259)", () => {
    const week = mkWeek();
    const ln = postfachLn(week, 0, {});
    expect(ln.tage[1].storniert).toBe(true);
    expect(ln.tage[1].status, "le mot BRUT du plan, sans traduction inventee").toBe("Storniert");
    const mat = postfachMaterial(week, 0);
    const mardi = mat.find((m) => m.d === 1);
    expect(mardi.ohneAusgang, "rien ne sort du Lager pour un jour annule").toBe(true);
    expect(mardi.status).toBe("Storniert");
    const ev = postfachEreignisse(week, 0, []);
    expect(ev.some((e) => e.art === "warn" && e.text.includes("Storniert")), "et la timeline l'annonce").toBe(true);
  });

  it("le mois CLOS (frontiere R5) : un document du mois clos garde son jour, la cloture ne le deplace pas", () => {
    // R21 ne clot pas les mois (c'est R5) ; ce qui se prouve ICI, cote fichiers :
    // le jour d'une piece est un JOUR, pas un instant — le reparser le
    // decalerait d'un fuseau, et une piece du 31.08 basculerait en septembre.
    const g = dubletten([
      { id: "a", name: "LN", referenz: `${TAG}|0|0`, datum: "2027-08-31" },
      { id: "b", name: "LN", referenz: `${TAG}|0|0`, datum: "2027-08-31" },
    ]);
    expect(g, "le 31.08 reste le 31.08").toHaveLength(1);
    const g2 = dubletten([
      { id: "a", name: "LN", referenz: `${TAG}|0|0`, datum: "2027-08-31" },
      { id: "b", name: "LN", referenz: `${TAG}|0|0`, datum: "2027-09-01" },
    ]);
    expect(g2, "et le 01.09 n'est pas le 31.08").toEqual([]);
  });

  it("un LN horodate a minuit LOCAL n'est pas range la VEILLE (n°252, cote dubletten)", () => {
    const mardi = new Date(2027, 7, 10, 0, 0).toISOString();   // 10.08 minuit local
    const g = dubletten([
      { id: "a", name: "Leistungsnachweis", referenz: `${TAG}|0|1`, datum: mardi },
      { id: "b", name: "Leistungsnachweis", referenz: `${TAG}|0|1`, datum: "2027-08-10T14:20:00.000Z" },
    ]);
    expect(g, "les deux depots du MARDI se retrouvent").toHaveLength(1);
    const faux = dubletten([
      { id: "a", name: "Leistungsnachweis", referenz: `${TAG}|0|1`, datum: mardi },
      { id: "c", name: "Leistungsnachweis", referenz: `${TAG}|0|1`, datum: "2027-08-09" },
    ]);
    expect(faux, "et le LN du LUNDI n'est pas confondu avec eux").toEqual([]);
  });

  it("la qualite ne se prononce pas sur ce qu'elle n'a pas mesure", () => {
    expect(qualitaet({ ocrSicherheit: 0.5 }).maengel.map((m) => m.art)).toEqual(["ocr_unsicher"]);
    expect(qualitaet({ ocrSicherheit: 0.9 }).stufe).toBe("gut");
    expect(qualitaet({ drehung: 90 }).brauchbar, "un blason tourne reste utilisable").toBe(true);
  });
});
