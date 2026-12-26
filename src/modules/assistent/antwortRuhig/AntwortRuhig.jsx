// ============================================================
//  25.12.2026 · DIE RUHIGE ANTWORT VON WILY. Clé josan:antwort_ruhig_1225 (AUS : `Antwort` d'AssistentFrage, inchangé).
//  Une réponse est UN bloc : le « W », la phrase, les lignes (une par chose), puis UNE rangée : ce qu'on peut faire, puis de petites icônes
//  (vorlesen, kopieren, Quelle, 👍 👎) et l'heure. « Verstanden · Gemeint … », la source et la provenance sont derrière l'icône « Quelle ».
//  Mêmes données, mêmes gestes, mêmes ancres que la réponse d'hier : seul l'ordre et l'habit changent (ruhig.css). Ce composant n'écrit rien.
// ============================================================
import { Fragment, useEffect, useRef, useState } from "react"; import { zielWuenschen } from "../../../lib/navigation/zielWunsch1226.js";
import VorschlagMarke from "../../gemeinsam/VorschlagMarke1226.jsx"; import { tt } from "../../../i18n.js";
import { BLOCK_SICHTBAR, gliedern } from "../../../lib/assistent/lesart.js";
import { URTEIL } from "../../../lib/assistent/rueckmeldung.js";
import Loesungen from "../../../components/loesen/Loesungen.jsx";
import { loestAn } from "../../../components/loesen/schalter.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import Herkunft from "../../smart/components/Herkunft.jsx";
import { mitTelefon } from "../telefonLink.jsx";
import { zustaendigZeile } from "../zustaendig.js";
import { alsText, angenommen, aufgezaehlt, betrag, geordnet, nurGeld, rechtsVon, spaltenVon, titelVon, verteilen, zeilenVon } from "./zeilen.js";
import Vorbereitet from "./Vorbereitet.jsx";
import "./ruhig.css";

const PFAD = Object.freeze({
  kopie: "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1zM16 9V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3",
  gut: "M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3zM7 11l4-8a2.5 2.5 0 0 1 2.5 2.5V9h5.3a2 2 0 0 1 2 2.3l-1.2 7a2 2 0 0 1-2 1.7H7",
  schlecht: "M17 13V4h3a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-3zM17 13l-4 8a2.5 2.5 0 0 1-2.5-2.5V15H5.2a2 2 0 0 1-2-2.3l1.2-7a2 2 0 0 1 2-1.7H17",
});
const Strich = ({ d }) => <svg className="linien-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={d} /></svg>;

function Icon({ name, titel, an = false, anker, onClick, kinder, ...rest }) {
  return <button type="button" className={"jr-ic" + (an ? " an" : "")} data-anker={anker} title={titel} aria-label={titel} onClick={onClick} {...rest}>{kinder || <LinienIcon name={name} size={18} strich={1.7} />}</button>;
}

/** Ein Knopf der Antwort ; mit `wort` klein in der Zeile, die er meint. `G` : { laeuft, tun }. */
function Geste({ x, wort = "", G }) {
  const text = wort || `${x.text}${x.titelDossier ? ` · ${x.titelDossier}` : ""}`, klasse = wort ? "jr-klein" : "jr-knopf", anker = "assistent.geste-" + x.id, name = wort ? x.text : undefined;
  return x.art === "link"
    ? <a className={klasse} data-anker={anker} aria-label={name} href={x.href} {...(/^https:/.test(x.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{text}</a>
    : <button type="button" className={klasse} data-anker={anker} aria-label={name} disabled={G.laeuft || !!x.refus} title={x.refus ? tt(x.refus.text) : (x.titelDossier || "")} onClick={() => G.tun(x)}>{text}</button>;
}
const Satz = ({ t }) => { if (t.includes("\n\n")) return <span className="jr-blatt" style={{ whiteSpace: "pre-line" }}>{t}</span>; if (t.length < 16) return <span className="jr-fest">{mitTelefon(t)}</span>; const l = aufgezaehlt(t); return l ? l.map((x, i) => <span key={i}><span className="jr-fest">{x}{i < l.length - 1 ? "," : ""}</span> </span>) : mitTelefon(t); };

/** Ein Ding. Ein langer Fall (mehrere Zeilen) zeigt zuerst, was zählt ; der Rest auf Wunsch. */
function Zeile({ z, n, geld, onTun, gesten, G }) {
  const [auf, setAuf] = useState(false), lang = !!z.kurz, hat = !!(z.pille || (z.tun && onTun) || (gesten && !lang));
  return (
    <li className={"jr-zeile" + (z.name ? "" : " satz") + (z.wort ? " wort" : "") + (hat ? " mit" : "") + (lang ? " lang" : "")} data-anker="assistent.satz">
      {z.name ? <b className="jr-name">{z.name}</b> : null}
      {lang ? <span className="jr-teile">{(auf ? [...z.kurz, ...z.mehr] : z.kurz).map((t, i) => <span key={i} className="jr-teil">{mitTelefon(t)}</span>)}</span>
        : z.teile.length ? <span className="jr-teile">{(n > 1 ? z.teile : [z.teile.join(z.trenner)]).map((t, j) => <span key={j} className="jr-teil">{geld ? betrag(t) : <Satz t={t} />}</span>)}</span> : null}
      {hat ? <span className="jr-ende">{z.pille ? <span className="jr-pille">{z.pille}</span> : null}{z.tun && onTun ? <button type="button" className="jr-klein" data-anker="assistent.zeile-tun" onClick={() => onTun(z.tun)}>{tt(z.tun.text)}</button> : null}
        {gesten && !lang ? gesten.map(({ g, wort }) => <Geste key={g.id + g.text} x={g} wort={wort} G={G} />) : null}</span> : null}
      {lang && (z.mehr.length || gesten) ? <span className="jr-fuss">{gesten ? gesten.map(({ g, wort }) => <Geste key={g.id + g.text} x={g} wort={wort} G={G} />) : null}
        {z.mehr.length ? <button type="button" className="jr-mehr" aria-expanded={auf} onClick={() => setAuf(!auf)}>{tt(auf ? "Weniger zeigen" : "Einzelheiten")}</button> : null}</span> : null}
    </li>
  );
}

/** Die Zeilen eines Blocks : dieselben Spalten für alle, ein Tag über seinen Schichten, Beträge untereinander. */
function Zeilen({ b, onTun, inZeile, G }) {
  const [offen, setOffen] = useState(false), alle = zeilenVon(b), grenze = b.liste.length && !b.karten.length ? BLOCK_SICHTBAR * 2 : BLOCK_SICHTBAR;
  const nurNamen = alle.length > 1 && alle.every((z) => z.name && !z.teile.length && !z.pille), geld = nurGeld(alle), n = spaltenVon(alle), zeigt = offen || alle.length <= grenze + 1 ? alle : alle.slice(0, grenze), rest = alle.length - zeigt.length;
  return (
    <section className="jr-block" data-anker="assistent.block" data-block={b.id}>
      {titelVon(b) ? <h4 className="jr-titel">{tt(b.titel)}{b.zahl ? <span>{b.zahl}</span> : null}</h4> : null}
      <ul className={"jr-liste" + (nurNamen ? " namen" : "") + (geld ? " geld" : rechtsVon(alle, n) ? " rechts" : "")} data-spalten={n} data-ende={alle.some((z) => !z.kurz && (z.pille || z.tun || inZeile.has(z.name))) ? "" : undefined}>
        {zeigt.map((z, i) => <Fragment key={i}>{z.gruppe && z.gruppe !== (zeigt[i - 1] || {}).gruppe ? <li className="jr-tag">{z.gruppe}</li> : null}<Zeile z={z} n={n} geld={geld} onTun={onTun} gesten={inZeile.get(z.name)} G={G} /></Fragment>)}
      </ul>
      {rest > 0 || offen ? <button type="button" className="jr-mehr" data-anker="assistent.mehr" onClick={() => setOffen(!offen)}>{offen ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (+${rest})`}</button> : null}
    </section>
  );
}

async function inAblage(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

/** 26.12. (ordre du Chef) : une réponse qui propose un plan ou un Ersatz porte la même étiquette que la carte de Smart. Rien n'y est inscrit : le Ja vient après. */
const SCHLAEGT_VOR = new Set(["zwilling_ersatz", "zwilling_wege", "zwilling_drei_plaene"]), VORSATZ = /^Vorschlag, (\p{L})/u;
const istVorschlag = (f) => f.art === "antwort" && !f.fertig && (f.saetze || []).some((s) => SCHLAEGT_VOR.has(s.block) || (s.kopf && VORSATZ.test(s.text)));

/**
 * @param {object}   p.eintrag    der Eintrag des Gesprächs
 * @param {string}   p.zeit       die Uhrzeit, schon lesbar
 * @param {*}        p.verstanden die Leiste « Verstanden » (hinter « Quelle »)
 * @param {*}        p.extra      ein Knopf des Wirts, der in dieselbe Reihe gehört
 * @param {function} p.onAendern  (satz) : der angenommene Satz kommt ins Feld
 * @param {object}   p.urteil     { wert, geben } oder null (dann keine Daumen)
 */
const DATEI_KNOPF = new Set(["als-excel", "als-pdf", "schichtliste"]);
export default function AntwortRuhig({ eintrag, zeit = "", laeuft, spricht, kannLesen, onLesen, onVorschlag, onGeste, relais = null, onRelais = null, gehZu = null, verstanden = null, extra = null, onAendern = null, urteil = null, kennzahl = null }) {
  const [quelle, setQuelle] = useState(false), [kopiert, setKopiert] = useState(null), uhr = useRef(0);
  useEffect(() => () => clearTimeout(uhr.current), []);
  const { f } = eintrag, g = gliedern(f), wartet = !!(eintrag.denkt || f.wartet), vor = istVorschlag(f), annahme = angenommen(eintrag), loest = !g.rueckfrage && !!f.loesen && loestAn();
  const gesten = (f.gesten || []).filter((x) => !(f.loesen && loestAn() && x.art === "auftrag")), vorschlaege = loest && !f.fertig ? [] : f.vorschlaege || [];
  const quellen = [...new Set([g.kopf && g.kopf.quelleText, ...g.bloecke.flatMap((b) => b.quellen)].filter(Boolean))], ansicht = f.herkunft && f.herkunft.ansicht && typeof gehZu === "function" ? f.herkunft.ansicht : null;
  const hatVerstanden = !!(verstanden && eintrag.e && Array.isArray(eintrag.e.verstanden) && eintrag.e.verstanden.length), hatQuelle = !!(quellen.length || f.herkunft || hatVerstanden);
  const bloecke = geordnet(g.bloecke), { inZeile, unten } = verteilen(gesten, bloecke.flatMap(zeilenVon));
  const G = { laeuft, tun: (x) => onGeste(eintrag, x) };
  const kopieren = async () => { const ok = await inAblage(alsText(g)); setKopiert(ok); clearTimeout(uhr.current); uhr.current = setTimeout(() => setKopiert(null), 2200); };
  const anker = f.art === "refus" ? "assistent.refus" : f.art === "praezisierung" ? "assistent.praezisierung" : "assistent.antwort";
  const zeileTun = (t) => (t.ziel ? typeof gehZu === "function" && gehZu(zielWuenschen(t.ziel)) : onVorschlag(eintrag, { text: t.text, frage: t.frage, ...(t.sofort ? { sofort: true } : {}) }));
  const datei = gesten.some((x) => DATEI_KNOPF.has(x.id));   // A1 26.12 : wer « als Excel » sagt, bekommt die Antwort mit ihrem Datei-Knopf, nicht nur « Was jetzt? »
  if (loest && f.uebersicht && f.fertig && !datei) return <Vorbereitet f={f} druecken={eintrag.loesenJa || undefined} onVorschlag={(v) => onVorschlag(eintrag, v)} lesen={kannLesen ? { tun: onLesen, an: spricht } : null} />;
  const leseWort = tt(spricht ? "Vorlesen stoppen" : "Antwort vorlesen");
  return (
    <article className="jr" data-anker={anker} data-art={f.art}>
      <span className="jr-w" aria-hidden="true">{tt("W")}</span>
      <div className="jr-in" data-vorschlag={vor ? "" : undefined}>
        {vor ? <VorschlagMarke /> : null}
        {annahme ? <p className="jr-annahme" data-anker="assistent.annahme">{tt("Ich habe")} „{annahme}“ {tt("verstanden.")}{onAendern ? <> <button type="button" onClick={() => onAendern(annahme)}>{tt("Ändern")}</button></> : null}</p> : null}
        {g.kopf ? <p className="jr-kopf" data-anker={g.kopf.grenze ? "assistent.grenze" : "assistent.satz"}>{mitTelefon(vor ? g.kopf.text.replace(VORSATZ, (_, b) => b.toUpperCase()) : g.kopf.text)}</p> : null}
        {bloecke.map((b) => <Zeilen key={b.id} b={b} onTun={zeileTun} inZeile={inZeile} G={G} />)}
        {g.hinweise.length ? <div className="jr-hinweise" data-anker="assistent.hinweise">{g.hinweise.map((s, i) => <p key={i} data-anker="assistent.grenze">{s.text}</p>)}</div> : null}
        {g.rueckfrage ? <p className={g.kopf ? "jr-frage" : "jr-kopf"} data-anker="assistent.rueckfrage">{g.rueckfrage.text}</p> : null}
        {relais ? (
          <div className="jr-relais" data-anker="assistent.relais">
            <p>{tt(relais.text)}</p>
            {relais.zustaendig ? <p data-anker={relais.zustaendig.niemand ? "assistent.niemand-zustaendig" : "assistent.zustaendig-person"}>{zustaendigZeile(relais.zustaendig, tt)}</p> : null}
            {relais.an.length ? <p data-anker="assistent.relais-an">{tt("Zuständig")}: {relais.anLabel.join(", ")}</p> : null}
          </div>
        ) : null}
        {wartet ? null : <div className="jr-tun" data-anker="assistent.gesten">
          {loest ? <div className="jr-loest" data-anker="assistent.loesen"><Loesungen ursache={f.loesen.ursache} dinge={f.loesen.dinge} druecken={eintrag.loesenJa || undefined} /></div> : null}
          {vorschlaege.map((v, i) => <button key={`v${i}`} type="button" className={"jr-knopf" + (f.nachfrage && !i ? " ja" : "")} data-anker="assistent.vorschlag" onClick={() => onVorschlag(eintrag, v)}>{v.text}</button>)}
          {relais && relais.an.length && typeof onRelais === "function" ? <button type="button" className="jr-knopf ja" data-anker="assistent.relais-ja" disabled={laeuft || !!eintrag.relaisGesendet} title={eintrag.relaisGesendet ? tt("Die Anfrage ist schon gesendet.") : ""} onClick={() => onRelais(eintrag, relais)}>{tt("Ja, fragen")}</button> : null}
          {unten.map((x, i) => <Geste key={`${x.id}-${i}`} x={x} G={G} />)}
          {extra}
          <div className="jr-icons">
            {kannLesen ? <Icon anker="assistent.vorlesen" titel={leseWort} an={spricht} aria-pressed={spricht} name={spricht ? "stopp" : "lautsprecher"} onClick={onLesen} /> : null}
            <Icon anker="assistent.kopieren" titel={tt(kopiert === true ? "Kopiert" : kopiert === false ? "Kopieren geht auf diesem Gerät nicht." : "Antwort kopieren")} an={kopiert === true} onClick={kopieren} kinder={kopiert === true ? <LinienIcon name="check" size={18} strich={2} /> : <Strich d={PFAD.kopie} />} />
            {hatQuelle ? <Icon anker="assistent.quelle-knopf" titel={tt("Warum? Quelle und Rechnung")} an={quelle} aria-expanded={quelle} name="info" onClick={() => setQuelle(!quelle)} /> : null}
            {urteil ? <>
              <Icon anker="assistent.rueckmeldung.hilfreich" titel={tt("Hilfreich")} an={urteil.wert === URTEIL.HILFREICH} aria-pressed={urteil.wert === URTEIL.HILFREICH} disabled={laeuft} onClick={() => urteil.geben(URTEIL.HILFREICH)} kinder={<Strich d={PFAD.gut} />} />
              <Icon anker="assistent.rueckmeldung.nicht" titel={tt("Nicht hilfreich")} an={urteil.wert === URTEIL.NICHT} aria-pressed={urteil.wert === URTEIL.NICHT} disabled={laeuft} onClick={() => urteil.geben(URTEIL.NICHT)} kinder={<Strich d={PFAD.schlecht} />} />
            </> : null}
            {zeit ? <time className="jr-zeit">{zeit}</time> : null}
            <span className="jr-leise" role="status">{kopiert === true ? tt("Kopiert") : kopiert === false ? tt("Kopieren geht auf diesem Gerät nicht.") : ""}</span>
          </div>
        </div>}
        {quelle && hatQuelle ? (
          <div className="jr-warum" data-anker="assistent.woher">
            {quellen.length && !f.herkunft ? <p data-anker="assistent.quelle">{tt("Quelle")}: {quellen.join(" · ")}</p> : null}
            {verstanden}
            {f.herkunft ? <Herkunft herkunft={f.herkunft} titel="Woher kommt diese Antwort?" gleichOffen /> : null}
            {kennzahl && kennzahl.anteilHilfreich != null ? <p data-anker="assistent.kennzahl">{kennzahl.anteilHilfreich}% {tt("hilfreich")}. {tt("Diese Zahl zählt dieses Gerät.")}</p> : null}
            {ansicht ? <button type="button" className="jr-klein" data-anker="assistent.woher-quelle" onClick={() => gehZu(zielWuenschen(f.herkunft.ziel || { view: ansicht }))}>{tt("Zur Quelle")}</button> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
