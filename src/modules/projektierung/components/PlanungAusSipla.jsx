// ============================================================
//  PROJEKTIERUNG · « PLANUNG AUS DEM SICHERUNGSPLAN »
//
//  Ordre du propriétaire, 16.11.2026 : « chaque planification commence par le
//  SiPla. Et il doit y avoir un système qui contrôle si la planification faite
//  par le planificateur respecte les conditions du SiPla. »
//
//  En tête de l'onglet Einsatz → Wochenplan du dossier :
//    ① les Sollvorgaben tirées du plan (Gültigkeit, Arbeitszeit 1.4, Ort /
//       Gleis / km, Betra, Personal je Schicht avec sa qualification,
//       Material je Schicht) ;
//    ② le geste « Schicht im Wochenplan anlegen » : un Kasten de la maison,
//       pré-rempli du plan, SANS personne (wochenplan.js `schichtAusPlan`),
//       écrit par `updateWeek` (le chemin de la maison) ;
//    ③ le contrôle d'ensemble : chaque Schicht qui cite le plan, son verdict
//       (dépliable), les compteurs, et le lien qui l'ouvre dans le Wochenplan.
//  L'écran ne calcule rien : planKontrolle.js.
// ============================================================
import { kmDreistellig } from "../schema.js";
import { kmDreistelligAn } from "../schalter.js";
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { Zeichen } from "./Zeichen.jsx";
import { C } from "../../../styles.js";
import { berlinTag } from "../../../lib/dates.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { planKontrolle } from "../planKontrolle.js";
import { schichtAusPlan } from "../wochenplan.js";
import { schichtenSerieAn } from "../schalter.js";
import { nachAntwort } from "../wochenplanAntwort1224.js"; import { WARTET_TEXT } from "../../../lib/ehrlicheRueckmeldung.js";
import SchichtenSerie from "./SchichtenSerie.jsx";
import { kontrolleSatz } from "../hinweisTextKontrolle.js";
import { ROLLE_WORT, datumDe } from "../hinweisTextWochenplan.js";
import { KontrolleBlock } from "./SchichtProjektierung.jsx"; import { pontEnde } from "../../../lib/vernetzung/pontHoerer.js";   // LOT 60 (vernetzung:pont_1218)

const ZUSTAND_WORT = { entwurf: "Entwurf", zur_pruefung: "zur Planprüfung", geprueft: "geprüft", exportiert: "exportiert" };
const URTEIL_CHIP = { entspricht: "kf-chip gruen", abweichung: "kf-chip orange", offen: "kf-chip grau" };
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const anzahlText = (r) => (r.anzahl == null ? tt("offen") : `${r.mindestens ? `${tt("mindestens")} ` : ""}${r.anzahl}${r.offen ? " + ?" : ""}`);
const zahl = (x) => String(x).replace(".", ",");

/** Le premier jour où une Schicht peut naître : aujourd'hui, mais pas avant l'entrée en vigueur. */
function ersterTag(geltung, heute) {
  if (!geltung) return heute || "";
  if (heute && heute > geltung.bis) return "";
  return heute && heute > geltung.von ? heute : geltung.von;
}

export function PlanungAusSipla({ dossier, plan, haus, data, toast, oeffneZiel, qualis, heute, updateWeek, drole, akteur, beispiel = false, quellen = null, vorgaben = true, mehr = null }) {
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  const tag = heute || berlinTag(new Date());
  const k = useMemo(() => (dossier && plan ? planKontrolle({ dossier, plan, weeks: weeks || [], heute: tag, qualis: Array.isArray(qualis) ? qualis : null, stammdaten: data && data.stammdaten, haus }) : null),
    [dossier, plan, weeks, tag, qualis, data, haus]);
  const soll = k && k.soll;
  const [datum, setDatum] = useState(() => ersterTag(soll && soll.geltung, tag));
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  if (!dossier || !plan || !k || !soll) return null;

  const darf = typeof updateWeek === "function" && darfSchreiben("plan", drole, schreibRechteAktuell());
  const anlegen = () => {
    if (laeuft) return;
    const r = schichtAusPlan({ soll, datum, heute: tag, weeks: weeks || [], darf, beispiel, akteur: akteur && akteur.name ? akteur.name : akteur });
    if (r.fehler) { setMeldung({ code: r.fehler, fehler: true }); return; }
    setLaeuft(true);
    updateWeek(r.weekTag, r.mutator);
    // Le même trait au journal que le « + » du Wochenplan (App.jsx, kastenAngelegt), avec sa source.
    const woche = (weeks || []).find((w) => w && w.tag === r.weekTag);
    const block = woche && Array.isArray(woche.blocks) ? woche.blocks.length : 0;
    nachAntwort(updateWeek, { toast, text: tt(kontrolleSatz({ code: "anlegen_ok" })), dann: (art) => {   // P1 24.12 : après la réponse du serveur
    setLaeuft(false); if (art === "nein") { setMeldung(null); return; }
    logEreignis({ domaene: "plan", aktion: "kasten_angelegt", ref: r.weekTag, vorher: null, nachher: `Kasten ${block + 1}`,
      details: { woche: r.weekTag, block, tag: r.tag, quelle: "projektierung", sipla: soll.nummer } }).catch(() => {}); pontEnde("D2.projektierung.schichtAusPlan", `${r.weekTag}:${block}`);   // LOT 60 : le pont (clé AUS : rien)
    setMeldung(art === "wartet" ? { wartet: true } : { code: "anlegen_ok", uhrzeitOffen: !r.uhrzeit, datum: r.datum });
    } });
  };
  const g = soll.geltung;
  const z = k.zaehler;

  const n = k.schichten.length;
  const lage = !weeks ? "ohne" : !n ? "leer" : z.abweichungen ? "abweichung" : z.offen ? "offen" : "entspricht";
  const satz = lage === "ohne" ? tt("Der Wochenplan ist noch nicht geladen, die Schichten wurden nicht geprüft.")
    : lage === "leer" ? tt("Noch nennt keine Schicht im Wochenplan diesen Sicherungsplan.")
      : lage === "abweichung" ? `${z.abweichungen} ${tt("von")} ${n} ${tt(n === 1 ? "Schicht" : "Schichten")} ${tt(z.abweichungen === 1 ? "weicht vom Sicherungsplan ab." : "weichen vom Sicherungsplan ab.")}`
        : lage === "offen" ? `${z.offen} ${tt("von")} ${n} ${tt(n === 1 ? "Schicht" : "Schichten")}: ${tt("Kontrolle noch offen.")}`
          : n === 1 ? tt("Die Schicht entspricht dem Sicherungsplan.") : `${tt("Alle")} ${n} ${tt("Schichten entsprechen dem Sicherungsplan.")}`;
  // Le constat « aucune Schicht » est déjà la phrase de tête : on ne le répète pas en dessous.
  const hinweise = k.hinweise.filter((h) => !(lage === "leer" && h.code === "keine_schicht_im_wochenplan"));

  return (
    <section className="sec" data-anker="projektierung-planung-aus-sipla">
      <div className="sec-h"><span className="sec-n">📋</span><span className="sec-t">{tt("WOCHENPLAN · KONTROLLE DER PLANUNG")} · {soll.nummer}</span></div>
      <div className="sec-b">
        <div className="pj-urteil" data-anker="projektierung-planung-urteil" data-urteil={lage}>
          <div className="pj-urteil-text">
            <div className="pj-urteil-satz">{satz}</div>
            <div className="pj-urteil-unter">{tt("Jede Planung beginnt mit dem Sicherungsplan. Geprüft wird jede Schicht, die ihn nennt: Gültigkeit, Arbeitszeit, Ort und Kilometer, Betra, Personal mit Nachweis, Material.")}</div>
          </div>
          {n > 0 && <div className="kpis" data-anker="projektierung-planung-kontrolle-zaehler">
          <div className="kpi"><div className="ka" style={{ background: C.green }} /><div className="kpi-row"><div className="kv">{z.entsprechen}</div></div><div className="kl">{tt("entsprechen dem Sicherungsplan")}</div></div>
          <div className="kpi"><div className="ka" style={{ background: z.abweichungen ? C.amber : C.green }} /><div className="kpi-row"><div className="kv">{z.abweichungen}</div></div><div className="kl">{tt("mit Abweichungen")}</div></div>
          <div className="kpi"><div className="ka" style={{ background: C.blue }} /><div className="kpi-row"><div className="kv">{z.offen}</div></div><div className="kl">{tt("Kontrolle offen")}</div></div>
        </div>}
        </div>
        {hinweise.map((h) => <div key={h.code} className="hint" data-anker={`projektierung-planung-hinweis-${h.code}`}>{tt(kontrolleSatz(h))}</div>)}

        <div className="pj-schichten" data-anker="projektierung-planung-kontrolle-liste">
          {k.schichten.map((s) => (
            <details key={s.schluessel} className="pj-schicht" data-anker="projektierung-planung-kontrolle-schicht" data-urteil={s.urteil}>
              <summary>
                <b className="tnum">{TAGE[s.tag]} {datumDe(s.datum)}</b>{" "}<span className="tnum">{s.uhrzeit || "—"}</span>{" "}<span className="pj-schicht-ort">{s.baustelle}</span>{" "}
                <span className={s.vergangen && s.urteil === "entspricht" ? "kf-chip grau" : URTEIL_CHIP[s.urteil] || "kf-chip grau"}>{tt(s.entfaellt ? "entfällt" : s.vergangen ? `vergangen · ${s.urteil === "abweichung" ? "Abweichung" : s.urteil === "entspricht" ? "Personal und Material nicht mehr geprüft" : "offen"}` : s.urteil === "abweichung" ? `${s.zaehler.abweichungen} ${s.zaehler.abweichungen === 1 ? "Abweichung" : "Abweichungen"}` : s.urteil === "entspricht" ? "entspricht" : "offen")}</span>
                {oeffneZiel && s.ziel && <>{" "}<button type="button" className="pj-knopf klein no-print" data-anker="projektierung-planung-schicht-oeffnen" onClick={(e) => { e.preventDefault(); oeffneZiel(s.ziel); }}>{tt("Schicht öffnen")}</button></>}
              </summary>
              <KontrolleBlock kontrolle={s} mitOk={false} />
            </details>))}
        </div>
        <div className="pj-anlegen no-print" data-anker="projektierung-planung-anlegen">
          <label className="pj-anlegen-datum">{tt("Neue Schicht aus dem Sicherungsplan")}
            <DatumFeld className="inp" value={datum} min={g ? g.von : undefined} max={g ? g.bis : undefined} onChange={(e) => { setDatum(e.target.value); setMeldung(null); }} /></label>
          <div>
            <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-planung-anlegen-knopf" disabled={laeuft || !darf || beispiel} title={beispiel ? tt(kontrolleSatz({ code: "anlegen_beispiel" })) : !darf ? tt(kontrolleSatz({ code: "anlegen_kein_recht" })) : laeuft ? tt("Die Schicht wird gerade angelegt.") : ""} onClick={anlegen}><Zeichen art="plus" />{tt("Schicht im Wochenplan anlegen")}</button>
            <div className="fns">{tt("Angelegt werden SiPla, Betra, Art der Arbeit, Unterlagen, Ort und Kilometer sowie die Uhrzeit, wenn Abschnitt 1.4 sie eindeutig nennt. Personal wird nicht gesetzt.")}</div>
            {!darf && <div className="fns">{tt(kontrolleSatz({ code: beispiel ? "anlegen_beispiel" : "anlegen_kein_recht" }))}</div>}
          </div>
        </div>
        {meldung && <div className="hint" data-anker="projektierung-planung-anlegen-meldung" data-code={meldung.code}>
          {meldung.wartet ? tt(WARTET_TEXT) : <><span className={`kf-chip ${meldung.fehler ? "orange" : "gruen"}`}>{tt(meldung.fehler ? "Nicht angelegt" : "Angelegt")}</span>{" "}{tt(kontrolleSatz({ code: meldung.code }))}</>}
          {meldung.uhrzeitOffen && <>{" "}{tt(kontrolleSatz({ code: "anlegen_uhrzeit_offen" }))}</>}</div>}
        {/* Baustein 2 (17.11.2026) : tous les jours du plan en un geste, derrière sa clé (éteinte). */}
        {schichtenSerieAn() && <SchichtenSerie stammdaten={data && data.stammdaten} dossier={dossier} soll={soll} schichten={k.schichten} weeks={weeks || []} heute={tag} darf={darf} beispiel={beispiel} akteur={akteur} updateWeek={updateWeek} toast={toast} />}

        {vorgaben && <details className="pj-klappe" data-anker="projektierung-planung-vorgaben" open={n === 0}>
          <summary>{tt("Vorgaben aus dem Sicherungsplan")}<span className="pj-klappe-unter">{tt("Gültigkeit, Arbeitszeit, Ort, Personal und Material je Schicht")}</span></summary>
          <div className="pj-zwei">
            <div className="pj-spalte">
              <div className="table-scroll" data-anker="projektierung-planung-soll"><table className="tbl"><thead><tr><th>{tt("Sollvorgabe")}</th><th>{tt("Aus dem Sicherungsplan")}</th></tr></thead>
                <tbody>
                  <tr><td className="b">{tt("Zustand der Projektierung")}</td><td><span className={`kf-chip ${soll.geprueft ? "gruen" : "orange"}`}>{tt(ZUSTAND_WORT[soll.zustand] || "Entwurf")}</span></td></tr>
                  <tr><td className="b">{tt("Gültigkeit")}</td><td>{g ? `${datumDe(g.von)}${g.vonZeit ? ` ${g.vonZeit}` : ""} – ${datumDe(g.bis)}${g.bisZeit ? ` ${g.bisZeit}` : ""}` : tt("nicht lesbar")}</td></tr>
                  <tr><td className="b">{tt("Arbeitszeit (Abschnitt 1.4)")}</td><td>{soll.arbeitszeit.fenster.length ? soll.arbeitszeit.fenster.join(" · ") : soll.arbeitszeit.unlesbar.length ? `${tt("nicht lesbar")}: ${soll.arbeitszeit.unlesbar.join(" · ")}` : tt("nicht angegeben")}</td></tr>
                  <tr><td className="b">{tt("Ort, Gleis, Kilometer")}</td><td>{(kmDreistelligAn() ? kmDreistellig(soll.ort.adresse) : soll.ort.adresse) || tt("nicht angegeben")}</td></tr>
                  <tr><td className="b">{tt("Betra")}</td><td>{soll.betra || tt("im Sicherungsplan nicht genannt")}</td></tr>
                </tbody></table></div>
              <div className="table-scroll" data-anker="projektierung-planung-personal"><table className="tbl"><thead><tr><th>{tt("Personal je Schicht")}</th><th className="r">{tt("Anzahl")}</th><th>{tt("Geforderte Qualifikation")}</th></tr></thead>
                <tbody>{soll.personal.length ? soll.personal.map((r) => (
                  <tr key={r.rolle}><td className="b">{tt(ROLLE_WORT[r.rolle] || r.rolle)}{quellen && quellen[r.rolle] ? <div className="fns">{quellen[r.rolle]}</div> : null}</td><td className="r tnum">{anzahlText(r)}</td><td>{r.qualifikation}</td></tr>))
                  : <tr><td colSpan={3}>{tt(kontrolleSatz({ code: "kein_personal_aus_plan" }))}</td></tr>}</tbody></table></div>
            </div>
            <div className="pj-spalte">
              <div className="table-scroll" data-anker="projektierung-planung-material"><table className="tbl"><thead><tr><th>{tt("Material je Schicht")}</th><th className="r">{tt("Menge")}</th></tr></thead>
                <tbody>{soll.material.length ? soll.material.map((p) => (
                  <tr key={p.schluessel}><td className="b">{p.bezeichnung}</td><td className="r tnum">{p.menge == null ? tt("offen") : `${zahl(p.menge)} ${p.einheit}`}</td></tr>))
                  : <tr><td colSpan={2}>{tt(kontrolleSatz({ code: "material_kein_soll" }))}</td></tr>}</tbody></table></div>
            </div>
          </div>
        </details>}
        {mehr ? <div className="no-print" data-anker="projektierung-planung-mehr">{mehr}</div> : null}
      </div>
    </section>
  );
}

export default PlanungAusSipla;
