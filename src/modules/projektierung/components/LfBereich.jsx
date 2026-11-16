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
//  Rien n'est stocké : ce qui est saisi vit le temps de l'écran. Rien n'est
//  deviné : le Bremsweg de la ligne se saisit, les aimants ne se calculent
//  que si la Betra les demande, et une alerte bloquante retient la feuille.
//
//  Les désignations des signaux et des aimants sont celles du Signalbuch et
//  de la Ril 483 (`blattLfWortlaut.js`) : mots du métier, les mêmes sur
//  l'écran et sur la feuille. Tout le reste passe par `tt()`.
// ============================================================
import { useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { LF_PARAMETER, LF_QUELLE_BREMSWEG, lfHinweisArt, lfPlanen, lfZeilen } from "../lfSignalisierung.js";
import { kennzifferText, lfSchema, lfGleise } from "../lfSchema.js";
import { lfMaterialZeilen } from "../blattLfPlan.js";
import { blattLfPdf } from "../blattLf.js";
import { LF_SIGNAL, LF_SIGNAL_KURZ, lfMagnetName } from "../blattLfWortlaut.js";
import { HINWEIS_TEXT, hinweisText } from "../hinweisText.js";
import { kmText } from "../schema.js";

const KOPF_FELDER = [["strecke", "Strecke"], ["betriebsstelle", "Betriebsstelle oder Abschnitt"], ["betraNr", "Betra Nr."], ["gueltigVom", "Gültig vom"], ["gueltigBis", "Gültig bis"]];
const ZAHL_FELDER = [["kmVon", "Beginn [km]"], ["kmBis", "Ende [km]"], ["vKmh", "Geschwindigkeit [km/h]"], ["vGegen", "abweichend in Richtung fallender Kilometer [km/h]"],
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
const MAGNET_ARTEN = [["tausend", "GM 1000 Hz"], ["fuenfhundert", "GM 500 Hz"], ["zweitausend", "GM 2000 Hz"]];
const MAGNET_NAME = Object.fromEntries(MAGNET_ARTEN);
const BEZUG_WAHL = [["lfeins", "Lf 1"], ["lfzwei", "Lf 2"], ["lfdrei", "Lf 3"]];
const CODE = { lfeins: "lf1", lfzwei: "lf2", lfdrei: "lf3", lfeinszwei: "lf1_lf2", lfbeginn: "lf12" };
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
const zahlOderLeer = (text) => { const t = String(text ?? "").trim().replace(",", "."); return t === "" || !Number.isFinite(Number(t)) ? undefined : Number(t); };
const kmListe = (text) => String(text || "").split(/[;\s]+/).filter(Boolean).map((km) => ({ km }));
const gewaehlt = (wert) => (wert && wert !== "offen" ? wert : undefined);

const neueStelle = (id, mehr = {}) => {
  return {
    id, gleis: "", kmVon: "", kmBis: "", vKmh: "", vGegen: "", bremswegM: "", lfAbstandM: "", verzweigungen: "", zusatz: "", hauptsignale: "",
    richtung: "beide", art: "regel", streckenart: "offen", ort: "offen", gewoehnlicheRichtung: "offen", richtungspfeil: "offen",
    bue: false, anzeigefuehrung: false, pzbRegel: false, etcsAusfahrt: false, magnete: [], ...mehr,
  };
};

/** Une ligne saisie → la zone que `lfPlanen()` attend. */
function stelleAus(z) {
  const v = zahlOderLeer(z.vKmh);
  const gegen = zahlOderLeer(z.vGegen);
  return {
    gleis: z.gleis, kmVon: z.kmVon, kmBis: z.kmBis,
    vKmh: z.richtung === "beide" && gegen !== undefined ? { steigend: v, fallend: gegen } : v,
    richtungen: z.richtung === "beide" ? undefined : [z.richtung],
    art: z.art === "lfbeginn" ? CODE.lfbeginn : undefined,
    bremswegM: zahlOderLeer(z.bremswegM), lf1AbstandM: zahlOderLeer(z.lfAbstandM),
    streckenart: gewaehlt(z.streckenart), ort: gewaehlt(z.ort), gewoehnlicheRichtung: gewaehlt(z.gewoehnlicheRichtung),
    richtungspfeil: CODE[z.richtungspfeil], verzweigungen: kmListe(z.verzweigungen), zusatz: kmListe(z.zusatz), hauptsignale: kmListe(z.hauptsignale),
    bue: z.bue === true, anzeigefuehrung: z.anzeigefuehrung === true, pzbRegel: z.pzbRegel === true, etcsAusfahrt: z.etcsAusfahrt === true,
    magnete: (z.magnete || []).map((m) => ({ art: MAGNET_NAME[m.art], bezug: CODE[m.bezug], versatzM: zahlOderLeer(m.versatzM) || 0 })),
  };
}

// La saisie tient en colonnes : autant que la largeur en donne, une seule sur un téléphone.
const RASTER = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "6px 12px", alignItems: "end" };
const REIHE = { display: "flex", flexWrap: "wrap", gap: "6px 14px", alignItems: "center", margin: "6px 0" };
const istLeer = (z) => !String(z.kmVon).trim() && !String(z.kmBis).trim() && !String(z.vKmh).trim();
const FARBE = { gelb: "#FFD633", weiss: "#FFFFFF" };

/** Le schéma à l'échelle : les positions de `lfSchema()`, tracées en SVG. */
function Schema({ plan, absteigend }) {
  const gleise = lfGleise(plan);
  const breite = 760;
  const hoehe = 44 + Math.max(1, gleise.length) * 112;
  const bild = lfSchema(plan, { x: 0, y: 0, w: breite, h: hoehe }, { absteigend });
  if (bild.fehler) return <div className="hint">{tt("Ohne Kilometerangaben gibt es kein Schema.")}</div>;
  return (
    <div className="table-scroll" data-anker="projektierung-lf-schema">
      <svg viewBox={`0 0 ${breite} ${hoehe}`} width="100%" role="img" aria-label={tt("Schema der Lf-Signalisierung, km-Achse maßstäblich")} style={{ minWidth: 640, color: "inherit" }}>
        {bild.marken.map((m) => <line key={`r${m.km}`} x1={m.x} y1={4} x2={m.x} y2={bild.achse.y - 4} stroke="currentColor" strokeWidth="0.4" strokeDasharray="4 3" opacity="0.45" />)}
        {bild.bahnen.map((b) => <g key={b.name}>
          <line x1={b.x0} y1={b.y} x2={b.x1} y2={b.y} stroke="currentColor" strokeWidth="1.4" />
          <text x={b.nameX} y={b.y + 3} fontSize="9" fontWeight="700" fill="currentColor">{b.name === "" ? tt("ohne Gleis") : `${tt("Gleis")} ${b.name}`}</text></g>)}
        {bild.zonen.map((z, i) => <g key={`z${i}`}>
          <line x1={z.x0} y1={z.y} x2={Math.max(z.x1, z.x0 + 1)} y2={z.y} stroke="#C0182B" strokeWidth={z.verlaengert ? 2.5 : 5} strokeDasharray={z.verlaengert ? "5 3" : undefined} />
          {z.text && <text x={(z.x0 + z.x1) / 2} y={z.y - 5} fontSize="8" fontWeight="700" textAnchor="middle" fill="#C0182B">{z.text}</text>}</g>)}
        {bild.magnete.map((m, i) => <g key={`m${i}`}>
          <rect x={m.x - 7} y={m.unten ? m.y : m.y - 8} width="14" height="8" fill="#0D4DB3" stroke="#000" strokeWidth="0.5" />
          <text x={m.x} y={(m.unten ? m.y : m.y - 8) + 6.4} fontSize="6" fontWeight="700" textAnchor="middle" fill="#FFF">{m.kurz}</text></g>)}
        {bild.signale.map((s, i) => <g key={`s${i}`}>
          <line x1={s.x} y1={s.yGleis} x2={s.x} y2={s.y} stroke="currentColor" strokeWidth="0.6" />
          {s.form === "dreieck"
            ? <polygon points={`${s.x - 8},${s.y - 6.5} ${s.x + 8},${s.y - 6.5} ${s.x},${s.y + 7.5}`} fill={FARBE[s.farbe]} stroke="#000" strokeWidth="0.8" strokeDasharray={s.ohneLichter ? "2 1.5" : undefined} />
            : <rect x={s.x - 5.5} y={s.y - 7} width="11" height="14" fill={FARBE[s.farbe]} stroke="#000" strokeWidth="0.8" />}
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
 * @param {object}   p
 * @param {Function} [p.toast]  le message court de l'app
 * @param {string}   [p.firma]  la firme imprimée dans la case Planer de la feuille
 * @param {object}   [p.start]  valeurs de départ { kopf, bremsweg, stellen } ; rien n'est stocké
 */
export default function LfBereich({ toast, firma, start }) {
  const [kopf, setKopf] = useState(() => ({ strecke: "", betriebsstelle: "", betraNr: "", gueltigVom: "", gueltigBis: "", ...((start && start.kopf) || {}) }));
  const [bremsweg, setBremsweg] = useState(() => (start && start.bremsweg != null ? String(start.bremsweg) : ""));
  const [bezug, setBezug] = useState(() => (start && start.bezug) || "offen");
  const [absteigend, setAbsteigend] = useState(false);
  const [bemerkung, setBemerkung] = useState("");
  const [zeilen, setZeilen] = useState(() => (start && start.stellen && start.stellen.length ? start.stellen.map((s, i) => neueStelle(i + 1, s)) : [neueStelle(1)]));
  // Le numéro d'une ligne neuve : il ne sert qu'à la reconnaître, il ne s'affiche pas.
  const letzteNr = useRef(zeilen.length);
  const hinzufuegen = () => { letzteNr.current += 1; const id = letzteNr.current; setZeilen((alt) => [...alt, neueStelle(id)]); };
  const setze = (id, feld, wert) => setZeilen((alt) => alt.map((z) => (z.id === id ? { ...z, [feld]: wert } : z)));
  const magnetSetze = (id, i, feld, wert) => setZeilen((alt) => alt.map((z) => (z.id === id ? { ...z, magnete: z.magnete.map((m, k) => (k === i ? { ...m, [feld]: wert } : m)) } : z)));

  const gefuellt = useMemo(() => zeilen.filter((z) => !istLeer(z)), [zeilen]);
  const plan = useMemo(() => lfPlanen(gefuellt.map(stelleAus), { lfBremswegM: zahlOderLeer(bremsweg), pzbGm500Bezug: CODE[bezug] }), [gefuellt, bremsweg, bezug]);
  const tabelle = useMemo(() => lfZeilen(plan), [plan]);
  const material = useMemo(() => lfMaterialZeilen(plan.material), [plan]);
  const sperrend = plan.hinweise.filter((h) => lfHinweisArt(h.code) === "sperrend").length;
  const nummer = (index) => (gefuellt[index] ? zeilen.indexOf(gefuellt[index]) + 1 : index + 1);
  const regelWerte = { lfBremswegM: zahlOderLeer(bremsweg), ...Object.fromEntries(Object.entries(LF_PARAMETER).map(([k, p]) => [k, p.wert])), pzbGm500Bezug: CODE[bezug] };

  async function blattOeffnen() {
    try {
      const pdfLib = await import("pdf-lib");
      const { bytes, ueberlaeufe } = await blattLfPdf(pdfLib, plan, { status: "entwurf", kopf, absteigend, bemerkung, planer: firma ? { firma } : undefined });
      if (ueberlaeufe.length) toast && toast(tt("Ein Text ist zu lang für sein Feld und wurde auf dem Blatt gekürzt."));
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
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

  return (
    <div data-anker="projektierung-lf">
      <section className="sec" data-anker="projektierung-lf-kopf">
        <div className="sec-h"><span className="sec-n">🔻</span><span className="sec-t">{tt("LF-SIGNALISIERUNG · ANGABEN AUS DER BETRA")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Die Langsamfahrstellen stehen in der Betra oder in der La. Der Bremsweg der Strecke steht in den örtlichen Zusätzen und wird nie geraten.")}</div>
          <div className="no-print" style={RASTER}>
            {KOPF_FELDER.map(([k, w]) => <label key={k}>{tt(w)}{" "}<input className="inp" data-anker={`projektierung-lf-kopf-${k}`} value={kopf[k]} onChange={(e) => setKopf((alt) => ({ ...alt, [k]: e.target.value }))} />{" "}</label>)}
            <label>{tt("Bremsweg der Strecke [m]")}{" "}<input className="inp num" inputMode="decimal" data-anker="projektierung-lf-bremsweg" value={bremsweg} onChange={(e) => setBremsweg(e.target.value)} />{" "}</label>
            <label><input type="checkbox" data-anker="projektierung-lf-absteigend" checked={absteigend} onChange={(e) => setAbsteigend(e.target.checked)} />{" "}{tt("Im Schema fallen die Kilometer von links nach rechts")}</label>
          </div>
        </div>
      </section>

      <section className="sec" data-anker="projektierung-lf-stellen">
        <div className="sec-h"><span className="sec-n">📍</span><span className="sec-t">{tt("LANGSAMFAHRSTELLEN")} ({zeilen.length})</span>
          <div className="sec-act no-print"><button className="btn-dark" data-anker="projektierung-lf-neu" onClick={hinzufuegen}>{tt("Langsamfahrstelle hinzufügen")}</button></div></div>
        <div className="sec-b">
          {zeilen.map((z, n) => (
            <div key={z.id} className="hint" data-anker={`projektierung-lf-stelle-${n + 1}`}>
              <div><b>{tt("Langsamfahrstelle")} {n + 1}</b>{" "}
                {zeilen.length > 1 && <button className="linkbtn no-print" data-anker={`projektierung-lf-entfernen-${n + 1}`} onClick={() => setZeilen((alt) => alt.filter((x) => x.id !== z.id))}>{tt("Entfernen")}</button>}</div>
              <div style={RASTER}>
              <label>{tt("Gleis")}{" "}<input className="inp" data-anker={`projektierung-lf-gleis-${n + 1}`} value={z.gleis} onChange={(e) => setze(z.id, "gleis", e.target.value)} />{" "}</label>
              {ZAHL_FELDER.map(([k, w]) => <label key={k}>{tt(w)}{" "}<input className="inp num" inputMode="decimal" data-anker={`projektierung-lf-${k}-${n + 1}`} value={z[k]} onChange={(e) => setze(z.id, k, e.target.value)} />{" "}</label>)}
              {WAHL_FELDER.map(([k, w]) => <label key={k}>{tt(w)}{" "}<select className="inp" data-anker={`projektierung-lf-${k}-${n + 1}`} value={z[k]} onChange={(e) => setze(z.id, k, e.target.value)}>
                {WAHL_WORTE[k].map(([wert, text]) => <option key={wert} value={wert}>{tt(text)}</option>)}</select>{" "}</label>)}
              {LISTEN_FELDER.map(([k, w]) => <label key={k}>{tt(w)}{" "}<input className="inp" data-anker={`projektierung-lf-${k}-${n + 1}`} value={z[k]} placeholder="12,345; 12,900" onChange={(e) => setze(z.id, k, e.target.value)} />{" "}</label>)}
              </div>
              <div style={REIHE}>
              {HAKEN_FELDER.map(([k, w]) => <label key={k}><input type="checkbox" data-anker={`projektierung-lf-${k}-${n + 1}`} checked={z[k] === true} onChange={(e) => setze(z.id, k, e.target.checked)} />{" "}{tt(w)}{" "}</label>)}
              </div>
              <div>
                <span className="fns">{tt("Gleismagnete, die die Betra verlangt")}</span>{" "}
                <button className="linkbtn no-print" data-anker={`projektierung-lf-magnet-neu-${n + 1}`} onClick={() => setze(z.id, "magnete", [...z.magnete, { art: "tausend", bezug: "lfeins", versatzM: "" }])}>{tt("Gleismagnet hinzufügen")}</button>
                {z.magnete.map((m, i) => (
                  <div key={i} style={RASTER}>
                    <select className="inp" data-anker={`projektierung-lf-magnet-art-${n + 1}-${i + 1}`} value={m.art} onChange={(e) => magnetSetze(z.id, i, "art", e.target.value)}>
                      {MAGNET_ARTEN.map(([wert, text]) => <option key={wert} value={wert}>{text}</option>)}</select>{" "}
                    <select className="inp" data-anker={`projektierung-lf-magnet-bezug-${n + 1}-${i + 1}`} value={m.bezug} onChange={(e) => magnetSetze(z.id, i, "bezug", e.target.value)}>
                      {BEZUG_WAHL.map(([wert, text]) => <option key={wert} value={wert}>{text}</option>)}</select>{" "}
                    <label>{tt("Versatz in Fahrtrichtung [m], vor dem Signal negativ")}{" "}<input className="inp num" inputMode="decimal" data-anker={`projektierung-lf-magnet-versatz-${n + 1}-${i + 1}`} value={m.versatzM} onChange={(e) => magnetSetze(z.id, i, "versatzM", e.target.value)} /></label>{" "}
                    <button className="linkbtn no-print" data-anker={`projektierung-lf-magnet-entfernen-${n + 1}-${i + 1}`} onClick={() => setze(z.id, "magnete", z.magnete.filter((_, k) => k !== i))}>{tt("Entfernen")}</button>
                  </div>))}
              </div>
            </div>))}
          <div className="hint">{tt("Kilometerlisten gelten für alle Fahrtrichtungen der Stelle. Gilt ein Wert nur für eine Fahrtrichtung, wird die Langsamfahrstelle je Fahrtrichtung getrennt eingegeben.")}</div>
          <div className="hint">{tt("Gleismagnete werden nur berechnet, wenn die Betra sie verlangt. Ob eine Langsamfahrstelle Gleismagnete erhält, regelt die Ril 819.1310, sie ist nicht öffentlich.")}</div>
          <div className="hint">{tt("Höhe und Abstand der Signale vom Gleis stehen in keiner öffentlichen Regel und werden hier nicht berechnet.")}</div>
        </div>
      </section>

      {plan.hinweise.length > 0 && <section className="sec" data-anker="projektierung-lf-hinweise">
        <div className="sec-h"><span className="sec-n">⚠️</span><span className="sec-t">{tt("HINWEISE")} ({plan.hinweise.length})</span></div>
        <div className="sec-b">
          {plan.hinweise.map((h, i) => { const art = lfHinweisArt(h.code); return (
            <div key={`${h.code}-${i}`} className="hint" data-anker={`projektierung-lf-hinweis-${h.code}`}>
              <span className={art === "sperrend" ? "kf-chip orange" : "kf-chip grau"}>{wort(ART_WORT, buchstaben(art))}</span>{" "}{tt(hinweisText(h.code))}
              {bezugText(h) && <div className="fns">{bezugText(h)}</div>}
              {/* Une alerte sans phrase reste reconnaissable à son code. */}
              {!HINWEIS_TEXT[h.code] && <div className="fns">{h.code}</div>}
            </div>); })}
        </div>
      </section>}

      {tabelle.length > 0 && <section className="sec" data-anker="projektierung-lf-tabelle">
        <div className="sec-h"><span className="sec-n">🚦</span><span className="sec-t">{tt("SIGNALE UND GLEISMAGNETE")} ({tabelle.length})</span>
          <div className="sec-act no-print"><button className="btn-dark" data-anker="projektierung-lf-pdf" disabled={sperrend > 0} onClick={blattOeffnen}>{tt("Blatt als PDF (Entwurf)")}</button></div></div>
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
          <label className="no-print">{tt("Bemerkung für das Blatt")}{" "}<input className="inp" data-anker="projektierung-lf-bemerkung" value={bemerkung} onChange={(e) => setBemerkung(e.target.value)} /></label>
        </div>
      </section>}

      {tabelle.length > 0 && <section className="sec" data-anker="projektierung-lf-bild">
        <div className="sec-h"><span className="sec-n">📐</span><span className="sec-t">{tt("SCHEMA")}</span></div>
        <div className="sec-b"><Schema plan={plan} absteigend={absteigend} /></div>
      </section>}

      {material.length > 0 && <section className="sec" data-anker="projektierung-lf-material">
        <div className="sec-h"><span className="sec-n">📦</span><span className="sec-t">{tt("MATERIAL")} ({material.length})</span></div>
        <div className="sec-b"><div className="table-scroll"><table className="tbl"><thead><tr><th>{tt("Bezeichnung")}</th><th className="r">{tt("Stück")}</th></tr></thead>
          <tbody>{material.map(([name, anzahl]) => <tr key={name}><td>{name}</td><td className="r tnum b">{anzahl}</td></tr>)}</tbody></table></div></div>
      </section>}

      <section className="sec" data-anker="projektierung-lf-regeln">
        <div className="sec-h"><span className="sec-n">⚙️</span><span className="sec-t">{tt("REGELN UND QUELLEN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Zum GM 500 Hz widersprechen sich zwei Ausgaben der Ril 483.0101A01: Die Ausgabe 2025 nennt das Lf 1, die Ausgabe 2014 das Lf 2. Das Bezugssignal wird deshalb gewählt und nie vorgegeben.")}</div>
          <div className="table-scroll"><table className="tbl"><thead><tr><th>{tt("Regel")}</th><th>{tt("Wert")}</th><th>{tt("Quelle")}</th></tr></thead>
            <tbody>{REGEL_WORT.map(([k, w]) => { const schluessel = REGEL_SCHLUESSEL[k] || k; const quelle = LF_PARAMETER[schluessel] ? LF_PARAMETER[schluessel].quelle : LF_QUELLE_BREMSWEG; return (
              <tr key={k}><td>{tt(w)}</td>
                <td className="tnum">{schluessel === "pzbGm500Bezug"
                  ? <select className="inp" data-anker="projektierung-lf-bezug" value={bezug} onChange={(e) => setBezug(e.target.value)}>
                    <option value="offen">{tt("noch nicht gewählt")}</option>{BEZUG_WAHL.slice(0, 2).map(([wert, text]) => <option key={wert} value={wert}>{text}</option>)}</select>
                  : (regelWerte[schluessel] ?? "—")}</td>
                <td className="fns">{quelle}</td></tr>); })}
            </tbody></table></div>
        </div>
      </section>
    </div>
  );
}
