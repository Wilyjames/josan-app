// ============================================================
//  Z1 · N3 « reste Q2 », A5 = ligne 159 de C (13.12.2026) — LA CARTE « VOM EREIGNIS GESTARTET » (clé n3:q2_reste_1213 ;
//  la clé se lit chez l'appelant — AblaufKontrolle.jsx ; AUS : jamais montée). Visible de qui décide des propositions du
//  Netz (Geschäftsführung, Administrator, Einsatzleitung), jugé sur le profil PRINCIPAL ; un autre profil : rien.
//  Chaque événement qui a posé son Ablauf : l'Ablauf, l'événement, l'heure, et où il en est (gestartet, wartet auf Ja,
//  Stufe 0). « Zu den Vorschlägen » ouvre l'onglet Abläufe, où la Leitung dit Ja ou Nein — rien n'est décidé ici.
//  Pièces premium du Zwilling (jetons de la maison, clair et sombre), de 390 à 2560 px ; aucun <select>, aucun champ date.
// ============================================================
import { useCallback, useEffect, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { zuSchirm } from "../../suche/ziel.js";
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpListe, ZpZeile, ZpStatus, ZpAktion, ZpLeer, ZpFehler, ZpFuss } from "../premium/Teile.jsx";
import { ereignisStartsLesen, ereignisStartDarf, startStand, startMeta, startSatz } from "./ereignisStart.js"; import { vorschlaegeKnopfSichtbar, VORSCHLAEGE_HINWEIS } from "../../../lib/fixProfileSicht1216.js";   // FIX-PROFILS 16.12 G10 (fix:profile_sicht_1216 ; AUS : le bouton d'hier)

const ZEIGEN = 6;
const CSS = `
.n3es-ikon{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:10px;background:var(--st-info-fl, var(--grund));color:var(--st-info, var(--tinte))}
.n3es-ikon[data-stand=ok]{background:var(--st-ok-fl);color:var(--st-ok)}
.n3es-ikon[data-stand=warn]{background:var(--st-warn-fl);color:var(--st-warn)}
.n3es-satz{margin:4px 0 0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.n3es-fuss{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px}
`;

function Blitz() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>;
}

function Start({ s, erst }) {
  const st = startStand(s);
  return (
    <ZpZeile erst={erst} vorne={<span className="n3es-ikon" data-stand={st.stand}><Blitz /></span>}
      titel={s.name || s.ablauf} meta={tt(startMeta(s))} data-ablauf={s.ablauf} data-art={s.art}
      rechts={<>{<ZpStatus stand={st.stand}>{tt(st.wort)}</ZpStatus>}{s.engpass ? <ZpStatus stand="warn">{tt("Engpass zuerst")}</ZpStatus> : null}</>}
      mehr={<p className="n3es-satz">{tt(st.satz)}</p>} />
  );
}

/** @param {{ lesen?: Function, start?: object, drole?: string }} props — `lesen`/`start`/`drole` : bancs et scène */
export default function EreignisStartKarte({ lesen = ereignisStartsLesen, start = null, drole = null, glied = null }) {   // glied : N3 ligne 24
  const rolle = drole != null ? drole : (() => { try { const a = verlaufAkteur(); return (a && a.drole) || ""; } catch { return ""; } })();
  const darf = ereignisStartDarf(rolle);
  const [d, setD] = useState(start);
  const [alle, setAlle] = useState(false);
  const laden = useCallback(async () => { setD(await lesen({ drole: rolle })); }, [lesen, rolle]); useTabellenRuf(/^(netz_motor_|tagesbericht_netz_vorschlaege$|zwilling_ablauf_stufe$)/, laden, !!darf && !start);
  useEffect(() => {
    if (!darf || start) return undefined;
    let lebt = true;
    Promise.resolve().then(() => lesen({ drole: rolle })).then((r) => { if (lebt) setD(r); });
    return () => { lebt = false; };
  }, [darf, lesen, start, rolle]);
  if (!darf) return null;
  const liste = startsNachEngpass(d && !d.fehler && Array.isArray(d.starts) ? d.starts : [], glied);   // N3 ligne 24 : ce qui touche le goulot d'abord
  const sicht = alle ? liste : liste.slice(0, ZEIGEN);
  const laeuft = liste.filter((s) => s.gestartet).length;
  const wartet = liste.filter((s) => !s.gestartet && (s.stand === "offen" || s.stand === "ohne")).length;
  const null0 = liste.filter((s) => Number(s.stufe) === 0 && !s.gestartet).length;
  const zuVorschlaegen = () => { try { zuSchirm("tagesberichte_team", "ablauf"); } catch { /* hors coque : rien */ } };
  return (
    <Zp anker="zwilling.ereignis_start">
      <style>{CSS}</style>
      <ZpKarte labelledby="n3es-t">
        <ZpKopf marke={tt("Zwilling · Abläufe")} titel={tt("Vom Ereignis gestartet")} id="n3es-t"
          satz={d && !d.fehler ? tt(startSatz(d)) : tt("Welche Ereignisse ihren Ablauf selbst angestoßen haben — und was noch auf Ja wartet.")}
          zahl={d && !d.fehler ? { wert: String(liste.length), label: tt(liste.length === 1 ? "Ereignis" : "Ereignisse"), ton: wartet ? "warn" : "ok" } : null} />
        {!d ? <ZpLeer neutral titel={tt("Ereignisse werden gelesen …")} /> : null}
        {d && d.fehler ? <ZpFehler titel="Die gestarteten Abläufe konnten nicht gelesen werden." text={tt("Die Ablauf-Kontrolle oben bleibt davon unberührt.")} onErneut={laden} /> : null}
        {d && !d.fehler && !liste.length ? <ZpLeer titel={tt("Noch nichts angestoßen.")} text={tt("Sobald ein Ereignis eintrifft, erscheint sein Ablauf hier.")} anker="zwilling.ereignis_start.ruhe" /> : null}
        {liste.length ? (
          <>
            <ZpZahlen label={tt("Überblick")}>
              <ZpZahl label={tt("Abläufe gestartet")} wert={laeuft} ton="ok" />
              <ZpZahl label={tt("Warten auf Ja")} wert={wartet} ton={wartet ? "warn" : "ok"} />
              <ZpZahl label={tt("Stufe 0 (Lohn, Abwesenheit)")} wert={null0} />
            </ZpZahlen>
            <ZpListe label={tt("Vom Ereignis gestartet")}>{sicht.map((s, i) => <Start key={`${s.ablauf}|${s.am}|${i}`} s={s} erst={i === 0} />)}</ZpListe>
            {liste.length > ZEIGEN ? <ZpAktion art="sek" breit data-geste="alle-starts" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : `Alle ${liste.length} zeigen`)}</ZpAktion> : null}
          </>
        ) : null}
        {d && !d.fehler ? (
          <ZpFuss>
            <span className="n3es-fuss">
              <span>{tt("Jedes Ereignis stößt seinen Ablauf genau einmal an. Ohne Ja startet nur, was die Stufen des Netzes erlauben — Lohn und Abwesenheit nie.")}</span>
              {vorschlaegeKnopfSichtbar(rolle) ? <ZpAktion art="sek" data-geste="zu-vorschlaegen" onClick={zuVorschlaegen}>{tt("Zu den Vorschlägen")}</ZpAktion> : <span data-anker="zwilling.ereignis_start.ja-bei-leitung">{tt(VORSCHLAEGE_HINWEIS)}</span>}
            </span>
          </ZpFuss>
        ) : null}
      </ZpKarte>
    </Zp>
  );
}
import { startsNachEngpass } from "./engpassFuehrt.js";   // Z1 N3 (13.12) ligne 24
