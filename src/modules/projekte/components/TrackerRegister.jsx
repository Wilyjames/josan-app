// ============================================================
//  T51 · W3 — LE REGISTRE « NACHTRÄGE » DU TRACKER (SPEC §2.5) : une ligne = un Nachtrag × une position,
//  colonnes B–O du tableur, « Übersicht je Los », filtres Los / Status / Position, pastille du Los,
//  groupe « ohne Los » (E16), ligne d'aide (B11). Calcul : ../trackerStatus.js (pur).
//
//  LECTURE SEULE dans ce wagon : les gestes du circuit (statut, motif, PDF, Bearbeiten) restent sur les
//  cartes d'aujourd'hui, juste dessous (ProjekteBereich) — une seule porte par geste. La saisie de la
//  Menge genehmigt à la décision attend que la commande de src/lib la transmette (FAUTE à A.chef-lib,
//  docs/T51-W3-PLAN.md §3.3) ; d'ici là, la Menge accordée affichée = la Menge demandée (E4).
//  AUS (read_from["projekte:nachtrag_tracker"] absent) : ProjekteBereich ne le monte pas ; `an={false}` : rien.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : pas de liste native
import {
  TRACKER_WOERTER, TRACKER_HILFE, appStatusWort,
  registerZeilen, uebersichtJeLos, registerFiltern,
} from "../trackerStatus.js";
import { schalterAn } from "../../../data/backendFlag.js"; import { NACHTRAG_MODELL_SCHALTER, modellProjekt } from "../nachtragModell.js";   // M11 : le registre du modèle remplace celui-ci

const eur = (x) => (x == null ? "—" : (+x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €");
const zahl = (x) => (x == null ? "" : (+x).toLocaleString("de-DE", { maximumFractionDigits: 3 }));
const tag = (ts) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(ts || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

export default function TrackerRegister({ projekt, nachtraege = [], an = true }) {
  const ein = an !== false;   // la garde de l'interrupteur est au montage (ProjekteBereich)
  const lose = useMemo(() => (projekt && projekt.lose) || [], [projekt]);
  const mwstSatz = projekt && projekt.mwstSatz != null ? projekt.mwstSatz : null;   // W6 (Parameter) ; sans taux : pas de brutto
  const [filter, setFilter] = useState({ losId: "", wort: "", position: "", stornierteZeigen: false });
  const [offen, setOffen] = useState(() => new Set()); const [alleZeigen, setAlleZeigen] = useState(false);   // 04.12 (M3 point 6) : au téléphone, le détail est replié   // 04.12 (M11, M3 point 3) : les lignes dépliées du détail (bureau)
  const zeilen = useMemo(() => registerZeilen(nachtraege, lose, { mwstSatz }), [nachtraege, lose, mwstSatz]);
  if (!ein) return null;
  if (schalterAn(NACHTRAG_MODELL_SCHALTER) && modellProjekt(projekt)) return null;   // M11 (NACHTRAG-MODELL-1203) : projet du modèle → le registre vit dans la vue « Nachträge » du modèle
  const uebersicht = uebersichtJeLos(zeilen, lose, { mwstSatz });
  const sichtbar = registerFiltern(zeilen, filter);
  const positionen = [...new Set(zeilen.map((z) => z.position))].sort();
  const mitBrutto = mwstSatz != null;
  const setF = (p) => setFilter((f) => ({ ...f, ...p }));
  // M11 · PROJEKT-FORMAT-1204 (04.12, hotfix) : un registre VIDE ne montre plus deux en-têtes nus ni des filtres sans
  // objet — l'écran garde son seul état vide (« Noch keiner erfasst. »). Mise en forme seule : styles/projektFormat.js
  // (chiffres à droite, en-têtes qui se replient au lieu d'être coupés, filtres en barre d'outils AU-DESSUS du détail,
  // cartes étiquetées (data-lbl) quand la place manque — conteneur, pas l'écran).
  if (!zeilen.length) return null;
  // 04.12 (M11, M3 « PAS POSABLE », points 2 et 3) : des en-têtes COURTS, sur une ligne, en casse normale — le libellé
  // complet du tableur reste en infobulle (title) et dans l'étiquette des cartes (data-lbl). Au bureau, « Einzelne
  // Positionen » est un tableau compact de neuf colonnes ; le reste de la ligne (Preis, Daten, brutto, Bemerkung) se
  // déplie au clic. Au téléphone (≤ 620 px de conteneur), chaque ligne est une carte qui montre tout.
  const kopf = (kurz, lang) => <th title={tt(lang)} data-lang={tt(lang)}>{tt(kurz)}</th>;
  const umschalten = (k) => setOffen((o) => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  return (
    <div className="kf-item pj-reg" data-tracker="register">
      <b className="kf-item-t">{tt("Nachträge — Register")}</b>
      <div className="pj-reg-teil"><div className="pj-reg-u">{tt("Übersicht je Los")}</div>
      <div className="tbl-wrap">
        <table className="tbl" data-tracker="uebersicht"><thead><tr>
          {kopf("Los", "Los")}{kopf("Beantragt", "beantragt offen (Anz.)")}{kopf("Genehmigt", "genehmigt (Anz.)")}{kopf("Abgelehnt", "abgelehnt (Anz.)")}
          {kopf("Beantragt netto", "Beantragt offen netto")}{kopf("Genehmigt netto", "Genehmigt netto")}{mitBrutto && kopf("Genehmigt brutto", "Genehmigt brutto")}{kopf("NT · Pos.", "Nachträge · Positionen")}
        </tr></thead><tbody>
          {uebersicht.map((g) => (
            <tr key={g.losId || "__ohne"} data-los={g.losId || "__ohne"}>
              <td data-lbl={tt("Los")}>{g.los}</td><td data-lbl={tt("beantragt offen (Anz.)")} data-k={tt("beantragt")}>{g.beantragtOffen}</td><td data-lbl={tt("genehmigt (Anz.)")} data-k={tt("gen.")}>{g.genehmigt}</td><td data-lbl={tt("abgelehnt (Anz.)")} data-k={tt("abgel.")}>{g.abgelehnt}</td>
              <td data-lbl={tt("Beantragt offen netto")} data-k={tt("beantragt")}>{eur(g.beantragtOffenNetto)}</td><td data-lbl={tt("Genehmigt netto")} data-k={tt("genehmigt")}>{eur(g.genehmigtNetto)}</td>{mitBrutto && <td data-lbl={tt("Genehmigt brutto")} data-k={tt("brutto")}>{eur(g.genehmigtBrutto)}</td>}
              <td data-lbl={tt("Nachträge · Positionen")} data-k={tt("NT · Pos.")}>{g.nachtraege} · {g.positionen}</td>
            </tr>))}
        </tbody></table>
      </div></div>
      <div className={"pj-reg-teil pj-reg-einzeln" + (alleZeigen ? " auf" : "")}><div className="pj-reg-u">{tt("Einzelne Positionen")}</div>
      <button type="button" className="btn-ghost sm pj-reg-zeigen no-print" aria-expanded={alleZeigen} onClick={() => setAlleZeigen((x) => !x)}>{tt(alleZeigen ? "Einzelne Positionen ausblenden" : "Einzelne Positionen anzeigen")} ({sichtbar.length})</button>
      <div className="pj-reg-filter no-print" role="group" aria-label={tt("Filter")}>
        <label className="lbl">{tt("Los")}
          <JosanWahl className="inp" value={filter.losId} onChange={(e) => setF({ losId: e.target.value })}>
            <option value="">{tt("alle")}</option>
            {lose.map((l) => <option key={l.id} value={l.id}>{uebersicht.find((g) => g.losId === l.id)?.los || l.id}</option>)}
            {zeilen.some((z) => !z.losId) && <option value="__ohne">{tt("ohne Los")}</option>}
          </JosanWahl></label>
        <label className="lbl">{tt("Status")}
          <JosanWahl className="inp" value={filter.wort} onChange={(e) => setF({ wort: e.target.value })}>
            <option value="">{tt("alle")}</option>
            {TRACKER_WOERTER.map((w) => <option key={w} value={w}>{tt(w)}</option>)}
          </JosanWahl></label>
        <label className="lbl">{tt("Position")}
          <JosanWahl className="inp" value={filter.position} onChange={(e) => setF({ position: e.target.value })}>
            <option value="">{tt("alle")}</option>
            {positionen.map((p) => <option key={p} value={p}>{p}</option>)}
          </JosanWahl></label>
        <label className="lbl pj-reg-check"><input type="checkbox" checked={filter.stornierteZeigen} onChange={(e) => setF({ stornierteZeigen: e.target.checked })} /> {tt("stornierte zeigen")}</label>
      </div>
      <div className="tbl-wrap">
        <table className="tbl" data-tracker="zeilen"><thead><tr>
          {kopf("Los", "Los")}{kopf("NT-Nr.", "NT-Nr.")}{kopf("Pos.", "Position")}{kopf("Kurztext", "Kurztext")}<th className="pj-reg-mehr" title={tt("Preis €")}>{tt("Preis €")}</th>
          {kopf("Menge", "Menge beantragt")}{kopf("Betrag", "Betrag beantragt netto")}<th className="pj-reg-mehr" title={tt("beantragt am")}>{tt("beantragt am")}</th>{kopf("Status", "Status")}
          {kopf("Menge gen.", "Menge genehmigt")}<th className="pj-reg-mehr" title={tt("genehmigt am")}>{tt("genehmigt am")}</th>{kopf("Betrag gen.", "Betrag genehmigt netto")}{mitBrutto && <th className="pj-reg-mehr" title={tt("Budget-Wirkung brutto")}>{tt("Budget-Wirkung brutto")}</th>}<th className="pj-reg-mehr" title={tt("Bemerkung")}>{tt("Bemerkung")}</th>
          <th className="pj-reg-auf" aria-label={tt("Details")} />
        </tr></thead><tbody>
          {sichtbar.map((z) => [
            <tr key={z.schluessel} data-zeile={z.schluessel} data-wort={z.wort || "storniert"} className={offen.has(z.schluessel) ? "pj-reg-offen" : undefined}>
              <td data-lbl={tt("Los")}><span className={"kf-chip " + z.farbe}>{z.los}</span></td>
              <td data-lbl={tt("NT-Nr.")}>{z.nr}{z.nrKunde ? ` · ${z.nrKunde}` : ""}</td><td data-lbl={tt("Position")}>{z.position}</td><td data-lbl={tt("Kurztext")}>{z.kurztext}</td><td data-lbl={tt("Preis €")} className="pj-reg-mehr">{z.preis == null ? "—" : eur(z.preis)}</td>
              <td data-lbl={tt("Menge beantragt")}>{zahl(z.mengeBeantragt)}</td><td data-lbl={tt("Betrag beantragt netto")}>{eur(z.betragBeantragt)}</td><td data-lbl={tt("beantragt am")} className="pj-reg-mehr">{tag(z.beantragtAm)}</td>
              <td data-lbl={tt("Status")} title={appStatusWort(z.status)}>{z.wort ? tt(z.wort) : ""}{z.unter ? <span className="fns"> ({tt(z.unter)})</span> : null}</td>
              <td data-lbl={tt("Menge genehmigt")} className={z.mengeFehlt ? "rot" : undefined} data-menge-fehlt={z.mengeFehlt ? "1" : undefined}>{z.wirkung === "genehmigt" ? (z.mengeFehlt ? tt("fehlt") : zahl(z.mengeGenehmigt)) : ""}</td>
              <td data-lbl={tt("genehmigt am")} className="pj-reg-mehr">{tag(z.genehmigtAm)}</td><td data-lbl={tt("Betrag genehmigt netto")}>{eur(z.betragGenehmigt)}</td>{mitBrutto && <td data-lbl={tt("Budget-Wirkung brutto")} className="pj-reg-mehr">{eur(z.brutto)}</td>}<td data-lbl={tt("Bemerkung")} className="pj-reg-mehr">{z.bemerkung}</td>
              <td className="pj-reg-auf"><button type="button" className="btn-ghost sm pj-reg-knopf" aria-expanded={offen.has(z.schluessel)} aria-label={tt("Details")} title={tt("Details")} onClick={() => umschalten(z.schluessel)}><span className="pj-reg-chev" aria-hidden="true" /></button></td>
            </tr>,
            offen.has(z.schluessel) && <tr key={z.schluessel + ":d"} className="pj-reg-detail" data-detail={z.schluessel}><td colSpan={14 + (mitBrutto ? 1 : 0)}>
              <dl className="pj-reg-dl">
                <div><dt>{tt("Preis €")}</dt><dd className="tnum">{z.preis == null ? "—" : eur(z.preis)}</dd></div>
                <div><dt>{tt("beantragt am")}</dt><dd className="tnum">{tag(z.beantragtAm) || "—"}</dd></div>
                <div><dt>{tt("genehmigt am")}</dt><dd className="tnum">{tag(z.genehmigtAm) || "—"}</dd></div>
                {mitBrutto && <div><dt>{tt("Budget-Wirkung brutto")}</dt><dd className="tnum">{eur(z.brutto)}</dd></div>}
                <div className="pj-reg-dl-breit"><dt>{tt("Bemerkung")}</dt><dd>{z.bemerkung || "—"}</dd></div>
              </dl></td></tr>,
          ])}
        </tbody></table>
      </div></div>
      <div className="hint">{tt(TRACKER_HILFE)}</div>
    </div>
  );
}
