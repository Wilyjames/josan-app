// ============================================================
//  VERNETZUNG V6.verw.3a (17.12.2026, B5) — DOMAINE verw : LA VERWALTUNG, DOKUMENTE ET NACHWEISE (8 Abläufe, 46 pas).
//  Même clé que V6.verw.1 (vernetzung:wirkung_verw_1217) ; enregistré par verw.js, même morceau wirkung.
//  Les portes sont celles de verwaltungRepository (magasin sériel state:verwaltung, garde torWache, refus nommés).
//  Données de personnes : un brouillon porte des ids (fiche, type, pièce) et un palier, jamais un nom ni un document médical
//  (les pièces de catégorie « medizinisch » ne sont jamais touchées — Art. 9 DSGVO).
//  Un même geste de l'écran peut figurer dans plusieurs Abläufe (dokumentPruefen : 3 fois) : chaque pas a son geste, mais
//  le déclencheur n'est posé qu'une fois, dans l'Ablauf qui en porte la règle (nachweisAblauf, dokumentTypen) — un fait,
//  un dossier.
//  Déclencheurs (anfordern et prüfen : ≤ 4, Rückgängig depuis le 24.12 ; les autres ≤ 3, « jamais seul ») :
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
import { schonAngefordert } from "../../../modules/verwaltung/anforderungSammeln.js";
import { serverTyp } from "../../../modules/verwaltung/medizinUrteil.js";
import { ficheAktiv } from "../../../modules/stammdaten/ficheLuecken.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { verlaufAkteur } from "../../akteurKarte.js";
import { sGet } from "../../storage.js";
import { berlinTag, anzeigeTag } from "../../dates.js";
import { verwaltungRueckweg } from "../../../modules/verwaltung/rueckweg1224.js"; import { wer } from "../wer.js"; import { packen, auspacken, geschrieben, nein } from "../../rueckweg.js";   // A1 24.12 : les retours

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
const drole = () => { try { return txt((verlaufAkteur() || {}).drole); } catch { return ""; } };
function pruefen(r) { if (r && r.refus) throw new Error(r.refus.code || "refus"); return r; }
const lesen = (cache) => einmal(cache, "verwaltung", () => vw.uebersicht());
const lebend = (x) => x && !x.deletedAt && !x.geloescht;
export const TYP_PURGE_TAGE = 90;
// 24.12. : « sans document » n'est pas « inutilisé ». Un type qui porte une règle pour une fonction (Voraussetzung, « sperrt auch, wenn es fehlt », Hinweis) sert
// justement quand le papier manque ; et les pièces d'un type médical (ou sans catégorie) ne sont pas dans la lecture : on ne peut pas dire qu'il n'en a pas.
const REGELN = ["voraussetzungFuerFunktionen", "fehltSperrtFuerFunktionen", "hinweisFuerFunktionen"];
export const typOhneRegel = (t) => !!t && !t.pflicht && !serverTyp(t) && !REGELN.some((k) => liste(t[k]).length > 0);
const tagMinus = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

const A = (x) => `D4.verwaltung.${x}`;
const MOTIF = "Braucht einen Grund von einem Menschen";
const SELBST = "Läuft schon selbst (Datenpflege); der Zwilling stellt hier nichts zusätzlich an";
const DATEN = "Die Daten eines Dokuments trägt nur ein Mensch ein";
const ART9 = "Gesundheitsdaten (Art. 9 DSGVO): nur von Hand";
const ANLAGE = "Eine Einstellung ist in der App nicht erfasst, bevor ein Mensch sie anlegt";
const nur = (ablauf, schritt, text, grund) => ({ id: `vw.${ablauf}.${schritt}`, ablauf: A(ablauf), schritt: `verwaltung.${schritt}`, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });

// ------------------------------------------------------------
//  V6.reprise (17.12, recadrage de la Chefin : le plafond d'un pas = ce que le code permet). Ces pas ont une porte
//  d'écriture au repository : ils reçoivent un exécuteur. Le niveau réglé (Regler) reste la prudence ; sans fait ni
//  proposition, rien ne part.
//    Pflicht ein/aus           dokumentTypPflichtUmschalten(id, akteur, cible) ; Rückgängig = la cible inverse → ≤ 4
//    Funktionen setzen         funktionenSetzen(ma, liste, akteur) ; Rückgängig = la liste d'avant (lue avant l'écriture) → ≤ 4
//    endgültig löschen         dokumentEndgueltigLoeschen / dokumentTypEndgueltigLoeschen : irréversible → ≤ 3 (Ja)
// ------------------------------------------------------------
const codes = (v) => txt(v).split(",").map((x) => x.trim()).filter(Boolean);
const PFLICHT = (ablauf) => ({ id: `vw.${ablauf}.dokumentTypPflichtUmschalten`, ablauf: A(ablauf), schritt: "verwaltung.dokumentTypPflichtUmschalten",
  text: "Dokumenttyp Pflicht ein/aus", entwurf: (c) => ({ typ: txt(c.typ), pflicht: c.pflicht === true }),
  ausfuehren: async (e) => { pruefen(await vw.dokumentTypPflichtUmschalten(e.typ, null, e.pflicht === true)); return { typ: e.typ, pflicht: e.pflicht === true }; },
  rueckgaengig: async (e) => { pruefen(await vw.dokumentTypPflichtUmschalten(e.typ, null, e.pflicht !== true)); } });
const FUNKTIONEN = (ablauf, text) => ({ id: `vw.${ablauf}.funktionenSetzen`, ablauf: A(ablauf), schritt: "verwaltung.funktionenSetzen", text,
  entwurf: (c) => ({ ma: txt(c.ma), funktionen: codes(c.funktionen).join(",") }),
  ausfuehren: async (e) => {
    const S = (await sGet("state:verwaltung", null)) || {};
    const vorher = liste((S.maFunktionen || {})[e.ma]).join(",");
    pruefen(await vw.funktionenSetzen(e.ma, codes(e.funktionen), null));
    return { ma: e.ma, vorher };
  },
  rueckgaengig: async (e, ctx, ergebnis = {}) => { pruefen(await vw.funktionenSetzen(e.ma, codes(ergebnis.vorher), null)); } });
const UNWIDERRUF_JA = "Unwiderruflich: höchstens nach einem Ja";
const DOK_PURGE = (ablauf) => ({ id: `vw.${ablauf}.dokumentEndgueltigLoeschen`, ablauf: A(ablauf), schritt: "verwaltung.dokumentEndgueltigLoeschen",
  text: "Dokument endgültig löschen", entwurf: (c) => ({ dok: txt(c.dok) }), deckel: 3, deckelGrund: UNWIDERRUF_JA,
  ausfuehren: async (e) => { pruefen(await vw.dokumentEndgueltigLoeschen({ id: e.dok, grund: "Endgültig gelöscht nach Ja (Vorschlag des Zwillings)", akteur: null, drole: drole() })); return { dok: e.dok }; } });
const TYP_PURGE_REGISTER = { id: "vw.dokumentRegister.dokumentTypEndgueltigLoeschen", ablauf: A("dokumentRegister"), schritt: "verwaltung.dokumentTypEndgueltigLoeschen",
  text: "Dokumenttyp endgültig löschen", entwurf: (c) => ({ typ: txt(c.typ) }), deckel: 3, deckelGrund: UNWIDERRUF_JA,
  ausfuehren: async (e) => { pruefen(await vw.dokumentTypEndgueltigLoeschen({ id: e.typ, grund: "Endgültig gelöscht nach Ja (Vorschlag des Zwillings)", akteur: null, drole: drole() })); return { typ: e.typ }; } };

const ANFORDERN = { id: "vw.nachweisAblauf.dokumentAnfordern", ablauf: A("nachweisAblauf"), schritt: "verwaltung.dokumentAnfordern", text: "Ablaufendes Dokument beim Mitarbeiter anfordern",
  entwurf: (c) => ({ ma: c.ma, typ: c.typ, dok: c.dok, stufe: c.stufe }),
  ausfuehren: async (e) => { const r = pruefen(await vw.dokumentAnfordern({ mitarbeiterId: e.ma, typId: e.typ, dokumentId: e.dok, notiz: "" })); return { ma: e.ma, typ: e.typ, neu: !!(r && r.angefordert && !r.unveraendert) }; },
  rueckgaengig: async (e, ctx, erg) => { if (!erg || erg.neu !== true) nein(); await verwaltungRueckweg.anforderungZuruecknehmen({ mitarbeiterId: e.ma, typId: e.typ, akteur: wer(ctx), grund: "Rückgängig: Anforderung des Zwillings zurückgenommen" }); },
  // une seule cloche par personne et par passage, avec la liste (24.12., COORD2 : jusqu'à 8 pour une personne)
  sammelSchluessel: (e) => txt(e.ma) || null,
  sammelAusfuehren: async (l) => (await vw.dokumenteAnfordern({ mitarbeiterId: l[0].ma, stuecke: l.map((e) => ({ typId: e.typ, dokumentId: e.dok })) })).map((r, i) => (r instanceof Error ? r : { ma: l[i].ma, typ: l[i].typ })) };
const PRUEFEN = { id: "vw.nachweisAblauf.dokumentPruefen", ablauf: A("nachweisAblauf"), schritt: "verwaltung.dokumentPruefen", text: "Neues Dokument ohne Auffälligkeit als geprüft markieren",
  entwurf: (c) => ({ dok: c.dok }),
  ausfuehren: async (e) => {
    const S = await vw.uebersicht(), alt = (liste(S && S.maDokumente).find((x) => x && x.id === e.dok) || {}).pruefung;
    const r = pruefen(await vw.dokumentPruefen({ id: e.dok, status: "geprueft", akteur: null, notiz: "Ohne Auffälligkeit (Vorschlag des Zwillings)" })), am = txt(r && r.am);
    return { dok: e.dok, am: am && am !== txt(alt && alt.am) ? am : null, vorher: alt ? packen({ status: alt.status, am: alt.am || null }) : null };
  },
  rueckgaengig: async (e, ctx, erg) => { await verwaltungRueckweg.dokumentPruefungZuruecknehmen({ id: e.dok, am: geschrieben(erg, "am"), vorher: auspacken(erg.vorher), akteur: wer(ctx), grund: "Rückgängig: Prüfung des Zwillings zurückgenommen" }); } };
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
  ausfuehren: async (e) => { pruefen(await vw.dokumentTypEndgueltigLoeschen({ id: e.typ, grund: `Seit ${anzeigeTag(e.seit)} im Papierkorb, ohne Dokument (Vorschlag des Zwillings)`, akteur: null, drole: drole() })); return { typ: e.typ }; } };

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
  PFLICHT("dokumentRegister"),
  nur("dokumentRegister", "plansperreZelleSetzen", "Plansperre setzen", "Die neue Zeile der Sperrmatrix rechnet nur die Ansicht (PlansperreJeFunktion), kein Schreibweg ohne sie"),
  nur("dokumentRegister", "dokumentTypLoeschen", "Dokumenttyp löschen", "Wie im Ablauf „Dokumenttypen“ (ein Fall, ein Vorgang)"),
  nur("dokumentRegister", "dokumentTypWiederherstellen", "Dokumenttyp wiederherstellen", MOTIF),
  TYP_PURGE_REGISTER,
  // personalakteDokument (5)
  nur("personalakteDokument", "personalakteTrennen", "Sensible Daten in die Personalakte verschieben", SELBST),
  nur("personalakteDokument", "dokumentSpeichern", "Dokument erfassen", DATEN),
  nur("personalakteDokument", "dokumentLoeschen", "Dokument aus der Akte entfernen", "Wie im Ablauf „Nachweis-Ablauf“ (ein Fall, ein Vorgang)"),
  nur("personalakteDokument", "dokumentWiederherstellen", "Dokument wiederherstellen", MOTIF),
  DOK_PURGE("personalakteDokument"),
  // funktionenZuordnen (3)
  nur("funktionenZuordnen", "funktionenBestaetigen", "Vorgeschlagene Funktion bestätigen", "Die Vorschläge rechnet nur die Funktionsliste der Ansicht"),
  FUNKTIONEN("funktionenZuordnen", "Funktionen setzen"),
  nur("funktionenZuordnen", "funktionenZuruecknehmen", "Funktion zurücknehmen", MOTIF),
  // austrittDokumente (1)
  nur("austrittDokumente", "austrittDokumenteNachholen", "Dokumente nach dem Austritt nachholen", "Teil der menschlichen Geste „Entfernen“"),
  // neueinstellung (7)
  nur("neueinstellung", "mitarbeiterFicheAnlegen", "Neuen Mitarbeiter anlegen", ANLAGE),
  nur("neueinstellung", "mitarbeiterAnlegen", "Mitarbeiter mit fester Kennung anlegen", ANLAGE),
  nur("neueinstellung", "urlaubAnspruchAusFiche", "Urlaubsanspruch aus der Fiche übernehmen", SELBST),
  FUNKTIONEN("neueinstellung", "Funktionen eines neuen Mitarbeiters setzen"),
  nur("neueinstellung", "nachweisUebernehmen", "Nachweis eines neuen Mitarbeiters übernehmen", DATEN),
  nur("neueinstellung", "dokumentSpeichern", "Dokument eines neuen Mitarbeiters erfassen", DATEN),
  nur("neueinstellung", "dokumentPruefen", "Dokument eines neuen Mitarbeiters kontrollieren", "Wie im Ablauf „Nachweis-Ablauf“ (ein Fall, ein Vorgang)"),
  // dokumentTypen (9)
  nur("dokumentTypen", "standardTypenSicherstellen", "Standard-Dokumenttypen sicherstellen", SELBST),
  nur("dokumentTypen", "dokumentTypenDublettenZusammenfuehren", "Doppelte Dokumenttypen zusammenführen", SELBST),
  nur("dokumentTypen", "personalakteTrennen", "Sensible Daten in die Personalakte verschieben", SELBST),
  nur("dokumentTypen", "dokumentTypSpeichern", "Dokumenttyp anlegen oder ändern", "Den Namen eines Typs gibt ein Mensch"),
  PFLICHT("dokumentTypen"),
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
  DOK_PURGE("nachweisAblauf"),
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
    const offen = schonAngefordert(m);
    const docs = liste(S.maDokumente).filter((d) => lebend(d) && txt(d.id) && aktiv.has(txt(d.mitarbeiterId)) && typen.has(d.typId));
    const neueste = new Map();
    for (const d of docs) { const k = `${d.mitarbeiterId}|${d.typId}`; const a = neueste.get(k); if (!a || txt(d.ablaufAm) > txt(a.ablaufAm)) neueste.set(k, d); }
    const out = [];
    for (const d of neueste.values()) {
      const t = typen.get(d.typId);
      const s = warnStufe(d.ablaufAm, t.warnungTage, jetzt);
      if (s == null || offen.has(`${d.mitarbeiterId}:${d.typId}`)) continue;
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
    return liste(S.dokumentTypen).filter((t) => lebend(t) && txt(t.id) && typOhneRegel(t) && !benutzt.has(t.id))
      .map((t) => ({ schluessel: `vw.dokumentTypLoeschen:${t.id}`, ctx: { typ: txt(t.id) } }));
  } },
  { id: "vw.dokumentTypen.dokumentTypEndgueltigLoeschen", geste: "vw.dokumentTypen.dokumentTypEndgueltigLoeschen", async finden(cache, jetzt = new Date()) {
    const S = await lesen(cache); if (!S) return [];
    const grenze = tagMinus(berlinTag(jetzt), TYP_PURGE_TAGE);
    const benutzt = new Set(liste(S.maDokumente).map((d) => d && d.typId));
    return liste(S.dokumentTypenPapierkorb).filter((t) => t && txt(t.id) && !serverTyp(t) && txt(t.deletedAt) && berlinTag(t.deletedAt) < grenze && !benutzt.has(t.id))
      .map((t) => ({ schluessel: `vw.dokumentTypEndgueltigLoeschen:${t.id}`, ctx: { typ: txt(t.id), seit: berlinTag(t.deletedAt) } }));
  } },
]);
