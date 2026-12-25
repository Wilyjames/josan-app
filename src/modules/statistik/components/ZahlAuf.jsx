// FONCTIONS-1, 24.12.2026 (COORD) — ein Klick auf eine Zahl der Statistik zeigt gleich darunter ihre Teile, je Teil ein Klick zum Eintrag. Regeln : ../zahlTeile1224.js. Schalter aus : die nackte Zahl von gestern.
import { useEffect, useRef, useState } from "react"; import { faul } from "../../../components/FaulerBildschirm.jsx"; import "./wirtschaftLageStil.js";
import { tt } from "../../../i18n.js"; import { euro, prozent } from "../../../lib/format.js"; import { anzeigeTag } from "../../../lib/dates.js";
import { ansichtenVon } from "../../../lib/roles.js"; import { zumEintrag } from "../zahlAuf1224.js"; import { fahrzeugHerkunftText } from "../../fuhrpark/kostenAnteil.js";
import { zahlTeile } from "../zahlTeile1224.js"; import { lnZielVon } from "../kostenZiel1224.js"; import { berlinTag } from "../../../lib/dates.js";
 import { loecherVon } from "../zahlLoch1225.js"; import { loestAn } from "../../../components/loesen/schalter.js";

const ZahlLoch = faul(() => import("./ZahlLoch.jsx"), { still: true });   // die Knöpfe kommen erst, wenn eine Zahl ein Loch zeigt
const ZUERST = 12, geld2 = (x) => euro(Math.round((+x || 0) * 100) / 100), n1 = (n, ein, viele) => `${n} ${tt(n === 1 ? ein : viele)}`;

/** Die Zahl als Knopf. `leer` : nichts dahinter, dann bleibt sie Text. */
export function Zahl({ za, k, s, z = k, leer = false, children }) {
  if (!za || !za.an || leer) return children;
  const offen = !!(za.auf && za.auf.z === z && za.auf.s === s);
  return <button type="button" className="zahl-auf" aria-expanded={offen} data-anker="statistik.zahl" data-spalte={s} title={tt("Zeigen, woraus diese Zahl besteht")} onClick={() => za.um(k, s, z)}>{children}</button>;
}

const nebenText = (n) => {
  if (!n) return "";
  if (typeof n === "string") return tt(n);
  if (Array.isArray(n)) return n.filter(Boolean).map((x) => tt(x)).join(", ");
  return [n.schichten ? n1(n.schichten, "Schicht", "Schichten") : null, n.personen ? n1(n.personen, "Person", "Personen") : null, n.fahrten ? n1(n.fahrten, "Fahrt", "Fahrten") : null].filter(Boolean).join(", ");
};

/** Eine Zahl, deren Teile auf einem anderen Schirm oder in einem anderen Block stehen : der Klick führt hin. */
export function ZahlTuer({ an, tat, children }) { return an && tat ? <button type="button" className="zahl-auf" data-anker="statistik.zahl-tuer" title={tt("Zeigen, woraus diese Zahl besteht")} onClick={tat}>{children}</button> : children; }

/* Der Kasten steht im Blick und nicht unter der Leiste unten ; beim Schließen geht es zurück zur Zahl (am Telefon liegen oft mehrere Karten dazwischen). */
const zeigen = (el) => { try { const o = el.getBoundingClientRect().top; if (o < 70 || o > window.innerHeight * 0.45) el.scrollIntoView({ block: "start", behavior: "smooth" }); } catch { /* kein Bildlauf */ } };
const knopfVon = (s) => typeof document === "undefined" ? null : [...document.querySelectorAll('.zahl-auf[aria-expanded="true"]')].find((b) => b.dataset.spalte === String(s)) || null;
const zurueck = (el) => { if (el) try { el.focus({ preventScroll: true }); el.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch { /* kein Bildlauf */ } };

/** Die Teile der offenen Zahl. `z` : die Zeile ; `fest` : bleibt unter dieser Zeile (je Kunde) ; `rechne(auf, darf)` : eigene Teile statt der Rentabilität ; `wahl(name)` : diese Baustelle zeigen. `q` : was zahlTeile braucht ; `drole`, `goto` : die des Schirms. */
export default function ZahlTeile({ za, k, z = k, q, drole, goto, fest = false, name = "", rechne = null, wahl = null, nachher = null }) {
  const [alle, setAlle] = useState(false), ort = useRef(null), offen = !!(za && za.auf && za.auf.z === z);
  useEffect(() => { if (offen) zeigen(ort.current); }, [offen]);
  if (!offen) return null;
  const { k: jetzt, s } = za.auf, menue = new Set(drole ? ansichtenVon(drole) : []), darf = (v) => typeof goto === "function" && menue.has(v);
  const x = rechne ? rechne(za.auf, darf) : zahlTeile({ ...q, k: jetzt, s, darf, tagWort: (t) => anzeigeTag(berlinTag(new Date(t))) }); if (!x) return null;
  const hin = (z) => zumEintrag(goto, z);
  const ln = s === "erloes" && !x.teile.length && darf("ln") ? lnZielVon({ geld: q.geld, weeks: q.weeks, baustelle: jetzt, heute: berlinTag(new Date()) }) : null;
  const loecher = x.loecher && loestAn() ? x.loecher : q && q.res && loestAn() ? loecherVon(za.auf, q, berlinTag(new Date())) : null;   // ZahlLoch bleibt stehen, auch wenn das Loch nach dem Druck weg ist : dort steht « Rückgängig »
  const zeigt = alle ? x.teile : x.teile.slice(0, ZUERST), wert = s === "marge" ? prozent(x.wert) : (x.form || geld2)(x.wert), zeile = x.zeilenForm || x.form || geld2;   // Z2 24.12 : Stunden und Anzahlen (einsatzTeile1224.js)
  return (
    <div ref={ort} className="zt no-print" data-anker="statistik.zahl-teile" role="region" aria-label={tt("Woraus diese Zahl besteht")}>
      <header><b>{x.titel[0] || name || (rechne ? "" : tt("Summe"))}{x.titel[0] || name || !rechne ? ": " : ""}{tt(x.titel[1])} {wert}</b><button type="button" className="btn ghost sm" onClick={() => { const von = knopfVon(s); za.zu(); zurueck(von); }}>{tt("Schließen")}</button></header>
      {x.satz && x.satz.art === "marge" ? <p>{tt("Gewinn geteilt durch Erlös.")}</p> : null}
      {x.satz && x.satz.art === "gewinn" ? <p>{tt("Erlös minus alle Kosten.")}</p> : null}
      {x.satz && x.satz.art === "umlage" ? <p>{tt("Diese Kosten gehören zu keiner einzelnen Baustelle. Sie werden verteilt.")} {tt("Anteil hier")}: {geld2(x.satz.anteil)}{x.satz.ganz ? ` ${tt("von")} ${geld2(x.satz.ganz)}` : ""}.</p> : null}
      {x.satz && x.satz.art === "geteilt" ? <p>{tt("Kosten geteilt")}: {geld2(x.satz.ganz)} ÷ {String(x.satz.zahl).replace(".", ",")} ({tt(x.satz.wort)}).</p> : null}
      {x.satz && x.satz.art === "median" ? <p>{tt("Der mittlere Wert dieser Baustellen.")}</p> : null}
      {x.satz && x.satz.art === "abweichung" ? <p>{tt("Diese Baustelle minus Median.")}</p> : null}
      {!x.teile.length && !(x.dazu && x.dazu.length) ? <p>{tt(s === "erloes" ? "Dieser Baustelle ist noch keine Rechnung zugeordnet." : x.nichts || "Hier ist nichts eingetragen.")}{ln ? <> <button type="button" className="btn sm" onClick={() => goto("ln", ln)}>{tt("Leistungsnachweis öffnen")}</button></> : null}</p> : null}
      {loecher ? <ZahlLoch loecher={loecher} nachher={nachher} /> : null}
      <ul>{zeigt.map((t, i) => {
        const tag = t.tag ? anzeigeTag(t.tag) : "", klein = [t.wort ? tag : "", nebenText(t.neben), t.fahrzeug ? fahrzeugHerkunftText(t.fahrzeug) : ""].filter(Boolean).join(" · "), tat = t.sprung ? () => za.um(t.sprung.k, t.sprung.s, t.sprung.oben ? "oben" : fest ? z : t.sprung.k) : t.wahl && wahl ? () => { za.zu(); wahl(t.wahl); } : t.ziel ? () => hin(t.ziel) : null;
        const inhalt = <><span className="zt-wort"><span>{t.name ? t.wort : t.wort ? tt(t.wort) : tag}{t.nr ? ` ${t.nr}` : ""}</span>{klein ? <small>{klein}</small> : null}</span><span className="zt-geld">{zeile(t.betrag)}</span><span className="zt-pfeil" aria-hidden="true">{tat ? "›" : ""}</span></>;
        return <li key={i}>{tat ? <button type="button" onClick={tat}>{inhalt}</button> : <div>{inhalt}</div>}</li>;
      })}</ul>
      {x.dazu && x.dazu.length ? <><p>{tt("Dazu kommt, was keine Baustelle allein trägt.")} {tt("Alles zusammen")}: {geld2(x.dazu.reduce((a, d) => a + d.betrag, x.wert))}.</p><ul data-anker="statistik.zahl-dazu">{x.dazu.map((d) => <li key={d.wo}><button type="button" onClick={() => za.um(d.sprung.k, d.sprung.s, fest ? z : d.sprung.k)}><span className="zt-wort"><span>{tt(d.wo === "umlage" ? "Auf alle Baustellen verteilt" : "Ohne Baustelle")}</span><small>{tt(d.wo === "umlage" ? "Pauschal-Umlage" : "Gemeinkosten / ohne Baustelle")}</small></span><span className="zt-geld">{geld2(d.betrag)}</span><span className="zt-pfeil" aria-hidden="true">›</span></button></li>)}</ul></> : null}
      {x.teile.length > ZUERST ? <button type="button" className="btn ghost sm" aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (${x.teile.length})`}</button> : null}
    </div>
  );
}

/** Dasselbe als Zeile einer Tabelle, gleich unter der Zeile der Zahl. */
export function ZahlTeileZeile({ spalten, ...rest }) {
  const { za, k, z = k } = rest;
  return za && za.auf && za.auf.z === z ? <tr className="zt-zeile"><td colSpan={spalten}><ZahlTeile key={`${za.auf.k}|${za.auf.s}`} {...rest} /></td></tr> : null;
}
