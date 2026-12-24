// ============================================================
//  VERNETZUNG V6.verw.1d (17.12.2026, B5) — DOMAINE verw : LES DATEIEN, PARTIE ABLAGE (Postfach, Fotos, Speicher).
//  Même clé que les Abweichungen (vernetzung:wirkung_verw_1217) ; enregistré par verw.js, même morceau wirkung.
//  Une porte n'est appelée que si elle écrit SON magasin (dateienRepository, kraftstoffRepository). Ce que l'écran écrit
//  dans l'état de la fenêtre (state:ln, la semaine, le Wochenplan : setLnState, updateWeek) n'est JAMAIS écrit d'ici —
//  l'écran le réécrirait par-dessus : ces pas restent un Vorschlag au plus.
//  Ablauf → pas → geste (plafonds d'après D4.json « stufen ») :
//    D4.dateien.lnPostfachAblage   1 dateien.lnHochladen               → dateien.lnHochladen          ≤ 1 (aucune liste d'entrée)
//                                  2 dateien.rechnungZuordnen          → dateien.rechnungZuordnen     ≤ 1 (vit dans le Wochenplan de la fenêtre)
//    D4.dateien.lnRueckbau         1 dateien.lnEntfernen               → dateien.lnEntfernen          ≤ 1 (« abgelehnt » = corriger et renvoyer)
//                                  2 dateien.rechnungZuordnungEntfernen → dateien.rechnungEntfernen   ≤ 1 (argent, irréversible, Wochenplan)
//    D4.dateien.tankbelegPostfach  1 dateien.tankbelegHochladen        → dateien.tankbelegHochladen   ≤ 1 (aucune liste d'entrée)
//                                  2 dateien.tankbelegEntfernen        → dateien.tankbelegEntfernen   ≤ 3 : doublon exact (même dateiId) ;
//                                                                        corbeille ; le retour exige rôle et motif → pas de Rückgängig ici
//    D4.dateien.fotoDossier        1 dateien.fotoHinzufuegen           → dateien.fotoHinzufuegen      ≤ 1 (aucune liste d'entrée)
//                                  2 dateien.fotoVerschieben           → dateien.fotoVerschieben      ≤ 1 (aucun indice d'un autre chantier)
//                                  3 dateien.fotoLoeschen              → dateien.fotoLoeschen         ≤ 3 : doublon du même fichier dans le même
//                                                                        Kasten ; une photo est une preuve (jamais seul) ; Rückgängig = corbeille
//                                  4 dateien.fotoWiederherstellen      → dateien.fotoWiederherstellen ≤ 1 (aucune contestation enregistrée)
//    D4.dateien.datencenterStatus  1 dateien.statusSetzen              → dateien.statusSetzen         ≤ 1 (le statut suit déjà la source : startStatus)
//                                  2 dateien.statusEntfernen           → dateien.statusEntfernen      ≤ 1 (la liste de toutes les pièces n'est pas lue ici)
//    D4.dateien.speicherFreigeben  1 dateien.lnDateienFreigeben        → dateien.lnFreigeben          ≤ 2 : semaine geprüft depuis 6 mois ;
//                                                                        effacement définitif, écrit par la vue Speicher
//                                  2 dateien.alleUploadsFreigeben      → dateien.alleFreigeben        ≤ 1 (efface aussi la paie : jamais)
//    D4.dateien.auFreigeben        1 dateien.auDateienFreigeben        → dateien.auFreigeben          ≤ 1 (pièces de la paie : V11)
// ============================================================
import { dateienRepository as dateien } from "../../../modules/dateien/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { verlaufAkteur } from "../../akteurKarte.js";
import { sGet } from "../../storage.js"; import { ichPflicht } from "../ich.js";
import { berlinTag } from "../../dates.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
function einmal(cache, k, f) { if (!cache.has(k)) cache.set(k, f().catch(() => null)); return cache.get(k); }
const drole = () => { try { return txt((verlaufAkteur() || {}).drole); } catch { return ""; } };
/** La Speicher-Frist : six mois après la semaine (choix noté : la dissection dit « N mois »). */
export const SPEICHER_MONATE = 6;
/** Le dernier jour d'une semaine : « 2026-08-24 » (ISO) ou « 03.08-09.08.26 » (la forme du Wochenplan). */
export function wocheEnde(tag) {
  const t = txt(tag);
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  const m = t.match(/^\d{2}\.\d{2}-(\d{2})\.(\d{2})\.(\d{2})$/);
  return m ? `20${m[3]}-${m[2]}-${m[1]}` : null;
}
const monateZurueck = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); const j = d.getUTCDate(); d.setUTCMonth(d.getUTCMonth() - n); if (d.getUTCDate() !== j) d.setUTCDate(0); return d.toISOString().slice(0, 10); };
const A = { ablage: "D4.dateien.lnPostfachAblage", rueck: "D4.dateien.lnRueckbau", tank: "D4.dateien.tankbelegPostfach", foto: "D4.dateien.fotoDossier",
  status: "D4.dateien.datencenterStatus", speicher: "D4.dateien.speicherFreigeben", au: "D4.dateien.auFreigeben" };
const nur = (id, ablauf, schritt, text, grund) => ({ id, ablauf, schritt, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });

export const VERW_DATEIEN_GESTEN = Object.freeze([
  nur("dateien.lnHochladen", A.ablage, "dateien.lnHochladen", "LN in den Kasten ablegen", "Keine Eingangsliste: ein LN kommt nur über das Hochladen"),
  nur("dateien.rechnungZuordnen", A.ablage, "dateien.rechnungZuordnen", "Rechnungsnummer dem Kasten zuordnen", "Die Zuordnung lebt im Wochenplan des offenen Fensters"),
  nur("dateien.lnEntfernen", A.rueck, "dateien.lnEntfernen", "LN aus dem Kasten entfernen", "Ein abgelehnter LN wird korrigiert und neu gesendet"),
  nur("dateien.rechnungEntfernen", A.rueck, "dateien.rechnungZuordnungEntfernen", "Doppelte Rechnungszuordnung aufheben", "Geld und ohne Rückweg: die Zuordnung lebt im Wochenplan des offenen Fensters"),
  nur("dateien.tankbelegHochladen", A.tank, "dateien.tankbelegHochladen", "Tankbeleg in den Kasten ablegen", "Keine Eingangsliste: ein Beleg kommt nur über das Hochladen"),
  { id: "dateien.tankbelegEntfernen", ablauf: A.tank, schritt: "dateien.tankbelegEntfernen", text: "Doppelten Tankbeleg in den Papierkorb legen (gleiche Datei)",
    entwurf: (c) => ({ belegId: c.belegId, erster: c.erster }),
    ausfuehren: async (e) => {
      await kraftstoffRepository.tankbelegDirektLoeschen({ belegId: e.belegId, grund: `Doppelt: gleiche Datei wie Beleg ${e.erster} (Vorschlag des Zwillings)`, akteur: "" });
      return { belegId: e.belegId };
    },
    rueckgaengig: async (e) => { const i = ichPflicht(); await kraftstoffRepository.tankbelegWiederherstellen({ belegId: e.belegId, grund: "Rückgängig: vom Zwilling entfernter Tankbeleg zurückgeholt", bearbeiter: i.name, rolle: i.drole }); } },
  nur("dateien.fotoHinzufuegen", A.foto, "dateien.fotoHinzufuegen", "Foto zum Kasten des Tages legen", "Keine Eingangsliste: ein Foto kommt nur über das Hochladen"),
  nur("dateien.fotoVerschieben", A.foto, "dateien.fotoVerschieben", "Foto zur richtigen Baustelle verschieben", "Kein Merkmal zeigt ein Foto einer anderen Baustelle"),
  { id: "dateien.fotoLoeschen", ablauf: A.foto, schritt: "dateien.fotoLoeschen", text: "Doppeltes Foto in den Papierkorb legen (gleiche Datei im selben Kasten)",
    entwurf: (c) => ({ kasten: c.kasten, fotoId: c.fotoId, erstes: c.erstes }), deckel: 3, deckelGrund: "Ein Foto ist ein Nachweis",
    ausfuehren: async (e) => {
      const r = await dateien.fotoLoeschen(e.kasten, e.fotoId, "", drole(), `Doppelt: gleiche Datei wie ${e.erstes} (Vorschlag des Zwillings)`);
      if (!r) throw new Error("keine_berechtigung");
      return { kasten: e.kasten, fotoId: e.fotoId };
    },
    rueckgaengig: async (e) => {
      const r = await dateien.fotoWiederherstellen(e.kasten, e.fotoId, { drole: drole(), grund: "Rückgängig: vom Zwilling gelöschtes Foto zurückgeholt" });
      if (!r) throw new Error("keine_berechtigung");
    } },
  nur("dateien.fotoWiederherstellen", A.foto, "dateien.fotoWiederherstellen", "Gelöschtes Foto zurückholen", "Kein Einspruch gegen ein Löschen wird erfasst"),
  nur("dateien.statusSetzen", A.status, "dateien.statusSetzen", "Bearbeitungsstand einer Datei setzen", "Der Stand folgt schon der Quelle (ein angenommener LN kommt „bearbeitet“)"),
  nur("dateien.statusEntfernen", A.status, "dateien.statusEntfernen", "Verwaisten Bearbeitungsstand entfernen", "Die Liste aller Dateien wird hier nicht gelesen"),
  { id: "dateien.lnFreigeben", ablauf: A.speicher, schritt: "dateien.lnDateienFreigeben", text: "LN-Dateien einer geprüften Woche freigeben (Speicher)",
    entwurf: (c) => ({ woche: c.woche, dateien: c.dateien }), deckel: 2, deckelGrund: "Endgültiges Löschen geschieht nur in der Speicher-Ansicht" },
  nur("dateien.alleFreigeben", A.speicher, "dateien.alleUploadsFreigeben", "Alle Uploads freigeben", "Die Listen (LN, AU, Lohn) rechnet nur die Speicher-Ansicht des offenen Fensters: kein Schreibweg ohne sie"),
  nur("dateien.auFreigeben", A.au, "dateien.auDateienFreigeben", "AU-Dateien freigeben", "AU-Bescheinigungen sind Gesundheitsdaten (Art. 9 DSGVO): nur von Hand"),
]);

export const VERW_DATEIEN_AUSLOESER = Object.freeze([
  { id: "dateien.fotoLoeschen", geste: "dateien.fotoLoeschen", async finden(cache) {
    const S = await einmal(cache, "fotos", () => dateien.fotosList());
    if (!S || typeof S !== "object") return [];
    const out = [];
    for (const [kasten, fotos] of Object.entries(S)) {
      const erste = new Map();
      for (const f of liste(fotos).slice().sort((a, b) => txt(a && a.ts).localeCompare(txt(b && b.ts)))) {
        if (!f || !txt(f.fileId) || !txt(f.id)) continue;
        if (!erste.has(f.fileId)) { erste.set(f.fileId, f.id); continue; }
        out.push({ schluessel: `dateien.fotoLoeschen:${kasten}:${f.id}`, ctx: { kasten, fotoId: f.id, erstes: erste.get(f.fileId) } });
      }
    }
    return out;
  } },
  { id: "dateien.tankbelegEntfernen", geste: "dateien.tankbelegEntfernen", async finden(cache) {
    const S = await einmal(cache, "fuelreq", () => sGet("state:fuelreq", null));
    if (!S || !Array.isArray(S.belege)) return [];
    const erste = new Map(); const out = [];
    for (const b of S.belege.filter((x) => x && !x.geloescht && !x.transaktionId && txt(x.dateiId) && txt(x.id))
      .sort((a, c) => txt(a.createdAt).localeCompare(txt(c.createdAt)))) {
      if (!erste.has(b.dateiId)) { erste.set(b.dateiId, b.id); continue; }
      out.push({ schluessel: `dateien.tankbelegEntfernen:${b.id}`, ctx: { belegId: b.id, erster: erste.get(b.dateiId) } });
    }
    return out;
  } },
  { id: "dateien.lnFreigeben", geste: "dateien.lnFreigeben", async finden(cache, jetzt = new Date()) {
    const ln = await einmal(cache, "ln", () => sGet("state:ln", null));
    if (!ln || typeof ln !== "object") return [];
    const grenze = monateZurueck(berlinTag(jetzt), SPEICHER_MONATE);
    const wochen = {};
    for (const [k, rec] of Object.entries(ln)) {
      if (!rec || !rec.fileId || rec.freigegeben) continue;
      const tag = txt(k.split("|")[0]);
      (wochen[tag] = wochen[tag] || []).push(rec);
    }
    return Object.entries(wochen)
      .filter(([tag, recs]) => wocheEnde(tag) && wocheEnde(tag) < grenze && recs.every((r) => r.st === "geprueft"))
      .sort(([a], [b]) => wocheEnde(a).localeCompare(wocheEnde(b)))
      .map(([tag, recs]) => ({ schluessel: `dateien.lnFreigeben:${tag}`, ctx: { woche: tag, dateien: recs.length } }));
  } },
]);
