// ============================================================
//  TAGESBERICHT · COCKPIT — LES CARTES DES PERSONNES (« Schnellzugriff », lot A6).
//  Une carte par personne : monogramme et bordure dans sa couleur de registre
//  (tb-farbe-<farbe>) ; sans couleur posée, une ROTATION STABLE sur REGISTERFARBEN,
//  tirée de l'identifiant (et non de la place dans la liste : trier ou filtrer ne
//  change pas la couleur d'une personne). Quote du mois, dernier jour saisi, fonctions.
//  Un clic ouvre le rapport de la personne (onPersonOeffnen). Composant PUR.
// ============================================================
/* eslint-disable react-refresh/only-export-components -- la couleur et le monogramme sont exportés pour le banc */
import { tt } from "../../../i18n.js";
import { REGISTERFARBEN } from "../konstanten.js";

const FARB_KEYS = REGISTERFARBEN.map((f) => f.key);

/** La couleur d'une personne : la sienne si elle est connue, sinon une couleur
 *  de registre tirée de son identifiant (toujours la même pour le même id). */
export function farbeFuer(profilId, farbe) {
  if (farbe && FARB_KEYS.includes(farbe)) return farbe;
  const s = String(profilId || "");
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return FARB_KEYS[h % FARB_KEYS.length];
}

/** Deux lettres : prénom et nom (« Anna Arndt » → « AA ») ; d'une adresse,
 *  les morceaux avant l'arobase (« ben.bauer@… » → « BB »). */
export function monogramm(name) {
  const roh = String(name || "").trim();
  const basis = roh.includes("@") ? roh.split("@")[0] : roh;
  const teile = basis.split(/[\s._-]+/).filter(Boolean);
  if (!teile.length) return "?";
  const a = teile[0][0] || "";
  const b = teile.length > 1 ? teile[teile.length - 1][0] : (teile[0][1] || "");
  return (a + b).toUpperCase();
}

/**
 * @param {{ personen: { profil_id:string, name:string, farbe?:string|null, quoteText:string,
 *           letzterTagText:string, funktionen:string[] }[],
 *           monatLabel?: string, onPersonOeffnen?: (profil_id:string)=>void }} props
 */
export default function PersonenKarten({ personen = [], monatLabel = "", onPersonOeffnen }) {
  // Une carte ouvre un profil : une entrée sans `profil_id` n'en est pas une (ni clé, ni cible) ; la liste
  // qui n'en garde aucune montre l'état vide de la maison.
  const liste = (Array.isArray(personen) ? personen : []).filter((p) => p && p.profil_id != null && p.profil_id !== "");
  if (!liste.length) return <p className="tb-hinweis">{tt("Keine Personen im Zeitraum.")}</p>;
  return (
    <div className="tb-personen">
      {liste.map((p) => {
        const farbe = farbeFuer(p.profil_id, p.farbe);
        const name = p.name == null || p.name === "" ? tt("Person") : p.name;
        return (
          <button
            key={p.profil_id}
            type="button"
            className={"tb-person-karte tb-farbe-" + farbe}
            data-person={p.profil_id}
            aria-label={tt("Tagesbericht öffnen") + ": " + name}
            onClick={() => { if (onPersonOeffnen) onPersonOeffnen(p.profil_id); }}
          >
            <span className={"tb-monogramm tb-farbe-" + farbe} aria-hidden="true">{monogramm(p.name)}</span>
            <span className="tb-person-name">{name}</span>
            <span className="tb-person-quote">
              {p.quoteText == null || p.quoteText === "" ? "—" : p.quoteText}{monatLabel ? " · " + monatLabel : ""}
            </span>
            <span className="tb-hinweis">{tt("Zuletzt erfasst")}: {p.letzterTagText == null || p.letzterTagText === "" ? tt("noch nie") : p.letzterTagText}</span>
            <span className="tb-hinweis">
              {p.funktionen && p.funktionen.length ? p.funktionen.join(" · ") : tt("Keine Funktion")}
            </span>
          </button>
        );
      })}
    </div>
  );
}
