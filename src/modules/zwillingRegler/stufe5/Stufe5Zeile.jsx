// ============================================================
//  Z1 · A5 (13.12.2026) — STUFE 5 dans l'onglet « Selbstständigkeit » du Regler (clé zwilling:stufe5_1213).
//   · useStufe5 (./useStufe5.js) : lit une fois les lignes à seuil ; clé éteinte : null, rien n'est lu.
//   · Stufe5Zeile : sous une ligne à seuil — « Stufe 5 · passt eigene Schwellen an », la Schwelle en clair, la valeur en
//     vigueur, les Grenzen (Minimum / Maximum, réglées par la Geschäftsführung avec des boutons − / +, aucune liste
//     déroulante), le dernier ajustement (avant → après, pourquoi, quand) et « Rückgängig » (Leitung).
//  Aucune couleur neuve : jetons du module (bleu nuit, doré, crème) ; tailles --fs-*.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { refus5Text, wertText, schwelleText, grenzenOk, grenzenGrund, wann, STUFE5_MARKE } from "./stand.js";


const CSS5 = `
.zs5{display:flex;flex-direction:column;gap:var(--tbd-s2);margin-top:var(--tbd-s2);padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-left:var(--tbd-s1) solid var(--tbd-gold);border-radius:var(--tbd-r);background:color-mix(in oklab,var(--tbd-gold-blass) 45%,var(--tbd-card));min-width:0}
.zr-auto>li>.zs5{grid-column:1/-1}
.zs5-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zs5-marke{display:inline-flex;align-items:center;min-height:1.6rem;padding:0 var(--tbd-s3);border-radius:9999rem;background:var(--tbd-ink);color:var(--tbd-card);font-size:var(--fs-xs);font-weight:650}
.zs5-marke[data-aus]{background:var(--tbd-card);color:var(--tbd-body);border:1px solid var(--tbd-line)}
.zs5 p{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tbd-body);overflow-wrap:anywhere}
.zs5 dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--tbd-s1) var(--tbd-s3);margin:0;font-size:var(--fs-sm)}
.zs5 dt{color:var(--tbd-muted);font-weight:600}
.zs5 dd{margin:0;color:var(--tbd-ink);overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.zs5-grenzen{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s4)}
.zs5-stepper{display:inline-flex;align-items:center;gap:var(--tbd-s1);font-size:var(--fs-sm)}
.zs5-stepper span{min-width:6.5rem;text-align:center;font-weight:650;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.zs5-stepper button{width:2.5rem;min-height:2.5rem;border:1px solid var(--tbd-line);border-radius:9999rem;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--fs-md);cursor:pointer}
.zs5-stepper button:disabled{opacity:.45;cursor:default}
.zs5-stepper button:focus-visible{outline:0.125rem solid var(--tbd-ring);outline-offset:0.125rem}
.zs5-reihe{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zs5-leise{font-size:var(--fs-xs);color:var(--tbd-muted)}
.zs5 p[data-ton=fehler]{padding:var(--tbd-s2) var(--tbd-s3);border-radius:var(--tbd-r-s);background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
`;

function Stepper({ label, wert, setzen, min, max, einheit, aus }) {
  return (
    <span className="zs5-stepper" role="group" aria-label={tt(label)}>
      <button type="button" aria-label={`${tt(label)} ${tt("verringern")}`} disabled={aus || wert <= min} onClick={() => setzen(wert - 1)}>−</button>
      <span>{tt(label)}: {tt(wertText(wert, einheit))}</span>
      <button type="button" aria-label={`${tt(label)} ${tt("erhöhen")}`} disabled={aus || wert >= max} onClick={() => setzen(wert + 1)}>+</button>
    </span>
  );
}

/** Le bloc sous une ligne : rien si la clé est éteinte ou si la ligne n'a pas de seuil. */
export function Stufe5Zeile({ z, s5, melden = () => {}, nachher = () => {}, nurLesen = false }) {
  const e = s5 && z ? s5.je[z.id] : null;
  const einheit = e && e.schwelle ? e.schwelle.einheit : "tage";
  const kappe = einheit === "stunden" ? 720 : 90;
  const start = e && e.grenzen && e.grenzen.min != null ? [Number(e.grenzen.min), Number(e.grenzen.max)]
    : (() => { const w = Number((e && e.wert) || (einheit === "stunden" ? 24 : 3)); return [Math.max(1, Math.round(w / 2)), Math.min(kappe, Math.round(w * 2))]; })();
  const [min, setMin] = useState(start[0]);
  const [max, setMax] = useState(start[1]);
  const [laeuft, setLaeuft] = useState(false);
  const [offen, setOffen] = useState(false);
  const [hinweis, setHinweis] = useState("");
  if (!e) return null;
  const aktiv = z.stufe === 5 && e.grenzen && e.grenzen.aktiv;
  const l = e.letzte;
  const darfSetzen = s5.darfSetzen && !nurLesen;
  const kannZurueck = s5.darfZurueck && !nurLesen && aktiv && l && !l.zurueck_am;
  const ok = grenzenOk(min, max, einheit);
  const bereit = z.stufe === 4 && ((z.verlauf && z.verlauf.erlaubt) || 2) >= 4;
  const speichern = async () => {
    setLaeuft(true);
    try {
      const r = await s5.P5.setzen({ id: z.id, min, max });
      setHinweis(r.fehler ? refus5Text(r) : "");
      if (!r.fehler) { melden(r, `${STUFE5_MARKE}: ${z.e}`); setOffen(false); await s5.holen(); await nachher(); }
    } finally { setLaeuft(false); }
  };
  const zurueck = async () => {
    setLaeuft(true);
    try {
      const r = await s5.P5.zurueck({ anpassung: l.id, vorher: l.vorher, nachher: l.nachher });
      setHinweis(r.fehler ? refus5Text(r) : "");
      if (!r.fehler) { melden(r, `Anpassung zurückgenommen: ${z.e}`); await s5.holen(); }
    } finally { setLaeuft(false); }
  };
  const zeigeGrenzen = darfSetzen && (offen || (!aktiv && bereit));
  return (
    <div className="zs5" data-stufe5={z.id}>
      <style>{CSS5}</style>
      <div className="zs5-kopf">
        <span className="zs5-marke" data-aus={aktiv ? undefined : ""}>{aktiv ? tt(STUFE5_MARKE) : tt("Stufe 5 möglich · passt eigene Schwellen an")}</span>
        <span className="zs5-leise">{tt(schwelleText(e.schwelle))}</span>
      </div>
      <dl>
        <dt>{tt("Gilt jetzt")}</dt><dd>{tt(wertText(e.wert, einheit))}</dd>
        {e.grenzen && e.grenzen.min != null ? <><dt>{tt("Grenzen")}</dt><dd>{tt(wertText(e.grenzen.min, einheit))} – {tt(wertText(e.grenzen.max, einheit))}{e.grenzen.aktiv ? "" : ` · ${tt("ruht")}`}</dd></> : null}
        <dt>{tt("Gemessen")}</dt><dd>{e.messung && e.messung.anzahl ? `${e.messung.anzahl} ${tt(e.messung.anzahl === 1 ? "Fall" : "Fälle")} · ${tt("Median")} ${tt(wertText(e.messung.median, einheit))}` : tt("Noch keine Fälle in den letzten 4 Wochen")}{e.messung && e.messung.anzahl > 0 && e.messung.anzahl < 5 ? ` · ${tt("ab 5 Fällen passt der Zwilling an")}` : ""}</dd>
        <dt>{tt("Zuletzt")}</dt><dd>{l ? `${tt(wertText(l.vorher, einheit))} → ${tt(wertText(l.nachher, einheit))} · ${wann(l.am)}${l.zurueck_am ? ` · ${tt("zurückgenommen")} ${wann(l.zurueck_am)}` : ""}` : tt("Noch keine Anpassung")}</dd>
      </dl>
      {l && l.grund ? <p>{tt("Warum")}: {l.grund}</p> : null}
      {zeigeGrenzen ? (
        <div className="zs5-grenzen">
          <Stepper label="Minimum" wert={min} setzen={setMin} min={1} max={max} einheit={einheit} aus={laeuft} />
          <Stepper label="Maximum" wert={max} setzen={setMax} min={min} max={kappe} einheit={einheit} aus={laeuft} />
        </div>
      ) : null}
      <div className="zs5-reihe">
        {zeigeGrenzen ? <button type="button" className="zrg-knopf" data-haupt="" disabled={laeuft || !ok} title={laeuft ? tt("Wird gespeichert …") : !ok ? tt(grenzenGrund(min, max, einheit)) : undefined} onClick={speichern}>{tt(aktiv ? "Grenzen speichern" : "Stufe 5 einschalten")}</button> : null}
        {darfSetzen && aktiv && !offen ? <button type="button" className="zrg-knopf" disabled={laeuft} onClick={() => setOffen(true)}>{tt("Grenzen ändern")}</button> : null}
        {kannZurueck ? <button type="button" className="zrg-knopf" disabled={laeuft} onClick={zurueck}>{tt("Rückgängig")}</button> : null}
        {!aktiv && darfSetzen && !bereit ? <span className="zs5-leise">{tt("Erst mit Stufe 4 und ausreichend gemessenem Verlauf.")}</span> : null}
      </div>
      {hinweis ? <p role="alert" data-ton="fehler">{tt(hinweis)}</p> : null}
      <span className="zs5-leise">{tt("Der Zwilling passt nur innerhalb dieser Grenzen an, höchstens einmal am Tag, und jede Änderung steht im Verlauf. Nie bei Lohn oder Geld.")}</span>
    </div>
  );
}
