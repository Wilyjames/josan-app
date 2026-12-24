// A1 · 24.12.2026 — LE PROCHAIN PAS, TOUJOURS SOUS LES YEUX (clé ketten:naechster_schritt_1224, AUS).
// Joué à 05:32 avec une Schicht à 06:00 : après chaque geste, le pas suivant était deux ou trois écrans plus haut ou plus bas ; et la dernière étape
// attendait « Kundenregel geprüft », que rien dans l'app ne peut remplir : le dossier ne se fermait jamais. Pur ; la carte : components/NaechsterSchritt1224.jsx.
import { schalterAn } from "../../lib/schalterKarte.js";
import { weiterLage } from "./weiter1223.js";

export const NAECHSTER = "ketten:naechster_schritt_1224";
export const naechsterAn = () => { try { return schalterAn(NAECHSTER) === true; } catch { return false; } };

/** L'étape « wenn eine Regel sie verlangt » : aucune règle n'est écrite dans la maison, la personne répond à chaque fois. */
export const KUNDE = "kundeninformation", KUNDE_FRAGE = "Muss der Kunde informiert werden?", KUNDE_JA = "Ja, Aufgabe anlegen", KUNDE_NEIN = "Nein, nicht nötig";

/** Ce qui manque encore quand toutes les étapes sont faites, en mots ; vide : rien. */
const WARTET = {
  bestaetigung_anfordern: (n) => `${n || "Der Ersatz"} hat noch nicht bestätigt.`,
  unterkunft_fahrt: () => "Unterkunft und Fahrgemeinschaft haben ihre Aufgabe noch nicht erledigt.",
  [KUNDE]: () => "Die Aufgabe für die Kundeninformation ist noch nicht erledigt.",
};

/** → null (rien à montrer) · { art: "wahl" } · { art: "tun"|"frage"|"wiederholen", schritt, stand } · { art: "wartet", saetze } · { art: "fertig" } */
export function naechsterSchritt({ ersatz = "", kette = null, schritte = [], kernJa = false, dossier = null } = {}) {
  if (!ersatz || !kette || kette.abgebrochen || !schritte.length) return null;
  const w = weiterLage({ ersatz, kette, schritte, kernJa });
  if (w && w.art === "gewaehlt") return { art: "wahl" };
  if (w) {
    const stand = (kette.schritte || []).find((x) => x && x.code === w.code) || {};
    return { art: w.code === KUNDE ? "frage" : w.text === "fehlgeschlagen" ? "wiederholen" : "tun", schritt: schritte.find((x) => x.code === w.code), stand };
  }
  const a = dossier && dossier.abschluss; if (!a) return null;
  if (a.fertig) return { art: "fertig" };
  const saetze = [...a.offen, ...a.ungelesen].map((c) => WARTET[c] && WARTET[c](ersatz)).filter(Boolean);
  return saetze.length ? { art: "wartet", saetze } : null;
}
