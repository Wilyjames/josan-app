// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : la tuile « Stellvertretend bestätigt » de la Personalakte compte aussi les REFUS saisis par procuration (une seule réponse « abgelehnt » par téléphone → « Stellvertretend bestätigt 1 ») — à verdir par la correction dans src/modules/verwaltung/components/BestaetigungenTab.jsx (l. 81)
// ============================================================
//  PARCOURS 042 (Verwaltung) — 11.11.2026. VU À L'ÉCRAN (390×844) : Personal ›
//  Bestätigungen › Fabian … : deux lignes, l'une « bestätigt · 📱 App » (le
//  salarié lui-même), l'autre « abgelehnt · ☎ Telefon · 🖊 Disponent Bank ·
//  in Vertretung ». La tuile dit « STELLVERTRETEND BESTÄTIGT 1 » : personne
//  n'a confirmé à sa place, on a REFUSÉ à sa place. Le chiffre est faux par
//  rapport à son libellé, dans le document qu'on vient lire quand la
//  Schicht est contestée.
//
//  CAUSE : BestaetigungenTab.jsx l. 81, `zeilen.filter((z) => z.stellvertretend)`
//  ne regarde pas l'état.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BestaetigungenTab from "../../modules/verwaltung/components/BestaetigungenTab.jsx";
import { NAME, woche, montag, schichtKey, vertretung } from "./p042-welt.js";

const zahl = (html) => Number((/data-testid="bestaetigungen-vertreten"[^>]*>(\d+)</.exec(html) || [])[1]);

function render(eintraege) {
  const w = woche();
  const sk = schichtKey(montag(w));
  const conf2 = { [`${w.tag}_${NAME.toLowerCase()}`]: { ts: "2026-11-09T06:00:00.000Z", schichten: { [sk]: eintraege } } };
  return renderToStaticMarkup(<BestaetigungenTab mitarbeiter={[{ id: "p042", name: NAME }]} maId="p042"
    weeks={[w]} conf2={conf2} rueck={[]} />);
}

describe("Parcours 042 · ③ « Stellvertretend bestätigt » ne compte que des confirmations", () => {
  it("un refus saisi par procuration n'est pas une confirmation par procuration", () => {
    expect(zahl(render(vertretung("abgelehnt"))), "tuile « Stellvertretend bestätigt »").toBe(0);
  });
  it("témoin (vert aujourd'hui) : une confirmation par procuration compte 1", () => {
    expect(zahl(render(vertretung("bestaetigt")))).toBe(1);
  });
});
