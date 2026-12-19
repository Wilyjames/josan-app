// ============================================================
//  Z1 · RACCORDEMENT 7 (13.12.2026) — LA MITARBEITER-APP REÇOIT SA BANDE ET SON TIROIR (concept ch. 6 « Terrain » :
//  « L'employé voit sa propre chaîne : Schicht, trajet, logement, matériel, documents à signer. Une seule prochaine
//  action. ») Clé zwilling:raccord_7_1213 ; AUS : rien monté, rien lu (Heute d'hier au caractère près).
//
//  EN LECTURE, pour ce qui le concerne LUI-MÊME :
//   · la bande, sur l'onglet Heute : sa prochaine Schicht (le plan, nextShifts), sa seule prochaine action, combien est
//     chez lui et combien chez le bureau ;
//   · le tiroir (un clic) : « Meine Schicht », « Meine Aufgaben », « Was mich betrifft » (les faits qui le visent, chez un
//     profil du bureau), ce qui n'a pas pu être lu.
//  Tout vient de SA chaîne (zwillingMa : useZwillingQuellen + ketteBauen, vue « ma » — les lectures et les droits de
//  « Mein Stand ») ; maStand filtre : jamais un montant, jamais une Krankmeldung, jamais un autre collègue. Aucun bouton
//  n'écrit ; jamais en vue empruntée (nurLesen). Styles propres (préfixe mzw-), clair et sombre, 390 px à 1440 px.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import { maOffen, NICHT_GELESEN } from "../../../lib/lesbarErledigt1215.js";
import { heuteIso } from "../../../lib/dates.js";
import { nextShifts } from "../../../lib/woche.js";
import { nurMeine } from "../../../lib/maNurId1219.js";   // I157 (19.12) : fix:ma_nur_id_1219, AUS = rien
import { ketteBauen } from "../../zwillingMa/kette.js";
import { useZwillingQuellen } from "../../zwillingMa/quellen.js";
import { raccord7An } from "./schalter.js";
import { maStand, naechsteSchicht } from "./stimme.js";
import { premiumUeberallAn } from "../premium/schalter.js"; import MaZwillingPremium from "../premium/MaZwillingPremium.jsx";   // Z1 D1 (13.12)
import { maEinfachAn } from "../../maHeute/components/DeinStand.jsx";
import { useMaJumeau, MaJumeauTeile } from "./MaJumeauTeil.jsx";   // ADAPT-JUMEAU-2 lot 6 (concept:jumeau_ablaeufe_1216 ; AUS : rien)

const CSS = `
.mzw{display:flex;flex-direction:column;gap:10px;margin:0 0 14px;padding:12px 14px;border:1px solid var(--linie-weich,var(--linie));border-radius:16px;background:linear-gradient(120deg,color-mix(in oklab,var(--akzent) 7%,var(--flaeche)),var(--flaeche) 60%);color:var(--tinte);min-width:0;max-width:100%;box-sizing:border-box}
.mzw *{box-sizing:border-box}
.mzw-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;min-width:0}
.mzw-marke{display:inline-flex;align-items:center;gap:6px;flex:none;padding:3px 10px 3px 6px;border-radius:999px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-sm);font-weight:700;letter-spacing:.02em}
.mzw-stand{flex:1 1 14rem;min-width:0;display:flex;flex-direction:column;gap:2px}
.mzw-stand b{font-size:var(--fs-md);font-weight:650;line-height:1.35;overflow-wrap:anywhere}
.mzw-stand span{font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.mzw-gesten{display:flex;flex-wrap:wrap;gap:6px;min-width:0}
.mzw-k{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;max-width:100%;padding:0 14px;border:1px solid var(--linie);border-radius:999px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md);font-weight:600;cursor:pointer;text-align:left;overflow-wrap:anywhere}
.mzw-k[data-haupt]{border-color:transparent;background:var(--tinte);color:var(--flaeche)}
.mzw-k:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.mzw-pille{display:inline-flex;align-items:center;min-height:20px;padding:0 8px;border-radius:999px;font-size:var(--fs-xs);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.mzw-pille[data-ton=rot]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.mzw-pille[data-ton=orange]{background:var(--st-warn-fl);color:var(--st-warn)}
.mzw-pille[data-ton=blau]{background:var(--st-info-fl);color:var(--st-info)}
.mzw-pille[data-ton=gruen]{background:var(--st-ok-fl);color:var(--st-ok)}
.mzw-pille[data-ton=grau]{background:var(--grund);color:var(--tx-muted)}
.mzw-schleier{position:fixed;inset:0;z-index:1200;background:color-mix(in srgb,#000 38%,transparent)}
.mzw-tiroir{position:fixed;z-index:1201;top:0;right:0;bottom:0;width:min(440px,100vw);display:flex;flex-direction:column;gap:14px;padding:16px 16px 24px;overflow-y:auto;overscroll-behavior:contain;background:var(--flaeche);color:var(--tinte);border-left:1px solid var(--linie);box-shadow:-12px 0 32px color-mix(in srgb,#000 22%,transparent)}
.mzw-tkopf{display:flex;align-items:center;justify-content:space-between;gap:10px}
.mzw-tkopf>div{min-width:0;flex:1 1 auto}
.mzw-tkopf>.mzw-k{flex:none;white-space:nowrap}
.mzw-tkopf h2{margin:0;font-size:var(--fs-xl);font-weight:700;outline:none}
.mzw-tiroir .mzw-tkopf h2[tabindex]:focus,.mzw-tiroir .mzw-tkopf h2[tabindex]:focus-visible{outline:none;box-shadow:none}
.mzw-tkopf p{margin:2px 0 0;font-size:var(--fs-sm);color:var(--tx-muted)}
.mzw-teil{display:flex;flex-direction:column;gap:6px;min-width:0}
.mzw-teil h3{margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.mzw-liste{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;border:1px solid var(--linie-weich,var(--linie));border-radius:12px;overflow:hidden}
.mzw-f{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-top:1px solid var(--linie-weich,var(--linie));min-width:0}
.mzw-f:first-child{border-top:0}
.mzw-fz{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;min-width:0}
.mzw-fz b{font-size:var(--fs-md);font-weight:650;overflow-wrap:anywhere}
.mzw-f small{font-size:var(--fs-sm);color:var(--tx-muted);overflow-wrap:anywhere}
.mzw-leise{margin:0;padding:10px 12px;border-radius:10px;background:var(--grund);font-size:var(--fs-md);color:var(--tx-body)}
.mzw-fuss{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
`;

const Ikon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="8" cy="12" r="5" /><circle cx="16" cy="12" r="5" />
  </svg>
);
const tagDe = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return "";
  const wt = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).getUTCDay()];
  return `${tt(wt)} ${m[3]}.${m[2]}.`;
};
const schichtText = (s) => (s ? [tagDe(s.datum), s.baustelle, s.uhrzeit].filter(Boolean).join(" · ") : "");

function Faden({ f }) {
  const wer = f.am === "ma" ? tt("Du bist dran") : f.wer ? `${tt("Am Zug")}: ${tt(f.wer)}` : "";
  const seit = f.seit ? `${tt("seit")} ${f.seit.slice(8, 10)}.${f.seit.slice(5, 7)}.` : "";
  return (
    <li className="mzw-f" data-faden={f.id} data-am={f.am || ""}>
      <div className="mzw-fz"><b>{tt(f.titel)}</b><span className="mzw-pille" data-ton={f.ton || "blau"}>{tt(f.zustand)}</span></div>
      {f.detail || wer || seit ? <small>{[f.detail, wer, seit].filter(Boolean).join(" · ")}</small> : null}
      {f.blockiert && f.grund ? <small>{tt("Blockiert")}: {tt(f.grund)}</small> : null}
    </li>
  );
}
function Teil({ titel, liste, leer, anker }) {
  return (
    <section className="mzw-teil" data-anker={anker} aria-label={tt(titel)}>
      <h3>{tt(titel)}{liste.length ? ` · ${liste.length}` : ""}</h3>
      {liste.length ? <ul className="mzw-liste">{liste.map((f) => <Faden key={f.id} f={f} />)}</ul> : <p className="mzw-leise">{tt(leer)}</p>}
    </section>
  );
}

/** Le tiroir, en lecture : sa Schicht, ses tâches, ce qui le vise. */
export function MaTiroir({ s, naechste, onZu }) {
  const kopf = useRef(null);
  const jumeau = useMaJumeau();
  useEffect(() => { if (kopf.current && kopf.current.focus) kopf.current.focus(); }, []);
  return (
    <>
      <div className="mzw-schleier" aria-hidden="true" onClick={onZu} />
      <aside className="mzw-tiroir" role="dialog" aria-modal="true" aria-labelledby="mzw-t" data-anker="zwilling.ma-tiroir"
        onKeyDown={(e) => { if (e.key === "Escape") onZu(); }}>
        <div className="mzw-tkopf">
          <div><h2 id="mzw-t" tabIndex={-1} ref={kopf}>{tt("Mein Zwilling")}</h2><p>{tt("Alles, was gerade über dich läuft — nur zum Lesen.")}</p></div>
          <button type="button" className="mzw-k" data-anker="zwilling.ma-tiroir.zu" onClick={onZu}>{tt("Schließen")}</button>
        </div>
        <section className="mzw-teil" data-anker="zwilling.ma-tiroir.schicht" aria-label={tt("Meine Schicht")}>
          <h3>{tt("Meine Schicht")}</h3>
          <p className="mzw-leise">{naechste ? <>{tt("Nächste Schicht")}: <b>{schichtText(naechste)}</b></> : tt("Im Plan steht gerade keine Schicht für dich.")}</p>
          {s && s.schicht.length ? <ul className="mzw-liste">{s.schicht.map((f) => <Faden key={f.id} f={f} />)}</ul> : null}
        </section>
        {!s ? <p className="mzw-leise" role="status">{tt("Wird geladen …")}</p> : (
          <>
            <Teil titel="Meine Aufgaben" liste={s.aufgaben} leer={maOffen(s) ? NICHT_GELESEN : "Bei dir liegt gerade nichts."} anker="zwilling.ma-tiroir.aufgaben" />
            <Teil titel="Was mich betrifft" liste={s.betrifft} leer={maOffen(s) ? NICHT_GELESEN : "Beim Büro liegt gerade nichts zu dir."} anker="zwilling.ma-tiroir.betrifft" />
            {s.laedt ? <p className="mzw-fuss" role="status">{tt("Einige Bereiche werden noch gelesen.")}</p> : null}
            {s.nichtLesbar.length ? <p className="mzw-fuss">{tt("Nicht lesbar")}: {s.nichtLesbar.map((t) => tt(t)).join(", ")}</p> : null}
          </>
        )}
        <MaJumeauTeile k={jumeau} />
        <p className="mzw-fuss">{tt("Handeln kannst du wie immer in den Reitern unten. Beträge stehen hier nie.")}</p>
      </aside>
    </>
  );
}

/** Le rendu, à partir d'un stand déjà calculé (bancs, scènes). */
export const MaZwillingDarstellung = (p) => (premiumUeberallAn() ? <MaZwillingPremium {...p} /> : <MaZwillingDarstellungHier {...p} />);   // Z1 D1 (13.12) : zwilling:premium_ueberall_1213 — AUS : le rendu d'hier
function MaZwillingDarstellungHier({ s = null, naechste = null, offen: offenStart = false }) {
  const [offen, setOffen] = useState(!!offenStart);
  const n = s ? s.aufgaben.length : null, b = s ? s.betrifft.length : null;
  return (
    <section className="mzw no-print" data-anker="zwilling.ma-band" aria-label={tt("Mein Zwilling")}>
      <style>{CSS}</style>
      <div className="mzw-kopf">
        <span className="mzw-marke"><Ikon />{tt("Zwilling")}</span>
        <div className="mzw-stand">
          <b>{naechste ? <>{tt("Nächste Schicht")}: {schichtText(naechste)}</> : tt("Keine Schicht im Plan")}</b>
          <span>{s ? `${n} ${tt("bei dir")} · ${b} ${tt("beim Büro")}` : tt("Wird geladen …")}</span>
        </div>
      </div>
      <div className="mzw-gesten">
        {s && s.naechste ? <button type="button" className="mzw-k" data-haupt="" data-geste="ma-naechste" onClick={() => setOffen(true)}>{tt("Zuerst")}: {tt(s.naechste.titel)}</button> : null}
        <button type="button" className="mzw-k" data-geste="ma-tiroir" aria-expanded={offen} onClick={() => setOffen(true)}>{tt("Mein Zwilling öffnen")}{n ? <> <span className="mzw-pille" data-ton="orange">{n}</span></> : null}</button>
      </div>
      {offen ? <MaTiroir s={s} naechste={naechste} onZu={() => setOffen(false)} /> : null}
    </section>
  );
}

function MitQuellen({ daten, me, name }) {
  const ma = useMemo(() => ({ id: (me && me.id) || "", name: name || "" }), [me, name]);
  const quellen = useZwillingQuellen({ sicht: "ma", ma, daten });
  const s = useMemo(() => maStand(ketteBauen({ ma, heute: heuteIso(), sicht: "ma", quellen })), [ma, quellen]);
  const weeks = daten && daten.weeks;
  const naechste = useMemo(() => { try { return naechsteSchicht(nurMeine(nextShifts({ weeks: Array.isArray(weeks) ? weeks : [] }, name), me && me.id)); } catch { return null; } }, [weeks, name, me]);   /* I157 : fix:ma_nur_id_1219 */
  return <MaZwillingDarstellung s={s} naechste={naechste} />;
}

/** @param {{ daten: {weeks, stammdaten}, me: object, name: string, nurLesen?: boolean, an?: boolean }} p */
export default function MaZwilling({ daten = null, me = null, name = "", nurLesen = false, an = undefined } = {}) {
  const ein = an === undefined ? raccord7An() : !!an;
  if (!ein || nurLesen || !name) return null;
  if (maEinfachAn()) return null;   // HOTFIX 5 (13.12, ma:zwilling_einfach_1213) : « Dein Stand » sur Heute remplace la bande et le tiroir (mots de bureau)
  return <MitQuellen daten={daten} me={me} name={name} />;
}
