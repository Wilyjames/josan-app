// ============================================================
//  TAGESBERICHT · B · OffenePunkte — la tuile « Braucht GF » et la liste « Offene Punkte » du Team-Cockpit
//  (leitung), sous la clé tagesbericht:dialog. TagesberichteTeam la monte AU-DESSUS du cockpit SEULEMENT quand
//  tagesberichtDialogAn() est vrai ; AUS : jamais rendue.
//
//  <OffenePunkte namen={{[profil_id]: name}} onTagOeffnen(profil_id, datum) />
//  La liste vient de tagesbericht_gf_punkte_offen : Dringend d'abord, puis le plus ancien. Une ligne = une personne,
//  un jour, une tâche (ou « ganzer Tag »), « seit », « dringend », l'anliegen s'il y en a un. « Öffnen » ouvre le
//  jour dans le lecteur (fil déplié) ; « Erledigt » (la GF seule : darf_schliessen) clôt sans réponse.
//  AUCUNE statistique par personne (ni nombre de points posés, ni classement) : seulement ce qui est ouvert.
// ============================================================
import { oderLuecke } from "../../../lib/planUngelesen.js"; import { useState } from "react";
import { tt } from "../../../i18n.js";
import { usePunkteOffen, useDialogAktion } from "../hooks.js";
import { offenePunkteSortiert } from "../logic.js";
import { tagesberichtDesignAn } from "../schalter.js";

const tagText = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : String(iso || ""); };
const fehlerAus = (r) => (r && typeof r === "object" && typeof r.fehler === "string" ? r.fehler : null);

export default function OffenePunkte({ namen = {}, onTagOeffnen }) {
  const { offen, laedt, fehler } = usePunkteOffen({ an: true });
  const { ausfuehren } = useDialogAktion();
  const [liste, setListe] = useState(true);
  const [aktFehler, setAktFehler] = useState(null);
  const punkte = offenePunkteSortiert(offen && offen.punkte);
  const dringend = punkte.filter((p) => p.dringend).length;
  const listeId = "dialog-offene-punkte";
  let design;
  try { design = tagesberichtDesignAn() === true; } catch { design = false; }

  // M8 design3c (clé tagesbericht:design ; AUS : la section d'hier, au même octet). Capture prod 3.png : vide = UNE
  //  ligne discrète ; avec des points = une vraie carte (en-tête, compte, liste à filets fins, actions à droite).
  if (design) {
    const erledigen = async (id) => setAktFehler(fehlerAus(await ausfuehren("punktErledigen", { id, ohneAntwort: true })));
    if (!fehler && !laedt && !punkte.length) {
      return (
        <section className="tb-dialog-punkte tb-cp-punkte" data-anker="tagesbericht.dialog.offen" data-leer="ja" aria-label={tt("Offene Punkte")}>
          <p className="tb-cp-ruhig"><span className="tb-cp-ruhig-zeichen" aria-hidden="true">✓</span>
            <strong>{tt("Offene Punkte")}</strong><span>{tt(oderLuecke("Keine offenen Punkte."))}</span></p>
        </section>
      );
    }
    return (
      <section className="tb-dialog-punkte tb-cp-punkte" data-anker="tagesbericht.dialog.offen" aria-labelledby="tbcp-punkte">
        <header className="tb-cp-punkte-kopf">
          <div className="tb-cp-punkte-titel">
            <h3 className="tb-cp-titel" id="tbcp-punkte">{tt("Offene Punkte")}</h3>
            <span className="tb-d3-pastille" data-kachel="braucht_gf">{tt("Braucht GF")} · {laedt ? "…" : fehler && !punkte.length ? "–" : punkte.length}</span>
            {dringend ? <span className="tb-d3-pastille" data-ton="gefahr">{dringend} {tt("dringend")}</span> : null}
          </div>
          <button type="button" className="tb-knopf tb-knopf--leise" aria-expanded={liste} aria-controls={listeId} onClick={() => setListe((x) => !x)}>
            {liste ? tt("Ausblenden") : tt("Anzeigen")}
          </button>
        </header>
        {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
        {liste ? (
          <ul className="tb-dialog-liste tb-cp-punkte-liste" id={listeId}>
            {punkte.map((p) => (
              <li key={p.id} className={"tb-dialog-punkt tb-cp-punkt" + (p.dringend ? " tb-dialog-punkt--dringend" : "")} data-punkt={p.id}>
                <div className="tb-cp-punkt-text">
                  <p className="tb-dialog-meta"><strong>{namen[p.profil_id] || p.name}</strong>{" · "}{tagText(p.datum)}{" · "}{p.titel || tt("ganzer Tag")}
                    {p.dringend ? <>{" "}<span className="tb-d3-pastille" data-ton="gefahr">{tt("dringend")}</span></> : null}</p>
                  {p.anliegen ? <p className="tb-dialog-text">{p.anliegen}</p> : null}
                </div>
                <div className="tb-dialog-aktionen">
                  {/* design3c (retour coordinatrice) : trois « Öffnen » or à la suite = trop d'or ; Öffnen en secondaire (contour), Erledigt en fantôme */}
                  {onTagOeffnen ? <button type="button" className="tb-knopf tb-cp-oeffnen" onClick={() => onTagOeffnen(p.profil_id, p.datum)}>{tt("Öffnen")}</button> : null}
                  {offen && offen.darf_schliessen ? <button type="button" className="tb-knopf tb-knopf--leise" onClick={() => erledigen(p.id)}>{tt("Erledigt")}</button> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        {aktFehler ? <p className="tb-fehler" role="alert">{aktFehler}</p> : null}
      </section>
    );
  }

  return (
    <section className="tb-dialog-punkte" data-anker="tagesbericht.dialog.offen" aria-label={tt("Offene Punkte")}>
      <div className="tb-kachel-reihe" role="group" aria-label={tt("Braucht GF")}>
        <button type="button" className="tb-kachel" data-kachel="braucht_gf" aria-expanded={liste} aria-controls={listeId}
          onClick={() => setListe((x) => !x)}>
          <span className="tb-kachel-wert">{laedt ? "…" : fehler && !punkte.length ? "–" : punkte.length}</span>{/* N1 (13.12) : non lu = « – », jamais « 0 » */}
          <span className="tb-kachel-label">{tt("Braucht GF")}</span>
          {dringend ? <span className="tb-hinweis">{dringend} {tt("dringend")}</span> : null}
        </button>
      </div>
      {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
      {liste ? (
        <div id={listeId}>
          <h3 className="tb-dialog-titel">{tt("Offene Punkte")}</h3>
          {!laedt && !fehler && !punkte.length ? <p className="tb-hinweis">{tt(oderLuecke("Keine offenen Punkte."))}</p> : null}
          <ul className="tb-dialog-liste">
            {punkte.map((p) => (
              <li key={p.id} className={"tb-dialog-punkt" + (p.dringend ? " tb-dialog-punkt--dringend" : "")} data-punkt={p.id}>
                <p className="tb-dialog-meta">
                  <strong>{namen[p.profil_id] || p.name}</strong>{" · "}{tagText(p.datum)}{" · "}{p.titel || tt("ganzer Tag")}
                  {p.dringend ? <>{" · "}<span className="tb-dialog-marke tb-dialog-marke--dringend">{tt("dringend")}</span></> : null}
                </p>
                {p.anliegen ? <p className="tb-dialog-text">{p.anliegen}</p> : null}
                <div className="tb-dialog-aktionen">
                  {onTagOeffnen ? <button type="button" className="tb-knopf tb-knopf-prim" onClick={() => onTagOeffnen(p.profil_id, p.datum)}>{tt("Öffnen")}</button> : null}
                  {offen && offen.darf_schliessen ? (
                    <button type="button" className="tb-knopf" onClick={async () => setAktFehler(fehlerAus(await ausfuehren("punktErledigen", { id: p.id, ohneAntwort: true })))}>
                      {tt("Erledigt")}
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
          {aktFehler ? <p className="tb-fehler" role="alert">{aktFehler}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
