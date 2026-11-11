// (repris de a/parcours-005-1111, vert par rev-chat) ÉTAIT ROUGE : une demande en « Rückfrage » s'affiche dans Für dich › Gesendet avec l'étape « Rückfrage »
// mais SANS la question posée — le Mitarbeiter ne sait pas quoi répondre — à verdir par la correction dans
// src/modules/chat/gesendetAnsicht.js:46 (le motif n'est porté que pour « Abgelehnt »).
// ============================================================
//  PARCOURS 005 (11.11.2026) — Mitarbeiter, téléphone 390×844, Anträge / Abwesenheit.
//
//  GESTE JOUÉ : un Sonstiger Antrag (« Arbeitshose Größe 52 fehlt ») passe en Rückfrage avec la question
//  « Welche Größe genau? » ; une Krankmeldung est refusée avec « Bitte AU nachreichen ».
//  Team › Für dich › Gesendet : la Krankmeldung montre bien « Bitte AU nachreichen » sous « Abgelehnt » ;
//  le Sonstiger Antrag montre « Gesendet · Rückfrage · Erledigt » et AUCUN texte — la question est
//  perdue sur l'écran même qui annonce qu'on attend le Mitarbeiter.
//  La porte de décision garde pourtant la question au même endroit que le refus : `entscheidGrund`
//  (abwesenheitTor.entscheiden, abwesenheit/repository.js:184) ou `bearbeitungNotiz` (antraege/repository.js:566,
//  obligatoire pour une Rückfrage). TeamGesendet.jsx:35 affiche `k.grund` dès qu'il existe.
//
//  CORRECTION PROPOSÉE (domaine chat) : gesendetAnsicht.js:46, porter le motif aussi pour l'étape
//  intermédiaire Rückfrage :
//    grund: (res === ANTRAG_TIMELINE_WORT.abgelehnt || norm(a.status) === "rueckfrage")
//      ? (String(a.bearbeitungNotiz || a.kollegeGrund || a.entscheidGrund || "").trim() || null) : null,
//  (jamais `grund` seul : pour Sonstige il porte le texte du Mitarbeiter, règle déjà écrite au-dessus).
// ============================================================
import { describe, it, expect } from "vitest";
import { gesendetKarte } from "../../modules/chat/gesendetAnsicht.js";

const basis = { id: "s1", typ: "sonstige", name: "Test Person", grund: "Arbeitshose Größe 52 fehlt", erstellt: "2026-11-10T22:58:26.705Z" };

describe("P005-04 · Gesendet : la question d'une Rückfrage se lit sur la carte", () => {
  it("témoin (vert) : un refus porte son motif", () => {
    const k = gesendetKarte({ ...basis, typ: "krank", status: "abgelehnt", entscheidGrund: "Bitte AU nachreichen" });
    expect(k.abgelehnt).toBe(true);
    expect(k.grund).toBe("Bitte AU nachreichen");
  });
  it("témoin (vert) : l'étape du milieu dit « Rückfrage »", () => {
    expect(gesendetKarte({ ...basis, status: "rueckfrage" }).schritte[1]).toBe("Rückfrage");
  });
  it("Rückfrage posée par la porte des absences (entscheidGrund) → la question est sur la carte", () => {
    const k = gesendetKarte({ ...basis, status: "rueckfrage", entscheidGrund: "Welche Größe genau?", antragGrund: basis.grund });
    expect(k.grund).toBe("Welche Größe genau?");
  });
  it("Rückfrage posée par la gestion des demandes (bearbeitungNotiz) → la question est sur la carte", () => {
    const k = gesendetKarte({ ...basis, typ: "vorschuss", status: "rueckfrage", bearbeitungNotiz: "Bitte Betrag begründen" });
    expect(k.grund).toBe("Bitte Betrag begründen");
  });
  it("témoin (vert) : en attente, le texte du Mitarbeiter (`grund`) ne se lit jamais comme un motif", () => {
    expect(gesendetKarte({ ...basis, status: "eingereicht" }).grund).toBe(null);
  });
});
