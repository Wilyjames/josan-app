// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/mechanismen.js — les 4 anciens mécanismes de distribution (concept §9, ch. 10 « un seul
//  moteur »), marqués tant qu'ils existent. PUR : l'état des clés est donné (`karte` = la carte read_from ; null = pas lue).
//  Ce que fait le code (etape8/schalter.js, n1_netz_traeger_verteilung) :
//   · Kompass, bande, « Meine Schritte » : catalogue seul si katalog_verteilung ET alt_rueckbau sont « an » ; catalogue EN PLUS
//     de l'ancien chemin si katalog_verteilung seule ; sinon l'ancien chemin ;
//   · moteur des Abläufe : il part toujours de la Funktion ; sous eine_verteilung il lit la règle des profils : « teilweise ».
//  Les 4 faits protégés (Lohn, Abwesenheit) gardent leur propre chemin, voulu : dit.
// ============================================================
import { NICHT_GELESEN } from "./daten.js";

export const SCHLUESSEL = Object.freeze({ katalog: "zwilling:katalog_verteilung_1213", rueckbau: "zwilling:alt_rueckbau_1213", eine: "zwilling:eine_verteilung_1213" });
const LISTE = Object.freeze([
  { id: "kompass", label: "Kompass", was: "Die Liste der Entscheidungen jedes Profils." },
  { id: "band", label: "Josan denkt mit", was: "Die Bande oben auf jedem Fenster." },
  { id: "schritte", label: "Meine Schritte", was: "Die Schritte der Abläufe im Tagesbericht." },
  { id: "motor", label: "Motor der Abläufe", was: "Bringt jeden Schritt zum Träger der Funktion." },
]);
const WORT = Object.freeze({ abgeloest: "liest nur noch den Katalog", teilweise: "liest den Katalog, der alte Weg gilt noch mit", alt: "verteilt noch nach eigener Regel", nicht_gelesen: NICHT_GELESEN });

export function mechanismen(karte) {
  const an = karte && typeof karte === "object" ? (k) => karte[k] === "an" : null;
  const zustand = (id) => (!an ? "nicht_gelesen" : id === "motor" ? (an(SCHLUESSEL.eine) && an(SCHLUESSEL.katalog) ? "teilweise" : "alt")
    : an(SCHLUESSEL.katalog) && an(SCHLUESSEL.rueckbau) ? "abgeloest" : an(SCHLUESSEL.katalog) ? "teilweise" : "alt");
  const liste = LISTE.map((m) => { const z = zustand(m.id); return { ...m, zustand: z, zustandText: m.id === "motor" && z === "teilweise" ? "beginnt bei der Funktion und liest dann die Regel der Profile" : WORT[z], alt: z === "alt" || z === "teilweise" }; });
  const noch = an ? liste.filter((x) => x.alt).length : null;
  return { liste, noch, satz: noch == null ? `Der Stand der Verteilung ist ${NICHT_GELESEN}.` : noch === 0 ? "Eine Tabelle verteilt alles." : `${noch} von 4 alten Wegen ${noch === 1 ? "ist" : "sind"} noch da.`,
    ausnahme: "Lohn und Abwesenheit gehen absichtlich nur an die Profile, die das Fenster öffnen dürfen." };
}
