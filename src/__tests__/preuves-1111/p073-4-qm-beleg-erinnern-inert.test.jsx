// P073-F4 — PROUVÉE, VERTE (zéro rouge 11.11, décision M2 18:28Z, issue (a)) : le défaut (bouton actif pour le QM, refusé au clic)
// est résolu par corr-g3 ed856919e9 / 105160ba19, déjà en prod : sans droit d'écriture Kraftstoff, AUCUN bouton « Erinnern »
// (règle de la maison « kein sichtbarer Menüpunkt ohne Recht », même contrat que corr-g3-divers-1111/p013-f2). Aucun geste
// offert = inerte. Le témoin (rôle AVEC écriture : bouton présent et actif) garde le banc rouge si le bouton disparaît pour tous.
// Historique — ROUGE VOULU : sur un Tankbeleg « fehlt », le QM reçoit un bouton « 🔔 Erinnern » actif ; le clic finit sur le toast « Keine Berechtigung: Rolle „Qualitätsmanagement“ darf im Bereich „Kraftstoff“ nicht schreiben » — à verdir par la correction dans src/modules/kraftstoff/components/LeitstandBelege.jsx
// Parcours 073 (QM · Kraftstoff), 11.11.2026, en local : le magasin refuse bien (erinnerungsStufe inchangée — ce cran mène à
// la retenue sur salaire), mais l'écran offre le geste. Cause : LeitstandBelege.jsx:353 `disabled={busy}` sans `darfRevidieren`
// (l.232, déjà calculé dans TransaktionsKarte). Même motif que le Lohnabzug (l.610) : `disabled={!darfRevidieren || …}` + title.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LeitstandBelege from "../../modules/kraftstoff/components/LeitstandBelege.jsx";

const beleg = { id: "b2", status: "fehlt", erinnerungsStufe: 1, createdAt: "2026-11-10T23:20:00.000Z", transaktionId: "t2" };
const a = { id: "a2", status: "angenommen", maId: "bank-ma-1", name: "Bank Person 001", besonderheit: true, besonderheitGrund: "Fahrt für das Büro",
  betragFreigegeben: 15, createdAt: "2026-11-10T23:18:00.000Z", transaktion: { id: "t2", betrag: 15, gesendetAm: "2026-11-10T23:19:00.000Z" }, beleg };
const lt = { anfragen: [a], bewegungen: [], chats: [], lohnabzuege: [], rueckzahlungen: [], konten: {}, schreibRechte: null, chatSenden: async () => {} };
const knopf = (drole) => (renderToStaticMarkup(<LeitstandBelege lt={lt} wer="Bank Prüfer" toast={() => {}} drole={drole} />)
  .match(/<button[^>]*data-anker="kraftstoff\.beleg-erinnern"[^>]*>/) || [""])[0];

describe("parcours 073 · QM · « Erinnern » sur un Tankbeleg manquant", () => {
  it("témoin : le bouton existe et est actif pour le Kraftstoff-Manager", () => {
    expect(knopf("kraftstoff")).toMatch(/data-anker/);
    expect(knopf("kraftstoff")).not.toMatch(/disabled=""/);
  });
  it("QM : le bouton est inerte — aucun geste offert sans droit d'écriture", () => {
    expect(knopf("qm")).toBe("");
  });
});
