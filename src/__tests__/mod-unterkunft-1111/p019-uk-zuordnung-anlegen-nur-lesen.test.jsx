// P019 (corrigée par rev-unterkunft) : « + Neue Zuordnung … Anlegen » offert au Teamleiter (lecture seule en Unterkunft), refusé (deux fois) après saisie — à verdir par la correction dans src/modules/unterkunft/components/UnterkunftZuordnungen.jsx
// ============================================================
//  PARCOURS 019 (11.11.2026) · Teamleiter · Unterkunft › Baustellen.
//
//  Le droit `unterkunft` (roles.js, SCHREIB_BEREICHE) ne contient pas le
//  Teamleiter (ordre du 24.10 : « il peut voir sans écrire »). Le composant le
//  sait (`darfIchSchreiben`, l.33) et cache tous ses boutons… sauf le
//  formulaire « Neue Zuordnung » (l.324-351), monté sans condition. Joué :
//  Anlegen → « Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich
//  „Unterkunft“ nicht schreiben » deux fois, la saisie est perdue.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import UnterkunftZuordnungen from "../../modules/unterkunft/components/UnterkunftZuordnungen.jsx";

const rendre = (drole) => renderToStaticMarkup(
  <UnterkunftZuordnungen drole={drole} baustellen={["BÜ Erfunden"]} unterkuenfte={[]} zuordnungen={[]} toast={() => {}} />);

describe("parcours 019 · Neue Zuordnung n'est offert qu'à qui écrit l'Unterkunft", () => {
  it("Teamleiter : pas de formulaire « Anlegen »", () => {
    expect(rendre("teamleiter")).not.toContain('data-anker="unterkunft-zuordnung-anlegen"');
  });
  it("témoin : la Verwaltung garde le formulaire", () => {
    expect(rendre("verwaltung")).toContain('data-anker="unterkunft-zuordnung-anlegen"');
  });
});
