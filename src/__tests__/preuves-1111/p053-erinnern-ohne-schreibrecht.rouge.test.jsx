// ROUGE VOULU : Kraftstoff › Belege & Konten, profil Lohnbuchhaltung (lecture seule) — le bouton « 🔔 Erinnern » est
// ARMÉ ; le tap finit sur le toast « Keine Berechtigung: Rolle „Lohnbuchhaltung“ darf im Bereich „Kraftstoff“ nicht
// schreiben » — à verdir par la correction dans src/modules/kraftstoff/components/LeitstandBelege.jsx (l. 352-355).
//
// PARCOURS 053, 11.11.2026, au navigateur (390 × 844, monde de banc local, compte p-rolle-lohn) : dans l'onglet
// « Anfragen » du même écran, la relance est retirée au profil sans droit et le dit (« Keine Berechtigung: eine
// Erinnerung schickt nur, wer das Nachfassen schreiben darf. », LeitstandAnfragen.jsx l. 513-515). Dans « Belege &
// Konten », la carte « FREIGEGEBEN — BELEG NOCH NICHT DA » montre « 🔔 Erinnern » sans aucune garde (l. 352 :
// `phase === "freigegeben" && !a.belegVerlust`) ; la porte du magasin refuse ensuite (rien n'est écrit — mesuré).
// Règle de la maison (rechteSpeicher.js l. 27) : « kein sichtbarer Menüpunkt ohne Recht ».
//
// Le banc rend l'écran réel (LeitstandBelege) pour les deux profils : Kraftstoff garde le bouton armé ; Lohnbuchhaltung
// ne doit PAS recevoir de bouton armé — soit absent, soit inerte avec le motif écrit.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LeitstandBelege from "../../modules/kraftstoff/components/LeitstandBelege.jsx";

const anfrage = {
  id: "anf-p053", maId: "p-ma-bank", name: "P-MA-BANK", status: "angenommen", createdAt: "2026-11-02T07:00:00.000Z",
  betragVorschlag: 80, betragFreigegeben: 80,
  transaktion: { id: "tx-p053", anfrageId: "anf-p053", maId: "p-ma-bank", betrag: 80, gesendetAm: "2026-11-02T08:00:00.000Z" },
  beleg: { id: "bel-p053", transaktionId: "tx-p053", status: "fehlt", erinnerungsStufe: 1 },
};
const lt = { anfragen: [anfrage], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  belegverluste: [], tankbelegPapierkorb: [], schreibRechte: null };
const knopf = (html) => {
  const m = /<button[^>]*data-anker="kraftstoff\.beleg-erinnern"[^>]*>/.exec(html);
  return m ? m[0] : null;
};
const rendern = (drole) => renderToStaticMarkup(<LeitstandBelege lt={lt} wer="P-ROLLE" toast={() => {}} drole={drole} />);

describe("PARCOURS 053 · « Erinnern » suit le droit d'écrire, comme dans l'onglet Anfragen", () => {
  it("témoin : le Kraftstoff-Manager voit le bouton armé sur la carte « Beleg noch nicht da »", () => {
    const b = knopf(rendern("kraftstoff"));
    expect(b, "la carte freigegeben montre « Erinnern »").toBeTruthy();
    expect(b).not.toMatch(/disabled/);
  });
  it("Lohnbuchhaltung (lecture seule) : aucun bouton « Erinnern » armé", () => {
    const b = knopf(rendern("lohn"));
    const armiert = !!b && !/disabled/.test(b);
    expect(armiert, "un bouton qui s'ouvre sur « Keine Berechtigung »").toBe(false);
  });
});
