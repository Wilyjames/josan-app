// ============================================================
//  WORTLAUT 455, LOT D · 08.10.2026 : LE REGARD « DOSSIERS ».
//  (Concept Datencenter §11 « les dossiers par objet » ; §8 « le moteur de
//  couverture » : la couverture par objet, que seul le cockpit de la
//  Geschäftsführung lisait, en tirait un compte pour la file, et que
//  personne ne voyait objet par objet.)
//
//  UN DOSSIER = UN OBJET VISÉ PAR UN ZEIGER OUVERT. Une proposition non
//  confirmée y figure, marquée, et ne compte dans aucune couverture (§5.1).
//  La couverture d'une personne dit ses exigences ouvertes avant un Einsatz
//  prévu, ou « nicht gemessen » quand une source manque ; pour un autre
//  objet elle n'est pas jugée ici, et l'écran ne prétend rien.
//
//  CLAUSE 451 : les pièces engendrées par le système dans les trois
//  catégories vivent sous la rubrique « Vom System erzeugt », à part ; elles
//  restent lisibles, rien ne s'efface.
//
//  CLAUSES 442 ET 457 : chaque dossier est replié par défaut (une ligne,
//  le compte, l'état) ; sa liste et la liste des dossiers ont leur borne en
//  hauteur d'écran et défilent à l'intérieur.
// ============================================================
import { quellenNamen } from "../quellenNamen.js"; import { tt } from "../../../i18n.js"; import { leerSatz, zahlOderStrich } from "../../../lib/planUngelesen.js";
import { ZIEL_ART_LABEL, ZEIGER_ROLLE_LABEL } from "../blicke.js";
import { DECKUNG_SATZ } from "../../../lib/dokument/deckung.js";
import { katMeta } from "../logic.js"; import { leerText, NICHT_GELESEN } from "../../../lib/dossierAudit3_1219.js";   // fix:dossier_audit_3_1219

function DokZeile({ e, rolle, bestaetigt, onFiche }) {
  return (
    <li className="dc-zeile dc-zeile-eng">
      <div className="dc-zeile-kopf">
        <span className="dc-name">{katMeta(e.kategorie).ic} {e.name}</span>
        {rolle && <span className="fns">{tt(ZEIGER_ROLLE_LABEL[rolle] || rolle)}</span>}
        {bestaetigt === false && <span className="wchip">{tt("Vorschlag")}</span>}
        <button className="linkbtn dc-tap" onClick={() => onFiche(e)}>ⓘ {tt("Details")}</button>
      </div>
    </li>
  );
}

export default function DatencenterDossiers({ dossiers, onFiche, nichtGelesen = false }) {
  const d = dossiers || { gruppen: [], ohneZeiger: [], systemErzeugt: [], deckungGemessen: false, fehlendeQuellen: null };
  return (
    <div className="dc-blick" data-anker="datencenter.dossiers">
      {!d.deckungGemessen &&
        <div className="hint dc-quellen">
          {d.fehlendeQuellen && d.fehlendeQuellen.length
            ? `${tt("Deckung nicht gemessen — nicht gelesen")}: ${quellenNamen(d.fehlendeQuellen)}`
            : tt("Deckung nicht gemessen: Plan, Personal oder Verwaltung sind nicht gelesen.")}
        </div>}

      {!d.gruppen.length
        ? <div className="empty vw-leer"><span className="empty-ic">🗂</span>{tt(leerText(nichtGelesen, NICHT_GELESEN.dokumente, "Noch keine Dokumente einem Objekt zugeordnet."))}</div>
        : <div className="dc-liste dc-dossiers">
          {d.gruppen.map((g) => {
            const luecken = g.deckung;
            // EXT-10b : une pièce non contrôlée ferme la porte du plan ; le
            // dossier ne la dit donc pas « gedeckt » (aucun cas de plus).
            const pruefung = g.pruefungOffen || [];
            return (
              <details key={g.key} className="dc-dossier" data-anker="datencenter.dossiers.gruppe">
                <summary className="dc-dossier-kopf dc-tap">
                  <span className="dc-art">{tt(ZIEL_ART_LABEL[g.art] || g.art)}</span>
                  <b className="dc-name">{g.name || g.id}</b>
                  <span className="dc-zahl">{g.eintraege.length}</span>
                  {g.vorgeschlagen > 0 && <span className="wchip">{tt("Vorschläge")}: {g.vorgeschlagen}</span>}
                  {g.art === "person" &&
                    <span className={"wchip" + (luecken && (luecken.length || pruefung.length) ? " red" : luecken ? " green" : "")}
                      data-anker="datencenter.dossiers.deckung">
                      {luecken === null ? tt("nicht gemessen")
                        : luecken.length ? `${tt("Pflicht offen")}: ${luecken.length}`
                          : pruefung.length ? `${tt("nicht einsatzbereit")} · ${tt("Prüfung offen")}: ${pruefung.length}` : tt("gedeckt")}</span>}
                </summary>
                {luecken && luecken.length > 0 &&
                  <ul className="dc-luecken">
                    {luecken.map((f) => (
                      <li key={f.id} className="fns">
                        ● <b>{f.bezeichnung}</b> · {tt(DECKUNG_SATZ[f.ergebnis] || f.ergebnis)}</li>
                    ))}
                  </ul>}
                {luecken && pruefung.length > 0 &&
                  <ul className="dc-luecken">
                    {pruefung.map((f) => (
                      <li key={`${f.maId}|${f.code}`} className="fns">
                        ● <b>{f.bezeichnung}</b> · {tt("Prüfung offen")} · {tt(DECKUNG_SATZ[f.ergebnis] || f.ergebnis)}
                        {" → "}{tt("Fall")}: {tt(f.verweis.text)}</li>
                    ))}
                  </ul>}
                {g.eintraege.length
                  ? <ul className="dc-unterliste">
                    {g.eintraege.map((x) => <DokZeile key={x.eintrag.wurzel} e={x.eintrag} rolle={x.rolle}
                      bestaetigt={x.bestaetigt} onFiche={onFiche} />)}
                  </ul>
                  : <div className="fns dc-leer-zeile">{tt(leerSatz("Kein Dokument zeigt auf dieses Objekt."))}</div>}
              </details>
            );
          })}
        </div>}

      <details className="dc-dossier" data-anker="datencenter.dossiers.ohne-zeiger">
        <summary className="dc-dossier-kopf dc-tap">
          <span className="dc-art">—</span>
          <b className="dc-name">{tt("Ohne Zuordnung")}</b>
          <span className="dc-zahl">{zahlOderStrich(d.ohneZeiger.length)}</span>
        </summary>
        {d.ohneZeiger.length
          ? <ul className="dc-unterliste">
            {d.ohneZeiger.map((e) => <DokZeile key={e.wurzel} e={e} onFiche={onFiche} />)}
          </ul>
          : <div className="fns dc-leer-zeile">{tt("Jedes Dokument ist einem Objekt zugeordnet.")}</div>}
      </details>

      {/* Clause 451 : la rubrique à part. Elle n'apparaît que s'il y a
          quelque chose à y lire ; rien de ce qu'elle porte n'est effacé. */}
      {d.systemErzeugt.length > 0 &&
        <details className="dc-dossier" data-anker="datencenter.dossiers.system">
          <summary className="dc-dossier-kopf dc-tap">
            <span className="dc-art">⚙️</span>
            <b className="dc-name">{tt("Vom System erzeugt")}</b>
            <span className="dc-zahl">{d.systemErzeugt.length}</span>
          </summary>
          <div className="fns dc-leer-zeile">{tt("Für Leistungsnachweis, Checkliste und Baustellenkontrolle gilt das Original: diese Stücke zählen in keinem Dossier und bleiben hier lesbar.")}</div>
          <ul className="dc-unterliste">
            {d.systemErzeugt.map((e) => <DokZeile key={e.wurzel} e={e} onFiche={onFiche} />)}
          </ul>
        </details>}
    </div>
  );
}
