// ============================================================
//  OF-2 (M12, 03.12) — ÉCRAN « LN-Versand (E-Mail) » (Projekte & Nachträge), clé ln:mail_ms_1203 (AUS = absent).
//  Seconde ligne standard .plan-toolbar .seg2 : Absender · Empfänger · Standardnachricht · Zeitplan · Verlauf.
//  Portée : « Standard (alle Projekte) » ou un projet Büro (ln_modus infrago_buero, OF-1 de M9).
//  Écriture : Leitung (chefin, master) — jugée aussi par la RLS ; lecture : sonder.ln_mail_senden (lnb …).
//  Rien ne part d'ici sans la fonction de bord, qui ne prend QUE des LN freigegeben (règle d'or au serveur).
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js"; import ZeitFeld from "../../../components/ZeitFeld.jsx";   // N4 (13.12, app-B BAS) : plus de type="time" natif
import { hatRecht } from "../../../lib/rechte.js";
import { istAdmin } from "../../../lib/roles.js";
import { versandTextAn, versandTextFeld, versandSpurAn, versandSpur } from "./lnVersandText.js";   // M10-C5 D-C3-9 (clé ln:versand_text_1204, AUS)
import { dokumentAblage } from "../../../lib/dokument/ablage.js";
import { ersatzSatz } from "./lnMailErsatz.js"; import * as K from "./lnMailRegeln.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : aucune liste native   // règles pures (src/ n'atteint rien hors de src/)
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { versandStandAn, versandStand, versandStandDokumente } from "./lnVersandStand.js";   // M3-LN (08.12) : « Stand je KW » sous ln:offenbach_signal_1208 (AUS = hier)
import LnVersandVorschauVoll from "./LnVersandVorschauVoll.jsx";   // M3 (12.12) : la Vorschau = l'e-mail entier, pièces jointes comprises (clé ln:versand_vorschau_voll_1212, AUS = hier)
import { ruecklaufUebernehmen } from "./lnRuecklauf.js"; import LnVersandLage from "./LnVersandLage.jsx";   // P5 23.12 : ce qui est parti, ce qui manque, le oui d'une personne
import { ersatzAn, wirksam, vorschauVollAn, einladungMsAn, lnMailLaden, absenderAnlegen, absenderAendern, einstellungenSpeichern, lnMailAufruf, eingangErledigen, eingangDatei } from "./lnVersandDaten.js";

const REITER = [["absender", "Absender"], ["empfaenger", "Empfänger"], ["nachricht", "Standardnachricht"], ["zeitplan", "Zeitplan"], ["verlauf", "Verlauf"]];
const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const TAG_KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const BEISPIEL = { Baustelle: "Bf Beispiel", "A-Nummer": "G000000000", Projekt: "Beispielprojekt", Zeitraum: "07.12.2026 – 13.12.2026", KW: 50, Firma: "Josan GmbH" };
// hotfix 04.12 (M3, cahier DESIGN-PROJEKTE-LN-1204) : une carte .sec comme les autres, onglets du design system (.pa2-reiter),
// champs de largeur normale, boutons de la famille (primaire / secondaire), aides en .tb-hinweis ; jetons seulement.
const CSS = `
.lnv-b{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0}
.lnv-feld{display:flex;flex-direction:column;gap:var(--sp-1);width:100%;max-width:340px;min-width:0;font-size:var(--fs-xxs);font-weight:var(--fw-text);color:var(--tx-muted);letter-spacing:.5px;text-transform:uppercase}
.lnv-feld>.inp,.lnv-feld>.josan-wahl,.lnv-feld>input,.lnv-feld>textarea{width:100%;box-sizing:border-box;text-transform:none;letter-spacing:normal}
.lnv-feld-breit{max-width:720px}
.lnv-reiter{margin:0}
.lnv-reiter>.pa2-reit{font-size:var(--fs-md);font-weight:var(--fw-text)}
.lnv-teil{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.lnv-liste{display:flex;flex-direction:column;min-width:0;border-top:1px solid var(--linie-weich)}
.lnv-zeile{display:flex;flex-wrap:wrap;gap:var(--sp-2) var(--sp-3);align-items:center;padding:var(--sp-2) 0;border-bottom:1px solid var(--linie-weich);min-width:0}
.lnv-haupt{flex:1 1 220px;min-width:0;display:flex;flex-direction:column;gap:2px;overflow-wrap:anywhere;font-size:var(--fs-md);color:var(--tinte)}
.lnv-haupt>small,.lnv-meta{font-size:var(--t-klein);color:var(--tx-muted)}
.lnv-akt{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2)}
.lnv-chip{display:inline-flex;align-items:center;min-height:26px;padding:0 var(--sp-2);border-radius:var(--r-s);font-size:var(--t-klein);font-weight:var(--fw-text);border:1px solid currentColor;white-space:nowrap}
.lnv-ok{color:var(--st-ok,#1f7a3a)}.lnv-warn{color:#a15c00}.lnv-err{color:#b3261e}.lnv-neutral{color:var(--tx-muted)}
.lnv .btn-ghost,.lnv .btn-prim,.lnv .btn-dark,.shell .rf-qm-projekte section.lnv :is(.btn-ghost,.btn-prim,.btn-dark){min-height:var(--tap);box-sizing:border-box;justify-content:center;padding:0 var(--sp-4);font-size:var(--fs-md);font-weight:var(--fw-text);border-radius:var(--r-s)}
.lnv .btn-prim{width:auto}
.shell .rf-qm-projekte section.lnv :is(button,.btn-ghost.sm){min-height:var(--tap)}
.lnv .inp{min-height:var(--tap);box-sizing:border-box}
.lnv textarea.inp{min-height:calc(var(--tap) * 2);resize:vertical}
.lnv label.lnv-check{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);cursor:pointer;font-size:var(--fs-md);font-weight:var(--fw-text);color:var(--tinte)}
.lnv label.lnv-check>input{width:20px;height:20px;margin:0;flex:0 0 auto}
.lnv-feldzeile{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--sp-2);min-width:0}
.lnv-feldzeile>.lnv-feld{flex:0 1 420px;max-width:420px}
.lnv-raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),300px));gap:var(--sp-3) var(--sp-4);align-items:end}
.lnv-raster>.lnv-feld{max-width:none}
.lnv-vars{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.lnv-vars>button{min-height:var(--tap);font-weight:var(--fw-text);font-size:var(--t-klein)}
.lnv-vorschau{white-space:pre-wrap;overflow-wrap:anywhere;font-size:var(--fs-md);line-height:1.5;color:var(--tinte);max-width:720px;border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche-tief,transparent);padding:var(--sp-3) var(--sp-4)}
.lnv-vorschau>strong{font-weight:var(--fw-text)}
.lnv-abschnitt{margin:var(--sp-2) 0 0;font-size:var(--fs-xxs);font-weight:var(--fw-text);color:var(--tx-muted);letter-spacing:.5px;text-transform:uppercase}
.lnv-fehler{color:#b3261e;font-size:var(--fs-sm)}
.lnv .pa2-hinweis{max-width:72ch}
.lnv>.sec-h .sec-t{text-transform:uppercase}   /* titre de carte en capitales, comme les autres cartes de Projekte (train17 B) ; le texte reste « LN-Versand (E-Mail) » */
.lnv-meldung{display:flex;flex-direction:column;gap:var(--sp-1);padding:var(--sp-3);border:1px solid var(--linie-weich);border-left:3px solid #b3261e;border-radius:var(--r-m);background:var(--flaeche)}
.lnv-meldung-t{font-weight:var(--fw-text);color:var(--tinte)}
:root[data-theme="dark"] .lnv-meldung{border-left-color:#ff8a80}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .lnv-ok{color:#6fd08c}:root:not([data-theme="light"]) .lnv-warn{color:#f2b65a}:root:not([data-theme="light"]) .lnv-err{color:#ff8a80}:root:not([data-theme="light"]) .lnv-fehler{color:#ff8a80}:root:not([data-theme="light"]) .lnv-meldung{border-left-color:#ff8a80}}   /* sombre automatique du système (revue train16 R3) */
.lnv-fuss{display:flex;flex-wrap:wrap;gap:var(--sp-2);align-items:center}
@media (max-width:560px){.lnv-feld,.lnv-feldzeile>.lnv-feld{max-width:none;flex-basis:100%}.lnv .lnv-feldzeile>button,.lnv .lnv-fuss>button{width:100%}.lnv-raster{grid-template-columns:minmax(0,1fr)}.lnv .lnv-reiter{display:flex;flex-wrap:nowrap;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none}.lnv .lnv-reiter::-webkit-scrollbar{display:none}.lnv .lnv-reiter>.pa2-reit{flex:0 0 auto}.lnv .lnv-reiter[data-mehr="rechts"]{-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 32px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 32px),transparent)}.lnv .lnv-reiter[data-mehr="links"]{-webkit-mask-image:linear-gradient(to left,#000 calc(100% - 32px),transparent);mask-image:linear-gradient(to left,#000 calc(100% - 32px),transparent)}.lnv .lnv-reiter[data-mehr="beide"]{-webkit-mask-image:linear-gradient(to right,transparent,#000 32px,#000 calc(100% - 32px),transparent);mask-image:linear-gradient(to right,transparent,#000 32px,#000 calc(100% - 32px),transparent)}}
:root[data-theme="dark"] .lnv-ok{color:#6fd08c}:root[data-theme="dark"] .lnv-warn{color:#f2b65a}:root[data-theme="dark"] .lnv-err{color:#ff8a80}:root[data-theme="dark"] .lnv-fehler{color:#ff8a80}
.kf-lt[data-pj-gruppe="lnversand"] [data-pj-teil]:not([data-pj-teil="lnversand"]){display:none}
.kf-lt[data-pj-gruppe="lnversand"] [data-pj-haupt]{display:none}
`;
const STATUS_TEXT = { ok: ["Testmail OK", "lnv-ok"], abgelehnt: ["Nicht freigegeben", "lnv-err"], ungeprueft: ["Testmail fehlt", "lnv-warn"] };
const VERSAND_TEXT = { gesendet: ["versendet", "lnv-ok"], laeuft: ["läuft", "lnv-neutral"], fehler: ["Fehler", "lnv-err"] };
const ART_TEXT = { termin: "Termin", nachtrag: "Nachtrag", manuell: "Manuell", erneut: "Erneut" };
const de = (iso) => (iso ? new Date(iso).toLocaleString("de-DE", { timeZone: K.ZEITZONE, dateStyle: "short", timeStyle: "short" }) : "–");
const liste = (a) => (Array.isArray(a) ? a.join(", ") : "");

export default function LnVersandSchirm({ projekte = [], drole = "", akteur = "", toast = null, onProjekt = null }) {
  const [reiter, setReiter] = useState("absender");
  const [scope, setScope] = useState("*");
  const [d, setD] = useState(null);
  const [fehler, setFehler] = useState("");
  const [fehlerCode, setFehlerCode] = useState("");   // revue M3 int15 #23 : le code technique ne s'affiche qu'en title
  const reiterRef = useRef(null);
  const [laeuft, setLaeuft] = useState(false);
  const darfSchreiben = istAdmin(drole);
  const darfSenden = darfSchreiben || hatRecht("sonder.ln_mail_senden", drole);
  const buero = useMemo(() => (Array.isArray(projekte) ? projekte : []).filter((p) => p && !p.archiviert && p.ln_modus === "infrago_buero"), [projekte]);
  const sag = (t) => { if (typeof toast === "function") toast(t); };

  const laden = useCallback(async () => {
    try { setD(await lnMailLaden()); setFehler(""); setFehlerCode(""); } catch (e) { setFehler(tt("Einstellungen konnten nicht geladen werden.")); setFehlerCode(e && e.code ? String(e.code) : ""); }
  }, []);
  useEffect(() => { let lebt = true; lnMailLaden().then((x) => { if (lebt) { setD(x); setFehler(""); setFehlerCode(""); } }, (e) => { if (lebt) { setFehler(tt("Einstellungen konnten nicht geladen werden.")); setFehlerCode(e && e.code ? String(e.code) : ""); } }); return () => { lebt = false; }; }, []); useTabellenRuf(/^ln_mail_/, laden);   // 26.12 (echtzeit:tabellen_1226)

  const einst = useMemo(() => {
    const m = new Map((d?.einstellungen || []).map((e) => [e.projekt_key, e]));
    return { global: m.get("*") || { projekt_key: "*", an: [], cc: [], bcc: [], plan: {} }, von: (k) => m.get(k) || { projekt_key: k, aktiv: false, an: [], cc: [], bcc: [], plan: {} } };
  }, [d]);
  const aktuell = scope === "*" ? einst.global : einst.von(scope);
  useEffect(() => {   // 390 : une seule ligne défilante ; l'onglet actif reste visible (revue M3 int15 #24)
    const nav = reiterRef.current; const n = nav && nav.querySelector(".pa2-reit-an"); if (!n) return;
    const a = n.getBoundingClientRect(), b = nav.getBoundingClientRect();
    const rand = nav.scrollWidth > nav.clientWidth ? 32 : 0;   // hors du fondu
    if (a.left < b.left + rand) nav.scrollLeft -= b.left + rand - a.left; else if (a.right > b.right - rand) nav.scrollLeft += a.right - (b.right - rand);
  }, [reiter]);
  useEffect(() => {   // revue M10-C2 (V-C2-1) : un fondu dit qu'il y a d'autres onglets hors champ, à gauche ou à droite
    const nav = reiterRef.current; if (!nav) return undefined;
    const merken = () => { const l = nav.scrollLeft > 1, rr = nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 1;
      nav.dataset.mehr = l && rr ? "beide" : l ? "links" : rr ? "rechts" : ""; };
    merken(); nav.addEventListener("scroll", merken, { passive: true }); window.addEventListener("resize", merken);
    return () => { nav.removeEventListener("scroll", merken); window.removeEventListener("resize", merken); };
  }, [d]);

  const schreiben = async (fn, okText) => {
    setLaeuft(true);
    try { await fn(); await laden(); if (okText) sag(tt(okText)); }
    catch (e) { setFehlerCode(e && e.code ? String(e.code) : ""); setFehler(e && e.code === "23514" ? tt("Eingabe ungültig (Adressformat?).") : e && e.code === "23505" ? tt("Diese Adresse ist schon eingetragen.") : e && e.code === "42501" ? tt("Keine Berechtigung.") : tt("Speichern fehlgeschlagen.")); }
    finally { setLaeuft(false); }
  };

  return (
    <section className="sec lnv" data-pj-teil="lnversand" data-anker="ln-versand">
      <style>{CSS}</style>
      <div className="sec-h"><span className="sec-n">{secIkone("📨")}</span><span className="sec-t">{tt("LN-Versand (E-Mail)")}</span></div>
      <div className="sec-b lnv-b">
      <label className="lnv-feld">{tt("Geltungsbereich")}
        <JosanWahl className="inp" aria-label={tt("Geltungsbereich")} value={scope} onChange={(e) => setScope(e.target.value)}>
          <option value="*">{tt("Standard (alle Projekte)")}</option>
          {buero.map((p) => <option key={p.id} value={String(p.id)}>{p.titel || p.id}</option>)}
        </JosanWahl></label>
      {d && <LnVersandLage onProjekt={onProjekt} akteur={akteur} d={d} buero={buero} scope={scope} darfSchreiben={darfSchreiben} darfSenden={darfSenden} laden={laden} sag={sag} zeige={(k, x) => { setScope(k); setReiter(x); if (reiterRef.current) reiterRef.current.scrollIntoView({ block: "start" }); }} />}
      <nav ref={reiterRef} className="pa2-reiter lnv-reiter" role="tablist" aria-label={tt("LN-Versand")}>
        {REITER.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={reiter === id} className={"pa2-reit" + (reiter === id ? " pa2-reit-an" : "")} onClick={() => setReiter(id)}>{tt(label)}</button>)}
      </nav>
      {fehler && <div className="lnv-meldung" role="alert" title={fehlerCode ? `${tt("Technischer Code")}: ${fehlerCode}` : undefined}><span className="lnv-meldung-t">{fehler}</span>{fehler === tt("Einstellungen konnten nicht geladen werden.") && <span className="pa2-hinweis">{tt("Bitte später erneut öffnen. Bleibt es so, die Verwaltung informieren.")}</span>}</div>}
      {!d && !fehler && <p className="pa2-hinweis">{tt("Wird geladen …")}</p>}
      {d && reiter === "absender" && <Absender d={d} scope={scope} aktuell={aktuell} darf={darfSchreiben} laeuft={laeuft} schreiben={schreiben} laden={laden} />}
      {d && reiter === "empfaenger" && <Empfaenger key={scope} scope={scope} aktuell={aktuell} darf={darfSchreiben} laeuft={laeuft} schreiben={schreiben} />}
      {d && reiter === "nachricht" && <Nachricht key={scope} scope={scope} aktuell={aktuell} global={einst.global} darf={darfSchreiben} laeuft={laeuft} schreiben={schreiben} toast={toast} />}
      {d && reiter === "zeitplan" && <Zeitplan key={scope} scope={scope} aktuell={aktuell} global={einst.global} darf={darfSchreiben} laeuft={laeuft} schreiben={schreiben} />}
      {d && reiter === "verlauf" && <Verlauf d={d} buero={buero} scope={scope} darfSenden={darfSenden} akteur={akteur} laden={laden} sag={sag} />}
      </div>
    </section>
  );
}

function Absender({ d, scope, aktuell, darf, laeuft, schreiben, laden }) {
  const [neu, setNeu] = useState("");
  const [test, setTest] = useState({});
  const gueltig = K.emailGueltig(neu);
  const aktive = d.absender.filter((a) => a.aktiv);
  const ersatz = ersatzSatz(d.absender.map((a) => ({ ...a, testmail_ok: a.testmail_status === "ok" })), wirksam(d.einstellungen, aktuell));   // C2-EINSTELLEN W10 : null = clé AUS ou personne d'absent
  const testmail = async (a) => {
    setTest((t) => ({ ...t, [a.id]: "…" }));
    const r = await lnMailAufruf("testmail", { adresse: a.adresse });
    setTest((t) => ({ ...t, [a.id]: r.ok ? tt("Testmail gesendet.") : r.meldung || tt("Testmail fehlgeschlagen.") }));
    await laden();
  };
  return (
    <div className="lnv-teil">
      {ersatz && <div className={ersatz.ok ? "lnv-vorschau" : "lnv-meldung"} role={ersatz.ok ? "status" : "alert"} data-anker="ln-versand.ersatz">{tt(ersatz.text)}</div>}
      {d.absender.length === 0 && <p className="pa2-hinweis">{tt("Noch keine Absender-Adresse. Jede Adresse ist das Postfach einer Person, die das Projekt betreut; jeder Versand geht von genau einer Adresse.")}</p>}
      {d.absender.length > 0 && <div className="lnv-liste">{d.absender.map((a) => {
        const [st, kl] = STATUS_TEXT[a.testmail_status] || STATUS_TEXT.ungeprueft;
        return (
          <div className="lnv-zeile" key={a.id} data-anker="ln-versand.absender">
            <div className="lnv-haupt"><div>{a.adresse}</div>{test[a.id] && <small>{test[a.id]}</small>}</div>
            <div className="lnv-akt">
            <span className={`lnv-chip ${kl}`}>{tt(st)}</span>
            {!a.aktiv && <span className="lnv-chip lnv-neutral">{tt("inaktiv")}</span>}{a.weg_heute && <span className="lnv-chip lnv-warn">{tt("heute abwesend")}</span>}{a.ln_management && <span className="lnv-chip lnv-neutral">{tt("LN-Management")}</span>}
            <button className="btn-ghost sm" disabled={!darf || !a.aktiv} title={!darf ? tt("Dafür fehlt das Recht.") : !a.aktiv ? tt("Absender ist deaktiviert – erst aktivieren.") : undefined} onClick={() => testmail(a)}>{tt("Testmail senden")}</button>
            <label className="lnv-check"><input type="checkbox" disabled={!darf || laeuft} checked={!!a.abwesend} onChange={(e) => schreiben(() => absenderAendern(a.id, { abwesend: e.target.checked }))} />{tt("abwesend")}</label>
            <button className="btn-ghost sm" disabled={!darf || laeuft} title={!darf ? tt("Dafür fehlt das Recht.") : undefined} onClick={() => schreiben(() => absenderAendern(a.id, { aktiv: !a.aktiv }))}>{a.aktiv ? tt("Deaktivieren") : tt("Aktivieren")}</button>
            </div>
          </div>
        );
      })}</div>}
      {darf && <div className="lnv-feldzeile">
        <label className="lnv-feld">{tt("Neue Absender-Adresse")}
          <input className="inp" type="email" placeholder={tt("name@firma.de")} aria-label={tt("Neue Absender-Adresse")} value={neu} onChange={(e) => setNeu(e.target.value)} /></label>
        <button className="btn-prim" disabled={!gueltig || laeuft} title={!gueltig ? tt("Bitte eine gültige E-Mail-Adresse eingeben.") : undefined} onClick={() => schreiben(() => absenderAnlegen(neu), "Absender hinzugefügt.").then(() => setNeu(""))}>{tt("Hinzufügen")}</button>
      </div>}
      <div className="lnv-raster">
        <label className="lnv-feld">{tt(scope === "*" ? "Zuständig (Standard)" : "Zuständig für den Versand")}
          <JosanWahl className="inp" disabled={!darf || laeuft} value={aktuell.zustaendig || ""} onChange={(e) => schreiben(() => einstellungenSpeichern(scope, { zustaendig: e.target.value || null }), "Gespeichert.")}>
            <option value="">{tt("— keine —")}</option>
            {aktive.map((a) => <option key={a.id} value={a.adresse}>{a.adresse}</option>)}
          </JosanWahl></label>
        <label className="lnv-feld">{tt("Vertretung")}
          <JosanWahl className="inp" disabled={!darf || laeuft} value={aktuell.vertretung || ""} onChange={(e) => schreiben(() => einstellungenSpeichern(scope, { vertretung: e.target.value || null }), "Gespeichert.")}>
            <option value="">{tt("— keine —")}</option>
            {aktive.map((a) => <option key={a.id} value={a.adresse}>{a.adresse}</option>)}
          </JosanWahl></label>
      </div>
      {scope === "*" && einladungMsAn() && <div className="lnv-teil" data-anker="ln-versand.einladung-absender">
        <label className="lnv-feld">{tt("Absender für Einladungen")}
          <JosanWahl className="inp" disabled={!darf || laeuft} value={aktuell.einladung_absender || ""} onChange={(e) => schreiben(() => einstellungenSpeichern("*", { einladung_absender: e.target.value || null }), "Gespeichert.")}>
            <option value="">{tt("— Standardversand —")}</option>
            {aktive.filter((a) => a.testmail_status === "ok").map((a) => <option key={a.id} value={a.adresse}>{a.adresse}</option>)}
          </JosanWahl></label>
        <p className="pa2-hinweis">{tt("Einladungen, erneute Einladungen und Passwort-Links gehen von dieser Adresse über Microsoft. Ohne Auswahl oder ohne Testmail: wie bisher.")}</p>
      </div>}
      {ersatzAn() && <p className="pa2-hinweis">{tt("Ist die zuständige Person im Urlaub oder krank und die Vertretung auch nicht bereit, sendet das LN-Management. Der genehmigte Urlaub wird von selbst gelesen, das Häkchen « abwesend » gilt zusätzlich.")}</p>}
      <p className="pa2-hinweis">{tt("Automatischer Versand: von der zuständigen Adresse; ist sie abwesend oder ohne Testmail, von der Vertretung. Manueller Versand: von Ihrer Adresse, wenn sie in der Liste steht. Microsoft muss jede Adresse für die App freigeben.")}</p>
    </div>
  );
}

function Empfaenger({ scope, aktuell, darf, laeuft, schreiben }) {
  const [w, setW] = useState({ an: liste(aktuell.an), cc: liste(aktuell.cc), bcc: liste(aktuell.bcc) });
  const geprueft = { an: K.adressenLesen(w.an), cc: K.adressenLesen(w.cc), bcc: K.adressenLesen(w.bcc) };
  const ok = geprueft.an.ok && geprueft.cc.ok && geprueft.bcc.ok;
  return (
    <div className="lnv-teil">
      {[["an", "An (To)"], ["cc", "CC"], ["bcc", "BCC"]].map(([k, label]) => (
        <label key={k} className="lnv-feld lnv-feld-breit">{tt(label)}
          <textarea className="inp" rows={2} disabled={!darf} value={w[k]} onChange={(e) => setW({ ...w, [k]: e.target.value })} aria-label={tt(label)} />
          {!geprueft[k].ok && <span className="lnv-fehler">{tt("Ungültig:")} {geprueft[k].falsch.join(", ")}</span>}
        </label>
      ))}
      <p className="pa2-hinweis">{tt(scope === "*" ? "Standard für alle Projekte ohne eigene Empfänger." : "Leer lassen = Standard-Empfänger. Mehrere Adressen mit Komma trennen.")}</p>
      {darf && <div className="lnv-fuss"><button className="btn-prim" disabled={!ok || laeuft} title={!ok ? tt("Eine Adresse ist ungültig – bitte prüfen.") : undefined} onClick={() => schreiben(() => einstellungenSpeichern(scope, { an: geprueft.an.liste, cc: geprueft.cc.liste, bcc: geprueft.bcc.liste }), "Empfänger gespeichert.")}>{tt("Speichern")}</button></div>}
    </div>
  );
}

function Nachricht({ scope, aktuell, global, darf, laeuft, schreiben, toast }) {
  const [betreff, setBetreff] = useState(aktuell.betreff || "");
  const [text, setText] = useState(aktuell.text || "");
  const [feld, setFeld] = useState("text");
  const [vorschau, setVorschau] = useState(null);
  const basisB = scope === "*" ? K.STANDARD_BETREFF : global.betreff || K.STANDARD_BETREFF;
  const basisT = scope === "*" ? K.STANDARD_TEXT : global.text || K.STANDARD_TEXT;
  const einfuegen = (v) => { const t = `{${v}}`; if (feld === "betreff") setBetreff((b) => ((b || basisB) + t).slice(0, 300)); else setText((x) => ((x || basisT) + t).slice(0, K.TEXT_MAX)); };
  const echteVorschau = async () => {
    if (scope === "*") return;
    setVorschau({ laedt: true });
    const r = await lnMailAufruf("vorschau", { projekt_key: scope, text: text || null });
    setVorschau(r);
  };
  const echt = vorschau && !vorschau.laedt && vorschau.vorschau ? vorschau.vorschau : null;
  const lokal = { betreff: K.variablenFuellen(betreff || basisB, BEISPIEL, { einzeilig: true }) + " [LN F-2026-0001]", text: K.variablenFuellen(text || basisT, BEISPIEL) };
  return (
    <div className="lnv-teil">
      <label className="lnv-feld lnv-feld-breit">{tt("Betreff")}
        <input className="inp" disabled={!darf} maxLength={300} value={betreff} placeholder={basisB} onFocus={() => setFeld("betreff")} onChange={(e) => { setBetreff(e.target.value); setVorschau(null); }} /></label>
      <label className="lnv-feld lnv-feld-breit">{tt("Text")}
        <textarea className="inp" rows={8} disabled={!darf} maxLength={K.TEXT_MAX} value={text} placeholder={basisT} onFocus={() => setFeld("text")} onChange={(e) => { setText(e.target.value.slice(0, K.TEXT_MAX)); setVorschau(null); }} />
        <span className={text.length > K.TEXT_MAX - 200 ? "lnv-fehler" : "lnv-meta"}>{text.length} / {K.TEXT_MAX}</span></label>
      {darf && <div className="lnv-vars" aria-label={tt("Variablen einfügen")}>{K.VARIABLEN.map((v) => <button key={v} className="btn-ghost sm" onClick={() => einfuegen(v)}>{`{${v}}`}</button>)}</div>}
      <p className="pa2-hinweis">{tt("Variablen werden beim Versand gefüllt. Keine Personennamen. Der Betreff erhält immer die LN-Nummern, z. B. [LN F-2026-0001]. Leer = Standard.")}</p>
      {/* Revue M10-C2 (V-C2-1) : UN seul aperçu — celui du LN réel remplace l'aperçu d'exemple tant que le texte ne change pas */}
      {vorschau && vorschauVollAn() ? <><span className="lnv-abschnitt">{tt("Vorschau mit echtem LN")}</span><LnVersandVorschauVoll vorschau={vorschau} toast={toast} /></> : <>
      <span className="lnv-abschnitt">{echt ? tt("Vorschau mit echtem LN") : tt("Vorschau")}</span>
      {echt
        ? <div className="lnv-vorschau" data-anker="ln-versand.vorschau" data-echt="ja"><strong>{echt.betreff}</strong>{"\n\n"}{echt.text}{Array.isArray(vorschau.abgewiesen) && vorschau.abgewiesen.length ? `\n\n${tt("Nicht versendet (A-Nummer mehrdeutig oder andere Variante):")} ${vorschau.abgewiesen.map((x) => x.nummer || x.id).join(", ")}` : ""}</div>
        : <div className="lnv-vorschau" data-anker="ln-versand.vorschau"><strong>{lokal.betreff}</strong>{"\n\n"}{lokal.text}</div>}
      {vorschau && vorschau.laedt && <p className="pa2-hinweis">{tt("Wird geladen …")}</p>}
      {vorschau && !vorschau.laedt && !vorschau.vorschau && <p className="pa2-hinweis">{vorschau.meldung || tt("Keine Vorschau möglich.")}</p>}
      </>}
      <div className="lnv-fuss">
        {darf && <button className="btn-prim" disabled={laeuft} onClick={() => schreiben(() => einstellungenSpeichern(scope, { betreff: betreff.trim() || null, text: text.trim() || null }), "Standardnachricht gespeichert.")}>{tt("Speichern")}</button>}
        {scope !== "*" && <button className="btn-ghost sm" onClick={echteVorschau}>{tt("Vorschau mit echtem LN")}</button>}
      </div>
    </div>
  );
}

function Zeitplan({ scope, aktuell, global, darf, laeuft, schreiben }) {
  const roh = scope === "*" ? (global.plan || {}) : { ...(global.plan || {}), ...(aktuell.plan || {}) };
  const [p, setP] = useState(K.planNormal(roh));
  const [aktiv, setAktiv] = useState(aktuell.aktiv === true);
  const naechster = K.naechsterTermin(p, new Date());
  const setze = (k, v) => setP((x) => ({ ...x, [k]: v }));
  return (
    <div className="lnv-teil">
      {scope !== "*" && <label className="lnv-check"><input type="checkbox" disabled={!darf} checked={aktiv} onChange={(e) => setAktiv(e.target.checked)} />{tt("Versand für dieses Projekt aktiv")}</label>}
      <div className="lnv-raster">
        <label className="lnv-feld">{tt("Rhythmus")}
          <JosanWahl className="inp" disabled={!darf} value={p.rhythmus} onChange={(e) => setze("rhythmus", e.target.value)}>
            <option value="woechentlich">{tt("Wöchentlich")}</option><option value="taeglich">{tt("Täglich")}</option><option value="manuell">{tt("Nur manuell")}</option>
          </JosanWahl></label>
        {p.rhythmus === "woechentlich" && <label className="lnv-feld">{tt("Wochentag")}
          <JosanWahl className="inp" disabled={!darf} value={p.wochentag} onChange={(e) => setze("wochentag", Number(e.target.value))}>
            {TAGE.map((t, i) => <option key={t} value={i + 1}>{tt(t)}</option>)}
          </JosanWahl></label>}
        <label className="lnv-feld">{tt("Uhrzeit (Europe/Berlin)")}
          <ZeitFeld className="inp" disabled={!darf} value={p.uhrzeit} onChange={(e) => setze("uhrzeit", e.target.value)} /></label>
        <label className="lnv-feld">{tt("Zeitraum")}
          <JosanWahl className="inp" disabled={!darf} value={p.periode} onChange={(e) => setze("periode", e.target.value)}>
            <option value="vorwoche">{tt("Vorwoche (Mo–So)")}</option><option value="vortag">{tt("Vortag")}</option>
          </JosanWahl></label>
        <label className="lnv-feld">{tt("Später freigegebene LN")}
          <JosanWahl className="inp" disabled={!darf} value={p.nachtrag} onChange={(e) => setze("nachtrag", e.target.value)}>
            <option value="naechster_termin">{tt("Nächster Termin")}</option><option value="sofort">{tt("Sofort nach Freigabe")}</option>
          </JosanWahl></label>
        <label className="lnv-feld">{tt("Erinnerung ohne Rücklauf nach (Werktagen)")}
          <input className="inp" type="number" min={1} max={30} disabled={!darf} value={p.erinnerung_tage} onChange={(e) => setze("erinnerung_tage", Number(e.target.value))} /></label>
      </div>
      <label className="lnv-check"><input type="checkbox" disabled={!darf} checked={p.pausiert} onChange={(e) => setze("pausiert", e.target.checked)} />{tt("Pausiert")}</label>
      <p className="pa2-hinweis">{naechster ? `${tt("Nächster Termin")}: ${TAG_KURZ[(new Date(`${naechster.tag}T12:00:00Z`).getUTCDay() + 6) % 7]} ${naechster.tag.slice(8, 10)}.${naechster.tag.slice(5, 7)}. ${naechster.uhrzeit}` : tt(p.pausiert ? "Versand pausiert." : "Nur manueller Versand.")} · {tt("Es gehen nur freigegebene LN raus.")}</p>
      {darf && <div className="lnv-fuss"><button className="btn-prim" disabled={laeuft} onClick={() => schreiben(() => einstellungenSpeichern(scope, scope === "*" ? { plan: { ...(global.plan || {}), ...p } } : { plan: p, aktiv }), "Zeitplan gespeichert.")}>{tt("Speichern")}</button></div>}
    </div>
  );
}

function Verlauf({ d, buero, scope, darfSenden, akteur, laden, sag }) {
  const [grund, setGrund] = useState("");
  const [antwort, setAntwort] = useState(null);
  const [text, setText] = useState(""); const textAn = versandTextAn(); const spurAn = versandSpurAn();   // + D-C3-8 : adresse d'envoi et message-id (clé ln:versand_spur_1204, AUS)   // M10-C5 D-C3-9 : texte de CET envoi (AUS : jamais rendu, jamais transmis)
  const name = (k) => (buero.find((p) => String(p.id) === String(k)) || {}).titel || k;
  const lnsVon = (vid) => d.versandLn.filter((l) => l.versand_id === vid);
  const versand = d.versand.filter((v) => scope === "*" || v.projekt_key === scope);
  const eingang = d.eingang.filter((e) => e.status === "vorschlag" || e.status === "zuordnen");
  const verpasst = (d.verpasst || []).filter((v) => scope === "*" || v.projekt_key === scope);
  const senden = async (aktion, ziel = null) => {
    setAntwort({ laedt: true });
    const r = await lnMailAufruf(aktion, ziel || { projekt_key: scope, grund: aktion === "erneut" ? grund : undefined, text: versandTextFeld(text, textAn) });
    setAntwort(r); if (r.ok) { setGrund(""); if (textAn) setText(""); sag(tt("Versand ausgelöst.")); } await laden();
  };
  const bestaetigen = async (e, dokId) => {
    try {
      await ruecklaufUebernehmen({ eingang: e, dokId, versandLn: d.versandLn, von: akteur || null, datei: eingangDatei, rueckgabe: (id, w) => dokumentAblage.rueckgabe(id, w), erledigen: eingangErledigen });
      sag(tt("Rücklauf zum LN gelegt."));
    } catch (x) { const t = x && x.refus && (x.refus.text || x.refus.label); sag(t ? `${tt("Rücklauf konnte nicht übernommen werden.")} ${tt(t)}` : tt("Rücklauf konnte nicht übernommen werden.")); }
    await laden();
  };
  return (
    <div className="lnv-teil">
      {scope !== "*" && darfSenden && <div className="lnv-feldzeile">
        <button className="btn-prim" disabled={!!antwort?.laedt} title={antwort?.laedt ? tt("Versand läuft") : undefined} onClick={() => senden("senden")}>{tt("Jetzt versenden (nur freigegebene)")}</button>
        <label className="lnv-feld">{tt("Grund für erneutes Senden")}
          <input className="inp" placeholder={tt("Grund für erneutes Senden")} value={grund} onChange={(e) => setGrund(e.target.value)} /></label>
        <button className="btn-ghost sm" disabled={grund.trim().length < 3 || !!antwort?.laedt} title={grund.trim().length < 3 ? tt("Bitte einen Grund angeben (mindestens 3 Zeichen).") : antwort?.laedt ? tt("Versand läuft") : undefined} onClick={() => senden("erneut")}>{tt("Erneut senden")}</button>
      </div>}
      {scope !== "*" && darfSenden && grund.trim().length < 3 && <p className="pa2-hinweis">{tt("Bitte einen Grund angeben (mindestens 3 Zeichen).")}</p>}
      {antwort && !antwort.laedt && !antwort.ok && <div className="lnv-meldung" role="alert"><span className="lnv-meldung-t">{antwort.meldung || tt("Nicht gesendet.")}</span></div>}
      {scope !== "*" && darfSenden && textAn && <label className="lnv-feld lnv-feld-breit" data-anker="ln-versand.text-dieser-versand">{tt("Text für diesen Versand (leer = Standardnachricht)")}
        <textarea className="inp" rows={4} maxLength={K.TEXT_MAX} value={text} onChange={(e) => setText(e.target.value)} /></label>}
      {verpasst.length > 0 && <>
        <span className="lnv-abschnitt">{tt("Verpasste Termine — Versand nachholen?")}</span>
        <div className="lnv-liste">{verpasst.map((v) => (
          <div className="lnv-zeile" key={`${v.projekt_key}|${v.periode_schluessel}`} data-anker="ln-versand.nachholen">
            <div className="lnv-haupt"><div>{name(v.projekt_key)} · {v.periode_schluessel.replace("-W", " · KW ")}</div><small>{tt("Nichts geht ohne Entscheidung raus.")}</small></div>
            {darfSenden && <button className="btn-prim" onClick={() => senden("senden", { projekt_key: v.projekt_key, tag: K.periodeTagAusSchluessel(v.periode_schluessel) })}>{tt("Jetzt versenden")}</button>}
          </div>))}</div>
      </>}
      {eingang.length > 0 && <>
        <span className="lnv-abschnitt">{tt("Rückläufe (unterschrieben?)")}</span>
        <div className="lnv-liste">{eingang.map((e) => <Ruecklauf key={e.id} e={e} darf={darfSenden} onOk={bestaetigen} onWeg={async () => { await eingangErledigen(e.id, "verworfen"); await laden(); }} lns={d.versandLn} />)}</div>
      </>}
      {versandStandAn() && <LnVersandStandListe d={d} buero={scope === "*" ? buero : buero.filter((p) => String(p.id) === String(scope))} />}
      <span className="lnv-abschnitt">{tt("Versendet")}</span>
      {versand.length === 0 && <p className="pa2-hinweis">{tt("Noch kein Versand.")}</p>}
      {versand.length > 0 && <div className="lnv-liste">{versand.map((v) => {
        const [st, kl] = VERSAND_TEXT[v.status] || VERSAND_TEXT.laeuft;
        const lns = lnsVon(v.id);
        return (
          <div className="lnv-zeile" key={v.id} data-anker="ln-versand.verlauf">
            <div className="lnv-haupt">
              <div>{name(v.projekt_key)} · {v.periode_von?.split("-").reverse().join(".")} – {v.periode_bis?.split("-").reverse().join(".")}</div>
              <small>{de(v.gesendet_am || v.angelegt_am)} · {tt(ART_TEXT[v.art] || v.art)} · {lns.length} LN · {v.empfaenger_anzahl} {tt("Empfänger")}{v.grund ? ` · ${v.grund}` : ""}{lns.some((l) => l.nummer) ? ` · ${lns.map((l) => l.nummer).filter(Boolean).join(", ")}` : ""}</small>
              {spurAn && versandSpur(v) && <small className="lnv-meta" data-anker="ln-versand.spur">{versandSpur(v)}</small>}
            </div>
            <span className={`lnv-chip ${kl}`}>{tt(st)}{v.status === "fehler" && v.fehler ? ` ${v.fehler}` : ""}</span>
          </div>
        );
      })}</div>}
      {d.verlauf.length > 0 && <>
        <span className="lnv-abschnitt">{tt("Änderungen der Einstellungen")}</span>
        <div className="lnv-liste">{d.verlauf.slice(0, 10).map((x) => <div className="lnv-zeile" key={x.id}><div className="lnv-haupt"><small>{de(x.am)} · {tt(x.tabelle === "absender" ? "Absender" : "Einstellungen")} · {x.schluessel === "*" ? tt("Standard") : x.tabelle === "absender" ? x.schluessel : name(x.schluessel)}</small></div></div>)}</div>
      </>}
    </div>
  );
}

function Ruecklauf({ e, darf, onOk, onWeg, lns }) {
  const [dok, setDok] = useState(e.dok_id || "");
  const wahl = [...new Map(lns.map((l) => [l.dok_id, l])).values()];
  return (
    <div className="lnv-zeile" data-anker="ln-versand.ruecklauf">
      <div className="lnv-haupt"><div>{e.anhang_name}</div><small>{de(e.empfangen_am)}{e.status === "zuordnen" ? ` · ${tt("Zuordnen")}` : ""}</small>{e.absender_unbekannt && <> <span className="lnv-chip lnv-warn">{tt("Absender unbekannt")}</span></>}</div>
      <div className="lnv-akt">
      <JosanWahl className="inp" style={{ width: "auto", minWidth: 180 }} disabled={!darf} value={dok} onChange={(x) => setDok(x.target.value)} aria-label={tt("LN zuordnen")}>
        <option value="">{tt("— LN wählen —")}</option>
        {wahl.map((l) => <option key={l.dok_id} value={l.dok_id}>{l.nummer || l.dok_id}</option>)}
      </JosanWahl>
      <button className="btn-prim" disabled={!darf || !dok} title={!darf ? tt("Dafür fehlt das Recht.") : !dok ? tt("Bitte zuerst einen LN wählen.") : undefined} onClick={() => onOk(e, dok)}>{tt("Unterschrift Bauüberwacher vorhanden ✓")}</button>
      <button className="btn-ghost sm" disabled={!darf} title={!darf ? tt("Dafür fehlt das Recht.") : undefined} onClick={onWeg}>{tt("Verwerfen")}</button>
      </div>
    </div>
  );
}

// M3-LN (08.12.2026) — « Stand je KW » : l'état d'envoi de chaque LN Büro (versendet / Fehler / läuft / wartet), par KW et par
// projet, dans l'onglet « Verlauf ». Clé ln:offenbach_signal_1208 (AUS : rien n'est rendu ni lu). Logique pure : lnVersandStand.js.
// Classes de cette carte (.lnv-*) seulement : aucune couleur en dur, aucun style neuf.
const STAND = { gesendet: ["versendet", "lnv-ok"], fehler: ["Fehler", "lnv-err"], laeuft: ["läuft", "lnv-neutral"], wartet: ["wartet", "lnv-warn"] };
const tagDe = (t) => (t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.` : "");
const amDe = (iso) => (iso ? new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short" }) : "");

export function StandListe({ gruppen }) {
  if (!gruppen.length) return <p className="pa2-hinweis">{tt("Noch kein LN eines Büro-Projekts.")}</p>;
  return (
    <div className="lnv-liste" data-anker="ln-versand.stand">{gruppen.map((g) => (
      <div className="lnv-zeile" key={`${g.kw}|${g.projekt}`} data-anker="ln-versand.stand-kw">
        <div className="lnv-haupt">
          <div>{`${tt("KW")} ${g.nr}/${g.jahr} · ${g.titel}`}</div>
          {g.lns.map((l) => {
            const [st] = STAND[l.stand];
            const grund = l.stand === "wartet" ? (l.freigegeben ? tt("freigegeben, geht beim nächsten Termin raus") : tt("noch nicht freigegeben"))
              : l.stand === "fehler" ? (l.fehler || "") : l.am ? amDe(l.am) : "";
            return <small key={l.id} data-stand={l.stand}>{`${l.nummer || tt("ohne Nummer")} · ${tagDe(l.tag)} · ${tt(st)}${grund ? ` · ${grund}` : ""}`}</small>;
          })}
        </div>
        {["gesendet", "fehler", "laeuft", "wartet"].filter((k) => g.zaehler[k] > 0).map((k) => (
          <span key={k} className={`lnv-chip ${STAND[k][1]}`}>{`${g.zaehler[k]} ${tt(STAND[k][0])}`}</span>))}
      </div>))}
    </div>
  );
}

function LnVersandStandListe({ d, buero }) {
  const [doks, setDoks] = useState(null);
  const [fehler, setFehler] = useState(false);
  useEffect(() => {
    let lebt = true;
    versandStandDokumente().then((x) => { if (lebt) { setDoks(Array.isArray(x) ? x : []); setFehler(false); } }, () => { if (lebt) setFehler(true); });
    return () => { lebt = false; };
  }, [d]);
  const gruppen = useMemo(() => versandStand({ versand: d.versand, versandLn: d.versandLn, dokumente: doks || [], buero }), [d, doks, buero]);
  return (<>
    <span className="lnv-abschnitt">{tt("Stand je KW (versendet · Fehler · wartet)")}</span>
    {fehler ? <p className="pa2-hinweis">{tt("LN konnten nicht gelesen werden.")}</p>
      : doks == null ? <p className="pa2-hinweis">{tt("Wird geladen …")}</p> : <StandListe gruppen={gruppen} />}
  </>);
}
