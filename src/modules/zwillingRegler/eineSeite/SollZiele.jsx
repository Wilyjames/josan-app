// ============================================================
//  Z1 · HF1 · 13.12.2026 — TABLEAU C, LIGNE 13 : « Soll je Regelkreis » dans l'Übersicht du Regler, sous « Profil
//  einstellen » (J2, non touché). Clé zwilling:regler_eine_seite_1213 éteinte : jamais monté.
//  Deux parties : les objectifs du profil choisi (ch. 11 ; Soll = offene Fälle admis, Startwert 0) et les huit
//  conditions (Soll = heures bloquées admises par semaine, Kraftstoff : Fälle ; Startwert 0).
//  La Leitung règle ; les autres lisent. Textes allemands, ni <select> ni date native, refus en allemand simple.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { profilName } from "../components/VerteilungRegler.jsx";
import { PROFIL_REGELKREISE } from "../etape4/profilRegelkreis.js";
import { BEDINGUNGEN } from "../stundenKette.js";
import { GETRENNT } from "../leitstand/ziele.js";
import { BEDINGUNG_OHNE_STUNDEN, profilzielWirktAn, sollHerkunftText, istStandard, sollZielePorten, profilSollKarte, bedingungSollKarte, faelleLesen, stundenLesen, profilSollNeu } from "./sollZiele.js"; import { duSatz, glossarWort } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:du_std_1216, hotfix:glossar_1216) ; AUS : tel quel */ import { chiffresC1217An, deZahl } from "../../../lib/hotfixChiffresC1217.js"; import { nurAnsehen, planspielRechteAn } from "../../../lib/planspielRecht1223.js";

const zahl = (x) => String(Math.round(Number(x) * 10) / 10).replace(".", ",");
const faelleText = (n) => (Number(n) === 0 ? tt("kein offener Fall") : `${n} ${tt(Number(n) === 1 ? "offener Fall" : "offene Fälle")}`);
const bedText = (wert, einheit) => (einheit === "faelle" ? faelleText(wert) : Number(wert) === 0 ? tt("keine blockierte Stunde") : (chiffresC1217An() ? `${deZahl(wert, 1)} ${tt("Std. blockiert je Woche")}` : `${zahl(wert)} ${tt(duSatz("h blockiert je Woche"))}`));   // C8 17.12 C3 (hotfix:chiffres_c_1217) : « Std. », séparateur de milliers ; AUS : hier

const CSS = `
.zsz{display:flex;flex-direction:column;gap:var(--tbd-s4);margin-top:var(--tbd-s5);padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zsz h3{margin:0;font-size:var(--tbd-t-lg);font-weight:700;color:var(--tbd-ink)}
.zsz h4{margin:0;font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink)}
.zsz-satz{margin:2px 0 0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body);max-width:90ch}
.zsz-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);min-width:0}
@media(min-width:1000px){.zsz-raster{grid-template-columns:repeat(2,minmax(0,1fr))}}
.zsz-teil{display:flex;flex-direction:column;gap:var(--tbd-s2);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-m,12px);background:var(--tbd-bg);min-width:0}
.zsz-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;min-width:0}
.zsz-chip{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;max-width:100%;overflow-wrap:anywhere;text-align:left}
.zsz-chip[aria-pressed=true]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zsz-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;min-width:0}
.zsz-zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px var(--tbd-s3);align-items:center;padding:var(--tbd-s2) 0;border-top:1px solid var(--tbd-line-weich);min-width:0}
.zsz-zeile:first-child{border-top:0}
.zsz-zeile>span{font-size:var(--tbd-t-sm);color:var(--tbd-ink);overflow-wrap:anywhere;min-width:0}
.zsz-zeile>span small{display:block;color:var(--tbd-muted);font-size:var(--tbd-t-xs)}
.zsz-zeile>span small b{color:var(--tbd-ink);font-weight:650}
.zsz-soll{display:flex;flex-wrap:wrap;align-items:center;gap:6px;justify-content:flex-end}
.zsz-eingabe{width:72px;min-height:36px;box-sizing:border-box;padding:0 10px;border:1px solid var(--tbd-line);border-radius:10px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-variant-numeric:tabular-nums}
.zsz-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:0 var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap;max-width:100%}
.zsz-knopf:disabled{opacity:.5;cursor:default}
.zsz-leise{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zsz-chip:focus-visible,.zsz-knopf:focus-visible,.zsz-eingabe:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
@media(max-width:640px){.zsz-knopf{white-space:normal;text-align:center;line-height:1.3;padding-block:6px}}
@media(max-width:520px){.zsz{padding:var(--tbd-s4)}.zsz-zeile{grid-template-columns:minmax(0,1fr)}.zsz-soll{justify-content:flex-start}}
`;

/** Une ligne : le texte, le Soll en vigueur, et (Leitung) la saisie. */
function Zeile({ id, text, unter, soll, darf, laeuft, wert, setWert, lesen, speichern, zurueck, attr }) {
  const neu = lesen(wert);
  return (
    <li className="zsz-zeile" {...attr}>
      <span>{text}<small>{unter}</small></span>
      {darf ? (
        <span className="zsz-soll">
          <input className="zsz-eingabe" type="text" inputMode="decimal" value={wert || ""} placeholder={soll != null ? zahl(soll) : "0"}
            aria-label={`${tt("Soll")} · ${text}`} onChange={(e) => setWert(id, e.target.value.replace(/[^\d,.]/g, ""))} />
          <button type="button" className="zsz-knopf" data-geste="soll-ziel-speichern" title={!laeuft && neu == null ? tt("Zuerst einen gültigen Wert eingeben.") : undefined} disabled={laeuft || neu == null} onClick={() => speichern(neu)}>{tt("Speichern")}</button>
          {soll != null ? <button type="button" className="zsz-knopf" data-geste="soll-ziel-zurueck" disabled={laeuft} onClick={zurueck}>{tt("Zurück zum Startwert")}</button> : null}
        </span>
      ) : null}
    </li>
  );
}

/** Props : daten (lecture du Regler, pour darf_regeln), melden(r, texte). `porten`, `start` : bancs et scènes
 *  (start = { profil: lecture zwilling_profilziel_soll_lesen, bedingung: lecture zwilling_soll_lesen }). */
export default function SollZiele({ daten, melden = () => {}, porten = null, start = null } = {}) {
  const P = useMemo(() => porten || sollZielePorten(), [porten]);
  const profile = useMemo(() => Object.keys(PROFIL_REGELKREISE), []);
  const [profil, setProfil] = useState(profile[0]);
  const [lesung, setLesung] = useState(start ? start.profil || null : null);
  const [bLesung, setBLesung] = useState(start ? start.bedingung || null : null);
  const [eingabe, setEingabe] = useState({});
  const [laeuft, setLaeuft] = useState(false);
  const holen = useCallback(async () => {
    const [a, b] = await Promise.all([P.profilLesen(), P.bedingungLesen()]);
    setLesung(a); setBLesung(b); profilSollNeu();
  }, [P]); useTabellenRuf(/^zwilling_(profilziel_)?soll$/, holen, !start);
  useEffect(() => {
    if (start) return undefined;
    let lebt = true;
    Promise.all([P.profilLesen(), P.bedingungLesen()]).then(([a, b]) => { if (lebt) { setLesung(a); setBLesung(b); } });
    return () => { lebt = false; };
  }, [P, start]);

  const darf = (!planspielRechteAn() && !!daten && daten.darf_regeln === true) || (!!lesung && lesung.darf_regeln === true);
  const pSoll = profilSollKarte(lesung);
  const bSoll = bedingungSollKarte(bLesung);
  const def = PROFIL_REGELKREISE[profil];
  // fix:profilziel_wirkt_1223 : les objectifs tels que « Meine Ziele » les juge (paires séparées) ; AUS : la liste d'hier
  const wirkt = profilzielWirktAn(), zieleHier = wirkt ? def.ziele.flatMap((z) => GETRENNT[`${profil}:${z.id}`] || [z]) : def.ziele;
  const setWert = (k, v) => setEingabe((x) => ({ ...x, [k]: v }));
  const laufen = async (fn) => { setLaeuft(true); try { await fn(); } finally { setLaeuft(false); } };

  const zielSetzen = (z, wert) => laufen(async () => {
    const r = await P.profilSetzen({ profil, ziel: z.id, wert });
    melden(r, wert == null ? `${tt("Zurück zum Startwert")}: ${tt(z.text)}` : `${tt("Soll gespeichert")}: ${tt(z.text)}`);
    if (!r || r.fehler) return;
    setWert(`p:${z.id}`, ""); await holen();
  });
  const bedSetzen = (b, wert) => laufen(async () => {
    const r = await P.bedingungSetzen({ key: b.key, wert });
    melden(r, wert == null ? `${tt("Zurück zum Startwert")}: ${tt(b.label)}` : `${tt("Soll gespeichert")}: ${tt(b.label)}`);
    if (!r || r.fehler) return;
    setWert(`b:${b.key}`, ""); await holen();
  });

  return (
    <section className="zsz" data-anker="zwilling.regler.soll-ziele" aria-labelledby="zsz-titel">
      <style>{CSS}</style>
      <div>
        <h3 id="zsz-titel">{tt(glossarWort("Soll je Regelkreis"))}</h3>
        <p className="zsz-satz">{tt(darf
          ? "Das Soll jedes Profilziels und jeder Bedingung — auf dieser Seite. Ohne Eingabe gilt der Startwert: kein offener Fall, keine blockierte Stunde."
          : `Das Soll jedes Profilziels und jeder Bedingung. ${nurAnsehen("Einstellen kann nur die Leitung — du siehst den Stand.")}`)}</p>
      </div>
      <div className="zsz-raster">
        <div className="zsz-teil" data-sz-teil="profilziele">
          <h4>{tt("Ziele der Profile")}</h4>
          <ul className="zsz-chips" aria-label={tt("Profil wählen")}>
            {profile.map((p) => (
              <li key={p}><button type="button" className="zsz-chip" aria-pressed={p === profil} data-sz-profil={p} onClick={() => setProfil(p)}>{tt(profilName(p))}</button></li>
            ))}
          </ul>
          {lesung && lesung.fehler ? <span className="zsz-leise">{tt(glossarWort("Das Soll der Profilziele konnte nicht gelesen werden — es gilt der Startwert."))}</span> : null}
          <ul className="zsz-liste" aria-label={tt("Ziele")}>
            {zieleHier.map((z) => {
              const s = pSoll.get(`${profil}:${z.id}`) || null;
              return (
                <Zeile key={z.id} id={`p:${z.id}`} text={tt(z.text)} soll={s ? s.wert : null} darf={darf} laeuft={laeuft}
                  attr={{ "data-sz-ziel": z.id, "data-herkunft": !s ? "start" : istStandard(s) ? "standard" : "leitung" }}
                  unter={<>{tt("Soll")}: <b>{s && s.wert > 0 ? `${tt("höchstens")} ${faelleText(s.wert)}` : faelleText(0)}</b> · {tt(sollHerkunftText(s))}{z.regeln.length ? "" : ` · ${tt("noch nicht messbar")}`}</>}
                  wert={eingabe[`p:${z.id}`]} setWert={setWert} lesen={faelleLesen}
                  speichern={(w) => zielSetzen(z, w)} zurueck={() => zielSetzen(z, null)} />
              );
            })}
          </ul>
        </div>
        <div className="zsz-teil" data-sz-teil="bedingungen">
          <h4>{tt("Bedingungen")}</h4>
          {bLesung && bLesung.fehler ? <span className="zsz-leise">{tt("Das Soll der Bedingungen konnte nicht gelesen werden — es gilt der Startwert.")}</span> : null}
          <ul className="zsz-liste" aria-label={tt("Bedingungen")}>
            {BEDINGUNGEN.map((b) => {
              const s = bSoll[b.key] || null;
              const einheit = b.stunden === false ? "faelle" : "stunden";
              return (
                <Zeile key={b.key} id={`b:${b.key}`} text={`${tt(b.label)} · ${tt(profilName(b.profil))}`} soll={s ? s.wert : null} darf={darf && !(wirkt && einheit === "faelle")} laeuft={laeuft}
                  attr={{ "data-sz-bedingung": b.key, "data-herkunft": s ? "leitung" : "start" }}
                  unter={wirkt && einheit === "faelle" ? tt(BEDINGUNG_OHNE_STUNDEN) : <>{tt("Soll")}: <b>{s && s.wert > 0 ? `${tt("höchstens")} ${bedText(s.wert, s.einheit)}` : bedText(0, s ? s.einheit : einheit)}</b> · {s ? tt("von der Leitung") : tt("Startwert")}{b.regeln.length ? "" : ` · ${tt("noch nicht messbar")}`}</>}
                  wert={eingabe[`b:${b.key}`]} setWert={setWert} lesen={einheit === "faelle" ? faelleLesen : stundenLesen}
                  speichern={(w) => bedSetzen(b, w)} zurueck={() => bedSetzen(b, null)} />
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
