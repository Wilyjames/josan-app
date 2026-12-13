// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LE REGLER COMPLET : trois onglets de plus dans « Regler & Simulation »
//   · « Fristen »   (clé zwilling:fristen_wirken_1213) : les 5 sortes × 3 portées ; chaque Frist connue, sa valeur réglée
//                     par portée, la valeur d'hier, où elle agit ; la Leitung règle ou retire (zwilling_frist_setzen) ;
//   · « Glieder »   (clé zwilling:leitstand_voll_1213) : chaque maillon de la chaîne, son Ist des dernières semaines, son
//                     Soll et l'atteignable, les paramètres qui agissent dessus et leurs effets croisés sur les autres maillons ;
//   · « Vergleich » (même clé) : deux scénarios côte à côte (Personal fällt aus, Baustelle fällt aus, Büro fehlt, ou un
//                     scénario enregistré) — simuler ne change jamais rien.
//  Les classes zrg-* sont celles du panneau (ReglerSeite.jsx) : jetons du design, clair et sombre. Aucun <select>, aucun
//  champ date. Un bouton désactivé dit pourquoi.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { berlinTag, dayDate, isoDay } from "../../../lib/dates.js";
import { BUERO_PROFILE } from "../stand.js";
import { GLIEDER, SOLL_QUELLEN } from "../stundenKette.js";
import { FRISTEN_KATALOG, fristGefunden } from "./fristenWirken.js";
import { anteileAusHistorie, sollJeGliederVoll, ketteVoll } from "./kette.js";
import { useLeitstandDaten } from "./laden.js";
import { SIM_ARTEN, simulieren, vorschauZeilen, vergleichen } from "./simulator.js";
import { zeitraumFenster } from "./ausnahmen.js";

const pz = (a) => (a == null ? "—" : `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(a * 100)} %`);
const zahl = (x) => (x == null ? "—" : new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(x));
const profilName = (p) => DROLE_LABEL[p] || p;
const ARTEN = Object.freeze([["objektiv", "Ziel"], ["schritt", "Schritt"], ["relance", "Erinnerung"], ["vorwarnung", "Vorwarnung"], ["veraltet", "Veraltet nach"]]);
const PORTEES = Object.freeze([["firma", "Firma"], ["projekt", "Projekt"], ["profil", "Profil"]]);
const EINHEITEN = Object.freeze([["werktage", "Werktage"], ["tage", "Tage"], ["stunden", "Stunden"]]);

/** Les paramètres de chaque maillon et leurs effets croisés (le maillon réglé, puis ceux qu'il touche en aval). */
export const GLIED_PARAMETER = Object.freeze({
  2: [{ art: "vorwarnung", element: "abfahrt", einheit: "stunden", hier: 72, text: "Dringlichkeit vor Schichtbeginn", wirkt: [2, 3] },
    { art: "objektiv", element: "plan_bestaetigt", einheit: "tage", hier: 2, text: "Plan vor Wochenbeginn bestätigt", wirkt: [2, 3] }],
  3: [{ art: "objektiv", element: "plan_bestaetigt", einheit: "tage", hier: 2, text: "Plan vor Wochenbeginn bestätigt", wirkt: [3, 4] },
    { art: "objektiv", element: "abwesenheit_tag", einheit: "tage", hier: 1, text: "Abwesenheit am selben Tag qualifiziert", wirkt: [2, 3] }],
  4: [{ art: "objektiv", element: "abwesenheit_tag", einheit: "tage", hier: 1, text: "Abwesenheit am selben Tag qualifiziert", wirkt: [4, 6] }],
  5: [{ art: "objektiv", element: "ln_3t", einheit: "werktage", hier: 3, text: "LN spätestens nach der Woche versendet", wirkt: [5, 7] },
    { art: "objektiv", element: "ruecklauf_2t", einheit: "werktage", hier: 2, text: "Rücklauf geprüft", wirkt: [5, 7] }],
  6: [{ art: "objektiv", element: "vorschuss_2t", einheit: "werktage", hier: 2, text: "Vorschüsse entschieden", wirkt: [6] }],
  7: [{ art: "objektiv", element: "ln_3t", einheit: "werktage", hier: 3, text: "LN spätestens nach der Woche versendet", wirkt: [7] }],
});

// ------------------------------------------------------------
//  FRISTEN
// ------------------------------------------------------------
export function FristenTab({ daten, P, melden, neu, start = null }) {
  const darf = daten && daten.darf_regeln === true;
  const liste = (daten && Array.isArray(daten.fristen) ? daten.fristen : []);
  const [art, setArt] = useState((start && start.art) || "objektiv");
  const [element, setElement] = useState((start && start.element) || "");
  const [portee, setPortee] = useState("firma");
  const [ref, setRef] = useState("");
  const [wert, setWert] = useState("");
  const [einheit, setEinheit] = useState((start && start.einheit) || "werktage");
  const [laeuft, setLaeuft] = useState(false);
  const vorschlaege = FRISTEN_KATALOG.filter((f) => f.art === art && !f.element.includes("<"));
  const n = Number(String(wert).replace(",", "."));
  const wertOk = wert !== "" && Number.isFinite(n) && n > 0 && n <= 3650;
  const refOk = portee === "firma" || String(ref).trim().length > 0;
  const elOk = /^[A-Za-z0-9_#:.-]{1,120}$/.test(element.trim());
  const grund = !darf ? "Nur die Leitung stellt Fristen ein." : !elOk ? "Zuerst ein Element wählen oder eingeben." : !refOk ? "Zuerst Profil oder Projekt wählen." : !wertOk ? "Bitte einen Wert über 0 eingeben." : null;
  const setzen = async (w) => {
    setLaeuft(true);
    try {
      const r = await P.fristSetzen({ art, element: element.trim(), portee, ref: portee === "firma" ? "" : String(ref).trim(), wert: w, einheit, grund: "Regler · Fristen" });
      melden(r, w == null ? "Frist entfernt — der Wert von gestern gilt wieder." : "Frist gespeichert — sie wirkt ab jetzt.");
      if (!r.fehler) { setWert(""); await neu(); }
    } finally { setLaeuft(false); }
  };
  return (
    <>
      <p className="zrg-hinweis">{tt("Jede Frist in fünf Sorten und drei Reichweiten. Die genaueste gewinnt: Profil vor Projekt vor Firma. Ohne Einstellung gilt der Wert von gestern.")}</p>
      <section className="zrg-block" data-anker="zwilling.regler.fristen">
        <h3>{tt("Bekannte Fristen")}</h3>
        <ul className="zrg-liste">
          {FRISTEN_KATALOG.map((f) => {
            const eigene = liste.filter((x) => x.art === f.art && (f.element.includes("<") ? /#\d$/.test(x.element) : x.element === f.element));
            return (
              <li key={`${f.art}:${f.element}`} className="zrg-zeile" data-frist={`${f.art}:${f.element}`}>
                <div className="zrg-oben"><span className="zrg-marke" data-ton="info">{tt(ARTEN.find(([k]) => k === f.art)[1])}</span><span className="zrg-meta">{tt(f.wo)}</span></div>
                <h4>{f.element.includes("<") ? tt("Schritt eines Ablaufs") : f.element}</h4>
                <span className="zrg-meta">{tt("Gestern")}: {f.hier == null ? tt("die Frist des Modells") : `${zahl(f.hier)} ${tt(EINHEITEN.find(([k]) => k === f.einheit)[1])}`}
                  {eigene.length ? ` · ${tt("eingestellt")}: ${eigene.map((x) => `${tt(PORTEES.find(([k]) => k === x.portee)[1])}${x.portee_ref ? ` ${x.portee === "profil" ? tt(profilName(x.portee_ref)) : x.portee_ref}` : ""} ${zahl(Number(x.wert))} ${tt(EINHEITEN.find(([k]) => k === x.einheit)[1])}`).join(" · ")}` : ""}</span>
                {!f.element.includes("<") ? <div className="zrg-reihe"><button type="button" className="zrg-knopf" onClick={() => { setArt(f.art); setElement(f.element); setEinheit(f.einheit); }}>{tt("Einstellen")}</button></div> : null}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="zrg-block" data-anker="zwilling.regler.frist.form">
        <h3>{tt("Frist einstellen")}</h3>
        <ul className="zrg-chips" aria-label={tt("Sorte")}>{ARTEN.map(([k, l]) => <li key={k}><button type="button" className="zrg-chip" aria-pressed={art === k} onClick={() => { setArt(k); setElement(""); }}>{tt(l)}</button></li>)}</ul>
        {vorschlaege.length ? <ul className="zrg-chips" aria-label={tt("Element")}>{vorschlaege.map((f) => <li key={f.element}><button type="button" className="zrg-chip" aria-pressed={element === f.element} onClick={() => { setElement(f.element); setEinheit(f.einheit); }}>{f.element}</button></li>)}</ul> : null}
        <input className="zrg-eingabe" type="text" value={element} onChange={(e) => setElement(e.target.value)} placeholder={tt(art === "schritt" ? "Modell#Schritt, z. B. aufnahme#2" : "Element")} aria-label={tt("Element")} />
        <ul className="zrg-chips" aria-label={tt("Reichweite")}>{PORTEES.map(([k, l]) => <li key={k}><button type="button" className="zrg-chip" aria-pressed={portee === k} onClick={() => { setPortee(k); setRef(""); }}>{tt(l)}</button></li>)}</ul>
        {portee === "profil" ? <ul className="zrg-chips" aria-label={tt("Profil")}>{BUERO_PROFILE.map((p) => <li key={p}><button type="button" className="zrg-chip" aria-pressed={ref === p} onClick={() => setRef(p)}>{tt(profilName(p))}</button></li>)}</ul> : null}
        {portee === "projekt" ? <input className="zrg-eingabe" type="text" value={ref} onChange={(e) => setRef(e.target.value)} placeholder={tt("Projekt")} aria-label={tt("Projekt")} /> : null}
        <div className="zrg-reihe" style={{ justifyContent: "flex-start" }}>
          <input className="zrg-eingabe" style={{ width: "7rem" }} type="text" inputMode="decimal" value={wert} onChange={(e) => setWert(e.target.value.replace(/[^0-9.,]/g, ""))} placeholder={tt("Wert")} aria-label={tt("Wert")} />
          <ul className="zrg-chips" aria-label={tt("Einheit")}>{EINHEITEN.map(([k, l]) => <li key={k}><button type="button" className="zrg-chip" aria-pressed={einheit === k} onClick={() => setEinheit(k)}>{tt(l)}</button></li>)}</ul>
        </div>
        <div className="zrg-reihe">
          <button type="button" className="zrg-knopf" disabled={laeuft || !darf || !elOk || !refOk} title={!darf ? tt("Nur die Leitung stellt Fristen ein.") : !elOk || !refOk ? tt(grund) : undefined} onClick={() => setzen(null)}>{tt("Entfernen")}</button>
          <button type="button" className="zrg-knopf" data-haupt="" data-geste="frist-speichern" disabled={laeuft || !!grund} title={grund && !laeuft ? tt(grund) : undefined} onClick={() => setzen(n)}>{tt("Speichern")}</button>
        </div>
      </section>
    </>
  );
}

// ------------------------------------------------------------
//  GLIEDER
// ------------------------------------------------------------
export function GliederTab({ daten, lesen = null, zuFrist = () => {} }) {
  const heute = berlinTag(new Date());
  const { daten: ls } = useLeitstandDaten(heute, { lesen, profil: "regler" });
  const fristen = daten && Array.isArray(daten.fristen) ? daten.fristen : [];
  const anteile = useMemo(() => anteileAusHistorie(ls && ls.historie ? ls.historie.zeilen : []), [ls]);
  const soll = useMemo(() => sollJeGliederVoll(ls && ls.soll ? ls.soll.soll : [], anteile), [ls, anteile]);
  if (!ls) return <p className="zrg-leer" role="status">{tt("Wird geladen …")}</p>;
  return (
    <>
      <p className="zrg-hinweis">{tt("Jedes Glied der Kette: Ist der letzten Wochen, Soll und was erreichbar ist — und jede Stellschraube, die darauf wirkt, mit ihrer Wirkung auf die anderen Glieder.")}</p>
      <ul className="zrg-liste" data-anker="zwilling.regler.glieder">
        {GLIEDER.filter((g) => g.nr > 1).map((g) => {
          const s = soll[g.nr];
          const w = anteile[g.nr] || [];
          return (
            <li key={g.nr} className="zrg-zeile" data-glied={g.key}>
              <div className="zrg-oben"><span className="zrg-marke" data-ton="info">{g.nr}. {tt(g.label)}</span><span className="zrg-meta">{tt(profilName(g.profil))} · {tt(g.modul)}</span>
                {s && s.nieErreicht ? <span className="zrg-marke" data-ton="warn">{tt("nie erreicht")}</span> : null}{s && s.vorschlag != null ? <span className="zrg-marke" data-ton="ok">{tt("enger möglich")}</span> : null}</div>
              <span className="zrg-meta">{tt("Ist (letzte Wochen)")}: {w.length ? w.slice(-4).map(pz).join(" · ") : tt("noch kein Verlauf")}</span>
              <span className="zrg-meta">{tt("Soll")}: {s ? `${pz(s.wert)} · ${tt(SOLL_QUELLEN.find((q) => q.key === s.quelle).label)}` : "—"} · {tt("erreichbar")}: {s && s.erreichbar != null ? pz(s.erreichbar) : tt("zu wenig Verlauf")}</span>
              <ul className="zrg-ergebnis">
                {(GLIED_PARAMETER[g.nr] || []).map((p) => {
                  const f = fristGefunden(p.art, p.element, {}, fristen);
                  return (
                    <li key={`${p.art}:${p.element}`}>
                      <span>{tt(p.text)}<br /><small className="zrg-meta">{tt("wirkt auf")}: {p.wirkt.map((n) => tt(GLIEDER[n - 1].label)).join(", ")}</small></span>
                      <span>{f ? `${zahl(Number(f.wert))} ${tt(EINHEITEN.find(([k]) => k === f.einheit)[1])}` : `${zahl(p.hier)} ${tt(EINHEITEN.find(([k]) => k === p.einheit)[1])} (${tt("gestern")})`}
                        {" "}<button type="button" className="zrg-knopf" onClick={() => zuFrist({ art: p.art, element: p.element, einheit: p.einheit })}>{tt("Frist einstellen")}</button></span>
                    </li>
                  );
                })}
                {!(GLIED_PARAMETER[g.nr] || []).length ? <li><span>{tt("Noch keine Stellschraube für dieses Glied.")}</span></li> : null}
              </ul>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// ------------------------------------------------------------
//  VERGLEICH : deux scénarios côte à côte
// ------------------------------------------------------------
function Wahl({ name, w, setW, optionen, gespeichert }) {
  const art = w.art;
  return (
    <section className="zrg-block" data-szenario-seite={name}>
      <h3>{tt("Szenario")} {name}</h3>
      <ul className="zrg-chips" aria-label={tt("Sorte")}>
        {SIM_ARTEN.filter((a) => ["ausfall_personal", "plan_baustelle", "vertretung"].includes(a.key)).map((a) => <li key={a.key}><button type="button" className="zrg-chip" aria-pressed={art === a.key} onClick={() => setW({ art: a.key })}>{tt(a.label)}</button></li>)}
        {gespeichert.length ? <li><button type="button" className="zrg-chip" aria-pressed={art === "gespeichert"} onClick={() => setW({ art: "gespeichert" })}>{tt("Gespeichert")}</button></li> : null}
      </ul>
      {art ? <p className="zrg-meta">{tt((SIM_ARTEN.find((a) => a.key === art) || { satz: "Ein gespeichertes Szenario mit seinem Ergebnis." }).satz)}</p> : null}
      {art === "ausfall_personal" ? (
        <>
          <ul className="zrg-chips" aria-label={tt("Funktion")}>{optionen.funktionen.map((f) => <li key={f}><button type="button" className="zrg-chip" aria-pressed={w.funktion === f} onClick={() => setW({ ...w, funktion: f })}>{f}</button></li>)}</ul>
          <ul className="zrg-chips" aria-label={tt("Anzahl")}>{[1, 2, 3, 4, 5].map((n) => <li key={n}><button type="button" className="zrg-chip" aria-pressed={w.anzahl === n} onClick={() => setW({ ...w, anzahl: n })}>{n}</button></li>)}</ul>
        </>
      ) : null}
      {art === "plan_baustelle" ? <ul className="zrg-chips" aria-label={tt("Baustelle")}>{optionen.baustellen.map((b) => <li key={b}><button type="button" className="zrg-chip" aria-pressed={w.baustelle === b} onClick={() => setW({ ...w, baustelle: b })}>{b}</button></li>)}</ul> : null}
      {art === "vertretung" ? <ul className="zrg-chips" aria-label={tt("Abwesend")}>{BUERO_PROFILE.map((p) => <li key={p}><button type="button" className="zrg-chip" aria-pressed={(w.abwesend || []).includes(p)} onClick={() => setW({ ...w, abwesend: (w.abwesend || []).includes(p) ? w.abwesend.filter((x) => x !== p) : [...(w.abwesend || []), p] })}>{tt(profilName(p))}</button></li>)}</ul> : null}
      {art === "gespeichert" ? <ul className="zrg-chips" aria-label={tt("Szenario")}>{gespeichert.map((s) => <li key={s.id}><button type="button" className="zrg-chip" aria-pressed={w.id === s.id} onClick={() => setW({ ...w, id: s.id })}>{s.titel}</button></li>)}</ul> : null}
    </section>
  );
}
const bereit = (w) => (w.art === "ausfall_personal" ? !!w.funktion && !!w.anzahl : w.art === "plan_baustelle" ? !!w.baustelle : w.art === "vertretung" ? (w.abwesend || []).length > 0 : w.art === "gespeichert" ? !!w.id : false);

export function VergleichTab({ daten, P, lesen = null }) {
  const heute = berlinTag(new Date());
  const { daten: ls } = useLeitstandDaten(heute, { lesen, profil: "regler" });
  const [a, setA] = useState({ art: "ausfall_personal", anzahl: 3 });
  const [b, setB] = useState({ art: "ausfall_personal", anzahl: 1 });
  const [erg, setErg] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const gespeichert = (daten && Array.isArray(daten.szenarien) ? daten.szenarien : []).filter((s) => s.ergebnis && (s.art === "vertretung" || s.art === "frist"));
  const naechste = useMemo(() => {
    const f = zeitraumFenster("naechste", heute);
    return ls && Array.isArray(ls.weeks) ? ls.weeks.find((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m && isoDay(m) === f.montag; }) || null : null;
  }, [ls, heute]);
  const optionen = useMemo(() => {
    if (!naechste) return { funktionen: [], baustellen: [] };
    const v = ketteVoll([naechste], { vorschau: true });
    const f = [...new Set(v.einsaetze.filter((x) => x.geplant).map((x) => String(x.e.funktion || "")).filter(Boolean))].sort();
    const bs = [...new Set(v.einsaetze.map((x) => x.baustelle).filter((x) => x && x !== "—"))].sort().slice(0, 16);
    return { funktionen: f, baustellen: bs };
  }, [naechste]);
  const rechnen = async (w) => {
    if (w.art === "gespeichert") { const s = gespeichert.find((x) => x.id === w.id); return s ? vorschauZeilen(s.art, s.ergebnis) : null; }
    if (w.art === "vertretung") return vorschauZeilen("vertretung", await P.vorschau("vertretung", { abwesend: w.abwesend || [], vertretung: {} }));
    return simulieren(w.art, w, { week: naechste });
  };
  const beide = async () => { setLaeuft(true); try { setErg(vergleichen(await rechnen(a), await rechnen(b))); } finally { setLaeuft(false); } };
  const grund = !naechste && (a.art !== "vertretung" && a.art !== "gespeichert") ? "Der Plan der nächsten Woche ist nicht gelesen." : !bereit(a) || !bereit(b) ? "Zuerst beide Szenarien vollständig wählen." : null;
  if (!ls) return <p className="zrg-leer" role="status">{tt("Wird geladen …")}</p>;
  return (
    <>
      <p className="zrg-hinweis">{tt("Zwei Szenarien nebeneinander, auf dem Plan der nächsten Woche. Durchspielen ändert nichts.")}</p>
      <div className="zrg-raster" data-anker="zwilling.regler.vergleich">
        <Wahl name="A" w={a} setW={(x) => { setA(x); setErg(null); }} optionen={optionen} gespeichert={gespeichert} />
        <Wahl name="B" w={b} setW={(x) => { setB(x); setErg(null); }} optionen={optionen} gespeichert={gespeichert} />
      </div>
      <div className="zrg-reihe"><button type="button" className="zrg-knopf" data-haupt="" data-geste="vergleich-rechnen" disabled={laeuft || !!grund} title={grund && !laeuft ? tt(grund) : undefined} onClick={beide}>{tt("Beide durchspielen")}</button></div>
      {erg ? (
        <section className="zrg-block" data-anker="zwilling.regler.vergleich.ergebnis">
          <h3>{tt("Ergebnis nebeneinander")}</h3>
          <ul className="zrg-ergebnis">
            <li><b>{tt("Messgröße")}</b><b>{tt("Heute")} · A · B</b></li>
            {erg.map((z) => (
              <li key={z.key}><span>{tt(z.profil ? profilName(z.label) : z.label)}</span>
                <span>{zahl(z.heute)} · <span className="zrg-delta" data-ton={z.besser === "a" ? "gut" : z.besser === "b" ? "schlecht" : ""}>{zahl(z.a)}</span> · <span className="zrg-delta" data-ton={z.besser === "b" ? "gut" : z.besser === "a" ? "schlecht" : ""}>{zahl(z.b)}</span></span></li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
