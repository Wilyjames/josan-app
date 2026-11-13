// ============================================================
//  CODE NON MONTÉ (FAUTE-A2-modules-05, 13.11.2026) : aucun écran n'importe ce
//  fichier. Ses bancs le jouent seul ; ses promesses ne sont PAS tenues à
//  l'écran par lui. Où vit le vrai code : les en-têtes d'écran réels sont écrits dans App.jsx et dans chaque module ; ce composant n'en rend aucun.
//  ----
//  P3 · LA COQUE — L'EN-TÊTE D'ÉCRAN : UN TITRE, UN SOUS-TITRE, DES ACTIONS.
//  29.09.2026 — clause 228, section 4C.1 du concept (« panneaux et modales
//  avec en-tête, corps défilant, pied d'actions » ; « téléphone : une
//  colonne, en-têtes collants, actions en bas »).
//
//  CE QUE LA MAISON AVAIT. P0 a posé les classes `.schirm-kopf`,
//  `.schirm-sub`, `.schirm-akt` et `.schirm-lese` : l'en-tête colle en
//  haut, les actions sont à droite sur ordinateur et passent en dessous,
//  pleine largeur et 44 px, sous 430 px. Ce qui manquait, c'est la PIÈCE :
//  chaque écran écrivait son titre à sa façon, et le sous-titre — celui
//  que la règle 4A.6 réclame (« l'explication vit dans l'infobulle et dans
//  le sous-titre de l'écran ») — n'avait nulle part où se poser.
//
//  LE SOUS-TITRE PORTE UNE RESPONSABILITÉ, PAS UN SLOGAN. Le concept le
//  demande nommément pour les quatre entrées « Lohn » : « responsabilités
//  exclusives affichées dans le sous-titre de chacun » (4A, VERWALTUNG).
//  C'est pour cela qu'il est un paramètre distinct du titre et qu'il porte
//  la largeur de lecture : on doit pouvoir y écrire une phrase.
//
//  IL NE FABRIQUE AUCUNE VALEUR. Un écran sans sous-titre n'en affiche pas
//  — il n'écrit pas un tiret ni une phrase de remplissage. Un compteur
//  absent ne devient pas zéro : `zaehler.js` rend `null`, et la pastille ne
//  se dessine pas, motif dans le `title`.
// ============================================================
import { tt } from "../../../i18n.js";
import { pastille } from "../zaehler.js";

/**
 * @param {object} p
 * @param {string} p.titel       le nom de l'écran (traduit ici, pas par l'appelant)
 * @param {string} [p.sub]       la phrase qui dit ce qui se décide ici. Absente = rien
 * @param {object} [p.zaehler]   {wert, grund} — ce qui attend une décision sur cet écran
 * @param {React.ReactNode} [p.aktionen] les boutons de l'écran
 * @param {string} [p.id]        pour `aria-labelledby` d'une région qui s'y rattache
 * @param {string} [p.anker]     le nom court de l'écran, pour les ancres (clause 232).
 *                               Absent = `schale-schirm` : une ancre générique plutôt
 *                               qu'un nom inventé qui se lirait comme un écran nommé.
 */
export default function SchirmKopf({ titel, sub, zaehler, aktionen, id, anker }) {
  const p = zaehler ? pastille(zaehler) : null;
  const a = typeof anker === "string" && anker ? `schale-schirm-${anker}` : "schale-schirm";
  return (
    <header className="schirm-kopf" data-anker={a}>
      <div className="schirm-titel">
        <h2 id={id} className="schirm-lese" data-anker={`${a}-titel`}>
          {tt(titel)}
          {p && p.zeigen
            && <i className="schirm-n" data-anker={`${a}-zaehler`}
              title={p.titel} aria-label={p.titel}>{p.text}</i>}
          {/* Un compteur qu'on n'a pas pu lire ne se peint pas en zéro : il
              se DIT, à l'endroit même où le chiffre aurait été. */}
          {p && p.unbekannt
            && <i className="schirm-n schirm-n-unbekannt" data-anker={`${a}-zaehler-unbekannt`}
              title={tt(p.titel)}>{tt("nicht gemessen")}</i>}
        </h2>
        {sub ? <p className="schirm-sub" data-anker={`${a}-sub`}>{tt(sub)}</p> : null}
      </div>
      {aktionen ? <div className="schirm-akt" data-anker={`${a}-aktionen`}>{aktionen}</div> : null}
    </header>
  );
}
