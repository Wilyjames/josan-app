// ROUGE VOULU : le Teamleiter (sans droit d'écriture « Kraftstoff ») voit « 🔔 Erinnern » actif dans
// Belege & Konten ; au clic : « Keine Berechtigung … » — à verdir par la correction dans
// src/modules/kraftstoff/components/LeitstandBelege.jsx (TransaktionsKarte, bouton data-anker="kraftstoff.beleg-erinnern").
//
// Joué (parcours 013, 11.11.2026, build local + PGlite) : Kraftstoff › Belege & Geld › Belege & Konten,
// carte « FREIGEGEBEN — BELEG NOCH NICHT DA » : le bouton est offert ; le clic rend le toast
// « Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Kraftstoff“ nicht schreiben ». Le même
// geste dans l'onglet « Anfragen » est caché et dit pourquoi (LeitstandAnfragen.jsx:513-515).
// Règle de la maison : « kein sichtbarer Menüpunkt ohne Recht » — l'écran n'offre pas ce que la porte refuse.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LeitstandBelege from "../../modules/kraftstoff/components/LeitstandBelege.jsx";
import { darfSchreiben } from "../../lib/roles.js";
import { freigegebenOhneBeleg, ltVon } from "./p013-welt.js";

const html = (drole) => renderToStaticMarkup(<LeitstandBelege lt={ltVon([freigegebenOhneBeleg()])} wer="Bank" toast={() => {}} drole={drole} />);

describe("parcours 013 · F2 — « Erinnern » n'est offert qu'à qui peut écrire Kraftstoff", () => {
  it("préalable : le Teamleiter n'a pas l'écriture « kraftstoff », le Kraftstoff-Manager l'a", () => {
    expect(darfSchreiben("kraftstoff", "teamleiter", null)).toBe(false);
    expect(darfSchreiben("kraftstoff", "kraftstoff", null)).toBe(true);
  });
  it("Kraftstoff-Manager : la carte « Beleg noch nicht da » porte « Erinnern »", () => {
    expect(html("kraftstoff")).toContain('data-anker="kraftstoff.beleg-erinnern"');
  });
  it("Teamleiter : pas de bouton « Erinnern » (aujourd'hui il est offert, puis refusé au clic)", () => {
    expect(html("teamleiter")).not.toContain('data-anker="kraftstoff.beleg-erinnern"');
  });
});
