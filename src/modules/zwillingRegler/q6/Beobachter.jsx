// ============================================================
//  Z1 · Q6 ligne 168 (13.12.2026) — l'observateur à l'écran, sous le temps mort (Kette et colonne premium).
//  Une estimation se lit « ≈ … · geschätzt », jamais comme une mesure ; sans base suffisante, AUCUN chiffre, la raison
//  est dite. Clé zwilling:q6_konzept_1213 — AUS : rien (l'écran d'hier, au caractère près).
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { lw, stundenKlar } from "../leitstandPremium/lageHf1214.js"; import { ZeilenKnopf, beobachterZiel } from "../premium/kachelHf1214.jsx";
import { q6An } from "./schalter.js";
import { beobachterSchaetzen } from "./beobachter.js";

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const h = (x) => (hfTexteAn() ? stundenKlar(x) : `${NF.format(x)} ${tt("Std.")}`);
const pz = (q) => `${Math.round(q * 100)} %`;

const CSS = `
.zbo{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.zbo h4{margin:0;font-size:var(--tbd-t-sm);font-weight:700;color:var(--tbd-ink)}
.zbo ul{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zbo li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px var(--tbd-s3);min-width:0;padding:var(--tbd-s2) var(--tbd-s3);border:1px dashed var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zbo li b{font-size:var(--tbd-t-sm);font-weight:700;color:var(--tbd-ink);min-width:0;overflow-wrap:anywhere}
.zbo li strong{font-size:var(--tbd-t-lg);font-weight:750;font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--tbd-ink);text-align:right}
.zbo li strong[data-leer]{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zbo li small{grid-column:1/-1;font-size:var(--tbd-t-xs);line-height:1.4;color:var(--tbd-muted);overflow-wrap:anywhere}
.zbo-marke{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:var(--tbd-t-xs);font-weight:700;vertical-align:middle;color:var(--tbd-warn);background:color-mix(in oklab,var(--tbd-warn) 14%,transparent)}
.zbo-fuss{margin:0;font-size:var(--tbd-t-xs);line-height:1.45;color:var(--tbd-muted)}
`;

function Wert({ z }) {
  if (z.methode === "totzeit") return <strong data-geschaetzt="">{hfTexteAn() ? "ca. " : "≈ "}{h(z.schaetzungH)}<span className="zbo-marke">{tt("geschätzt")}</span></strong>;
  if (z.methode === "untergrenze") return <strong data-geschaetzt="">{hfTexteAn() ? "mindestens " : "≥ "}{h(z.mindestensH)}<span className="zbo-marke">{tt("geschätzt")}</span></strong>;
  if (z.methode === "vollstaendig" && z.geschaetzt) return <strong data-geschaetzt="">{hfTexteAn() ? "ca. " : "≈ "}{h(z.schaetzungH)}<span className="zbo-marke">{tt("geschätzt")}</span></strong>;
  if (z.methode === "vollstaendig") return <strong data-gemessen="">{h(z.gemessenH)}</strong>;
  return <strong data-leer="">{tt(lw(z.methode === "quelle_fehlt" ? "nicht gemessen" : "keine Schätzung"))}</strong>;
}

function Erklaerung({ z }) {
  // « gemessen 0 Std. » n'est dit que si l'observateur peut conclure ; sans base, rien qui contredise la chaîne
  const gem = z.gemessenH != null && (z.gemessenH > 0 || z.methode !== "keine") ? `${tt("gemessen")} ${h(z.gemessenH)}` : "";
  const bel = z.belegtH ? ` · ${h(z.belegtH)} ${tt("ohne Feststellung, aber mit Leistungsnachweis")}` : "";
  const ueber = z.ueberfaelligH ? ` · ${h(z.ueberfaelligH)} ${tt("überfällig: zählen als fehlend")}` : "";
  if (z.methode === "totzeit") return <small>{gem}{bel} · {h(z.unterwegsH)} {tt(lw("noch in der Totzeit"))} ({tt("bis")} {chiffresLageAn() ? wartezeitDauer(z.totzeitH, h) : h(z.totzeitH)}) · {tt("davon erwartet")} {pz(z.quote)} {tt("aus")} {z.n} {tt("älteren Schichten")} · {tt("Spanne")} {NF.format(z.spanne[0])}–{h(z.spanne[1])}{ueber}</small>;
  if (z.methode === "untergrenze") return <small>{tt(lw("Durchführung auf diesem Gerät nicht gelesen"))} · {tt(lw("untere Grenze aus eingegangenen Leistungsnachweisen"))} · {tt(lw("höchstens"))} {h(z.hoechstensH)} ({tt("bestätigt")})</small>;
  if (z.methode === "vollstaendig") return <small>{gem}{bel} · {tt(glossarWort(z.geschaetzt ? "nichts mehr in der Totzeit · Stunden mit Leistungsnachweis sind abgeleitet, nicht festgestellt" : "nichts mehr in der Totzeit — hier ist nichts zu schätzen"))}{ueber}</small>;
  if (z.methode === "quelle_fehlt") return <small>{tt(lw("Quelle auf diesem Gerät nicht gelesen — es wird nichts angenommen."))}</small>;
  const vorn = (x) => (gem || bel ? <>{gem}{gem ? bel : bel.replace(/^ · /, "")} · {x}</> : x);
  if (z.grund === "zu_wenig_verlauf") return <small>{vorn(<>{tt(lw("noch zu wenig Verlauf"))} ({z.n} {tt("von")} {z.mindest} {tt("älteren Schichten")})</>)}</small>;
  if (z.grund === "keine_totzeit") return <small>{vorn(tt(lw("die Totzeit ist noch nicht gemessen — ohne sie keine Schätzung")))}</small>;
  return <small>{tt(lw("Noch keine fällige, bestätigte Schicht."))}</small>;
}

/** Q6 l.168 : le bloc de l'observateur. `schichten` : planSchichten ; `totzeit` : totzeitMessen ; `gelesen` : { durch, ln }. */
export function BeobachterBlock({ schichten, totzeit, jetzt, gelesen, onGehZu = undefined }) {
  const an = q6An();
  const t = jetzt instanceof Date ? jetzt.getTime() : Date.parse(jetzt);
  const b = useMemo(() => (an ? beobachterSchaetzen(schichten, { jetzt: new Date(t), gelesen, totzeit }) : null),
    [an, schichten, t, gelesen && gelesen.durch, gelesen && gelesen.ln, totzeit]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!b) return null;
  return (
    <div className="zbo" data-anker="zwilling.kette.beobachter">
      <style>{CSS}</style>
      <h4>{tt(lw("Beobachter — geschätzter Ist-Stand"))}{chiffresLageAn() ? tt(beobachterSeit(schichten, t)) : null}</h4>
      <ul>
        {b.zeilen.map((z) => (
          <li key={z.key} data-beobachter-glied={z.glied} data-methode={z.methode}>
            <b>{hfTexteAn() ? tt(lw(z.label)) : <>{z.glied}. {tt(z.label)}</>}</b>
            <Wert z={z} />
            <Erklaerung z={z} />{onGehZu !== undefined && hfTexteAn() ? <ZeilenKnopf ziel={beobachterZiel(z, onGehZu)} /> : null}
          </li>
        ))}
      </ul>
      <p className="zbo-fuss">{tt(lw("Eine Schätzung ist keine Messung: sie zählt nicht in Lücke und Engpass und wird ersetzt, sobald die Messung eintrifft. Freigegeben (Lohn) wird nicht geschätzt."))}</p>
    </div>
  );
}
import { chiffresLageAn, wartezeitDauer, beobachterSeit } from "../../../lib/hotfixChiffresLage1215.js"; import { glossarWort } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:glossar_1216) ; AUS : tel quel */   // REPRISE 15.12 hotfix:chiffres_lage_1215 (L7, L9) — AUS : la durée en « Stunden »
