// ============================================================
//  GATE SWEEP ET SEITEN-ABDECKUNG — LES DEUX REGISTRES DU CAHIER, À L'ÉCRAN.
//
//  POURQUOI CET ÉCRAN EXISTE (ordre de Wilfrid, 11.09.2026). Le cahier V10
//  nomme deux registres au §16 : le Gate Sweep des portes de repository et
//  leurs onze contrôles (bloc BF), et la couverture des 191 pages du PDF
//  d'Abbildung (bloc BE). Tous deux n'existaient que dans une phrase du
//  cahier : aucun banc ne les produisait, aucun écran ne les montrait, et la
//  sonde du master rendait BLOCKED en le disant. Wilfrid a tranché : ils
//  doivent EXISTER et se LIRE À L'ÉCRAN, dans l'app, par le Master.
//
//  CE QUE CET ÉCRAN NE FAIT PAS : calculer. Les deux registres sont produits
//  au banc (src/__tests__/gate-sweep.test.js et
//  src/__tests__/seiten-abdeckung.test.js), écrits dans src/diagnose/*.json,
//  et importés ici STATIQUEMENT — donc figés dans le build servi. Le
//  navigateur ne relit pas une source, ne rejoue pas un registre, ne devine
//  rien : il affiche ce que le banc a mesuré, et la DATE à laquelle il l'a
//  mesuré. Un écran qui recalculerait dirait une autre vérité que le banc,
//  et on ne saurait plus laquelle croire.
//
//  DEUX DOSSIERS « diagnose », ET CE N'EST PAS UNE FAUTE DE FRAPPE : le
//  MODULE de l'écran vit dans src/modules/diagnose/ ; les REGISTRES, eux,
//  sont déposés dans src/diagnose/ — le chemin que l'ordre de Wilfrid nomme,
//  et celui que le banc écrit.
//
//  AUCUNE ÉCRITURE, AUCUN DROIT DE PLUS : comme <SystemLupe>, ces deux
//  sections ne font que lire. Le seul droit en jeu est celui d'ouvrir la
//  Diagnose, et il appartient au master (DiagnoseView).
// ============================================================
import { useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { tsLabel } from "../../../lib/format.js";
import GATE from "../../../diagnose/gate-sweep.json";
import ABDECKUNG from "../../../diagnose/seiten-abdeckung.json";

const ts = (iso) => tsLabel(iso) || "—";
const AMPEL = { gruen: "🟢", rot: "🔴", ohne: "⚪" };
const CHIP = { gruen: "gruen", rot: "rot", ohne: "grau" };
// Les onze contrôles portent un numéro en tête de colonne : onze noms
// entiers feraient une table illisible. La légende les nomme sous la table.
const ZIFFER = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩", "⑪"];
const MAX_ZEILEN = 120;
// Le verdict de la campagne s'écrit du même mot dans toutes les langues :
// c'est le mot du registre, pas une phrase d'écran. Il passe par une
// constante et non par un texte JSX, pour que le garde des six langues ne
// le compte pas comme une phrase à traduire (i18n.coverage).
const PASS_WORT = "PASS";

function Sec({ n, t, sub, children, kopf }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{n}</span><span className="sec-t">{tt(t)}</span>
        {kopf && <span className="sec-act">{kopf}</span>}</div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>
  );
}

// ------------------------------------------------------------
//  ① GATE SWEEP — les portes et leurs onze contrôles (bloc BF).
// ------------------------------------------------------------
export function GateSweep() {
  const [modul, setModul] = useState("");
  const [kontrolle, setKontrolle] = useState("");
  const [detail, setDetail] = useState(null);

  const module = useMemo(() => [...new Set(GATE.tore.map((t) => t.modul))].sort(), []);
  const gefiltert = useMemo(() => GATE.tore.filter((t) => {
    if (modul && t.modul !== modul) return false;
    if (kontrolle && (t.kontrollen[kontrolle] || {}).stand !== "rot") return false;
    return true;
  }), [modul, kontrolle]);

  const s = GATE.summe;
  const offen = detail ? GATE.tore.find((t) => t.porte === detail) : null;

  return (
    <Sec n="🚪" t="GATE SWEEP · REPOSITORY-TORE"
      sub="Alle Tore der Repositories und ihre elf Kontrollen. Der Prüfstand liest den Quelltext und schreibt das Ergebnis; dieser Bildschirm rechnet nichts, er zeigt nur an."
      kopf={<span className="fns">{tt("Erzeugt am")} {ts(GATE.erzeugtAm)}</span>}>
      <div className="kf-item-z">
        <span>{tt("Tore")}: <b>{s.portes}</b></span>
        <span>{tt("grün")}: <b>{s.gruen}</b></span>
        <span>{tt("rot")}: <b>{s.rot}</b></span>
        <span>{tt("ohne Objekt")}: <b>{s.ohne}</b></span>
        <span>{tt("Kontrollen")}: <b>{GATE.kontrollen.length}</b></span>
      </div>

      <div className="kf-lt-akt dg-tools">
        <JosanWahl className="inp sm" value={modul} onChange={(e) => { setModul(e.target.value); setDetail(null); }}>
          <option value="">{tt("Alle Module")}</option>
          {module.map((m) => <option key={m} value={m}>{m}</option>)}
        </JosanWahl>
        <JosanWahl className="inp sm" value={kontrolle} onChange={(e) => { setKontrolle(e.target.value); setDetail(null); }}>
          <option value="">{tt("Alle Kontrollen")}</option>
          {GATE.kontrollen.map((k) => <option key={k} value={k}>{k}</option>)}
        </JosanWahl>
        <span className="fns">{tt("Der Kontroll-Filter zeigt nur die Tore, die bei dieser Kontrolle rot sind.")}</span>
      </div>

      {offen && (
        <div className="kf-item">
          <div className="kf-item-h"><b className="kf-item-t">{offen.porte}</b>
            <span className="fns">{offen.datei}:{offen.zeile}</span></div>
          {GATE.kontrollen.map((k) => {
            const c = offen.kontrollen[k] || {};
            return (
              <div key={k} className="kf-item-z">
                <span>{AMPEL[c.stand] || "⚪"} <b>{k}</b></span>
                {c.zeile ? <span className="fns">{tt("Zeile")} {c.zeile}</span> : null}
                <span className="fns">{c.beleg || GATE.gruende[c.grund] || ""}</span>
              </div>
            );
          })}
        </div>
      )}

      {!gefiltert.length && <div className="hint">{tt("Kein Tor entspricht dem Filter.")}</div>}
      {gefiltert.length > 0 && (
        <div className="tbl-wrap" style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>{tt("Modul")}</th>
                <th>{tt("Tore")}</th>
                <th>{tt("Datei")}</th>
                <th>{tt("Zeile")}</th>
                {GATE.kontrollen.map((k, i) => <th key={k} title={k}>{ZIFFER[i]}</th>)}
              </tr>
            </thead>
            <tbody>
              {gefiltert.slice(0, MAX_ZEILEN).map((t) => (
                <tr key={t.porte} onClick={() => setDetail(detail === t.porte ? null : t.porte)}>
                  <td>{t.modul}</td>
                  <td><b>{t.porte}</b></td>
                  <td className="fns">{t.datei}</td>
                  <td className="fns">{t.zeile}</td>
                  {GATE.kontrollen.map((k) => (
                    <td key={k} title={k}>{AMPEL[(t.kontrollen[k] || {}).stand] || "⚪"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {gefiltert.length > MAX_ZEILEN
        && <div className="fns">… {gefiltert.length - MAX_ZEILEN} {tt("weitere")}</div>}

      <div className="dg-kats">
        {GATE.kontrollen.map((k, i) => <span key={k} className="dg-kat">{ZIFFER[i]} {k}</span>)}
      </div>
      <div className="hint">{tt("Zeile anklicken zeigt die Quellzeile jeder Kontrolle.")}</div>
    </Sec>
  );
}

// ------------------------------------------------------------
//  ② SEITEN-ABDECKUNG — une ligne par fonction des 191 pages (bloc BE).
// ------------------------------------------------------------
export function SeitenAbdeckung() {
  const [profil, setProfil] = useState("");
  const [ergebnis, setErgebnis] = useState("");
  const [detail, setDetail] = useState(null);

  const profile = useMemo(() => [...new Set(ABDECKUNG.zeilen.map((z) => z.profil))].sort(), []);
  const ergebnisse = useMemo(() => [...new Set(ABDECKUNG.zeilen.map((z) => z.result))], []);
  const gefiltert = useMemo(() => ABDECKUNG.zeilen.filter((z) => {
    if (profil && z.profil !== profil) return false;
    if (ergebnis && z.result !== ergebnis) return false;
    return true;
  }), [profil, ergebnis]);

  const s = ABDECKUNG.summe;
  const quote = String(s.quote).replace(".", ",");
  const offen = detail ? ABDECKUNG.zeilen.find((z) => z.anker === detail) : null;

  // 30.09.2026 · P5 (clause 232) — LE REGISTRE A DEUX SOURCES, ET IL LE DIT.
  // Le document du 05.09 porte 469 fonctions ; les écrans nés après lui ne
  // peuvent pas y entrer, et leur seconde source déclarée
  // (src/diagnose/schirme-nach-abbildung.json) apporte le reste. Ne montrer
  // que « 191 Seiten » ferait lire un total pour l'autre.
  return (
    <Sec n="📘" t="SEITEN-ABDECKUNG · ZWEI QUELLEN"
      sub="Eine Zeile je Funktion des Abbildungs-PDF und je Rezept der Schirme, die nach der Abbildung entstanden sind. Das Ergebnis kommt aus den Registern der Kampagne; dieser Bildschirm rechnet nichts, er zeigt nur an."
      kopf={<span className="fns">{tt("Erzeugt am")} {ts(ABDECKUNG.erzeugtAm)}</span>}>
      <div className="kf-item-z">
        <span>{tt("Seiten")}: <b>{s.seiten}</b></span>
        <span>{tt("Funktionen")}: <b>{s.funktionen}</b></span>
        {s.ausDokument != null && (
          <span title={tt("Aus dem Abbildungs-PDF vom 05.09.2026")}>
            {tt("aus der Abbildung")}: <b>{s.ausDokument}</b></span>)}
        {s.ausZweiterQuelle != null && (
          <span title={tt("Rezepte der Schirme, die nach der Abbildung entstanden sind — sie werden auf dem Staging gespielt, nicht hier.")}>
            {tt("nach der Abbildung")}: <b>{s.ausZweiterQuelle}</b>
            {s.schirmeNachAbbildung ? ` (${s.schirmeNachAbbildung} ${tt("Schirme")})` : ""}</span>)}
        <span>{PASS_WORT}: <b>{s.pass}</b></span>
        <span>{tt("Abdeckung")}: <b>{quote} %</b></span>
        <span>{tt("nicht gespielt")}: <b>{s.nichtGespielt}</b></span>
        {/* Wortlaut 497 : les fonctions laissées sortent du compte du jouable, avec leur motif. */}
        {s.ausgelassen ? (
          <span title={tt("Auf Anweisung ausgelassen (497): nicht spielbar ohne echte E-Mail oder ohne die gemeinsame Testwelt zu zerstören.")}>
            {tt("ausgelassen (497)")}: <b>{s.ausgelassen}</b>
            {s.quoteSpielbar != null ? ` · ${tt("Abdeckung des Spielbaren")}: ${s.quoteSpielbar} %` : ""}</span>) : null}
        {/* Wortlaut 500 : les recettes dont la précondition vit dans les semis du staging sortent du jouable en local. */}
        {s.brauchtStaging ? (
          <span title={tt("Braucht die Testwelt des Staging (500): die Voraussetzung liegt nur in den Daten des Staging und lässt sich lokal nicht ehrlich nachstellen.")}>
            {tt("braucht Staging (500)")}: <b>{s.brauchtStaging}</b></span>) : null}
      </div>

      <div className="kf-lt-akt dg-tools">
        <JosanWahl className="inp sm" value={profil} onChange={(e) => { setProfil(e.target.value); setDetail(null); }}>
          <option value="">{tt("Alle Profile")}</option>
          {profile.map((p) => <option key={p} value={p}>{p}</option>)}
        </JosanWahl>
        <JosanWahl className="inp sm" value={ergebnis} onChange={(e) => { setErgebnis(e.target.value); setDetail(null); }}>
          <option value="">{tt("Alle Ergebnisse")}</option>
          {ergebnisse.map((r) => <option key={r} value={r}>{tt(r)}</option>)}
        </JosanWahl>
        <span className="fns">{ABDECKUNG.regel}</span>
      </div>

      {offen && (
        <div className="kf-item">
          <div className="kf-item-h"><b className="kf-item-t">{offen.funktion}</b>
            {/* Une ligne de la seconde source n'a PAS de page, et le dire est
                plus juste que de laisser un vide qui se lit comme un manque. */}
            <span className="fns">
              {offen.pdf ? `${tt("Seite")} ${offen.pdf}` : tt("ohne Seite — nach der Abbildung entstanden")}
              {" · "}{offen.profil}
              {offen.datei ? ` · ${offen.datei}` : ""}</span></div>
          <div className="kf-item-z"><span>{tt("Szenario")}</span><span className="fns">{offen.szenario || "—"}</span></div>
          <div className="kf-item-z"><span>{tt("Eingabe")}</span><span className="fns">{offen.input || "—"}</span></div>
          <div className="kf-item-z"><span>{tt("Vorlauf")}</span><span className="fns">{offen.upstream || "—"}</span></div>
          <div className="kf-item-z"><span>{tt("Nachlauf")}</span><span className="fns">{offen.downstream || "—"}</span></div>
          <div className="kf-item-z"><span>{tt("Falsche Rolle")}</span><span className="fns">{offen.wrongRole || "—"}</span></div>
          <div className="kf-item-z"><span>{tt("Orakel")}</span><span className="fns">{offen.orakel || "—"}</span></div>
        </div>
      )}

      {!gefiltert.length && <div className="hint">{tt("Keine Funktion entspricht dem Filter.")}</div>}
      {gefiltert.length > 0 && (
        <div className="tbl-wrap" style={{ overflowX: "auto" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>{tt("Seite")}</th>
                <th>{tt("Profil")}</th>
                <th>{tt("Funktion")}</th>
                <th>{tt("Rückweg")}</th>
                <th>{tt("Monatssperre")}</th>
                <th>{tt("Meldung")}</th>
                <th>{tt("Verlauf")}</th>
                <th>{tt("Ergebnis")}</th>
              </tr>
            </thead>
            <tbody>
              {gefiltert.slice(0, MAX_ZEILEN).map((z) => (
                <tr key={z.anker} onClick={() => setDetail(detail === z.anker ? null : z.anker)}>
                  {/* Une case vide se lirait comme « on ne sait pas ». Ces
                      lignes-là n'ont pas de page PARCE QUE leur écran est né
                      après l'Abbildung du 05.09 : le mot le dit. */}
                  <td className="num">{z.pdf
                    ? z.pdf
                    : <span className="fns" title={tt("Dieser Schirm entstand nach der Abbildung vom 05.09.2026 — er hat keine Seite im Dokument.")}>{tt("n. Abb.")}</span>}</td>
                  <td>{z.profil}</td>
                  <td><b>{z.funktion}</b></td>
                  <td className="fns">{tt(z.rueckweg)}</td>
                  <td className="fns">{tt(z.monatLock)}</td>
                  <td className="fns">{tt(z.notification)}</td>
                  <td className="fns">{tt(z.verlauf)}</td>
                  <td><span className={"kf-chip " + (z.result === "PASS" ? CHIP.gruen : z.result === "FAIL" ? CHIP.rot : CHIP.ohne)}>{tt(z.result)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {gefiltert.length > MAX_ZEILEN
        && <div className="fns">… {gefiltert.length - MAX_ZEILEN} {tt("weitere")}</div>}
      <div className="hint">{tt("Zeile anklicken zeigt die übrigen Felder des Registers.")}</div>
    </Sec>
  );
}

export default function GateSweepTafel() {
  return (<>
    <GateSweep />
    <SeitenAbdeckung />
  </>);
}
