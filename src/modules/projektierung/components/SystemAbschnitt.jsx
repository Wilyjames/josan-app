// ============================================================
//  PROJEKTIERUNG · LE SYSTÈME POSÉ ET SA LISTE DE MATÉRIEL
//
//  Le planificateur choisit le système (fabricant, gamme) parmi ceux que la
//  DB admet. La maison n'emploie que Zöllner et Schweizer Electronic, en
//  HFE ou TD : ces profils viennent en tête, les autres sous « weitere
//  Systeme ». Les itinéraires par aiguilles (weichen.js) ajoutent des points
//  d'enclenchement à la liste. L'écran montre alors, par feuille d'avertissement,
//  ce qu'il faut emporter, et les limites du système avec leur source. Une
//  limite sans source publique reste vide : elle se lit dans la notice.
// ============================================================
import { tt } from "../../../i18n.js";
import { GRENZEN_FELDER, HAUS_PROFILE, PROFILE, QUELLEN, STANDARD_PROFIL, profilVon, stueckliste } from "../systeme.js";
import { einschaltstellenVon } from "../weichen.js";
import { zentraleKmFuer } from "../zentraleKm.js";
import { kmText } from "../schema.js";
import { GRENZE_WORT } from "../hinweisTextSysteme.js";
import { TextFeld, ZahlFeld } from "./felder.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const SEITE_WORT = { links: "links", rechts: "rechts" };
const EINSCHALTUNG_WORT = { handschalter: "HFE – Handschalter (Sicherungsposten ZFS)", technisch: "TD – technische Detektion" };

/** La liste de la feuille, refaite avec les itinéraires saisis (sinon celle du plan). */
function listeMitFahrwegen(b, i, profil, optionen, werte) {
  const extra = einschaltstellenVon(b, i, optionen.handschalter, { werte }).punkte;
  if (!extra.length || !b.stueckliste || !profil) return b.stueckliste;
  const r = stueckliste(b, profil, { abstandM: b.stueckliste.warngeber.abstandM, detektor: optionen.systemDetektor, zentraleKm: zentraleKmFuer(optionen, i).km, ausschaltstellen: optionen.ausschaltstellen, zusatzEinschaltstellen: extra });
  return r.fehler ? b.stueckliste : r;
}
const stueck = (v) => (v == null ? "—" : String(v));
const quelleText = (feld) => { const q = feld && QUELLEN[feld.quelle]; return q ? [q.dokument, q.stand, feld.stelle].filter(Boolean).join(" · ") : ""; };
const profilName = (p) => (p.hersteller ? `${p.hersteller} · ${p.baureihe}` : tt("ohne Hersteller (keine Grenzen geprüft)"));

export default function SystemAbschnitt({ plan, optionen: optionenRoh, setzen, gesperrt }) {
  const optionen = optionenRoh || {};
  const blaetter = ((plan && plan.blaetter) || []).map((b, i) => ({ ...b, index: i })).filter((b) => b.blattArt === "warnsystem");
  if (!blaetter.length) return null;
  const profil = profilVon(optionen.systemProfil || STANDARD_PROFIL);
  const technisch = blaetter.some((b) => b.einschaltArt === "technisch");
  const belegt = profil ? Object.keys(GRENZEN_FELDER).filter((k) => profil.grenzen[k] && profil.grenzen[k].wert != null) : [];
  const werte = plan && plan.regelwerk ? plan.regelwerk.werte : undefined;
  const arten = [...new Set(blaetter.map((b) => b.einschaltArt).filter(Boolean))];
  const haus = Object.values(PROFILE).filter((p) => HAUS_PROFILE.includes(p.id));
  const weitere = Object.values(PROFILE).filter((p) => !HAUS_PROFILE.includes(p.id));
  const offen = profil && profil.hersteller ? Object.keys(GRENZEN_FELDER).filter((k) => !profil.grenzen[k] || profil.grenzen[k].wert == null) : [];
  return (
    <section className="sec" data-anker="projektierung-system">
      <div className="sec-h"><span className="sec-n">📡</span><span className="sec-t">{tt("WARNSYSTEM UND STÜCKLISTE")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Im Haus eingesetzt: Zöllner und Schweizer Electronic, mit Handschalter (HFE) oder technischer Detektion (TD). Weitere Systeme der DB-Liste stehen darunter. Grenzen ohne öffentliche Quelle bleiben leer und stehen in der Betriebsanleitung.")}</div>
        <div className="hint" data-anker="projektierung-system-einschaltung">{tt("Art der Einschaltung laut Plan")}:{" "}
          {arten.length ? arten.map((a) => <span key={a} className="kf-chip gruen">{tt(EINSCHALTUNG_WORT[a] || a)}</span>) : <span className="kf-chip grau">{tt("nicht festgelegt")}</span>}</div>
        <div className="no-print fgrid">
          <label className="f2">{tt("Warnsystem")}
            <JosanWahl className="inp" data-anker="projektierung-system-profil" disabled={gesperrt} value={profil ? profil.id : ""}
              onChange={(e) => setzen("systemProfil", e.target.value === STANDARD_PROFIL ? undefined : e.target.value)}>
              {!profil && <option value="">—</option>}
              <option disabled value="gruppe-haus">{`— ${tt("Systeme des Hauses")} —`}</option>{haus.map((p) => <option key={p.id} value={p.id}>{profilName(p)}</option>)}
              {weitere.length > 0 && <option disabled value="gruppe-weitere">{`— ${tt("weitere Systeme")} —`}</option>}{weitere.map((p) => <option key={p.id} value={p.id}>{profilName(p)}</option>)}</JosanWahl></label>
          {technisch && profil && profil.detektoren.length > 0 && <label>{tt("Zugdetektor")}
            <JosanWahl className="inp" data-anker="projektierung-system-detektor" disabled={gesperrt} value={optionen.systemDetektor || ""}
              onChange={(e) => setzen("systemDetektor", e.target.value || undefined)}>
              <option value="">—</option>
              {profil.detektoren.map((d) => <option key={d.bezeichnung} value={d.bezeichnung}>{d.bezeichnung}</option>)}</JosanWahl></label>}
          <label>{tt("Standort der Zentrale [km]")}<ZahlFeld km anker="projektierung-system-zentrale" wert={optionen.zentraleKm} gesperrt={gesperrt} onWert={(v) => setzen("zentraleKm", v)} /></label>
          {technisch && <label>{tt("Ausschaltstellen")}<ZahlFeld anker="projektierung-system-ausschaltstellen" wert={optionen.ausschaltstellen} gesperrt={gesperrt} onWert={(v) => setzen("ausschaltstellen", v)} /></label>}
        </div>
        <div className="no-print">
          <label className="chk"><input type="checkbox" data-anker="projektierung-system-kataster" disabled={gesperrt} checked={optionen.katastermaschine === true}
            onChange={(e) => setzen("katastermaschine", e.target.checked ? true : undefined)} />{" "}{tt("Eine Maschine des Störschallkatasters arbeitet mit")}</label>
        </div>

        {blaetter.map((b, i) => { const s = listeMitFahrwegen(b, b.index, profil, optionen, werte); return (
          <div key={i} data-anker="projektierung-stueckliste">
            <div className="hint"><b>{b.schutzgleise.join(" / ")}</b>{b.system && b.system.hersteller ? <>{" · "}{b.system.hersteller} {b.system.baureihe}</> : null}</div>
            {!s && <div className="hint"><span className="kf-chip orange">{tt("muss korrigiert werden")}</span>{" "}{tt("Für dieses Blatt wird keine Stückliste berechnet.")}</div>}
            {s && <div className="table-scroll"><table className="tbl"><thead><tr><th>{tt("Gerät")}</th><th className="r">{tt("Anzahl")}</th><th>{tt("Angabe")}</th></tr></thead>
              <tbody>
                <tr><td>{tt("Zentrale")}</td><td className="r tnum b">{stueck(s.zentralen)}</td><td /></tr>
                <tr><td>{tt("Warngeber")}</td><td className="r tnum b">{stueck(s.warngeber.gesamt)}</td>
                  <td className="fns">{tt("Abstand")} {s.warngeber.abstandM} m{s.warngeber.kabel > 0 && s.warngeber.funk > 0 ? <>{" · "}{tt("Funk")} {s.warngeber.funk}{" · "}{tt("Kabel")} {s.warngeber.kabel}</> : null}
                    {s.warngeber.nachAufstellregel != null && s.warngeber.nachAufstellregel !== s.warngeber.gesamt ? <>{" · "}{tt("nach Aufstellregel der DB")} {s.warngeber.nachAufstellregel}</> : null}</td></tr>
                {s.einschaltstellen.map((e) => (
                  <tr key={`${e.seite}_${e.fahrweg || ""}`}><td>{tt("Einschaltstelle")} {tt(SEITE_WORT[e.seite])}{e.fahrweg ? ` · ${e.gleis || e.fahrweg}` : ""}</td><td className="r tnum b">1</td>
                    <td className="fns">{e.km != null ? <>km {kmText(e.km)}</> : "—"}{e.entfernungZurZentraleM != null ? <>{" · "}{tt(e.entfernungHoechstens ? "bis zur Zentrale höchstens" : "bis zur Zentrale")} {Math.round(e.entfernungZurZentraleM)} m</> : null}</td></tr>))}
                {s.handschalter > 0 && <tr><td>{tt("Handschalter")}</td><td className="r tnum b">{stueck(s.handschalter)}</td><td /></tr>}
                {s.handschalter > 0 && <tr><td>{tt("Sicherungsposten mit Handschalter (ZFS)")}</td><td className="r tnum b">{stueck(s.handschalter)}</td><td className="fns">{tt("je Einschaltstelle ein Posten")}</td></tr>}
                {b.einschaltArt === "technisch" && <tr><td>{tt("Zugdetektoren")}</td><td className="r tnum b">{stueck(s.detektoren)}</td><td className="fns">{s.detektor || tt("Zugdetektor nicht gewählt")}</td></tr>}
                {s.sender > 0 && <tr><td>{tt("Sender")}</td><td className="r tnum b">{stueck(s.sender)}</td><td /></tr>}
                {s.ausschaltstellen.anzahl > 0 && <tr><td>{tt("Ausschaltstellen")}</td><td className="r tnum b">{stueck(s.ausschaltstellen.anzahl)}</td><td /></tr>}
                {s.repeater != null && s.repeater > 0 && <tr><td>{tt("Repeater")}</td><td className="r tnum b">{stueck(s.repeater)}</td><td /></tr>}
                {s.kabel && <tr><td>{tt("Kabel [m]")}</td><td className="r tnum b">{stueck(s.kabel.gesamtM ?? s.kabel.ketteM)}</td><td className="fns">{tt("geometrische Länge, ohne Reserve")}</td></tr>}
              </tbody></table></div>}
          </div>); })}

        {profil && profil.hersteller && <div className="table-scroll" data-anker="projektierung-system-grenzen"><table className="tbl"><thead><tr>
          <th>{tt("Grenze des Systems")}</th><th className="r">{tt("Wert")}</th><th>{tt("Quelle")}</th></tr></thead>
          <tbody>
            {belegt.map((k) => <tr key={k}><td>{tt(GRENZE_WORT[k])}</td><td className="r tnum b">{String(profil.grenzen[k].wert).replace(".", ",")} {profil.grenzen[k].einheit}</td><td className="fns">{quelleText(profil.grenzen[k])}</td></tr>)}
            {offen.map((k) => <tr key={k}><td>{tt(GRENZE_WORT[k])}</td><td className="r tnum">—</td><td className="fns">{tt("keine öffentliche Quelle, siehe Betriebsanleitung")}</td></tr>)}
          </tbody></table></div>}

        {plan.kettenAusschaltung && plan.kettenAusschaltung.anlage3 && <div data-anker="projektierung-ketten">
          <div className="hint"><b>{tt("Ausschaltung einzelner ATWS-Ketten (Abschnitt 2.12)")}</b><div className="fns">{plan.kettenAusschaltung.text}</div>
            {tt("Anlage 3 (Einweisung in die Abschaltung von ATWS-Ketten) ist beizufügen.")}</div>
          <label>{tt("Abschnitt 3.6: Kennzeichnung der Warnbereichsgrenzen")}{" "}
            <TextFeld anker="projektierung-ketten-kennzeichnung" wert={optionen.kennzeichnung36} gesperrt={gesperrt} onWert={(v) => setzen("kennzeichnung36", v)} /></label>
        </div>}
      </div>
    </section>
  );
}
