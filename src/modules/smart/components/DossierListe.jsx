// ============================================================
//  WORTLAUT 454 · 08.10.2026 — LA LISTE DES DOSSIERS.
//
//  Trois piles, et la pile est dans l'adresse (`/<écran>/dossiers-offen`,
//  `-aufgeschoben`, `-erledigt`) : un dossier se retrouve, un lien se
//  partage, Retour revient à la pile d'où l'on venait.
//
//  CE QUE LA LISTE REFUSE. Elle ne trie rien elle-même : l'ordre est celui de
//  `dossierListe` (une résolution à confirmer d'abord, puis la gravité, puis
//  le plus récent). Elle ne dit jamais « aucun dossier » quand le registre
//  n'a pas été lu. Et une pile vide GUIDE : elle dit d'où naissent les
//  dossiers et mène à la Lage (charte 453 : guidée, rassurante).
// ============================================================
import { tt } from "../../../i18n.js";
import { berlinZeit, berlinDatum } from "../../../lib/dates.js";
import { DOSSIER_STAND, DOSSIER_STAND_WORT } from "../../../lib/smart/dossierBestand.js";

const DOSSIER_PILEN = Object.freeze([DOSSIER_STAND.OFFEN, DOSSIER_STAND.AUFGESCHOBEN, DOSSIER_STAND.ERLEDIGT]);

const LEER_SATZ = {
  offen: "Kein offenes Dossier. Ein Dossier entsteht, wenn du in der Lage bei einem Fakt « Dossier öffnen » wählst.",
  aufgeschoben: "Kein aufgeschobenes Dossier.",
  erledigt: "Noch kein erledigtes Dossier. Erledigte Dossiers bleiben hier mit ihrer Entscheidung lesbar.",
};

function Zeile({ z, onOeffnen }) {
  return (
    <li className={`dl-zeile dl-${z.schwere || "info"}`}>
      <button type="button" className="dl-knopf" data-anker="dossiers.zeile" data-dossier={z.id}
        onClick={() => onOeffnen && onOeffnen(z.id)}>
        <span className="dl-ic" aria-hidden="true">{z.ic || "•"}</span>
        <span className="dl-text">
          <span className="dl-satz">{z.text ? tt(z.text) : tt("Fakt ohne Wortlaut")}</span>
          {!!z.objekte.length && <span className="dl-namen">{z.objekte.join(" · ")}</span>}
          <span className="dl-meta">
            {z.loesungFestgestellt && <span className="dl-marke dl-marke-loesung">{tt("Lösung festgestellt")}</span>}
            {z.stand === DOSSIER_STAND.AUFGESCHOBEN && z.aufschubBis
              && <span className="dl-marke">{tt("bis")} {berlinDatum(z.aufschubBis)}</span>}
            {z.stand === DOSSIER_STAND.ERLEDIGT && z.abschluss ? (
              <span className="dl-zeit">{tt(z.abschluss.art === "loesung" ? "Lösung bestätigt" : "Entschieden")}
                {z.abschluss.am ? ` ${berlinZeit(z.abschluss.am)}` : ""}{z.abschluss.wer ? ` · ${z.abschluss.wer}` : ""}</span>
            ) : (
              <span className="dl-zeit">{tt("angelegt am")} {berlinZeit(z.angelegtAm)}</span>
            )}
            {z.nr > 1 && <span className="dl-marke">{tt("Dossier")} {z.nr}</span>}
          </span>
        </span>
        <span className="dl-pfeil" aria-hidden="true">›</span>
      </button>
    </li>
  );
}

/**
 * @param {object}   p.liste    ce que `dossierListe` rend.
 * @param {string}   p.stapel   offen | aufgeschoben | erledigt.
 * @param {Function} p.onStapel (stapel) => void
 * @param {Function} p.onOeffnen (dossierId) => void
 * @param {Function} [p.onLage] () => void — la Lage, d'où naissent les dossiers.
 */
export default function DossierListe({ liste, stapel = DOSSIER_STAND.OFFEN, onStapel = null, onOeffnen = null, onLage = null }) {
  const l = liste || { gelesen: false };
  const s = DOSSIER_PILEN.includes(stapel) ? stapel : DOSSIER_STAND.OFFEN;
  if (!l.gelesen) {
    return (
      <div className="dl" data-anker="dossiers.schirm">
        <p className="ds-ungelesen" data-anker="dossiers.nicht-gelesen">
          <span className="ds-ungelesen-wort">{tt("nicht gelesen")}</span>
          <span className="ds-grund">{tt("Die Dossiers wurden noch nicht gelesen.")}</span>
        </p>
      </div>
    );
  }
  const zeilen = l[s] || [];
  return (
    <div className="dl" data-anker="dossiers.schirm">
      <div className="dl-reiter" role="tablist" aria-label={tt("Dossiers")}>
        {DOSSIER_PILEN.map((p) => (
          <button key={p} type="button" role="tab" aria-selected={p === s} data-anker="dossiers.reiter" data-stapel={p}
            className={`dl-reiter-knopf${p === s ? " dl-reiter-an" : ""}`}
            onClick={() => onStapel && onStapel(p)}>
            <span>{tt(DOSSIER_STAND_WORT[p])}</span>
            <span className="sm-chip">{l.zahlen ? l.zahlen[p] : 0}</span>
          </button>
        ))}
      </div>
      {s === DOSSIER_STAND.OFFEN && l.zahlen && l.zahlen.loesungFestgestellt > 0 && (
        <p className="dl-hinweis">
          <span className="ds-zahl">{l.zahlen.loesungFestgestellt}</span> {tt(l.zahlen.loesungFestgestellt === 1 ? "Dossier wartet auf die Bestätigung seiner Lösung." : "Dossiers warten auf die Bestätigung ihrer Lösung.")}
        </p>
      )}
      {zeilen.length ? (
        <ul className="dl-liste">
          {zeilen.map((z) => <Zeile key={z.id} z={z} onOeffnen={onOeffnen} />)}
        </ul>
      ) : (
        <div className="dl-leer" data-anker="dossiers.leer">
          <p>{tt(LEER_SATZ[s])}</p>
          {s === DOSSIER_STAND.OFFEN && typeof onLage === "function" && (
            <button type="button" className="ds-geh" onClick={() => onLage()}>{tt("Zur Lage")}</button>
          )}
        </div>
      )}
    </div>
  );
}
