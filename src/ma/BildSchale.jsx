// Importe wie MaSchlank.jsx : nur aus dem Start-Chunk (react, i18n) und ./maSchale.js.
import { useState } from "react";
import { tt } from "../i18n.js";
import { MA_REITER, MA_START_REITER, REITER_BILD, GLOCKE_BILD, BILD_CSS, anzeigeHier, namenHier, kopfWorte } from "./maSchale.js";

const heuteIso = (d = new Date()) => { const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tagKurz = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? `${WT[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).getUTCDay()]} ${m[3]}.${m[2]}.` : ""; };

/** MA-TELEFON 25.12 (clé perf:ma_erstes_bild_1225, AUS : jamais rendu) — le premier écran : la tête et la barre de l'app, et la Schicht gardée au milieu.
 *  La vraie semaine se dessine derrière et prend sa place. Rien d'inventé : sans Schicht gardée pour aujourd'hui, il n'existe pas (maSchlank.js schichtZuerst),
 *  le logo reste jusqu'à l'app. Aucun message : seul un onglet touché dit « Wird geöffnet … ». */
const Bild = ({ d, g = 22 }) => <svg width={g} height={g} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const zeitWort = (z) => String(z || "").replace(/^(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})$/, "$1 – $2");
function Tag({ z, heute = false }) {
  const [wt, dat] = tagKurz(z.tag || heuteIso()).split(" ");
  return <div className="masb-z"><div className={"masb-d" + (heute ? " heute" : "")}><small>{wt}</small><b>{(dat || "").slice(0, 2)}</b></div><div className={"masb-c" + (heute ? " heute" : "")}><b>{zeitWort(z.zeit)}</b><span>{z.ort}</span></div></div>;
}
export default function BildSchale({ account, karte, appDa }) {
  const [gewaehlt, setGewaehlt] = useState(null), jetzt = gewaehlt || (/^\/ma\/([a-z]+)/.exec((typeof window !== "undefined" && window.location.pathname) || "") || [])[1] || MA_START_REITER;
  const waehlen = (id) => { try { window.history.pushState(null, "", "/ma/" + id); if (appDa) window.dispatchEvent(new PopStateEvent("popstate")); } catch { /* Adresse gesperrt : die App öffnet ihren Start-Reiter */ } setGewaehlt(id); };   // l'app lit l'adresse, ou l'entend changer
  const [a] = useState(() => anzeigeHier()), k = kopfWorte(namenHier(account.mitarbeiter_id)), titel = (MA_REITER.find(([id]) => id === jetzt) || MA_REITER[1])[1], zeigt = karte && !gewaehlt;
  return (
    <div className={"masb" + (a.dunkel ? " dunkel" : "")} style={{ "--m": a.mal }}>
      <style>{BILD_CSS}</style>
      <header className="masb-k">
        <div className="masb-h"><small>{tt(k.wort)}{k.vorname ? <>, <i>{k.vorname}</i></> : null}</small><small>{k.datum}</small><b>{tt(titel)}</b></div>
        <span className="masb-r" aria-hidden="true"><Bild d={GLOCKE_BILD} g={18} /></span><span className="masb-a" aria-hidden="true">{k.kurz}</span>
      </header>
      <main className="masb-i">
        {zeigt ? <section aria-label={tt("Deine Schichten")} data-testid="ma-erstes-bild">
          {karte.heute ? <Tag z={karte.heute} heute /> : null}
          {karte.naechste ? <><p className="masb-w">{tt("Nächste Schicht")}</p><Tag z={karte.naechste} /></> : null}
        </section> : null}
        {gewaehlt ? <p role="status" aria-live="polite" className="masb-s">{tt("Wird geöffnet …")}</p> : null}
      </main>
      <nav className="masb-n">{/* pas de data-anker : lib/maStartPlan.js reconnaît à « ma-tabbar » que l'app est là, ce n'est pas encore le cas */}
        {MA_REITER.map(([id, wort]) => <button key={id} type="button" className={jetzt === id ? "on" : ""} aria-current={jetzt === id ? "page" : undefined} onClick={() => waehlen(id)}><Bild d={REITER_BILD[id]} /><span>{tt(wort)}</span></button>)}
      </nav>
    </div>
  );
}
