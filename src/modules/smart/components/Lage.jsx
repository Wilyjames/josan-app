// ============================================================
//  SMART v2 · LOT B · 07.10.2026 — L'ÉCRAN « LAGE » DE CHAQUE PROFIL.
//  (Concept version 2, §2.3 ; clause 384 réponses 1 et 2 ; clause 385.)
//
//  LE RENDU, ET RIEN D'AUTRE, de ce que `lib/smart/lage.js` a rangé : la
//  salutation et le poste de l'assistant (lesart.js, les mêmes que l'écran de
//  l'assistant), le Kompass (le composant qui existe, posé ici et plus sur
//  l'écran de métier), les quatre horizons, les sept dimensions avec leur
//  compte ou le mot de ce qui leur manque, et le livre des ordres de Josan.
//
//  UN GESTE SANS PORTE N'EST PAS RENDU ; AUCUN NOMBRE DANS UNE PHRASE ; UN
//  COMPTE ABSENT N'EST PAS ZÉRO. Les trois règles de la maison, encore.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import Kompass from "../../../components/Kompass.jsx";
import { berufFuer, grussFuer, vorname } from "../../../lib/assistent/lesart.js";
import { HORIZONTE, HORIZONT, HORIZONT_WORT } from "../../../lib/smart/lage.js";
import { auftraegeLage } from "../../../lib/assistent/auftraege.js";
import AuftraegeListe from "../../assistent/components/AuftraegeListe.jsx";
import { JosanMarke, JosanSatz } from "./JosanBand.jsx";
// 07.10.2026 · lot I (fenêtre « Tâches manquantes ») — LA HERKUNFT : chaque
// compte de la Lage dit d'où il vient. Rien n'est recalculé : herkunftVon LIT
// ce que lageFuer a laissé (zahl, grund, règles lues et muettes).
import Herkunft from "./Herkunft.jsx";
import { herkunftVon } from "../../../lib/smart/herkunft.js";

function Dimension({ d, lage, onGehZu }) {
  const gemessen = d.zahl !== null && d.zahl !== undefined;
  return (
    <li className={"lage-dim" + (gemessen ? "" : " lage-dim-stumm")} data-anker="lage.dimension"
      data-dimension={d.id} data-gemessen={gemessen ? "ja" : "nein"}>
      <div className="lage-dim-kopf">
        <span className="lage-dim-ic" aria-hidden="true">{d.ic}</span>
        <b className="lage-dim-wort">{tt(d.wort)}</b>
        {gemessen
          ? <span className="sm-chip lage-dim-zahl" data-anker="lage.dimension.zahl">{d.zahl}</span>
          : <span className="lage-dim-nicht" data-anker="lage.dimension.stumm" title={d.grund ? tt(d.grund) : ""}>{tt("nicht gemessen")}</span>}
        <Herkunft herkunft={herkunftVon("lage-dimension", { dimension: d.id, lage })} titel={tt(d.wort)} />
      </div>
      <p className="lage-dim-satz">{tt(d.satz)}</p>
      {!gemessen && d.grund ? <p className="lage-dim-grund">{tt(d.grund)}</p> : null}
      {onGehZu && d.ziel
        ? <button type="button" className="jd-g" data-anker="lage.dimension.oeffnen"
          onClick={() => onGehZu({ view: d.ziel, anker: null })}>{tt("Öffnen")}</button>
        : null}
    </li>
  );
}

/**
 * @param {object}   p
 * @param {object}   p.lage        ce que `lageFuer` a rendu
 * @param {string}   p.drole       le profil
 * @param {string}   [p.name]      le nom de la personne (pour la salutation)
 * @param {Date|string} [p.jetzt]
 * @param {Function} [p.onGehZu]   ({view, anker}) => void
 * @param {Function} [p.onSpaeter] (satz) => void
 * @param {Function} [p.onVertagen] (aufgabe) => void — pour le Kompass
 * @param {Function} [p.onAuftragAnnehmen] / [p.onAuftragVerwerfen]
 * @param {Function} [p.onDossier]  (satz) => void — la page du dossier (lot F)
 * @param {object}   [p.bilanz]     Wortlaut 455 lot C : « Was hat Josan verhindert ? »,
 *                                  rendu par l'hôte pour les profils qui le lisent
 * @param {object}   [p.dossiers]   Wortlaut 454 : ce que `dossierListe` rend (ses `zahlen`)
 * @param {Function} [p.onDossiers] (stapel) => void — la liste des dossiers
 */
export default function Lage({
  lage, drole, name = "", jetzt = undefined,
  onGehZu = null, onSpaeter = null, onVertagen = null,
  onAuftragAnnehmen = null, onAuftragVerwerfen = null, onDossier = null, bilanz = null,
  dossiers = null, onDossiers = null,
}) {
  const [horizont, setHorizont] = useState(HORIZONT.HEUTE);
  const l = lage || null;
  if (!l) return null;
  const vn = vorname(name);
  const saetze = l.horizonte[horizont] || [];
  return (
    <section className="lage" data-anker="lage.schirm">
      <header className="lage-kopf" data-anker="lage.kopf">
        <JosanMarke gross />
        <div className="lage-kopf-text">
          <h2 className="lage-gruss">{tt(grussFuer(jetzt ? new Date(jetzt) : new Date()))}{vn ? `, ${vn}` : ""}</h2>
          <p className="lage-beruf">{tt(berufFuer(drole))}</p>
        </div>
      </header>

      <div data-anker="lage.kompass">
        <Kompass kompass={l.kompass} titel="Kompass" onGehZu={onGehZu ? (v, anker) => onGehZu({ view: v, anker: anker || null }) : null}
          onVertagen={onVertagen} />
      </div>

      <section className="lage-horizonte" data-anker="lage.horizonte" aria-label={tt("Vorschau")}>
        <div className="lage-tabs" role="tablist">
          {HORIZONTE.map((h) => (
            <button key={h} type="button" role="tab" aria-selected={horizont === h}
              className={"lage-tab" + (horizont === h ? " lage-tab-an" : "")}
              data-anker="lage.horizont" data-horizont={h}
              onClick={() => setHorizont(h)}>
              <span>{tt(HORIZONT_WORT[h])}</span>
              {l.gelesen ? <span className="sm-chip">{l.horizontZahlen[h]}</span> : null}
            </button>
          ))}
        </div>
        {!l.gelesen
          ? <p className="jd-leer" data-anker="lage.nicht-gelesen">{tt("Die Warteschlange wurde nicht gelesen.")}</p>
          : saetze.length
            ? <ul className="jd-liste lage-liste">
              {saetze.map((s) => <JosanSatz key={s.id} s={s} onGehZu={onGehZu} onSpaeter={onSpaeter} onDossier={onDossier} />)}
            </ul>
            : <p className="jd-leer" data-anker="lage.horizont.leer">{tt("Für diesen Horizont steht nichts an.")}</p>}
      </section>

      {/* Wortlaut 454 — LES DOSSIERS DE LA PERSONNE : trois piles, un geste
          chacune. Le registre non lu se dit, il ne compte pas zéro. */}
      {typeof onDossiers === "function" && (
        <section className="lage-dossiers" data-anker="lage.dossiers" aria-label={tt("Deine Dossiers")}>
          <h3 className="lage-h">{tt("Deine Dossiers")}</h3>
          {dossiers && dossiers.gelesen ? (
            <div className="lage-dossiers-reihe">
              {[["offen", "Offen"], ["aufgeschoben", "Aufgeschoben"], ["erledigt", "Erledigt"]].map(([k, w]) => (
                <button key={k} type="button" className="lage-dossier-knopf" data-anker="lage.dossiers.oeffnen" data-stapel={k}
                  onClick={() => onDossiers(k)}>
                  <span className="lage-dossier-zahl">{dossiers.zahlen[k]}</span>
                  <span className="lage-dossier-wort">{tt(w)}</span>
                  {k === "offen" && dossiers.zahlen.loesungFestgestellt > 0
                    && <span className="sm-chip">{dossiers.zahlen.loesungFestgestellt} {tt("zu bestätigen")}</span>}
                </button>
              ))}
            </div>
          ) : <p className="jd-leer">{tt("Die Dossiers wurden noch nicht gelesen.")}</p>}
        </section>
      )}

      <section className="lage-dimensionen" data-anker="lage.dimensionen" aria-label={tt("Die sieben Dimensionen")}>
        <h3 className="lage-h">{tt("Die sieben Dimensionen")}</h3>
        <ul className="lage-dim-liste">
          {l.dimensionen.map((d) => <Dimension key={d.id} d={d} lage={l} onGehZu={onGehZu} />)}
        </ul>
      </section>

      {bilanz ? <section className="lage-bilanz" data-anker="lage.bilanz">{bilanz}</section> : null}

      <section className="lage-auftraege" data-anker="lage.auftraege" aria-label={tt("Deine Aufträge an Josan")}>
        <h3 className="lage-h">{tt("Deine Aufträge an Josan")}</h3>
        <AuftraegeListe auftraege={l.auftraege.gelesen ? l.auftraege.liste : null}
          lage={l.auftraege.gelesen ? auftraegeLage(l.auftraege.liste, { jetzt: jetzt ? String(jetzt) : null }) : null}
          onAnnehmen={onAuftragAnnehmen} onVerwerfen={onAuftragVerwerfen} />
      </section>
    </section>
  );
}
