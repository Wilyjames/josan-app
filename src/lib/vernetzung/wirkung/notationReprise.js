// ============================================================
//  VERNETZUNG V6.reprise · notation (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  ≤ 4 (porte inverse) : Stellungnahme anfordern ↔ löschen (l'Anhörung, qui protège la personne), Stellungnahme
//  abschließen ↔ wieder offen. ≤ 3 : Fakt vorschlagen (une proposition : un humain la tranche ensuite).
//  1, raison LÉGALE : trancher une note, une Schuldfrage ou effacer une Bewertung est une décision sur une personne
//  (Art. 22 DSGVO : jamais par la seule machine) ; la réponse du collaborateur, ce sont ses mots.
//  Chargé seulement par notation.js (clé vernetzung:wirkung_notation_1217) : clé AUS → rien de neuf.
// ============================================================
import { notationRepository } from "../../../modules/notation/repository.js";
import { wer } from "../wer.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => txt(v).split(",").map((x) => x.trim()).filter(Boolean);
const GRUND = "Vorschlag des Zwillings";
const RUECK = "Rückgängig (Zwilling)";
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";

export const NOTATION_GRUENDE = Object.freeze({
  ART22: "Art. 22 DSGVO: eine Entscheidung über eine Person (Note, Schuld, Löschung einer Bewertung) trifft nicht die Maschine allein — nur ein Mensch",
  WORTE: "Die Antwort sind die Worte des Mitarbeiters: der Zwilling schreibt sie nicht",
});
const G = NOTATION_GRUENDE;
const nur = (grund, deckel = 1) => ({ deckel, deckelGrund: grund });
const drei = (entwurf, ausfuehren) => ({ entwurf, deckel: 3, deckelGrund: UNWIDERRUF, ausfuehren });
const paar = (entwurf, ausfuehren, rueckgaengig) => ({ entwurf, ausfuehren, rueckgaengig });

export const NOTATION_REPRISE = Object.freeze({
  "nt.notation.vorschlagEntscheiden.faktVorschlagen": drei((c) => ({ mitarbeiterId: txt(c.mitarbeiterId), quelle: txt(c.quelle), refTabelle: txt(c.refTabelle), refId: txt(c.refId), notiz: txt(c.notiz) || GRUND }),
    async (e) => { const v = await notationRepository.faktVorschlagen({ mitarbeiterId: e.mitarbeiterId, quelle: e.quelle, refTabelle: e.refTabelle || null, refId: e.refId, notiz: e.notiz }); return { id: txt(v && v.id) }; }),
  "nt.notation.vorschlagEntscheiden.ereignisEntscheiden": nur(G.ART22),
  "nt.notation.vorschlagEntscheiden.bewertungLoeschen": nur(G.ART22),
  "nt.notation.schuldfrage.antwortErfassenFuerMa": nur(G.WORTE),
  "nt.notation.schuldfrage.schuldEntscheiden": nur(G.ART22),
  "nt.notation.schuldfrage.stellungnahmeErledigen": paar((c) => ({ id: txt(c.id) }),
    async (e, ctx) => { if (!e.id) throw new Error("Stellungnahme fehlt"); await notationRepository.stellungnahmeStatus({ id: e.id, status: "erledigt", wer: wer(ctx) }); return { id: e.id }; },
    async (e, ctx) => { await notationRepository.stellungnahmeStatus({ id: e.id, status: "offen", wer: wer(ctx) }); }),
  "nt.notation.stellungnahmeAnfordern.stellungnahmeErfassen": paar(
    (c) => ({ baustelle: txt(c.baustelle), betreff: txt(c.betreff), text: txt(c.text), verursacher: txt(c.verursacher), schichtRef: txt(c.schichtRef) }),
    async (e, ctx) => {
      const s = await notationRepository.stellungnahmeSpeichern({ baustelle: e.baustelle, betreff: e.betreff, text: e.text, verursacher: liste(e.verursacher), schichtRef: e.schichtRef || null, erstelltVon: wer(ctx) });
      return { id: txt(s && s.id) };
    },
    async (e, ctx, erg) => { if (erg && erg.id) await notationRepository.stellungnahmeLoeschen(erg.id, RUECK); }),
});
