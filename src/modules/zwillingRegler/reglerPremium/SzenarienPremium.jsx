// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — ONGLET « SZENARIEN » PREMIUM (clé zwilling:regler_premium_1213).
//   ① L'Ersatz-Simulation : qui manque, qui remplace ; le résultat en AVANT / APRÈS côte à côte (lignes du catalogue sans
//      destinataire, puis chaque profil dont la charge change, deux barres et l'écart).
//   ② Deux scénarios enregistrés côte à côte : on marque A et B, chacun est rejoué (P.vorschau sur ses propres entrées).
//   L'effet se dit dans l'unité que le simulateur mesure (lignes du catalogue, étapes en retard) : aucune heure inventée.
//   Les mêmes portes qu'aujourd'hui ; une Übung ne change jamais rien ; un Entwurf ne vaut qu'après « Übernehmen ».
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { BUERO_PROFILE } from "../stand.js";
import { profilName } from "../components/VerteilungRegler.jsx";
import { Held, Teil, Marke, Leer, Balken } from "../premium/leitstandBausteine.jsx";
import { signiert } from "../premium/zahlen.js";
import { ReglerHuelle } from "./ZielePremium.jsx";
import { farbeAn } from "../farbePremium.js";
import { ersatzVergleich, fristVergleich, berlinTag, berlinUhr } from "./modell.js";
import { q6An } from "../q6/schalter.js";   // Q6 l.166 : le Personal- / Baustelle-Ausfall s'übernimmt dans le plan
import { PLAN_ARTEN } from "../leitstand/simulator.js";
import { aktionenAnwenden } from "../q6/planUebernehmen.js";
import { MODUL_ARTEN, projektVorlageSetzen } from "../q6/weitere.js"; import { zuAnsicht } from "./navigation.js"; import { simulierenDarf } from "../../../lib/planspielRecht1223.js";   // Q6 l.166, reste : « Neue Baustelle » → le formulaire de Projekte

const wann = (iso) => { const t = berlinTag(iso); return t ? `${t.slice(8, 10)}.${t.slice(5, 7)}. · ${berlinUhr(iso)} Uhr` : ""; };

function ErsatzErgebnis({ sim, kompakt = false }) {
  const v = ersatzVergleich(sim, BUERO_PROFILE);
  if (!v) return null;
  return (
    <div className="zpl" style={{ gap: "var(--tbd-s4)" }} data-anker="zwilling.regler.ersatz.ergebnis">
      <div className="zr-vergleich" {...(kompakt ? { "data-kompakt": "" } : {})}>
        <div className="zr-seite"><span>{tt("Heute")}</span><b>{v.ohne.vorher}</b><small>{kompakt ? tt("ohne Empfänger") : tt(v.ohne.vorher === 1 ? "Katalogzeile ohne Empfänger" : "Katalogzeilen ohne Empfänger")}</small></div>
        <span className="zr-pfeil" aria-hidden="true">→</span>
        <div className="zr-seite" data-nachher=""><span>{tt("Mit dem Szenario")}</span><b>{v.ohne.nachher}</b><small>{kompakt ? tt("ohne Empfänger") : tt(v.ohne.nachher === 1 ? "Katalogzeile ohne Empfänger" : "Katalogzeilen ohne Empfänger")}</small>
          <span className="zr-effekt" data-ton={v.besser ? "gut" : v.schlechter ? "schlecht" : undefined}>{v.ohne.delta === 0 ? tt(kompakt ? "gleich" : "gleich viele ohne Empfänger") : kompakt ? signiert(v.ohne.delta) : `${signiert(v.ohne.delta)} ${tt("ohne Empfänger")}`}</span></div>
      </div>
      {v.zeilen.length ? (
        <>
          {kompakt ? null : <div className="zpl-teil"><p className="zpl-auge">{tt("Wer mehr oder weniger bekommt")}</p><p className="zpl-legende" aria-hidden="true"><span><i className="zpl-b-verlust" />{tt("heute")}</span><span><i className="zpl-b-ist" />{tt("mit dem Szenario")}</span></p></div>}
          <ul className="zr-zeilen">
            {v.zeilen.slice(0, kompakt ? 4 : 15).map((z) => (
              <li key={z.profil} data-profil={z.profil}>
                <span title={tt(profilName(z.profil))}>{tt(profilName(z.profil))}</span>
                <span className="zr-doppel">
                  <Balken basis={v.max} ist={z.vorher} istTon="verlust" duenn label={`${tt("Heute")} ${z.vorher}`} />
                  <Balken basis={v.max} ist={z.nachher} duenn label={`${tt("Mit dem Szenario")} ${z.nachher}`} />
                </span>
                <b>{z.vorher} → {z.nachher}</b>
              </li>
            ))}
          </ul>
        </>
      ) : <p className="zpl-text">{tt("Keine Verschiebung zwischen den Profilen.")}</p>}
    </div>
  );
}

function FristErgebnis({ sim }) {
  const v = fristVergleich(sim && sim.modelle ? sim.modelle[0] : sim);
  if (!v) return <p className="zpl-text">{tt("Keine Schritte in den letzten 4 Wochen")}</p>;
  return (
    <div className="zr-vergleich">
      <div className="zr-seite"><span>{tt("Heute")}</span><b>{v.vorher.spaet}</b><small>{tt("von")} {v.vorher.anzahl} {tt("Schritten zu spät")}</small></div>
      <span className="zr-pfeil" aria-hidden="true">→</span>
      <div className="zr-seite" data-nachher=""><span>{tt("Mit dem Szenario")}</span><b>{v.nachher.spaet}</b><small>{tt("von")} {v.nachher.anzahl} {tt("Schritten zu spät")}</small>
        <span className="zr-effekt" data-ton={v.deltaSpaet < 0 ? "gut" : v.deltaSpaet > 0 ? "schlecht" : undefined}>{v.deltaSpaet === 0 ? tt("kein Unterschied") : `${signiert(v.deltaSpaet)} ${tt("zu spät")}`}</span></div>
    </div>
  );
}

export default function SzenarienPremium({ daten, P, melden, neu }) {
  const darf = simulierenDarf(daten.darf_regeln === true);
  const [abw, setAbw] = useState([]);
  const [vt, setVt] = useState({});
  const [offen, setOffen] = useState(null);
  const [sim, setSim] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [ab, setAb] = useState({ a: null, b: null });
  const [abSim, setAbSim] = useState({});
  const [rueck, setRueck] = useState(null);   // Q6 l.166 : la Rückfrage d'un scénario du plan { id, art, woche, zellen }
  const planArt = (s) => q6An() && (PLAN_ARTEN.includes(s.art) || s.art === "neue_baustelle") && typeof P.uebernehmen === "function";
  const planFragen = async (s) => {
    setLaeuft(true);
    try {
      const r = await P.uebernehmen(s.id, false);
      if (r.fehler) melden(r);
      else if (r.grund === "plan_geaendert") setRueck({ id: s.id, geaendert: true });
      else if (r.rueckfrage) setRueck({ id: s.id, art: r.art, woche: r.woche, zellen: r.zellen, schichten: r.schichten });
    } finally { setLaeuft(false); }
  };
  const planUebernehmen = async (s) => {
    setLaeuft(true);
    try {
      const r = await P.uebernehmen(s.id, true);
      if (r.fehler) { melden(r); return; }
      if (!r.angenommen) { setRueck({ id: s.id, geaendert: true }); return; }
      if (r.art === "neue_baustelle") {   // rien n'est écrit chez Projekte : le formulaire s'ouvre, la personne enregistre
        projektVorlageSetzen(r);
        setRueck(null);
        melden({}, "Entschieden — „Neues Projekt“ öffnet sich mit dem Zeitraum. Angelegt wird erst mit „Anlegen“.");
        await neu();
        zuAnsicht("projekte");
        return;
      }
      const a = await aktionenAnwenden({ woche: r.woche, art: r.art, aktionen: r.aktionen });
      await P.angewendet(s.id, a.ok, a.abgelehnt);
      if (!a.ok) setRueck({ id: s.id, nichts: true });
      else { setRueck(null); melden({}, `${tt("Im Plan übernommen")}: ${a.ok} ${tt(a.ok === 1 ? "Schicht" : "Schichten")}${a.abgelehnt ? ` · ${a.abgelehnt} ${tt("nicht mehr im Plan")}` : ""}`); }
      await neu();
    } finally { setLaeuft(false); }
  };
  const liste = useMemo(() => daten.szenarien || [], [daten]);
  const eingaben = { abwesend: abw, vertretung: Object.fromEntries(abw.filter((p) => vt[p] !== undefined).map((p) => [p, vt[p]])) };
  const kippen = (p) => { setSim(null); setAbw((a) => (a.includes(p) ? a.filter((x) => x !== p) : [...a, p])); };
  const rechnen = async () => { setLaeuft(true); try { const r = await P.vorschau("vertretung", eingaben); if (r.fehler) melden(r); else setSim(r); } finally { setLaeuft(false); } };
  const speichern = async (modus) => {
    setLaeuft(true);
    try { const r = await P.speichern({ titel: `${tt("Abwesend")}: ${abw.map((p) => tt(profilName(p))).join(", ")}`, art: "vertretung", modus, eingaben });
      melden(r, modus === "training" ? "Als Übung gespeichert — sie ändert nichts." : "Als Entwurf gespeichert."); if (!r.fehler) await neu(); } finally { setLaeuft(false); }
  };
  // A / B : chaque scénario marqué est rejoué sur ses propres entrées
  useEffect(() => {
    let lebt = true;
    for (const id of [ab.a, ab.b]) {
      const s = id ? liste.find((x) => x.id === id) : null;
      if (!s || abSim[id] || !s.eingaben || typeof P.vorschau !== "function") continue;
      Promise.resolve(P.vorschau(s.art, s.eingaben)).then((r) => { if (lebt) setAbSim((m) => ({ ...m, [id]: r })); }, () => { if (lebt) setAbSim((m) => ({ ...m, [id]: { fehler: true } })); });
    }
    return () => { lebt = false; };
  }, [ab, liste, P, abSim]);
  const markieren = (id) => setAb((x) => (x.a === id ? { a: x.b, b: null } : x.b === id ? { ...x, b: null } : !x.a ? { ...x, a: id } : { ...x, b: id }));
  const offeneEntwuerfe = liste.filter((s) => s.modus === "entwurf" && !s.angenommen_am && !s.verworfen_am).length;

  return (
    <ReglerHuelle anker="zwilling.regler.premium.szenarien">
      <Held auge="Simulation" satz={tt("Wer fehlt — und wer übernimmt?")}
        text={tt("Der Zwilling verteilt den ganzen Katalog neu und zeigt vorher und nachher. Eine Übung ändert nie etwas; ein Entwurf wird erst mit „Übernehmen“ wirksam.")}
        zahl={liste.length ? String(offeneEntwuerfe) : null} zahlText={liste.length ? tt(offeneEntwuerfe === 1 ? "offener Entwurf" : "offene Entwürfe") : null}
        zahlFuss={liste.length ? `${liste.length} ${tt(liste.length === 1 ? "Szenario gespeichert" : "Szenarien gespeichert")}` : null} />

      <section className="zpl-karte" data-anker="zwilling.regler.ersatz" aria-label={tt("Ersatz-Simulation")}>
        <Teil auge="Ersatz-Simulation" titel={tt("Wer fehlt?")} rechts={abw.length ? <Marke ton="gefahr-leise">{abw.length} {tt("abwesend")}</Marke> : null} />
        <ul className="zr-profilwahl" aria-label={tt("Abwesend")}>
          {BUERO_PROFILE.map((p) => <li key={p}><button type="button" className="zr-profil" aria-pressed={abw.includes(p)} data-profil={p} onClick={() => kippen(p)}>{tt(profilName(p))}</button></li>)}
        </ul>
        {abw.length ? <div style={{ display: "flex", flexDirection: "column", gap: "var(--tbd-s1)" }}>{abw.map((p) => (
          <div key={p} className="zpl-reihe">
            <Marke ton="gefahr-leise">{tt(profilName(p))}</Marke>
            <span className="zpl-text">→ {vt[p] === undefined ? tt("eingestellte Vertretung") : vt[p] ? tt(profilName(vt[p])) : tt("keine Vertretung")}</span>
            <button type="button" className="zpl-knopf" data-leise="" aria-expanded={offen === p} onClick={() => setOffen(offen === p ? null : p)}>{tt("Vertretung wählen")}</button>
            {offen === p ? (
              <ul className="zr-profilwahl" aria-label={tt("Vertretung")} style={{ flexBasis: "100%" }}>
                <li><button type="button" className="zr-profil" aria-pressed={vt[p] === null} onClick={() => { setSim(null); setVt((v) => ({ ...v, [p]: null })); setOffen(null); }}>{tt("Keine")}</button></li>
                {BUERO_PROFILE.filter((q) => q !== p).map((q) => (
                  <li key={q}><button type="button" className="zr-profil" aria-pressed={vt[p] === q} onClick={() => { setSim(null); setVt((v) => ({ ...v, [p]: q })); setOffen(null); }}>{tt(profilName(q))}</button></li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}</div> : null}
        {sim ? <ErsatzErgebnis sim={sim} /> : <p className="zpl-leise">{tt(abw.length ? "„Durchspielen“ zeigt vorher und nachher." : "Zuerst mindestens ein Profil wählen, das fehlt.")}</p>}
        <div className="zpl-reihe" data-ende="">
          <button type="button" className="zpl-knopf" {...(sim ? {} : { "data-haupt": "" })} disabled={laeuft || !abw.length} title={!laeuft && !abw.length ? tt("Zuerst mindestens eine abwesende Person wählen.") : undefined} data-geste="ersatz-simulieren" onClick={rechnen}>{tt("Durchspielen")}</button>
          {sim ? <button type="button" className="zpl-knopf" disabled={laeuft} onClick={() => speichern("training")}>{tt("Als Übung speichern")}</button> : null}
          {sim && darf ? <button type="button" className="zpl-knopf" data-haupt="" disabled={laeuft} onClick={() => speichern("entwurf")}>{tt("Als Entwurf speichern")}</button> : null}
        </div>
      </section>

      <section className="zpl-karte" aria-label={tt("Gespeicherte Szenarien")} data-anker="zwilling.regler.szenarien.liste">
        <Teil auge="Gespeichert" titel={tt("Zwei Szenarien nebeneinander")} rechts={liste.length > 1 ? <span className="zpl-leise">{tt("A und B markieren")}</span> : null} />
        {!liste.length ? (
          <Leer ikon="leer" titel={tt("Noch kein Szenario gespeichert")} text={tt("Spiel oben eine Abwesenheit durch und speichere sie als Übung oder Entwurf — dann lassen sich zwei Szenarien hier nebeneinander vergleichen.")} />
        ) : (
          <>
            {ab.a && ab.b ? (
              <div className="zr-ab" data-anker="zwilling.regler.szenarien.ab">
                {[["A", ab.a], ["B", ab.b]].map(([k, id]) => {
                  const s = liste.find((x) => x.id === id);
                  const r = abSim[id];
                  return (
                    <div key={k} className="zr-sz" data-wahl="">
                      <span className="zr-sz-buchstabe">{k}</span>
                      <div><h4>{s.titel}</h4>
                        {!s.eingaben ? <p className="zpl-leise">{tt("Dieses Szenario hat keine gespeicherte Eingabe zum Nachspielen.")}</p>
                          : !r ? <p className="zpl-leise" role="status">{tt("Wird nachgespielt …")}</p>
                            : r.fehler ? <p className="zpl-meldung" data-ton="fehler">{tt("Nicht nachspielbar — bitte erneut versuchen.")}</p>
                              : s.art === "vertretung" ? <ErsatzErgebnis sim={r} kompakt /> : <FristErgebnis sim={r} />}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
            <ul className="zr-ziele" style={{ gap: "var(--tbd-s3)" }}>
              {liste.map((s) => {
                const k = ab.a === s.id ? "A" : ab.b === s.id ? "B" : null;
                return (
                  <li key={s.id} className="zr-sz" data-szenario={s.id} {...(k ? { "data-wahl": "" } : {})} {...(k && farbeAn() ? { "data-zp-ab": k } : {})}>
                    <button type="button" className="zr-sz-buchstabe" style={{ border: 0, cursor: "pointer", font: "inherit" }} aria-pressed={!!k} aria-label={tt(k ? `Als ${k} markiert — abwählen` : "Zum Vergleich markieren")} onClick={() => markieren(s.id)} title={tt("Zum Vergleich markieren")}>{k || "A/B"}</button>
                    <div>
                      <div className="zpl-reihe">
                        <Marke ton={s.modus === "training" ? "info" : "warn"}>{tt(s.modus === "training" ? "Übung" : "Entwurf")}</Marke>
                        {s.angenommen_am ? <Marke ton="ok">{tt("übernommen")}</Marke> : null}
                        {s.verworfen_am ? <Marke>{tt("verworfen")}</Marke> : null}
                        <span className="zpl-leise">{wann(s.erstellt_am)}</span>
                      </div>
                      <h4>{s.titel}</h4>
                      {!s.angenommen_am && !s.verworfen_am && ((s.meins || darf) || (darf && s.modus === "entwurf")) ? (
                        <div className="zpl-reihe">
                          {(s.meins || darf) ? <button type="button" className="zpl-knopf" data-leise="" disabled={laeuft} onClick={async () => { const r = await P.verwerfen(s.id); melden(r, "Verworfen."); if (!r.fehler) await neu(); }}>{tt("Verwerfen")}</button> : null}
                          {darf && s.modus === "entwurf" && planArt(s) ? <button type="button" className="zpl-knopf" data-haupt="" data-geste="plan-uebernehmen" disabled={laeuft} onClick={() => planFragen(s)}>{tt(s.art === "neue_baustelle" ? "Als Projekt anlegen …" : "Im Plan übernehmen …")}</button> : null}
                          {darf && s.modus === "entwurf" && !PLAN_ARTEN.includes(s.art) && !MODUL_ARTEN.includes(s.art) ? <button type="button" className="zpl-knopf" data-haupt="" disabled={laeuft} onClick={async () => { const r = await P.annehmen(s.id); melden(r, "Übernommen — genau wie durchgespielt."); if (!r.fehler) await neu(); }}>{tt("Übernehmen")}</button> : null}
                        </div>
                      ) : null}
                      {rueck && rueck.id === s.id ? (
                        <div className="zpl-meldung" data-ton={rueck.geaendert || rueck.nichts ? "fehler" : undefined} role="alertdialog" aria-label={tt("Rückfrage")} data-anker="zwilling.regler.plan.rueckfrage">
                          {rueck.nichts ? (
                            <p>{tt("Entschieden, aber nichts im Plan geändert: die Schichten sind nicht mehr belegt, oder der Plan wurde gerade woanders gespeichert. Bitte den Plan ansehen.")}</p>
                          ) : rueck.geaendert ? (
                            <p>{tt("Der Plan hat sich seit dem Durchspielen geändert. Bitte im Reiter Vergleich neu durchspielen und neu speichern.")}</p>
                          ) : rueck.art === "neue_baustelle" ? (
                            <>
                              <p><b>{tt("Als Projekt anlegen?")}</b> {tt("Das Formular „Neues Projekt“ öffnet sich mit dem Zeitraum und dem Bedarf; angelegt wird erst, wenn du dort „Anlegen“ drückst.")} {`${rueck.schichten} ${tt(rueck.schichten === 1 ? "Schicht" : "Schichten")} · ${tt("Woche")} ${rueck.woche}`}</p>
                              <div className="zpl-reihe">
                                <button type="button" className="zpl-knopf" data-haupt="" data-geste="projekt-anlegen-ja" disabled={laeuft} onClick={() => planUebernehmen(s)}>{tt("Ja, Formular öffnen")}</button>
                                <button type="button" className="zpl-knopf" data-leise="" disabled={laeuft} onClick={() => setRueck(null)}>{tt("Abbrechen")}</button>
                              </div>
                            </>
                          ) : (
                            <>
                              <p><b>{tt("Wirklich im Plan übernehmen?")}</b> {tt(rueck.art === "plan_baustelle" ? "Die Schichten dieser Baustelle werden im Plan geleert." : "Die Personen werden aus diesen Schichten genommen; die Funktion bleibt als offener Bedarf.")} {`${rueck.zellen} ${tt(rueck.zellen === 1 ? "Schicht" : "Schichten")} · ${tt("Woche")} ${rueck.woche}`}</p>
                              <div className="zpl-reihe">
                                <button type="button" className="zpl-knopf" data-haupt="" data-geste="plan-uebernehmen-ja" disabled={laeuft} onClick={() => planUebernehmen(s)}>{tt("Ja, im Plan übernehmen")}</button>
                                <button type="button" className="zpl-knopf" data-leise="" disabled={laeuft} onClick={() => setRueck(null)}>{tt("Abbrechen")}</button>
                              </div>
                            </>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </ReglerHuelle>
  );
}
