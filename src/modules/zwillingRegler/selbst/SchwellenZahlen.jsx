// Z4 (24.12.2026) — « Ab wie vielen Fällen? » dans l'onglet Selbstständigkeit : trois nombres, réglés par l'Administrator, lus par le bureau.
// Clé zwilling:schwellen_admin_1224 AUS : rien. Mêmes boutons − / + que la Stufe 5 ; rien n'est écrit avant « Speichern ».
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { Teil } from "../premium/leitstandBausteine.jsx";
import NurAnsehen from "../NurAnsehen.jsx"; import { einstellungNachlesen } from "../leitstand/einstellungSofort1225.js";
import { ZAHL_TEXT, grenzenVon, refusZahl, schwellenAdminAn, zahlText, zahlenPorten } from "./schwellenZahlen.js";

const CSS = `
.zsz{display:grid;gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
.zsz>li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2) var(--tbd-s4);padding:var(--tbd-s3) 0;border-top:1px solid var(--tbd-line-weich)}
.zsz-text{display:grid;gap:var(--tbd-s1);flex:1 1 16rem;min-width:0}
.zsz-text b{font-size:var(--fs-md);color:var(--tbd-ink)}
.zsz-text small{font-size:var(--fs-sm);line-height:1.45;color:var(--tbd-body);overflow-wrap:anywhere}
.zsz-wahl{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zsz-wahl output{min-width:8.5rem;text-align:center;font-size:var(--fs-md);font-weight:650;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.zsz-wahl button[data-schritt]{width:2.75rem;min-height:2.75rem;border:1px solid var(--tbd-line);border-radius:9999rem;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--fs-md);cursor:pointer}
.zsz-wahl button[data-schritt]:disabled{opacity:.45;cursor:default}
.zsz-wahl button[data-schritt]:focus-visible{outline:0.125rem solid var(--tbd-ring);outline-offset:0.125rem}
`;

export function ZahlZeile({ z, zahlen, darf, speichern }) {
  const [wert, setWert] = useState(z.wert), [laeuft, setLaeuft] = useState(false), [hinweis, setHinweis] = useState("");
  useEffect(() => { setWert(z.wert); }, [z.wert]);
  const t = ZAHL_TEXT[z.schluessel]; if (!t) return null;
  const [min, max] = grenzenVon(z.schluessel, zahlen);
  const los = async (w) => { setLaeuft(true); try { const r = await speichern(z.schluessel, w); setHinweis(r && r.fehler ? refusZahl(r) : ""); } finally { setLaeuft(false); } };
  return (
    <li data-zahl={z.schluessel}>
      <div className="zsz-text"><b>{tt(t.name)}</b><small>{tt(t.was)}{z.wert !== z.standard ? ` · ${tt("Standard")}: ${z.standard}` : ""}</small></div>
      <div className="zsz-wahl" role="group" aria-label={tt(t.name)}>
        {darf ? <button type="button" data-schritt="" aria-label={tt("weniger")} disabled={laeuft || wert <= min} onClick={() => setWert(wert - 1)}>−</button> : null}
        <output aria-live="polite">{tt("ab")} {zahlText(z.schluessel, wert)}</output>
        {darf ? <button type="button" data-schritt="" aria-label={tt("mehr")} disabled={laeuft || wert >= max} onClick={() => setWert(wert + 1)}>+</button> : null}
        {darf && wert !== z.wert ? <button type="button" className="zpl-knopf" data-haupt="" disabled={laeuft} onClick={() => los(wert)}>{tt("Speichern")}</button> : null}
        {darf && wert !== z.wert ? <button type="button" className="zpl-knopf" disabled={laeuft} onClick={() => setWert(z.wert)}>{tt("Abbrechen")}</button> : null}
      </div>
      {hinweis ? <p role="alert" className="zpl-leise" style={{ flexBasis: "100%", margin: 0 }}>{tt(hinweis)}</p> : null}
    </li>
  );
}

/** La carte, avec des données déjà lues. */
export function SchwellenZahlenKarte({ d, nurLesen = false, speichern = async () => ({}) }) {
  const zahlen = d && !d.fehler && Array.isArray(d.zahlen) ? d.zahlen : null, darf = !!(zahlen && d.darf && !nurLesen);
  return (
    <section className="zpl-karte" aria-label={tt("Ab wie vielen Fällen?")} data-anker="zwilling.regler.schwellen-zahlen">
      <style>{CSS}</style>
      <Teil auge="Schwellen" titel={tt("Ab wie vielen Fällen darf der Zwilling mehr allein?")} />
      {zahlen ? <ul className="zsz">{zahlen.map((z) => <ZahlZeile key={z.schluessel} z={z} zahlen={zahlen} darf={darf} speichern={speichern} />)}</ul> : <p className="zpl-leise">{tt("Die Zahlen sind nicht gelesen.")}</p>}
      {zahlen && !nurLesen ? <NurAnsehen darf={d.darf} /> : null}
    </section>
  );
}

export default function SchwellenZahlen({ nurLesen = false, melden = () => {}, nachher = () => {}, rpc }) {
  const an = schwellenAdminAn(), P = useMemo(() => (an ? zahlenPorten(rpc) : null), [an, rpc]), [d, setD] = useState(null);
  useEffect(() => {
    if (!P) return undefined;
    let lebt = true; P.lesen().then((r) => { if (lebt) setD(r); });
    return () => { lebt = false; };
  }, [P]);
  useEffect(() => (P ? einstellungNachlesen(() => P.lesen(), setD) : undefined), [P]);   // REGLER-100 (25.12.) : réglé ailleurs → relu ici
  const speichern = useCallback(async (schluessel, wert) => {
    const r = await P.setzen({ schluessel, wert });
    if (!r.fehler) { melden(r, `${ZAHL_TEXT[schluessel].name}: ${zahlText(schluessel, wert)}`); setD(await P.lesen()); await nachher(); }
    return r;
  }, [P, melden, nachher]);
  return an && d ? <SchwellenZahlenKarte d={d} nurLesen={nurLesen} speichern={speichern} /> : null;
}
