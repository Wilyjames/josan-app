// ============================================================
//  P5-MAIL-LN (23.12.2026) — « WAS IST RAUSGEGANGEN, UND WAS FEHLT ? » : en tête de l'écran LN-Versand, projet par projet.
//  Lu par la fonction de bord (ln-mail, action « lage » : le code même de l'envoi). Elle ne répond pas → l'écran le DIT et
//  montre les seuls réglages lus ici ; panne, droit refusé et « rien » restent trois phrases différentes.
//  LE OUI : le bouton n'apparaît que sous la liste ouverte (LN et destinataires) ; il ne part qu'avec cette liste-là, et la
//  fonction de bord refuse si elle a changé, réglages compris. Sans ce oui, aucun envoi automatique. Deux oui, dits avant le
//  clic : « für diese Woche » (les LN de cette liste) et « auch künftig ». Un réglage changé fait tomber le oui (en base).
// ============================================================
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { REGELN_SCHALTER } from "./lnMailRegeln1204.js";
import { lnMarke } from "./lnMailLage.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
import { dokumentAblage } from "../../../lib/dokument/ablage.js";
import { lnNummerZiehen, NUMMER_ZIEHEN_TEXT } from "../../ln/lnNummerZiehen.js";
import { lageAusEinstellungen, laufSatz, ruecklaufSatz } from "./lnVersandLageText.js";
import { lnMailAufruf } from "./lnVersandDaten.js";

const REITER_NAME = { absender: "Absender", empfaenger: "Empfänger", zeitplan: "Zeitplan", verlauf: "Verlauf" };
const WO = { projekt: "Projekt öffnen › LN-Modus › LN-Buchstabe", ln: "LN-Management › Postfach › Projekte", it: "Verwaltung (Microsoft-Zugang)", ja: "Liste ansehen, dann bestätigen", ja_hand: "Liste ansehen, dann « Jetzt versenden »" };
const tagDe = (t) => (t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.` : "");

const CSS = `
.lnv-mangel{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-3)}
.lnv-lage-kopf{flex:0 0 auto}
.lnv-lage-projekt{gap:var(--sp-2)}
.lnv-lage-projekt>button{align-self:flex-start}
.lnv-lage-projekt strong{font-weight:var(--fw-text)}
.lnv-mangel>small{font-size:var(--t-klein);color:var(--tx-muted)}
`;

function Warteliste({ l, darfSenden, laeuft, onJa, onSenden }) {
  const [offen, setOffen] = useState(false);
  const wochen = l.perioden.filter((p) => p.wartend > 0);
  const namen = (p) => l.wartend.filter((x) => x.periode === p.schluessel).map((x) => `${x.nummer || tt("ohne Nummer")} (${tagDe(x.tag)})`).join(", ");
  const wann = l.sofort ? tt("Danach gehen sie innerhalb von etwa 10 Minuten raus.") : l.naechster ? `${tt("Danach gehen sie am nächsten Termin raus")}: ${tagDe(l.naechster.tag)} ${l.naechster.uhrzeit}.` : "";
  return (<>
    <button type="button" className="btn-ghost sm" aria-expanded={offen} onClick={() => setOffen(!offen)}>{offen ? tt("Liste schließen") : `${tt("Liste ansehen")} (${l.wartend.length} LN)`}</button>
    {offen && <div className="lnv-teil" data-anker="ln-versand.warteliste">
      {wochen.length === 0 && <p className="pa2-hinweis">{tt("Im Moment wartet kein freigegebener LN.")}</p>}
      {wochen.length > 0 && <div className="lnv-liste">{wochen.map((p) => (
        <div className="lnv-zeile" key={p.schluessel}>
          <div className="lnv-haupt"><div>{`KW ${p.kw} · ${p.zeitraum}`}</div><small>{namen(p)}</small>
            {l.wartend.some((x) => x.periode === p.schluessel && x.nur_hand) && <small>{tt("Termin verpasst: geht nur von Hand raus.")}</small>}</div>
          {darfSenden && l.bereit && <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => onSenden(l, p)}>{tt("Jetzt versenden")}</button>}
        </div>))}</div>}
      <p className="pa2-hinweis">{`${tt("Empfänger")}: ${l.empfaenger.an.join(", ") || "–"}${l.empfaenger.cc.length ? ` · CC: ${l.empfaenger.cc.join(", ")}` : ""}${l.empfaenger.bcc.length ? ` · BCC: ${l.empfaenger.bcc.join(", ")}` : ""}`}</p>
      <p className="pa2-hinweis">{`${tt("Absender")}: ${l.absender.zustaendig || "–"}${l.absender.vertretung ? ` · ${tt("Vertretung")}: ${l.absender.vertretung}` : ""}`}</p>
      {l.naechster && <p className="pa2-hinweis">{`${tt("Nächster Termin")}: ${tagDe(l.naechster.tag)} ${l.naechster.uhrzeit}`}</p>}
      {l.bestaetigt === false && darfSenden && (l.bereit
        ? <>{l.einmal > 0 && <><p className="pa2-hinweis">{`${tt("Ja für diese Woche")}: ${l.einmal === 1 ? tt("nur der LN dieser Liste geht raus.") : tt("nur die LN dieser Liste gehen raus.")} ${wann} ${tt("Für jeden weiteren LN fragt die App wieder.")}`}</p>
            <div className="lnv-fuss"><button type="button" className="btn-prim" disabled={laeuft} data-anker="ln-versand.bestaetigen" onClick={() => onJa(l, "einmal")}>{`${tt("Ja für diese Woche")} (${l.einmal} LN)`}</button></div></>}
          <p className="pa2-hinweis">{`${tt("Ja, auch künftig")}: ${tt("auch jeder spätere freigegebene LN dieses Projekts geht ohne neue Frage raus.")} ${tt("Ändern sich Empfänger, Absender oder Termin, fragt die App neu.")}`}</p>
          <div className="lnv-fuss"><button type="button" className="btn-ghost" disabled={laeuft} data-anker="ln-versand.bestaetigen-immer" onClick={() => onJa(l, "immer")}>{tt("Ja, auch künftig")}</button></div></>
        : <p className="pa2-hinweis">{tt("Bestätigen geht erst, wenn die fehlenden Einstellungen ergänzt sind.")}</p>)}
    </div>}
  </>);
}

/** Quels LN bloquent : chacun s'ouvre ici même (le document : Freigabe, signature) ; sans numéro, elle se tire ici. */
const ZEIGEN = 5;
function Blockierer({ m, laeuft, onOeffnen, onNummer }) {
  const [alle, setAlle] = useState(false);
  const lns = alle ? m.lns : m.lns.slice(0, ZEIGEN);
  return (<div className="lnv-mangel" data-anker="ln-versand.blockierer">
    {lns.map((l) => { const name = `${l.nummer || tt("LN ohne Nummer")} (${tagDe(l.tag)})`; return (
      <span className="lnv-mangel" key={l.id}>
        <button type="button" className="btn-ghost sm" onClick={() => onOeffnen(l.id)}>{`${tt("Öffnen")}: ${name}`}</button>
        {m.code === "ohne_nummer" && <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => onNummer(l.id)}>{tt(NUMMER_ZIEHEN_TEXT.knopf)}</button>}
      </span>); })}
    {m.lns.length > ZEIGEN && !alle && <button type="button" className="btn-ghost sm" onClick={() => setAlle(true)}>{`+ ${m.lns.length - ZEIGEN} ${tt("weitere")}`}</button>}
  </div>);
}

export default function LnVersandLage({ onProjekt = null, akteur = "", d, buero, scope, darfSchreiben, darfSenden, zeige, laden, sag }) {
  const [r, setR] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState("");
  const lesen = useCallback(() => lnMailAufruf("lage"), []);
  useEffect(() => { let lebt = true; lesen().then((x) => { if (lebt) setR(x || { ok: false }); }); return () => { lebt = false; }; }, [d, lesen]);   // relu après chaque réglage enregistré
  const gelesen = !!(r && r.ok && Array.isArray(r.projekte));
  const projekte = useMemo(() => {
    const l = gelesen ? r.projekte : r ? lageAusEinstellungen(d, buero, { mailRegeln: schalterAn(REGELN_SCHALTER) }) : [];
    return scope === "*" ? l : l.filter((p) => String(p.key) === String(scope));
  }, [r, gelesen, d, buero, scope]);
  const gesamt = gelesen ? r.gesendet_gesamt : (d.versand || []).filter((v) => v.status === "gesendet").length;
  const tun = async (aktion, werte, okText) => {
    setLaeuft(true); setMeldung("");
    const a = await lnMailAufruf(aktion, werte);
    if (a.ok) sag(tt(okText)); else setMeldung(a.meldung || tt("Nicht gesendet."));
    setR(await lesen()); await laden(); setLaeuft(false);
  };
  const oeffnen = (id) => { const x = phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: id }); if (x && x.refus) setMeldung(tt(x.refus.text)); };
  const nummer = async (id) => {   // la porte de l'ablage juge le droit ; un refus se dit avec sa raison
    setLaeuft(true); setMeldung("");
    try {
      const x = await lnNummerZiehen({ dokumentId: id, ablage: dokumentAblage, bueroProjekte: buero, von: akteur || null });
      if (x.refus) setMeldung(tt(x.refus.text)); else sag(`${tt(NUMMER_ZIEHEN_TEXT.gezogen)}: ${x.nummer}`);
    } catch { setMeldung(tt("Nummer konnte nicht gezogen werden.")); }
    setR(await lesen()); setLaeuft(false);
  };
  if (!r) return <p className="pa2-hinweis">{tt("Stand des Versands wird gelesen …")}</p>;
  return (
    <div className="lnv-teil" data-anker="ln-versand.lage">
      <style>{CSS}</style>
      <span className="lnv-abschnitt">{tt("Stand des Versands")}</span>
      <div className="lnv-haupt lnv-lage-kopf"><div>{gesamt > 0 ? `${tt("Bisher gesendete E-Mails")}: ${gesamt}` : tt("Bisher wurde kein LN per E-Mail gesendet.")}</div>
        {gelesen && <small>{laufSatz(r.lauf)}</small>}{gelesen && <small>{ruecklaufSatz(r.lauf, gesamt)}</small>}</div>
      {!gelesen && <div className="lnv-meldung" role="alert"><span className="lnv-meldung-t">{r.grund === "recht" ? tt("Den Stand der LN darf dieses Profil nicht lesen.") : tt("Welche LN warten, konnte gerade nicht gelesen werden.")}</span>
        <span className="pa2-hinweis">{tt("Unten stehen nur die fehlenden Einstellungen.")}</span></div>}
      {meldung && <div className="lnv-meldung" role="alert"><span className="lnv-meldung-t">{meldung}</span></div>}
      {projekte.length === 0 && <p className="pa2-hinweis">{tt("Kein Projekt mit LN-Modus « Infrago Büro ». Nur solche Projekte senden LN per E-Mail.")}</p>}
      {projekte.length > 0 && <div className="lnv-liste">{projekte.map((l) => {
        const sperrt = l.maengel.filter((m) => m.sperrt && m.code !== "bestaetigung");
        const [st, kl] = sperrt.length ? ["Es fehlt etwas", "lnv-warn"] : l.bestaetigt === false ? ["Wartet auf Bestätigung", "lnv-warn"] : !gelesen ? ["Einstellungen vollständig", "lnv-neutral"] : ["Bereit", "lnv-ok"];
        return (
          <div className="lnv-zeile" key={l.key} data-anker="ln-versand.lage-projekt">
            <div className="lnv-haupt lnv-lage-projekt"><div className="lnv-mangel"><strong>{l.name}</strong><span className={`lnv-chip ${kl}`}>{tt(st)}</span></div>
              {l.maengel.map((m) => <Fragment key={m.code}><div className="lnv-mangel" data-mangel={m.code}>
                <span>{tt(m.text)}</span>
                {m.wo.ort === "versand"
                  ? <button type="button" className="btn-ghost sm" onClick={() => zeige(l.key, m.wo.reiter)}>{`${tt("Öffnen")}: ${tt(REITER_NAME[m.wo.reiter])}`}</button>
                  : m.wo.ort === "projekt" && onProjekt ? <button type="button" className="btn-ghost sm" onClick={() => onProjekt(l.key)}>{`${tt("Öffnen")}: ${tt("Projekt, LN-Buchstabe")}`}</button>
                  : <small>{m.wo.ort.startsWith("ja") ? tt(WO[m.wo.ort]) : `${tt("Wo")}: ${tt(WO[m.wo.ort])}`}</small>}
              </div>{Array.isArray(m.lns) && m.lns.length > 0 && <Blockierer m={m} laeuft={laeuft} onOeffnen={oeffnen} onNummer={nummer} />}</Fragment>)}
              {l.bestaetigt === true && l.ja && <small data-anker="ln-versand.ja-stand">{l.ja === "immer" ? tt("Bestätigt, auch künftig: jeder freigegebene LN geht ohne neue Frage raus. Anhalten: Zeitplan › pausieren.") : tt("Bestätigt nur für die LN dieser Liste. Danach fragt die App wieder.")}</small>}
              {!darfSchreiben && sperrt.some((m) => m.wo.ort === "versand") && <small>{tt("Diese Einstellungen ändert die Leitung.")}</small>}
              {gelesen && (l.wartend.length > 0 || l.bestaetigt === false) && <Warteliste l={l} darfSenden={darfSenden} laeuft={laeuft}
                onJa={(x, art) => tun("bestaetigen", { projekt_key: x.key, art, gesehen: x.wartend.map(lnMarke), stand: x.stand }, art === "immer" ? "Bestätigt, auch künftig." : "Bestätigt für diese Liste.")}
                onSenden={(x, p) => tun("senden", { projekt_key: x.key, tag: p.von }, "Versand ausgelöst.")} />}
            </div>
          </div>);
      })}</div>}
    </div>
  );
}
