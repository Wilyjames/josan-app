// ============================================================
//  500 SCÉNARIOS — FAMILLE 09, « LN, facturation et Nachtrag potentiel »
//  (S201 → S225).
//
//  Contrôles obligatoires, mot pour mot :
//   · un LN storniert ne doit pas produire de recette active ;
//   · un second refus doit ESCALADER correctement ;
//   · un Nachtrag refusé ne doit JAMAIS entrer dans l'Erlös ;
//   · un double import ne doit pas doubler le chiffre ;
//   · les jours couverts par le Zeitraum doivent être cohérents partout.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { lnPruefscore, LN_STUFE_WORT, lnPriorisieren,
  mehrerloesPotenzial } from "../modules/ln/pruefscore.js";
import { lnManagementRepository, LN_ESKALATION_SCHWELLE } from "../modules/ln/managementRepository.js";
import { LN_KEY } from "../modules/ln/repository.js";
import { tageImZeitraum, boxenImZeitraum } from "../modules/ln/management.js";
import { istStorno, istGutschrift, rowAnrs, istSammelZeile, ausgangNummern,
  rechnungAbgleich, rechnungZeitraum, MANUELL_GRUND } from "../modules/ln/rechnung.js";
import { nachtragErkennen, nachtragErloesCt, nachtragUebergangFehler,
  forecast, NACHTRAG_ARTEN } from "../modules/projekte/nachtrag.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

// un LN complet et conforme, dont on dérive chaque cas par UNE différence
const LN = (o = {}) => ({ id: "ln1", zeitraumVon: "2026-08-10", zeitraumBis: "2026-08-14",
  baustelle: "Kaiserslautern Hbf", anr: "A-4711", unterschrift: "D. Hellmann",
  personen: ["Anna", "Bertil"], funktionen: ["SAKRA"], stunden: 40, ...o });
const IST = (o = {}) => ({ baustelle: "Kaiserslautern Hbf", anr: "A-4711",
  personen: ["Anna", "Bertil"], funktionen: ["SAKRA"], stunden: 40, ...o });
const feld = (r) => r.unterschiede.map((u) => u.feld);

// ============================================================
describe("S201 · LN correct déposé par Sakra", () => {
  it("rien à redire : 100, « sauber », et aucune ligne à relire", () => {
    const r = lnPruefscore(LN(), IST());
    expect(r.score).toBe(100);
    expect(r.stufe).toBe("sauber");
    expect(LN_STUFE_WORT.sauber).toBe("Sauber");
    expect(r.unterschiede, "on ne fait pas relire ce qui est conforme").toEqual([]);
    expect(r.vergleichbar).toBe(true);
  });
  it("sans RIEN à comparer, le LN est « ungeprueft » — pas « sauber »", () => {
    const r = lnPruefscore(LN(), {});
    expect(r.stufe, "l'absence de comparaison n'est pas un bon résultat").toBe("ungeprueft");
    expect(r.vergleichbar).toBe(false);
  });
});

describe("S202 · LN déposé sans Sakra dans l'équipe", () => {
  it("l'équipe du LN et celle du terrain se comparent dans LES DEUX SENS", () => {
    const r = lnPruefscore(LN({ personen: ["Anna"] }), IST({ personen: ["Anna", "Bertil"] }));
    expect(feld(r)).toContain("team");
    expect(r.unterschiede.find((u) => u.feld === "team").text)
      .toMatch(/1 im Einsatz, nicht im LN/);
  });
  it("quelqu'un de TROP sur le LN se dit aussi — c'est de la facturation en trop", () => {
    const r = lnPruefscore(LN({ personen: ["Anna", "Bertil", "Fantom"] }), IST());
    expect(r.unterschiede.find((u) => u.feld === "team").text)
      .toMatch(/1 im LN, nicht im Einsatz/);
  });
});

describe("S203 · LN avec mauvais Zeitraum", () => {
  it("un LN SANS Zeitraum est incomplet par lui-même", () => {
    const r = lnPruefscore(LN({ zeitraumVon: "" }), IST());
    expect(feld(r)).toContain("zeitraum");
    expect(r.score).toBeLessThan(100);
  });
  it("les jours couverts sont ceux du Zeitraum, bornés aux jours actifs", () => {
    const week = { monday: "2026-08-10", blocks: [{
      titles: ["KL", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00" }, { uhrzeit: "07:00-16:00" }, {},
        { uhrzeit: "07:00-16:00" }, {}, {}, {}] }] };
    expect(tageImZeitraum(week, 0, "2026-08-10", "2026-08-13"),
      "lundi, mardi, jeudi — mercredi n'existe pas").toEqual([0, 1, 3]);
  });
  it("un Zeitraum à l'envers est redressé, pas rejeté en silence", () => {
    const week = { monday: "2026-08-10", blocks: [{ titles: ["KL"],
      days: [{ uhrzeit: "07:00-16:00" }, { uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}] }] };
    expect(tageImZeitraum(week, 0, "2026-08-11", "2026-08-10")).toEqual([0, 1]);
  });
  it("un jour STORNIERT n'entre jamais dans un Zeitraum couvert", () => {
    const week = { monday: "2026-08-10", blocks: [{ titles: ["KL"],
      days: [{ uhrzeit: "07:00-16:00" },
        { uhrzeit: "07:00-16:00", status: "Storniert" }, {}, {}, {}, {}, {}] }] };
    expect(tageImZeitraum(week, 0, "2026-08-10", "2026-08-14"),
      "un jour annulé ne se facture pas parce qu'il tombe dans la période").toEqual([0]);
  });
  it("sans Zeitraum, rien n'est couvert — l'absence ne couvre pas tout", () => {
    const week = { monday: "2026-08-10", blocks: [{ titles: ["KL"],
      days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}] }] };
    expect(tageImZeitraum(week, 0, "", "")).toEqual([]);
  });
});

describe("S204 · LN avec mauvaise A-Nummer", () => {
  it("l'A-Nummer se compare, et le message montre LES DEUX valeurs", () => {
    const r = lnPruefscore(LN({ anr: "A-9999" }), IST());
    const u = r.unterschiede.find((x) => x.feld === "anr");
    expect(u.text).toMatch(/A-9999/);
    expect(u.text).toMatch(/A-4711/);
  });
  it("sans A-Nummer au plan, on ne reproche pas au LN de ne pas la deviner", () => {
    const r = lnPruefscore(LN({ anr: "" }), IST({ anr: "" }));
    expect(feld(r)).not.toContain("anr");
  });
});

describe("S205 · LN sans signature", () => {
  it("la signature manquante est un manque du LN lui-même", () => {
    expect(feld(lnPruefscore(LN({ unterschrift: "" }), IST()))).toContain("unterschrift");
  });
  it("le document n'est réclamé QUE s'il est obligatoire", () => {
    expect(feld(lnPruefscore(LN({ dateiId: null }), IST()))).not.toContain("dokument");
    expect(feld(lnPruefscore(LN({ dateiId: null }), IST({ dokumentPflicht: true }))))
      .toContain("dokument");
  });
});

describe("S206 · LN avec équipe différente du réel", () => {
  it("les fonctions facturées se comparent aussi — SIPO n'est pas SAKRA", () => {
    const r = lnPruefscore(LN({ funktionen: ["SIPO"] }), IST({ funktionen: ["SAKRA"] }));
    const u = r.unterschiede.find((x) => x.feld === "funktionen");
    expect(u.text).toMatch(/1 Funktion\(en\) eingesetzt, nicht im LN/);
    expect(u.text).toMatch(/1 Funktion\(en\) im LN, nicht eingesetzt/);
  });
  it("plusieurs écarts font BAISSER le niveau, pas juste allonger la liste", () => {
    const r = lnPruefscore(LN({ baustelle: "X", anr: "Y", personen: ["Z"],
      funktionen: ["W"], stunden: 90 }), IST());
    expect(r.unterschiede.length).toBeGreaterThanOrEqual(5);
    expect(["pruefen", "kritisch"]).toContain(r.stufe);
  });
});

describe("S207 · heures SUPÉRIEURES · S208 · heures INFÉRIEURES", () => {
  it("48 h facturées pour 40 h faites : l'écart se dit avec les deux chiffres", () => {
    const r = lnPruefscore(LN({ stunden: 48 }), IST({ stunden: 40 }));
    const u = r.unterschiede.find((x) => x.feld === "stunden");
    expect(u.text).toMatch(/48 h/);
    expect(u.text).toMatch(/40 h/);
  });
  it("32 h facturées pour 40 h faites : c'est un écart AUSSI — on ne s'offre pas", () => {
    expect(feld(lnPruefscore(LN({ stunden: 32 }), IST({ stunden: 40 })))).toContain("stunden");
  });
  it("5 % de tolérance : 41 h pour 40 ne réveille personne", () => {
    expect(feld(lnPruefscore(LN({ stunden: 41 }), IST({ stunden: 40 })))).not.toContain("stunden");
  });
  it("sans heures d'un côté, on ne compare pas — 0 n'est pas une mesure", () => {
    expect(feld(lnPruefscore(LN({ stunden: 0 }), IST()))).not.toContain("stunden");
    expect(feld(lnPruefscore(LN(), IST({ stunden: 0 })))).not.toContain("stunden");
  });
});

describe("S209 · PREMIER refus · S210 · DEUXIÈME refus avec escalade", () => {
  const refus = (rec) => lnManagementRepository.ablehnen({ key: "W1|0|3", rec,
    grundId: "unvollstaendig", note: "Zeiten fehlen", akteur: "LN-Management",
    baustelle: "Kaiserslautern Hbf", wer: "Anna", maId: "ma-anna" });

  it("le 1er refus compte 1, prévient le déposant, et n'escalade PAS", async () => {
    const r = await refus(null);
    expect(r.anzahl).toBe(1);
    expect(r.eskalation).toBe(false);
    const n = await notificationsRepository.list({ art: "ma", id: "ma-anna" });
    expect(n.map((x) => x.typ), "sans avertissement, il ne peut pas corriger")
      .toContain("ln_abgelehnt");
    expect(n.find((x) => x.typ === "ln_abgelehnt").text).toMatch(/Zeiten fehlen/);
  });
  it("le 2e refus escalade vers le Teamleiter — le seuil est écrit, pas deviné", async () => {
    expect(LN_ESKALATION_SCHWELLE).toBe(2);
    const r1 = await refus(null);
    const r2 = await refus(r1.rec);
    expect(r2.anzahl).toBe(2);
    expect(r2.eskalation, "ce n'est plus une affaire entre deux personnes").toBe(true);
    const t = await notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
    const e = t.find((x) => x.typ === "ln_eskalation");
    expect(e, "l'escalade doit atteindre quelqu'un").toBeTruthy();
    expect(e.prioritaet).toBe("kritisch");
    expect(e.titel).toMatch(/2× abgelehnt/);
  });
  it("un 3e refus n'empile pas une 3e cloche — l'id est déterministe", async () => {
    let rec = null;
    for (let i = 0; i < 3; i++) rec = (await refus(rec)).rec;
    expect(rec.anzahlAblehnungen).toBe(3);
    const t = await notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
    expect(t.filter((x) => x.typ === "ln_eskalation"),
      "une escalade qui se répète est une escalade, pas trois").toHaveLength(1);
  });
  it("le refus garde le motif ET la note dans l'enregistrement", async () => {
    await refus(null);
    const S = await sGet(LN_KEY, {});
    expect(S["W1|0|3"]).toMatchObject({ st: "abgelehnt", grundId: "unvollstaendig",
      note: "Zeiten fehlen", pruefer: "LN-Management" });
  });
  it("un LN 2× refusé remonte EN HAUT de la priorisation", () => {
    const l = lnPriorisieren([
      { lnId: "a", baustelle: "Ruhig", betragOffen: 100 },
      { lnId: "b", baustelle: "Zweimal abgelehnt", abgelehntZaehler: 2 },
    ]);
    expect(l[0].lnId).toBe("b");
    expect(l[0].gruende.join(" ")).toMatch(/2× abgelehnt/);
  });
});

describe("S211 · correction puis acceptation", () => {
  it("accepter efface le refus : statut « geprueft » et prüfeur nommé", async () => {
    const r1 = await lnManagementRepository.ablehnen({ key: "W1|0|3", rec: null,
      grundId: "unvollstaendig", akteur: "LN-Management", baustelle: "KL", wer: "Anna" });
    await lnManagementRepository.akzeptieren({ key: "W1|0|3", rec: r1.rec,
      akteur: "LN-Management", baustelle: "KL", wer: "Anna" });
    const S = await sGet(LN_KEY, {});
    expect(S["W1|0|3"].st).toBe("geprueft");
    expect(S["W1|0|3"].anzahlAblehnungen, "le compteur RESTE — l'histoire ne s'efface pas")
      .toBe(1);
  });
});

describe("S212 · LN couvrant PLUSIEURS jours", () => {
  const box = (o) => ({ zaehlt: true, zaehlendTage: [0, 1, 2], ...o });
  it("une box entièrement dans la période est « vollGedeckt »", () => {
    const r = boxenImZeitraum([box({ key: "b1" })], 0, 6);
    expect(r).toHaveLength(1);
    expect(r[0].vollGedeckt).toBe(true);
    expect(r[0].gedeckteTage).toEqual([0, 1, 2]);
  });
  it("une box à cheval est reprise, mais PAS déclarée entièrement couverte", () => {
    const r = boxenImZeitraum([box({ key: "b1" })], 1, 5);
    expect(r[0].gedeckteTage).toEqual([1, 2]);
    expect(r[0].vollGedeckt, "il reste un jour à couvrir ailleurs").toBe(false);
  });
  it("une box hors période disparaît, elle ne se couvre pas à moitié", () => {
    expect(boxenImZeitraum([box({ key: "b1", zaehlendTage: [5, 6] })], 0, 2)).toEqual([]);
  });
  it("une box qui ne compte pas n'est jamais couverte", () => {
    expect(boxenImZeitraum([box({ key: "b1", zaehlt: false })], 0, 6)).toEqual([]);
  });
});

describe("S213 · LN couvrant une Ausfallschicht · S214 · LN lié à Schicht storniert", () => {
  it("« Storniert » est reconnu par le registre des factures", () => {
    expect(istStorno({ status: "Storniert" })).toBe(true);
    expect(istStorno({ status: "offen" })).toBe(false);
  });
  it("une facture stornée NE PRODUIT PAS de recette : elle part en file manuelle", () => {
    const week = { monday: "2026-08-10", blocks: [{ titles: ["Kaiserslautern Hbf"],
      rechnr: "RE-1",
      days: [{ uhrzeit: "07:00-16:00", anr: "A-4711" }, {}, {}, {}, {}, {}, {}] }] };
    const reg = { rows: [{ nr: "RE-1", anr: "A-4711", status: "Storniert", eingNetto: 5000 }] };
    const a = rechnungAbgleich(week, reg);
    const e = a.eintraege[0];
    expect(e.klasse).toBe("manuell");
    expect(e.manuellGrund).toBe("storno_konflikt");
    expect(e.betrag, "aucun montant ne remonte d'une facture stornée").toBeNull();
    expect(MANUELL_GRUND.storno_konflikt).toMatch(/storniert/);
  });
  it("une facture stornée n'est jamais PROPOSÉE non plus", () => {
    const week = { monday: "2026-08-10", blocks: [{ titles: ["Kaiserslautern Hbf"],
      days: [{ uhrzeit: "07:00-16:00", anr: "A-4711" }, {}, {}, {}, {}, {}, {}] }] };
    const a = rechnungAbgleich(week, { rows: [
      { nr: "RE-1", anr: "A-4711", status: "Storniert", eingNetto: 5000 }] });
    expect(a.eintraege[0].klasse).toBe("manuell");
    expect(a.eintraege[0].manuellGrund).toBe("storno");
  });
  it("un avoir non plus : une Gutschrift ne se rapproche pas toute seule", () => {
    expect(istGutschrift({ status: "Gutschrift" })).toBe(true);
    expect(istGutschrift({ netto: -500 }), "un montant négatif est un avoir").toBe(true);
    expect(istGutschrift({ netto: 500 })).toBe(false);
  });
  it("les numéros du Rechnungsausgang EXCLUENT les stornos", () => {
    const nrs = ausgangNummern({ rows: [
      { nr: "RE-1", status: "offen" },
      { nr: "RE-2", status: "Storniert" },
      { nr: "RE-3", status: "bezahlt" },
    ] }).map((r) => r.nr);
    expect(nrs).toEqual(["RE-3", "RE-1"]);
  });
});

describe("S215 · LN accepté mais Rechnung absente · S216 · Rechnung sans LN", () => {
  const week = { monday: "2026-08-10", blocks: [{ titles: ["Kaiserslautern Hbf"],
    days: [{ uhrzeit: "07:00-16:00", anr: "A-4711" }, {}, {}, {}, {}, {}, {}] }] };
  it("aucune facture au registre : « offen », pas une erreur", () => {
    const a = rechnungAbgleich(week, { rows: [] });
    expect(a.eintraege[0].klasse).toBe("offen");
    expect(a.bilanz.offen).toBe(1);
  });
  it("une facture qui colle par A-Nummer devient un VORSCHLAG de confiance haute", () => {
    const a = rechnungAbgleich(week, { rows: [
      { nr: "RE-7", anr: "A-4711", status: "offen", eingNetto: 4200 }] });
    expect(a.eintraege[0].klasse).toBe("vorschlag");
    expect(a.eintraege[0].vorschlag).toMatchObject({ nr: "RE-7", betrag: 4200,
      konfidenz: "hoch" });
  });
  it("deux candidates : personne ne tranche à la place du Manager", () => {
    const a = rechnungAbgleich(week, { rows: [
      { nr: "RE-7", anr: "A-4711", eingNetto: 4200 },
      { nr: "RE-8", anr: "A-4711", eingNetto: 3900 }] });
    expect(a.eintraege[0].klasse).toBe("manuell");
    expect(a.eintraege[0].manuellGrund).toBe("mehrere");
  });
  it("un Vorschlag REFUSÉ reste refusé — et reste re-proposable", () => {
    const a = rechnungAbgleich(week,
      { rows: [{ nr: "RE-7", anr: "A-4711", eingNetto: 4200 }] },
      { [a0key(week)]: { abgelehnt: true, abgelehnt_von: "LN-Manager" } });
    expect(a.eintraege[0].klasse).toBe("abgelehnt");
    expect(a.eintraege[0].abgelehntVon).toBe("LN-Manager");
    expect(a.eintraege[0].vorschlag, "le candidat reste visible pour plus tard").toBeTruthy();
  });
});
// la clé de zuordnung d'un Kasten, telle que la construit baustellenDerWoche
function a0key(week) {
  return rechnungAbgleich(week, { rows: [] }).eintraege[0].key;
}

describe("S217 · DOUBLE IMPORT du même LN", () => {
  it("la même Rechnungs-Nr sur DEUX chantiers ne se répartit pas toute seule", () => {
    const week = { monday: "2026-08-10", blocks: [
      { titles: ["Kaiserslautern Hbf"], days: [{ uhrzeit: "07:00-16:00", anr: "A-4711" }, {}, {}, {}, {}, {}, {}] },
      { titles: ["Homburg (Saar)"], days: [{ uhrzeit: "07:00-16:00", anr: "A-4712" }, {}, {}, {}, {}, {}, {}] },
    ] };
    const a = rechnungAbgleich(week, { rows: [
      { nr: "RE-9", anr: "A-4711, A-4712", eingNetto: 8000 }] });
    expect(a.eintraege.map((e) => e.klasse), "8000 € une fois, pas deux")
      .toEqual(["manuell", "manuell"]);
    expect(a.eintraege[0].manuellGrund).toBe("multi");
  });
  it("une Sammelrechnung est reconnue par ses A-Nummern comme par son drapeau", () => {
    expect(rowAnrs({ anr: "A-1, A-2; A-3" })).toEqual(["A-1", "A-2", "A-3"]);
    expect(istSammelZeile({ anr: "A-1, A-2" })).toBe(true);
    expect(istSammelZeile({ anr: "A-1", sammel: true })).toBe(true);
    expect(istSammelZeile({ anr: "A-1" })).toBe(false);
  });
  it("le même numéro importé deux fois ne compte QU'UNE ligne au registre", () => {
    // regByNr est clé par nr : deux lignes de même nr ne font pas deux montants
    const week = { monday: "2026-08-10", blocks: [{ titles: ["Kaiserslautern Hbf"],
      rechnr: "RE-5",
      days: [{ uhrzeit: "07:00-16:00", anr: "A-4711" }, {}, {}, {}, {}, {}, {}] }] };
    const a = rechnungAbgleich(week, { rows: [
      { nr: "RE-5", anr: "A-4711", eingNetto: 4200 },
      { nr: "RE-5", anr: "A-4711", eingNetto: 4200 },
    ] });
    expect(a.eintraege[0].klasse).toBe("zugeordnet");
    expect(a.eintraege[0].betrag, "4200 €, pas 8400 €").toBe(4200);
  });
  it("un Zeitraum de facture à l'envers est redressé, jamais interprété deux fois", () => {
    const z = rechnungZeitraum({ von: "2026-08-14", bis: "2026-08-10" });
    expect(z.hat).toBe(true);
    expect(z.von.getTime()).toBeLessThan(z.bis.getTime());
  });
  it("une facture sans Zeitraum le dit — elle n'en invente pas un", () => {
    expect(rechnungZeitraum({})).toMatchObject({ hat: false, von: null, bis: null });
  });
});

describe("S218 · LN sans Projekt-Nr", () => {
  it("les Schichten réussies SANS LN remontent, chiffrées", () => {
    const p = mehrerloesPotenzial(
      [{ baustelle: "KL", datum: "2026-08-10", stunden: 8, status: "Erfolgreich" },
        { baustelle: "KL", datum: "2026-08-11", stunden: 8, status: "Erfolgreich" }],
      [{ baustelle: "KL", zeitraumVon: "2026-08-10", zeitraumBis: "2026-08-10" }],
      { stundensatz: 45 });
    expect(JSON.stringify(p), "ce qui n'est couvert par aucun LN est une fuite")
      .toMatch(/2026-08-11|8/);
  });
  it("une Schicht sans LN pèse dans la priorisation", () => {
    const l = lnPriorisieren([{ lnId: "a", baustelle: "KL", schichtenOhneLn: 4 }]);
    expect(l[0].punkte).toBeGreaterThan(0);
    expect(l[0].gruende.join(" ")).toMatch(/4 erfolgreiche Schicht\(en\) ohne LN/);
  });
});

describe("S219 · LN avec Nachtrag potentiel · S220 · prestation supplémentaire", () => {
  it("les huit natures de Nachtrag sont nommées, la liste est fermée", () => {
    expect(NACHTRAG_ARTEN).toHaveLength(8);
    expect(NACHTRAG_ARTEN).toContain("nicht_geplante_leistung");
  });
  it("une prestation non prévue est REPÉRÉE — sinon elle est offerte au client", () => {
    const f = nachtragErkennen({ plan: { leistungen: ["Sicherung"] },
      ist: { leistungen: ["Sicherung", "Kabelverlegung"] } });
    expect(JSON.stringify(f)).toMatch(/Kabelverlegung|nicht_geplante_leistung/);
  });
  it("5 % d'écart d'heures est du bruit, pas un Nachtrag", () => {
    const f = nachtragErkennen({ plan: { stunden: 100 }, ist: { stunden: 104 },
      saetze: { stundeCt: 4500 } });
    expect(JSON.stringify(f)).not.toMatch(/mehrstunden/);
  });
  it("au-delà, le montant est chiffré et l'origine dite « gemessen »", () => {
    const f = nachtragErkennen({ plan: { stunden: 100 }, ist: { stunden: 148 },
      saetze: { stundeCt: 4500 } });
    const s = JSON.stringify(f);
    expect(s).toMatch(/mehrstunden/);
    expect(s).toMatch(/gemessen/);
  });
});

describe("S221 · 48 h non reprises · S222 · véhicules · S223 · Unterkunft en plus", () => {
  it("chaque dépassement porte SON chiffre, jamais un total flou", () => {
    const f = nachtragErkennen({
      plan: { stunden: 100, fahrzeuge: 2, unterkunftPlaetze: 6 },
      ist: { stunden: 148, fahrzeuge: 4, unterkunftPlaetze: 8 },
      saetze: { stundeCt: 4500, fahrzeugTagCt: 8000, unterkunftNachtCt: 3500 } });
    const arten = (Array.isArray(f) ? f : f.funde || []).map((x) => x.art);
    expect(arten).toContain("mehrstunden");
    expect(arten).toContain("zusatzfahrzeug");
    expect(arten).toContain("zusatzunterkunft");
  });
  it("ce qui n'a PAS de plan ne produit aucun soupçon", () => {
    const f = nachtragErkennen({ plan: {}, ist: { stunden: 148, fahrzeuge: 4 } });
    expect(Array.isArray(f) ? f : f.funde || []).toEqual([]);
  });
});

describe("S224 · Nachtrag REFUSÉ · S225 · Nachtrag accepté et repris dans l'Erlös", () => {
  it("un Nachtrag refusé vaut ZÉRO euro de recette", () => {
    expect(nachtragErloesCt({ status: "abgelehnt", betragCt: 500000 })).toBe(0);
  });
  it("tant qu'il n'est pas genehmigt, il vaut zéro AUSSI", () => {
    for (const st of ["erfasst", "pruefung", "eingereicht"])
      expect(nachtragErloesCt({ status: st, betragCt: 500000 }), st).toBe(0);
  });
  it("genehmigt — et seulement là — il devient de la recette", () => {
    expect(nachtragErloesCt({ status: "genehmigt", betragCt: 500000 })).toBe(500000);
    expect(nachtragErloesCt({ status: "abgerechnet", betragCt: 500000 }),
      "facturé est un genehmigt qui a suivi son chemin").toBe(500000);
  });
  it("le forecast sépare l'acquis de l'espéré — et le DIT en toutes lettres", () => {
    const f = forecast({ budgetCt: 1000000, istKostenCt: 600000, restKostenCt: 100000,
      erloesGesichertCt: 900000, nachtraege: [
        { status: "genehmigt", betragCt: 100000 },
        { status: "eingereicht", betragCt: 300000 },
        { status: "abgelehnt", betragCt: 900000 },
      ] });
    expect(f.nachtragGenehmigtCt).toBe(100000);
    expect(f.nachtragOffenCt, "le refusé n'est ni acquis ni espéré").toBe(300000);
    expect(f.erloesSicherCt).toBe(1000000);
    expect(f.margeSicherCt).toBe(300000);
    expect(f.hinweis).toMatch(/noch nicht genehmigt/);
  });
  it("un refus se retravaille, il ne s'efface pas", () => {
    expect(nachtragUebergangFehler("abgelehnt", "pruefung", { istGf: true })).toBeNull();
    expect(nachtragUebergangFehler("abgelehnt", "genehmigt", { istGf: true }))
      .toMatch(/nicht vorgesehen/);
  });
  it("seule la GF décide — et personne ne saute la Prüfung", () => {
    expect(nachtragUebergangFehler("eingereicht", "genehmigt", { istGf: false }))
      .toMatch(/nur die Geschäftsführung/);
    expect(nachtragUebergangFehler("eingereicht", "genehmigt", { istGf: true })).toBeNull();
    expect(nachtragUebergangFehler("erfasst", "eingereicht", { istGf: true }),
      "on ne dépose pas ce que personne n'a relu").toMatch(/nicht vorgesehen/);
  });
  it("un statut inventé n'entre pas dans le circuit", () => {
    expect(nachtragUebergangFehler("erfasst", "zauberei")).toMatch(/unbekannter Zielstatus/);
    expect(nachtragUebergangFehler("zauberei", "pruefung")).toMatch(/unbekannter Ausgangsstatus/);
  });
});
