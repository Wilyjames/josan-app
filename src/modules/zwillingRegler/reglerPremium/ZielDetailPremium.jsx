// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — UN OBJECTIF D'ABLAUF, PREMIUM : où l'on en est, 12 semaines contre le Soll, chaque Frist
//  d'étape avec l'effet REJOUÉ de ses variantes, puis l'avant / après côte à côte. Les mêmes portes qu'aujourd'hui
//  (P.ziel, P.vorschau("frist"), P.speichern, P.annehmen, P.sollSetzen) : on simule, la Leitung applique exactement
//  ce qui a été simulé. Refus en allemand simple (REFUS), jamais le message brut.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { refusText } from "../etape7/stand.js";
import { Held, Teil, Kennzahl, Marke, Leer, Skelett } from "../premium/leitstandBausteine.jsx";
import { prozent, signiert } from "../premium/zahlen.js";
import { trendAus, besterHebel, fristVergleich, kwVon } from "./modell.js"; import { tiefDarf, simulierenDarf } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../NurAnsehen.jsx";

const wt = (n) => `${String(Math.round(Number(n) * 10) / 10).replace(".", ",")} ${Number(n) === 1 ? "Werktag" : "Werktage"}`;
const HERKUNFT = Object.freeze({ leitung: "von der Leitung", verlauf: "aus dem Verlauf (beste Wochen)", ausgangswert: "Ausgangswert", abgeleitet: "aus dem Ablauf-Modell", vertrag: "aus dem Vertrag" });

function Wochen({ wochen, soll }) {
  const werte = wochen.map((w) => Number(w.quote) || 0);
  const lo = Math.max(0, Math.min(...werte, soll != null ? soll : 100) - 10);
  const h = (q) => `${Math.max(4, ((q - lo) / Math.max(1, 100 - lo)) * 100)}%`;
  return (
    <div className="zr-wochen" role="img" aria-label={tt("Zwölf Wochen, fristgerecht in Prozent, mit dem Soll")}>
      {soll != null ? <span className="zr-sollinie" style={{ bottom: `calc(26px + (100% - 26px - 16px) * ${Math.max(0, (soll - lo) / Math.max(1, 100 - lo))})` }}><span>{tt("Soll")} {prozent(soll)}</span></span> : null}
      {wochen.map((w) => (
        <span key={w.woche} className="zr-woche" title={`${kwVon(w.woche)}: ${prozent(w.quote)} (${w.anzahl})`} {...(soll != null && Number(w.quote) < soll ? { "data-unter": "" } : {})}>
          <i style={{ height: h(Number(w.quote) || 0) }} /><small>{kwVon(w.woche).replace("KW ", "")}</small>
        </span>
      ))}
    </div>
  );
}

export default function ZielDetailPremium({ modell, P, darf, melden, neu, zurueck, start = null }) {
  const [z, setZ] = useState(start);
  const [wahl, setWahl] = useState({});
  const [sim, setSim] = useState(null);
  const [soll, setSoll] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const holen = useCallback(async () => { const r = await P.ziel(modell); setZ(r); }, [P, modell]);
  useEffect(() => {
    if (start || !P || typeof P.ziel !== "function") return undefined;
    let lebt = true;
    Promise.resolve(P.ziel(modell)).then((r) => { if (lebt) setZ(r); }, () => { if (lebt) setZ({ fehler: true, code: "" }); });
    return () => { lebt = false; };
  }, [start, P, modell]);
  const zurueckKnopf = <button type="button" className="zpl-knopf" data-leise="" onClick={zurueck} style={{ alignSelf: "flex-start", justifySelf: "start" }}>← {tt("Alle Ziele")}</button>;
  if (!z) return <>{zurueckKnopf}<Skelett zeilen={3} /></>;
  if (z.fehler) return <>{zurueckKnopf}<Leer ton="fehler" ikon="fehler" role="alert" titel={tt("Dieses Ziel konnte nicht gelesen werden")} text={tt(refusText(z))} aktion={<button type="button" className="zpl-knopf" onClick={holen}>{tt("Erneut laden")}</button>} /></>;

  const ist = z.ist && z.ist.quote != null ? Number(z.ist.quote) : null;
  const sollWert = z.soll ? Number(z.soll.wert) : null;
  const gap = ist != null && sollWert != null ? ist - sollWert : null;
  const trend = trendAus(z.wochen);
  const hebel = besterHebel(z, ist);
  const gewaehlt = Object.entries(wahl).map(([nr, wert]) => ({ modell, nr: Number(nr), wert }));
  const vergleich = sim ? fristVergleich(sim) : null;
  const simulieren = async () => {
    setLaeuft(true);
    try { const r = await P.vorschau("frist", { fristen: gewaehlt }); if (r.fehler) melden(r); else setSim(r.modelle && r.modelle[0]); } finally { setLaeuft(false); }
  };
  const speichern = async (modus, anwenden) => {
    setLaeuft(true);
    try {
      const s = await P.speichern({ titel: `${z.name}: ${gewaehlt.map((g) => `${tt("Schritt")} ${g.nr} → ${wt(g.wert)}`).join(", ")}`, art: "frist", modus, eingaben: { fristen: gewaehlt } });
      if (s.fehler) { melden(s); return; }
      if (anwenden) {
        const a = await P.annehmen(s.id);
        melden(a, "Übernommen — genau wie durchgespielt.");
        if (!a.fehler) { setWahl({}); setSim(null); await holen(); await neu(); }
      } else melden(s, modus === "training" ? "Als Übung gespeichert — sie ändert nichts." : "Als Entwurf gespeichert.");
    } finally { setLaeuft(false); }
  };
  const darfSoll = tiefDarf(darf), darfSim = simulierenDarf(darf);   // RECHTE-1223
  const sollSetzen = async (wert) => {
    setLaeuft(true);
    try { const r = await P.sollSetzen({ objektiv: z.objektiv, wert }); melden(r, wert == null ? "Soll wieder abgeleitet." : "Soll gespeichert."); if (!r.fehler) { setSoll(""); await holen(); } } finally { setLaeuft(false); }
  };
  const sollOk = soll !== "" && Number(soll.replace(",", ".")) >= 0 && Number(soll.replace(",", ".")) <= 100;

  return (
    <>
      {zurueckKnopf}
      <Held auge="Ziel · Schritte fristgerecht" satz={z.name}
        text={ist == null ? tt("In den letzten 4 Wochen lief kein Schritt dieses Ablaufs.")
          : <>{z.ist.anzahl} {tt("Schritte in 4 Wochen")}, {z.ist.spaet} {tt("zu spät")}. {hebel ? <><b>{tt("Was hilft?")}</b> {hebel.text}.</> : gap != null && gap < 0 ? tt("Unten die Fristen der Schritte durchspielen.") : tt("Im Soll.")}</>}
        zahl={ist == null ? "—" : prozent(ist)} zahlText={tt("fristgerecht")}
        zahlFuss={gap == null ? null : `${signiert(gap, tt("Pkt."))} ${tt(gap < 0 ? "unter Soll" : "zum Soll")}`} fussTon={gap == null ? null : gap < 0 ? "gefahr" : "ok"} />
      <ul className="zpl-zahlen" aria-label={tt("Ziel")}>
        <Kennzahl anker="soll" label="Soll" wert={sollWert != null ? prozent(sollWert) : "—"} fuss={tt(HERKUNFT[z.soll && z.soll.herkunft] || "")} />
        <Kennzahl anker="erreichbar" label="Erreichbar" wert={z.erreichbar != null ? prozent(z.erreichbar) : "—"} fuss={tt(z.erreichbar == null ? "Zu wenig Verlauf" : z.erreichbar_aus >= 2 && z.erreichbar_aus < 4 ? `aus ${z.erreichbar_aus} Wochen` : "Mittel der 4 besten Wochen")} />
        <Kennzahl anker="trend" label="Tendenz" wert={trend ? signiert(trend.delta, tt("Pkt.")) : "—"} fuss={tt(!trend ? "Zu wenig Verlauf" : trend.letzte === 4 && trend.davor === 4 ? "letzte 4 Wochen gegen die 4 davor" : `letzte ${trend.letzte} Wochen gegen die ${trend.davor} davor`)} ton={trend && trend.delta <= -1 ? "gefahr" : null} />
        <Kennzahl anker="schritte" label="Stellschrauben" wert={(z.parameter || []).length} fuss={tt("Fristen der Schritte")} ton="nacht" />
      </ul>
      {(z.wochen || []).length ? (
        <section className="zpl-karte" aria-label={tt("Verlauf")}>
          <Teil auge="12 Wochen" titel={tt("Fristgerecht je Woche")} rechts={<p className="zpl-legende" aria-hidden="true"><span><i className="zpl-b-ist" />{tt("im Soll")}</span><span><i className="zpl-b-verlust" />{tt("unter Soll")}</span><span><i className="zpl-l-soll" />{tt("Soll")}</span></p>} />
          <Wochen wochen={z.wochen} soll={sollWert} />
        </section>
      ) : null}
      {darfSoll ? (
        <section className="zpl-karte" aria-label={tt("Soll")}>
          <Teil auge="Soll" titel={tt("Das Soll dieses Ziels")} rechts={z.soll && z.soll.herkunft === "leitung" ? <Marke ton="gold">{tt("von der Leitung")}</Marke> : null} />
          <div className="zr-soll">
            <label className="zr-feld">{tt("Soll setzen (%)")}<input type="text" inputMode="decimal" value={soll} onChange={(e) => setSoll(e.target.value.replace(/[^\d,.]/g, ""))} aria-label={tt("Soll in Prozent")} placeholder={sollWert != null ? String(sollWert).replace(".", ",") : ""} />%</label>
            <button type="button" className="zpl-knopf" data-haupt="" disabled={laeuft || !sollOk} title={!laeuft && soll !== "" && !sollOk ? tt("Bitte einen Wert zwischen 0 und 100 % eingeben.") : undefined} onClick={() => sollSetzen(Number(soll.replace(",", ".")))}>{tt("Speichern")}</button>
            {z.soll && z.soll.herkunft === "leitung" ? <button type="button" className="zpl-knopf" disabled={laeuft} onClick={() => sollSetzen(null)}>{tt("Wieder ableiten")}</button> : null}
          </div>
        </section>
      ) : <NurAnsehen />}
      <section className="zpl-karte" aria-label={tt("Stellschrauben")}>
        <Teil auge="Stellschrauben" titel={tt("Jede Frist mit ihrer Wirkung — nachgespielt auf den letzten 4 Wochen")} />
        {(z.parameter || []).length ? (
          <ul className="zr-hebel">
            {z.parameter.map((p) => (
              <li key={p.element} data-parameter={p.element}>
                <div className="zr-hebel-kopf"><b>{tt("Schritt")} {p.nr}{p.titel ? ` · ${p.titel}` : ""}</b><Marke>{tt("heute")} {tt(wt(p.frist.wert))} · {tt(HERKUNFT[p.frist.herkunft] || "")}</Marke></div>
                <ul className="zr-varianten" aria-label={tt("Varianten")}>
                  {(p.varianten || []).map((v) => {
                    const q = v.rejeu && v.rejeu.anzahl ? Number(v.rejeu.quote) : null;
                    const d = q != null && ist != null ? Math.round((q - ist) * 10) / 10 : null;
                    return (
                      <li key={v.wert}>
                        <button type="button" className="zr-variante" aria-pressed={wahl[p.nr] === v.wert}
                          onClick={() => { setSim(null); setWahl((w) => { const n = { ...w }; if (n[p.nr] === v.wert) delete n[p.nr]; else n[p.nr] = v.wert; return n; }); }}>
                          <b>{tt(wt(v.wert))}</b>
                          <span>{q != null ? prozent(q) : "—"}</span>
                          <small {...(d != null && Math.abs(d) >= 0.1 ? { "data-ton": d > 0 ? "gut" : "schlecht" } : {})}>{q != null ? `${v.rejeu.spaet} ${tt("zu spät")}${d != null ? ` · ${signiert(d, tt("Pkt."))}` : ""}` : tt("keine Messung")}</small>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        ) : <Leer ikon="leer" titel={tt("Noch keine einstellbare Frist")} text={tt("Dieses Ziel bekommt Stellschrauben, sobald sein Ablauf Fristen je Schritt hat.")} />}
      </section>
      {gewaehlt.length ? (
        <section className="zpl-karte" data-anker="zwilling.regler.simulation" aria-label={tt("Durchspielen")}>
          <Teil auge="Durchspielen" titel={tt("Vorher und nachher")} rechts={<Marke ton="info">{gewaehlt.length} {tt(gewaehlt.length === 1 ? "Änderung" : "Änderungen")}</Marke>} />
          {vergleich ? (
            <div className="zr-vergleich">
              <div className="zr-seite"><span>{tt("Heute")}</span><b>{vergleich.vorher.quote != null ? prozent(vergleich.vorher.quote) : "—"}</b><small>{vergleich.vorher.spaet} {tt("von")} {vergleich.vorher.anzahl} {tt("zu spät")}</small></div>
              <span className="zr-pfeil" aria-hidden="true">→</span>
              <div className="zr-seite" data-nachher=""><span>{tt("Mit der Auswahl")}</span><b>{vergleich.nachher.quote != null ? prozent(vergleich.nachher.quote) : "—"}</b><small>{vergleich.nachher.spaet} {tt("von")} {vergleich.nachher.anzahl} {tt("zu spät")}</small>
                <span className="zr-effekt" data-ton={vergleich.deltaSpaet < 0 ? "gut" : vergleich.deltaSpaet > 0 ? "schlecht" : undefined}>{vergleich.deltaSpaet === 0 ? tt("kein Unterschied") : `${signiert(vergleich.deltaSpaet)} ${tt("zu spät")}`}{vergleich.deltaQuote != null && vergleich.deltaQuote !== 0 ? ` · ${signiert(vergleich.deltaQuote, tt("Pkt."))}` : ""}</span></div>
            </div>
          ) : <p className="zpl-text">{tt("Die Auswahl wird auf den echten Schritten der letzten vier Wochen nachgespielt.")}</p>}
          <div className="zpl-reihe" data-ende="">
            <button type="button" className="zpl-knopf" disabled={laeuft} data-geste="simulieren" onClick={simulieren} {...(sim ? {} : { "data-haupt": "" })}>{tt("Durchspielen")}</button>
            {sim ? <button type="button" className="zpl-knopf" disabled={laeuft} onClick={() => speichern("training", false)}>{tt("Als Übung speichern")}</button> : null}
            {sim && darfSim ? <button type="button" className="zpl-knopf" data-haupt="" disabled={laeuft} data-geste="uebernehmen" onClick={() => speichern("entwurf", true)}>{tt("Übernehmen")}</button> : null}
          </div>
        </section>
      ) : null}
    </>
  );
}
