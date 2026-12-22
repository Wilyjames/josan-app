// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P11 (22.12.2026) — « Was ist schon bekannt, was fehlt? » en bas de Kraftstoff et de Finanzen (R54). Chargée
//  à la demande par host/pied1221/summenOrt.js, clé planspiel:summen_1222 AN. Le montant connu, les vrais 0 € et les montants qui
//  manquent sont trois choses ; tant qu'il en manque, le total se dit offen. On touche ce qui manque pour voir quoi. Rien n'est écrit.
// ============================================================
import { useEffect, useState } from "react";
import { ansichtenVon } from "../../../lib/roles.js";
import { heuteIso } from "../../../lib/dates.js";
import { euro } from "../../../lib/format.js";
import { ZEITRAEUME, imZeitraum, summenErlaubt, teilsumme, SUMMEN_RECHT } from "./summenOrt1222.js";
import { SUMMEN_LESER } from "./summenLesen1222.js";
import { appOeffnen } from "./resteLesen1222.js";

export const SUMMEN_CSS = `
.ps1215 .pli-summen{margin:.75rem 0 0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.45;font-size:var(--fs-md);min-width:0;overflow-wrap:anywhere}
.ps1215 .pli-summen h2{margin:0 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-summen h3{margin:1rem 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-summen p{margin:.25rem 0}
.ps1215 .pli-summen b{color:var(--tinte,#F2F7FA);font-variant-numeric:tabular-nums}
.ps1215 .pli-summen button{font:inherit;font-size:var(--fs-md);color:inherit;background:transparent;border:1px solid var(--ps-rand,#1D3549);border-radius:.625rem;min-height:2.75rem;padding:.5rem .75rem;cursor:pointer;text-align:left}
.ps1215 .pli-summen button:focus-visible{outline:.125rem solid var(--pi-akzent,#5FC3E4);outline-offset:.125rem}
.ps1215 .pli-summen button[aria-pressed="true"],.ps1215 .pli-summen button[aria-expanded="true"]{border-color:var(--pi-akzent,#5FC3E4);color:var(--tinte,#F2F7FA)}
.ps1215 .pli-summen .su-reihe{display:flex;flex-wrap:wrap;gap:.5rem;margin:.5rem 0}
.ps1215 .pli-summen .su-satz{font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-summen .su-balken{display:flex;gap:.125rem;height:.75rem;border-radius:.25rem;overflow:hidden;background:#08121B;margin:.5rem 0}
.ps1215 .pli-summen .su-balken i{display:block;height:100%}
.ps1215 .pli-summen [data-art="bekannt"]{--su-ton:#3FB37F}.ps1215 .pli-summen [data-art="null"]{--su-ton:#5FC3E4}.ps1215 .pli-summen [data-art="fehlt"]{--su-ton:#F2A33A}
.ps1215 .pli-summen .su-balken i{background:var(--su-ton)}
.ps1215 .pli-summen .su-karten{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.5rem}
.ps1215 .pli-summen .su-karten>*{display:block;padding:.5rem .75rem;border:1px solid var(--ps-rand,#1D3549);border-top:.25rem solid var(--su-ton);border-radius:.625rem;background:#08121B}
.ps1215 .pli-summen .su-tuer{margin-top:.75rem}
.ps1215 .pli-summen .su-karten b,.ps1215 .pli-summen .su-karten span{display:block}
.ps1215 .pli-summen ul{list-style:none;margin:.5rem 0 0;padding:.75rem;border-radius:.625rem;background:#08121B;display:grid;gap:.375rem}
`;
const MAX = 6;
const mehr = (n, e, m) => `${n.toLocaleString("de-DE")} ${n === 1 ? e : m}`;
const datum = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "ohne Datum");
const TEILE = Object.freeze({
  kraftstoff: { frage: "Was hat der Kraftstoff gekostet?", ein: "Beleg", viele: "Belege", tuer: "Belege in Kraftstoff öffnen", summen: [{ feld: "summe", titel: "Kraftstoff" }] },
  finanzen: { frage: "Wie viel ist berechnet, bezahlt und offen?", ein: "Rechnung", viele: "Rechnungen", tuer: "Rechnungen in Finanzen öffnen", summen: [{ feld: "summe", titel: "Berechnet (mit Steuer)" }, { feld: "eingang", titel: "Schon bezahlt" }, { feld: "offen", titel: "Noch offen" }] },
});

/** Une somme : la phrase, la barre, les trois cartes, puis ce qui manque. */
export function Summe({ posten, feld, titel, ein, viele, zeigen = false }) {
  const [auf, setAuf] = useState(zeigen), [alle, setAlle] = useState(false), t = teilsumme(posten, feld);
  if (t.zustand === "leer") return null;
  const satz = t.zustand === "vollstaendig" ? <>Gesamt: <b>{euro(t.summe)}</b></> : t.zustand === "teilweise" ? <>Gesamt noch offen. Bekannt sind <b>{euro(t.summe)}</b>.</> : <><b>Gesamt noch offen.</b> Kein Betrag ist bekannt.</>;
  const teile = [["bekannt", t.mitBetrag], ["null", t.nullen], ["fehlt", t.fehlen]].filter((x) => x[1]);
  return (
    <div data-summe={feld} data-zustand={t.zustand}>
      <h3>{titel}</h3>
      <p className="su-satz">{satz}</p>
      <div className="su-balken" role="img" aria-label={`${t.mitBetrag} mit Betrag, ${t.nullen} mit 0 Euro, ${t.fehlen} ohne Betrag`}>{teile.map(([a, n]) => <i key={a} data-art={a} style={{ flex: n }} />)}</div>
      <div className="su-karten">
        {t.mitBetrag ? <div data-art="bekannt"><b>{mehr(t.mitBetrag, ein, viele)}</b><span>{`zusammen ${euro(t.summe)}`}</span></div> : null}
        {t.nullen ? <div data-art="null"><b>{mehr(t.nullen, ein, viele)}</b><span>wirklich 0 € eingetragen</span></div> : null}
        {t.fehlen ? <button type="button" data-art="fehlt" aria-expanded={auf} onClick={() => setAuf(!auf)}><b>{mehr(t.fehlen, "Betrag fehlt", "Beträge fehlen")}</b><span>{auf ? "Liste schließen" : "Zeigen, wo"}</span></button> : null}
      </div>
      {t.fehlen && auf ? <>
        <ul data-summe-fehlt={feld}>{t.fehlende.slice(0, alle ? undefined : MAX).map((p) => <li key={p.id}><b>{p.name}</b>{`, ${datum(p.tag)}: ${p.warum}`}</li>)}</ul>
        {t.fehlen > MAX && !alle ? <button type="button" onClick={() => setAlle(true)}>{`Alle ${t.fehlen} zeigen`}</button> : null}
      </> : null}
    </div>
  );
}

export function SummenBild({ teil, posten, heute, rechte, oeffnen = appOeffnen, start = "monat" }) {
  const T = TEILE[teil], [zeit, setZeit] = useState(start), z = imZeitraum(posten, zeit, heute), view = SUMMEN_RECHT[teil].find((x) => rechte.includes(x));
  return <>
    <div className="su-reihe" role="group" aria-label="Zeitraum">{ZEITRAEUME.map((x) => <button type="button" key={x.id} aria-pressed={zeit === x.id} data-summen-zeit={x.id} onClick={() => setZeit(x.id)}>{x.titel}</button>)}</div>
    {!z.posten.length ? <p data-summen-leer="">{`In diesem Zeitraum gibt es keine ${T.viele}.`}</p> : T.summen.map((s) => <Summe key={`${zeit}|${s.feld}`} posten={z.posten} feld={s.feld} titel={s.titel} ein={T.ein} viele={T.viele} />)}
    {z.ohneTag ? <p>{`${mehr(z.ohneTag, `${T.ein} hat`, `${T.viele} haben`)} kein Datum. Unter „Alles“ zählen sie mit.`}</p> : null}
    {view ? <button type="button" className="su-tuer" data-summen-tuer={view} onClick={() => oeffnen(view)}>{T.tuer}</button> : null}
  </>;
}

/** `rechte`, `leser`, `heute` : les portes des bancs. */
export function SummenOrt({ teil, profil = null, rechte = undefined, leser = SUMMEN_LESER, heute = "" }) {
  const darf = rechte === undefined ? ansichtenVon(profil) : rechte, erlaubt = summenErlaubt(teil, darf, profil);
  const [d, setD] = useState({ zustand: "laedt", posten: null });
  useEffect(() => {
    if (!erlaubt) return undefined;
    let da = true;
    Promise.resolve().then(() => leser[teil]()).catch(() => null).then((posten) => { if (da) setD({ zustand: "da", posten }); });
    return () => { da = false; };
  }, [teil, erlaubt, leser]);
  if (!erlaubt || !TEILE[teil]) return null;   // sans droit : rien n'est lu, rien n'est montré
  return (
    <section className="pli-summen" aria-label={TEILE[teil].frage} data-summen={teil}>
      <style>{SUMMEN_CSS}</style>
      <h2>{TEILE[teil].frage}</h2>
      <p>Ein fehlender Betrag ist nicht 0 €. Solange einer fehlt, bleibt die Summe offen.</p>
      {d.zustand === "laedt" ? <p>Wird gelesen …</p> : !d.posten ? <p data-summen-ungelesen="">{`${TEILE[teil].viele}: nicht gelesen.`}</p> : <SummenBild teil={teil} posten={d.posten} heute={heute || heuteIso()} rechte={darf} />}
    </section>
  );
}
export default SummenOrt;
