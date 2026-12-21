// ============================================================
//  LE FIL D'ARIANE, sous la barre du haut. (Wortlaut, clause 407, lot N2 ; clause
//  417 : 6A, « toujours visible sous le titre ».)
//
//  Il ne calcule rien : les morceaux viennent de `fadenBauen`
//  (`lib/navigation/faden.js`), qui lit le menu. Le dernier morceau est
//  l'endroit où l'on est (`aria-current="page"`) et ne se clique pas ; les
//  autres rendent leur niveau par `onTeil`. Au téléphone, la feuille de
//  style replie la liste sur le seul parent, derrière « ‹ ». Au bout de la
//  ligne, l'étoile (lot N4) retient l'endroit dans les favoris de l'appareil,
//  et « Link kopieren » (lot N1) donne son adresse.
// ============================================================
import "./navFadenCibles.css"; import { tt } from "../../i18n.js";   // W8-navfaden (M3, 12.11) : la feuille des cibles s'importe SUR CETTE LIGNE — le lecteur d'ancres du LAUF 4 (sim5-x16) cite ce fichier par numero de ligne
import { fadenEltern } from "../../lib/navigation/faden.js"; import { zentraleVon } from "../gemeinsam/zentralen.js"; import { neuUntenStil } from "../../lib/neuUnten1221.jsx";   // C2-NEU-UNTEN : css:neu_unten_1221 (AUS : null)

const wortRoh = (t) => (t.art === "gruppe" || t.art === "schirm" ? tt(t.text) : t.text); const AHN = { minWidth: "4.5em", flex: "0 99999 auto" }, ENG = { minWidth: 0 }, KURZ = { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };   // 11.11 : la rangée du téléphone (ces boutons n'existent que là) rétrécit au lieu de pousser ★ et 🔗 hors de l'écran à 360 px   // VARIANTE : le groupe interne (« SMART ») se lit sous le nom du Ressort de la barre latérale ; cible du clic et ancre inchangées

export default function NavFaden({ teile, onTeil, onLink, favorit = false, onFavorit = null, nav = null }) {
  if (!Array.isArray(teile) || teile.length < 2) return null; const schirm = teile.find((t) => t.art === "schirm"); const ressort = schirm ? zentraleVon(schirm.wert, Array.isArray(nav) ? nav : undefined) : null; const wort = (t) => (t.art === "gruppe" && ressort && ressort.titel ? tt(ressort.titel) : wortRoh(t));   // 11.11 : avec le menu FILTRÉ (`nav`), le fil nomme la Zentrale que CE profil voit (Berichte/Aufgaben vivent dans deux) ; sans lui, comme avant
  const sicht = teile.filter((t, i) => !(t.art === "gruppe" && teile[i + 1] && teile[i + 1].art === "schirm" && wort(t) === wort(teile[i + 1]))); const ohneRessort = sicht.length < teile.length; const eltern = fadenEltern(sicht);   // 13.11 (hotfix, capture du propriétaire) : une Zentrale à UN écran porte le nom de cet écran ; le fil disait « Leistungsnachweise › Leistungsnachweise » — le Ressort qui répète l'écran ne se lit pas deux fois (lignes des ancres inchangées)
  return (
    <nav className="nav-faden no-print" data-anker="nav.faden" data-ohne-ressort={ohneRessort ? "" : undefined} aria-label={tt("Brotkrumen")}>{neuUntenStil()}
      {sicht.slice(0, -2).map((t, i) => (<button key={"ahn" + t.art + i} type="button" className="nav-faden-zurueck nav-faden-ahn" data-anker={"nav.faden-" + t.art} style={AHN} onClick={() => onTeil && onTeil(t)}>{i === 0 && <span aria-hidden="true">‹</span>}<span style={KURZ}>{wort(t)}</span><span className="nav-faden-sep" aria-hidden="true">›</span></button>))}
      {eltern && (<button type="button" className="nav-faden-zurueck" data-anker="nav.faden-zurueck"
          style={ENG} onClick={() => onTeil && onTeil(eltern)}>
          {sicht.length < 3 && <span aria-hidden="true">‹</span>}<span style={KURZ}>{wort(eltern)}</span>
        </button>
      )}
      <ol className="nav-faden-liste">
        {sicht.map((t, i) => (
          <li key={t.art + i} data-art={t.art}>
            {i > 0 && <span className="nav-faden-sep" aria-hidden="true">›</span>}
            {t.hier
              ? <span className="nav-faden-hier" aria-current="page">{wort(t)}</span>
              : <button type="button" className="nav-faden-teil" data-anker={"nav.faden-" + t.art}
                  onClick={() => onTeil && onTeil(t)}>{wort(t)}</button>}
          </li>
        ))}
      </ol>
      {onFavorit && (
        <button type="button" className={"nav-faden-stern" + (favorit ? " an" : "")} data-anker="nav.favorit"
          aria-pressed={favorit} title={favorit ? tt("Aus den Favoriten entfernen") : tt("Zu den Favoriten")}
          aria-label={favorit ? tt("Aus den Favoriten entfernen") : tt("Zu den Favoriten")} onClick={onFavorit}>
          <span aria-hidden="true">{favorit ? "★" : "☆"}</span>
        </button>
      )}
      {onLink && (
        <button type="button" className="nav-faden-link" data-anker="nav.link-kopieren"
          title={tt("Link kopieren")} aria-label={tt("Link kopieren")} onClick={onLink}>
          <span aria-hidden="true">🔗</span><span className="nav-faden-link-wort">{tt("Link kopieren")}</span>
        </button>
      )}
    </nav>
  );
}
