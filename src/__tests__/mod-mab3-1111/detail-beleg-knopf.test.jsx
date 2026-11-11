// MOD-MAB3 9 (n° 10 et 11) · deux gestes qui ne menaient nulle part.
// n° 10 : « Beleg senden » figurait au pied de CHAQUE détail ; sans Beleg ouvert il ouvrait « Zu dieser Anfrage ist kein Beleg offen. ».
//         Le bouton suit maintenant belegModus (la règle même de la feuille) : présent si elle a quelque chose à offrir.
// n° 11 : les lignes du Verlauf du Konto portaient un chevron « › » sans être cliquables.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TankBlattDetail from "../../modules/maB3/TankBlattDetail.jsx";
import TankBlattKonto from "../../modules/maB3/TankBlattKonto.jsx";
import { belegModus } from "../../modules/maB3/tankBeleg.js";

const basis = { id: "a1", status: "angenommen", besonderheit: true, besonderheitGrund: "Werkstatt", betragFreigegeben: 40, createdAt: "2026-11-02T08:00:00Z" };
const tx = { id: "t1", betrag: 40, gesendetAm: "2026-10-20T08:00:00Z" };
const knopf = (a) => /data-a="tkBeleg"/.test(renderToStaticMarkup(<TankBlattDetail anfrage={a} />));

describe("Detail : « Beleg senden » nur, wenn ein Beleg offen ist", () => {
  it("der Knopf folgt belegModus, Fall für Fall", () => {
    const faelle = [
      { ...basis, status: "eingereicht", betragFreigegeben: null },                           // noch kein Geld
      { ...basis },                                                                            // freigegeben, noch nicht gesendet
      { ...basis, transaktion: tx, beleg: { status: "fehlt" } },                               // Beleg fehlt
      { ...basis, transaktion: tx, beleg: { status: "eingereicht", belegBetrag: 38 } },        // nachreichen möglich
      { ...basis, status: "abgeschlossen", transaktion: tx, beleg: { status: "akzeptiert", belegBetrag: 40 } },
      { ...basis, status: "abgelehnt", betragFreigegeben: null, ablehnungsgrund: "doppelt" },
    ];
    expect(faelle.map((a) => belegModus(a))).toEqual([null, null, "einreichen", "nachreichen", null, null]);
    expect(faelle.map(knopf)).toEqual([false, false, true, true, false, false]);
  });
  it("« Nachrichten zum Tankbeleg » bleibt immer", () => {
    expect(renderToStaticMarkup(<TankBlattDetail anfrage={{ ...basis, status: "eingereicht" }} />)).toContain("Nachrichten zum Tankbeleg");
  });
});

describe("Konto : keine Pfeile auf Zeilen, die man nicht antippen kann", () => {
  it("eine Zeile des Verlaufs ist ein <div> ohne Chevron ; Betrag und Titel bleiben", () => {
    const h = renderToStaticMarkup(<TankBlattKonto saldo={-3.2} bewegungen={[{ id: "b1", grund: "tankbeleg_differenz", betrag: -3.2, createdAt: "2026-11-02T08:00:00Z" }]} />);
    expect(h).toMatch(/<div class="mx-row">/);
    expect(h).not.toContain("mx-chev");
    expect(h).toContain("Tankbeleg-Differenz");
    expect(h).toContain("−3,20");
  });
});
