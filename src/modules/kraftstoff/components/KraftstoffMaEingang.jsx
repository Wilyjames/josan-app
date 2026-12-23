// ============================================================
//  HOTFIX BUREAU ② (Proprietaire 11.11 13:45Z) — « Neu von Mitarbeitern » :
//  « ici on doit pouvoir scrollen ». Le panneau commun (gemeinsam/MaAnfragen)
//  rangeait par Baustelle en répétant la KW à chaque groupe, et poussait la
//  page sans fin. Ici : Tag / KW / Monat (en-tête, compte), la Baustelle sur
//  chaque ligne, et une liste à hauteur BORNÉE qui défile — rien
//  d'inaccessible à 1366×768 ni à 1920×1080. Le panneau commun ne change pas
//  (il sert aussi à Material).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { datumDe } from "../../gemeinsam/modulNavigation.js";
import ZeitOrdnungWahl from "./ZeitOrdnungWahl.jsx";
import { useZeitOrdnung } from "../ordnungMerken.js";
import { maEingangNachZeit } from "../zeitOrdnung.js"; import { infoAn } from "../../zwillingRegler/verhalten/ressourcenInfo1223.js";
import "../ma-eingang.css";   // HOTFIX-KRAFT-CSS (11.11.2026) : la feuille du panneau, bornée à .kme

/** La hauteur bornée de la liste : défile dedans, la page reste lisible. */
export const MA_EINGANG_HOEHE = "min(55vh, 560px)";

/** HOTFIX-KRAFT-SCROLL-CSS (11.11.2026, « quand on scrolle pb de css ») — l'en-tête de
 *  jour / KW / Monat colle en haut de la LISTE (son propre conteneur de défilement, donc
 *  top:0 — la barre KW de la page est dans un autre défilement, elle n'est pas concernée).
 *  Son fond lisait `var(--bg-karte, var(--bg))` : aucune des deux n'existe dans l'app
 *  (index.css n'est pas chargé) → fond TRANSPARENT, la carte passait à travers la date.
 *  --flaeche est le fond réel de la carte (.lnp-gruppe), en clair (#FFFFFF) comme en
 *  sombre (#1B222D). Ebene 2 : au-dessus des cartes (sans z-index), sous la barre du
 *  haut (.mainbar, 40) et la barre du bas. */
const KOPF_FOND = "var(--flaeche, #fff)";
const KOPF_EBENE = 2;

/** HOTFIX-KRAFT-CSS ② (11.11.2026) — le titre d'une ligne est « Person · Kennzeichen »
 *  (kraftstoff/ausgabeRueckgabe.js, `grundzeile`). Sur un nom long, c'est la PLAQUE qui
 *  se faisait couper (« … · DA-AB… »), alors qu'elle compte plus que le nom de famille.
 *  On sépare au DERNIER « · » : le nom se coupe par ellipsis, la plaque reste entière.
 *  Sans séparateur (titre d'une seule pièce), tout part dans le nom — rien ne change.
 *  Gardée LOCALE : ce fichier n'exporte que son écran (règle react-refresh de la maison). */
function titelTeile(titel) {
  const t = String(titel == null ? "" : titel);
  const i = t.lastIndexOf(" · ");
  return i < 0 ? { name: t, kennzeichen: "" } : { name: t.slice(0, i), kennzeichen: t.slice(i + 3) };
}

export default function KraftstoffMaEingang({ eintraege = [], titel, baustelle = "", leer }) {
  const [ordnung, setOrdnung] = useZeitOrdnung("ma-eingang", "tag");
  const [auf, setAuf] = useState(() => !(infoAn() && eintraege.length > 0 && eintraege.every((e) => String(e && e.id).startsWith("ma:"))));   // ressourcen:info_1223 : les seules Anfragen sont déjà listées dessous, le bloc commence replié ; un nouveau Beleg le laisse ouvert
  const gruppen = useMemo(() => maEingangNachZeit(eintraege, ordnung, { baustelle }), [eintraege, ordnung, baustelle]);
  const n = gruppen.reduce((s, g) => s + g.anzahl, 0);
  return (
    <section className="lnp-gruppe kme" data-ordnung="ma-anfragen" data-anker="kraftstoff.ma-eingang"
      style={{ borderLeft: "3px solid var(--akzent)", padding: "var(--sp-3)", gap: "var(--sp-2)", marginBottom: "var(--sp-4)" }}>
      <button type="button" className="lnp-g-kopf" aria-expanded={auf} onClick={() => setAuf(!auf)}
        style={{ justifyContent: "space-between", background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit", textAlign: "left", minHeight: "var(--tap)" }}>
        <h4 style={{ margin: 0, fontSize: "var(--fs-md)" }} data-ordnung="ma-anfragen-titel">{`${tt(titel)} (${n})`}</h4>
        <span aria-hidden="true" style={{ color: "var(--tx-muted)" }}>{auf ? "▾" : "▸"}</span>
      </button>
      {auf && n > 0 && <div className="kme-ordnung"><ZeitOrdnungWahl wert={ordnung} onWahl={setOrdnung} anker="kraftstoff.ma-eingang-ordnung" /></div>}
      {auf && (n
        ? <div data-anker="kraftstoff.ma-eingang-liste" tabIndex={0} role="region" aria-label={tt(titel)}
          style={{ maxHeight: MA_EINGANG_HOEHE, overflowY: "auto", overscrollBehavior: "contain", paddingRight: 2 }}>
          {gruppen.map((g) => (
            <div key={g.schluessel} className="kme-gruppe" data-ordnung="ma-eingang-gruppe" data-gruppe={g.schluessel}>
              <div className="lnp-g-kopf kme-tag" style={{ justifyContent: "space-between", position: "sticky", top: 0, background: KOPF_FOND, zIndex: KOPF_EBENE }}>
                <b>{g.label}</b>
                <span className="lnp-zahl"><b>{g.anzahl}</b> {tt(g.anzahl === 1 ? "Eintrag" : "Einträge")}</span>
              </div>
              <ul className="lnp-liste">
                {g.eintraege.map((e) => (
                  <li key={e.id} className="lnp-zeile kme-zeile" data-ordnung="zeile" data-id={e.id} style={{ gap: "var(--sp-1)" }}>
                    <div className="lnp-kopf">
                      <span className="lnp-titel kme-titel">
                        <span className="kme-name">{titelTeile(e.titel).name}</span>
                        {titelTeile(e.titel).kennzeichen
                          ? <span className="kme-kz">{"· " + titelTeile(e.titel).kennzeichen}</span> : null}
                      </span>
                      {e.marke && e.marke.text ? <span className={"wchip " + (e.marke.ton || "gold")}>{tt(e.marke.text)}</span> : null}
                    </div>
                    <div className="lnp-meta" style={{ color: "var(--tx-muted)", fontSize: "var(--fs-xs)" }}>
                      {e.datum ? <span className="lnp-nr">{datumDe(e.datum)}</span> : null}
                      {[e.baustelle || tt("Ohne Baustelle"), ...(e.meta || [])].filter(Boolean).map((m, i) => <span key={i}>{m}</span>)}
                    </div>
                  </li>))}
              </ul>
            </div>))}
        </div>
        : <p className="lnp-hinweis" role="status">{tt(leer)}</p>)}
    </section>);
}
