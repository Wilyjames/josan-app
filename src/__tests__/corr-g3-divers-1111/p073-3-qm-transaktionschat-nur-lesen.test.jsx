// ROUGE VOULU : le QM peut taper et « Senden » dans le Chat zur Transaktion du Leitstand ; le refus n'arrive qu'après (toast « Keine Berechtigung … Kraftstoff ») — à verdir par la correction dans src/modules/kraftstoff/components/LeitstandBelege.jsx
// Parcours 073 (QM · Kraftstoff), 11.11.2026, en local : Belege & Geld › carte « Beleg erhalten » › 💬 Chat zur Transaktion :
// champ « Nachricht schreiben … » actif, Senden actif dès qu'on tape, puis toast de refus. Attendu : fil lisible, pas de saisie.
// Cause : LeitstandBelege.jsx:402 rend <TransaktionsChat …> sans `nurLesen`, alors que `darfRevidieren` (l.232) est connu.
// (Au passage : la même ligne passe `wer={wer}` alors que TransaktionsChat attend `name` — le nom de l'auteur se perd.)
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../modules/kraftstoff/components/TransaktionsChat.jsx", () => ({
  default: (p) => <i data-p073-chat="" data-nurlesen={String(!!p.nurLesen)} data-name={String(p.name || "")} />,
}));
const { default: LeitstandBelege } = await import("../../modules/kraftstoff/components/LeitstandBelege.jsx");

const beleg = { id: "b1", status: "eingereicht", belegBetrag: 41.37, betragGesendet: 42.5, betragAusgezahlt: 42.5, kmStand: 84210,
  createdAt: "2026-11-10T23:09:15.931Z", dateien: [], transaktionId: "t1" };
const a = { id: "a1", status: "angenommen", maId: "bank-ma-1", name: "Bank Person 001", besonderheit: true, besonderheitGrund: "Werkstatt",
  betragFreigegeben: 42.5, createdAt: "2026-11-10T23:05:00.000Z", transaktion: { id: "t1", betrag: 42.5, gesendetAm: "2026-11-10T23:08:03.157Z" }, beleg };
const lt = { anfragen: [a], bewegungen: [], chats: [], lohnabzuege: [], rueckzahlungen: [], konten: {}, schreibRechte: null, chatSenden: async () => {} };
const bild = (drole) => renderToStaticMarkup(<LeitstandBelege lt={lt} wer="Bank Prüfer" toast={() => {}} drole={drole} />);

describe("parcours 073 · QM · Chat zur Transaktion", () => {
  it("le chat est bien rendu sur la carte (témoin du montage)", () => {
    expect(bild("qm")).toContain("data-p073-chat");
  });
  it("témoin : le Kraftstoff-Manager écrit", () => {
    expect(bild("kraftstoff")).toContain('data-nurlesen="false"');
  });
  it("QM : le fil est en lecture seule", () => {
    expect(bild("qm")).toContain('data-nurlesen="true"');
  });
});
