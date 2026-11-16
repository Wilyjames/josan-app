// ROUGE VOULU : le QM (sans schreiben.kraftstoff) reçoit un champ « Freigegeben — Betrag € » saisissable sur chaque Anfrage ouverte — à verdir par la correction dans src/modules/kraftstoff/components/LeitstandAnfragen.jsx
// Parcours 073 (QM · Kraftstoff), 11.11.2026. Vu en local (monde de banc, compte p-rolle-qm) : sous le chip
// « 🔒 Kein Schreibrecht „Kraftstoff“ — Freigabe und Ablehnung sind entzogen. », le champ « Betrag € » accepte « 5,5 ».
// Rien ne part au serveur, mais l'écran promet un geste que le profil n'a pas. Attendu : le montant se LIT (<b>), comme
// pour une carte tranchée. Cause : LeitstandAnfragen.jsx:416 `{offen ? <ZahlFeld …/> : <b>…</b>}` ignore `darfEntscheiden`.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LeitstandAnfragen from "../../modules/kraftstoff/components/LeitstandAnfragen.jsx";

const anfrage = { id: "p073-a1", status: "eingereicht", maId: "bank-ma-1", name: "Bank Person 001", createdAt: "2026-11-10T23:05:00.000Z",
  besonderheit: true, besonderheitGrund: "Werkstatt", betragVorschlag: 18.4, start: "Musterweg 5, 76131 Karlsruhe", ziel: "Bahnhofstr. 5, 67346 Speyer" };
const lt = { anfragen: [anfrage], schreibRechte: null };
const bild = (drole) => renderToStaticMarkup(<LeitstandAnfragen lt={lt} fahrzeuge={[]} toast={() => {}} weeks={[]} drole={drole} />);

describe("parcours 073 · QM · la carte d'une Tankanfrage ouverte", () => {
  it("témoin : le Kraftstoff-Manager a bien le champ du montant", () => {
    expect(bild("kraftstoff")).toMatch(/kf-betrag/);
  });
  it("QM : le refus est dit…", () => {
    expect(bild("qm")).toContain("Freigabe und Ablehnung sind entzogen");
  });
  it("…et AUCUN champ de montant n'est offert (le Vorschlag se lit)", () => {
    expect(bild("qm")).not.toMatch(/kf-betrag/);
  });
});
