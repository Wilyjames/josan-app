// ============================================================
//  T01 · LE VERBANDBUCH — le registre des Arbeitsunfälle (Verwaltung : vue « medizinisch » ;
//  Lohn : segment « Büro »). Monté seulement quand le schalter ma:arbeitsunfall est « an ».
//  La lecture est jugée au serveur (verbandbuch_lesen, lesen.verbandbuch) : un profil sans
//  le droit reçoit 42501 et ne voit RIEN ici, pas même le cadre.
//  Export PDF : la maison (lib/export/pdf.js#erzeugePremiumPdf), paysage.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useMemo, useRef, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";   // useRef : audit modA 08.12, la garde du geste est synchrone (deux taps dans le même tour = un appel)
import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { tt } from "../../../i18n.js";
import { arbeitsunfallRepository } from "../repository.js";
import { VERBANDBUCH_KOPF, verbandbuchZeilen, BEARBEITUNG_SCHALTER, unfallStand } from "../logic.js"; import { schalterAn } from "../../../data/backendFlag.js"; import { nkNachBearbeitung } from "../nkAuto.js";   // audit L6 (30.11) · C26 : la suite du registre, AUS = l'écran d'aujourd'hui
import { verbandbuchPdf } from "../verbandbuchPdf.js"; import { unfallBefund, unfallLage, unfallLageAn } from "../unfallLage.js"; import { useBefundMelden } from "../../zwillingRegler/verhalten/befundStand1224.js"; import { InfoListe } from "../../gemeinsam/info/InfoZeile.jsx"; import { erster } from "../../gemeinsam/info/info.js"; import { berlinTag } from "../../../lib/dates.js"; import GanzUnten from "../../gemeinsam/GanzUnten.jsx"; import { faelleZahl } from "../../../lib/entscheidungZeilen.js"; import DatumFeld from "../../../components/DatumFeld.jsx";   // agenten-datumfeld ③ : plus d'input de date nu

export default function Verbandbuch({ toast = null }) {
  const [liste, setListe] = useState(null);
  const [fehler, setFehler] = useState(null);
  const [takt, setTakt] = useState(0), [verboten, setVerboten] = useState(false); const bearbeitungAn = (() => { try { return schalterAn(BEARBEITUNG_SCHALTER); } catch { return false; } })(); const [busy, setBusy] = useState(null), [bgAm, setBgAm] = useState({}); const imFlug = useRef(false); const geste = async (r, bg) => { if (imFlug.current || busy || !r || !r.id) return; if (bg === "erstattet" && !bgAm[r.id]) { toast && toast(tt("Bitte das Datum der Unfallanzeige wählen"), "warn"); return; }   /* A3-PERSONAL 23.12 : ohne Datum schrieb der Server « heute » */ imFlug.current = true; setBusy(r.id); try { const neu = await arbeitsunfallRepository.bearbeiten(r.id, bg, bg === "erstattet" ? (bgAm[r.id] || null) : null); setListe((l) => (l || []).map((x) => (x && x.id === r.id ? { ...x, ...(neu || {}) } : x))); toast && toast(tt("Gespeichert")); void nkNachBearbeitung({ ...r, ...(neu || {}) }); } catch (e) { toast && toast(klartextBreit(tt((e && e.message) || "Nicht gespeichert")), "err"); } finally { imFlug.current = false; setBusy(null); } };   // C26 (audit L6) : AUS (défaut, carte illisible) → aucune colonne, aucun geste ; ligne collée : ce fichier est cité par numéro de ligne
  const tabRunde = useTabellenRunde(/^arbeitsunfaelle$/); useEffect(() => {
    let lebt = true;
    arbeitsunfallRepository.verbandbuch().then((l) => { if (lebt) { setListe(l); setFehler(null); } },
      (e) => { if (!lebt) return; if (e && e.code === "42501") setVerboten(true); else setFehler(klartextBreit((e && e.message) || "Verbandbuch nicht lesbar")); });
    return () => { lebt = false; };
  }, [takt, tabRunde]);
  const befund = useMemo(() => (bearbeitungAn && !fehler && !verboten ? unfallBefund(liste, berlinTag(new Date())) : null), [liste, fehler, verboten, bearbeitungAn]); useBefundMelden("verbandbuch", befund); if (verboten) return null;   // 24.12. : die Bande oben sagt dasselbe
  const zeilen = verbandbuchZeilen(liste || []); const lage = bearbeitungAn && !fehler && unfallLageAn() ? unfallLage(liste, berlinTag(new Date())) : null; const hin = ({ id }) => { const e = [...document.querySelectorAll("[data-unfall]")].find((x) => x.getAttribute("data-unfall") === id); if (e) e.scrollIntoView({ block: "center", behavior: "smooth" }); };
  return (
    <section className="sec" data-anker="verbandbuch">
      <div className="sec-h"><span className="sec-n">{secIkone("🩺")}</span>
        <span className="sec-t">{tt("VERBANDBUCH — ARBEITSUNFÄLLE")} ({liste ? zeilen.length : "…"})</span>
        <span className="sec-act no-print">
          <button className="btn-ghost sm" disabled={!liste} title={!liste ? tt("Das Verbandbuch wird noch geladen …") : ""} data-anker="verbandbuch.pdf"
            onClick={async () => { try { await verbandbuchPdf(liste); toast && toast(tt("PDF exportiert")); } catch { toast && toast(tt("Export fehlgeschlagen"), "err"); } }}>
            {tt("Als PDF exportieren")}</button>
        </span>
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Vertraulich — Gesundheitsdaten. Nur Verwaltung, Lohn, Geschäftsführung und Administration sehen diese Liste.")}</div>{lage && <GanzUnten anker="verbandbuch.lage-zuerst" titel="Arbeitsunfälle: was jetzt zählt" satz={lage.satz} zahl={lage.punkte.length} faelle={faelleZahl(lage.punkte)} zuerst={erster(lage.punkte)}><p data-testid="unfall-lage-satz"><b>{tt(lage.satz)}</b></p>{lage.punkte.length > 0 && <InfoListe punkte={lage.punkte} oeffnen={hin} />}</GanzUnten>}
        {fehler ? <div className="hint rot" role="alert">{tt(fehler)}</div>   // M9 (29.11) : `hint rot`, l'erreur de la maison (hier : `hint err`, sans règle nulle part : l'erreur s'affichait en note neutre)
          : liste === null ? <div className="hint">{tt("Wird geladen …")}</div>
            : !zeilen.length ? <div className="hint">{tt("Noch keine Arbeitsunfälle gemeldet.")}</div>
              : <div className="tbl-wrap"><table className="tbl">
                  <thead><tr>{VERBANDBUCH_KOPF.map((k) => <th key={k}>{tt(k)}</th>)}{bearbeitungAn && <th>{tt("Stand")}</th>}</tr></thead>
                  <tbody>{zeilen.map((z, i) => <tr key={(liste[i] && liste[i].id) || i} data-anker="verbandbuch.zeile" data-unfall={liste[i] && liste[i].id}>{z.map((c, j) => <td key={j}>{c}</td>)}{bearbeitungAn && <StandZelle r={liste[i]} busy={busy} bgAm={bgAm} setBgAm={setBgAm} geste={geste} />}</tr>)}</tbody>
                </table></div>}{fehler && <button type="button" className="btn-ghost sm no-print" data-anker="verbandbuch.erneut" onClick={() => setTakt((n) => n + 1)}>{tt("Erneut laden")}</button>}
      </div>
    </section>
  );
}

/** C26 (audit L6, 30.11.2026) : l'état d'une déclaration et ses gestes — seulement sous arbeitsunfall:bearbeitung_1130. */
function StandZelle({ r, busy, bgAm, setBgAm, geste }) {
  const st = unfallStand(r);
  const id = r && r.id;
  const zuBusy = !!busy;   // audit S38 : le nom dit « écriture en vol » (motif passager)
  return (
    <td data-anker="verbandbuch.stand" data-stand={st.key}>
      <div className="hint">{st.key === "erledigt" ? tt(st.text) : <b>{tt(st.text)}</b>}</div>
      <div className="no-print" style={{ display: "grid", gap: "var(--sp-2)", justifyItems: "start", marginTop: "var(--sp-2)" }}>
        {!(r && r.bearbeitet_am) && <button type="button" className="btn-ghost sm" disabled={zuBusy} data-anker="verbandbuch.bearbeitet" onClick={() => geste(r, null)}>{tt("Als bearbeitet markieren")}</button>}
        {r && r.arbeitsunfaehig === true && !r.bg_anzeige && <>
          <label className="hint">{tt("Unfallanzeige am")} <DatumFeld value={(bgAm && bgAm[id]) || ""} onChange={(e) => setBgAm((m) => ({ ...m, [id]: e.target.value }))} /></label>
          <button type="button" className="btn-ghost sm" disabled={zuBusy} data-anker="verbandbuch.bg-erstattet" onClick={() => geste(r, "erstattet")}>{tt("BG-Unfallanzeige erstattet")}</button>
          <button type="button" className="btn-ghost sm" disabled={zuBusy} data-anker="verbandbuch.bg-nicht-noetig" onClick={() => geste(r, "nicht_noetig")}>{tt("Keine BG-Anzeige nötig (AU ≤ 3 Tage)")}</button>
        </>}
        {/* audit modA 08.12 — L'IMPASSE « nicht nötig ». Une AU d'abord courte puis prolongée au-delà de trois jours rend la
            BG-Unfallanzeige obligatoire (§ 193 SGB VII) ; la porte (20261130160200) accepte erstattet après nicht_noetig,
            l'écran n'en offrait plus aucun geste. Même porte, même date, même suite (NK). */}
        {r && r.arbeitsunfaehig === true && r.bg_anzeige === "nicht_noetig" && <>
          <label className="hint">{tt("Unfallanzeige am")} <DatumFeld value={(bgAm && bgAm[id]) || ""} onChange={(e) => setBgAm((m) => ({ ...m, [id]: e.target.value }))} /></label>
          <button type="button" className="btn-ghost sm" disabled={zuBusy} data-anker="verbandbuch.bg-doch-erstattet" onClick={() => geste(r, "erstattet")}>{tt("BG-Unfallanzeige doch erstattet (AU länger als 3 Tage)")}</button>
        </>}
      </div>
    </td>
  );
}
