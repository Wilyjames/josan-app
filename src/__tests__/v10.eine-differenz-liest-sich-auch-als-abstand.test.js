// ============================================================
//  V10 · UNE DIFFÉRENCE SE LIT AUSSI COMME UN ÉCART.
//
//  12.09.2026, ordre de le propriétaire : « repare deja toi meme ces erreur..rend les
//  vert ».
//
//  CE QUE LA MESURE A TROUVÉ. Au rejeu du 28.09, le Beleg nr 10 de M11 rendait
//  BLOCKED « déjà géprüft, mais la différence 35,00 € ne se relit nulle part ».
//  La carte, citée dans le verdict lui-même, disait :
//
//     « M11 Sarah Collins 🛠 VT2609-B03 Karlsruhe … Freigegeben: 335,00 €
//       Gesendet: 335,00 € 🧾 Beleg: 300,00 € ✓ geprüft · 06:00 »
//
//  335 − 300 = 35. L'écart EST la différence. La recette, elle, cherchait la
//  chaîne « −35,00 € », une forme que l'app n'écrit jamais sur cet écran.
//
//  ET LA SECONDE MOITIÉ DE LA LEÇON. Le jour même, un montant négatif existait
//  bien, dans le compte du Mitarbeiter. Le lendemain, le Lohn a confirmé la
//  retenue : la ligne est devenue « ✓ ABGEZOGEN », et le négatif a disparu. Un
//  fait qui a suivi son cours ne se relit plus dans la forme qu'il avait au
//  premier jour — et une campagne qui rejoue un jour passé lit forcément un
//  monde qui a avancé.
//
//  CE QUE CE BANC TIENT. Que l'écart se lise sur la carte, quelle que soit
//  l'écriture des montants, et qu'il refuse de conclure quand la carte ne porte
//  pas les deux.
// ============================================================
import { describe, it, expect } from "vitest";
import { differenzAusKarte } from "../../scripts/v10/schirm/proben/rz-ks-beleg-pruefen.schirm.mjs";

const CARTE_M11 = "M11 Sarah Collins 🛠 VT2609-B03 Karlsruhe 26.09.2026 06:00 Vorschlag: 0,00 € "
  + "Freigegeben: 335,00 € Gesendet: 335,00 € 🧾 Beleg: 300,00 € ✓ geprüft · 06:00 "
  + "↩ Prüfung wieder öffnen 💬 Chat zur Transaktion (0) ▾";

describe("l'écart lu sur la carte", () => {
  it("retrouve les 35 € du Beleg nr 10, sur le texte exact qui a produit le faux rouge", () => {
    expect(differenzAusKarte(CARTE_M11)).toBe(35);
  });

  it("rend zéro quand le Beleg couvre exactement ce qui a été libéré", () => {
    expect(differenzAusKarte("Freigegeben: 400,00 € Gesendet: 400,00 € 🧾 Beleg: 400,00 € ✓ geprüft")).toBe(0);
  });

  it("lit un Beleg SUPÉRIEUR comme un écart négatif, sans le confondre avec zéro", () => {
    expect(differenzAusKarte("Freigegeben: 300,00 € 🧾 Beleg: 320,00 € ✓ geprüft")).toBe(-20);
  });

  it("encaisse le séparateur de milliers, que l'app l'écrive ou non", () => {
    expect(differenzAusKarte("Freigegeben: 1.335,00 € 🧾 Beleg: 1.300,00 €")).toBe(35);
    expect(differenzAusKarte("Freigegeben: 1335,00 € 🧾 Beleg: 1300,00 €")).toBe(35);
  });

  it("encaisse l'espace insécable que met eur() devant l'euro", () => {
    const nbsp = String.fromCharCode(160), fin = String.fromCharCode(8239);
    expect(differenzAusKarte(`Freigegeben:${nbsp}335,00${nbsp}€ 🧾 Beleg:${fin}300,00${fin}€`)).toBe(35);
  });

  it("REFUSE DE CONCLURE quand la carte ne porte pas les deux montants", () => {
    expect(differenzAusKarte("Freigegeben: 335,00 € ✓ geprüft")).toBe(null);
    expect(differenzAusKarte("🧾 Beleg: 300,00 €")).toBe(null);
    expect(differenzAusKarte("")).toBe(null);
    expect(differenzAusKarte(null)).toBe(null);
  });

  it("ne prend pas « Vorschlag » ni « Gesendet » pour « Freigegeben »", () => {
    // Vorschlag vaut 0,00 € sur la carte réelle : le lire à la place de
    // Freigegeben donnerait un écart de −300 et un vert accordé à tort.
    expect(differenzAusKarte(CARTE_M11)).not.toBe(-300);
  });
});
