// ============================================================
//  Z1 · ÉTAPE 3 (13.12.2026) — « KETTE DER STUNDE » EN TÊTE DU LEITSTAND (clé zwilling:stundenkette_1213).
//  La chaîne de l'heure de la semaine : 7 maillons, l'Ist mesuré (jamais saisi), le Soll avec son origine, la perte de
//  chaque maillon, le goulot marqué ; un clic sur un maillon ouvre ses pertes par chantier. En dessous, les 8 conditions
//  en heures bloquées (ou dans leur unité). Chaque chiffre dit sa fraîcheur ; une estimation se dit « geschätzt » ; un
//  maillon non mesuré se dit « nicht gemessen ». La Leitung confirme ou remplace un Soll en un geste.
//  Clé AUS : jamais rendu.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { GLIEDER, STARTWERTE, sollAbleiten, sollJeGlied, frische, frischeText, SOLL_QUELLEN } from "../stundenKette.js";
import { sollSetzen, refusText, useStundenKetteDaten } from "../stundenKetteLaden.js";
import { ketteBerechnen, standText, kettePremiumAn, wahrheitAn } from "../kettePremium/wahrheit.js"; import KettePremium from "../kettePremium/KettePremium.jsx"; import { lvZeileText } from "../kettePremium/lvBeobachter.js"; import VertragListe, { LnFaktenListe } from "../kettePremium/VertragListe.jsx"; import { useMitLnFakten } from "../kettePremium/useLnFakten.js";   // HF1 (13.12) : fix:stundenkette_wahrheit_1213 · zwilling:kette_premium_1213
import KetteReste, { BedingungenInOrdnung } from "../conceptReste/KetteReste.jsx"; import { conceptResteAn } from "../conceptReste/schalter.js";   // Z1 C16 (13.12) : zwilling:concept_reste_1213 — AUS : rien

export const SK_TITEL = "Kette der Stunde";   // Q10 (13.12, ordre Z1) : sous fix:stundenkette_wahrheit_1213, la marque « Engpass » prend l'encre de la carte (sombre : 2,25 -> 6,7:1) ; AUS : la feuille d'hier à l'octet
const zskCss = () => (wahrheitAn() ? CSS.replace(".zsk-marke[data-ton=engpass]{background:var(--tbd-gefahr);border-color:transparent;color:#fff}", ".zsk-marke[data-ton=engpass]{background:var(--tbd-gefahr);border-color:transparent;color:var(--tbd-card,#fff)}") : CSS);
const fmt = (h) => (h == null ? "—" : `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(h)} h`);
const pz = (a) => `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(a * 100)} %`;
const QUELLE_KURZ = Object.freeze({ leitung: "Leitung", vertrag: "Vertrag", fristen: "Fristen", gesamt: "Gesamt-Soll", historie: "Historie", start: "Startwert" });

const CSS = `
.zsk.tb-modul[data-design]{display:flex;flex-direction:column;gap:var(--tbd-s4);margin:0;max-width:none;min-width:0;padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);box-shadow:var(--tbd-schatten);container-type:inline-size;container-name:zsk}
.zsk-kopf{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--tbd-s3) var(--tbd-s5);min-width:0}
.zsk-kopf h2{margin:0;font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.01em;color:var(--tbd-ink)}
.zsk-kopf p{margin:4px 0 0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body)}
.zsk-summe{display:flex;flex-wrap:wrap;gap:var(--tbd-s2)}
.zsk-pille{display:inline-flex;align-items:baseline;gap:6px;padding:6px var(--tbd-s3);border-radius:999px;border:1px solid var(--tbd-line-weich);background:var(--tbd-bg);font-size:var(--tbd-t-xs);color:var(--tbd-body);white-space:nowrap}
.zsk-pille b{font-size:var(--tbd-t-md);color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.zsk-pille[data-ton=gefahr]{background:var(--tbd-gefahr-fl);border-color:transparent;color:var(--tbd-gefahr)}.zsk-pille[data-ton=gefahr] b{color:var(--tbd-gefahr)}
.zsk-kette{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
@container zsk (min-width:720px){.zsk-kette{grid-template-columns:repeat(4,minmax(0,1fr))}}
@container zsk (min-width:980px){.zsk-kette{grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--tbd-s2)}.zsk-ist{font-size:var(--tbd-t-lg)}.zsk-glied{padding:var(--tbd-s3) 10px}}
.zsk-kette>li{display:flex;min-width:0}.zsk-glied{height:100%}
.zsk-glied{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0;width:100%;box-sizing:border-box;padding:var(--tbd-s3) var(--tbd-s3) var(--tbd-s3);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);color:inherit;font:inherit;text-align:left;cursor:pointer;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.zsk-glied:hover{border-color:var(--tbd-line)}
.zsk-glied:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zsk-glied[aria-pressed=true]{border-color:var(--tbd-ink);box-shadow:var(--tbd-schatten-hoch)}
.zsk-glied[data-engpass]{border-color:color-mix(in oklab,var(--tbd-gefahr) 55%,var(--tbd-line));background:var(--tbd-gefahr-fl)}
.zsk-glied-kopf{display:flex;align-items:center;min-height:20px;justify-content:space-between;gap:6px;min-width:0;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.02em;color:var(--tbd-muted)}
.zsk-glied-kopf span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zsk-nr{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:999px;background:var(--tbd-card);border:1px solid var(--tbd-line-weich);font-size:var(--fs-xs);font-variant-numeric:tabular-nums;flex:none}
.zsk-ist{font-size:var(--tbd-t-xl);font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--tbd-ink)}
.zsk-ist[data-leer]{font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-muted)}
.zsk-verlust{font-size:var(--tbd-t-xs);font-weight:650;font-variant-numeric:tabular-nums;color:var(--tbd-gefahr)}
.zsk-verlust[data-null]{color:var(--tbd-ok)}
.zsk-meta{display:flex;flex-wrap:wrap;gap:4px 8px;font-size:var(--fs-xs);line-height:1.35;color:var(--tbd-muted)}
.zsk-marke{display:inline-flex;align-items:center;min-height:20px;padding:0 7px;border-radius:999px;background:var(--tbd-card);border:1px solid var(--tbd-line-weich);font-size:var(--fs-xs);font-weight:600;color:var(--tbd-body);white-space:nowrap}
.zsk-marke[data-ton=engpass]{background:var(--tbd-gefahr);border-color:transparent;color:#fff}
.zsk-marke[data-ton=geschaetzt]{background:var(--tbd-info-fl);border-color:transparent;color:var(--tbd-info)}
.zsk-marke[data-ton=veraltet]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zsk-marke[data-ton=leitung]{background:var(--tbd-gold-blass);border-color:transparent;color:var(--tbd-gold-tief)}
.zsk-detail{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);min-width:0}
.zsk-detail h3{margin:0;font-size:var(--tbd-t-md);font-weight:650;color:var(--tbd-ink)}
.zsk-detail p{margin:0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body)}
.zsk-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;min-width:0}
.zsk-liste li{display:flex;align-items:baseline;justify-content:space-between;gap:var(--tbd-s3);padding:var(--tbd-s2) 0;border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-ink);min-width:0}
.zsk-liste li:first-child{border-top:0}
.zsk-liste li>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zsk-liste b{font-variant-numeric:tabular-nums;white-space:nowrap}
.zsk-soll{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zsk-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:0 var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap}
.zsk-knopf:hover:not(:disabled){border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zsk-knopf[data-haupt]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zsk-knopf:disabled{opacity:.5;cursor:default}
.zsk-knopf:focus-visible,.zsk-feld input:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zsk-feld{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zsk-feld input{width:4.5rem;border:0;background:transparent;color:var(--tbd-ink);font:inherit;font-variant-numeric:tabular-nums;text-align:right;outline:none}
.zsk-bed{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
@container zsk (min-width:720px){.zsk-bed{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container zsk (min-width:1080px){.zsk-bed{grid-template-columns:repeat(4,minmax(0,1fr))}}
.zsk-bed li{display:flex;align-items:center;justify-content:space-between;gap:var(--tbd-s2);padding:var(--tbd-s2) var(--tbd-s3);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-bg);font-size:var(--tbd-t-sm);color:var(--tbd-ink);min-width:0}
.zsk-bed li[data-rot]{border-color:color-mix(in oklab,var(--tbd-gefahr) 40%,var(--tbd-line-weich))}
.zsk-bed b[data-leer]{font-weight:600;color:var(--tbd-muted)}
.zsk-bed li>span{min-width:0;display:flex;flex-direction:column}
.zsk-bed small{font-size:var(--fs-xs);color:var(--tbd-muted)}
.zsk-bed b{font-variant-numeric:tabular-nums;white-space:nowrap}
.zsk-bed li[data-rot] b{color:var(--tbd-gefahr)}
.zsk h4{margin:0;font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-body)}
.zsk-hinweis{margin:0;font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zsk-meldung{margin:0;padding:var(--tbd-s2) var(--tbd-s3);border-radius:var(--tbd-r);font-size:var(--tbd-t-sm)}
.zsk-meldung[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}.zsk-meldung[data-ton=fehler]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
@media(max-width:640px){.zsk.tb-modul[data-design]{padding:var(--tbd-s4)}.zsk-glied{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:var(--tbd-s3)}
.zsk-glied>.zsk-glied-kopf{grid-column:1/-1}.zsk-glied>.zsk-meta{grid-column:1/-1}}
@media(pointer:coarse){.zsk-knopf,.zsk-feld{min-height:44px}}
`;

/** Le Soll de chaque maillon, en part du maillon 1 (Beauftragt), dans l'ordre des 6 sources. */
export function sollJeGlieder(serverSoll = [], historie = {}) {
  const ausLeitung = new Map((serverSoll || []).map((s) => [s.ziel, s]));
  const gesamt = ausLeitung.get("gesamt");
  const out = {};
  for (const g of GLIEDER) {
    if (g.nr === 1) continue;
    const l = ausLeitung.get(`glied:${g.nr}`);
    out[g.nr] = sollAbleiten({
      leitung: l && l.einheit === "anteil" ? { wert: Number(l.wert), stand: l.stand, bestaetigt: l.art === "bestaetigt" } : null,
      gesamt: gesamt && g.nr >= 5 && gesamt.einheit === "anteil" ? { wert: Number(gesamt.wert), stand: gesamt.stand } : null,
      historie: historie[g.nr] != null ? { wert: historie[g.nr] } : null,
      start: STARTWERTE[g.nr] != null ? { wert: STARTWERTE[g.nr] } : null,
    });
  }
  return out;
}

/** La vue pure (bancs, scène) : `daten` = { weeks, lnState, soll, stand } ; `faelle` = la file du Kompass. */
export function StundenKetteAnsicht(p) { return kettePremiumAn() ? <KettePremium {...p} sollJeGlieder={sollJeGlieder} /> : <StundenKetteAlt {...p} />; }   // HF1 : zwilling:kette_premium_1213 (AUS : la vue d'hier)
function StundenKetteAlt({ daten, faelle = [], heute, jetzt = new Date(), darf = false, setzen = sollSetzen, neu = () => {}, onGehZu = null, durchState = undefined }) {
  const [offen, setOffen] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [entwurf, setEntwurf] = useState("");
  const mitF = useMitLnFakten(daten);   // ligne 161
  const rechnung = useMemo(() => ketteBerechnen(mitF, faelle, heute), [mitF, faelle, heute]);   // HF1 : AUS = wochenMessen + ketteSumme + bedingungenMessen, comme hier
  const soll = useMemo(() => sollJeGlieder(daten && daten.soll ? daten.soll.soll : []), [daten]);

  const huelle = (kind) => (
    <section className="tb-modul zsk" data-design="ja" data-anker="zwilling.stundenkette" aria-label={tt(SK_TITEL)}>
      <style>{zskCss()}</style>
      <header className="zsk-kopf"><div><h2>{tt(SK_TITEL)}</h2>{kind}</div></header>
    </section>
  );
  if (!daten) return huelle(<p role="status">{tt("Kette der Stunde wird gemessen …")}</p>);
  if (!rechnung) return huelle(<p role="alert">{tt("Kette der Stunde: Wochenplan nicht gelesen.")} {tt("Keine Zahl wird geschätzt, solange der Plan fehlt.")}</p>);

  const { kette, bed } = rechnung;
  const basis = kette.glieder[0].wirksam;
  const f = frische(daten.stand, jetzt);
  const sel = offen ? kette.glieder[offen - 1] : null;
  const selSoll = offen ? soll[offen] : null;
  const geste = async (ziel, g, wert) => {
    setLaeuft(true); setMeldung(null);
    try {
      const r = await setzen({ ziel, geste: g, wert, einheit: wert == null ? null : "anteil", abgeleitet: selSoll ? { wert: selSoll.wert, quelle: selSoll.quelle } : null });
      if (r && r.fehler) setMeldung({ fehler: true, text: tt(refusText(r)) });
      else { setMeldung({ fehler: false, text: tt(g === "zuruecksetzen" ? "Wieder der abgeleitete Wert." : "Soll gespeichert.") }); setEntwurf(""); neu(); }
    } finally { setLaeuft(false); }
  };
  const bedRot = bed.filter((b) => b.faelle > 0);

  return (
    <section className="tb-modul zsk" data-design="ja" data-anker="zwilling.stundenkette" aria-label={tt(SK_TITEL)}>
      <style>{zskCss()}</style>
      <header className="zsk-kopf">
        <div>
          <h2>{tt(SK_TITEL)}</h2>
          <p>{tt("Jede beauftragte Stunde: geplant, bestätigt, durchgeführt, nachgewiesen, freigegeben — gemessen, nie eingetippt.")}</p>
        </div>
        <div className="zsk-summe">
          <span className="zsk-pille"><b>{fmt(basis)}</b>{tt("beauftragt")}</span>
          <span className="zsk-pille" data-ton={kette.luecke > 0 ? "gefahr" : undefined}><b>{fmt(kette.luecke)}</b>{tt("Lücke")}</span>
          {kette.engpass ? <span className="zsk-pille" data-ton="gefahr">{tt("Engpass")}: <b>{tt(GLIEDER[kette.engpass - 1].label)}</b></span> : null}
          {rechnung.zeitraum ? <span className="zsk-pille">{rechnung.zeitraum.text}</span> : null}<span className="zsk-pille" title={tt("Stand der Messung")}>{tt(rechnung.wahr ? standText(daten.stand, jetzt) : frischeText(f))}</span>
        </div>
      </header>
      <ol className="zsk-kette" aria-label={tt("Die sieben Glieder")}>
        {kette.glieder.map((g) => {
          const s = soll[g.nr];
          const sollH = s && basis != null ? sollJeGlied(basis, s.wert) : null;
          return (
            <li key={g.nr}>
              <button type="button" className="zsk-glied" aria-pressed={offen === g.nr} data-glied={g.key} {...(kette.engpass === g.nr ? { "data-engpass": "" } : {})}
                onClick={() => { setOffen(offen === g.nr ? null : g.nr); setMeldung(null); setEntwurf(""); }}>
                <span className="zsk-glied-kopf"><span>{tt(g.label)}</span><span className="zsk-nr">{g.nr}</span></span>
                {g.gemessen ? <span className="zsk-ist">{fmt(g.wirksam)}</span> : <span className="zsk-ist" data-leer="">{tt(g.status === "nicht_erfasst" ? "noch nicht erfasst" : "nicht gemessen")}</span>}
                {g.gemessen && g.nr > 1 ? <span className="zsk-verlust" {...(g.verlust ? {} : { "data-null": "" })}>{g.verlust ? `− ${fmt(g.verlust)}` : g.offen > 0 ? `${tt("kein Verlust")} · ${fmt(g.offen)} ${tt("offen")}` : tt("ohne Verlust")}</span> : null}
                <span className="zsk-meta">
                  {kette.engpass === g.nr ? <span className="zsk-marke" data-ton="engpass">{tt("Engpass")}</span> : null}
                  {g.geschaetzt ? <span className="zsk-marke" data-ton="geschaetzt">{tt("geschätzt")}</span> : null}
                  {s ? <span className="zsk-marke" {...(s.quelle === "leitung" ? { "data-ton": "leitung" } : {})}>{tt("Soll")} {pz(s.wert)}{sollH != null ? ` · ${fmt(sollH)}` : ""}</span> : null}
                  <span>{tt(DROLE_LABEL[g.profil] || g.profil)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {sel ? (
        <div className="zsk-detail" data-anker="zwilling.stundenkette.detail" data-glied={sel.key}>
          <h3>{sel.nr}. {tt(sel.label)} · {tt(sel.modul)}</h3>
          {sel.gemessen
            ? <p>{tt("Ist")}: <b>{fmt(sel.wirksam)}</b>{sel.quelle ? ` · ${tt("Quelle")}: ${tt(sel.quelle)}` : ""}{sel.nr > 1 ? ` · ${tt("Verlust")}: ${fmt(sel.verlust)}` : ""}</p>
            : <p>{tt("Dieses Glied wird hier noch nicht gemessen — es zählt weder als Verlust noch als erfüllt.")}</p>}
          {sel.stufen ? (   /* MESURE · ligne 30 : les sous-étapes du LN (clé zwilling:messung_alles_1213) */
            <>
              <h4>{tt("LN-Schritte")}</h4>
              <ul className="zsk-liste" data-anker="zwilling.stundenkette.ln_stufen">{sel.stufen.stufen.map((x) => <li key={x.key} data-stufe={x.key}><span>{tt(x.label)}</span><b>{fmt(x.stunden)}</b></li>)}</ul>
              <p>{tt("Quelle")}: {tt(sel.stufen.quelle)}</p>
            </>
          ) : null}
          {sel.lvBeobachter ? (   /* MESURE · ligne 20 : l'enveloppe LV estimée dès le plan confirmé (clé zwilling:messung_alles_1213) */
            <>
              <h4>{tt("Beobachter — LV-Hülle aus dem bestätigten Plan")}</h4>
              <ul className="zsk-liste" data-anker="zwilling.stundenkette.lv_beobachter">{sel.lvBeobachter.projekte.slice(0, 8).map((z) => <li key={z.id} data-lv-projekt={z.id}><span title={`${z.titel} — ${lvZeileText(z, fmt)}`}>{z.titel}</span><b>≈ {fmt(z.schaetzungH)} / {fmt(z.lvH)} · {tt("geschätzt")}</b></li>)}</ul>
              <p>{tt("Eine Schätzung ist keine Messung: sie zählt nicht in Lücke und Engpass.")} {tt("Quelle")}: {tt(sel.lvBeobachter.quelle)}</p>
            </>
          ) : null}
          {sel.jeProjekt && sel.jeProjekt.length ? (
            <>
              <h4>{tt("Verlust je Baustelle")}</h4>
              <ul className="zsk-liste">{sel.jeProjekt.slice(0, 8).map((p) => <li key={p.projekt}><span title={p.projekt}>{p.projekt}</span><b>− {fmt(p.verlust)}</b></li>)}</ul>
            </>
          ) : null}
          <VertragListe g={sel} mehr={kette.mehr || 0} />
          <LnFaktenListe g={sel} />
          {selSoll ? (
            <>
              <h4>{tt("Soll")}</h4>
              <p>{pz(selSoll.wert)} {tt("der beauftragten Stunden")} · {tt(SOLL_QUELLEN.find((q) => q.key === selSoll.quelle).label)}</p>
              {darf ? (
                <div className="zsk-soll">
                  {selSoll.quelle !== "leitung"
                    ? <button type="button" className="zsk-knopf" data-geste="soll-bestaetigen" disabled={laeuft} onClick={() => geste(`glied:${sel.nr}`, "bestaetigen", selSoll.wert)}>{tt("Übernehmen")}</button>
                    : <button type="button" className="zsk-knopf" data-geste="soll-zuruecksetzen" disabled={laeuft} onClick={() => geste(`glied:${sel.nr}`, "zuruecksetzen", null)}>{tt("Abgeleiteten Wert nehmen")}</button>}
                  <label className="zsk-feld">{tt("Neues Soll")}<input type="text" inputMode="decimal" value={entwurf} placeholder={String(R(selSoll.wert * 100))} aria-label={tt("Neues Soll in Prozent")}
                    onChange={(e) => setEntwurf(e.target.value.replace(/[^0-9.,]/g, ""))} />%</label>
                  <button type="button" className="zsk-knopf" data-haupt="" data-geste="soll-ersetzen" disabled={laeuft || !gueltig(entwurf)} title={!laeuft && !gueltig(entwurf) ? tt("Bitte einen Wert zwischen 0 und 100 % eingeben.") : undefined}
                    onClick={() => geste(`glied:${sel.nr}`, "ersetzen", Number(entwurf.replace(",", ".")) / 100)}>{tt("Ersetzen")}</button>
                </div>
              ) : null}
            </>
          ) : null}
          {meldung ? <p className="zsk-meldung" data-ton={meldung.fehler ? "fehler" : "ok"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
        </div>
      ) : null}
      {conceptResteAn() ? <KetteReste key={offen || 0} daten={daten} faelle={faelle} heute={heute} jetzt={jetzt} offen={offen} soll={soll} onGehZu={onGehZu} durchState={durchState} /> : null}
      <h4>{tt("Bedingungen")}{bedRot.length ? ` · ${bedRot.length} ${tt("offen")}` : ""}</h4>
      <ul className="zsk-bed" aria-label={tt("Bedingungen")}>
        {(conceptResteAn() ? bed.filter((b) => b.faelle) : bed).map((b) => (
          <li key={b.key} data-bedingung={b.key} {...(b.faelle ? { "data-rot": "" } : {})}>
            <span>{tt(b.label)}<small>{tt(DROLE_LABEL[b.profil] || b.profil)}</small></span>
            <b {...(b.status === "nicht_gemessen" || (b.status == null && b.faelle == null) ? { "data-leer": "" } : {})}>{b.status === "nicht_gemessen" || (b.status == null && b.faelle == null) ? tt("nicht gemessen") : !b.faelle ? tt("in Ordnung") : b.stunden != null ? `${fmt(b.stunden)} ${tt("blockiert")}` : `${b.faelle} ${tt(b.faelle === 1 ? "Fall" : "Fälle")}`}</b>
          </li>
        ))}
      </ul>{conceptResteAn() ? <BedingungenInOrdnung bed={bed} /> : null}
    </section>
  );
}
const R = (x) => Math.round(x * 10) / 10;
const gueltig = (s) => { const n = Number(String(s || "").replace(",", ".")); return s !== "" && Number.isFinite(n) && n >= 0 && n <= 100; };

/** L'écran monté (Leitstand) : lit ses données et rend la vue. `darf` : Geschäftsführung, Administrator. */
export default function StundenKette({ faelle = [], heute = "", darf = false, lesen = null, onGehZu = null } = {}) {
  const { daten, neu } = useStundenKetteDaten(heute, lesen ? { lesen } : {});
  return <StundenKetteAnsicht daten={daten} faelle={faelle} heute={heute} darf={darf && !!(daten && daten.soll && daten.soll.darf_regeln)} neu={neu} onGehZu={onGehZu} />;
}
