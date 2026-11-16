// mod-mateam 5 — trois écrans qui ne disaient rien (ou faux) :
//  ① un groupe en cours de lecture rendait un écran BLANC, sans « Zurück » (au téléphone : tout l'onglet Team vide tant que
//     le réseau traîne) ; ② un groupe Projekt où le Mitarbeiter ne peut pas écrire disait « Nur lesen · Unterweisung » ;
//  ③ « Gesendet » sans aucun envoi était une page vide sous son en-tête.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MaTeamUnterSchirm, { LADEFEHLER } from "../../modules/maTeamB2/MaTeamUnterSchirm.jsx";
import TeamGruppe from "../../modules/maTeamB2/TeamGruppe.jsx";
import { maGruppeAnsicht } from "../../modules/maTeamB2/maGruppeAnsicht.js";
import TeamGesendet from "../../modules/maTeamB1/TeamGesendet.jsx";

const nie = { lesen: () => new Promise(() => {}), zitate: () => new Promise(() => {}) };
const G = { id: "g1", name: "Projekt Brücke", verwalter: false, mitglieder: [{ id: "a", name: "MA-13", ich: true }], nachrichten: [] };

describe("mod-mateam 5 · états muets", () => {
  it("① le groupe se lit encore : l'en-tête, « Zurück » et « Gruppe wird geladen … » — pas un écran blanc, pas l'erreur", () => {
    const h = renderToStaticMarkup(<MaTeamUnterSchirm art="gruppe" id="g1" server={nie} onZurueck={() => {}} />);
    expect(h).toContain('data-anker="team.ma.gruppe.laedt"');
    expect(h).toContain('aria-label="Zurück"');
    expect(h).toContain("Gruppe wird geladen …");
    expect(h).not.toContain(LADEFEHLER);
  });
  it("② groupe Projekt sans droit d'écrire : « Nur lesen », sans le mot « Unterweisung » ; en Unterweisung le mot reste", () => {
    const h = renderToStaticMarkup(<TeamGruppe ansicht={maGruppeAnsicht({ ...G, typ: "projekt" })} />);
    expect(h).toContain('class="mx-ro"');
    expect(h).not.toContain("Unterweisung");
    expect(h).toContain("Nur lesen · hier schreibt die Gruppenverwaltung");
    expect(renderToStaticMarkup(<TeamGruppe ansicht={maGruppeAnsicht({ ...G, typ: "unterweisung" })} />)).toContain("Nur lesen · Unterweisung");
  });
  it("③ Gesendet sans envoi : un mot, pas une page vide ; avec un envoi le mot disparaît", () => {
    const leer = renderToStaticMarkup(<TeamGesendet gruppen={[]} />);
    expect(leer).toContain('data-anker="ma-team-b1.gesendet-leer"');
    expect(leer).toContain("Noch nichts gesendet");
    const eins = [{ label: "Verwaltung", kurz: "VE", farbe: "var(--x)", eintraege: [{ id: "a1", titel: "Urlaub", an: "An Verwaltung", schritte: ["Gesendet", "In Prüfung", "Entschieden"], st: 0 }] }];
    expect(renderToStaticMarkup(<TeamGesendet gruppen={eins} />)).not.toContain("gesendet-leer");
  });
});
