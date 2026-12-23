// ============================================================
//  VERNETZUNG V6.reprise · projekte (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  ≤ 4 (porte inverse) : Bautagebuch für den Auftraggeber freigeben ↔ zurückziehen (×2), Mehrleistung als Nachtrag
//  erfassen ↔ stornieren, Nachtrag ändern ↔ alte Werte. ≤ 3 : Monat archivieren, NT-Antragsdatum festschreiben (endgültig),
//  Status des Nachtrags setzen (la GF tranche toujours à la porte : le Zwilling ne se dit jamais GF).
//  2 : la porte prend un objet de la vue (Dossier, Sicherungsplan, Schichten, Nachweis-Dateien) ou l'identité de qui
//  écrit (Projektierung : la personne ; Aushang : l'auteur ; Dokumentation : la Rolle) — à relever avec V9c (ich).
//  1, raison nommée : le PDF et la Datei sortent de la vue ; la relance d'un Aushang se bâtit dans le Hook de la vue ;
//  gestes propres du collaborateur ; Glocken déjà automatiques.
//  Chargé seulement par projekte.js (clé vernetzung:wirkung_projekte_1217) : clé AUS → rien de neuf.
// ============================================================
import { projekteRepository } from "../../../modules/projekte/repository.js";
import { bautagebuchRepository } from "../../../modules/bautagebuch/repository.js";
import { mehrleistungAusfuehren, mehrleistungZurueck, statusNochAktuell } from "./projekteAuto1223.js";   // P3 (23.12)
import { dokumentationRepository } from "../../../modules/dokumentation/repository.js";
import { wer } from "../wer.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const zahl = (v) => { const n = Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const nein = (v) => ["nein", "false", "0", "aus"].includes(txt(v).toLowerCase());
const GRUND = "Vorschlag des Zwillings";
const RUECK = "Rückgängig (Zwilling)";
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";

export const PROJEKTE_GRUENDE = Object.freeze({
  OBJEKT: "Die Porte nimmt ein Objekt der Ansicht (Dossier, Sicherungsplan, Schichten, Nachweis-Dateien): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor",
  IDENTITAET: "Die Porte braucht die Person, die schreibt (Planer, Verfasser, Rolle): der Zwilling legt einen Entwurf vor",
  DATEI: "Das PDF oder die Datei entsteht in der offenen Ansicht (Druckmotor, Gerät): ohne sie nichts abzulegen oder zu senden",
  FENSTER: "Die Erinnerung baut der Hook der offenen Ansicht (Lesestand der Liste): kein Schreiber außerhalb davon",
});
const G = PROJEKTE_GRUENDE;
const nur = (grund, deckel = 1) => ({ deckel, deckelGrund: grund });
const drei = (entwurf, ausfuehren) => ({ entwurf, deckel: 3, deckelGrund: UNWIDERRUF, ausfuehren });
const paar = (entwurf, ausfuehren, rueckgaengig) => ({ entwurf, ausfuehren, rueckgaengig });

const FREIGABE = paar((c) => ({ id: txt(c.id), schluessel: txt(c.schluessel), frei: nein(c.frei) ? "nein" : "ja" }),
  async (e) => { if (!e.id || !e.schluessel) throw new Error("Eintrag oder Element fehlt"); await bautagebuchRepository.freigeben(e.id, e.schluessel, e.frei !== "nein"); return { id: e.id }; },
  async (e) => { await bautagebuchRepository.freigeben(e.id, e.schluessel, e.frei === "nein"); });

const NACHTRAG_FELDER = ["betreff", "menge", "einheit", "betrag", "begruendung", "nrKunde"];
const ZAHLFELD = new Set(["menge", "betrag"]);

export const PROJEKTE_REPRISE = Object.freeze({
  // ---------- Aushänge ----------
  "pj.anschlaege.aushangVeroeffentlichen.aushangVeroeffentlichen": nur(G.IDENTITAET, 2),
  "pj.anschlaege.erinnern.erinnern": nur(G.FENSTER),
  // ---------- Bautagebuch (Freigabe : RPC du serveur, droit de la session) ----------
  "pj.bautagebuch.freigabe.freigeben": FREIGABE,
  "pj.bautagebuch.freigabe.fuerAuftraggeber": FREIGABE,
  // ---------- Dokumentation ----------
  "pj.dokumentation.erstellenSenden.erstellen": nur(G.IDENTITAET, 2),
  "pj.dokumentation.erstellenSenden.senden": nur(G.DATEI),
  "pj.dokumentation.monatArchiv.monatArchivieren": drei((c) => ({ monat: txt(c.monat).slice(0, 7) }),
    async (e, ctx) => { if (!/^\d{4}-\d{2}$/.test(e.monat)) throw new Error("Monat fehlt"); const r = await dokumentationRepository.monatArchivieren({ monat: e.monat, akteur: wer(ctx) }); return { monat: e.monat, n: ((r && r.archiviert) || []).length }; }),
  // ---------- Projektierung ----------
  ...Object.fromEntries(["schichtAusPlan.schichtAusPlanAnlegen", "besetzung.positionenAnlegen", "planLesen.dossierSpeichern", "pruefung.dossierSpeichern",
    "wochenplan.wochenplanUebernehmen", "wochenplan.schichtenSerieAnlegen", "wochenplan.lagerMelden", "tafelAufgaben.dossierSpeichern", "planErneuern.dossierSpeichern"]
    .map((k) => [`pj.projektierung.${k}`, nur(G.OBJEKT, 2)])),
  ...Object.fromEntries(["dossierAblegen.pdfAblegen", "pruefung.pdfAblegen", "planLesen.lageplanSeiteBehalten"].map((k) => [`pj.projektierung.${k}`, nur(G.DATEI)])),
  "pj.projektierung.pflege.dossierLoeschen": nur(G.IDENTITAET, 2),
  "pj.projektierung.pflege.hausregelnAendern": nur(G.IDENTITAET, 2),
  // ---------- Kreislauf des Nachtrags ----------
  "pj.projekte.ablauf.nachtragKreislauf.mehrleistungAlsNachtrag": paar(
    (c) => (txt(c.mehrleistungId) ? { mehrleistungId: txt(c.mehrleistungId), baustelle: txt(c.baustelle), menge: txt(c.menge), einheit: txt(c.einheit) } : { projektId: txt(c.projektId), ref: txt(c.ref), typ: txt(c.typ) || "frei", betreff: txt(c.betreff), menge: txt(c.menge), einheit: txt(c.einheit),
      betrag: txt(c.betrag), begruendung: txt(c.begruendung) || GRUND, clientRequestId: txt(c.clientRequestId) }),
    async (e, ctx) => {
      if (e.mehrleistungId) return mehrleistungAusfuehren(e, ctx);   // P3 : la Mehrleistung relue, puis « übernommen »
      const n = await projekteRepository.nachtragErfassen({ projektId: e.projektId, ref: e.ref || null, typ: e.typ, betreff: e.betreff, menge: zahl(e.menge) || 0,
        einheit: e.einheit, betrag: zahl(e.betrag) || 0, begruendung: e.begruendung, clientRequestId: e.clientRequestId }, wer(ctx));
      return { id: txt(n && n.id), schonVorhanden: !!(n && n.schonVorhanden) };
    },
    async (e, ctx, erg) => { if (e.mehrleistungId) { await mehrleistungZurueck(e, erg, ctx); return; } if (!erg || !erg.id || erg.schonVorhanden) return; await projekteRepository.nachtragStatus(erg.id, "storniert", wer(ctx), RUECK); }),
  "pj.projekte.ablauf.nachtragKreislauf.nachtragAendern": paar(
    (c) => ({ id: txt(c.id), ...Object.fromEntries(NACHTRAG_FELDER.filter((k) => txt(c[k]) !== "").map((k) => [k, txt(c[k])])) }),
    async (e, ctx) => {
      const felder = Object.fromEntries(NACHTRAG_FELDER.filter((k) => k in e).map((k) => [k, ZAHLFELD.has(k) ? zahl(e[k]) || 0 : e[k]]));
      if (!Object.keys(felder).length) throw new Error("Keine Änderung");
      const n = await projekteRepository.nachtragAendern(e.id, felder, wer(ctx));
      const letzte = n && !n.unveraendert ? (n.verlauf || []).slice(-1)[0] : null;
      return { id: e.id, vorher: letzte && letzte.aenderungen ? Object.fromEntries(Object.entries(letzte.aenderungen).map(([k, v]) => [k, v.vorher])) : null };
    },
    async (e, ctx, erg) => { if (!erg || !erg.vorher) return; await projekteRepository.nachtragAendern(e.id, erg.vorher, wer(ctx)); }),
  "pj.projekte.ablauf.nachtragKreislauf.nachtragNachweisSetzen": nur(G.OBJEKT, 2),
  "pj.projekte.ablauf.nachtragKreislauf.ntAntragDatumFestschreiben": drei((c) => ({ id: txt(c.id), tag: txt(c.tag) }),
    async (e, ctx) => { const n = await projekteRepository.antragDatumFestschreiben(e.id, e.tag, wer(ctx)); return { id: e.id, antragDatum: txt(n && n.antragDatum) }; }),
  "pj.projekte.ablauf.nachtragKreislauf.nachtragStatusSetzen": drei((c) => ({ id: txt(c.id), status: txt(c.status), notiz: txt(c.notiz) || GRUND, ...(txt(c.von) ? { von: txt(c.von), nr: txt(c.nr) } : {}) }),
    async (e, ctx) => { if (!e.status) throw new Error("Status fehlt"); if (!(await statusNochAktuell(e))) return { id: e.id, schonVorhanden: true }; await projekteRepository.nachtragStatus(e.id, e.status, wer(ctx), e.notiz); return { id: e.id, status: e.status }; }),
});
