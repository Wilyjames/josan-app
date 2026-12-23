// ============================================================
//  TAGESBERICHT · COCKPIT — LES CARTES DES PERSONNES (« Schnellzugriff », lot A6).
//  Une carte par personne : monogramme et bordure dans sa couleur de registre
//  (tb-farbe-<farbe>) ; sans couleur posée, une ROTATION STABLE sur REGISTERFARBEN,
//  tirée de l'identifiant (et non de la place dans la liste : trier ou filtrer ne
//  change pas la couleur d'une personne). Quote du mois, dernier jour saisi, fonctions.
//  Un clic ouvre le rapport de la personne (onPersonOeffnen). Composant PUR.
// ============================================================
/* eslint-disable react-refresh/only-export-components -- la couleur et le monogramme sont exportés pour le banc */
import { nichtAllesGeladen } from "../../../lib/planUngelesen.js"; import { tt } from "../../../i18n.js";
import { farbeFuer } from "../farben.js";

/** La couleur d'une personne : déplacée dans ../farben.js (module non-composant, lu aussi par
 *  Teamkalender et Lesen sous `tagesbericht:design`) ; réexportée ici pour les lecteurs d'hier. */
export { farbeFuer };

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
export default function PersonenKarten({ personen = [], monatLabel = "", onPersonOeffnen, variante = null }) {
  // Une carte ouvre un profil : une entrée sans `profil_id` n'en est pas une (ni clé, ni cible) ; la liste
  // qui n'en garde aucune montre l'état vide de la maison.
  const liste = (Array.isArray(personen) ? personen : []).filter((p) => p && p.profil_id != null && p.profil_id !== "");
  if (variante === "design") return <KartenDesign liste={liste} onPersonOeffnen={onPersonOeffnen} />;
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

/** M8 design3c (clé tagesbericht:design, posée par TeamCockpit) : une grille régulière (3 au plus par rangée), sans
 *  trait de couleur ; le nom sur UNE ligne (ellipse + title) ; la quote en chiffre et fine barre NEUTRE (n° 10) ; le mois
 *  dans l'en-tête de section, plus dans chaque carte ; 0 % et « noch nie » en pastille warn ; avatar en teinte douce. */
function KartenDesign({ liste, onPersonOeffnen }) {
  if (!liste.length) return <p className="tb-cp-leer">{tt("Keine Personen im Zeitraum.")}</p>;
  return (
    <div className="tb-personen tb-cp-personen">
      {liste.map((p) => {
        const farbe = farbeFuer(p.profil_id, p.farbe);
        const name = p.name == null || p.name === "" ? tt("Person") : p.name;
        const q = typeof p.quote === "number" && Number.isFinite(p.quote) ? p.quote : null;
        const ungelesen = !q && nichtAllesGeladen(); const quote = ungelesen || p.quoteText == null || p.quoteText === "" ? "—" : p.quoteText;
        const funk = p.funktionen && p.funktionen.length ? p.funktionen.join(" · ") : tt("Keine Funktion");
        return (
          <button key={p.profil_id} type="button" className={"tb-person-karte tb-cp-person tb-farbe-" + farbe} data-person={p.profil_id}
            aria-label={tt("Tagesbericht öffnen") + ": " + name} onClick={() => { if (onPersonOeffnen) onPersonOeffnen(p.profil_id); }}>
            <span className={"tb-monogramm tb-cp-mono tb-farbe-" + farbe} aria-hidden="true">{monogramm(p.name)}</span>
            <span className="tb-cp-person-text">
              <span className="tb-person-name">{name}</span>
              <span className="tb-cp-funktionen">{funk}</span>
            </span>
            <span className="tb-cp-person-quote">
              {q === 0 && !ungelesen ? <span className="tb-d3-pastille" data-ton="warn">{quote}</span> : <span className="tb-person-quote">{quote}</span>}
            </span>
            <span className="tb-cp-balken" aria-hidden="true"><span style={{ width: (q === null ? 0 : Math.round(q * 1000) / 10) + "%" }} /></span>
            <span className="tb-cp-zuletzt">
              {ungelesen ? tt("nicht gelesen") : p.nie ? <span className="tb-d3-pastille" data-ton="warn">{tt("Noch nie erfasst")}</span>
                : <>{tt("Zuletzt erfasst")} <span className="tb-cp-datum">{p.letzterTagText == null || p.letzterTagText === "" ? tt("noch nie") : p.letzterTagText}</span></>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
