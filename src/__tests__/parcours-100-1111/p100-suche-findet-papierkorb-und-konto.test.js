// (vert depuis A.l-zero 11.11.2026, ex-.rouge) la recherche (Ctrl K) ne trouve ni « Papierkorb », ni « Einstellungen », ni « Profil » / « Passwort » — à verdir par la correction dans src/lib/globalSuche.js:146-151 (mots-clés par écran)
//
// PARCOURS 100 (11.11.2026, Administrator, recherche). Mesuré à l'écran :
// « Papierkorb », « Einstellungen », « Profil » → « Nichts gefunden. ».
// Le Papierkorb n'a pas d'entrée de menu (il vit sous Personal › Dokumente,
// VerwaltungBereich.jsx:3111) et « Mein Konto » se présente comme « Dein
// Konto, Passwort und Einstellungen » sans que la loupe connaisse ces mots :
// elle ne lit que le libellé et le groupe du menu (globalSuche.js:148).
// Correction : une table pure `SCHIRM_STICHWORTE = { dokumente: ["Papierkorb",
// "gelöscht", "wiederherstellen"], konto: ["Profil", "Einstellungen",
// "Passwort", "Benachrichtigungen"] }` ajoutée à `hay` (ligne 148). Le verrou
// `allow` (ligne 147) reste : un profil sans l'écran ne le voit pas.
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";

const SCHIRME = [
  { view: "dokumente", label: "Dokumente & Befähigungen", gruppe: "PERSONAL" },
  { view: "konto", label: "Mein Konto", gruppe: "TEAM" },
  { view: "verlauf", label: "Verlauf", gruppe: "PROTOKOLL" },
];
const suche = (q, allow = ["dokumente", "konto", "verlauf"]) => sucheAlles(q, { schirme: SCHIRME, allow }).map((t) => t.view);

describe("P100-10 · la loupe connaît le Papierkorb et les réglages", () => {
  it("« Papierkorb » → l'écran Dokumente (où il vit)", () => { expect(suche("Papierkorb")).toContain("dokumente"); });
  it("« Einstellungen », « Profil », « Passwort » → Mein Konto", () => {
    for (const q of ["Einstellungen", "Profil", "Passwort"]) expect(suche(q), q).toContain("konto");
  });
  it("le verrou tient : sans l'écran dans `allow`, rien", () => { expect(suche("Papierkorb", ["konto"])).not.toContain("dokumente"); });
  it("garde : « Verlauf » se trouve déjà (inchangé)", () => { expect(suche("Verlauf")).toContain("verlauf"); });
});
