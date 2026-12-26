// ============================================================
//  HOTFIX-FLOTTE · F-BEDARF ③ — l'écran « Fahrzeugbedarf » du Fuhrpark.
//  Übersicht de la semaine courante et de la suivante (anticipation) : par MA
//  avec « Auto » coché au plan, couvert ou ouvert avec son motif, le permis, et
//  pour un besoin ouvert les véhicules LIBRES proposés (planBedarf.js). Un geste
//  affecte : `fp.zuordnenPeriode` (le chemin existant : droit, collision, clef).
//  Lecture seule : rien n'est écrit, les propositions restent lisibles.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { leerSatz, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import { fz4Toast, fzI } from "../fzIkon.jsx";   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier) ; lot 4 (clé fuhrpark:emoji_lot4_1205 ; AUS : hier)
import { karten, GLEIT_AB, useGleitSchmal } from "../../gemeinsam/gleitTabelle1226.js"; import "../rundeFp1226.css"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js"; import { tt } from "../../../i18n.js";
import { berlinDatum } from "../../../lib/dates.js"; import { useUrteilMoeglich } from "../../../lib/quellenGelesen1223.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import PlanNichtGelesen from "../../gemeinsam/PlanNichtGelesen.jsx"; import { abHeute } from "../../../lib/abHeute1223.js"; import { platzAn } from "../../gemeinsam/platz1223.js"; import { Erklaerung } from "../../gemeinsam/Platz1223.jsx";
import { fahrzeugBedarf, bedarfWochen, bedarfUebersicht, wochenRueckblick, ortSchluessel, BEDARF_MOTIVE } from "../planBedarf.js";
import { kfGeldMaske } from "../kfGeld.js";
import { BETRAG_VERDECKT } from "../../dateien/postfachGeld.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import { baustellenOrt, ORT_QUELLE } from "../../../lib/baustellenOrt.js";
import { adresseAusPunkt } from "../../../lib/geo.js";
import { kurzLinkPunkt } from "../../../lib/kartenlink.js";
import { euro } from "../../../lib/format.js";
import { zuordnungPeriodeFehler } from "../logic.js";
import { periodeGrundKlaeren } from "../periodeGrund.js";
import { frage } from "../../../lib/frage.js";

const datum = (d) => berlinDatum(d);
function neuerRuf() { return `fzbedarf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }   // une clef par geste (rejeu = même clef)
const zeitraum = (b) => (b.von === b.bis ? datum(b.von) : `${datum(b.von)}–${datum(b.bis)}`);

/** L'adresse du chantier par la fonction centrale (Treffpunkt du jour, sinon adresse de base ; cache par lien). */
const standardAufloesen = (o) => baustellenOrt({ tp: o.tp, adresse: o.adresse }, null, { adresseAusPunkt, kurzLinkPunkt });
const QUELLE_TEXT = { [ORT_QUELLE.TREFFPUNKT]: "Treffpunkt", [ORT_QUELLE.BASIS]: "Baustellenadresse", [ORT_QUELLE.GESCHAETZT]: "geschätzt" };

function OrtZelle({ ort, r }) {
  if (!ort) return null;
  if (!r) return <span data-quelle="">{ort.baustelle} <span className="hint">…</span></span>;
  return (<span data-quelle={r.quelle}>
    {ort.baustelle}{r.adresse && r.adresse !== ort.baustelle ? ` · ${r.adresse}` : ""} <span className={`kf-chip ${r.quelle === ORT_QUELLE.GESCHAETZT ? "orange" : "grau"}`}>{tt(QUELLE_TEXT[r.quelle] || r.quelle)}</span>
    {r.lien ? <> <a href={r.lien} target="_blank" rel="noopener noreferrer">{fzI("🗺")}{tt("Karte")}</a></> : null}
    {!r.adresse && r.grund ? <> <span className="hint" data-grund={r.grund}>{tt("Adresse nicht gefunden")}</span></> : null}
  </span>);
}

export default function FahrzeugBedarf({ kopf = null, fp: fpRoh = null, data = null, mitarbeiter = [], akteur = "", toast = null, nurLesen = false, heute = null, drole = "", aufloesen = standardAufloesen, orteVorab = null }) {
  const fp = fpRoh || {}; const schmal = useGleitSchmal();   // COORD 26.12 : am Telefon steht « Zuordnen » gleich neben dem Namen, ohne zu gleiten
  const [nurOffen, setNurOffen] = useState(() => platzAn());
  const [busy, setBusy] = useState("");
  const ruf = useRef(new Map());
  const andere = kopf && kopf.andere ? kopf.montag : ""; const wochen = useMemo(() => bedarfWochen(heute || (andere ? new Date(`${andere}T12:00:00`) : new Date())), [heute, andere]);   // 25.12 : die gewählte Woche und die nächste
  const bedarf = useMemo(() => fahrzeugBedarf({ data, montage: wochen, mitarbeiter, fahrzeuge: fp.fahrzeuge || [],
    zuordnungen: fp.zuordnungen || [], protokolle: fp.protokolle || [], fuehrerscheine: fp.fuehrerscheine || {} }), [data, wochen, mitarbeiter, fp.fahrzeuge, fp.zuordnungen, fp.protokolle, fp.fuehrerscheine]);
  const uebersicht = bedarfUebersicht(bedarf, wochen);
  const fsGesperrt = (b) => b.motive.includes("fuehrerschein");
  const [tab, setTab] = useState("bedarf"); const kann = useUrteilMoeglich(data && data.weeks, mitarbeiter);
  const [aufgeloest, setAufgeloest] = useState(() => orteVorab || {});
  const orte = useMemo(() => [...new Map(bedarf.flatMap((b) => b.orte || []).map((o) => [ortSchluessel(o), o])).entries()], [bedarf]);
  useEffect(() => {
    let aus = false;
    for (const [k, o] of orte) {
      if (aufgeloest[k] !== undefined) continue;
      Promise.resolve(aufloesen(o)).then((r) => { if (!aus && r) setAufgeloest((a) => ({ ...a, [k]: r })); }).catch(() => {});
    }
    return () => { aus = true; };
  }, [orte, aufloesen]); // eslint-disable-line react-hooks/exhaustive-deps

  const zuordnen = async (roh, v) => { const b = abHeute(roh);   // ressourcen:zuweisen_ab_heute_1223 (AUS : l'objet reçu)
    if (nurLesen || busy || fsGesperrt(b) || !fp.zuordnenPeriode) return;
    const k = `${b.schluessel}|${v.fahrzeugId}`;
    if (!ruf.current.has(k)) ruf.current.set(k, neuerRuf());
    // Le contrôle de collision du formulaire « Neue Periode » (ZuordnungKarte), tel quel : un créneau pris ne cède qu'à un motif.
    const fehler = zuordnungPeriodeFehler({ mitarbeiterId: b.maId, von: b.von, bis: b.bis, fahrzeugId: v.fahrzeugId, zuordnungen: fp.zuordnungen || [] });
    const kl = await periodeGrundKlaeren({ fehler, frage });
    if (!kl.ok) { if (kl.meldung && toast) toast(tt(kl.meldung), "warn"); return; }
    setBusy(k);
    try {
      await fp.zuordnenPeriode({ fahrzeugId: v.fahrzeugId, mitarbeiterId: b.maId, mitarbeiterName: b.name, von: b.von, bis: b.bis, akteur, ...(kl.grund ? { grund: kl.grund } : {}), clientRequestId: ruf.current.get(k) });
      ruf.current.delete(k);
      toast && toast(fz4Toast("✓", `${v.kennzeichen} → ${b.name} (${zeitraum(b)})`));
    } catch (e) {
      toast && toast(tt((e && e.message) || "Zuordnung fehlgeschlagen"), "err");
    } finally { setBusy(""); }
  }; if (!kann.plan || !kann.stamm) return <div className="kf-lt rf-fuhrpark rf-fuhrpark-bedarf" data-anker="fzbedarf"><section className="sec"><div className="sec-h"><span className="sec-n">{secIkone("🚗")}</span><span className="sec-t">{tt("Fahrzeugbedarf aus dem Wochenplan")}</span></div><div className="sec-b">{kann.plan ? <LeseFehlerHinweis quelle="app:stammdaten" className="hint" /> : <PlanNichtGelesen weeks={(data && data.weeks) || []} className="hint" />}</div></section></div>;   // A4 23.12 : non lu ≠ « 0/0 gedeckt »

  return (
    <div className="kf-lt rf-fuhrpark rf-fuhrpark-bedarf" data-anker="fzbedarf">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🚗")}</span>
          <span className="sec-t">{tt("Fahrzeugbedarf aus dem Wochenplan")}</span>
          <span className="grow" />
          <span role="tablist">
            <button type="button" role="tab" aria-selected={tab === "bedarf"} className={`btn-ghost sm${tab === "bedarf" ? " aktiv" : ""}`} onClick={() => setTab("bedarf")}>{tt("Bedarf")}</button>{" "}
            <button type="button" role="tab" aria-selected={tab === "rueckblick"} className={`btn-ghost sm${tab === "rueckblick" ? " aktiv" : ""}`} onClick={() => setTab("rueckblick")}>{tt("Wochenrückblick")}</button>
          </span>
          <label className="lbl" style={{ margin: 0 }}><input type="checkbox" checked={nurOffen} onChange={(e) => setNurOffen(e.target.checked)} /> {tt("nur offene")}</label>
        </div>
        <div className="sec-b">
          <Erklaerung><div className="hint">{tt("Jede Person mit „Auto“ im Wochenplan braucht ein fahrbereites Fahrzeug mit gültigem TÜV, einen gültigen Führerschein und genug Plätze für ihre Gruppe.")}</div></Erklaerung>
          <div className="kf-lt-betraege" style={{ marginTop: 10 }} data-anker="fzbedarf-uebersicht">
            {uebersicht.map((w) => (
              <div key={w.montag} className={`kf-lt-b${w.offen ? "" : " frei"}`} data-kw={w.kw}>
                <span className="lbl" style={{ margin: 0 }}>{tt("KW")} {w.kw} · {datum(w.montag)}</span>
                <b>{w.gedeckt}/{w.gesamt} {tt("gedeckt")}{w.offen ? ` · ${w.offen} ${tt("offen")}` : ""}</b>
              </div>
            ))}
          </div>
        </div>
      </section>
      {tab === "rueckblick" && <WochenRueckblick andere={andere} wochen={wochen} bedarf={bedarf} data={data} fp={fp} mitarbeiter={mitarbeiter} drole={drole} />}
      {tab === "bedarf" && wochen.map((m) => {
        const liste = bedarf.filter((b) => b.montag === m && (!nurOffen || b.status === "offen"));
        const vorn = schmal && liste.length >= GLEIT_AB;
        const kw = (uebersicht.find((w) => w.montag === m) || {}).kw;
        return (
          <section className="sec" key={m} data-anker="fzbedarf-woche" data-montag={m}>
            <div className="sec-h"><span className="sec-t">{tt("KW")} {kw} · {tt("ab")} {datum(m)}</span></div>
            <div className="sec-b">
              {!liste.length && <div className="hint">{nurOffen ? tt(leerSatz("Kein offener Fahrzeugbedarf in dieser Woche.", QUELLE.fuhrpark)) : tt(leerSatz("Niemand hat in dieser Woche „Auto“ im Wochenplan.", QUELLE.fuhrpark))}</div>}
              {liste.length > 0 && (
                <div className="table-scroll">
                  <table className={"tbl" + karten(liste.length)}>
                    <thead><tr><th>{tt("Mitarbeiter")}</th>{vorn ? <th>{tt("Vorschlag")}</th> : null}<th>{tt("Baustelle")}</th><th>{tt("Zeitraum")}</th><th>{tt("Fahrzeug")}</th><th>{tt("Führerschein")}</th><th>{tt("Status")}</th>{vorn ? null : <th>{tt("Vorschlag")}</th>}</tr></thead>
                    <tbody>
                      {liste.map((b) => { const vorschlag = (
                        <td data-label={tt("Vorschlag")} {...(vorn ? { "data-vorn": "" } : {})}>
                          {b.status === "offen" && !b.vorschlaege.length && (b.motive.some((x) => x !== "fuehrerschein" && x !== "unbekannt")) && <span className="hint">{tt(leerSatz("Kein freies Fahrzeug im Zeitraum", QUELLE.fuhrpark))}</span>}
                          {b.vorschlaege.map((v) => (
                            <div key={v.fahrzeugId} data-fahrzeug={v.fahrzeugId}>
                              <span title={v.gruende.map((g) => tt(g)).join(" · ")}>{v.kennzeichen} <small>({v.gruende.map((g) => tt(g)).join(" · ")})</small></span>{" "}
                              {!nurLesen && <button type="button" className="btn-ghost sm" disabled={!!busy || fsGesperrt(b)}
                                title={fsGesperrt(b) ? tt("Erst den Führerschein eintragen") : undefined}
                                onClick={() => zuordnen(b, v)}>{tt("Zuordnen")}</button>}
                            </div>
                          ))}{vorn && !b.vorschlaege.length && !(b.status === "offen" && b.motive.some((x) => x !== "fuehrerschein" && x !== "unbekannt")) ? "—" : null}{/* leer fiele die Zelle weg, und die Baustelle stünde unter « Vorschlag » */}
                        </td>
                      ); return (
                        <tr key={b.schluessel} data-anker="fzbedarf-zeile" data-status={b.status} data-ma={b.maId}>
                          <td className="b" data-label={tt("Mitarbeiter")}>{b.name}</td>
                          {vorn ? vorschlag : null}
                          <td data-label={tt("Baustelle")}>{(b.orte || []).length ? b.orte.map((o) => <div key={ortSchluessel(o)}><OrtZelle ort={o} r={aufgeloest[ortSchluessel(o)]} /></div>) : "—"}</td>
                          <td data-label={tt("Zeitraum")}>{zeitraum(b)}{b.plaetzeNoetig > 1 ? ` · ${b.plaetzeNoetig} ${tt("Plätze")}` : ""}</td>
                          <td data-label={tt("Fahrzeug")}>{b.kennzeichen || "—"}</td>
                          <td data-label={tt("Führerschein")}>{fsGesperrt(b) ? <span className="kf-chip rot">{fzI("⛔")}{tt("fehlt / ungültig")}</span> : <span className="kf-chip gruen">{fzI("✓", { allein: true })}</span>}</td>
                          <td data-label={tt("Status")}>{b.status === "gedeckt" ? <span className="kf-chip gruen">{tt("gedeckt")}</span>
                            : <span className="kf-chip orange">{b.motive.map((x) => tt(BEDARF_MOTIVE[x])).join(" · ")}</span>}</td>
                          {vorn ? null : vorschlag}
                        </tr>
                      ); })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** RÉCAPITULATIF DE LA SEMAINE (complément 2 de Proprietaire) : semaine courante (faits) et suivante (besoin anticipé).
 *  Les € suivent P023-D1 (kfGeldMaske : interrupteur AUS ; AN, l'Einsatzleitung lit « ••• »). */
function WochenRueckblick({ andere = "", wochen, bedarf, data, fp, mitarbeiter, drole = "" }) {
  const lt = useLeitstand({ enabled: true });
  const geld = kfGeldMaske(drole) ? () => BETRAG_VERDECKT : euro;
  const laufend = bedarfWochen(new Date())[0]; return wochen.map((m, j) => { const i = !andere ? j : m > laufend ? 1 : 0;   // 1 : die Woche kommt noch (Vorschau)
    const r = wochenRueckblick({ montag: m, bedarf, data, fahrzeuge: fp.fahrzeuge || [], zuordnungen: fp.zuordnungen || [], mitarbeiter,
      fuehrerscheine: fp.fuehrerscheine || {}, anfragen: (lt && lt.anfragen) || [], kfzKosten: fp.kfzKosten || [] });
    return (
      <section className="sec" key={m} data-anker="fzbedarf-rueckblick" data-montag={m}>
        <div className="sec-h"><span className="sec-t">{tt("KW")} {r.kw} · {tt("ab")} {datum(m)} {i === 1 ? <span className="kf-chip blau">{tt("Vorschau")}</span> : null}</span></div>
        <div className="sec-b lange-liste">
          <div className="kf-lt-betraege">
            <div className={`kf-lt-b${r.bedarf.offen ? "" : " frei"}`}><span className="lbl" style={{ margin: 0 }}>{tt("Bedarf")}</span><b>{r.bedarf.gedeckt}/{r.bedarf.gesamt} {tt("gedeckt")}{r.bedarf.offen ? ` · ${r.bedarf.offen} ${tt("offen")}` : ""}</b></div>
            {i === 0 && <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Kilometer")}</span><b>{keinFalschesGruenAn() && lt && lt.gelesen === false ? (lt.laedt ? "…" : tt("nicht gelesen")) : <>{String(r.km).replace(".", ",")} km</>}</b></div>}
            {i === 0 && <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Kraftstoff")}</span><b>{keinFalschesGruenAn() && lt && lt.gelesen === false ? (lt.laedt ? "…" : tt("nicht gelesen")) : geld(r.kosten.kraftstoff)}</b></div>}
            {i === 0 && <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Kfz-Kosten")}</span><b>{euro(r.kosten.kfz)}</b></div>}
            <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("Freie Fahrzeuge")}</span><b>{zahlOderStrich(r.frei.length, QUELLE.fuhrpark)}</b></div>
          </div>
          {i === 0 && r.fahrzeugeGenutzt.length > 0 && <div className="hint" data-anker="fzbedarf-rueckblick-fahrzeuge">{tt("Genutzt")}: {r.fahrzeugeGenutzt.map((f) => `${f.kennzeichen} (${f.fahrten} · ${String(f.km).replace(".", ",")} km)`).join(" · ")}</div>}
          {r.tuevFaellig.length > 0 && <div className="hint" data-anker="fzbedarf-rueckblick-tuev">{fzI("⚠")}{tt("TÜV")}: {r.tuevFaellig.map((t) => `${t.kennzeichen} ${t.abgelaufen ? tt("abgelaufen") : ""} ${datum(t.tuevBis)}`.replace(/\s+/g, " ")).join(" · ")}</div>}
          {r.fsFaellig.length > 0 && <div className="hint" data-anker="fzbedarf-rueckblick-fs">{fzI("⚠")}{tt("Führerschein")}: {r.fsFaellig.map((f) => `${f.name} (${tt(f.label)})`).join(" · ")}</div>}
          {r.frei.length > 0 && <div className="hint" data-anker="fzbedarf-rueckblick-frei">{tt("Frei")}: {r.frei.map((f) => `${f.kennzeichen} (${f.sitze})`).join(" · ")}</div>}
        </div>
      </section>
    );
  });
}
