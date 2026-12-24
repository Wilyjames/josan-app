// ============================================================
//  VERNETZUNG V6.verw.1d (17.12.2026, B5) — DOMAINE verw : LES DATEIEN, PARTIE DOKUMENTE (Ausgangsdokumente, LN digital).
//  Même clé que les Abweichungen (vernetzung:wirkung_verw_1217) ; enregistré par verw.js, même morceau wirkung.
//  Les portes appelées sont celles du magasin des documents (dokumentAblage, state:dokumente), avec leur garde et leurs
//  refus nommés ; un refus → l'ordre est « fehler ». Ce qui demande le gabarit du document (zones, Pflichtfelder, PDF :
//  versenden, freigeben, korrigieren, anManagerZurueck) n'est chargé que par l'écran ouvert : ces pas restent à 1.
//  Ablauf → pas → geste (plafonds d'après D4.json « stufen ») :
//    D4.dateien.dokumentAusgeben   1 dateien.dokPdfAusgeben              → dok.ausgeben         ≤ 1 (gabarit et destinataires de l'écran)
//                                  2 dateien.dokRueckgabeAblegen         → dok.rueckgabe        ≤ 1 (aucune liste d'entrée)
//                                  3 dateien.dokZustandSetzen            → dok.unterschrieben   ≤ 3 : retour hinterlegt → « unterschrieben »
//                                                                          après Ja (le retour d'un état est la version suivante)
//    D4.dateien.dokumentKorrektur  1 dateien.dokNeueVersion              → dok.neueVersion      ≤ 3 : document abgelehnt sans version suivante
//    D4.dateien.dokumentArchiv     1 dateien.dokArchivieren              → dok.archivieren      ≤ 3 : version remplacée par une suivante
//    D4.dateien.lnDigitalManager   1 dateien.dokKorrigieren              → dok.korrigieren      ≤ 1 (gabarit et plan de l'écran)
//                                  2 dateien.dokFreigeben                → dok.freigeben        ≤ 1 (les 4 contrôles demandent le gabarit)
//    D4.dateien.dokumentSakra      1 dateien.dokUnterschreiben           → dok.unterschreiben   ≤ 1 : une signature est humaine
//                                  2 dateien.dokBauueberwacherUnterschrift → dok.bauueberwacher ≤ 1 : idem
//                                  3 dateien.dokZurueckAnManager         → dok.zurueckAnManager ≤ 1 (zones du gabarit)
// ============================================================
import { dokumentAblage } from "../../dokument/ablage.js";
import { koepfeFuerPlanFolger } from "../../dokument/koepfe.js";
import { koepfeAktiv } from "../../dokument/listenLeser.js";
import { Z_ABGELEHNT, Z_ARCHIVIERT, Z_ZURUECK, Z_UNTERSCHRIEBEN } from "../../dokument/objekt.js";

const txt = (v) => (v == null ? "" : String(v).trim());
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
function pruefen(r) { if (!r || r.refus) throw new Error((r && r.refus && (r.refus.code || r.refus)) || "refus"); return r; }
// 24.12 : les têtes (état, version, prédécesseur, retour) suffisent à ces trois règles ; la liste ENTIÈRE bloquait chaque écran du bureau vers 13 s (8,3 Mo au banc : 265 à 510 ms, téléphone lent).
const alleDok = (cache) => einmal(cache, "dokumente", async () => { const l = await (koepfeAktiv() ? koepfeFuerPlanFolger() : dokumentAblage.liste()); return Array.isArray(l) ? l : null; });
const A = { aus: "D4.dateien.dokumentAusgeben", korr: "D4.dateien.dokumentKorrektur", archiv: "D4.dateien.dokumentArchiv", ln: "D4.dateien.lnDigitalManager", sakra: "D4.dateien.dokumentSakra" };
const nur = (id, ablauf, schritt, text, grund) => ({ id, ablauf, schritt, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });
const GABARIT = "Braucht die Vorlage des Dokuments, die nur das offene Dokument lädt";

export const VERW_DOKUMENTE_GESTEN = Object.freeze([
  nur("dok.ausgeben", A.aus, "dateien.dokPdfAusgeben", "Freigegebenes Dokument als PDF versenden", GABARIT),
  nur("dok.rueckgabe", A.aus, "dateien.dokRueckgabeAblegen", "Rückläufer zum Dokument ablegen", "Keine Eingangsliste: ein Rückläufer kommt nur über das Hochladen"),
  { id: "dok.unterschrieben", ablauf: A.aus, schritt: "dateien.dokZustandSetzen", text: "Zurückerhaltenes Dokument als unterschrieben markieren",
    entwurf: (c) => ({ id: c.id, version: c.version || null }),
    ausfuehren: async (e) => { pruefen(await dokumentAblage.zustand(e.id, Z_UNTERSCHRIEBEN, { grund: "Rückläufer hinterlegt (Vorschlag des Zwillings)" })); return { id: e.id }; } },
  { id: "dok.neueVersion", ablauf: A.korr, schritt: "dateien.dokNeueVersion", text: "Neue Fassung eines abgelehnten Dokuments anlegen",
    entwurf: (c) => ({ id: c.id, version: c.version || null }),
    ausfuehren: async (e) => { const r = pruefen(await dokumentAblage.versionAnlegen(e.id, { grund: "Abgelehnt: neue Fassung (Vorschlag des Zwillings)" })); return { id: e.id, neu: r.dokument ? r.dokument.id : null }; } },
  { id: "dok.archivieren", ablauf: A.archiv, schritt: "dateien.dokArchivieren", text: "Ersetzte Fassung archivieren",
    entwurf: (c) => ({ id: c.id, nachfolger: c.nachfolger }),
    ausfuehren: async (e) => { pruefen(await dokumentAblage.archivieren(e.id, { grund: `Ersetzt durch ${e.nachfolger} (Vorschlag des Zwillings)` })); return { id: e.id }; } },
  nur("dok.korrigieren", A.ln, "dateien.dokKorrigieren", "Gemeldete Abweichung im Dokument korrigieren", GABARIT),
  nur("dok.freigeben", A.ln, "dateien.dokFreigeben", "Dokument freigeben", GABARIT),
  nur("dok.unterschreiben", A.sakra, "dateien.dokUnterschreiben", "Dokument unterschreiben", "Eine Unterschrift leistet nur ein Mensch"),
  nur("dok.bauueberwacher", A.sakra, "dateien.dokBauueberwacherUnterschrift", "Unterschrift des Bauüberwachers einholen", "Eine Unterschrift leistet nur ein Mensch"),
  nur("dok.zurueckAnManager", A.sakra, "dateien.dokZurueckAnManager", "Unterschriebenes Dokument an den Manager zurückgeben", GABARIT),
]);

export const VERW_DOKUMENTE_AUSLOESER = Object.freeze([
  { id: "dok.unterschrieben", geste: "dok.unterschrieben", async finden(cache) {
    const l = await alleDok(cache); if (!l) return [];
    return l.filter((d) => d && txt(d.id) && d.zustand === Z_ZURUECK && d.rueckgabe)
      .map((d) => ({ schluessel: `dok.unterschrieben:${d.id}`, ctx: { id: d.id, version: d.version || null } }));
  } },
  { id: "dok.neueVersion", geste: "dok.neueVersion", async finden(cache) {
    const l = await alleDok(cache); if (!l) return [];
    const mitNachfolger = new Set(l.map((d) => d && txt(d.vorgaenger)).filter(Boolean));
    return l.filter((d) => d && txt(d.id) && d.zustand === Z_ABGELEHNT && !mitNachfolger.has(d.id))
      .map((d) => ({ schluessel: `dok.neueVersion:${d.id}`, ctx: { id: d.id, version: d.version || null } }));
  } },
  { id: "dok.archivieren", geste: "dok.archivieren", async finden(cache) {
    const l = await alleDok(cache); if (!l) return [];
    const nachfolger = new Map(l.filter((d) => d && txt(d.vorgaenger)).map((d) => [txt(d.vorgaenger), d.id]));
    return l.filter((d) => d && txt(d.id) && nachfolger.has(d.id) && d.zustand !== Z_ARCHIVIERT)
      .map((d) => ({ schluessel: `dok.archivieren:${d.id}`, ctx: { id: d.id, nachfolger: nachfolger.get(d.id) } }));
  } },
]);
