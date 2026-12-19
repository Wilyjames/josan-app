// ============================================================
//  V2 · ANSCHLUSS · DomaenenZeilen1219.jsx (K-R5) — clé concept:v2_domaenen_alle_1219 AN : sous le bandeau des sources,
//  une ligne par domaine (Personal, Fahrzeug, Unterkunft, Material, Büro) : ce que la V2 a jugé, et la réponse V1 à côté.
//  Monté par QuellenBand.jsx (une ligne complétée), qui lui passe les lignes déjà calculées (domaenenUebersicht, après le
//  contrôle du droit « Plan » du bandeau) : ce fichier ne lit pas le calcul. AUS : jamais monté. Aucun id, aucun montant.
// ============================================================
import { tt } from "../../../i18n.js";

export function DomaenenZeilen({ zeilen }) {
  if (!Array.isArray(zeilen)) return <p className="v2e-leise" data-v2-domaenen="" data-gelesen="nein">{tt("Bereiche: nicht gelesen")}</p>;
  return (
    <div data-v2-domaenen="" data-gelesen="ja" aria-label={tt("Bereiche")}>
      {zeilen.map((r) => (
        <p key={r.domaene} className="v2e-leise" data-domaene={r.domaene} data-gelesen={r.gelesen ? "ja" : "nein"}>
          <b>{tt(r.name)}</b> · <span data-v2-v2="">{tt(r.v2)}</span> · <span data-v2-v1="">{tt(r.v1)}</span>
        </p>
      ))}
    </div>
  );
}
