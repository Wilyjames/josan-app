// ============================================================
//  VERNETZUNG V6.verw.3a (17.12.2026, B5) — DOMAINE verw : LA VERWALTUNG, DOKUMENTE ET NACHWEISE (8 Abläufe, 46 pas).
//  Même clé que V6.verw.1 (vernetzung:wirkung_verw_1217) ; enregistré par verw.js, même morceau wirkung.
//  Les portes sont celles de verwaltungRepository (magasin sériel state:verwaltung, garde torWache, refus nommés).
//  Données de personnes : un brouillon porte des ids (fiche, type, pièce) et un palier, jamais un nom ni un document médical
//  (les pièces de catégorie « medizinisch » ne sont jamais touchées — Art. 9 DSGVO).
//  Un même geste de l'écran peut figurer dans plusieurs Abläufe (dokumentPruefen : 3 fois) : chaque pas a son geste, mais
//  le déclencheur n'est posé qu'une fois, dans l'Ablauf qui en porte la règle (nachweisAblauf, dokumentTypen) — un fait,
//  un dossier.
//  Déclencheurs (≤ 3 : aucun n'a de retour qui défasse vraiment, ou la dissection dit « jamais seul ») :
//    nachweisAblauf.dokumentAnfordern  pièce dont l'échéance a franchi un palier (warnStufe du type), fiche active, aucune
//                                      demande ouverte pour (personne, type), aucune pièce plus récente du type
//    nachweisAblauf.dokumentPruefen    pièce neuve non contrôlée, sans écart (dokumentFehler), non médicale → « geprüft »
//    nachweisAblauf.dokumentLoeschen   exemplaire remplacé par un plus récent DÉJÀ geprüft du même type → archive (motif)
//    dokumentTypen.dokumentTypLoeschen type sans aucune pièce vivante et non Pflicht → corbeille (motif)
//    dokumentTypen.dokumentTypEndgueltigLoeschen  type dans dokumentTypenPapierkorb depuis plus de 90 jours (jour de Berlin),
//                                      sans aucune pièce, même archivée → purge (irréversible)
//  Tout le reste : ≤ 1, avec sa raison (motif humain, saisie de dates, règle de planification, automatisme déjà en place).
// ============================================================
import { verwaltungRepository as vw } from "../../../modules/verwaltung/repository.js";
import { warnStufe, dokumentFehler, dokumentPruefung, istMedizinisch } from "../../../modules/verwaltung/logic.js";
import { ficheAktiv } from "../../../modules/stammdaten/ficheLuecken.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { verlaufAkteur } from "../../akteurKarte.js";
import { sGet } from "../../storage.js";
import { berlinTag } from "../../dates.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
const drole = () => { try { return txt((verlaufAkteur() || {}).drole); } catch { return ""; } };
function pruefen(r) { if (r && r.refus) throw new Error(r.refus.code || "refus"); return r; }
const lesen = (cache) => einmal(cache, "verwaltung", () => vw.uebersicht());
const lebend = (x) => x && !x.deletedAt && !x.geloescht;
export const TYP_PURGE_TAGE = 90;
const tagMinus = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

const A = (x) => `D4.verwaltung.${x}`;
const MOTIF = "Braucht einen Grund von einem Menschen";
const SELBST = "Läuft schon selbst (Datenpflege); der Zwilling stellt hier nichts zusätzlich an";
const DATEN = "Die Daten eines Dokuments trägt nur ein Mensch ein";
const PLAN = "Ändert die Planbarkeit aller: nur von Hand";
const UNWIDERRUF = "Unwiderruflich: nur von Hand";
const ART9 = "Gesundheitsdaten (Art. 9 DSGVO): nur von Hand";
const ANLAGE = "Eine Einstellung ist in der App nicht erfasst, bevor ein Mensch sie anlegt";
const nur = (ablauf, schritt, text, grund) => ({ id: `vw.${ablauf}.${schritt}`, ablauf: A(ablauf), schritt: `verwaltung.${schritt}`, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });

const ANFORDERN = { id: "vw.nachweisAblauf.dokumentAnfordern", ablauf: A("nachweisAblauf"), schritt: "verwaltung.dokumentAnfordern", text: "Ablaufendes Dokument beim Mitarbeiter anfordern",
  entwurf: (c) => ({ ma: c.ma, typ: c.typ, dok: c.dok, stufe: c.stufe }),
  ausfuehren: async (e) => { pruefen(await vw.dokumentAnfordern({ mitarbeiterId: e.ma, typId: e.typ, dokumentId: e.dok, notiz: "" })); return { ma: e.ma, typ: e.typ }; } };
const PRUEFEN = { id: "vw.nachweisAblauf.dokumentPruefen", ablauf: A("nachweisAblauf"), schritt: "verwaltung.dokumentPruefen", text: "Neues Dokument ohne Auffälligkeit als geprüft markieren",
  entwurf: (c) => ({ dok: c.dok }),
  ausfuehren: async (e) => { pruefen(await vw.dokumentPruefen({ id: e.dok, status: "geprueft", akteur: null, notiz: "Ohne Auffälligkeit (Vorschlag des Zwillings)" })); return { dok: e.dok }; } };
const LOESCHEN = { id: "vw.nachweisAblauf.dokumentLoeschen", ablauf: A("nachweisAblauf"), schritt: "verwaltung.dokumentLoeschen", text: "Ersetztes Dokument aus der Akte nehmen (Archiv)",
  entwurf: (c) => ({ dok: c.dok, neuer: c.neuer }), deckel: 3, deckelGrund: "Ein Dokument der Akte verlässt sie nie allein",
  ausfuehren: async (e) => { pruefen(await vw.dokumentLoeschen(e.dok, { akteur: null, grund: `Ersetzt durch das geprüfte Dokument ${e.neuer} (Vorschlag des Zwillings)` })); return { dok: e.dok }; },
  rueckgaengig: async (e) => { pruefen(await vw.dokumentWiederherstellen({ id: e.dok, grund: "Rückgängig: vom Zwilling archiviertes Dokument zurückgeholt", akteur: null, drole: drole() })); } };
const TYP_LOESCHEN = { id: "vw.dokumentTypen.dokumentTypLoeschen", ablauf: A("dokumentTypen"), schritt: "verwaltung.dokumentTypLoeschen", text: "Unbenutzten Dokumenttyp in den Papierkorb legen",
  entwurf: (c) => ({ typ: c.typ }), deckel: 3, deckelGrund: "Ein Dokumenttyp trägt eine Sperrregel: nie allein",
  ausfuehren: async (e) => { pruefen(await vw.dokumentTypLoeschen(e.typ, null, "Kein Dokument, keine Pflicht (Vorschlag des Zwillings)")); return { typ: e.typ }; },
  rueckgaengig: async (e) => { pruefen(await vw.dokumentTypWiederherstellen({ id: e.typ, grund: "Rückgängig: vom Zwilling gelöschter Dokumenttyp zurückgeholt", akteur: null, drole: drole() })); } };
const TYP_PURGE = { id: "vw.dokumentTypen.dokumentTypEndgueltigLoeschen", ablauf: A("dokumentTypen"), schritt: "verwaltung.dokumentTypEndgueltigLoeschen", text: "Dokumenttyp nach 90 Tagen im Papierkorb endgültig löschen",
  entwurf: (c) => ({ typ: c.typ, seit: c.seit }),
  ausfuehren: async (e) => { pruefen(await vw.dokumentTypEndgueltigLoeschen({ id: e.typ, grund: `Seit ${e.seit} im Papierkorb, ohne Dokument (Vorschlag des Zwillings)`, akteur: null, drole: drole() })); return { typ: e.typ }; } };

export const VERW_VERWALTUNG_DOK_GESTEN = Object.freeze([
  // dokumentAblauf (5)
  nur("dokumentAblauf", "dokumentAblaufMelden", "Ablauf-Warnungen senden", SELBST),
  { ...nur("dokumentAblauf", "appDokumentAblaufMelden", "Ablauf-Warnungen in der App anzeigen", SELBST), schritt: "app.dokumentAblaufMelden" },   // 5e pas du catalogue (la dissection en comptait 4)
  nur("dokumentAblauf", "dokumentAnfordern", "Ablaufendes Dokument anfordern", "Wie im Ablauf „Nachweis-Ablauf“ (ein Fall, ein Vorgang)"),
  nur("dokumentAblauf", "nachweisUebernehmen", "Eingereichten Nachweis übernehmen", DATEN),
  nur("dokumentAblauf", "dokumentPruefen", "Dokument kontrollieren", "Wie im Ablauf „Nachweis-Ablauf“ (ein Fall, ein Vorgang)"),
  // dokumentRegister (8)
  nur("dokumentRegister", "standardTypenSicherstellen", "Standard-Dokumenttypen sicherstellen", SELBST),
  nur("dokumentRegister", "dokumentTypenDublettenZusammenfuehren", "Doppelte Dokumenttypen zusammenführen", SELBST),
  nur("dokumentRegister", "dokumentTypSpeichern", "Dokumenttyp anlegen", "Den Namen eines Typs gibt ein Mensch"),
  nur("dokumentRegister", "dokumentTypPflichtUmschalten", "Dokumenttyp Pflicht ein/aus", PLAN),
  nur("dokumentRegister", "plansperreZelleSetzen", "Plansperre setzen", PLAN),
  nur("dokumentRegister", "dokumentTypLoeschen", "Dokumenttyp löschen", "Wie im Ablauf „Dokumenttypen“ (ein Fall, ein Vorgang)"),
  nur("dokumentRegister", "dokumentTypWiederherstellen", "Dokumenttyp wiederherstellen", MOTIF),
  nur("dokumentRegister", "dokumentTypEndgueltigLoeschen", "Dokumenttyp endgültig löschen", "Wie im Ablauf „Dokumenttypen“ (ein Fall, ein Vorgang)"),
  // personalakteDokument (5)
  nur("personalakteDokument", "personalakteTrennen", "Sensible Daten in die Personalakte verschieben", SELBST),
  nur("personalakteDokument", "dokumentSpeichern", "Dokument erfassen", DATEN),
  nur("personalakteDokument", "dokumentLoeschen", "Dokument aus der Akte entfernen", "Wie im Ablauf „Nachweis-Ablauf“ (ein Fall, ein Vorgang)"),
  nur("personalakteDokument", "dokumentWiederherstellen", "Dokument wiederherstellen", MOTIF),
  nur("personalakteDokument", "dokumentEndgueltigLoeschen", "Dokument endgültig löschen", UNWIDERRUF),
  // funktionenZuordnen (3)
  nur("funktionenZuordnen", "funktionenBestaetigen", "Vorgeschlagene Funktion bestätigen", "Die Vorschläge rechnet nur die Funktionsliste der Ansicht"),
  nur("funktionenZuordnen", "funktionenSetzen", "Funktionen setzen", "Die Funktionen setzt ein Mensch"),
  nur("funktionenZuordnen", "funktionenZuruecknehmen", "Funktion zurücknehmen", MOTIF),
  // austrittDokumente (1)
  nur("austrittDokumente", "austrittDokumenteNachholen", "Dokumente nach dem Austritt nachholen", "Teil der menschlichen Geste „Entfernen“"),
  // neueinstellung (7)
  nur("neueinstellung", "mitarbeiterFicheAnlegen", "Neuen Mitarbeiter anlegen", ANLAGE),
  nur("neueinstellung", "mitarbeiterAnlegen", "Mitarbeiter mit fester Kennung anlegen", ANLAGE),
  nur("neueinstellung", "urlaubAnspruchAusFiche", "Urlaubsanspruch aus der Fiche übernehmen", SELBST),
  nur("neueinstellung", "funktionenSetzen", "Funktionen eines neuen Mitarbeiters setzen", "Die Funktionen setzt ein Mensch"),
  nur("neueinstellung", "nachweisUebernehmen", "Nachweis eines neuen Mitarbeiters übernehmen", DATEN),
  nur("neueinstellung", "dokumentSpeichern", "Dokument eines neuen Mitarbeiters erfassen", DATEN),
  nur("neueinstellung", "dokumentPruefen", "Dokument eines neuen Mitarbeiters kontrollieren", "Wie im Ablauf „Nachweis-Ablauf“ (ein Fall, ein Vorgang)"),
  // dokumentTypen (9)
  nur("dokumentTypen", "standardTypenSicherstellen", "Standard-Dokumenttypen sicherstellen", SELBST),
  nur("dokumentTypen", "dokumentTypenDublettenZusammenfuehren", "Doppelte Dokumenttypen zusammenführen", SELBST),
  nur("dokumentTypen", "personalakteTrennen", "Sensible Daten in die Personalakte verschieben", SELBST),
  nur("dokumentTypen", "dokumentTypSpeichern", "Dokumenttyp anlegen oder ändern", "Den Namen eines Typs gibt ein Mensch"),
  nur("dokumentTypen", "dokumentTypPflichtUmschalten", "Dokumenttyp Pflicht ein/aus", PLAN),
  TYP_LOESCHEN,
  nur("dokumentTypen", "dokumentTypWiederherstellen", "Dokumenttyp wiederherstellen", MOTIF),
  TYP_PURGE,
  nur("dokumentTypen", "dokumentRegelSetzen", "Sperrregel für die Planung ändern", "Die Vorschau der Sperrregel rechnet nur die Ansicht"),
  // nachweisAblauf (8)
  nur("nachweisAblauf", "dokumentAblaufMelden", "Ablauf-Warnungen senden", SELBST),
  ANFORDERN,
  nur("nachweisAblauf", "dokumentSpeichern", "Zurückgeschicktes Dokument erfassen", DATEN),
  PRUEFEN,
  nur("nachweisAblauf", "medizinischOeffnen", "Medizinisches Dokument öffnen", ART9),
  LOESCHEN,
  nur("nachweisAblauf", "dokumentWiederherstellen", "Dokument wiederherstellen", MOTIF),
  nur("nachweisAblauf", "dokumentEndgueltigLoeschen", "Dokument endgültig löschen", UNWIDERRUF),
]);

export const VERW_VERWALTUNG_DOK_AUSLOESER = Object.freeze([
  { id: "vw.nachweisAblauf.dokumentAnfordern", geste: "vw.nachweisAblauf.dokumentAnfordern", async finden(cache, jetzt = new Date()) {
    const S = await lesen(cache); const sd = await einmal(cache, "stamm", () => sGet("app:stammdaten", null));
    if (!S || !sd || !Array.isArray(sd.mitarbeiter)) return [];
    const heute = berlinTag(jetzt);
    const aktiv = new Set(sd.mitarbeiter.filter((m) => m && ficheAktiv(m, heute)).map((m) => txt(m.id)));
    const typen = new Map(liste(S.dokumentTypen).filter(lebend).map((t) => [t.id, t]));
    const m = await einmal(cache, "vw:angefordert", () => notificationsRepository.meldungenVomTyp(["dokument_angefordert"]));
    if (!Array.isArray(m)) return [];
    const offen = new Set(m.map((x) => txt(x && x.id)));
    const docs = liste(S.maDokumente).filter((d) => lebend(d) && txt(d.id) && aktiv.has(txt(d.mitarbeiterId)) && typen.has(d.typId));
    const neueste = new Map();
    for (const d of docs) { const k = `${d.mitarbeiterId}|${d.typId}`; const a = neueste.get(k); if (!a || txt(d.ablaufAm) > txt(a.ablaufAm)) neueste.set(k, d); }
    const out = [];
    for (const d of neueste.values()) {
      const t = typen.get(d.typId);
      const s = warnStufe(d.ablaufAm, t.warnungTage, jetzt);
      if (s == null || offen.has(`dokument-angefordert:${d.mitarbeiterId}:${d.typId}`)) continue;
      out.push({ schluessel: `vw.dokumentAnfordern:${d.id}:${s}`, ctx: { ma: txt(d.mitarbeiterId), typ: txt(d.typId), dok: txt(d.id), stufe: String(s) } });
    }
    return out;
  } },
  { id: "vw.nachweisAblauf.dokumentPruefen", geste: "vw.nachweisAblauf.dokumentPruefen", async finden(cache) {
    const S = await lesen(cache); if (!S) return [];
    const typen = new Map(liste(S.dokumentTypen).map((t) => [t && t.id, t]));
    return liste(S.maDokumente).filter((d) => lebend(d) && txt(d.id) && d.dateiId && dokumentPruefung(d) === "ungeprueft"
      && !dokumentFehler(d) && typen.get(d.typId) && !istMedizinisch(typen.get(d.typId).kategorie))
      .map((d) => ({ schluessel: `vw.dokumentPruefen:${d.id}`, ctx: { dok: txt(d.id) } }));
  } },
  { id: "vw.nachweisAblauf.dokumentLoeschen", geste: "vw.nachweisAblauf.dokumentLoeschen", async finden(cache) {
    const S = await lesen(cache); if (!S) return [];
    const typen = new Map(liste(S.dokumentTypen).map((t) => [t && t.id, t]));
    const docs = liste(S.maDokumente).filter((d) => lebend(d) && txt(d.id) && typen.get(d.typId) && !istMedizinisch(typen.get(d.typId).kategorie));
    const out = [];
    for (const d of docs) {
      const neuer = docs.filter((x) => x.id !== d.id && x.mitarbeiterId === d.mitarbeiterId && x.typId === d.typId
        && txt(x.ablaufAm) > txt(d.ablaufAm) && dokumentPruefung(x) === "geprueft").sort((a, b) => txt(b.ablaufAm).localeCompare(txt(a.ablaufAm)))[0];
      if (neuer) out.push({ schluessel: `vw.dokumentLoeschen:${d.id}`, ctx: { dok: txt(d.id), neuer: txt(neuer.id) } });
    }
    return out;
  } },
  { id: "vw.dokumentTypen.dokumentTypLoeschen", geste: "vw.dokumentTypen.dokumentTypLoeschen", async finden(cache) {
    const S = await lesen(cache); if (!S) return [];
    const benutzt = new Set(liste(S.maDokumente).filter(lebend).map((d) => d.typId));
    return liste(S.dokumentTypen).filter((t) => lebend(t) && txt(t.id) && !t.pflicht && !benutzt.has(t.id))
      .map((t) => ({ schluessel: `vw.dokumentTypLoeschen:${t.id}`, ctx: { typ: txt(t.id) } }));
  } },
  { id: "vw.dokumentTypen.dokumentTypEndgueltigLoeschen", geste: "vw.dokumentTypen.dokumentTypEndgueltigLoeschen", async finden(cache, jetzt = new Date()) {
    const S = await lesen(cache); if (!S) return [];
    const grenze = tagMinus(berlinTag(jetzt), TYP_PURGE_TAGE);
    const benutzt = new Set(liste(S.maDokumente).map((d) => d && d.typId));
    return liste(S.dokumentTypenPapierkorb).filter((t) => t && txt(t.id) && txt(t.deletedAt) && berlinTag(t.deletedAt) < grenze && !benutzt.has(t.id))
      .map((t) => ({ schluessel: `vw.dokumentTypEndgueltigLoeschen:${t.id}`, ctx: { typ: txt(t.id), seit: berlinTag(t.deletedAt) } }));
  } },
]);
