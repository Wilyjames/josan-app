// ============================================================
//  PUPITRE 1217 · P3 MOTEUR (clé planspiel:pupitre_motor_1217) — « Motor einstellen » dans le Steuerpult.
//  Geschäftsführung seule. Deux parties :
//   · Netz-Motor : Testmodus, höchste Stufe, Einspruchsfrist, Stufe 0 … garde-fou de chaque signal déclencheur ; un brouillon,
//     un Grund, « Probe » (quatre semaines rejouées, rien n'est écrit) puis « Übernehmen » — le geste « netz » existant
//     (gesten/netzSteuerung.js : netz_steuerung_simulation_melden puis netz_steuerung_anwenden) ; Rückgängig = retour à la
//     version d'avant (netz_steuerung_zurueck, comme « Zurücksetzen » de la Netz-Steuerung) ;
//   · Ketten (enchaînements) : Stufe 0 … 4 d'une chaîne entière, « Alle Ketten auf Maximum », Rückgängig.
//  Lohn jamais. Styles : la feuille de P2 (mêmes classes), posée seulement clé AN. Aucune liste déroulante.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { STUFE_NAME } from "../../lesen/pupitre.js";
import { STUFE_TEXT as NETZ_STUFE_TEXT } from "../../../tagesbericht/netzSteuerung.js";
import { steuerungRepository } from "../../../tagesbericht/netzVorschlaege.js";
import * as netzGeste from "../../gesten/netzSteuerung.js";
import { pultPorten } from "../../../zwillingRegler/vernetzung/pultPorten.js";
import { stilSetzen } from "./PultRegler.jsx";
import { nurAnsehen } from "../../../../lib/planspielRechtPult1223.js"; import { pultFehler, grundOk, darfRegeln, rueckGrund } from "./regeln.js"; import { probeAn, probeKetten } from "./probe.js"; import { ProbeBlick } from "./Probe.jsx";   /* P-A : planspiel:pupitre_probe_1218 (AUS : à l'octet) */
import { KETTE_MAX, NETZ_MAX, EINSPRUCH_MIN, EINSPRUCH_MAX, kettenZeilen, kettePlan, kettenMaximumPlan, kettenProjekteOffen, kettenAnwenden, kettenRueckPlan, netzStand, entwurfSetzen, netzMaximumEntwurf, entwurfZeilen } from "./motor.js";

const SEITE = 12;
const echtePorten = () => {
  const P = pultPorten();
  return { kette: P.kette, fertig: P.fertig, netzJa: (e, o) => netzGeste.ja(e, o), netzZurueck: (a) => steuerungRepository.zurueck(a) };
};
const leer = () => ({ werte: {}, stufen: {} });

/** `pult` : le Steuerpult lu (avec netzVerlauf) ; `porten` : les bancs ; `neuLesen` : relire après un réglage. */
export default function MotorPult({ pult, profil, porten = null, neuLesen, ohneProjekte = false, einzeln = false, vorschauStart = null }) {
  const [grund, setGrund] = useState("");
  const [laeuft, setLaeuft] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const [letzteKetten, setLetzteKetten] = useState(null);
  const [letzteNetz, setLetzteNetz] = useState(null);   // { version, grund }
  const [vorschau, setVorschau] = useState(vorschauStart);       // { plan }
  const [entwurf, setEntwurf] = useState(leer);
  const [probe, setProbe] = useState(null);
  const [zeigen, setZeigen] = useState(SEITE);
  const [zeigenK, setZeigenK] = useState(SEITE);
  useEffect(() => { stilSetzen(); }, []);
  const P = useMemo(() => porten || echtePorten(), [porten]);
  const darf = darfRegeln(pult, profil);
  const ok = grundOk(grund);
  const verlauf = pult ? pult.netzVerlauf : null;
  const stand = useMemo(() => netzStand(verlauf), [verlauf]);
  const einz = ohneProjekte === true && einzeln === true;   // fix:planspiel_ketten_einzeln_1220 (ne vaut que avec fix:planspiel_max_ohne_projekte_1220)
  const ketten = useMemo(() => (einz ? kettenZeilen(pult, undefined, true, true) : ohneProjekte === true ? kettenZeilen(pult, undefined, true) : kettenZeilen(pult)), [pult, ohneProjekte, einz]);
  const gesperrt = useMemo(() => (einz ? new Set(ketten.filter((z) => z.projekte > 0).map((z) => z.id)) : null), [ketten, einz]);
  const zeilen = useMemo(() => entwurfZeilen(verlauf, entwurf, stand), [verlauf, entwurf, stand]);
  if (!darf) return <section className="pp-regeln" data-anker="planspiel-pupitre.motor"><h4>{tt("Motor einstellen")}</h4><p className="pp-hinweis">{tt(nurAnsehen(profil === "chefin" ? "Einstellen gerade nicht möglich: der Server hat das Recht nicht bestätigt (Ketten-Regler aus oder nicht gelesen)." : "Einstellen: nur die Geschäftsführung."))}</p></section>;
  const busy = !!laeuft;
  const fehlerText = (code) => tt(pultFehler(code) || "Nicht gespeichert — bitte erneut versuchen.");
  const danach = async () => { if (P.fertig) await P.fertig(); await neuLesen(); };

  const kettenLauf = async (plan, g, rueck = false) => {
    setVorschau(null); setMeldung(null); setLaeuft({ n: 0, total: plan.ketten.length });
    const r = await (einz ? kettenAnwenden(plan, g, P, (n, total) => setLaeuft({ n, total }), gesperrt) : kettenAnwenden(plan, g, P, (n, total) => setLaeuft({ n, total })));
    setLaeuft(null);
    if (!rueck && r.gemacht.length) setLetzteKetten({ gemacht: r.gemacht, grund: String(g).trim() });
    if (rueck && !r.fehler) setLetzteKetten(null);
    setMeldung(r.fehler && r.fehler.code === "einzeln" ? { ton: "fehler", text: tt("Enthält Projekte-Abläufe: einzeln einstellen") } : r.fehler ? { ton: "fehler", text: `${fehlerText(r.fehler.code)}${r.gemacht.length ? ` (${r.gemacht.length} ${tt("von")} ${plan.ketten.length} ${tt("vorher gespeichert")})` : ""}` }
      : { ton: "ok", text: `${rueck ? tt("Zurückgenommen") : tt("Eingestellt")}: ${r.gemacht.length} ${tt(r.gemacht.length === 1 ? "Kette" : "Ketten")}` });
    if (!rueck) setGrund("");
    if (r.gemacht.length) await danach();
  };
  const ketteRueck = () => {
    if (!letzteKetten) return;
    const rp = kettenRueckPlan(letzteKetten.gemacht);
    if (!rp.ketten.length) { setMeldung({ ton: "fehler", text: tt("Nicht rückgängig zu machen: die Stufen der Kette waren vorher gemischt. Einzelne Abläufe oben einstellen.") }); return; }
    kettenLauf(rp, rueckGrund(letzteKetten.grund), true);
  };

  const simulieren = () => {
    setMeldung(null);
    let p; try { p = netzGeste.probe({ entwurf, grund }, { verlauf }); } catch { p = { ok: false, nein: "Probe gerade nicht möglich: die Netz-Steuerung ist unvollständig gelesen." }; }
    setProbe(p.ok ? { ...p, entwurf } : null);
    if (!p.ok) setMeldung({ ton: "fehler", text: tt(p.nein || "Keine Änderung im Entwurf.") });
  };
  const uebernehmen = async () => {
    if (!probe) return;
    setLaeuft({ n: 0, total: 1 }); setMeldung(null);
    let r; try { r = await P.netzJa({ entwurf, grund }, { profil, rechte: { netzLeitung: true }, verlauf, probe }); } catch { r = { fehler: true, code: "" }; }
    setLaeuft(null);
    if (!r || r.fehler) { setMeldung({ ton: "fehler", text: tt(netzGeste.neinText(r) || "Nicht gespeichert — bitte erneut versuchen.") }); return; }
    setLetzteNetz({ version: stand.version, grund: String(grund).trim() });
    setMeldung({ ton: "ok", text: tt("Netz-Motor eingestellt.") });
    setEntwurf(leer()); setProbe(null); setGrund("");
    await neuLesen();
  };
  const netzRueck = async () => {
    if (!letzteNetz || letzteNetz.version == null) return;
    setLaeuft({ n: 0, total: 1 }); setMeldung(null);
    let r; try { r = await P.netzZurueck({ version: letzteNetz.version, grund: rueckGrund(letzteNetz.grund) }); } catch { r = { fehler: true, code: "" }; }
    setLaeuft(null);
    if (!r || r.fehler) { setMeldung({ ton: "fehler", text: tt("Nicht zurückgesetzt. Bitte in der Netz-Steuerung zurücksetzen (dort mit Simulation).") }); return; }
    setLetzteNetz(null); setMeldung({ ton: "ok", text: tt("Netz-Motor zurückgesetzt.") });
    await neuLesen();
  };
  const setzen = (was, wert) => { setEntwurf((e) => entwurfSetzen(e, stand, was, wert)); setProbe(null); };
  const imEntwurf = (key, ist) => (key in entwurf.stufen ? entwurf.stufen[key] : ist);
  const wertIm = (k, ist) => (k in entwurf.werte ? entwurf.werte[k] : ist);
  const knopf = (an, text, onClick, titel = "") => <button key={text} type="button" aria-pressed={an} title={titel} disabled={busy} onClick={onClick}>{text}</button>;
  return (
    <section className="pp-regeln" data-anker="planspiel-pupitre.motor" aria-label={tt("Motor einstellen")}>
      <h4>{tt("Motor einstellen")}</h4>
      <p className="pp-unter">{tt("Der Netz-Motor und die Ketten. Jede Änderung braucht einen Grund und lässt sich rückgängig machen. Lohn bleibt manuell.")}</p>
      <div className="pp-zeile2">
        <input className="pp-grund" type="text" value={grund} maxLength={300} onChange={(e) => { setGrund(e.target.value); setProbe(null); }} placeholder={tt("Grund (Pflicht, 3 bis 300 Zeichen)")} aria-label={tt("Grund")} disabled={busy} />
      </div>
      <h4 className="pp-teil">{tt("Netz-Motor")}</h4>
      {!stand.gelesen ? <p className="pp-hinweis">{`${tt("Netz-Motor")}: ${tt("nicht gemessen")}`}</p> : (
        <>
          <div className="pp-stufen" role="group" aria-label={tt("Testmodus")}>
            <span>{`${tt("Testmodus")}:`}</span>
            {knopf(wertIm("testmodus", stand.testmodus) === true, tt("an"), () => setzen("testmodus", true), tt("nichts wird wirklich ausgeführt"))}
            {knopf(wertIm("testmodus", stand.testmodus) === false, tt("aus"), () => setzen("testmodus", false), tt("der Motor handelt wirklich"))}
          </div>
          <div className="pp-stufen" role="group" aria-label={tt("Höchste erlaubte Stufe")}>
            <span>{`${tt("Höchste erlaubte Stufe")}:`}</span>
            {Array.from({ length: NETZ_MAX + 1 }, (_, n) => knopf(wertIm("stufe_max", stand.stufeMax) === n, String(n), () => setzen("stufe_max", n), tt(NETZ_STUFE_TEXT[n])))}
          </div>
          <div className="pp-stufen">
            <span>{`${tt("Einspruchsfrist")} (${EINSPRUCH_MIN}–${EINSPRUCH_MAX} ${tt("Std.")}):`}</span>
            <input className="pp-grund pp-zahl" type="number" inputMode="numeric" min={EINSPRUCH_MIN} max={EINSPRUCH_MAX} aria-label={tt("Einspruchsfrist in Std.")} disabled={busy}
              value={wertIm("einspruch_stunden", stand.einspruch) ?? ""} onChange={(e) => setzen("einspruch_stunden", Number.parseInt(e.target.value, 10))} />
          </div>
          <ul className="pp-liste" aria-label={tt("Signale, die Abläufe auslösen")}>
            {stand.signale.slice(0, zeigen).map((s) => (
              <li key={s.key} className="pp-zeile">
                <div className="pp-kopf"><b>{s.titel}</b><span className="pp-hinweis">{s.stufe == null ? tt("Standard") : `${tt("Stufe")} ${s.stufe}`}{s.schutzText ? ` · ${tt(s.schutzText)}` : ""}</span></div>
                {s.max < 1 ? <p className="pp-hinweis">{tt("Wird hier nicht eingestellt (Schutz).")}</p> : (
                  <div className="pp-stufen" role="group" aria-label={`${tt("Stufe")}: ${s.titel}`}>
                    {Array.from({ length: s.max + 1 }, (_, n) => knopf(imEntwurf(s.key, s.stufe) === n, String(n), () => setzen(s.key, n), tt(NETZ_STUFE_TEXT[n])))}
                  </div>
                )}
              </li>
            ))}
          </ul>
          {!stand.signale.length ? <p className="pp-hinweis">{tt("Noch kein Signal im Netz gesehen.")}</p> : null}
          {stand.signale.length > zeigen ? <button type="button" className="pp-mehr" onClick={() => setZeigen(zeigen + SEITE)}>{`${tt("Mehr zeigen")} (${stand.signale.length - zeigen})`}</button> : null}
          <div className="pp-zeile2">
            <button type="button" className="pp-knopf" data-geste="pupitre-netz-maximum" disabled={busy} onClick={() => { setEntwurf(netzMaximumEntwurf(stand)); setProbe(null); }}>{tt("Netz auf Maximum (Entwurf)")}</button>
            {zeilen.length ? <button type="button" className="pp-knopf" disabled={busy} onClick={() => { setEntwurf(leer()); setProbe(null); }}>{tt("Entwurf verwerfen")}</button> : null}
            {letzteNetz ? <button type="button" className="pp-knopf" data-geste="pupitre-netz-rueckgaengig" disabled={busy} onClick={netzRueck}>{tt("Netz: Rückgängig")}</button> : null}
          </div>
          {zeilen.length ? (
            <div className="pp-vorschau" role="group" aria-label={tt("Entwurf")}>
              <b>{`${tt("Entwurf")}: ${zeilen.length} ${tt(zeilen.length === 1 ? "Änderung" : "Änderungen")}`}</b>
              <ul className="pp-schritte">{zeilen.slice(0, 8).map((z) => <li key={z}>{tt(z)}</li>)}{zeilen.length > 8 ? <li>{`… ${zeilen.length - 8} ${tt("weitere")}`}</li> : null}</ul>
              {probe ? <p className="pp-meldung">{tt(probe.satz)}{probe.kurz ? ` ${tt("Ausgeführt")}: ${probe.kurz.alt.ausgefuehrt} → ${probe.kurz.neu.ausgefuehrt} · ${tt("Glocken")}: ${probe.kurz.alt.glocken} → ${probe.kurz.neu.glocken}` : ""}</p> : null}
              <div className="pp-zeile2">
                <button type="button" className="pp-knopf" data-geste="pupitre-netz-probe" disabled={busy || !ok} title={busy || !ok ? tt(busy ? "Läuft gerade" : "Erst einen Grund angeben") : undefined} onClick={simulieren}>{ok ? tt("Probe (nichts wird gespeichert)") : tt("Erst einen Grund angeben")}</button>
                <button type="button" className="pp-knopf haupt" data-geste="pupitre-netz-uebernehmen" disabled={busy || !ok || !probe} title={busy || !ok || !probe ? tt(busy ? "Läuft gerade" : !ok ? "Erst einen Grund angeben" : "Erst die Probe machen") : undefined} onClick={uebernehmen}>{tt("Übernehmen")}</button>
              </div>
            </div>
          ) : null}
        </>
      )}
      <h4 className="pp-teil">{tt("Ketten (ein Ablauf startet den nächsten)")}</h4>
      <div className="pp-zeile2">
        <button type="button" className="pp-knopf" data-geste="pupitre-ketten-maximum" disabled={busy} onClick={() => { const p = ohneProjekte === true ? kettenMaximumPlan(ketten, true) : kettenMaximumPlan(ketten); setVorschau(probeAn() ? { plan: p, probe: probeKetten(pult, p) } : { plan: p }); }}>{tt("Alle Ketten auf Maximum")}</button>
        {letzteKetten ? <button type="button" className="pp-knopf" data-geste="pupitre-ketten-rueckgaengig" disabled={busy} onClick={ketteRueck}>{`${tt("Ketten: Rückgängig")} (${letzteKetten.gemacht.length})`}</button> : null}
      </div>
      {vorschau ? (
        <div className="pp-vorschau" role="alertdialog" aria-label={tt("Alle Ketten auf Maximum")}>
          {vorschau.plan.ketten.length ? (
            <>
              {vorschau.probe ? <ProbeBlick probe={vorschau.probe} /> : <p className="pp-meldung">{`${tt("Wird angehoben")}: ${vorschau.plan.ketten.length} ${tt(vorschau.plan.ketten.length === 1 ? "Kette" : "Ketten")} ${tt("auf Stufe")} ${KETTE_MAX}. ${tt(ohneProjekte === true ? "Einzeln eingestellte Abläufe, Lohn und Projekte bleiben, wie sie sind." : "Einzeln eingestellte Abläufe und Lohn bleiben, wie sie sind.")}`}</p>}
              <div className="pp-zeile2">
                <button type="button" className="pp-knopf haupt" data-geste="pupitre-ketten-ja" disabled={busy || !ok} title={busy || !ok ? tt(busy ? "Läuft gerade" : "Erst einen Grund angeben") : undefined} onClick={() => kettenLauf(vorschau.plan, grund)}>{ok ? `${tt(vorschau.probe ? "Ja, übernehmen" : "Ja, anheben")} (${vorschau.plan.ketten.length})` : tt("Erst einen Grund angeben")}</button>
                <button type="button" className="pp-knopf" onClick={() => setVorschau(null)}>{tt("Abbrechen")}</button>
              </div>
            </>
          ) : <div className="pp-zeile2"><span>{einz && kettenProjekteOffen(ketten) > 0 ? `${tt("Projekte bleibt manuell")} (${kettenProjekteOffen(ketten)} ${tt(kettenProjekteOffen(ketten) === 1 ? "Kette" : "Ketten")} ${tt("nicht angehoben")}).` : tt("Alle Ketten stehen schon am Maximum.")}</span><button type="button" className="pp-knopf" onClick={() => setVorschau(null)}>{tt("Schließen")}</button></div>}
        </div>
      ) : null}
      <ul className="pp-liste" aria-label={tt("Ketten")}>
        {ketten.slice(0, zeigenK).map((k) => (
          <li key={k.id} className="pp-zeile" data-kette={k.id}>
            <div className="pp-kopf"><b>{k.titel}</b><span className="pp-hinweis">{`${k.glieder} ${tt(k.glieder === 1 ? "Ablauf" : "Abläufe")}${k.lohn ? ` · ${tt("Lohn: manuell")}` : ""} · ${k.stufe == null ? tt("gemischt oder nicht gesetzt") : `${tt("Stufe")} ${k.stufe}`}`}</span></div>
            {einz && k.projekte > 0 ? <p className="pp-hinweis">{tt("Enthält Projekte-Abläufe: einzeln einstellen")}</p> : (
            <div className="pp-stufen" role="group" aria-label={`${tt("Stufe der Kette")}: ${k.titel}`}>
              {Array.from({ length: KETTE_MAX + 1 }, (_, n) => <button key={n} type="button" aria-pressed={k.stufe === n} title={tt(STUFE_NAME[n])} disabled={busy || !ok || k.stufe === n} onClick={() => { const p = einz ? kettePlan(k, n, true) : kettePlan(k, n); if (p) { if (probeAn()) setVorschau({ plan: p, probe: probeKetten(pult, p) }); else kettenLauf(p, grund); } }}>{n}</button>)}
            </div>)}
          </li>
        ))}
      </ul>
      {ketten.length > zeigenK ? <button type="button" className="pp-mehr" onClick={() => setZeigenK(zeigenK + SEITE)}>{`${tt("Mehr zeigen")} (${ketten.length - zeigenK})`}</button> : null}
      {laeuft ? <p className="pp-meldung" role="status">{`${tt("Wird eingestellt …")} ${laeuft.n} ${tt("von")} ${laeuft.total}`}</p> : null}
      {meldung ? <p className="pp-meldung" data-ton={meldung.ton} role={meldung.ton === "fehler" ? "alert" : "status"}>{meldung.text}</p> : null}
    </section>
  );
}
