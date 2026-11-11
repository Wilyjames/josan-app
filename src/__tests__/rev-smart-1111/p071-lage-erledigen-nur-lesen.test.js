// REPRIS DU PARCOURS 071 (rev-smart, vert) : la Lage d'un profil en LECTURE (QM) lui ordonne « Bestätigungen nachfassen » et « Anträge entscheiden », gestes qu'il n'a pas (l'écran Bestätigungen ne lui offre que des boutons grisés) — à verdir par la correction dans src/lib/smart/startTag.js:110-133 (dispoErledigen) et l'appel App.jsx:5683
//
// Parcours 071 (QM, 11.11.2026), mesuré dans l'app locale : Lage › Jetzt erledigen
// « Bestätigungen nachfassen · 5 Leute · KW 42 · 0/7 bestätigt » ; la porte mène à
// Kommunikation › Bestätigungen où le QM n'a que « 💬 Rückmeldung erfassen » désactivé
// (et aucune action « nachfassen » : son droit `nachfassen` vaut pour la QM-Übersicht et
// le Leitstand Kraftstoff, pas pour les confirmations). Règle du propriétaire (roles.js
// l.534) : « QM sieht ALLE Menüs, aber nur lesen ».
// Cause : dispoErledigen ne filtre que par la VUE (`erlaubt` = vues lisibles), jamais
// par le droit d'agir ; le verbe est toujours impératif.
// Correction proposée : un paramètre `handeln` (liste des vues où le profil agit ;
// absent = comme aujourd'hui, pour ne casser aucun appel) ; pour une vue lisible mais
// hors `handeln`, la ligne reste (le nombre est utile au QM) avec un verbe constatif :
// « Offene Bestätigungen », « Offene Anträge », sans changer zahl/teile/meter.
// À l'appel (App.jsx:5683, remplacement à ligne constante) : handeln = les vues où
// darfSchreiben(...) est vrai pour drole.
import { describe, it, expect } from "vitest";
import { dispoErledigen } from "../../lib/smart/startTag.js";

const bestaetigung = { wocheTag: "KW 42", leute: 5, schichten: 7, abgelehnt: 0, ueberfaellig: 0, gesamt: 7, bestaetigt: 0, rueckmeldungen: 0 };

describe("Parcours 071 · « Jetzt erledigen » ne commande pas un geste que le profil n'a pas", () => {
  it("sans `handeln` : rien ne change (profils qui agissent, appels existants)", () => {
    const z = dispoErledigen({ bestaetigung, antraegeOffen: 2, erlaubt: ["unbest", "antr"] });
    expect(z.map((r) => r.verb)).toEqual(["Bestätigungen nachfassen", "Anträge entscheiden"]);
  });
  it("QM (lit unbest et antr, n'y agit pas) : les lignes restent, sans verbe d'ordre", () => {
    const z = dispoErledigen({ bestaetigung, antraegeOffen: 2, erlaubt: ["unbest", "antr"], handeln: [] });
    expect(z.map((r) => r.id)).toEqual(["bestaetigung", "antr"]);
    expect(z.find((r) => r.id === "bestaetigung").zahl).toBe(7);
    for (const r of z) expect(r.verb).not.toMatch(/nachfassen|entscheiden|einholen|beantworten/);
  });
});
