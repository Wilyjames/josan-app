// ============================================================
//  PLANSPIEL · WIRTSCHAFT JE PROJEKT — L'ÉCRAN (compte 2, 22.12.2026, M.7, clé planspiel:wirtschaft_1222). Chargé par import() clé AN
//  seulement (host/wirtschaft1222.js, host/pied1221/wirtschaft.js), sous l'intérieur et dans la fiche des lieux Finanzen et Projekte (toutes
//  les cartes) et d'une Baustelle (ses cartes). Montants : host/wirtschaftGeld1222.js (betraegeFuer) — sans ce droit, RIEN n'est lu.
//  Rien n'est écrit : la simulation est un calcul sur l'écran.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { euro, deDatum } from "../lesen/innen/modell1222/domaenen/_w3.js";
import { stundenDe } from "../../projekte/projektPremium.js";
import { betraegeSicht } from "./wirtschaftGeld1222.js";
import { NG, kartenFuerBaustelle, wirtschaftSimulation } from "./wirtschaftModell1222.js";

export const WIRTSCHAFT_CSS = `
.pwi{display:flex;flex-direction:column;gap:.75rem;margin-top:1rem;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--pl-glas,rgba(7,16,24,.72));color:var(--tinte,#F2F7FA);min-width:0;text-align:left}
.pwi h3,.pwi h4,.pwi p{margin:0}
.pwi h3{font-size:var(--fs-lg,.9375rem);font-weight:700}
.pwi h4{font-size:var(--fs-md,.875rem);font-weight:700}
.pwi p,.pwi li,.pwi td,.pwi th{font-size:var(--fs-md,.875rem);line-height:1.4}
.pwi p,.pwi li{color:var(--tx-body,#B9CEDC)}
.pwi ul{margin:0;padding-left:1.25rem}
.pwi .pwi-zahlen{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.5rem,1fr));gap:.5rem}
.pwi .pwi-zahl{display:flex;flex-direction:column;gap:.125rem;padding:.5rem .625rem;border:1px solid var(--ps-rand,#1D3549);border-radius:.75rem;min-width:0}
.pwi .pwi-zahl>span,.pwi .pwi-zahl small{font-size:var(--fs-sm,.8125rem);line-height:1.35;color:var(--tx-body,#B9CEDC)}
.pwi .pwi-zahl b{font-size:var(--fs-xl,1rem);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.pwi [data-minus="1"]{color:var(--st-gefahr,#FF9C9C)}
.pwi details{border:1px solid var(--ps-rand,#1D3549);border-radius:.75rem;min-width:0}
.pwi summary{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .75rem;min-height:2.75rem;padding:.5rem .75rem;cursor:pointer;list-style:none}
.pwi summary::-webkit-details-marker{display:none}
.pwi summary::before{content:"";width:.5rem;height:.5rem;flex:none;border-right:.125rem solid currentColor;border-bottom:.125rem solid currentColor;transform:rotate(-45deg)}
.pwi details[open]>summary::before{transform:rotate(45deg)}
.pwi summary b{flex:1 1 9rem;min-width:0;overflow-wrap:anywhere;font-size:var(--fs-md,.875rem)}
.pwi summary span{font-size:var(--fs-sm,.8125rem);font-variant-numeric:tabular-nums}
.pwi summary:focus-visible,.pwi.pwi .pwi-knopf:focus-visible,.pwi input:focus-visible{outline:.125rem solid var(--akzent,#5BC0EB);outline-offset:.125rem}
.pwi .pwi-inhalt{display:flex;flex-direction:column;gap:.75rem;padding:.25rem .75rem .75rem}
.pwi .pwi-balken{display:grid;grid-template-columns:minmax(4.5rem,auto) minmax(0,1fr) auto;gap:.375rem .5rem;align-items:center;font-size:var(--fs-sm,.8125rem)}
.pwi .pwi-balken i{display:block;height:.625rem;border-radius:.3125rem;background:var(--akzent,#5BC0EB);min-width:.125rem}
.pwi .pwi-balken i[data-art="kosten"]{background:#F2A33A}
.pwi .pwi-balken i[data-art="erloes"]{background:#3FB37F}
.pwi .pwi-balken em{font-style:normal;font-variant-numeric:tabular-nums}
.pwi .pwi-tab{container-type:inline-size}
.pwi table{width:100%;border-collapse:collapse}
.pwi th,.pwi td{padding:.375rem .5rem .375rem 0;border-bottom:1px solid var(--ps-rand,#1D3549);text-align:left;vertical-align:top;color:inherit}
.pwi td{font-variant-numeric:tabular-nums;white-space:nowrap}
@container (max-width:28rem){.pwi .pwi-tab table,.pwi .pwi-tab tbody{display:block}.pwi .pwi-tab thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.pwi .pwi-tab tr{display:grid;gap:.125rem;padding:.5rem 0;border-bottom:1px solid var(--ps-rand,#1D3549)}.pwi .pwi-tab th,.pwi .pwi-tab td{border:0;padding:0}
.pwi .pwi-tab td{display:flex;justify-content:space-between;gap:.75rem}.pwi .pwi-tab td::before{content:attr(data-wort);color:var(--tx-body,#B9CEDC)}}
.pwi .pwi-felder{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:.5rem}
.pwi label{display:flex;flex-direction:column;gap:.25rem;font-size:var(--fs-sm,.8125rem);color:var(--tx-body,#B9CEDC)}
.pwi label[data-haken]{flex-direction:row;align-items:center;gap:.5rem;min-height:2.75rem}
.pwi label[data-haken] input{width:1.25rem;height:1.25rem}
.pwi input[type="text"]{box-sizing:border-box;width:100%;min-height:2.75rem;padding:0 .625rem;border:1px solid var(--ps-rand,#1D3549);border-radius:.625rem;background:transparent;color:var(--tinte,#F2F7FA);font:inherit;font-size:var(--fs-xl,1rem)}
.pwi.pwi .pwi-knopf{align-self:flex-start;min-height:2.75rem;padding:0 1rem;border:1px solid var(--akzent,#5BC0EB);border-radius:62.5rem;background:transparent;color:var(--tinte,#F2F7FA);font:inherit;font-size:var(--fs-md,.875rem);cursor:pointer}
.pwi .pwi-ergebnis{padding:.625rem;border-left:.1875rem solid var(--akzent,#5BC0EB)}
.pwi [data-ng]{font-style:italic}
`;

const mitVorzeichen = (n) => (n > 0 ? `+${euro(n)}` : euro(n));
const Geld = ({ n, grund = NG, vz = false }) => (n == null ? <span data-ng="1">{grund}</span> : <span data-minus={n < 0 ? "1" : undefined}>{vz ? mitVorzeichen(n) : euro(n)}</span>);
const Zahl = ({ wort, n, grund, klein }) => <div className="pwi-zahl"><span>{wort}</span><b><Geld n={n} grund={grund} /></b>{klein ? <small>{klein}</small> : null}</div>;
const BASIS = { fakturiert: "gestellte Rechnungen", eingegangen: "eingegangenes Geld" };
const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** Pourquoi un montant manque : partagé, incomplet, rien de gebucht, ou pas lu. */
function warumKeine(k, was, quellen) {
  if (k.geteilt.length) return "nicht zuzuordnen";
  if (quellen && quellen[was] === false) return NG;
  if (!k.baustellen.length) return "noch nichts gebucht";
  return was === "Kosten" ? "nicht vollständig" : NG;
}

function Balken({ k }) {
  const Z = [["lv", k.vertrag && k.vertrag.lv != null ? "LV" : "Vertrag", k.vertrag ? k.vertrag.lv ?? (k.vertrag.gesamt || null) : null], ["kosten", "Kosten", k.kosten && k.kosten.betrag], ["erloes", "Erlös", k.erloes && k.erloes.betrag]].filter((z) => z[2] > 0);
  if (Z.length < 2) return null;
  const max = Math.max(...Z.map((z) => z[2]));
  return <div className="pwi-balken" aria-hidden="true">{Z.map(([art, wort, n]) => [<span key={`${art}w`}>{wort}</span>, <span key={`${art}b`}><i data-art={art} style={{ width: `${Math.max(1, (n / max) * 100)}%` }} /></span>, <em key={`${art}e`}>{euro(n)}</em>])}</div>;
}

function PlanIst({ k, quellen }) {
  const v = k.vertrag, b = k.budget, Z = [];
  const std = (n) => (n == null ? null : stundenDe(n));
  if (v) {
    const plan = v.gesamt > 0 ? v.gesamt : null, was = v.lv != null ? "Leistungsverzeichnis mit genehmigten Nachträgen" : "Vertrag mit genehmigten Nachträgen";
    Z.push([v.abgerechnet ? "Abgerufen" : "Verbraucht", plan, v.verbraucht, plan != null && v.verbraucht != null ? v.verbraucht - plan : null, plan == null ? "kein Vertragswert eingetragen" : was, v.stufe === "ohne_preis" ? "Preis fehlt" : NG]);
    Z.push(["Erlös", plan, k.erloes && k.erloes.betrag, plan != null && k.erloes ? k.erloes.betrag - plan : null, k.erloes ? BASIS[k.erloes.basis] : null, warumKeine(k, "Rechnungsausgang", quellen)]);
  }
  Z.push(["Kosten", b ? b.soll : null, k.kosten && k.kosten.betrag, b && b.abweichung != null ? b.abweichung : null, b ? "gegen das Budget des Projekts" : "kein Budget eingetragen", warumKeine(k, "Kosten", quellen)]);
  return <div className="pwi-tab" data-wirt-plan><table><thead><tr><th scope="col">Posten</th><th scope="col">Geplant</th><th scope="col">Tatsächlich</th><th scope="col">Unterschied</th></tr></thead><tbody>
    {Z.map(([wort, soll, ist, diff, klein, grund]) => <tr key={wort}><th scope="row">{wort}{klein ? <small style={{ display: "block", fontWeight: 400 }}>{klein}</small> : null}</th><td data-wort="Geplant">{soll == null ? "—" : euro(soll)}</td><td data-wort="Tatsächlich"><Geld n={ist ?? null} grund={grund} /></td><td data-wort="Unterschied">{diff == null ? "—" : mitVorzeichen(diff)}</td></tr>)}
    {v ? <tr><th scope="row">Stunden<small style={{ display: "block", fontWeight: 400 }}>aus dem Wochenplan</small></th><td data-wort="Geplant">{std(v.stundenSoll) || "—"}</td><td data-wort="Tatsächlich">{std(v.stundenIst) || NG}</td><td data-wort="Unterschied">{v.stundenSoll != null && v.stundenIst != null ? `${v.stundenIst > v.stundenSoll ? "+" : ""}${stundenDe(v.stundenIst - v.stundenSoll)}` : "—"}</td></tr> : null}
  </tbody></table>{v && v.prognoseUeber ? <p>Bei gleichem Tempo werden es {stundenDe(v.prognose)} statt {stundenDe(v.stundenSoll)}.</p> : null}</div>;
}

const FELDER = [
  ["naechte", "Hotel: Nächte"], ["preisNacht", "Preis je Nacht in €"], ["fahrten", "Gesparte Fahrten"], ["kostenJeFahrt", "Kosten je Fahrt in €"],
  ["rechnung", "Fehlende Rechnung in €"], ["kostenDelta", "Kosten ändern um € (− spart)"], ["erloesDelta", "Erlös ändern um €"],
];
function Simulation({ k, regeln }) {
  const [e, setE] = useState({}), [r, setR] = useState(null);
  const setze = (f, v) => { setE((x) => ({ ...x, [f]: v })); setR(null); }, offen = k.nachtraege && k.nachtraege.offen > 0 ? k.nachtraege.offen : 0;
  return <details data-wirt-simulation><summary><b>Was wäre, wenn?</b></summary><div className="pwi-inhalt">
    <p>Trage eine Annahme ein. Es wird nur gerechnet, nichts gespeichert.</p>
    <div className="pwi-felder">{FELDER.map(([f, wort]) => <label key={f}>{wort}<input type="text" inputMode="decimal" autoComplete="off" data-wirt-feld={f} value={e[f] || ""} onChange={(x) => setze(f, x.target.value)} /></label>)}</div>
    {offen ? <label data-haken="1"><input type="checkbox" data-wirt-feld="nachtraege" checked={!!e.nachtraege} onChange={(x) => setze("nachtraege", x.target.checked)} />Offene Nachträge werden genehmigt und bezahlt ({euro(offen)})</label> : null}
    <button type="button" className="pwi-knopf" data-wirt-rechnen onClick={() => setR(wirtschaftSimulation(k, e, regeln))}>Wirkung rechnen</button>
    <div role="status">{!r ? null : r.stand !== "ok" ? <p data-wirt-wirkung="keine">{r.text}</p> : <div className="pwi-ergebnis" data-wirt-wirkung={r.wirkung}>
      <p><b>Wirkung: {mitVorzeichen(r.wirkung)}</b></p>
      {r.vorher != null ? <p>Ergebnis vorher {euro(r.vorher)}, nachher {euro(r.nachher)}.</p> : <p>Das Ergebnis selbst ist nicht vollständig bekannt. Gerechnet ist nur die Änderung.</p>}
      <ul>{r.schritte.map((s, i) => <li key={i}>{s.label}: {s.formel}</li>)}{r.abgelehnt.map((t, i) => <li key={`a${i}`}>Nicht gerechnet: {t}</li>)}</ul></div>}</div>
  </div></details>;
}

export function Karte({ k, quellen, regeln, offen = false }) {
  const nt = k.nachtraege, P = k.prognose, E = k.entscheidungen;
  return <details data-wirt-karte={k.id} open={offen || undefined}>
    <summary><b>{k.titel}</b><span data-minus={k.ergebnis < 0 ? "1" : undefined}>{k.urteil ? k.urteil.wort : "Noch nichts gebucht"}{k.ergebnis != null ? ` · ${euro(k.ergebnis)}` : ""}</span></summary>
    <div className="pwi-inhalt">
      {k.zeitraum && (k.zeitraum.von || k.zeitraum.bis) ? <p>Zeitraum: {deDatum(k.zeitraum.von) || "offen"} bis {deDatum(k.zeitraum.bis) || "offen"}</p> : null}
      {k.projekte > 1 ? <p>Diese Baustelle gehört zu {k.projekte} Projekten. Ihre Beträge stehen deshalb nur hier.</p> : null}
      <div className="pwi-zahlen">
        {k.vertrag ? <Zahl wort="LV-Volumen" n={k.vertrag.lv} grund="kein LV hinterlegt" klein={k.vertrag.lv != null ? `${mehrzahl(k.vertrag.positionen, "Position", "Positionen")} in ${mehrzahl(k.vertrag.lose, "Los", "Losen")}` : k.vertrag.gesamt > 0 ? `Vertrag ${euro(k.vertrag.gesamt)}` : null} /> : null}
        <Zahl wort="Kosten" n={k.kosten ? k.kosten.betrag : null} grund={warumKeine(k, "Kosten", quellen)} klein={k.kosten && k.kosten.betrag == null ? `bekannt: ${euro(k.kosten.bekannt)}` : null} />
        <Zahl wort="Erlös" n={k.erloes ? k.erloes.betrag : null} grund={warumKeine(k, "Rechnungsausgang", quellen)} klein={k.erloes ? BASIS[k.erloes.basis] : null} />
        <Zahl wort="Ergebnis" n={k.ergebnis} grund="nicht berechenbar" klein={k.status && k.status.marge != null ? `Marge ${String(k.status.marge).replace(".", ",").replace("-", "−")} %` : null} />
      </div>
      <Balken k={k} />
      {k.urteil ? <div data-wirt-urteil={k.urteil.urteil}><p><b>{k.urteil.wort}.</b> {k.urteil.urteil === "unbekannt" || k.urteil.urteil === "defizit_vermutet" ? "Es fehlt noch:" : ""}</p>
        {k.urteil.vollstaendigkeit.luecken.length ? <ul>{k.urteil.vollstaendigkeit.luecken.map((l, i) => <li key={i}>{l.text}</li>)}</ul> : null}</div> : null}
      <h4>Geplant und tatsächlich</h4><PlanIst k={k} quellen={quellen} />
      {k.kosten && k.kosten.arten.length ? <><h4>Bekannte Kosten nach Art</h4><ul>{k.kosten.arten.map((a) => <li key={a.key}>{a.wort}: {euro(a.betrag)}</li>)}</ul><p>Die Arbeitskosten stecken nur in der Summe.</p></> : null}
      {k.erloes ? <p>Rechnungen: {k.erloes.fakturiert == null ? NG : `${euro(k.erloes.fakturiert)} gestellt`}, {euro(k.erloes.eingegangen)} eingegangen, {k.erloes.offen == null ? `offen ${NG}` : `${euro(k.erloes.offen)} offen`}.</p> : null}
      {nt ? <p>Nachträge: {euro(nt.genehmigt)} genehmigt, {euro(nt.offen)} offen.</p> : k.art === "projekt" ? <p>Nachträge: {NG}</p> : null}
      <h4>Bis zum Projektende</h4>
      {P ? <p data-wirt-prognose>Bei gleichem Verlauf: Kosten {euro(P.kosten)}, Erlös {euro(P.erloes)}, Ergebnis {euro(P.ergebnis)}. Noch {mehrzahl(P.tageRest, "Tag", "Tage")}{P.tageGelaufen > 0 ? `, gerechnet aus ${mehrzahl(P.tageGelaufen, "gelaufenem Tag", "gelaufenen Tagen")}` : ""}.</p> : <p>{k.prognoseGrund}</p>}
      <h4>Entscheidungen</h4>
      {!E ? <p>{NG}</p> : !E.length ? <p>Keine Entscheidung erfasst.</p> : <ul data-wirt-entscheidungen>{E.map((x, i) => <li key={x.id || i}>{x.was}: {x.geplant != null ? `geplant ${mitVorzeichen(x.geplant)} je Monat` : "keine Wirkung geplant"}, {x.erreicht != null ? `gemessen ${mitVorzeichen(x.erreicht)} (${x.urteil})` : "noch nicht gemessen"}{x.frist ? `, Frist ${deDatum(x.frist)}` : ""}</li>)}</ul>}
      <Simulation k={k} regeln={regeln} />
    </div></details>;
}

function Gesamt({ g }) {
  return <div className="pwi-zahlen" data-wirt-gesamt>
    <Zahl wort="LV-Volumen" n={g.lv} grund="kein LV hinterlegt" klein={g.ohneLv ? `${mehrzahl(g.ohneLv, "Projekt", "Projekte")} ohne LV` : null} />
    <Zahl wort="Kosten" n={g.kosten} grund={g.kostenUnvollstaendig ? "nicht vollständig" : NG} klein={g.kostenUnvollstaendig ? `bei ${mehrzahl(g.kostenUnvollstaendig, "Baustelle", "Baustellen")} fehlen Kosten, bekannt: ${euro(g.kostenBekannt)}` : g.ohneBaustelle ? `davon ${euro(g.ohneBaustelle)} ohne Baustelle` : null} />
    <Zahl wort="Erlös" n={g.erloes} klein={g.erloes != null ? BASIS[g.basis] : null} />
    <Zahl wort="Ergebnis" n={g.ergebnis} grund="nicht berechenbar" />
    <div className="pwi-zahl"><span>Baustellen im Defizit</span><b>{g.defizit} bestätigt</b>{g.defizit ? <small data-wirt-defizit>{g.defizitNamen.slice(0, 5).join(", ")}{g.defizit > 5 ? ` und ${g.defizit - 5} weitere` : ""}</small> : null}<small>{g.vermutet} vermutet, {g.unbekannt} unbekannt</small></div>
  </div>;
}

const lesenEcht = (o) => import("./wirtschaftLesen1222.js").then((m) => m.wirtschaftGemerkt(o));

export function Wirtschaft({ ort = null, name = null, profil = null, heute = null, lesen = lesenEcht, sicht = betraegeSicht }) {
  const recht = sicht(profil), darf = recht.darf === true;
  const [s, setS] = useState({ stand: "laedt" }), lauf = useRef(0);
  const laden = (neu) => {
    const nr = ++lauf.current; setS({ stand: "laedt" });
    return Promise.resolve().then(() => lesen({ heute, neu })).then((d) => { if (nr === lauf.current) setS({ stand: "ok", d }); }, () => { if (nr === lauf.current) setS({ stand: "fehler" }); });
  };
  // un souffle avant la lecture : l'ouverture du lieu s'affiche d'abord
  useEffect(() => { if (!darf) return undefined; const t = setTimeout(() => laden(false), 30); return () => { clearTimeout(t); lauf.current += 1; }; }, [darf, heute]);   // eslint-disable-line react-hooks/exhaustive-deps
  const kopf = <><style>{WIRTSCHAFT_CSS}</style><h3>Wirtschaft{ort === "baustelle" && name ? ` · ${name}` : " je Projekt"}</h3></>;
  const huelle = (stand, inhalt) => <section className="pwi" data-wirtschaft-1222={ort || ""} data-wirt-stand={stand} aria-label="Wirtschaft">{kopf}{inhalt}</section>;
  if (!darf) return huelle("verborgen", <p>{recht.hinweis}</p>);
  if (s.stand === "laedt") return huelle("laedt", <p role="status">Zahlen werden gelesen …</p>);
  if (s.stand === "fehler") return huelle("fehler", <><p role="alert">Die Zahlen wurden {NG}.</p><button type="button" className="pwi-knopf" onClick={() => laden(true)}>Neu lesen</button></>);
  const { bild, regeln } = s.d, q = bild.quellen, fehlt = Object.keys(q).filter((n) => !q[n]), jahre = bild.jahre;
  const fuss = <><p>{jahre.length ? `Alle Beträge aus ${jahre.length > 1 ? `${jahre[0]} bis ${jahre[jahre.length - 1]}` : jahre[0]}, gerechnet wie in der Statistik.` : `Kosten und Erlös: ${NG}.`} Stand {deDatum(bild.heute) || NG}.</p>
    {fehlt.length ? <p data-wirt-fehlt>Nicht gelesen: {fehlt.join(", ")}.</p> : null}<button type="button" className="pwi-knopf" onClick={() => laden(true)}>Neu lesen</button></>;
  const karten = (xs, offen) => xs.map((k) => <Karte key={k.id} k={k} quellen={q} regeln={regeln} offen={offen} />);
  if (ort === "baustelle") {
    const K = kartenFuerBaustelle(bild, name);
    return huelle("ok", <>{K.length ? karten(K, K.length === 1) : <p>Für diese Baustelle ist noch nichts gebucht.</p>}{fuss}</>);
  }
  return huelle("ok", <><Gesamt g={bild.gesamt} />
    <h4>Projekte</h4>{bild.projekte == null ? <p>{NG}</p> : bild.projekte.length ? karten(bild.projekte) : <p>Kein Projekt angelegt.</p>}
    {bild.ohneProjekt.length ? <><h4>Baustellen ohne eigenes Projekt</h4>{karten(bild.ohneProjekt)}</> : null}{fuss}</>);
}

/** Sous l'intérieur d'un lieu (registre des pieds). */
export function WirtschaftPied({ ortInfo, propsFuer }) { return <Wirtschaft {...propsFuer(ortInfo)} />; }
export default Wirtschaft;
