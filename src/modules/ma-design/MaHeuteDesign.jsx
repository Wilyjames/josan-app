// L'ÉCRAN « HEUTE » DU MITARBEITER, TEL QUE LA MAQUETTE LE DESSINE.
//
// Source qui fait foi : maquettes/ma-mitarbeiter-app.html (branche
// coord/uebergabe), fonctions hero(), aush(), todo(), zurU(), info(), week(),
// quiet() et sheetHtml(). Le HTML y est repris tel quel (mêmes balises, mêmes
// classes préfixées `md-`, CSS copié dans ma-maquette.css). Les valeurs de démo
// sont remplacées par les vraies sources que la Sakra-Mappe lit déjà
// (`lib/sakra-mappe.js`) : cet écran ne calcule rien de neuf et n'écrit rien —
// les gestes passent par les portes que l'hôte lui donne.
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../i18n.js";
import { berlinDatum, dayDate } from "../../lib/dates.js";
import { splitUhrzeit, gleicherName } from "../../lib/format.js";
import { weekEinsaetze, nextShifts } from "../../lib/woche.js";
import { treffpunktRoute } from "../../lib/treffpunkt.js";
import { ZU_ART } from "../../lib/sakra-mappe.js";
import UnterwegsLeiste from "../../components/UnterwegsLeiste.jsx";
import { Ic } from "./icons.jsx";
import { w } from "./worte.js";
import { MdAushaenge } from "./MdAushaenge.jsx";

const COL = { red: ["var(--red)", "var(--red-s)"], gold: ["var(--gold-d)", "var(--gold-p)"], blue: ["var(--blue)", "var(--blue-s)"], amber: ["var(--amber)", "var(--amber-s)"], green: ["var(--green)", "var(--green-s)"] };
const Tic = ({ n, c }) => (
  <span className="md-tic" style={{ "--c": COL[c][0], "--c-s": COL[c][1] }}><Ic n={n} /></span>);

const minuten = (hm) => { const m = /^(\d{1,2})[:.](\d{2})/.exec(String(hm || "")); return m ? (+m[1]) * 60 + (+m[2]) : null; };

/** Début et fin réels d'une Schicht (la nuit passe minuit). */
function zeitraum(data, e) {
  const d = dayDate(e.monday || ((data.weeks || []).find((x) => x && x.tag === e.weekTag) || {}).monday, e.tag);
  const [von, bis] = splitUhrzeit(e.uhrzeit);
  const v = minuten(von), b = minuten(bis);
  if (!d || v == null) return null;
  const start = new Date(d); start.setHours(Math.floor(v / 60), v % 60, 0, 0);
  let ende = null;
  if (b != null) { ende = new Date(d); ende.setHours(Math.floor(b / 60), b % 60, 0, 0); if (ende <= start) ende.setDate(ende.getDate() + 1); }
  return { start, ende };
}

const dauer = (ms) => {
  const m = Math.max(0, Math.round(ms / 60000));
  return m < 60 ? w("{n} Min.", { n: m }) : w("{h} Std. {n} Min.", { h: Math.floor(m / 60), n: m % 60 });
};

/** Les collègues de la même cellule (même semaine, même Kasten, même jour). */
function teamDerSchicht(data, e, name) {
  const wk = (data.weeks || []).find((x) => x && x.tag === e.weekTag);
  if (!wk) return [];
  return weekEinsaetze(wk).filter((x) => x.block === e.block && x.tag === e.tag && !gleicherName(x.name, name));
}

function Hero({ data, name, s, jetzt, onCheckin, onGehZu, istSakra }) {
  const e = s.einsatz;
  const z = zeitraum(data, { ...e, monday: null });
  let kick = "", live = false, pct = 0, ende = false;
  if (z) {
    if (jetzt < z.start) kick = w("Beginn in {n}", { n: dauer(z.start - jetzt) });
    else if (z.ende && jetzt < z.ende) { live = true; kick = w("Läuft · noch {n}", { n: dauer(z.ende - jetzt) }); pct = Math.round((jetzt - z.start) / (z.ende - z.start) * 100); }
    else { ende = true; pct = 100; kick = w("Schicht beendet"); }
  }
  const team = teamDerSchicht(data, e, name);
  const route = treffpunktRoute(e.treffpunkt);
  const fn = [e.funktion, e.zweitfunktion].filter(Boolean).join(" / ");
  return (
    <section className="md-hero" data-anker="sakra-mappe-schicht" data-schicht={e.id}>
      <div className="md-k">{live ? <i className="md-live" /> : null}{kick}</div>
      <h2 data-anker="sakra-mappe-zeit">{e.von && e.bis ? `${e.von} – ${e.bis}` : (e.uhrzeit || "—")}</h2>
      <div className="md-site">{e.baustelle || tt("Baustelle")}</div>
      <div className="md-meta">
        {e.treffpunkt ? <span data-anker="sakra-mappe-treffpunkt"><Ic n="pin" />{w("Treffpunkt")}: {e.treffpunkt}</span> : null}
        {team.length ? <span><Ic n="users" />{w("mit")} {team.map((t) => t.name + (t.funktion ? ` (${t.funktion})` : "")).join(", ")}</span> : null}
        {fn || istSakra || e.anr
          ? <span data-anker="sakra-mappe-funktion"><Ic n="site" />{[fn, istSakra ? w("du bist Sakra") : "", e.anr].filter(Boolean).join(" · ")}</span> : null}
      </div>
      {pct ? <div className="md-bar"><i style={{ width: pct + "%" }} /></div> : null}
      <div className="md-acts">
        {!ende && typeof onCheckin === "function"
          ? <button type="button" className="md-btn md-gold" data-anker="ma-heute-checkin" onClick={onCheckin}>📍 {w("Ich bin vor Ort")}</button> : null}
        {!ende && route
          ? <a className="md-btn md-glass" href={route} target="_blank" rel="noreferrer" data-anker="ma-heute-route"><Ic n="route" />{w("Route")}</a> : null}
        <button type="button" className="md-btn md-glass" aria-label={w("Schicht-Chat")} data-anker="sakra-mappe-chat-oeffnen"
          onClick={() => onGehZu && onGehZu({ tab: "chat", weekTag: e.weekTag, block: e.block, tag: e.tag })}><Ic n="team" /></button>
      </div>
    </section>);
}

function HeroFrei({ naechste, onGehZu }) {
  return (
    <section className="md-hero" data-anker="sakra-mappe-frei">
      <div className="md-k">{tt("Heute")} · {berlinDatum(new Date())}</div>
      <h2>{w("Heute frei")}</h2>
      <div className="md-meta"><span>{w("Erhol dich gut.")} {tt("Für heute steht keine Schicht in deinem Plan.")}</span></div>
      {naechste
        ? <div className="md-acts"><button type="button" className="md-btn md-glass" style={{ flex: 1 }}
          onClick={() => onGehZu && onGehZu({ tab: "plan", weekTag: naechste.weekTag, block: naechste.block, tag: naechste.tag })}>
          <Ic n="plan" />{w("Nächste Schicht")}: {berlinDatum(naechste.start)}{naechste.baustelle ? " · " + naechste.baustelle : ""}</button></div>
        : null}
    </section>);
}

function Todo({ s }) {
  const kopf = s && s.kopf;
  if (!kopf || kopf.gelesen !== true) return null;
  const T = kopf.punkte;
  const head = (
    <div className="md-sec-h"><h3>{w("Vor deiner Schicht")}</h3>
      <small data-anker="sakra-mappe-kopfpunkte-anzahl">{T.length ? w("{n} offen", { n: T.length }) : w("alles erledigt")}</small>
      <span className="md-ring" style={{ "--p": T.length ? 0 : 100 }}><b>{T.length ? `0/${T.length}` : "✓"}</b></span></div>);
  if (!T.length) {
    return (
      <section className="md-card" data-anker="sakra-mappe-kopfpunkte-leer">{head}
        <div className="md-allok"><Tic n="check" c="green" /><span><b>{w("Alles erledigt")}</b>
          <small>{tt("Vor dieser Schicht ist nichts mehr offen.")}</small></span></div></section>);
  }
  const G = [[w("Dringend"), (p) => p.schwere === "rot", "md-u"], [w("Heute & morgen"), (p) => p.schwere !== "rot", ""]];
  return (
    <section className="md-card" data-anker="sakra-mappe-kopfpunkte">{head}
      {G.map(([l, f, c]) => {
        const L = T.filter(f);
        return L.length ? [
          <div key={l} className={"md-grp-l " + c}>{l}</div>,
          ...L.map((p) => (
            <div key={p.id} className="md-task" data-anker="sakra-mappe-kopfpunkt" data-regel={p.regel}>
              <span className="md-tic" style={{ "--c": p.schwere === "rot" ? "var(--red)" : "var(--gold-d)", "--c-s": p.schwere === "rot" ? "var(--red-s)" : "var(--gold-p)" }}>{p.ic || "•"}</span>
              <span className="md-tx"><b>{tt(p.text)}</b>{p.objekte && p.objekte.length ? <small>{p.objekte.join(" · ")}</small> : null}</span>
            </div>))] : null;
      })}
      <div style={{ height: 8 }} />
    </section>);
}

function ZuItem({ d, onDokument }) {
  const a = d.art === ZU_ART.UNTERSCHREIBEN ? "unterschreiben" : d.fertig ? "fertig" : d.art === ZU_ART.WARTET ? "wartet" : "andere";
  const ic = /leistung/i.test(d.vorlage || d.wort || "") ? "doc" : /check/i.test(d.vorlage || d.wort || "") ? "list" : "shield";
  return (
    <div className={"md-zu-i md-" + a} data-anker="sakra-mappe-zu-dokument" data-dokument={d.id} data-vorlage={d.vorlage}>
      <span className="md-zu-ic"><Ic n={ic} /></span>
      <span className="md-tx"><b>{tt(d.wort || "Dokument")}{d.baustelle ? " · " + d.baustelle : ""}</b>
        <small>{d.von ? berlinDatum(d.von) : ""}{d.bis && d.bis !== d.von ? ` – ${berlinDatum(d.bis)}` : ""}{` · ${tt("Version")} ${d.version}`}
          {d.gabarit ? ` · ${d.unterschrieben}/${d.imApp} ${tt("unterschrieben")}` : ""}
          {d.gabarit && d.fuerMich && d.fuerMich.length ? ` · ${d.fuerMich.length} ${tt("zu unterschreiben")}` : ""}</small>
        {d.art === ZU_ART.WARTET
          ? <span className="md-zu-h" data-anker="sakra-mappe-zu-wartet">{tt("Deine Unterschrift folgt, sobald diese Pflichtangaben vorliegen:")} {(d.fehlt || []).map((f) => tt(f)).join(", ")}</span> : null}
        {d.art === ZU_ART.KENNTNIS
          ? <span className="md-zu-h" data-anker="sakra-mappe-zu-kenntnis">{tt("Nur zur Information: keine Unterschrift von dir auf diesem Dokument.")}</span> : null}
      </span>
      {typeof onDokument === "function"
        ? <button type="button" className={"md-mini " + (a === "unterschreiben" ? "md-gold" : "md-line")} data-anker="sakra-mappe-zu-oeffnen"
          onClick={() => onDokument(d.id)}>{tt(a === "unterschreiben" ? "Öffnen und unterschreiben" : "Öffnen")}</button> : null}
    </div>);
}

function ZurUnterschrift({ zu, onDokument }) {
  if (!zu || !zu.gemessen || !zu.liste.length) return null;
  const ord = { [ZU_ART.UNTERSCHREIBEN]: 0, [ZU_ART.WARTET]: 1 };
  const L = [...zu.liste].sort((a, b) => (ord[a.art] ?? 2) - (ord[b.art] ?? 2));
  const n = zu.liste.filter((d) => d.art === ZU_ART.UNTERSCHREIBEN).length;
  return (
    <section className="md-card md-zu" data-anker="sakra-mappe-zur-unterschrift">
      <div className="md-sec-h"><h3>{tt("Zur Unterschrift")}</h3>{n ? <span className="md-cnt md-u" data-anker="sakra-mappe-zu-anzahl">{n}</span> : null}<small>{w("in der App vorbereitet")}</small></div>
      <div className="md-zu-l">{L.map((d) => <ZuItem key={d.id} d={d} onDokument={onDokument} />)}</div>
      <p className="md-lead">{w("Die App bereitet Leistungsnachweis, Checkliste und Kontrollbogen aus dem Plan vor. Du liest, unterschreibst mit dem Finger — das PDF geht danach von selbst weiter.")}</p>
    </section>);
}

function Row({ k, ic, t, s, r, onClick, anker }) {
  return (
    <button type="button" className="md-row" data-anker={anker} data-v={k} onClick={onClick}>
      <span className="md-ri"><Ic n={ic} /></span><span className="md-tx"><b>{t}</b><small>{s}</small></span>{r}<Ic n="chev" c="i chev" />
    </button>);
}

function Info({ s, onSheet, onGehZu }) {
  const e = s.einsatz;
  const kontakte = s.kontakte.gemessen ? s.kontakte.liste : [];
  const hinweise = s.hinweise.gemessen ? s.hinweise.liste : [];
  const doks = s.dokumente && s.dokumente.gemessen ? s.dokumente.liste : [];
  const dokOffen = doks.filter((d) => d.fuerMich && d.fuerMich.length).length;
  const posten = s.material.gemessen && s.material.posten ? s.material.posten : [];
  const beiMir = s.material.gemessen && Array.isArray(s.material.beiMir) ? s.material.beiMir.length : 0;
  const ein = s.einweisung.gemessen && s.einweisung.einweisung;
  return (
    <section className="md-card"><div className="md-sec-h"><h3>{w("Alles zur Schicht")}</h3><small>{e.baustelle}</small></div><div className="md-rows">
      <Row k="kontakte" ic="users" t={w("Kontakte")} anker="sakra-mappe-kontakte" onClick={() => onSheet("kontakte")}
        s={kontakte.length ? kontakte.map((x) => x.name + (x.label ? " · " + tt(x.label) : "")).join(" · ") : tt(s.kontakte.gemessen ? "Für diese Schicht ist kein Kontakt hinterlegt." : "nicht gemessen")}
        r={kontakte.length ? <span className="md-cnt">{kontakte.length}</span> : null} />
      <Row k="hinweise" ic="info" t={tt("Hinweise")} anker="sakra-mappe-hinweise" onClick={() => onSheet("hinweise")}
        s={hinweise.length ? hinweise.map((h) => h.text).join(" · ") : tt(s.hinweise.gemessen ? "Für diese Schicht ist kein Hinweis hinterlegt." : "nicht gemessen")}
        r={hinweise.length ? <span className={"md-cnt" + (hinweise.some((h) => h.kritisch) ? " md-u" : "")}>{hinweise.length}</span> : null} />
      <Row k="massnahme" ic="site" t={w("Arbeit & Sicherung")} anker="sakra-mappe-eigentum" onClick={() => onSheet("massnahme")}
        s={[e.kunde, e.anr, ein && ein.label ? tt("Einweisung") + ": " + tt(ein.label) : ""].filter(Boolean).join(" · ") || tt("nicht angegeben")}
        r={ein && ein.offen && ein.pflicht ? <span className="md-cnt md-u">1</span> : null} />
      <Row k="dokumente" ic="doc" t={tt("Dokumente")} anker="sakra-mappe-dokumente" onClick={() => onSheet("dokumente")}
        s={doks.length ? doks.map((d) => tt(d.wort || "Dokument")).join(", ") : tt("Für diese Schicht liegt kein Dokument vor.")}
        r={dokOffen ? <span className="md-cnt md-u">{dokOffen} {tt("zu unterschreiben")}</span> : doks.length ? <span className="md-cnt">{doks.length}</span> : null} />
      <Row k="mat" ic="material" t={tt("Material")} anker="sakra-mappe-material" onClick={() => onSheet("mat")}
        s={posten.length || beiMir ? `${posten.length} ${w("Positionen")} · ${beiMir} ${tt("Stück bei dir")}` : tt("Für diese Schicht ist kein Material eingetragen.")}
        r={null} />
      <Row k="chat" ic="team" t={w("Schicht-Chat") + (e.baustelle ? " " + e.baustelle : "")} anker="sakra-mappe-chat"
        onClick={() => onGehZu && onGehZu({ tab: "chat", weekTag: e.weekTag, block: e.block, tag: e.tag })}
        s={tt("Zum Schicht-Chat")} r={null} />
    </div></section>);
}

function Woche({ data, name, jetzt, onGehZu }) {
  const tage = useMemo(() => {
    const mo = new Date(jetzt); mo.setHours(0, 0, 0, 0); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7));
    const so = new Date(mo); so.setDate(so.getDate() + 7);
    const sch = nextShifts(data, name, mo).filter((x) => x.start < so);
    return [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const d = new Date(mo); d.setDate(d.getDate() + i);
      const x = sch.find((y) => y.start.toDateString() === d.toDateString());
      return { d, x };
    });
  }, [data, name, jetzt]);
  const WD = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  const n = tage.filter((t) => t.x).length;
  return (
    <section className="md-card" data-anker="ma-heute-woche"><div className="md-sec-h"><h3>{w("Diese Woche")}</h3>
      <small>{tt("KW")} {isoKw(tage[0].d)} · {w("{n} Schichten", { n })}</small>
      <button type="button" className="md-r" onClick={() => onGehZu && onGehZu({ tab: "plan" })}>{w("Zum Plan")}</button></div>
      <div className="md-week">{tage.map(({ d, x }, i) => (
        <button type="button" key={i} className={"md-day" + (d.toDateString() === jetzt.toDateString() ? " md-today" : "") + (x ? "" : " md-off")}
          onClick={() => onGehZu && onGehZu(x ? { tab: "plan", weekTag: x.weekTag, block: x.block, tag: x.tag } : { tab: "plan" })}>
          {tt(WD[i])}<b>{String(d.getDate()).padStart(2, "0")}</b><i>{x ? kurzBs(x.baustelle) : w("frei")}</i></button>))}</div>
    </section>);
}

const kurzBs = (b) => { const s = String(b || ""); return s.length > 7 ? s.slice(0, 6) + "…" : s; };
function isoKw(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dn = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - dn + 3);
  const f = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((t - f) / 864e5 - 3 + ((f.getUTCDay() + 6) % 7)) / 7);
}

function Sheet({ k, s, name, onClose, onDokument, onNichtErhalten, onGehZu }) {
  const on = !!k && !!s;
  const e = s && s.einsatz;
  const H = (i, t, sub) => (
    <div className="md-sh-h"><Tic n={i} c="gold" /><span><b>{t}</b><small>{sub}</small></span>
      <button type="button" className="md-x" aria-label={w("Schließen")} onClick={onClose}><Ic n="x" /></button></div>);
  let body = null;
  if (on && k === "kontakte") {
    const L = s.kontakte.gemessen ? s.kontakte.liste : [];
    body = <>{H("users", w("Kontakte"), e.baustelle)}<div className="md-sh-b">
      {L.length ? L.map((x, j) => (
        <div className="md-mat" key={j} data-anker="sakra-mappe-kontakt"><span className="md-tx"><b>{x.name || tt("ohne Namen")}</b>
          <small>{x.label ? tt(x.label) + " · " : ""}{x.telefon || tt("keine Nummer hinterlegt")}</small></span>
          {x.telefon ? <a className="md-btn md-line" style={{ height: 36, padding: "0 12px" }} href={`tel:${x.telefon.replace(/\s+/g, "")}`} aria-label={`${x.name} ${w("anrufen")}`}><Ic n="phone" /></a> : null}</div>))
        : <div className="md-none">{tt("Für diese Schicht ist kein Kontakt hinterlegt.")}</div>}</div></>;
  } else if (on && k === "hinweise") {
    const L = s.hinweise.gemessen ? s.hinweise.liste : [];
    body = <>{H("info", tt("Hinweise"), e.baustelle)}<div className="md-sh-b">
      {L.length ? L.map((h, j) => h.kritisch
        ? <div key={j} className="md-sd-warn md-sm" data-anker="sakra-mappe-hinweis"><Ic n="warn" /><span>{h.text}{h.kategorieLabel ? " · " + tt(h.kategorieLabel) : ""}</span></div>
        : <div key={j} className="md-info" data-anker="sakra-mappe-hinweis">📝 {h.text}{h.kategorieLabel ? " · " + tt(h.kategorieLabel) : ""}</div>)
        : <div className="md-none">{tt("Für diese Schicht ist kein Hinweis hinterlegt.")}</div>}</div></>;
  } else if (on && k === "massnahme") {
    const ein = s.einweisung.gemessen && s.einweisung.einweisung;
    body = <>{H("site", w("Arbeit & Sicherung"), [e.anr, e.kunde].filter(Boolean).join(" · "))}<div className="md-sh-b">
      <div className="md-kv">
        <span>{tt("Kunde")}</span><b>{e.kunde || "—"}</b>
        <span>{tt("A-Nr.")}</span><b>{e.anr || "—"}</b>
        <span>{tt("Funktion")}</span><b>{[e.funktion, e.zweitfunktion].filter(Boolean).join(" / ") || "—"}</b>
        <span>{tt("Treffpunkt")}</span><b>{e.treffpunkt || "—"}</b>
        <span>{tt("Einweisung")}</span><b>{ein ? tt(ein.label || "nicht gemessen") + (ein.pflicht ? " · " + tt("Pflicht für diese Schicht") : "") : tt("Für diese Schicht ist keine Einweisung eingetragen.")}</b>
      </div>
      {s.eigentum.gemessen ? <><div className="md-grp-l">{tt("Wem gehört diese Maßnahme")}</div>
        <div className="md-kv">{s.eigentum.liste.map((x) => [<span key={x.feld + "l"}>{tt(x.label)}</span>, <b key={x.feld + "w"}>{tt(x.wertLabel)}</b>])}</div></> : null}
      {s.checkliste.gemessen && s.checkliste.dokument && typeof onDokument === "function"
        ? <button type="button" className="md-btn md-line" onClick={() => onDokument(s.checkliste.dokument.id)} data-anker="sakra-mappe-checkliste-oeffnen"><Ic n="list" />{tt("Checkliste")}</button> : null}
      <button type="button" className="md-btn md-line" data-anker="sakra-mappe-nachweis-oeffnen"
        onClick={() => onGehZu && onGehZu({ tab: "antr", teil: "ln", weekTag: e.weekTag, block: e.block, tag: e.tag })}><Ic n="doc" />{tt("Zum Leistungsnachweis")}</button>
    </div></>;
  } else if (on && k === "dokumente") {
    const L = s.dokumente && s.dokumente.gemessen ? s.dokumente.liste : [];
    body = <>{H("doc", tt("Dokumente"), e.baustelle)}<div className="md-sh-b"><div className="md-zu-l">
      {L.length ? L.map((d) => <ZuItem key={d.id} d={{ ...d, art: d.fuerMich && d.fuerMich.length ? ZU_ART.UNTERSCHREIBEN : d.art }} onDokument={onDokument} />)
        : <div className="md-none">{tt("Für diese Schicht liegt kein Dokument vor.")}</div>}</div></div></>;
  } else if (on && k === "mat") {
    const L = s.material.gemessen && s.material.posten ? s.material.posten : [];
    body = <>{H("material", tt("Material"), e.baustelle)}<div className="md-sh-b">
      {L.length ? L.map((p, j) => (
        <div className="md-mat" key={p.artikelId || p.name || j} data-anker="sakra-mappe-material-posten"><span className="md-tx"><b>{p.name}</b>
          <small>{p.menge != null ? `${p.menge}${p.einheit ? " " + p.einheit : ""}` : ""}</small></span>
          {typeof onNichtErhalten === "function"
            ? <button type="button" className="md-mini" data-anker="sakra-mappe-material-nicht-erhalten"
              onClick={() => onNichtErhalten({ weekTag: e.weekTag, block: e.block, tag: e.tag, baustelle: e.baustelle,
                artikel: p.name, artikelId: p.artikelId, menge: p.menge, person: name,
                eigentum: s.material.eigentum ? s.material.eigentum.wert : null, firma: s.material.eigentum ? s.material.eigentum.firma : null })}>
              {tt("Nicht erhalten")}</button> : null}</div>))
        : <div className="md-none">{tt("Für diese Schicht ist kein Material eingetragen.")}</div>}
      <button type="button" className="md-btn md-line" data-anker="sakra-mappe-material-oeffnen" onClick={() => onGehZu && onGehZu({ tab: "material" })}>{tt("Zu meinem Material")}</button>
    </div></>;
  }
  return (<>
    <div className={"md-scrim" + (on ? " md-on" : "")} onClick={onClose} />
    <div className={"md-sheet" + (on ? " md-on" : "")} role="dialog" aria-modal="true">{body}</div>
  </>);
}

export default function MaHeuteDesign({
  mappe = null, name = "", data = null, onGehZu = null, onDokument = null, onNichtErhalten = null,
  onCheckin = null, onAbweichung = null, onFrag = null, unterwegs = null, maId = null, person = null, jetzt: jetztIn = null,
}) {
  const [jetzt, setJetzt] = useState(() => jetztIn || new Date());
  useEffect(() => { if (jetztIn) return undefined; const t = setInterval(() => setJetzt(new Date()), 60000); return () => clearInterval(t); }, [jetztIn]);
  const [sheet, setSheet] = useState(null);
  const leser = { id: maId || (person && person.maId) || null, name, istSakra: !!(mappe && mappe.istSakra) };
  const sch = mappe && mappe.gemessen === true ? mappe.schichten : [];
  const s = sch.length ? (sch.find((x) => { const z = zeitraum(data || {}, { ...x.einsatz, monday: null }); return !z || !z.ende || z.ende > jetzt; }) || sch[sch.length - 1]) : null;
  const naechste = useMemo(() => (!s && data ? nextShifts(data, name, jetzt).filter((x) => x.start > jetzt).sort((a, b) => a.start - b.start)[0] || null : null), [s, data, name, jetzt]);
  return (
    <div className="mad"><div className="md-page" data-anker="sakra-mappe">
      <div className="md-unterwegs" data-anker="sakra-mappe-unterwegs-tor">
        <UnterwegsLeiste unterwegs={unterwegs} mappe={mappe} name={name} maId={maId} person={person} onDokument={onDokument} /></div>
      {!mappe || mappe.gemessen !== true
        ? <section className="md-card"><div className="md-sec-h"><h3>{tt("Heute")}</h3></div>
          <div className="md-none" style={{ padding: "0 16px 16px" }} data-anker="sakra-mappe-ungelesen">{tt("Der Plan wurde nicht gelesen")} · {tt("nicht gemessen")}</div></section>
        : s ? <Hero data={data || {}} name={name} s={s} jetzt={jetzt} istSakra={!!mappe.istSakra} onGehZu={onGehZu} onCheckin={onCheckin} />
          : <HeroFrei naechste={naechste} onGehZu={onGehZu} />}
      <MdAushaenge leser={leser} onGehZu={onGehZu} />
      {s ? <Todo s={s} /> : null}
      <ZurUnterschrift zu={mappe && mappe.zurUnterschrift} onDokument={onDokument} />
      {s ? <Info s={s} onSheet={setSheet} onGehZu={onGehZu} /> : null}
      {data ? <Woche data={data} name={name} jetzt={jetzt} onGehZu={onGehZu} /> : null}
      <div className="md-quiet">
        {typeof onAbweichung === "function" ? <button type="button" onClick={onAbweichung}><Ic n="flag" />{w("Abweichung melden")}</button> : null}
        {typeof onFrag === "function" ? <button type="button" onClick={onFrag}><Ic n="spark" />{w("Frag Josan")}</button> : null}
      </div>
      <div style={{ height: 6 }} />
      <Sheet k={sheet} s={s} name={name} onClose={() => setSheet(null)} onDokument={(id) => { setSheet(null); onDokument && onDokument(id); }}
        onNichtErhalten={onNichtErhalten} onGehZu={(z) => { setSheet(null); onGehZu && onGehZu(z); }} />
    </div></div>);
}
