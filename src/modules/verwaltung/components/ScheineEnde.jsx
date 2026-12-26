// EINE ZEILE OBEN : « 68 Scheine von 46 Personen enden am 31.12. » (Z3, 24.12.2026) — Lage, Tagesübersicht und Mein Überblick, für Verwaltung, Einsatzleitung und Leitung.
// Le calcul est dans scheineEnde1224.js. « Neue Scheine anfordern » : une cloche par personne avec tous ses Scheine (dokumenteAnfordern), et Rückgängig. Le droit est celui du bouton « Dokument anfordern ».
import { useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { heuteIso, anzeigeTag, berlinTagPlus } from "../../../lib/dates.js";
import { queryClient } from "../../../data/queryClient.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { planEinsaetze } from "../../zwillingRegler/verhalten/PersonalZwilling.jsx";
import { useVerwaltung } from "../hooks.js";
import { typenDerAnforderung, ANFORDERUNG_TYP } from "../anforderungSammeln.js";
import { jePerson, scheineEnde } from "../scheineEnde1224.js";
import { schreibWacheFehler } from "./schreibWache.js"; import { grussInhaltSetzen, grussOrt, grussOrtHoeren } from "../../../lib/smart/grussOrt1224.js"; import { platzHoehe, platzMelden } from "../../../lib/platzHalten1226.js"; import "./scheine-ende.css";

const EIN = { padding: "var(--sp-2) 0 0 var(--sp-3)" }, LISTE = { listStyle: "none", margin: "var(--sp-2) 0 0", padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", columnGap: "var(--sp-5)" }, ZEILE = { display: "flex", justifyContent: "space-between", gap: "var(--sp-3)", padding: "var(--sp-1) 0", borderBottom: "var(--bd-soft)" };
const KEY = ["notifications", "scheine-ende"], personen = (n) => `${n} ${n === 1 ? "Person" : "Personen"}`;

export default function ScheineEnde({ weeks = [], mitarbeiter = [], drole = "", onListe = null }) {
  const vw = useVerwaltung(), darf = !schreibWacheFehler("verwaltung", "dokumentAnfordern"), [stand, setStand] = useState({ laeuft: false, getan: null, text: "" }), heute = heuteIso();
  const gl = useQuery({ queryKey: KEY, queryFn: () => notificationsRepository.meldungenVomTyp([ANFORDERUNG_TYP]), enabled: darf }), glocken = gl.data || null, offen = darf && gl.isPending;
  const s = useMemo(() => (vw.laedt || vw.lesefehler || vw.ohneWert || !mitarbeiter.length ? null : scheineEnde({ maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, mitarbeiter, schichten: planEinsaetze(weeks), glocken, heute, plus: berlinTagPlus })),
    [vw.laedt, vw.lesefehler, vw.ohneWert, vw.maDokumente, vw.dokumentTypen, mitarbeiter, weeks, glocken, heute]);
  const ort = useSyncExternalStore(grussOrtHoeren, grussOrt, grussOrt);   // Lage : die große Begrüßung bleibt zuerst, die Karte steht direkt darunter
  const weg = !s && !vw.laedt && (vw.lesefehler || vw.ohneWert ? "kaputt" : mitarbeiter.length ? "keine" : "");   // der Platz, den PlatzHalter.jsx bis hierher frei hielt
  useLayoutEffect(() => { if (s) platzMelden("scheine", "karte"); else if (weg) platzMelden("scheine", "nichts", weg === "keine" ? 0 : null); }, [!!s, weg]);
  useEffect(() => { if (!s || offen) return undefined; const t = setTimeout(() => { const k = document.querySelector('[data-anker="scheine.ende"]'); if (k && !k.querySelector("details[open]")) platzMelden("scheine", "karte", k.offsetHeight || null); }, 800); return () => clearTimeout(t); }, [!!s, offen]);
  const hoehe = useMemo(() => platzHoehe("scheine"), []), halten = offen && hoehe ? { boxSizing: "border-box", minHeight: hoehe } : null;   // der Knopf « anfordern » kommt mit den Glocken : bis dahin bleibt der Platz so hoch
  if (!s) return null;
  const neuLesen = () => queryClient.invalidateQueries({ queryKey: KEY });
  const anfordern = async () => {
    setStand({ laeuft: true, getan: null, text: "" }); const getan = []; let fehler = 0;
    for (const p of jePerson(s.offen)) { try { const r = await vw.dokumenteAnfordern({ ...p, akteur: drole }), neu = r.filter((x) => x && x.angefordert && !x.unveraendert); if (neu.length) getan.push({ mitarbeiterId: p.mitarbeiterId, typen: neu.map((x) => x.typId) }); if (r.some((x) => x instanceof Error)) fehler += 1; } catch { fehler += 1; } }
    await neuLesen(); setStand({ laeuft: false, getan, text: `${tt("Angefordert bei")} ${personen(getan.length)}.${fehler ? ` ${tt("Nicht angekommen bei")} ${personen(fehler)}: ${tt("bitte noch einmal drücken")}.` : ""}` });
  };
  const zurueck = async () => {
    const getan = stand.getan || []; setStand({ laeuft: true, getan: null, text: "" }); let n = 0;
    const { verwaltungRueckweg } = await import("../rueckweg1224.js"), da = (await notificationsRepository.meldungenVomTyp([ANFORDERUNG_TYP]).catch(() => [])) || [];
    for (const g of getan) { const m = da.find((x) => x && String(x.id).split(":")[1] === g.mitarbeiterId && typenDerAnforderung(x).some((t) => g.typen.includes(t))); if (!m) continue; try { await verwaltungRueckweg.anforderungZuruecknehmen({ mitarbeiterId: g.mitarbeiterId, typId: String(m.id).split(":").slice(2).join(":"), akteur: drole, grund: "Rückgängig gemacht" }); n += 1; } catch { /* diese Anforderung ist schon weg */ } }
    await neuLesen(); setStand({ laeuft: false, getan: null, text: `${tt("Zurückgenommen bei")} ${personen(n)}.` });
  };
  const dazu = [s.dazu, s.imPlan ? `${s.personen > 1 ? `${s.imPlan} ${tt("von ihnen")}` : personen(1)} ${tt(s.imPlan === 1 ? "steht in den nächsten 7 Tagen im Plan" : "stehen in den nächsten 7 Tagen im Plan")}.` : "", s.wartet ? `${s.wartet} ${tt(s.wartet === 1 ? "neuer Schein liegt vor und ist noch nicht geprüft" : "neue Scheine liegen vor und sind noch nicht geprüft")}.` : tt("Ein neuer Schein liegt noch nicht vor."), s.gefragt ? `${tt("Schon gefragt")}: ${s.gefragt} ${tt("von")} ${personen(s.personen)}.` : ""].filter(Boolean).join(" ");
  const karte = (
    <section className="sch-ende" data-anker="scheine.ende" style={{ ...(ort ? null : { marginBottom: "var(--sp-5)" }), ...halten }} aria-label={tt("Scheine, die bald enden")}>
      <div className="sch-ende-text"><h3>{s.satz}</h3><p>{dazu}</p></div>
      <div className="sch-ende-akt no-print">
        {darf && s.gelesen && s.offen.length > 0 && !stand.getan ? <button type="button" className="btn-prim" data-anker="scheine.anfordern" disabled={stand.laeuft} onClick={anfordern}>{tt(stand.laeuft ? "Wird gesendet …" : "Neue Scheine anfordern")}</button> : null}
        {stand.getan && stand.getan.length ? <button type="button" className="btn-ghost" data-anker="scheine.zurueck" disabled={stand.laeuft} onClick={zurueck}>{tt("Rückgängig")}</button> : null}
        {onListe ? <button type="button" className="btn-ghost" data-anker="scheine.dokumente" onClick={onListe}>{tt("Dokumente öffnen")}</button> : null}
        {!darf ? <span className="fns">{tt("Dran")}: {tt("Verwaltung")}</span> : null}
        {stand.text ? <span className="fns" role="status">{stand.text}</span> : null}
      </div>
      <details className="sch-ende-liste" data-anker="scheine.liste"><summary>{tt("Wer und welcher Schein")} ({s.liste.length})</summary>
        {s.sorten.map((x) => <details key={x.name} style={EIN}><summary>{x.name} ({x.leute.length})</summary><ul style={LISTE}>{x.leute.map((p) => <li key={p.dokumentId || p.maId} style={ZEILE}><span>{p.name}</span><span>{tt("bis")} {anzeigeTag(p.bis)}</span></li>)}</ul></details>)}</details>
    </section>);
  return ort ? <ImPlatz karte={karte} /> : karte;
}
/** Die Karte geht in den Platz unter der Begrüßung ; er zeichnet sie (GrussPlatz.jsx). Verschwindet sie hier, verschwindet sie dort. */
function ImPlatz({ karte }) {
  useLayoutEffect(() => { grussInhaltSetzen(karte); });
  useLayoutEffect(() => () => grussInhaltSetzen(null), []);
  return null;
}
