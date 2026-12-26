// ============================================================
//  VERNETZUNG V6.reprise · lohn (18.12.2026, B, LOT 54 « Lohn reliée ») — LES PAS DE LA PAIE, PAR LEURS PORTES EXISTANTES.
//  Ordre de la Chefin : « tous les Abläufe reliés, paie comprise… quand on paramètre, ça doit fonctionner, même la paie ».
//  Règle : AUCUN calcul de paie modifié. Chaque exécuteur appelle LA porte que l'écran de la paie appelle déjà (repository
//  du module, mêmes gardes : mois fermé, droits, Vier-Augen, motifs) ; rien n'est recalculé ici.
//  Plafonds :
//   · ce qui engage l'argent ou un envoi (Freigabe, Abzug, Vorschuss, Sonderfall, AZK, Kondition, Monat schließen/öffnen,
//     Klärung fragen/entscheiden/freigeben/verwerfen, Büro-Stunden löschen) : jusqu'à 4 quand la porte a un Rückgängig, si quelqu'un a posé 4 exprès ; sinon 3 ;
//   · la seconde paire d'yeux (Büro-Stunden, Büro-Monat prüfen) : 3, une autre personne dit Ja ;
//   · 25.12. (ordre du Chef : la paie se règle dans tous les modes) : les pas que le Zwilling prépare lui-même (mitMonat) s'annoncent dans le Lohn-Monat et se relisent
//     avant d'écrire ; le standard reste 3. Ce qui part hors de l'app (Lexoffice, DATEV) : jamais ;
//   · lecture et contrôle sans écriture (Sperren der Freigabe prüfen) : jusqu'à 4 (Rückgängig = rien à défaire).
//  Les portes de la paie sont chargées À LA DEMANDE (import dynamique, seulement quand un ordre s'exécute) : la paie
//  n'entre dans aucun morceau commun ; clé vernetzung:wirkung_lohn_1217 AUS → ce fichier n'est même pas enregistré.
// ============================================================
import { wer } from "../wer.js";
import { darfAbschluss, mitMonat, monatFuerFreigabe, monatSchliessen, monatWiederAuf, rolleJetzt, sammelFreigeben, sammelZurueck, LOHN_TEXT } from "./paieMonat1223.js";
const txt = (v) => (v == null ? "" : String(v).trim());
const GRUND = "Vorschlag des Zwillings";
const RUECK = "Rückgängig (Zwilling)";
const rolle = (c) => txt(c.drole || c.rolle) || null;
const zahl = (v) => { if (txt(v) === "") return null;   /* rien n'est pas zéro : « betrag » absent = tout ce qui reste */ const n = Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) ? n : null; };

export const LOHN_GRUENDE = Object.freeze({
  GELD: "Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja",
  VIER: "Vier Augen: eine andere Person prüft und sagt Ja",
  LESEN: "Nur lesen und prüfen: nichts zurückzunehmen",
});
const G = LOHN_GRUENDE;

// Les portes, chargées à la demande (mêmes modules que les écrans de la paie ; aucun n'est modifié).
const lohn = async () => (await import("../../../modules/lohn/repository.js")).lohnRepository;
const klaerung = async () => (await import("../../../modules/lohn/klaerung.js")).lohnKlaerungRepository;
const buero = async () => (await import("../../../modules/lohn/buero.js")).bueroRepository;
const sonderfall = async () => (await import("../../../modules/lohn/sonderfall.js")).sonderfallRepository;
const azk = async () => (await import("../../../modules/lohn/azk.js")).azkKorrekturRepository;
const fuhrparkAbzug = async () => (await import("../../../modules/lohn/fuhrparkAbzug.js")).fuhrparkAbzugRepository;
const kraftstoff = async () => (await import("../../../modules/kraftstoff/repository.js")).kraftstoffRepository;
const antraege = async () => (await import("../../../modules/antraege/repository.js")).sonstigeAntraegeRepository;
const abschluss = async () => (await import("../../../modules/abschluss/repository.js")).abschlussRepository;

/** Un pas qui engage l'argent : avec un Rückgängig réglable jusqu'à 4 (le standard reste 3), sans lui « nach Ja ». */
const geld = (text, entwurf, ausfuehren, rueckgaengig = null) => ({ text, entwurf, ausfuehren, ...(rueckgaengig ? { rueckgaengig, deckel: 4, deckelGrund: LOHN_TEXT.allein } : { deckel: 3, deckelGrund: G.GELD }) });
/** Un pas qui ne fait que lire et contrôler : jusqu'à 4. */
const lesen = (text, entwurf, ausfuehren) => ({ text, entwurf, ausfuehren, rueckgaengig: async () => {}, deckel: 4, deckelGrund: G.LESEN });

/** Der Monat, wie ihn der Lauf vorbereitet hat (paieMonat1223.js) ; ein Wort mit großem Anfang liest die Person im Auftrag. */
const WORTE = (c) => ({ ...(txt(c.Personen) ? { Personen: txt(c.Personen) } : {}) });
const MONAT = (c) => ({ monat: txt(c.monat), ...(txt(c.stand) ? { stand: txt(c.stand) } : {}), ...WORTE(c) });
const FREIGABE = (c) => ({ monat: txt(c.monat), mitarbeiterId: txt(c.mitarbeiterId), name: txt(c.name) || null, drole: rolle(c) });
/** Ce geste valide le travail d'un autre : une personne, dans sa session (ausfuehren.js). `vorJa` : refusé avant le serveur, l'ordre reste pour une seconde personne. */
const vierAugen = (geste, vorJa = null) => ({ ...geste, vierAugen: true, ...(vorJa ? { vorJa } : {}) });
const zweiter = (g, vorJa) => ({ ...vierAugen(g, vorJa), deckel: 3, deckelGrund: G.VIER });
const eigeneStunden = async (e, ctx) => { const { bueroRepository, vierAugenFehler } = await import("../../../modules/lohn/buero.js"); const text = vierAugenFehler((await bueroRepository.liste()).find((x) => x && x.id === e.id), wer(ctx)); return text ? { ja: false, grund: "vier_augen", text } : { ja: true }; };
const FREIGABE_ZURUECK = geld("Lohn-Freigabe zurücknehmen", (c) => ({ ...FREIGABE(c), grund: txt(c.grund) || GRUND }),
  async (e, ctx) => { await (await lohn()).freigabeZuruecknehmen({ monat: e.monat, mitarbeiterId: e.mitarbeiterId, grund: e.grund, akteur: wer(ctx), drole: rolleJetzt(e, ctx) }); return { monat: e.monat, mitarbeiterId: e.mitarbeiterId }; });
const KL_VERWERFEN = geld("Klärungsfall verwerfen", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND, rolle: rolle(c) }),
  async (e, ctx) => { await (await klaerung()).fallVerwerfen(e.id, e.grund, wer(ctx), rolleJetzt(e, ctx)); return { id: e.id }; },
  async (e, ctx) => { await (await klaerung()).verwerfenZuruecknehmen(e.id, RUECK, wer(ctx), rolleJetzt(e, ctx)); });
/** Der Abzug, den dieser Auftrag gebucht hat ; ein alter Auftrag kennt ihn nicht : {} = nur wenn es einen einzigen gibt. */
const ABZUG = (r) => (r && r.abzugAm ? { am: r.abzugAm, monat: r.abzugMonat, betrag: r.abzugBetrag } : {});
const VORSCHUSS = mitMonat("vorschuss", geld("Genehmigten Vorschuss vom Lohn abziehen", (c) => ({ id: txt(c.id), monat: txt(c.monat) || null, betrag: zahl(c.betrag), rolle: rolle(c) }),
  async (e, ctx) => { const a = await (await antraege()).vorschussAbziehen({ id: e.id, abgezogenVon: wer(ctx), monat: e.monat, betrag: e.betrag, rolle: rolleJetzt(e, ctx) }), z = ((a && a.abzuege) || []).at(-1); return { id: e.id, ...(z ? { abzugAm: z.am, abzugMonat: z.monat, abzugBetrag: z.betrag } : {}) }; },
  async (e, ctx, erg) => { await (await antraege()).abzugStornieren({ id: e.id, abzug: ABZUG(erg), grund: RUECK, akteur: wer(ctx), rolle: rolleJetzt(e, ctx) }); }));
const MONAT_OEFFNEN = geld("Geschlossenen Lohnmonat wieder öffnen", (c) => ({ monat: txt(c.monat), grund: txt(c.grund) || GRUND, rolle: rolle(c) }),
  async (e, ctx) => { await (await abschluss()).oeffnen({ monat: e.monat, grund: e.grund, akteur: wer(ctx), rolle: rolleJetzt(e, ctx) }); return { monat: e.monat }; });

/** id du geste (wirkung/paie.js, préfixe « lo ») → ce qu'il fait de plus qu'un signal. */
export const LOHN_REPRISE = Object.freeze({
  // ---------- Freigabe ----------
  "lo.DL.lohn.freigabe.freigabeSperrenPruefen": lesen("Sperren der Lohn-Freigabe prüfen", FREIGABE,
    async (e) => { const s = await (await lohn()).freigabeSperre({ monat: e.monat, mitarbeiterId: e.mitarbeiterId }); return { monat: e.monat, mitarbeiterId: e.mitarbeiterId, gesperrt: !!s }; }),
  "lo.DL.lohn.freigabe.freigeben": geld("Lohn eines Mitarbeiters für den Monat freigeben", FREIGABE,
    async (e, ctx) => { await (await lohn()).freigeben({ monat: e.monat, mitarbeiterId: e.mitarbeiterId, name: e.name, akteur: wer(ctx), drole: rolleJetzt(e, ctx), ...(await monatFuerFreigabe(e.monat)) }); return { monat: e.monat, mitarbeiterId: e.mitarbeiterId }; },
    async (e, ctx) => { await (await lohn()).freigabeZuruecknehmen({ monat: e.monat, mitarbeiterId: e.mitarbeiterId, grund: RUECK, akteur: wer(ctx), drole: rolleJetzt(e, ctx) }); }),
  "lo.DL.lohn.freigabe.freigabeZuruecknehmen": FREIGABE_ZURUECK,
  // Z4 (23.12.) : alle bereiten Personen eines Monats in einem Ja ; die Datei für DATEV bleibt ein Vorschlag : sie landet auf dem Gerät der Person, die sie erstellt
  "lo.DL.lohn.sammelFreigabe.sammelFreigeben": mitMonat("freigabe", { ...geld("Lohn für alle freigeben, die bereit sind", MONAT, (e, ctx) => sammelFreigeben(e, ctx, wer(ctx)), (e, ctx, erg) => sammelZurueck(e, ctx, wer(ctx), erg, RUECK)), rueckGeht: (erg) => !!erg.am }),
  "lo.DL.lohn.monatAbschluss.monatSchliessen": mitMonat("abschluss", { ...geld("Lohn-Monat abschließen", MONAT, (e, ctx) => monatSchliessen(e, ctx, wer(ctx)), (e, ctx, erg) => monatWiederAuf(e, ctx, wer(ctx), erg)), rueckGeht: (erg) => !!erg.am }, darfAbschluss),
  "lo.DL.lohn.lohnExport.datevExport": { entwurf: MONAT, text: "Datei für DATEV erstellen" },
  "lo.DL.lohn.freigabeZuruecknehmen.freigabeZuruecknehmen": FREIGABE_ZURUECK,
  // ---------- Klärung ----------
  "lo.DL.lohn.klaerungFall.klaerungAnlegen": geld("Lohn-Klärungsfall anlegen",
    (c) => ({ name: txt(c.name), maId: txt(c.maId), monat: txt(c.monat), schicht: txt(c.schicht), grund: txt(c.grund) || GRUND, frist: txt(c.frist) || null, rolle: rolle(c) }),
    async (e, ctx) => { const f = await (await klaerung()).anlegen({ name: e.name, maId: e.maId, monat: e.monat, schicht: e.schicht, grund: e.grund, frist: e.frist }, wer(ctx)); return { id: f && f.id ? String(f.id) : null }; },
    async (e, ctx, ergebnis = {}) => { if (ergebnis.id) await (await klaerung()).fallVerwerfen(ergebnis.id, RUECK, wer(ctx), rolleJetzt(e, ctx)); }),
  "lo.DL.lohn.klaerungFall.klaerungFragen": geld("Einsatzleitung zum Klärungsfall fragen", (c) => ({ id: txt(c.id), frage: txt(c.frage) }),
    async (e, ctx) => { if (!e.frage) throw new Error("Frage fehlt"); await (await klaerung()).fragen(e.id, e.frage, wer(ctx)); return { id: e.id }; }),
  "lo.DL.lohn.klaerungFall.klaerungGeklaert": geld("Klärungsfall entscheiden", (c) => ({ id: txt(c.id), entscheidung: txt(c.entscheidung) }),
    async (e, ctx) => { if (!e.entscheidung) throw new Error("Entscheidung fehlt"); await (await klaerung()).geklaert(e.id, e.entscheidung, wer(ctx)); return { id: e.id }; }),
  "lo.DL.lohn.klaerungFall.klaerungFreigeben": mitMonat("klaerung", geld("Geklärten Fall für den Lohn freigeben", (c) => ({ id: txt(c.id), monat: txt(c.monat) || null, rolle: rolle(c) }),
    async (e, ctx) => { await (await klaerung()).freigeben(e.id, wer(ctx)); return { id: e.id }; },
    async (e, ctx) => { await (await klaerung()).freigabeZuruecknehmen(e.id, RUECK, wer(ctx), rolleJetzt(e, ctx)); })),
  "lo.DL.lohn.klaerungFall.klaerungVerwerfen": KL_VERWERFEN,
  "lo.DL.lohn.klaerungRueckweg.klaerungVerwerfen": KL_VERWERFEN,
  "lo.DL.lohn.klaerungRueckweg.klaerungVerwerfenZuruecknehmen": geld("Verwerfen des Klärungsfalls zurücknehmen", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND, rolle: rolle(c) }),
    async (e, ctx) => { await (await klaerung()).verwerfenZuruecknehmen(e.id, e.grund, wer(ctx), rolleJetzt(e, ctx)); return { id: e.id }; }),
  "lo.DL.lohn.klaerungRueckweg.klaerungFreigabeZuruecknehmen": geld("Freigabe des Klärungsfalls zurücknehmen", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND, rolle: rolle(c) }),
    async (e, ctx) => { await (await klaerung()).freigabeZuruecknehmen(e.id, e.grund, wer(ctx), rolleJetzt(e, ctx)); return { id: e.id }; }),
  // ---------- Büro ----------
  "lo.DL.lohn.bueroStundenPruefen.bueroPruefen": zweiter(geld("Büro-Stunden prüfen (zweites Augenpaar nach Ja)", (c) => ({ id: txt(c.id), rolle: rolle(c) }),
    async (e, ctx) => { await (await buero()).pruefen(e.id, wer(ctx), rolleJetzt(e, ctx)); return { id: e.id }; },
    async (e, ctx) => { await (await buero()).pruefungAufheben(e.id, RUECK, wer(ctx), rolleJetzt(e, ctx)); }), eigeneStunden),
  "lo.DL.lohn.bueroStundenPruefen.bueroMonatPruefen": zweiter(geld("Büro-Monat prüfen", (c) => ({ monat: txt(c.monat) }),
    async (e, ctx) => { await (await buero()).monatPruefen(e.monat, wer(ctx)); return { monat: e.monat }; })),
  "lo.DL.lohn.bueroStundenPruefen.bueroPruefungAufheben": geld("Prüfung der Büro-Stunden aufheben", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND, rolle: rolle(c) }),
    async (e, ctx) => { await (await buero()).pruefungAufheben(e.id, e.grund, wer(ctx), rolleJetzt(e, ctx)); return { id: e.id }; }),
  "lo.DL.lohn.bueroStundenErfassen.bueroLoeschen": geld("Büro-Eintrag in den Papierkorb legen", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND, rolle: rolle(c) }),
    async (e, ctx) => { await (await buero()).loeschen(e.id, wer(ctx), e.grund, rolleJetzt(e, ctx)); return { id: e.id }; },
    async (e, ctx) => { await (await buero()).wiederherstellen(e.id, wer(ctx), rolleJetzt(e, ctx)); }),
  "lo.DL.lohn.bueroStundenErfassen.bueroWiederherstellen": geld("Büro-Eintrag wiederherstellen", (c) => ({ id: txt(c.id), rolle: rolle(c) }),
    async (e, ctx) => { await (await buero()).wiederherstellen(e.id, wer(ctx), rolleJetzt(e, ctx)); return { id: e.id }; },
    async (e, ctx) => { await (await buero()).loeschen(e.id, wer(ctx), RUECK, rolleJetzt(e, ctx)); }),
  "lo.DL.lohn.bueroMonatSchliessen.bueroMonatSchliessen": geld("Büro-Monat schließen", (c) => ({ monat: txt(c.monat), rolle: rolle(c) }),
    async (e, ctx) => { await (await buero()).monatSchliessen(e.monat, wer(ctx), rolleJetzt(e, ctx)); return { monat: e.monat }; },
    async (e, ctx) => { await (await buero()).monatOeffnen(e.monat, RUECK, wer(ctx), rolleJetzt(e, ctx)); }),
  "lo.DL.lohn.bueroMonatSchliessen.bueroMonatOeffnen": geld("Büro-Monat wieder öffnen", (c) => ({ monat: txt(c.monat), grund: txt(c.grund) || GRUND, rolle: rolle(c) }),
    async (e, ctx) => { await (await buero()).monatOeffnen(e.monat, e.grund, wer(ctx), rolleJetzt(e, ctx)); return { monat: e.monat }; }),
  "lo.DL.lohn.bueroKonditionSetzen.bueroKonditionEntfernen": geld("Büro-Kondition entfernen", (c) => ({ maId: txt(c.maId), grund: txt(c.grund) || GRUND, monat: txt(c.monat) || null }),
    async (e, ctx) => { await (await buero()).konditionEntfernen(e.maId, wer(ctx), e.grund, e.monat); return { maId: e.maId }; }),
  // ---------- Sonderfall, AZK, Kondition ----------
  "lo.DL.lohn.sonderfallSetzen.sonderfallSetzen": geld("Sonderfall des 8-Std.-Mindestbodens setzen", (c) => ({ name: txt(c.name), maId: txt(c.maId) || null, datum: txt(c.datum), grund: txt(c.grund) || GRUND }),
    async (e, ctx) => { await (await sonderfall()).setzen({ name: e.name, maId: e.maId, datum: e.datum, grund: e.grund, akteur: wer(ctx) }); return { datum: e.datum }; },
    async (e, ctx) => { await (await sonderfall()).aufheben({ name: e.name, maId: e.maId, datum: e.datum, grund: RUECK, akteur: wer(ctx) }); }),
  "lo.DL.lohn.sonderfallAufheben.sonderfallAufheben": geld("Sonderfall eines Tages aufheben", (c) => ({ name: txt(c.name), maId: txt(c.maId) || null, datum: txt(c.datum), grund: txt(c.grund) || GRUND }),
    async (e, ctx) => { await (await sonderfall()).aufheben({ name: e.name, maId: e.maId, datum: e.datum, grund: e.grund, akteur: wer(ctx) }); return { datum: e.datum }; }),
  "lo.DL.lohn.azkKorrektur.azkKorrigieren": geld("AZK-Korrektur buchen",
    (c) => ({ maId: txt(c.maId), name: txt(c.name), monat: txt(c.monat), bereich: txt(c.bereich) || null, stunden: zahl(c.stunden), grund: txt(c.grund) || GRUND }),
    async (e, ctx) => { if (e.stunden == null) throw new Error("Stunden fehlen"); const k = await (await azk()).korrigieren({ maId: e.maId, name: e.name, monat: e.monat, bereich: e.bereich, stunden: e.stunden, grund: e.grund, akteur: wer(ctx) }); return { id: k && k.id ? String(k.id) : null }; },
    async (e, ctx, ergebnis = {}) => { if (ergebnis.id) await (await azk()).zuruecknehmen({ id: ergebnis.id, grund: RUECK, akteur: wer(ctx) }); }),
  "lo.DL.lohn.azkKorrektur.azkKorrekturZuruecknehmen": geld("AZK-Korrektur zurücknehmen", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND }),
    async (e, ctx) => { await (await azk()).zuruecknehmen({ id: e.id, grund: e.grund, akteur: wer(ctx) }); return { id: e.id }; }),
  "lo.DL.lohn.konditionSetzen.konditionenZuruecknehmen": geld("Datierte Kondition zurücknehmen", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND, drole: rolle(c) }),
    async (e, ctx) => { await (await lohn()).konditionenZuruecknehmen({ id: e.id, grund: e.grund, akteur: wer(ctx), drole: rolleJetzt(e, ctx) }); return { id: e.id }; }),
  // ---------- Abzüge, Vorschuss ----------
  "lo.DL.lohn.kraftstoffAbzugEntscheiden.lohnabzugBestaetigen": mitMonat("kraftstoff", geld("Lohnabzug des Kraftstoffs bestätigen", (c) => ({ id: txt(c.id), monat: txt(c.monat) || null, rolle: rolle(c) }),
    async (e, ctx) => { await (await kraftstoff()).lohnabzugBestaetigen({ id: e.id, bearbeiter: wer(ctx), monat: e.monat }); return { id: e.id }; },
    async (e, ctx) => { await (await kraftstoff()).lohnabzugStornieren({ id: e.id, grund: RUECK, bearbeiter: wer(ctx), rolle: rolleJetzt(e, ctx) }); })),
  "lo.DL.lohn.kraftstoffAbzugEntscheiden.lohnabzugAblehnen": geld("Lohnabzug des Kraftstoffs ablehnen", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND }),
    async (e, ctx) => { await (await kraftstoff()).lohnabzugAblehnen({ id: e.id, grund: e.grund, bearbeiter: wer(ctx) }); return { id: e.id }; }),
  "lo.DL.lohn.kraftstoffAbzugEntscheiden.lohnabzugStornieren": geld("Lohnabzug des Kraftstoffs zurücknehmen", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND, rolle: rolle(c) }),
    async (e, ctx) => { await (await kraftstoff()).lohnabzugStornieren({ id: e.id, grund: e.grund, bearbeiter: wer(ctx), rolle: rolleJetzt(e, ctx) }); return { id: e.id }; }),
  "lo.DL.lohn.fuhrparkAbzugEntscheiden.fuhrparkAbzugBestaetigen": mitMonat("fuhrpark", geld("Lohnabzug des Fuhrparks bestätigen", (c) => ({ id: txt(c.id), monat: txt(c.monat) || null, rolle: rolle(c) }),
    async (e, ctx) => { await (await fuhrparkAbzug()).bestaetigen({ id: e.id, monat: e.monat, bearbeiter: wer(ctx), rolle: rolleJetzt(e, ctx) }); return { id: e.id }; },
    async (e, ctx) => { await (await fuhrparkAbzug()).zuruecknehmen({ id: e.id, grund: RUECK, bearbeiter: wer(ctx), rolle: rolleJetzt(e, ctx) }); })),
  "lo.DL.lohn.fuhrparkAbzugEntscheiden.fuhrparkAbzugAblehnen": geld("Lohnabzug des Fuhrparks ablehnen", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND, rolle: rolle(c) }),
    async (e, ctx) => { await (await fuhrparkAbzug()).ablehnen({ id: e.id, grund: e.grund, bearbeiter: wer(ctx), rolle: rolleJetzt(e, ctx) }); return { id: e.id }; }),
  "lo.DL.lohn.vorschussAbziehen.vorschussAbziehen": VORSCHUSS,
  "lo.DL.lohn.vorschussEntscheiden.vorschussAbziehen": VORSCHUSS,
  "lo.DL.lohn.vorschussAbziehen.abzugStornieren": geld("Vorschuss-Abzug zurücknehmen", (c) => ({ id: txt(c.id), grund: txt(c.grund) || GRUND, rolle: rolle(c) }),
    async (e, ctx) => { await (await antraege()).abzugStornieren({ id: e.id, abzug: {}, grund: e.grund, akteur: wer(ctx), rolle: rolleJetzt(e, ctx) }); return { id: e.id }; }),
  // ---------- Monat ----------
  "lo.DL.lohn.monatsabschlussOeffnen.monatOeffnen": MONAT_OEFFNEN,
  "lo.DL.lohnmonat.schreibversuchGeschlossen.monatOeffnen": MONAT_OEFFNEN,
});
