// ============================================================
//  Z1 · ÉTAPE 7 (13.12.2026) — LES OBJECTIFS DE LA CHAÎNE DE L'HEURE DANS LE REGLER.
//  Sous DEUX clés : zwilling:regler_1213 (la page) ET zwilling:stundenkette_1213 (la chaîne, étape 3). L'une éteinte :
//  rien n'est lu, rien n'est rendu — le Regler d'hier.
//  Chaque maillon 2–7 est un objectif : « part des heures beauftragées qui atteint ce maillon ». L'Ist est MESURÉ (la
//  même mesure que la « Kette der Stunde », jamais saisi ; un maillon non mesuré le dit) ; le Soll vient des six sources,
//  avec son origine ; la Leitung le confirme, le remplace ou revient au déduit — par la porte de l'étape 3
//  (zwilling_soll_setzen, table zwilling_soll de l'étape 3). Aucune porte neuve, aucune table neuve.
//  Aucun <select>, aucun champ date ; refus en allemand simple, jamais le message brut.
// ============================================================
import { wochenEinFenster, montagDer } from "../../../lib/einFenster1222.js";   // PLAN 1222 (fix:ein_fenster_1222 ; AUS : toutes les semaines lues)
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { GLIEDER, ketteSumme, wochenMessen, frische, frischeText, SOLL_QUELLEN, stundenKetteAn } from "../stundenKette.js";
import { sollSetzen as echtesSollSetzen, refusText, useStundenKetteDaten } from "../stundenKetteLaden.js";
import { sollJeGlieder } from "../components/StundenKette.jsx"; import { std as stdH } from "../premium/zahlen.js";

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const pz = (a) => (a == null ? "–" : `${NF.format(a * 100)} %`);
const std = (h) => (h == null ? "–" : stdH(h));   // PORTE-3 13.12 : durées en « Std. »
const gueltig = (s) => { const n = Number(String(s || "").replace(",", ".")); return s !== "" && Number.isFinite(n) && n >= 0 && n <= 100; };
const ton = (ist, soll) => (ist == null || soll == null ? null : ist >= soll ? null : ist >= soll - 0.05 ? "warn" : "gefahr");

/** Le calcul pur (bancs) : { basis, ziele: [{ nr, key, label, ist, stunden, gemessen, soll }] } ou null sans plan. */
export function kettenZieleRechnen(daten, heute) {
  if (!daten || !Array.isArray(daten.weeks)) return null;
  const m = wochenMessen(wochenEinFenster(daten.weeks, heute, montagDer), { lnState: daten.lnState, bis: heute, stand: daten.stand || null });
  const kette = ketteSumme(m.jeProjekt);
  const basis = kette.glieder[0].wirksam;
  const soll = sollJeGlieder(daten.soll ? daten.soll.soll : []);
  const ziele = kette.glieder.filter((g) => g.nr > 1).map((g) => ({
    nr: g.nr, key: g.key, label: g.label, stunden: g.gemessen ? g.wirksam : null, gemessen: !!g.gemessen,
    ist: g.gemessen && basis ? Math.round((g.wirksam / basis) * 10000) / 10000 : null, soll: soll[g.nr] || null,
  }));
  return { basis, engpass: kette.engpass, ziele };
}

/** La vue (bancs, scène) : `daten` = { weeks, lnState, soll, stand }. */
export function KettenZieleAnsicht({ daten, heute, jetzt = new Date(), setzen = echtesSollSetzen, neu = () => {}, offenStart = null }) {
  const [offen, setOffen] = useState(offenStart);
  const [entwurf, setEntwurf] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const r = useMemo(() => kettenZieleRechnen(daten, heute), [daten, heute]);
  const darf = !!(daten && daten.soll && daten.soll.darf_regeln === true);
  const kopf = (
    <div className="zrg-block-kopf">
      <h3 style={{ margin: 0 }}>{tt("Kette der Stunde")}</h3>
      <span className="zrg-meta">{daten && daten.stand ? tt(frischeText(frische(daten.stand, jetzt))) : tt("Anteil der beauftragten Stunden je Glied")}</span>
    </div>
  );
  if (!daten) return <section className="zrg-block" data-anker="zwilling.regler.kette">{kopf}<p className="zrg-hinweis" role="status">{tt("Wird gemessen …")}</p></section>;
  if (!r) return <section className="zrg-block" data-anker="zwilling.regler.kette">{kopf}<p className="zrg-hinweis" role="alert">{tt("Nicht gemessen — der Wochenplan ist nicht geladen.")}</p></section>;
  const sel = offen ? r.ziele.find((z) => z.nr === offen) : null;
  const geste = async (g, wert) => {
    setLaeuft(true); setMeldung(null);
    try {
      const x = await setzen({ ziel: `glied:${sel.nr}`, geste: g, wert, einheit: wert == null ? null : "anteil", abgeleitet: sel.soll ? { wert: sel.soll.wert, quelle: sel.soll.quelle } : null });
      if (x && x.fehler) setMeldung({ fehler: true, text: tt(x.code === "23514" && q1KonzeptAn() ? Q1_OHNE_MESSUNG : refusText(x)) });   // HF2 Q1 #21
      else { setMeldung({ fehler: false, text: tt(g === "zuruecksetzen" ? "Wieder der abgeleitete Wert." : "Soll gespeichert.") }); setEntwurf(""); neu(); }
    } finally { setLaeuft(false); }
  };
  return (
    <section className="zrg-block" data-anker="zwilling.regler.kette">
      {kopf}
      <p className="zrg-hinweis">{tt("Jedes Glied ist ein Ziel: welcher Anteil der beauftragten Stunden es erreicht — gemessen, nie eingetragen.")} {r.basis ? `${tt("Beauftragt")}: ${std(r.basis)}.` : ""}</p>
      <ul className="zrg-raster" aria-label={tt("Ziele der Kette")}>
        {r.ziele.map((z) => {
          const t = ton(z.ist, z.soll && z.soll.wert);
          return (
            <li key={z.nr}>
              <button type="button" className="zrg-ziel" data-kettenziel={z.key} aria-pressed={offen === z.nr}
                onClick={() => { setOffen(offen === z.nr ? null : z.nr); setEntwurf(""); setMeldung(null); }}>
                <b>{z.nr}. {tt(z.label)}{r.engpass === z.nr ? <span className="zrg-marke" data-ton="warn" style={{ marginLeft: 8 }}>{tt("Engpass")}</span> : null}</b>
                <div className="zrg-balken" {...(t ? { "data-ton": t } : {})}><i style={{ width: `${z.gemessen ? Math.max(2, Math.min(100, (z.ist || 0) * 100)) : 0}%` }} /></div>
                <span>{z.gemessen ? `${tt("Ist")} ${pz(z.ist)}` : tt("nicht gemessen")} · {tt("Soll")} {z.soll ? pz(z.soll.wert) : "–"}{z.soll && z.soll.quelle !== "leitung" ? ` (${tt("abgeleitet")})` : ""}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {sel ? (
        <div className="zrg-block" data-anker="zwilling.regler.kette.ziel" data-kettenziel={sel.key}>
          <div className="zrg-block-kopf"><h3>{sel.nr}. {tt(sel.label)}</h3>
            <span className="zrg-meta">{sel.gemessen ? `${tt("Ist")} ${pz(sel.ist)} · ${std(sel.stunden)}` : tt("Dieses Glied wird noch nicht gemessen — es zählt weder als Verlust noch als erfüllt.")}</span></div>
          {sel.soll ? <p className="zrg-hinweis">{tt("Soll")} {pz(sel.soll.wert)} · {tt((SOLL_QUELLEN.find((q) => q.key === sel.soll.quelle) || {}).label || "")}</p> : null}
          {darf && sel.soll && !sel.gemessen && q1KonzeptAn() ? (   /* HF2 Q1 #21 : pas d'objectif sans mesure — aucune saisie, la raison dite ; « Wieder ableiten » reste */
            <div className="zrg-soll" data-q1-ohne-messung="">
              <p className="zrg-hinweis" role="note">{tt(Q1_OHNE_MESSUNG)}</p>
              {sel.soll.quelle === "leitung" ? <button type="button" className="zrg-knopf" data-geste="kette-soll-zuruecksetzen" disabled={laeuft} onClick={() => geste("zuruecksetzen", null)}>{tt("Wieder ableiten")}</button> : null}
            </div>
          ) : darf && sel.soll ? (
            <div className="zrg-soll">
              {sel.soll.quelle !== "leitung"
                ? <button type="button" className="zrg-knopf" data-geste="kette-soll-bestaetigen" disabled={laeuft} onClick={() => geste("bestaetigen", sel.soll.wert)}>{tt("Übernehmen")}</button>
                : <button type="button" className="zrg-knopf" data-geste="kette-soll-zuruecksetzen" disabled={laeuft} onClick={() => geste("zuruecksetzen", null)}>{tt("Wieder ableiten")}</button>}
              <input className="zrg-eingabe" type="text" inputMode="decimal" value={entwurf} placeholder={NF.format(sel.soll.wert * 100)} aria-label={tt("Neues Soll in Prozent")}
                onChange={(e) => setEntwurf(e.target.value.replace(/[^0-9.,]/g, ""))} />
              <button type="button" className="zrg-knopf" data-haupt="" data-geste="kette-soll-ersetzen" disabled={laeuft || !gueltig(entwurf)} title={!laeuft && !gueltig(entwurf) ? tt("Bitte einen Wert zwischen 0 und 100 % eingeben.") : undefined}
                onClick={() => geste("ersetzen", Number(entwurf.replace(",", ".")) / 100)}>{tt("Ersetzen")}</button>
            </div>
          ) : null}
          {meldung ? <p className="zrg-meldung" data-ton={meldung.fehler ? "fehler" : "ok"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
        </div>
      ) : null}
    </section>
  );
}

/** Le montage dans l'onglet « Ziele » : clé de l'étape 3 éteinte → null (le Regler d'hier). `lesen` : bancs, scène. */
export default function KettenZiele({ heute = "", lesen = null, setzen } = {}) {
  const an = stundenKetteAn();
  const { daten, neu } = useStundenKetteDaten(heute || new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), lesen ? { lesen } : {});
  if (!an) return null;
  return <KettenZieleAnsicht daten={daten} heute={heute || new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })} neu={neu} {...(setzen ? { setzen } : {})} />;
}
// HF2 · Q1 #21 (clé zwilling:q1_konzept_1213) : le serveur refuse un Soll sans mesure fraîche (20261213740200) ; l'écran le dit avant.
const Q1_OHNE_MESSUNG = "Kein Soll ohne Messung — es lässt sich festlegen, sobald eine Woche gemessen ist.";
import { q1KonzeptAn } from "../q1Konzept/q1Konzept.js";
