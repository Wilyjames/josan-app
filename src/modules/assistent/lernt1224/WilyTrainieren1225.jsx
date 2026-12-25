// « Wily trainieren » (ZWILLING-SMART-4, 25.12.2026 ; clé josan:wily_trainieren_1225) : was Wily am häufigsten verfehlt, zuerst ; « So soll er antworten », ausprobieren, merken, zurücknehmen ; was er kann und was noch nicht.
//  Die Liste ist die von A5 (wily_lernt), ohne Namen. Nur Geschäftsführung und Administrator (der Server prüft). Sie ersetzt WilyLerntSchirm, solange der Schlüssel an ist.
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { anzeigeTag } from "../../../lib/dates.js";
import { lesbar, merkbar, musterVon } from "../../../lib/assistent/wilyLernt1224.js";
import { woerterDerWelt } from "../../../lib/assistent/faktenraum.js";
import Lehren from "./Lehren1225.jsx"; import { GRUND, trainingsZeilen } from "./lernWorte1225.js"; import { downloadText } from "../../../lib/files.js";
import { lerntListe, lerntSetzen, lerntLehren } from "./speicher.js";
import "./lernt.css";

const wer = (l) => (l || []).map((p) => (p === "mitarbeiter" ? "Mitarbeiter" : DROLE_LABEL[p] || p)).join(", "), mal = (n) => `${n}-mal`;
const zaehlt = (e) => [e.anzahl ? `${mal(e.anzahl)} ${tt("gesagt")}` : "", e.falsch ? `${mal(e.falsch)} ${tt("falsch verstanden")}` : "", wer(e.profile), `${tt("zuletzt")} ${anzeigeTag(String(e.zuletzt || ""))}`].filter(Boolean).join(" · ");
const SEITE = 10;

export default function WilyTrainieren({ drole, welt = null, lesen = lerntListe, setzen = lerntSetzen, lehren = lerntLehren, zieleLaden = () => import("./ziele1225.js") }) {
  const [liste, setListe] = useState(undefined), [Z, setZ] = useState(null), [offen, setOffen] = useState(null), [mehr, setMehr] = useState(SEITE), [neu, setNeu] = useState(""), [wort, setWort] = useState({}), [such, setSuch] = useState("");
  const laden = useCallback(() => lesen().then((l) => setListe(Array.isArray(l) ? l : null), () => setListe(null)), [lesen]);
  useEffect(() => { laden(); let lebt = true; zieleLaden().then((m) => { if (lebt) setZ(m); }, () => {}); return () => { lebt = false; }; }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- einmal beim Öffnen
  const woerter = useMemo(() => { try { return woerterDerWelt(welt); } catch { return null; } }, [welt]), titel = (id, h) => { const z = Z && id ? Z.zielVon(id) : null; return z ? tt(z.titel) : h && !h.startsWith("⇢") ? lesbar(h) : h && Z ? tt((Z.zielVon(h.slice(1).split(" ")[0]) || {}).titel || "eine Frage") : ""; };
  const auf = (liste || []).filter((e) => e.stand === "offen"), da = (liste || []).filter((e) => e.stand === "gelernt"), sag = (k, t) => setWort((m) => ({ ...m, [k]: t }));
  const stellen = async (e, stand, danach) => { try { const r = await setzen(e.kern, null, stand); if (r && r.ok) { sag(e.kern, ""); await laden(); if (danach) danach(); } else sag(e.kern, GRUND[r && r.grund] || "Das wurde nicht gespeichert."); } catch { sag(e.kern, "Das wurde nicht gespeichert. Versuch es gleich noch einmal."); } };
  const stimmt = async (e) => { const r = await lehren({ muster: e.satz, heisst: e.vorschlag || null, antwort: e.vorschlag_antwort || null, ziel: e.vorschlag_ziel || null }); if (r && r.ok) { sag(e.kern, ""); laden(); } else sag(e.kern, GRUND[r && r.grund] || "Das wurde nicht gespeichert."); };
  const neuerSatz = (ev) => { ev.preventDefault(); const t = neu.trim(), { muster } = musterVon(t, woerter); if (!merkbar(t, muster)) { sag("neu", "Diesen Satz kann sich Wily nicht merken: zu kurz, zu lang, oder etwas über die Gesundheit."); return; } sag("neu", ""); setOffen({ kern: "neu", satz: t }); };
  const kann = Z ? Z.alleZiele().filter((z) => !z.id.startsWith("w:")).length : null, uebung = trainingsZeilen(da), q = such.trim().toLowerCase(), daSicht = q ? da.filter((e) => `${lesbar(e.satz)} ${e.antwort || ""} ${titel(e.ziel, e.heisst)}`.toLowerCase().includes(q)) : da;
  const tafel = (o) => <Lehren key={o.kern} satz={o.satz || null} muster={o.muster || null} als={null} drole={drole} welt={welt} woerter={woerter} regelt onFertig={() => laden()} onZu={() => { setOffen(null); if (o.kern === "neu") setNeu(""); }} />;
  return (
    <section className="wb card wlt" data-anker="wily-trainieren">
      <h3 className="wb-t">{tt("Wily trainieren")}</h3>
      <p className="wb-hinweis">{tt("Sag Wily, was gemeint war oder wie er antworten soll. Es gilt sofort für alle, die es sehen dürfen.")}</p>
      <dl className="wlt-stand" data-anker="wily-trainieren.stand"><div><dt>{tt("Kann er")}</dt><dd>{kann === null ? "…" : kann}</dd><small>{tt("Fragen und Aufträge")}</small></div><div><dt>{tt("Von euch gelernt")}</dt><dd>{liste ? da.length : "…"}</dd><small>{tt("Sätze")}</small></div><div><dt>{tt("Kann er noch nicht")}</dt><dd>{liste ? auf.length : "…"}</dd><small>{tt("Sätze warten auf dich")}</small></div></dl>
      <form className="wlt-form" onSubmit={neuerSatz}><label className="wlt-feld"><span>{tt("Einen neuen Satz beibringen")}</span><input className="inp" data-anker="wily-trainieren.neu" value={neu} maxLength={160} placeholder={tt("Schreib ihn so, wie ihr ihn sagt")} onChange={(e) => setNeu(e.target.value)} /></label><button type="submit" className="btn-ghost" data-anker="wily-trainieren.neu-los" disabled={neu.trim().length < 4} title={neu.trim().length < 4 ? tt("Schreib zuerst den Satz.") : ""}>{tt("Weiter")}</button></form>
      {wort.neu ? <p className="wlt-meldung" role="status">{tt(wort.neu)}</p> : null}{offen && offen.kern === "neu" ? tafel(offen) : null}
      <h4 className="wlt-zwischen">{tt("Das versteht Wily noch nicht")}</h4>
      {liste === undefined ? <p className="wb-leer">{tt("Wird gelesen …")}</p> : liste === null ? <p className="wb-leer" data-anker="wily-trainieren.ungelesen">{tt("Die Liste ist gerade nicht gelesen.")} <button type="button" className="btn-ghost" onClick={laden}>{tt("Noch einmal")}</button></p>
        : !auf.length ? <p className="wb-leer" data-anker="wily-trainieren.leer">{tt("Gerade ist kein Satz offen.")}</p>
          : <ul className="wlt-liste">{auf.slice(0, mehr).map((e) => { const vor = e.vorschlag_antwort ? `${tt("Antwort")}: „${e.vorschlag_antwort}“` : titel(e.vorschlag_ziel, e.vorschlag) && `„${titel(e.vorschlag_ziel, e.vorschlag)}“`, ist = offen && offen.kern === e.kern, als = e.falsch_als && titel(e.falsch_als);
            return (
              <li key={e.kern} className="wlt-zeile" data-anker="wily-trainieren.zeile">
                <div className="wlt-kopf"><span className="wb-wort">„{lesbar(e.satz)}“</span><span className="wb-her">{zaehlt(e)}</span></div>
                {als ? <p className="wlt-vor">{tt("Wily las bisher")}: „{als}“</p> : null}{vor && !ist ? <p className="wlt-vor" data-anker="wily-trainieren.vorschlag">{tt("Vorschlag aus der Firma")}: {vor}{e.vorschlag_n > 1 ? ` (${mal(e.vorschlag_n)} ${tt("bestätigt")})` : ""}</p> : null}
                {ist ? tafel(offen) : <div className="wlt-akt">{vor ? <button type="button" className="btn-prim" data-anker="wily-trainieren.stimmt" onClick={() => stimmt(e)}>{tt("Stimmt")}</button> : null}<button type="button" className={vor ? "btn-ghost" : "btn-prim"} data-anker="wily-trainieren.lehren" onClick={() => { sag(e.kern, ""); setOffen({ kern: e.kern, muster: e.satz }); }}>{tt("So soll er antworten")}</button><button type="button" className="btn-ghost" data-anker="wily-trainieren.weg" onClick={() => stellen(e, "weg")}>{tt("Weg damit")}</button></div>}
                {wort[e.kern] ? <p className="wlt-meldung" role="status">{tt(wort[e.kern])}</p> : null}
              </li>); })}</ul>}
      {auf.length > mehr ? <button type="button" className="btn-ghost" onClick={() => setMehr((n) => n + 25)}>{tt("Mehr zeigen")} ({auf.length - mehr})</button> : null}
      {da.length ? <details className="wlt-da" data-anker="wily-trainieren.gelernt"><summary>{tt("Gelernt")} ({da.length})</summary>{da.length > SEITE ? <label className="wlt-feld"><span>{tt("Suchen")}</span><input className="inp" type="search" value={such} onChange={(e) => setSuch(e.target.value)} /></label> : null}<ul className="wlt-liste">{daSicht.map((e) => (
        <li key={e.kern} className="wlt-zeile"><div className="wlt-kopf"><span className="wb-wort">„{lesbar(e.satz)}“</span><span className="wb-bed">{e.antwort ? `${tt("Antwort")}: „${e.antwort}“${e.kreis === "buero" ? ` (${tt("nur Büro")})` : ""}` : `${tt("heißt")} „${titel(e.ziel, e.heisst)}“`}</span></div><div className="wlt-akt"><button type="button" className="btn-ghost" data-anker="wily-trainieren.zurueck" onClick={() => stellen(e, "offen")}>{tt("Zurücknehmen")}</button></div>{wort[e.kern] ? <p className="wlt-meldung" role="status">{tt(wort[e.kern])}</p> : null}</li>))}</ul>{uebung.length ? <button type="button" className="btn-ghost" data-anker="wily-trainieren.datei" onClick={() => downloadText("wily-saetze.tsv", `${uebung.join("\n")}\n`, "text/tab-separated-values")}>{tt("Sätze für das Training herunterladen")} ({uebung.length})</button> : null}</details> : null}
    </section>
  );
}
