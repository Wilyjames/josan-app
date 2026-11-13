// ============================================================
//  12.11.2026 · SUITE JOSAN ASSISTANT G6 · G7 — SOUS LA RÉPONSE.
//  Monté par AssistentFrage seulement quand `josan.dimensionen` = « ein »
//  (dimensionen.js) et que la réponse nomme un objet que le profil a le droit
//  de lire (la porte du plan, celle de « Tageslage »).
//   · G6 : « Aus Erfahrung » — la leçon qui VAUT pour cette Baustelle, avec le
//     chemin vers la leçon. Les leçons sont lues comme la Lage les lit
//     (`useErfahrungLageQuellen`), ou injectées (`lehren`, bancs).
//   · G7 : le bouton « Verbunden » de CH5 sur l'objet (sa propre clé,
//     `smart.verbunden_alle`, décide s'il paraît).
//  Rien ne s'écrit ici.
// ============================================================
import { tt } from "../../../i18n.js";
import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx";
import { useErfahrungLageQuellen } from "../../erfahrung/hooks.js";
import { lektionenFuerLage } from "../../erfahrung/lageQuellen.js";
import { kundeDerBaustelle } from "../../erfahrung/verbundenLehren.js";
import { antwortObjekt, darfObjektLesen, verbundenWelt, lehrenZurAntwort } from "../dimensionen.js";

/** Le rendu des leçons citées. Exporté pour le banc. */
export function LehreZitat({ lehren, onGehZu = null }) {
  const liste = lehrenZurAntwort(lehren);
  if (!liste || !liste.length) return null;
  return (
    <aside className="ja-hinweise ja-erfahrung" data-anker="assistent.erfahrung">
      <h4 className="ja-hinweise-t">{tt("Aus Erfahrung")}</h4>
      {liste.map((l) => (
        <p key={l.id || l.text} className="ja-hinweis" data-anker="assistent.erfahrung.lehre" data-lehre={l.id || ""}>
          {l.text}
          {onGehZu && l.ziel && l.ziel.view ? (
            <>{" "}<button type="button" className="ja-chip" data-anker="assistent.erfahrung.oeffnen"
              onClick={() => onGehZu({ view: l.ziel.view, anker: l.ziel.anker || null })}>{tt("Zur Lehre")}</button></>
          ) : null}
        </p>
      ))}
    </aside>
  );
}

/** Les leçons lues par la requête de la Lage (même clé de cache). */
function LehreAusSpeicher({ baustelle, onGehZu }) {
  const { lektionen } = useErfahrungLageQuellen({ baustellen: [baustelle] });
  return <LehreZitat lehren={lektionen} onGehZu={onGehZu} />;
}

/**
 *  @param eintrag  l'entrée du fil (`e` = la lecture du Faktenraum, `f` = la réponse).
 *  @param kontext  `{ drole, person, … }` de l'hôte.
 *  @param welt     le monde de l'assistant (`{ data:{weeks, stammdaten}, antraege, … }`).
 *  @param fileWelt le monde de la file (facultatif).
 *  @param lehren   la liste brute du magasin (banc) ; absente : la requête de la Lage.
 */
export default function AntwortDimensionen({ eintrag, kontext = null, welt = null, fileWelt = null, lehren = undefined, onGehZu = null }) {
  if (!eintrag || !eintrag.f || eintrag.f.art !== "antwort") return null;
  const objekt = antwortObjekt(eintrag.e);
  if (!objekt || !darfObjektLesen(kontext)) return null;
  const weeks = welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null;
  const baustelle = objekt.art === "baustelle" ? { name: objekt.name, kunde: kundeDerBaustelle(weeks, objekt.name) || "" } : null;
  return (
    <div className="ja-dimensionen" data-anker="assistent.dimensionen" data-objekt={objekt.art} style={{ display: "flex", flexDirection: "column", gap: "var(--sp-2)" }}>
      {baustelle ? (lehren !== undefined
        ? <LehreZitat lehren={lektionenFuerLage(lehren, { baustellen: [baustelle] })} onGehZu={onGehZu} />
        : <LehreAusSpeicher baustelle={baustelle} onGehZu={onGehZu} />) : null}
      <VerbundenKnopf objekt={objekt} welt={verbundenWelt(welt, fileWelt)} profil={(kontext && kontext.drole) || ""}
        onGehZu={onGehZu ? (z) => onGehZu(z) : null} />
    </div>
  );
}
