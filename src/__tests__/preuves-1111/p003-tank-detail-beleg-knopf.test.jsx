// BANC (vert sur la prod 145305cc56, la faute est corrigée) : le détail d'une Anfrage NON payée (eingereicht, abgelehnt) propose « Beleg senden », qui mène à « Zu dieser Anfrage ist kein Beleg offen. » — à verdir par la correction dans src/modules/maB3/TankBlattDetail.jsx (l. 107-113 : n'afficher le bouton que si belegModus(a) n'est pas nul)
// ============================================================
//  PARCOURS 003 (11.11.2026) · Mitarbeiter · Tank — F3 (mineur).
//  JOUÉ DANS L'APP : KA-2 « eingereicht » → tap sur la ligne → « Beleg
//  senden » → feuille « Tankbeleg senden » : « Zu dieser Anfrage ist kein
//  Beleg offen. » et seulement « Abbrechen ». Le héros de Tank dit pourtant
//  « Die Disposition prüft die Anfrage und sendet dir das Geld. Danach … ».
//  Témoin vert : Anfrage payée dont le Beleg manque, et Beleg déposé en
//  attente (Nachreichen) : le bouton est là.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TankBlattDetail from "../../modules/maB3/TankBlattDetail.jsx";

const basis = { id: "a1", nummer: "KA-2", besonderheit: true, motiv: "werkstatt", besonderheitGrund: "Werkstatt",
  startAdresse: "Musterweg 5, 67592 Flörsheim-Dalsheim", zielAdresse: "Industriestr. 3, 67346 Speyer", createdAt: "2026-11-11T00:10:00Z" };
const html = (a) => renderToStaticMarkup(<TankBlattDetail anfrage={a} onClose={() => {}} onTeam={() => {}} onBeleg={() => {}} />);
const KNOPF = 'data-a="tkBeleg"';

describe("PARCOURS 003 · F3 · « Beleg senden » seulement quand un Beleg est attendu", () => {
  it("eingereicht (pas d'argent) : pas de « Beleg senden »", () => {
    expect(html({ ...basis, status: "eingereicht" })).not.toContain(KNOPF);
  });
  it("abgelehnt : pas de « Beleg senden »", () => {
    expect(html({ ...basis, status: "abgelehnt", ablehnungsgrund: "schon erledigt" })).not.toContain(KNOPF);
  });
  it("témoin : payée, Beleg manquant → le bouton est là", () => {
    expect(html({ ...basis, status: "angenommen", betragFreigegeben: 25, transaktion: { id: "t1", betrag: 25, gesendetAm: "2026-11-10T23:14:49Z" }, beleg: { status: "fehlt" } })).toContain(KNOPF);
  });
  it("témoin : Beleg déposé en attente (Nachreichen) → le bouton est là", () => {
    expect(html({ ...basis, status: "beleg_erhalten", betragFreigegeben: 25, transaktion: { id: "t1", betrag: 25, gesendetAm: "2026-11-10T23:14:49Z" }, beleg: { status: "eingereicht", belegBetrag: 25 } })).toContain(KNOPF);
  });
});
