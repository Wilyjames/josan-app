// ============================================================
//  N4 · 13.12.2026 — ligne 134 : la Wochenprognose Kraftstoff dans le Vorausblick (clé zwilling:vorausblick_kraftstoff_1213).
//  Les sources sont celles que la Lage donne déjà au Vorausblick (`quellen()` : plan, Stammdaten avec mitarbeiter et
//  preis) ; la prévision est celle de l'onglet Buchhaltung (useWochenPrognosen). AUS : rien n'est lu, rien n'est rendu.
//  `eigeneKarte` : rendu en carte propre (sous le Vorausblick premium) ; sinon, une partie du Vorausblick classique.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { heuteIso } from "../../../../lib/dates.js";
import { useWochenPrognosen } from "../../../kraftstoff/hooks.js";
import { vbKraftstoffAn, naechsteWochen, kraftstoffVorausblick, euroDe } from "../kraftstoffVorausblick.js";
import { CSS as VB_CSS } from "./Vorausblick.jsx";

const kurzTag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };

function Inhalt({ quellen }) {
  const q = (typeof quellen === "function" ? quellen() : null) || {};
  const sd = q.sd || {};
  const wochen = useMemo(() => naechsteWochen(Array.isArray(q.weeks) ? q.weeks : null, heuteIso()), [q.weeks]);
  const r = useWochenPrognosen({ weeks: wochen || [], mitarbeiter: Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [],
    preisEurL: +sd.preis || null, enabled: !!wochen && wochen.length > 0 });
  const kv = wochen && !r.fehler ? kraftstoffVorausblick(r.prognosen, wochen) : { stand: "nicht_gemessen" };
  return (
    <div className="z6v-teil" data-teil="kraftstoff" data-anker="zwilling.vorausblick-kraftstoff">
      <h4>{tt("Kraftstoff-Prognose (Tankgeld laut Plan)")}</h4>
      {!wochen ? <p className="z6v-hinweis">{tt("Nicht gemessen — der Wochenplan ist nicht geladen.")}</p>
        : !wochen.length ? <p className="z6v-ruhe"><i aria-hidden="true">✓</i>{tt("Keine Woche in den nächsten 4 Wochen geplant.")}</p>
        : r.fehler ? <p className="z6v-hinweis" role="alert">{tt("Nicht gemessen — Entfernungen, Fahrzeuge oder Regeln wurden nicht gelesen.")}</p>
        : r.laedt || kv.stand !== "gemessen" ? <p className="z6v-hinweis" role="status">{tt("Wird berechnet …")}</p> : (
          <>
            <ul className="z6v-kw">
              {kv.wochen.map((w) => (
                <li key={w.tag} className="z6v-kachel" data-kw={w.kw} {...(w.offen ? { "data-ton": "warn" } : {})}>
                  <b>{tt("KW")} {w.kw}{w.ab ? ` · ${tt("ab")} ${kurzTag(w.ab)}` : ""}</b>
                  <strong>{w.fahrten == null ? "—" : euroDe(w.eur)}</strong>
                  <span>{w.fahrten == null ? tt("nicht gemessen")
                    : !w.fahrten ? tt("keine Fahrt geplant") : `${w.fahrten} ${tt(w.fahrten === 1 ? "Fahrt" : "Fahrten")}${w.offen ? ` · ${w.offen} ${tt("ohne Preis")}` : ""}${w.geschaetzt ? ` · ${w.geschaetzt} ${tt("geschätzt")}` : ""}`}</span>
                </li>
              ))}
            </ul>
            {kv.offen ? <p className="z6v-hinweis" data-ton="warn">{tt("Teilweise gemessen — Fahrten ohne Preis zählen nicht in der Summe.")}</p> : null}
            {kv.summe != null ? <p className="z6v-hinweis">{tt("Summe der 4 Wochen")}: <b>{euroDe(kv.summe)}</b>{kv.vollstaendig ? "" : ` (${tt("mindestens")})`}</p> : null}
          </>
        )}
    </div>
  );
}

export default function VorausblickKraftstoff({ quellen = null, eigeneKarte = false }) {
  if (!vbKraftstoffAn() || !quellen) return null;
  if (!eigeneKarte) return <Inhalt quellen={quellen} />;
  return (
    <section className="sx-karte z6v" data-anker="zwilling.vorausblick-kraftstoff-karte" aria-label={tt("Kraftstoff-Prognose")}>
      <style>{VB_CSS}</style>
      <Inhalt quellen={quellen} />
    </section>
  );
}
