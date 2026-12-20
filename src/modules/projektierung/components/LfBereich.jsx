// ============================================================
//  PROJEKTIERUNG · L'ÉCRAN DE LA LF-SIGNALISIERUNG
//
//  Ordre du propriétaire (16.11.2026) : la Lf-Signalisierung complète —
//  plusieurs Langsamfahrstellen, plusieurs voies, tous les cas particuliers,
//  le dessin et la feuille.
//
//  L'écran ne calcule rien : il saisit les zones telles que la Betra ou la
//  La les donne, appelle `lfPlanen()`, et montre ce qui en sort — le tableau
//  des signaux et des aimants, les alertes, le schéma à l'échelle, la liste
//  de matériel — puis sort la feuille PDF en ENTWURF.
//
//  Deux montages, UN formulaire (`LfFormular`, tenu de l'extérieur) :
//    · `LfBereich` (ici, export par défaut) : l'outil libre, sans dossier —
//      rien n'est stocké, ce qui est saisi vit le temps de l'écran ;
//    · `LfAbschnitt` (LfAbschnitt.jsx) : la même saisie dans un dossier, rangée
//      dans `optionen.lf`.
//  Le cœur de calcul est le même pour les deux : `lfEingabePlanen()`
//  (lfAusPlan.js). Rien n'est
//  deviné : le Bremsweg de la ligne se saisit, les aimants ne se calculent
//  que si la Betra les demande, et une alerte bloquante retient la feuille.
//
//  Les désignations des signaux et des aimants sont celles du Signalbuch et
//  de la Ril 483 (`blattLfWortlaut.js`) : mots du métier, les mêmes sur
//  l'écran et sur la feuille. Tout le reste passe par `tt()`.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { pdfZeigen } from "../ergebnis.js";   // MOBIL-B : la porte de sortie commune
import { LF_BREMSWEG_UEBLICH, LF_PARAMETER, LF_QUELLE_BREMSWEG, lfZeilen } from "../lfSignalisierung.js";
import { LF_MAGNET_WAHL, lfCode, lfEingabePlanen, lfGewicht, lfLeereEingabe, lfLeereStelle, lfZahlOderLeer } from "../lfAusPlan.js";
import { kennzifferText, lfSchema, lfGleise } from "../lfSchema.js";
import { lfMaterialZeilen } from "../blattLfPlan.js";
import { blattLfPdf } from "../blattLf.js";
import { LF_SIGNAL, LF_SIGNAL_KURZ, lfMagnetName } from "../blattLfWortlaut.js";
import { HINWEIS_TEXT, hinweisText } from "../hinweisText.js";
import { kmText } from "../schema.js";
import { STATUS_VOLLSTAENDIG } from "../ausgabeStatus.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const KOPF_FELDER = [["strecke", "Strecke"], ["betriebsstelle", "Betriebsstelle oder Abschnitt"], ["betraNr", "Betra Nr."], ["gueltigVom", "Gültig vom"], ["gueltigBis", "Gültig bis"]];
const ZAHL_FELDER = [["kmVon", "Beginn [km]"], ["kmBis", "Ende [km]"], ["vKmh", "Geschwindigkeit [km/h]"], ["vGegen", "abweichend in Richtung fallender Kilometer [km/h]"],
  ["vStrecke", "Streckengeschwindigkeit, wenn bekannt [km/h]"],
  ["bremswegM", "Bremsweg dieser Strecke, wenn abweichend [m]"], ["lfAbstandM", "Abstand Lf 1 vor Lf 2, wenn vom EIU zugelassen [m]"]];
const LISTEN_FELDER = [["verzweigungen", "Strecken- oder Fahrwegverzweigungen [km]"], ["zusatz", "Halteplatz oder letzte Weiche: zweite Signale [km]"], ["hauptsignale", "Hauptsignale [km]"]];
const WAHL_FELDER = [["richtung", "Fahrtrichtung"], ["art", "Signalisierung"], ["streckenart", "Strecke"], ["ort", "Lage"], ["gewoehnlicheRichtung", "Gewöhnliche Fahrtrichtung"], ["richtungspfeil", "Richtungspfeil"]];
const WAHL_WORTE = {
  richtung: [["beide", "beide Fahrtrichtungen"], ["steigend", "nur in Richtung steigender Kilometer"], ["fallend", "nur in Richtung fallender Kilometer"]],
  art: [["regel", "Lf 1 und Lf 2"], ["lfbeginn", "Lf 1/2 im Bahnhofsgleis (Bereich DV 301)"]],
  streckenart: [["offen", "nicht angegeben"], ["eingleisig", "eingleisig"], ["zweigleisig", "zweigleisig"]],
  ort: [["offen", "nicht angegeben"], ["strecke", "freie Strecke"], ["bahnhof", "Bahnhof"]],
  gewoehnlicheRichtung: [["offen", "nicht angegeben"], ["steigend", "in Richtung steigender Kilometer"], ["fallend", "in Richtung fallender Kilometer"]],
  richtungspfeil: [["offen", "nur nach Lage der Verzweigung"], ["lfeins", "am Lf 1"], ["lfeinszwei", "am Lf 1 und am Lf 2"]],
};
const HAKEN_FELDER = [["bue", "Lf 3 mit Tafel BÜ"], ["anzeigefuehrung", "Abschnitt mit LZB oder ETCS"], ["pzbRegel", "Gleismagnete nach Ril 483.0101A01 berechnen"], ["etcsAusfahrt", "Fahrweg verlässt einen ETCS-Level-2-Bereich"]];
const BEZUG_WAHL = [["lfeins", "Lf 1"], ["lfzwei", "Lf 2"], ["lfdrei", "Lf 3"]];
const RICHTUNG_KURZ = [["steigend", "km steigend"], ["fallend", "km fallend"]];
const SEITE_WORT = [["rechts", "rechts"], ["links", "links"]];
// Les mots d'une ligne du tableau, par code ramené à ses lettres.
const MERKMAL_WORT = [["ohnelichter", "ohne gelbe Lichter"], ["richtungspfeil", "mit Richtungspfeil"], ["bue", "mit Tafel BÜ"], ["wiederholung", "zweites Signal Lf 1"],
  ["innen", "innerhalb der Langsamfahrstelle"], ["unmittelbar", "unmittelbar vor dem Lf 2"], ["hinterlf", "hinter dem Lf 2 der ersten Langsamfahrstelle"],
  ["betra", "laut Betra"], ["ril", "nach Ril 483.0101A01"]];
const ART_WORT = [["sperrend", "muss korrigiert werden"], ["zuquittieren", "bitte prüfen"], ["info", "zur Kenntnis"]];
const REGEL_WORT = [["lfBremswegM", "Bremsweg der Strecke [m]"], ["lfBremswegMaxHauptbahnM", "Größter Bremsweg auf Hauptbahnen [m]"], ["lfBremswegMaxNebenbahnM", "Größter Bremsweg auf Nebenbahnen [m]"],
  ["pzbGmAmSignalToleranzM", "Gleismagnet am Signal: zulässige Abweichung [m]"], ["pzbGmFuenfhundertAbstandM", "GM 500 Hz: Abstand vor dem Signal [m]"], ["pzbGmFuenfhundertBezug", "GM 500 Hz: Bezugssignal"]];
const REGEL_SCHLUESSEL = { pzbGmFuenfhundertAbstandM: "pzbGm500AbstandM", pzbGmFuenfhundertBezug: "pzbGm500Bezug" };

const wort = (paare, k) => { const p = paare.find(([s]) => s === k); return p ? tt(p[1]) : ""; };
const buchstaben = (code) => String(code).replace(/[^a-z]/g, "");
const FARBE = { gelb: "#FFD633", weiss: "#FFFFFF" };
const KACHEL = { blau: "#0D4DB3", gruen: "#1E8E5A", rot: "#C0182B", gelb: "#D98A00" };

/** Le schéma à l'échelle : les positions de `lfSchema()`, tracées en SVG. */
function Schema({ plan, absteigend, anker }) {
  const gleise = lfGleise(plan);
  const breite = 760;
  const hoehe = 44 + Math.max(1, gleise.length) * 112;
  const bild = lfSchema(plan, { x: 0, y: 0, w: breite, h: hoehe }, { absteigend });
  if (bild.fehler) return <div className="hint">{tt("Ohne Kilometerangaben gibt es kein Schema.")}</div>;
  return (
    <div className="table-scroll" data-anker={`${anker}-schema`}>
      <svg viewBox={`0 0 ${breite} ${hoehe}`} width="100%" role="img" aria-label={tt("Schema der Lf-Signalisierung, km-Achse maßstäblich")}>
        {bild.marken.map((m) => <line key={`r${m.km}`} x1={m.x} y1={4} x2={m.x} y2={bild.achse.y - 4} stroke="currentColor" strokeWidth="0.4" strokeDasharray="4 3" opacity="0.45" />)}
        {bild.bahnen.map((b) => <g key={b.name}>
          <line x1={b.x0} y1={b.y - 1.6} x2={b.x1} y2={b.y - 1.6} stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
          <line x1={b.x0} y1={b.y + 1.6} x2={b.x1} y2={b.y + 1.6} stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
          <text x={b.nameX} y={b.y + 3} fontSize="9" fontWeight="700" fill="currentColor">{b.name === "" ? tt("ohne Gleis") : `${tt("Gleis")} ${b.name}`}</text></g>)}
        {bild.zonen.map((z, i) => <g key={`z${i}`}>
          <line x1={z.x0} y1={z.y} x2={Math.max(z.x1, z.x0 + 1)} y2={z.y} stroke="#C0182B" strokeWidth={z.verlaengert ? 3 : 7} strokeOpacity={z.verlaengert ? 0.9 : 0.55} strokeLinecap="butt" strokeDasharray={z.verlaengert ? "5 3" : undefined} />
          {z.text && <text x={(z.x0 + z.x1) / 2} y={z.y - 5} fontSize="8" fontWeight="700" textAnchor="middle" fill="#C0182B">{z.text}</text>}</g>)}
        {bild.magnete.map((m, i) => <g key={`m${i}`}>
          <rect x={m.x - 7} y={m.unten ? m.y : m.y - 8} width="14" height="8" rx="1.5" fill="#0D4DB3" stroke="#000" strokeWidth="0.5" />
          <text x={m.x} y={(m.unten ? m.y : m.y - 8) + 6.4} fontSize="6" fontWeight="700" textAnchor="middle" fill="#FFF">{m.kurz}</text></g>)}
        {bild.signale.map((s, i) => <g key={`s${i}`}>
          <line x1={s.x} y1={s.yGleis} x2={s.x} y2={s.y} stroke="currentColor" strokeWidth="0.6" />
          {s.form === "dreieck"
            ? <polygon points={`${s.x - 8},${s.y - 6.5} ${s.x + 8},${s.y - 6.5} ${s.x},${s.y + 7.5}`} fill={FARBE[s.farbe]} stroke="#000" strokeWidth="0.8" strokeLinejoin="round" strokeDasharray={s.ohneLichter ? "2 1.5" : undefined} />
            : <rect x={s.x - 5.5} y={s.y - 7} width="11" height="14" rx="1" fill={FARBE[s.farbe]} stroke="#000" strokeWidth="0.8" />}
          <text x={s.x} y={s.y + (s.form === "dreieck" ? 0.5 : 2.8)} fontSize={s.zeichen.length > 1 ? 6 : 7.5} fontWeight="700" textAnchor="middle" fill="#000">{s.zeichen}</text>
          <text x={s.x + (s.nachRechts ? -12 : 12)} y={s.y + 2.5} fontSize="7" textAnchor="middle" fill="currentColor" opacity="0.7">{s.nachRechts ? "→" : "←"}</text>
          <title>{`${LF_SIGNAL[s.signal]} · km ${kmText(s.km)}`}</title></g>)}
        <line x1={bild.achse.x0} y1={bild.achse.y} x2={bild.achse.x1} y2={bild.achse.y} stroke="currentColor" strokeWidth="1" />
        {bild.marken.map((m) => <g key={`a${m.km}`}>
          <line x1={m.x} y1={bild.achse.y - 3} x2={m.x} y2={bild.achse.y + 3} stroke="currentColor" strokeWidth="0.8" />
          {m.label && <text x={m.x} y={bild.achse.y + 13} fontSize="8" textAnchor="middle" fill="currentColor">{m.label}</text>}</g>)}
      </svg>
      <div className="fns">{tt("Draufsicht, km-Achse maßstäblich. Dreieck: Lf 1 mit Kennziffer, A: Lf 2, E: Lf 3, blaues Feld: Gleismagnet. Ein Signal steht auf der Seite des Gleises, auf der es gezeichnet ist.")}</div>
    </div>
  );
}

/**
 * Le formulaire commun, tenu de l'extérieur.
 * @param {object}   p
 * @param {object}   p.wert     la saisie (`lfLeereEingabe()`)
 * @param {Function} p.onWert   (saisie neuve, sofort) — `sofort` : un choix ou un bouton, pas une frappe
 * @param {boolean}  [p.nurLesen]
 * @param {string}   [p.anker]  préfixe des ancres (deux formulaires sur une même page)
 * @param {string}   [p.titel]  le titre de la première section
 * @param {Function} [p.toast]  le message court de l'app
 * @param {string}   [p.firma]  la firme imprimée dans la case Planer de la feuille
 */
export function LfFormular({ wert, onWert, nurLesen, anker = "projektierung-lf", titel, toast, firma }) {
  const eingabe = wert || lfLeereEingabe();
  const { kopf, bremsweg, bezug, absteigend, bemerkung } = eingabe;
  const zeilen = eingabe.stellen || [];
  const aendern = (teil, sofort) => { if (!nurLesen && onWert) onWert({ ...eingabe, ...teil }, sofort === true); };
  const hinzufuegen = () => aendern({ stellen: [...zeilen, lfLeereStelle(zeilen.reduce((max, z) => Math.max(max, Number(z.id) || 0), 0) + 1)] }, true);
  const setze = (id, feld, v, sofort) => aendern({ stellen: zeilen.map((z) => (z.id === id ? { ...z, [feld]: v } : z)) }, sofort);
  const magnetSetze = (id, i, feld, v, sofort) => aendern({ stellen: zeilen.map((z) => (z.id === id ? { ...z, magnete: z.magnete.map((m, k) => (k === i ? { ...m, [feld]: v } : m)) } : z)) }, sofort);

  const { plan, gefuellt, hinweise, sperrend } = useMemo(() => lfEingabePlanen(eingabe), [eingabe]);
  const tabelle = useMemo(() => lfZeilen(plan), [plan]);
  const material = useMemo(() => lfMaterialZeilen(plan.material), [plan]);
  const nummer = (index) => (gefuellt[index] ? zeilen.indexOf(gefuellt[index]) + 1 : index + 1);
  const regelWerte = { lfBremswegM: lfZahlOderLeer(bremsweg), ...Object.fromEntries(Object.entries(LF_PARAMETER).map(([k, p]) => [k, p.wert])), pzbGm500Bezug: lfCode(bezug) };
  const zuPruefen = hinweise.length - sperrend;

  async function blattOeffnen() {
    try {
      const pdfLib = await import("pdf-lib");
      const { bytes, ueberlaeufe } = await blattLfPdf(pdfLib, plan, { status: sperrend > 0 ? "entwurf" : STATUS_VOLLSTAENDIG, kopf, absteigend: absteigend === true, bemerkung, planer: firma ? { firma } : undefined });
      if (ueberlaeufe.length) toast && toast(tt("Ein Text ist zu lang für sein Feld und wurde auf dem Blatt gekürzt."));
      pdfZeigen(bytes, "Blatt-LF.pdf");   // MOBIL-B : la porte de sortie commune (lib/dateiAusgabe.js) — plus de window.open après un await
    } catch {
      toast && toast(tt("Das Blatt konnte nicht erstellt werden."));
    }
  }

  const bezugText = (h) => [
    h.stelle != null ? `${tt("Langsamfahrstelle")} ${nummer(h.stelle)}` : null, h.gleis ? `${tt("Gleis")} ${h.gleis}` : null,
    h.richtung ? wort(RICHTUNG_KURZ, h.richtung) : null, h.km != null ? `km ${kmText(h.km)}` : null, h.meter != null ? `${h.meter} m` : null, h.name || null, h.parameter || null,
  ].filter(Boolean).join(" · ");
  const zusatzText = (z) => [
    z.typ === "magnet" && z.bezug ? `${z.versatzM ? `${Math.abs(z.versatzM)} m ${z.versatzM < 0 ? tt("vor") : tt("hinter")}` : tt("am")} ${LF_SIGNAL_KURZ[z.bezug]}` : null,
    z.pruefKmh != null ? `${tt("Prüfgeschwindigkeit")} ${z.pruefKmh} km/h` : null,
    ...z.merkmale.map((m) => wort(MERKMAL_WORT, buchstaben(m))),
  ].filter(Boolean).join(" · ");

  const aus = nurLesen === true;
  return (
    <div data-anker={anker}>
      <section className="sec" data-anker={`${anker}-kopf`}>
        <div className="sec-h"><span className="sec-n">🔻</span><span className="sec-t">{titel || tt("LF-SIGNALISIERUNG · ANGABEN AUS DER BETRA")}</span></div>
        <div className="sec-b">
          <div className="kpis" data-anker={`${anker}-kennzahlen`}>
            <div className="kpi"><div className="ka" style={{ background: KACHEL.blau }} />
              <div className="kpi-row"><div className="kv">{gefuellt.length}</div></div><div className="kl">{tt("Langsamfahrstellen")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: KACHEL.gelb }} />
              <div className="kpi-row"><div className="kv">{plan.signale.length}</div></div><div className="kl">{tt("Signale")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: KACHEL.blau }} />
              <div className="kpi-row"><div className="kv">{plan.magnete.length}</div></div><div className="kl">{tt("Gleismagnete")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: sperrend ? KACHEL.rot : zuPruefen ? KACHEL.gelb : KACHEL.gruen }} />
              <div className="kpi-row"><div className="kv">{sperrend ? sperrend : zuPruefen}</div></div>
              <div className="kl">{sperrend ? tt("Hinweise, die korrigiert werden müssen") : tt("Hinweise zu prüfen")}</div></div>
          </div>
          <div className="hint">{tt("Die Langsamfahrstellen stehen in der Betra oder in der La. Der Bremsweg der Strecke steht in den örtlichen Zusätzen und wird nie geraten.")}</div>
          <div className="no-print fgrid">
            {KOPF_FELDER.map(([k, w]) => <label key={k}>{tt(w)}{" "}<input className="inp" data-anker={`${anker}-kopf-${k}`} disabled={aus} value={kopf[k] ?? ""} onChange={(e) => aendern({ kopf: { ...kopf, [k]: e.target.value } })} />{" "}</label>)}
            <label>{tt("Bremsweg der Strecke [m]")}{" "}<input className="inp num" inputMode="decimal" data-anker={`${anker}-bremsweg`} disabled={aus} value={bremsweg ?? ""} onChange={(e) => aendern({ bremsweg: e.target.value })} />{" "}</label>
            <label><input type="checkbox" data-anker={`${anker}-absteigend`} disabled={aus} checked={absteigend === true} onChange={(e) => aendern({ absteigend: e.target.checked }, true)} />{" "}{tt("Im Schema fallen die Kilometer von links nach rechts")}</label>
          </div>
          {!aus && <div className="no-print fns" data-anker={`${anker}-bremsweg-wahl`}>{tt("Häufige Bremswege, der Wert der Strecke steht in den örtlichen Zusätzen:")}{" "}
            {LF_BREMSWEG_UEBLICH.map((m) => <button key={m} className="linkbtn" data-anker={`${anker}-bremsweg-${m}`} onClick={() => aendern({ bremsweg: String(m) }, true)}>{`${m} m`}</button>)}</div>}
        </div>
      </section>

      <section className="sec" data-anker={`${anker}-stellen`}>
        <div className="sec-h"><span className="sec-n">📍</span><span className="sec-t">{tt("LANGSAMFAHRSTELLEN")} ({zeilen.length})</span>
          {!aus && <div className="sec-act no-print"><button className="btn-dark" data-anker={`${anker}-neu`} onClick={hinzufuegen}>{tt("Langsamfahrstelle hinzufügen")}</button></div>}</div>
        <div className="sec-b">
          {zeilen.map((z, n) => (
            <div key={z.id} className="hint" data-anker={`${anker}-stelle-${n + 1}`}>
              <div><b>{tt("Langsamfahrstelle")} {n + 1}</b>{" "}
                {zeilen.length > 1 && !aus && <button className="linkbtn no-print" data-anker={`${anker}-entfernen-${n + 1}`} onClick={() => aendern({ stellen: zeilen.filter((x) => x.id !== z.id) }, true)}>{tt("Entfernen")}</button>}</div>
              <div className="fgrid">
              <label>{tt("Gleis")}{" "}<input className="inp" data-anker={`${anker}-gleis-${n + 1}`} disabled={aus} value={z.gleis ?? ""} onChange={(e) => setze(z.id, "gleis", e.target.value)} />{" "}</label>
              {ZAHL_FELDER.map(([k, w]) => <label key={k}>{tt(w)}{" "}<input className="inp num" inputMode="decimal" data-anker={`${anker}-${k}-${n + 1}`} disabled={aus} value={z[k] ?? ""} onChange={(e) => setze(z.id, k, e.target.value)} />{" "}</label>)}
              {WAHL_FELDER.map(([k, w]) => <label key={k}>{tt(w)}{" "}<JosanWahl className="inp" data-anker={`${anker}-${k}-${n + 1}`} disabled={aus} value={z[k]} onChange={(e) => setze(z.id, k, e.target.value, true)}>
                {WAHL_WORTE[k].map(([wahl, text]) => <option key={wahl} value={wahl}>{tt(text)}</option>)}</JosanWahl>{" "}</label>)}
              {LISTEN_FELDER.map(([k, w]) => <label key={k}>{tt(w)}{" "}<input className="inp" data-anker={`${anker}-${k}-${n + 1}`} disabled={aus} value={z[k] ?? ""} placeholder="12,345; 12,900" onChange={(e) => setze(z.id, k, e.target.value)} />{" "}</label>)}
              </div>
              <div className="fgrid">
              {HAKEN_FELDER.map(([k, w]) => <label key={k}><input type="checkbox" data-anker={`${anker}-${k}-${n + 1}`} disabled={aus} checked={z[k] === true} onChange={(e) => setze(z.id, k, e.target.checked, true)} />{" "}{tt(w)}{" "}</label>)}
              </div>
              <div>
                <span className="fns">{tt("Gleismagnete, die die Betra verlangt")}</span>{" "}
                {!aus && <button className="linkbtn no-print" data-anker={`${anker}-magnet-neu-${n + 1}`} onClick={() => setze(z.id, "magnete", [...(z.magnete || []), { art: "tausend", bezug: "lfeins", versatzM: "" }], true)}>{tt("Gleismagnet hinzufügen")}</button>}
                {(z.magnete || []).map((m, i) => (
                  <div key={i} className="fgrid">
                    <JosanWahl className="inp" data-anker={`${anker}-magnet-art-${n + 1}-${i + 1}`} disabled={aus} value={m.art} onChange={(e) => magnetSetze(z.id, i, "art", e.target.value, true)}>
                      {LF_MAGNET_WAHL.map(([wahl, text]) => <option key={wahl} value={wahl}>{text}</option>)}</JosanWahl>{" "}
                    <JosanWahl className="inp" data-anker={`${anker}-magnet-bezug-${n + 1}-${i + 1}`} disabled={aus} value={m.bezug} onChange={(e) => magnetSetze(z.id, i, "bezug", e.target.value, true)}>
                      {BEZUG_WAHL.map(([wahl, text]) => <option key={wahl} value={wahl}>{text}</option>)}</JosanWahl>{" "}
                    <label>{tt("Versatz in Fahrtrichtung [m], vor dem Signal negativ")}{" "}<input className="inp num" inputMode="decimal" data-anker={`${anker}-magnet-versatz-${n + 1}-${i + 1}`} disabled={aus} value={m.versatzM ?? ""} onChange={(e) => magnetSetze(z.id, i, "versatzM", e.target.value)} /></label>{" "}
                    {!aus && <button className="linkbtn no-print" data-anker={`${anker}-magnet-entfernen-${n + 1}-${i + 1}`} onClick={() => setze(z.id, "magnete", z.magnete.filter((_, k) => k !== i), true)}>{tt("Entfernen")}</button>}
                  </div>))}
              </div>
            </div>))}
          <div className="hint">{tt("Kilometerlisten gelten für alle Fahrtrichtungen der Stelle. Gilt ein Wert nur für eine Fahrtrichtung, wird die Langsamfahrstelle je Fahrtrichtung getrennt eingegeben.")}</div>
          <div className="hint">{tt("Gleismagnete werden nur berechnet, wenn die Betra sie verlangt. Ob eine Langsamfahrstelle Gleismagnete erhält, regelt die Ril 819.1310, sie ist nicht öffentlich.")}</div>
          <div className="hint">{tt("Höhe und Abstand der Signale vom Gleis stehen in keiner öffentlichen Regel und werden hier nicht berechnet.")}</div>
          <div className="hint">{tt("Das Lf 3 steht am Ende der Langsamfahrstelle, ohne Zuschlag für die Zuglänge (Ril 301.0501). Lf 4 und Lf 5 sind ortsfeste Signale ständiger Langsamfahrstellen und werden hier nicht berechnet.")}</div>
        </div>
      </section>

      {hinweise.length > 0 && <section className="sec" data-anker={`${anker}-hinweise`}>
        <div className="sec-h"><span className="sec-n">⚠️</span><span className="sec-t">{tt("HINWEISE")} ({hinweise.length})</span></div>
        <div className="sec-b">
          {hinweise.map((h, i) => { const art = lfGewicht(h.code); return (
            <div key={`${h.code}-${i}`} className="hint" data-anker={`${anker}-hinweis-${h.code}`}>
              <span className={art === "sperrend" ? "kf-chip orange" : "kf-chip grau"}>{wort(ART_WORT, buchstaben(art))}</span>{" "}{tt(hinweisText(h))}
              {bezugText(h) && <div className="fns">{bezugText(h)}</div>}
              {/* Une alerte sans phrase reste reconnaissable à son code. */}
              {!HINWEIS_TEXT[h.code] && <div className="fns">{h.code}</div>}
            </div>); })}
          {!aus && (eingabe.planHinweise || []).length > 0 && <button className="linkbtn no-print" data-anker={`${anker}-vorbelegung-geprueft`} onClick={() => aendern({ planHinweise: undefined }, true)}>{tt("Vorbelegung aus dem Sicherungsplan geprüft")}</button>}
        </div>
      </section>}

      {tabelle.length > 0 && <section className="sec" data-anker={`${anker}-tabelle`}>
        <div className="sec-h"><span className="sec-n">🚦</span><span className="sec-t">{tt("SIGNALE UND GLEISMAGNETE")} ({tabelle.length})</span>
          <div className="sec-act no-print"><button className="btn-dark" data-anker={`${anker}-pdf`} disabled={sperrend > 0} title={sperrend > 0 ? tt("Zuerst korrigieren, was unter „muss korrigiert werden“ steht.") : ""} onClick={blattOeffnen}>{tt("Blatt als PDF")}</button></div></div>
        <div className="sec-b">
          {sperrend > 0 && <div className="hint">{tt("Das Blatt wird erst ausgegeben, wenn kein Hinweis mehr korrigiert werden muss.")}</div>}
          <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Gleis")}</th><th>{tt("Fahrtrichtung")}</th><th>{tt("Signal oder Gleismagnet")}</th><th className="r">{tt("Kennziffer")}</th>
            <th className="r">{`km`}</th><th>{tt("Seite")}</th><th>{tt("Ausführung und Bezug")}</th></tr></thead>
            <tbody>{tabelle.map((z, i) => (
              <tr key={i}><td>{z.gleis || "—"}</td><td>{wort(RICHTUNG_KURZ, z.richtung)}</td>
                <td className="b">{z.typ === "signal" ? LF_SIGNAL[z.signal] : lfMagnetName(z.art)}</td><td className="r tnum">{kennzifferText(z.kennziffer) || "—"}</td>
                <td className="r tnum b">{z.km == null ? tt("offen") : kmText(z.km)}</td>
                <td>{z.typ === "magnet" ? tt("rechte Schiene") : wort(SEITE_WORT, z.seite)}</td><td className="fns">{zusatzText(z) || "—"}</td></tr>))}
            </tbody></table></div>
          <label className="no-print">{tt("Bemerkung für das Blatt")}{" "}<input className="inp" data-anker={`${anker}-bemerkung`} disabled={aus} value={bemerkung ?? ""} onChange={(e) => aendern({ bemerkung: e.target.value })} /></label>
        </div>
      </section>}

      {tabelle.length > 0 && <section className="sec" data-anker={`${anker}-bild`}>
        <div className="sec-h"><span className="sec-n">📐</span><span className="sec-t">{tt("SCHEMA")}</span></div>
        <div className="sec-b"><Schema plan={plan} absteigend={absteigend === true} anker={anker} /></div>
      </section>}

      {material.length > 0 && <section className="sec" data-anker={`${anker}-material`}>
        <div className="sec-h"><span className="sec-n">📦</span><span className="sec-t">{tt("MATERIAL")} ({material.length})</span></div>
        <div className="sec-b"><div className="table-scroll"><table className="tbl"><thead><tr><th>{tt("Bezeichnung")}</th><th className="r">{tt("Stück")}</th></tr></thead>
          <tbody>{material.map(([name, anzahl]) => <tr key={name}><td>{name}</td><td className="r tnum b">{anzahl}</td></tr>)}</tbody></table></div></div>
      </section>}

      <section className="sec" data-anker={`${anker}-regeln`}>
        <div className="sec-h"><span className="sec-n">⚙️</span><span className="sec-t">{tt("REGELN UND QUELLEN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Zum GM 500 Hz widersprechen sich zwei Ausgaben der Ril 483.0101A01: Die Ausgabe 2025 nennt das Lf 1, die Ausgabe 2014 das Lf 2. Das Bezugssignal wird deshalb gewählt und nie vorgegeben.")}</div>
          <div className="table-scroll"><table className="tbl"><thead><tr><th>{tt("Regel")}</th><th>{tt("Wert")}</th><th>{tt("Quelle")}</th></tr></thead>
            <tbody>{REGEL_WORT.map(([k, w]) => { const schluessel = REGEL_SCHLUESSEL[k] || k; const quelle = LF_PARAMETER[schluessel] ? LF_PARAMETER[schluessel].quelle : LF_QUELLE_BREMSWEG; return (
              <tr key={k}><td>{tt(w)}</td>
                <td className="tnum">{schluessel === "pzbGm500Bezug"
                  ? <JosanWahl className="inp" data-anker={`${anker}-bezug`} disabled={aus} value={bezug || "offen"} onChange={(e) => aendern({ bezug: e.target.value }, true)}>
                    <option value="offen">{tt("noch nicht gewählt")}</option>{BEZUG_WAHL.slice(0, 2).map(([wahl, text]) => <option key={wahl} value={wahl}>{text}</option>)}</JosanWahl>
                  : (regelWerte[schluessel] ?? "—")}</td>
                <td className="fns">{quelle}</td></tr>); })}
            </tbody></table></div>
        </div>
      </section>
    </div>
  );
}

/**
 * L'outil libre, sans dossier : rien n'est stocké.
 * @param {object}   p
 * @param {Function} [p.toast]  le message court de l'app
 * @param {string}   [p.firma]  la firme imprimée dans la case Planer de la feuille
 * @param {object}   [p.start]  valeurs de départ { kopf, bremsweg, bezug, stellen } ; rien n'est stocké
 */
export default function LfBereich({ toast, firma, start } = {}) {
  const [wert, setWert] = useState(() => lfLeereEingabe(start));
  return <LfFormular wert={wert} onWert={(neu) => setWert(neu)} toast={toast} firma={firma} />;
}
