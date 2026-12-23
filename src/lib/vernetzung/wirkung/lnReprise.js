// ============================================================
//  VERNETZUNG V6.reprise · ln (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  Leistungsnachweis, Rechnung, Postfach, Kanal. ≤ 4 (porte inverse) : Erwartung bestätigen ↔ zurücknehmen, Ausnahme
//  setzen ↔ zurücknehmen, KW schließen ↔ öffnen, Box akzeptieren ↔ Zuordnung aufheben, Rechnung bestätigen ↔ aufheben,
//  Kanal anheften (an ↔ aus), Dossier-Phase setzen ↔ zurücknehmen. ≤ 3 : Klärung fragen / abschließen, LN anfordern
//  (Anfrage an Sakra/Kunden), Anfrage erledigen, Priorität, Erlös entfernen, Zeitraum zuordnen, Rechnung aufheben,
//  Nachtrag abrechnen.
//  2 : la porte exige l'enregistrement de la vue (`rec`, l'entrée, le registre) ou l'identité de qui écrit (Kanal) ;
//  le scan à tourner (ce qu'on voit).
//  1, raison nommée : Zahlungseingang (fait du compte), Datei hochladen, Vorlage de la vue (zur Unterschrift), ce que le
//  planFolger tire déjà seul ; les Tankbelege suivent déjà l'autopilote Geld (inchangé).
//  Chargé seulement par ln.js (clé vernetzung:wirkung_ln_1217) : clé AUS → rien de neuf. La paie n'est pas touchée.
// ============================================================
import { lnPostfachRepository } from "../../../modules/ln/postfachRepository.js";
import { lnAnfrageRepository } from "../../../modules/ln/anfrageRepository.js";
import { lnDossierRepository } from "../../../modules/ln/dossierRepository.js";
import { erloesSchichtRepository } from "../../../modules/ln/erloesSchichtRepository.js";
import { kanalRepository } from "../../../modules/ln/kanalRepository.js";
import { klaerungRepository } from "../../../modules/ln/klaerung.js";
import { lnManagementRepository } from "../../../modules/ln/managementRepository.js";
import { rechnungRepository } from "../../../modules/ln/rechnungRepository.js";
import { projekteRepository } from "../../../modules/projekte/repository.js";
import { grundVon, wer } from "../wer.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => txt(v).split(",").map((x) => x.trim()).filter(Boolean);
const zahl = (v) => { const n = Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const RUECK = "Rückgängig (Zwilling)";
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";

export const LN_GRUENDE = Object.freeze({
  OBJEKT: "Die Porte nimmt den Datensatz der Ansicht (Eintrag, Register, Box): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor",
  IDENTITAET: "Die Porte braucht die Identität des schreibenden Kontos (vonId): der Zwilling legt einen Entwurf vor",
  SEHEN: "Ob ein Scan richtig steht, sieht nur, wer ihn ansieht: der Zwilling legt einen Entwurf vor",
  KONTO: "Ob Geld eingegangen ist, ist ein Fakt des Kontos: nur wer es sieht, trägt es ein",
  DATEI: "Die Datei wählt ein Mensch auf seinem Gerät",
  VORLAGE: "Das Dokument geht mit seiner Vorlage (Gabarit) aus der Ansicht hinaus: kein Versand ohne sie",
  SELBST: "Läuft schon selbst (planFolger, Rücksprung der Rechnung); der Zwilling stellt hier nichts zusätzlich an",
});
const G = LN_GRUENDE;
/** Das Postfach wirft nicht, es antwortet `{ refus }` : ein Nein ist nie „erledigt" (A2, 23.12 ; so machen es verwAudit, verwDatencenter, verwVerwaltungDok). */
function pruefen(r) { if (r && r.refus) throw new Error(r.refus.text || r.refus.code || "refus"); return r; }
const nur = (grund, deckel = 1) => ({ deckel, deckelGrund: grund });
const drei = (entwurf, ausfuehren) => ({ entwurf, deckel: 3, deckelGrund: UNWIDERRUF, ausfuehren });
const paar = (entwurf, ausfuehren, rueckgaengig) => ({ entwurf, ausfuehren, rueckgaengig });
const rolle = (c) => txt(c.rolle || c.drole) || null;

const RECHNUNG_AUFHEBEN = drei((c) => ({ key: txt(c.key), baustelle: txt(c.baustelle), nr: txt(c.nr) }),
  async (e, ctx) => { await rechnungRepository.aufheben({ key: e.key, akteur: wer(ctx), baustelle: e.baustelle, grund: grundVon(ctx), nr: e.nr }); return { key: e.key }; });

export const LN_REPRISE = Object.freeze({
  // ---------- Klärung ----------
  "ln.ln.klaerung.klaerungFragen": drei((c) => ({ ref: txt(c.ref), baustelle: txt(c.baustelle), frage: txt(c.frage) }),
    async (e, ctx) => { if (!e.frage) throw new Error("Frage fehlt"); const r = await klaerungRepository.fragen({ ref: e.ref, baustelle: e.baustelle, frage: e.frage }, wer(ctx)); return { id: txt(r && r.id) }; }),
  "ln.ln.klaerung.klaerungAbschliessen": drei((c) => ({ id: txt(c.id), entscheidung: txt(c.entscheidung) }),
    async (e, ctx) => { await klaerungRepository.abschliessen(e.id, e.entscheidung, wer(ctx)); return { id: e.id }; }),
  // ---------- Postfach der Woche ----------
  "ln.ln.postfachWoche.postfachErwartungBestaetigen": paar((c) => ({ sid: txt(c.sid), datum: txt(c.datum) || null, baustelleKey: txt(c.baustelleKey) || null }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.erwartungBestaetigen({ sid: e.sid, datum: e.datum, baustelleKey: e.baustelleKey, von: wer(ctx), grund: grundVon(ctx) })); return { sid: e.sid }; },
    async (e, ctx) => { pruefen(await lnPostfachRepository.erwartungZuruecknehmen({ sid: e.sid, von: wer(ctx), grund: RUECK })); }),
  "ln.ln.postfachWoche.postfachErwartungZuruecknehmen": drei((c) => ({ sid: txt(c.sid) }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.erwartungZuruecknehmen({ sid: e.sid, von: wer(ctx), grund: grundVon(ctx) })); return { sid: e.sid }; }),
  "ln.ln.postfachWoche.postfachAusnahmeSetzen": paar((c) => ({ sid: txt(c.sid) }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.ausnahmeSetzen({ sid: e.sid, von: wer(ctx), grund: grundVon(ctx) })); return { sid: e.sid }; },
    async (e, ctx) => { pruefen(await lnPostfachRepository.ausnahmeZuruecknehmen({ sid: e.sid, von: wer(ctx), grund: RUECK })); }),
  "ln.ln.postfachWoche.postfachAusnahmeZuruecknehmen": paar((c) => ({ sid: txt(c.sid) }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.ausnahmeZuruecknehmen({ sid: e.sid, von: wer(ctx), grund: grundVon(ctx) })); return { sid: e.sid }; },
    async (e, ctx) => { pruefen(await lnPostfachRepository.ausnahmeSetzen({ sid: e.sid, von: wer(ctx), grund: RUECK })); }),
  "ln.ln.postfachWoche.postfachPrioritaetSetzen": drei((c) => ({ aufgabeId: txt(c.aufgabeId), stufe: txt(c.stufe) }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.prioritaetSetzen({ aufgabeId: e.aufgabeId, stufe: e.stufe, von: wer(ctx), grund: grundVon(ctx) })); return { aufgabeId: e.aufgabeId }; }),
  "ln.ln.postfachWoche.postfachKwSchliessen": paar((c) => ({ kw: txt(c.kw) }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.kwSchliessen({ kw: e.kw, von: wer(ctx), grund: grundVon(ctx) })); return { kw: e.kw }; },
    async (e, ctx) => { pruefen(await lnPostfachRepository.kwOeffnen({ kw: e.kw, von: wer(ctx), grund: RUECK })); }),
  "ln.ln.postfachWoche.postfachKwOeffnen": drei((c) => ({ kw: txt(c.kw) }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.kwOeffnen({ kw: e.kw, von: wer(ctx), grund: grundVon(ctx) })); return { kw: e.kw }; }),
  // ---------- Anfordern, Mahnen, Unterschrift ----------
  "ln.ln.anfordern.lnAnfordern": drei((c) => ({ key: txt(c.key), tag: txt(c.tag), bi: txt(c.bi), titel: txt(c.titel), anr: txt(c.anr), von: txt(c.von), bis: txt(c.bis), empfaenger: txt(c.empfaenger) }),
    async (e, ctx) => { await lnAnfrageRepository.anfordern({ key: e.key, tag: e.tag, bi: Number(e.bi), titel: e.titel, anr: e.anr, von: e.von, bis: e.bis, empfaenger: liste(e.empfaenger), wer: wer(ctx) }); return { key: e.key }; }),
  "ln.ln.anfordern.anfrageErledigen": drei((c) => ({ key: txt(c.key) }), async (e) => { await lnAnfrageRepository.erledigen({ key: e.key, grund: "erledigt" }); return { key: e.key }; }),
  "ln.ln.mahnen.sakraAnschreiben": nur(G.OBJEKT, 2),
  "ln.ln.unterschrift.zurUnterschriftMelden": nur(G.VORLAGE),
  "ln.ln.unterschrift.unterschriftAnfordern": nur(G.OBJEKT, 2),
  // ---------- Dossier-Phase ----------
  "ln.ln.dossierPhase.phaseSetzen": paar((c) => ({ key: txt(c.key), phase: txt(c.phase), rolle: rolle(c) }),
    async (e, ctx) => { await lnDossierRepository.phaseSetzen({ key: e.key, phase: e.phase, akteur: wer(ctx), rolle: e.rolle }); return { key: e.key }; },
    async (e, ctx) => { await lnDossierRepository.phaseZuruecknehmen({ key: e.key, akteur: wer(ctx), rolle: e.rolle, grund: RUECK }); }),
  "ln.ln.dossierPhase.phaseZuruecknehmen": drei((c) => ({ key: txt(c.key), rolle: rolle(c) }),
    async (e, ctx) => { await lnDossierRepository.phaseZuruecknehmen({ key: e.key, akteur: wer(ctx), rolle: e.rolle, grund: grundVon(ctx) }); return { key: e.key }; }),
  // ---------- Erlös, Zahlung, Nachtrag ----------
  "ln.ln.erloes.erloesZuordnen": nur(G.OBJEKT, 2),
  "ln.ln.erloes.erloesEntfernen": drei((c) => ({ keys: txt(c.keys), baustelle: txt(c.baustelle), nr: txt(c.nr) }),
    async (e, ctx) => { const keys = liste(e.keys); if (!keys.length) throw new Error("Keine Schichten"); await erloesSchichtRepository.entfernen({ keys, akteur: wer(ctx), baustelle: e.baustelle, grund: grundVon(ctx), nr: e.nr }); return { n: keys.length }; }),
  "ln.ln.zahlungseingang.zahlungseingangSetzen": nur(G.KONTO),
  "ln.ln.nachtragAbrechnen.nachtragAbrechnen": drei((c) => ({ id: txt(c.id), rechnungNr: txt(c.rechnungNr) }),
    async (e, ctx) => { if (!e.rechnungNr) throw new Error("Rechnungsnummer fehlt"); await projekteRepository.nachtragAbrechnen(e.id, e.rechnungNr, wer(ctx)); return { id: e.id }; }),
  // ---------- Prüfung (le rec de la vue) ----------
  "ln.ln.pruefung.lnDrehen": nur(G.SEHEN, 2),
  ...Object.fromEntries(["lnAkzeptieren", "dateiLoeschen", "dateiWiederherstellen", "lnAkzeptanzZuruecknehmen", "lnEntkoppeln"].map((k) => [`ln.ln.pruefung.${k}`, nur(G.OBJEKT, 2)])),
  // ---------- Zeitraum (Box) ----------
  "ln.ln.zeitraum.boxAkzeptieren": paar((c) => ({ tag: txt(c.tag), bi: txt(c.bi), von: txt(c.von), bis: txt(c.bis), vonD: txt(c.vonD), bisD: txt(c.bisD), tage: txt(c.tage), baustelle: txt(c.baustelle), lnId: txt(c.lnId) }),
    async (e, ctx) => { await lnManagementRepository.boxAkzeptieren({ tag: e.tag, bi: Number(e.bi), von: e.von, bis: e.bis, vonD: zahl(e.vonD), bisD: zahl(e.bisD), tage: zahl(e.tage), baustelle: e.baustelle, akteur: wer(ctx), lnId: e.lnId }); return { tag: e.tag, bi: e.bi }; },
    async (e, ctx) => { await lnManagementRepository.boxZuordnungAufheben({ tag: e.tag, bi: Number(e.bi), grund: RUECK, akteur: wer(ctx) }); }),
  "ln.ln.zeitraum.boxNeuZuordnen": nur(G.OBJEKT, 2),
  "ln.ln.zeitraum.boxZuordnungAufheben": drei((c) => ({ tag: txt(c.tag), bi: txt(c.bi), rolle: rolle(c) }),
    async (e, ctx) => { await lnManagementRepository.boxZuordnungAufheben({ tag: e.tag, bi: Number(e.bi), grund: grundVon(ctx), akteur: wer(ctx), rolle: e.rolle }); return { tag: e.tag, bi: e.bi }; }),
  // ---------- Selbst hochladen ----------
  "ln.ln.selbstHochladen.lnArtWaehlen": nur(G.OBJEKT, 2),
  "ln.ln.selbstHochladen.lnSelbstHochladen": nur(G.DATEI),
  "ln.ln.selbstHochladen.lnNummerZiehen": nur(G.SELBST),
  // ---------- Rechnung ----------
  "ln.ln.rechnung.reSetzen": nur(G.OBJEKT, 2),
  "ln.ln.rechnung.rechnungZeitraumZuordnen": drei((c) => ({ keys: txt(c.keys), nr: txt(c.nr), betrag: txt(c.betrag), von: txt(c.von), bis: txt(c.bis), baustellen: txt(c.baustellen), anr: txt(c.anr) || null }),
    async (e, ctx) => { const keys = liste(e.keys); if (!keys.length || !e.nr) throw new Error("Schichten und Rechnungsnummer"); await rechnungRepository.zeitraumZuordnen({ keys, nr: e.nr, betrag: zahl(e.betrag), von: e.von, bis: e.bis, akteur: wer(ctx), baustellen: liste(e.baustellen), anr: e.anr }); return { nr: e.nr }; }),
  "ln.ln.rechnung.rechnungAufheben": RECHNUNG_AUFHEBEN,
  "ln.ln.rechnungBestaetigen.rechnungBestaetigenMitPlan": paar((c) => ({ key: txt(c.key), nr: txt(c.nr), betrag: txt(c.betrag), baustelle: txt(c.baustelle), zrVon: txt(c.zrVon) || null, zrBis: txt(c.zrBis) || null }),
    async (e, ctx) => { if (!e.nr) throw new Error("Rechnungsnummer fehlt"); await rechnungRepository.bestaetigen({ key: e.key, nr: e.nr, betrag: zahl(e.betrag), akteur: wer(ctx), baustelle: e.baustelle, zrVon: e.zrVon, zrBis: e.zrBis }); return { key: e.key }; },
    async (e, ctx) => { await rechnungRepository.aufheben({ key: e.key, akteur: wer(ctx), baustelle: e.baustelle, grund: RUECK, nr: e.nr }); }),
  "ln.ln.rechnungBestaetigen.rechnungZuordnungZuruecksetzen": nur(G.SELBST),
  "ln.ln.rechnungBestaetigen.rechnungAufheben": RECHNUNG_AUFHEBEN,
  // ---------- Kanal ----------
  "ln.ln.kanal.kanalSenden": nur(G.IDENTITAET, 2),
  "ln.ln.kanal.kanalZuruecknehmen": nur(G.IDENTITAET, 2),
  "ln.ln.kanal.kanalPinnen": paar((c) => ({ id: txt(c.id), on: c.on !== false }),
    async (e) => { await kanalRepository.pinnen({ id: e.id, on: e.on }); return { id: e.id }; },
    async (e) => { await kanalRepository.pinnen({ id: e.id, on: !e.on }); }),
});
