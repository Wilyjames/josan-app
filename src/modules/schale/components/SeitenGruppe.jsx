// ============================================================
//  P3 · LA COQUE — UN GROUPE DU MENU, RENDU : SON TITRE, SON REPLI, SES ENTRÉES.
//  29.09.2026 — clause 228 du Wortlaut, section 4A règles 1 et 2 du concept,
//  et clause 232 (« tout écran porte des ancres stables »).
//
//  POURQUOI CETTE PIÈCE EXISTE. `src/modules/schale/gruppen.js` tient déjà
//  l'ÉTAT du repli (quel groupe est ouvert, ce dont l'appareil se souvient),
//  et le bloc `ANKER-P3-COQUE` de `src/styles.js` tient le RENDU. Entre les
//  deux il manquait le JSX, et il vit aujourd'hui en ligne dans
//  `src/legacy/App.jsx` (l.3587-3609) — un fichier qui n'appartient pas à
//  P3. Cette pièce est donc écrite ICI, avec ses ancres, et le rapport
//  nomme à l'intégrateur la structure exacte qu'elle remplace : sa reprise
//  est UN remplacement, pas une réécriture.
//
//  CE QUE LA MESURE A TROUVÉ DANS LA STRUCTURE D'AUJOURD'HUI, ET QUE CETTE
//  PIÈCE CORRIGE.
//
//  ① LE TITRE DE GROUPE NE DISAIT PAS S'IL ÉTAIT OUVERT. `<button
//     className="side-grp-h">` n'a ni `aria-expanded` ni `aria-controls` :
//     le chevron `.grp-caret` tourne (P3 l'a rétabli), donc l'OEIL voit
//     l'état — mais un lecteur d'écran entend « bouton, PLANUNG » aussi bien
//     replié qu'ouvert. Le repli de 4A.2 est exactement le geste qui a besoin
//     de se dire : un menu de 62 entrées dont on ne sait pas ce qui est
//     caché n'est pas un menu raccourci, c'est un menu amputé.
//
//  ② LE COMPTEUR DE GROUPE ÉTAIT UNE SOMME. `items.reduce((s,it)=>s+badge(it[0]),0)`
//     additionne sept sources qui ne se comparent pas. Ici le chiffre vient
//     de `zaehler.js`, qui compte des FAITS DISTINCTS — et qui rend `null`,
//     pas zéro, quand la file n'a pas pu être lue.
//
//  ③ UN CHIFFRE INCONNU SE PEIGNAIT COMME UN ZÉRO. `{gb>0&&…}` : une file
//     illisible rendait `0`, donc AUCUNE pastille, donc « rien n'attend ».
//     C'est le faux vert que la maison connaît sous « null n'est pas [] ».
//     La pastille ne se dessine toujours pas — mais le titre du groupe porte
//     le motif en `title`, et le groupe se marque `data-zaehler="unbekannt"`.
//
//  CE QU'ELLE NE FAIT PAS. Elle ne navigue pas elle-même : `onGo` est la
//  fonction `go()` de la coque, qui relit les droits et refuse EN LE DISANT
//  (décision du 11.08, « plus de clic en silence »). Elle ne referme pas le
//  tiroir : c'est l'appelant qui décide, et seulement si l'écran s'est
//  vraiment ouvert — `onGo` rend `true` dans ce cas.
// ============================================================
import React from "react";
import { tt } from "../../../i18n.js";
import { pastille } from "../zaehler.js";

/** Le nom d'ancre d'un groupe. Il est tiré du NOM DU GROUPE, pas de son
 *  rang : insérer un groupe au milieu du menu ne doit pas renommer les
 *  ancres de tous ses voisins — une recette enregistrée au registre des
 *  191 pages (F7) survit donc à un menu qui bouge. Les signes qui ne sont
 *  pas des lettres deviennent des tirets, et la casse tombe : `PERSONAL &
 *  KOSTEN` donne `personal-kosten`. */
export function gruppenAnker(grp) {
  const s = String(grp == null ? "" : grp)
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "ohne-namen";
}

/**
 * @param {object} p
 * @param {string} p.grp            le nom du groupe, tel que le menu l'écrit
 * @param {Array}  p.items          ses entrées, forme de NAVG : [[id, libellé, icône], …]
 * @param {string} p.view           la vue affichée
 * @param {boolean} p.offen         déplié ? — décidé par `gruppen.istOffen`
 * @param {object} [p.zaehlerGruppe] {wert, grund} du groupe (`zaehler.zaehlerFuerGruppe`)
 * @param {object} [p.zaehlerAnsicht] {id: {wert, grund}} des entrées
 * @param {Function} p.onUmschalten () => void — replie / déplie ce groupe
 * @param {Function} p.onGo         (id) => boolean — la navigation de la coque
 */
export default function SeitenGruppe({
  grp, items, view, offen, zaehlerGruppe, zaehlerAnsicht, onUmschalten, onGo,
}) {
  const anker = gruppenAnker(grp);
  const listeId = `side-grp-items-${anker}`;
  const pg = pastille(zaehlerGruppe || { wert: null, grund: "nicht gemessen" });
  const za = zaehlerAnsicht && typeof zaehlerAnsicht === "object" ? zaehlerAnsicht : {};
  const liste = Array.isArray(items) ? items : [];
  return (
    <div className={"side-grp" + (offen ? " gopen" : "")}
      data-anker={`schale-gruppe-${anker}`}
      data-zaehler={pg.unbekannt ? "unbekannt" : String(pg.zeigen ? pg.text : 0)}>
      {/* `aria-expanded` dit l'état, `aria-controls` dit CE QUE le geste
          ouvre — sans lui, « développé » ne renseigne sur rien. Le `title`
          ne porte un motif QUE s'il y en a un : un `title` de remplissage
          sur chaque groupe rendrait muet celui qui a vraiment quelque
          chose à dire. */}
      <button type="button" className="side-grp-h"
        data-anker={`schale-gruppe-${anker}-kopf`}
        aria-expanded={!!offen} aria-controls={listeId}
        title={pg.unbekannt ? tt(pg.titel) : ""}
        onClick={() => onUmschalten && onUmschalten()}>
        <span className="side-grp-name">{tt(grp)}</span>
        {pg.zeigen
          && <i className="grp-alert" data-anker={`schale-gruppe-${anker}-zaehler`}
            title={pg.titel} aria-label={pg.titel}>{pg.text}</i>}
        <i className="grp-caret" aria-hidden="true">›</i>
      </button>
      {/* `data-view` reste LE seul nom unique de ce menu (S02, 06.09) : deux
          entrées portent le même libellé à la lettre, et qui vise par le
          texte tombe sur la première. L'ancre le reprend pour la même
          raison — une recette qui viserait le libellé serait ambiguë. */}
      <div className="side-grp-items" id={listeId}
        data-anker={`schale-gruppe-${anker}-items`}>
        {liste.map((e) => {
          const [id, lbl, ic] = Array.isArray(e) ? e : [e, e, null];
          const p = pastille(za[id] || { wert: null, grund: "nicht gemessen" });
          return (
            <button key={id} type="button" data-view={id}
              data-anker={`schale-eintrag-${id}`}
              className={view === id ? "on" : ""}
              aria-current={view === id ? "page" : undefined}
              title={p.unbekannt ? tt(p.titel) : ""}
              onClick={() => onGo && onGo(id)}>
              {ic}<span>{tt(lbl)}</span>
              {p.zeigen
                && <i className="badge" title={p.titel} aria-label={p.titel}>{p.text}</i>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
