// ============================================================
//  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — LA BOÎTE DES BERICHTE REÇUS :
//  « il doit y avoir un suivi ou un système de classement des Berichte reçus
//  — tri, filtre, recherche ; “gelesen von <nom> le <date>” tracé ; tous les
//  Berichte doivent pouvoir porter un Anlage. »
//
//  POURQUOI CE FICHIER EXISTE. La même boîte s'ouvre chez la GF (GfCockpit ▸
//  Berichte), chez l'Admin et chez le Teamleiter (TeamleiterBereich ▸
//  Koordination). Écrire deux fois le filtre, deux fois la barre d'état, deux
//  fois la pièce jointe, c'est deux vérités qui divergent au premier
//  correctif — la leçon que `klickbar` et `BerichtChips` portent déjà en
//  toutes lettres, et que `KOORD_ROLLEN` a apprise en divergeant de la
//  matrice le 09.08. Trois morceaux, une seule source :
//
//   · `BerichtFilterLeiste` — état, Abteilung, tri, recherche, et le compte
//     par état. Elle ne DÉCIDE rien : `berichteEingang` (logic.js) trie et
//     filtre, elle ne fait que porter les choix ;
//   · `BerichtGelesenZeile` — « gelesen von Chefin am 05.09.2026 ». Rien du
//     tout tant que personne ne l'a ouvert : on n'invente pas un accusé ;
//   · `BerichtAnlagen` — les pièces, avec leur poids ; l'auteur peut retirer
//     la sienne TANT QUE le rapport n'est pas lu, et retirer veut dire
//     ARCHIVER (Proprietaire : « jamais détruite »).
//
//  AUCUNE RÈGLE ICI. Le droit (`berichte_lesen`), le classement, la
//  visibilité et le retrait vivent dans `logic.js` et à la porte ; cet écran
//  ne fait que les montrer. C'est ce qui permet aux bancs de mesurer la règle
//  sans monter un DOM.
// ============================================================
import { oderLuecke } from "../../../lib/planUngelesen.js"; import { tt } from "../../../i18n.js";
import { useMemo, useState } from "react"; import FilterKnopf from "../../../components/FilterKnopf1224.jsx"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { DROLE_LABEL } from "../../../lib/roles.js";
import {
  BERICHT_STATUS, BERICHT_SORTIERUNG, berichtStatusMeta,
  berichtZeiten, berichtGelesenText, berichtAnlagen, anlageGroesse, anlageEntfernenRefus,
} from "../logic.js";

/** Le libellé d'un tri, en un seul endroit — l'écran ne réinvente pas les
 *  mots d'un menu déroulant à chaque appel.
 *  CINQ MOTS QUE LA MAISON DIT DÉJÀ (« Datum », « Autor », « Abteilung »,
 *  « Art », « Status ») : une phrase neuve ici — « Datum (neueste zuerst) » —
 *  aurait demandé cinq traductions pour une nuance que l'ordre du tri montre
 *  tout seul. On n'ouvre pas une dette de langue pour une parenthèse. */
const SORT_LABEL = {
  datum: "Datum",
  autor: "Autor",
  abteilung: "Abteilung",
  typ: "Art",
  status: "Status",
};

export function BerichtFilterLeiste({ f, setF, abteilungen = [], rolleLabel = (r) => r, zaehler = null, berichte = null }) { const zeiten = useMemo(() => berichtZeiten(berichte), [berichte]);   // 25.12.2026 (Chef : « changer les dates ») : Woche oder Monat wählen
  const setz = (p) => setF({ ...f, ...p }); const [filterAuf, setFilterAuf] = useState(true);   // 25.12.2026 (Chef : « remis comme avant ») : am Telefon stehen die Filter wieder offen da ; der Knopf klappt sie zu
  return (
    <div className="koo-wrap no-print" data-tel-filter="" data-zu={filterAuf ? undefined : ""} data-testid="bericht-filter"><FilterKnopf auf={filterAuf} setAuf={setFilterAuf} gesetzt={[f.zeit, f.status, f.abteilung].filter(Boolean).length} anker="koordination.berichte-filter" />
      {/* Le COMPTE d'abord : « 3 neu · 2 in Bearbeitung » dit en un coup d'œil
          s'il reste du courrier non ouvert, avant même de filtrer. */}
      {zaehler && (
        <span className="conf-pill" data-testid="bericht-zaehler">
          {BERICHT_STATUS.filter((s) => zaehler[s] > 0).map((s) => (
            <span key={s}>{zaehler[s]} {tt(berichtStatusMeta(s).label)} </span>
          ))}
          {!BERICHT_STATUS.some((s) => zaehler[s] > 0) && tt(oderLuecke("Keine Berichte."))}
        </span>
      )}
      {berichte && <label className="lbl">{tt("Zeitraum")}<JosanWahl className="inp" data-testid="bericht-f-zeit" value={f.zeit || ""} onChange={(e) => setz({ zeit: e.target.value })}><option value="">{tt("alle Zeiträume")}</option>{zeiten.wochen.map((z) => <option key={z.wert} value={z.wert}>{z.titel}</option>)}{zeiten.monate.map((z) => <option key={z.wert} value={z.wert}>{z.titel}</option>)}</JosanWahl></label>}<label className="lbl">{tt("Status")}
        <JosanWahl className="inp" data-testid="bericht-f-status" value={f.status || ""}
          onChange={(e) => setz({ status: e.target.value })}>
          <option value="">{tt("alle Status")}</option>
          {BERICHT_STATUS.map((s) => (
            <option key={s} value={s}>{tt(berichtStatusMeta(s).label)}</option>
          ))}
        </JosanWahl></label>
      <label className="lbl">{tt("Abteilung")}
        <JosanWahl className="inp" data-testid="bericht-f-abteilung" value={f.abteilung || ""}
          onChange={(e) => setz({ abteilung: e.target.value })}>
          <option value="">{tt("alle Abteilungen")}</option>
          {abteilungen.map((r) => <option key={r} value={r}>{rolleLabel(r)}</option>)}
        </JosanWahl></label>
      <label className="lbl">{tt("Sortierung")}
        <JosanWahl className="inp" data-testid="bericht-f-sort" value={f.sortierung || "datum"}
          onChange={(e) => setz({ sortierung: e.target.value })}>
          {BERICHT_SORTIERUNG.map((s) => <option key={s} value={s}>{tt(SORT_LABEL[s] || s)}</option>)}
        </JosanWahl></label>
      <label className="lbl wide">{tt("Suche")}
        {/* Le placeholder reprend le mot du label (« Suche »), déjà traduit :
            une phrase neuve pour une aide de saisie coûterait cinq langues et
            ne dirait rien que le champ ne dise. */}
        <input className="inp" data-testid="bericht-f-suche" value={f.suche || ""}
          placeholder={tt("Suche")}
          onChange={(e) => setz({ suche: e.target.value })} /></label>
    </div>
  );
}

/** « gelesen von Chefin am 05.09.2026 » — la phrase que l'AUTEUR voit sur son
 *  propre rapport, et le lecteur sur la ligne de sa boîte. */
export function BerichtGelesenZeile({ b }) {
  // Le lecteur est nommé par son NOM ; quand le rapport n'a que son PROFIL
  // (une porte appelée sans akteur), c'est le libellé de la maison qui parle —
  // « Geschäftsführung », jamais la clé technique `chefin`.
  const txt = berichtGelesenText(b, tt, (r) => tt(DROLE_LABEL[r] || r));
  if (!txt) return null;
  return <div className="kf-item-z fns" data-testid="bericht-gelesen">👁 {txt}</div>;
}

/** Les boutons d'état — « ce que je fais de ce rapport ». L'état courant n'est
 *  pas proposé : un bouton qui ne change rien est un piège à clic (Q20). */
export function BerichtStatusAktionen({ b, aktuell, onStatus }) {
  if (!onStatus) return null;
  return (<>
    {BERICHT_STATUS.filter((s) => s !== aktuell && s !== "neu").map((s) => (
      <button key={s} className="linkbtn" data-testid={"bericht-setz-" + s}
        onClick={(e) => { e.stopPropagation(); onStatus(b, s); }}>
        {berichtStatusMeta(s).ic} {tt(berichtStatusMeta(s).label)}</button>
    ))}
  </>);
}

// ------------------------------------------------------------
//  LA PIÈCE JOINTE. Elle est TÉLÉVERSÉE par la porte de fichiers et rangée au
//  Datencenter sous l'origine « Bericht » : ici on ne fait que la nommer, la
//  peser et l'ouvrir. Une pièce ARCHIVÉE (retirée par son auteur) ne disparaît
//  pas de l'histoire — elle sort de la liste vive, elle reste au centre.
// ------------------------------------------------------------
export function BerichtAnlagen({ b, akteur = "", drole = "", onOeffnen, onEntfernen }) {
  const alle = berichtAnlagen(b).filter((a) => !a.archiviert);
  if (!alle.length) return null;
  // 12.10.2026 (M6, bl-r2) — LA MÊME DOCTRINE QUE LE LECTEUR : un retrait
  // refusé ne disparaît pas, il se grise et porte son motif. Deux écrans
  // montrent le même geste ; deux restitutions en feraient deux règles.
  const entfernenRefus = anlageEntfernenRefus(b, akteur, drole);
  return (
    <div className="kf-item-z koo-wrap" data-testid="bericht-anlagen">
      {alle.map((a) => (
        <span key={a.id} className="kf-chip grau">📎{" "}
          {onOeffnen
            ? <button className="linkbtn" onClick={(e) => { e.stopPropagation(); onOeffnen(a); }}>{a.dateiName}</button>
            : a.dateiName}
          {anlageGroesse(a.groesse) ? " · " + anlageGroesse(a.groesse) : ""}
          {onEntfernen && <button className="linkbtn no-print" data-anker="bericht-anlage-entfernen" data-id={a.id}
            disabled={!!entfernenRefus}
            title={entfernenRefus ? tt(entfernenRefus) : tt("Anhang entfernen")}
            aria-label={tt("Anhang entfernen")}
            onClick={(e) => { e.stopPropagation(); onEntfernen(a); }}> ✕</button>}
        </span>
      ))}
    </div>
  );
}
