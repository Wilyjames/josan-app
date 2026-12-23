// ============================================================
//  PROJEKTIERUNG · LE PLAN CONFRONTÉ À LA BETRA ET À LA La (écran)
//
//  Saisie (ou lecture prudente d'un PDF) de ce que la Betra et la La fixent,
//  tableau des écarts avec le Sicherungsplan, et effet d'un écart de vitesse
//  sur l'Annäherungsstrecke. Le calcul est dans betra.js ; c'est un contrôle,
//  il ne change aucune valeur du plan. Tout ce qui est saisi tient dans UN
//  champ du dossier : `optionen.betra`, écrit en entier.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import ZeitFeld from "../../../components/ZeitFeld.jsx";   // N4 (13.12, app-B BAS) : plus de type="time" natif
import DatumFeld from "../../../components/DatumFeld.jsx";
import { pdfjsLaden } from "../../../lib/pdfjsLaden.js";
import { SPERR_ART, betraAbgleich, betraIstLeer, betraNormal, betraBehalten } from "../betra.js";
import { betraPdfLesen } from "../betraLesen.js";
import { mitPdfWorker } from "../pdfWorker.js";
import { lfAbschnitt1An } from "../schalter.js";
import { betraText } from "../hinweisTextBetra.js";
import { TextFeld, ZahlFeld } from "./felder.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const STUFE_CHIP = { abweichung: "kf-chip orange", offen: "kf-chip grau", info: "kf-chip gruen" };
const STUFE_WORT = { abweichung: "Abweichung", offen: "offen", info: "Hinweis" };
const ART_WORT = { durchgehend: "durchgehend", taeglich: "täglich" };
const m = (v) => (v == null ? "—" : String(v).replace(".", ","));
const jaNein = (v) => (v == null ? "—" : v ? "Ja" : "Nein");
const leerZuNull = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && !(Array.isArray(v) && !v.length)));

/** Ce qui part au dossier : sans les champs vides ; rien du tout si tout est vide. */
function zumSpeichern(b) {
  const aus = leerZuNull({ ...b, sperrungen: b.sperrungen.map(leerZuNull), gleise: b.gleise.map(leerZuNull), langsamfahrstellen: b.langsamfahrstellen.map(leerZuNull) });
  return Object.keys(aus).length ? aus : undefined;
}

export function BetraAbschnitt({ plan, modell, optionen, setzen, haus, schichten, nurLesen, toast }) {
  const [laeuft, setLaeuft] = useState(false);
  const [unklar, setUnklar] = useState([]);
  const [gelesen, setGelesen] = useState([]);
  const roh = (optionen || {}).betra;
  const betra = useMemo(() => betraNormal(roh), [roh]);
  const abgleich = useMemo(() => betraAbgleich(modell, plan, roh, { haus, schichten }), [modell, plan, roh, haus, schichten]);
  const gleise = (modell && modell.gleise) || [];
  const schreiben = (neu) => (setzen ? setzen("betra", zumSpeichern(neu)) : false);
  const feld = (k, v) => schreiben({ ...betra, [k]: v ?? null });
  const zeileSetzen = (liste, i, k, v) => schreiben({ ...betra, [liste]: betra[liste].map((z, j) => (j === i ? { ...z, [k]: v ?? null } : z)) });
  const zeileNeu = (liste) => schreiben({ ...betra, [liste]: [...betra[liste], {}] });
  const zeileWeg = (liste, i) => schreiben({ ...betra, [liste]: betra[liste].filter((_, j) => j !== i) });

  const frisch = useRef({ betra, setzen });
  useEffect(() => { frisch.current = { betra, setzen }; });

  async function pdfLesen(datei) {
    if (!datei) return;
    setLaeuft(true);
    try {
      const pdfjs = await pdfjsLaden();
      const bytes = await datei.arrayBuffer();
      const r = await mitPdfWorker(pdfjs, (worker) => betraPdfLesen(pdfjs, bytes, { worker, ...(lfAbschnitt1An() ? { lfErweitert: true } : {}) }));
      // Ce qui est déjà saisi reste : la lecture ne remplit que les champs vides
      // et ajoute ses lignes à la suite (une ligne déjà là, à l'identique, ne se double pas).
      const g = r.betra;
      // L'état d'AUJOURD'HUI : le dossier a pu changer pendant la lecture du fichier.
      const { betra: jetzt, setzen: jetztSetzen } = frisch.current;
      const dazu = (alt, neu) => { const da = new Set(alt.map((x) => JSON.stringify(leerZuNull(x)))); return [...alt, ...neu.filter((x) => !da.has(JSON.stringify(leerZuNull(x))))]; };
      const behalten = betraBehalten(jetzt, g);
      const angenommen = jetztSetzen ? jetztSetzen("betra", zumSpeichern({
        ...jetzt,
        nummer: jetzt.nummer || g.nummer,
        gueltigVon: jetzt.gueltigVon || g.gueltigVon, gueltigVonZeit: jetzt.gueltigVonZeit || g.gueltigVonZeit,
        gueltigBis: jetzt.gueltigBis || g.gueltigBis, gueltigBisZeit: jetzt.gueltigBisZeit || g.gueltigBisZeit,
        sperrungen: dazu(jetzt.sperrungen, g.sperrungen), gleise: dazu(jetzt.gleise, g.gleise),
        langsamfahrstellen: dazu(jetzt.langsamfahrstellen, g.langsamfahrstellen),
        arbeitszeit: jetzt.arbeitszeit || g.arbeitszeit, berichtigung: jetzt.berichtigung || g.berichtigung,
        ohneLa: jetzt.ohneLa || g.ohneLa, keineWarnung: jetzt.keineWarnung || g.keineWarnung, gleisabstandM: jetzt.gleisabstandM || g.gleisabstandM,
      })) : false;
      setUnklar(r.unklar);
      setGelesen([...behalten, ...r.hinweise]);
      // Refusé par le dossier (trop gros, plus en Entwurf) : le refus est déjà dit, rien n'est « übernommen ».
      if (angenommen === false) { if (toast) toast(tt("Das Dokument wurde gelesen, die Angaben wurden aber nicht in das Dossier übernommen.")); return; }
      if (toast) toast(r.erkannt ? `${tt("Aus dem Dokument übernommen")}: ${r.erkannt}. ${tt("Bitte jede Angabe prüfen.")}` : tt("Im Dokument wurde nichts sicher erkannt, die Angaben sind von Hand einzutragen."));
    } catch { if (toast) toast(tt("Das Dokument konnte nicht gelesen werden.")); } finally { setLaeuft(false); }
  }

  const planGleis = (liste, i, z) => (
    <JosanWahl className="inp" disabled={nurLesen} data-anker={`projektierung-betra-${liste}-${i}-plangleis`} value={z.planGleis || ""}
      onChange={(e) => zeileSetzen(liste, i, "planGleis", e.target.value || null)}>
      <option value="">{tt("nach Name")}</option>
      {gleise.map((g) => <option key={`${g.art}${g.nr}`} value={`${g.art}${g.nr}`}>{g.name || `${g.art}${g.nr}`}</option>)}
    </JosanWahl>
  );
  const datum = (liste, i, z, k) => (
    <DatumFeld className="inp" disabled={nurLesen} data-anker={`projektierung-betra-${liste}-${i}-${k}`} value={z[k] || ""} onChange={(e) => zeileSetzen(liste, i, k, e.target.value || null)} />
  );
  const zeit = (liste, i, z, k) => (
    <ZeitFeld className="inp" disabled={nurLesen} data-anker={`projektierung-betra-${liste}-${i}-${k}`} value={z[k] || ""} onChange={(e) => zeileSetzen(liste, i, k, e.target.value || null)} />
  );
  const weg = (liste, i) => (!nurLesen && <button className="linkbtn" data-anker={`projektierung-betra-${liste}-${i}-weg`} onClick={() => zeileWeg(liste, i)}>{tt("Entfernen")}</button>);
  const neu = (liste, wort) => (!nurLesen && <button className="btn-ghost" data-anker={`projektierung-betra-${liste}-neu`} onClick={() => zeileNeu(liste)}>{tt(wort)}</button>);
  const vergleiche = abgleich.gleise.flatMap((g) => g.vergleiche.map((v) => ({ ...v, name: g.name })));
  const tagWort = (iso) => { const t = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || "")); return t ? `${t[3]}.${t[2]}.${t[1]}` : "—"; };
  const spanneWort = (x) => `${tagWort(x.vonDatum)}${x.vonZeit ? `, ${x.vonZeit} ${tt("Uhr")}` : ""} ${tt("bis")} ${tagWort(x.bisDatum)}${x.bisZeit ? `, ${x.bisZeit} ${tt("Uhr")}` : ""}`;
  // Ce que la Betra dit en plus et que le Sicherungsplan doit respecter.
  const zusatz = [
    betra.arbeitszeit && `${tt("Arbeitszeit laut Betra")}: ${spanneWort(betra.arbeitszeit)}`,
    betra.gleisabstandM != null && `${tt("Geringster Gleisabstand laut Betra")}: ${m(betra.gleisabstandM)} m`,
    betra.keineWarnung && tt("Laut Betra erfolgt im gesperrten Gleis keine Warnung durch ATWS oder Sicherungsposten."),
    betra.ohneLa && tt("Laut Betra entfallen Geschwindigkeitseinschränkungen: keine Langsamfahrstelle."),
  ].filter(Boolean);

  return (
    <section className="sec" data-anker="projektierung-betra">
      <div className="sec-h"><span className="sec-n">📑</span><span className="sec-t">{tt("BETRA UND La")}</span>
        {abgleich.erfasst && <span className={abgleich.hinweise.some((h) => h.stufe === "abweichung") ? "kf-chip orange" : "kf-chip gruen"}>
          {abgleich.hinweise.filter((h) => h.stufe === "abweichung").length} {tt("Abweichungen")}</span>}</div>
      <div className="sec-b">
        <div className="hint">{tt("Der Sicherungsplan wird gegen die Betra und die La geprüft: Nummer, Geltungsdauer, gesperrte Gleise, Geschwindigkeit und Schichten. Die Prüfung ändert keine Berechnung des Plans.")}</div>

        <div className="no-print fgrid" data-anker="projektierung-betra-kopf">
          <label>{tt("Betra-Nummer")}<TextFeld anker="projektierung-betra-nummer" wert={betra.nummer} platzhalter={abgleich.nummer.plan} gesperrt={nurLesen} onWert={(v) => feld("nummer", v)} /></label>
          <label>{tt("Gültig von")}<DatumFeld className="inp" disabled={nurLesen} data-anker="projektierung-betra-von" value={betra.gueltigVon || ""} onChange={(e) => feld("gueltigVon", e.target.value || null)} /></label>
          <label>{tt("Uhrzeit")}<ZeitFeld className="inp" disabled={nurLesen} data-anker="projektierung-betra-von-zeit" value={betra.gueltigVonZeit || ""} onChange={(e) => feld("gueltigVonZeit", e.target.value || null)} /></label>
          <label>{tt("Gültig bis")}<DatumFeld className="inp" disabled={nurLesen} data-anker="projektierung-betra-bis" value={betra.gueltigBis || ""} onChange={(e) => feld("gueltigBis", e.target.value || null)} /></label>
          <label>{tt("Uhrzeit")}<ZeitFeld className="inp" disabled={nurLesen} data-anker="projektierung-betra-bis-zeit" value={betra.gueltigBisZeit || ""} onChange={(e) => feld("gueltigBisZeit", e.target.value || null)} /></label>
          <label>{tt("Besonderheiten der Betra")}<TextFeld anker="projektierung-betra-besonderheiten" wert={betra.besonderheiten} gesperrt={nurLesen} onWert={(v) => feld("besonderheiten", v)} /></label>
          {!nurLesen && <label>{tt("Betra oder La als PDF lesen")}<input className="inp" type="file" accept="application/pdf" data-anker="projektierung-betra-datei" disabled={laeuft}
            onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; pdfLesen(f); }} /></label>}
        </div>
        {zusatz.length > 0 && <div className="hint" data-anker="projektierung-betra-zusatz">{zusatz.map((z, i) => <div key={i}>{z}</div>)}</div>}
        {gelesen.length > 0 && <div className="hint" data-anker="projektierung-betra-gelesen">{tt("Beim Lesen des Dokuments")}:
          {gelesen.map((h, i) => <div key={i} className="fns">{betraText(h)}</div>)}</div>}
        {unklar.length > 0 && <div className="hint" data-anker="projektierung-betra-unklar">{tt("Nicht sicher erkannt, bitte von Hand eintragen")}:
          {unklar.map((z, i) => <div key={i} className="fns">{z}</div>)}</div>}

        <div className="table-scroll" data-anker="projektierung-betra-sperrungen"><table className="tbl"><thead><tr>
          <th>{tt("Gesperrtes Gleis laut Betra")}</th><th>{tt("Gleis im Sicherungsplan")}</th><th>{tt("Sperrung")}</th><th>{tt("nur in Zugpausen")}</th><th>{tt("von")}</th><th>{tt("Uhrzeit")}</th><th>{tt("bis")}</th><th>{tt("Uhrzeit")}</th><th /></tr></thead>
          <tbody>{betra.sperrungen.map((z, i) => (
            <tr key={i}><td><TextFeld anker={`projektierung-betra-sperrungen-${i}-gleis`} wert={z.gleis} gesperrt={nurLesen} onWert={(v) => zeileSetzen("sperrungen", i, "gleis", v)} />
              {(z.nr || z.bezeichnung) && <div className="fns">{[z.nr, z.bezeichnung, z.grenzen].filter(Boolean).join(" · ")}
                {z.baugleis && <> <span className="kf-chip blau">{tt("Baugleis")}</span></>}{z.uv && <> <span className="kf-chip gruen">{tt("UV-Sperrung")}</span></>}</div>}</td>
              <td>{planGleis("sperrungen", i, z)}</td>
              <td><JosanWahl className="inp" disabled={nurLesen} data-anker={`projektierung-betra-sperrungen-${i}-art`} value={z.art || ""} onChange={(e) => zeileSetzen("sperrungen", i, "art", e.target.value || null)}>
                <option value="">—</option>{SPERR_ART.map((a) => <option key={a} value={a}>{tt(ART_WORT[a])}</option>)}</JosanWahl></td>
              <td><input type="checkbox" disabled={nurLesen} data-anker={`projektierung-betra-sperrungen-${i}-pausen`} checked={z.inPausen === true} onChange={(e) => zeileSetzen("sperrungen", i, "inPausen", e.target.checked ? true : null)} /></td>
              <td>{datum("sperrungen", i, z, "vonDatum")}</td><td>{zeit("sperrungen", i, z, "vonZeit")}</td>
              <td>{datum("sperrungen", i, z, "bisDatum")}</td><td>{zeit("sperrungen", i, z, "bisZeit")}</td><td>{weg("sperrungen", i)}</td></tr>))}
          {!betra.sperrungen.length && <tr><td colSpan={9} className="fns">{tt("Keine Sperrzeit erfasst.")}</td></tr>}
          </tbody></table></div>
        <div className="no-print sec-act">{neu("sperrungen", "Sperrzeit hinzufügen")}</div>

        <div className="table-scroll" data-anker="projektierung-betra-gleise"><table className="tbl"><thead><tr>
          <th>{tt("Befahrenes Gleis laut Betra")}</th><th>{tt("Gleis im Sicherungsplan")}</th><th className="r">{tt("Zugelassene Geschwindigkeit [km/h]")}</th><th /></tr></thead>
          <tbody>{betra.gleise.map((z, i) => (
            <tr key={i}><td><TextFeld anker={`projektierung-betra-gleise-${i}-gleis`} wert={z.gleis} gesperrt={nurLesen} onWert={(v) => zeileSetzen("gleise", i, "gleis", v)} /></td>
              <td>{planGleis("gleise", i, z)}</td>
              <td className="r"><ZahlFeld anker={`projektierung-betra-gleise-${i}-v`} wert={z.vKmh} gesperrt={nurLesen} onWert={(v) => zeileSetzen("gleise", i, "vKmh", v)} /></td><td>{weg("gleise", i)}</td></tr>))}
          {!betra.gleise.length && <tr><td colSpan={4} className="fns">{tt("Kein befahrenes Gleis erfasst.")}</td></tr>}
          </tbody></table></div>
        <div className="no-print sec-act">{neu("gleise", "Befahrenes Gleis hinzufügen")}</div>

        <div className="table-scroll" data-anker="projektierung-betra-la"><table className="tbl"><thead><tr>
          <th>{tt("Langsamfahrstelle: Gleis laut La")}</th><th>{tt("Gleis im Sicherungsplan")}</th><th className="r">{tt("von [km]")}</th><th className="r">{tt("bis [km]")}</th><th className="r">{tt("Geschwindigkeit [km/h]")}</th><th /></tr></thead>
          <tbody>{betra.langsamfahrstellen.map((z, i) => (
            <tr key={i}><td><TextFeld anker={`projektierung-betra-langsamfahrstellen-${i}-gleis`} wert={z.gleis} gesperrt={nurLesen} onWert={(v) => zeileSetzen("langsamfahrstellen", i, "gleis", v)} />
              {(z.richtung || z.laengeM != null || z.vonDatum || (z.signale || []).length > 0) && <div className="fns">
                {[z.bezeichnung, z.richtung && `${tt("Fahrtrichtung")} ${z.richtung}`, z.laengeM != null && `${m(z.laengeM)} m`, z.vonDatum && spanneWort(z)].filter(Boolean).join(" · ")}
                {(z.signale || []).map((x, k) => <div key={k}>{x.signal}{x.kennziffer != null ? ` (${tt("Kennziffer")} ${x.kennziffer})` : ""}: km {m(x.km)}{x.bemerkung ? `, ${x.bemerkung}` : ""}</div>)}</div>}</td>
              <td>{planGleis("langsamfahrstellen", i, z)}</td>
              {["kmVon", "kmBis", "vKmh"].map((k) => <td key={k} className="r"><ZahlFeld km={k !== "vKmh"} anker={`projektierung-betra-langsamfahrstellen-${i}-${k}`} wert={z[k]} gesperrt={nurLesen} onWert={(v) => zeileSetzen("langsamfahrstellen", i, k, v)} /></td>)}
              <td>{weg("langsamfahrstellen", i)}</td></tr>))}
          {!betra.langsamfahrstellen.length && <tr><td colSpan={6} className="fns">{tt("Keine Langsamfahrstelle erfasst.")}</td></tr>}
          </tbody></table></div>
        <div className="no-print sec-act">{neu("langsamfahrstellen", "Langsamfahrstelle hinzufügen")}</div>

        <div className="table-scroll" data-anker="projektierung-betra-abweichungen"><table className="tbl"><thead><tr><th>{tt("Art")}</th><th>{tt("Abgleich Sicherungsplan – Betra / La")}</th></tr></thead>
          <tbody>{abgleich.hinweise.map((h, i) => (
            <tr key={i}><td><span className={STUFE_CHIP[h.stufe] || "kf-chip grau"}>{tt(STUFE_WORT[h.stufe] || "Hinweis")}</span></td><td>{betraText(h)}</td></tr>))}
          {!abgleich.hinweise.length && <tr><td colSpan={2}>{tt("Keine Abweichung zwischen Sicherungsplan und Betra / La.")}</td></tr>}
          </tbody></table></div>

        {!betraIstLeer(roh) && <div className="table-scroll" data-anker="projektierung-betra-gleisvergleich"><table className="tbl"><thead><tr>
          <th>{tt("Gleis")}</th><th>{tt("Gesperrt laut Sicherungsplan")}</th><th>{tt("Gesperrt laut Betra")}</th><th className="r">{tt("Geschwindigkeit im Plan [km/h]")}</th><th className="r">{tt("Annäherungsstrecke im Plan [m]")}</th></tr></thead>
          <tbody>{abgleich.gleise.map((g) => (
            <tr key={g.gleis}><td>{g.name}</td><td>{tt(jaNein(g.planGesperrt))}</td><td>{tt(jaNein(g.betraGesperrt))}</td><td className="r tnum">{m(g.vPlanKmh)}</td><td className="r tnum">{m(g.asPlanM)}</td></tr>))}
          </tbody></table></div>}

        {vergleiche.length > 0 && <div className="table-scroll" data-anker="projektierung-betra-annaeherung"><table className="tbl"><thead><tr>
          <th>{tt("Auswirkung auf die Annäherungsstrecke")}</th><th>{tt("Quelle")}</th><th className="r">{tt("v Plan [km/h]")}</th><th className="r">{tt("v Betra / La [km/h]")}</th>
          <th className="r">{tt("Sicherheitsfrist [s]")}</th><th className="r">{tt("Annäherungsstrecke Plan [m]")}</th><th className="r">{tt("mit v Betra / La [m]")}</th><th className="r">{tt("Unterschied [m]")}</th></tr></thead>
          <tbody>{vergleiche.map((v, i) => (
            <tr key={i}><td>{v.name}</td><td>{v.quelle === "la" ? tt("La") : tt("Betra")}</td><td className="r tnum">{m(v.vPlanKmh)}</td><td className="r tnum">{m(v.vKmh)}</td>
              <td className="r tnum">{m(v.fristS)}</td><td className="r tnum">{m(v.asPlanM)}</td><td className="r tnum">{m(v.asM)}</td>
              <td className="r tnum">{v.differenzM == null ? "—" : <span className={v.differenzM > 0 ? "kf-chip orange" : "kf-chip gruen"}>{v.differenzM > 0 ? "+" : ""}{m(v.differenzM)}</span>}</td></tr>))}
          </tbody></table>
          <div className="hint">{tt("Unterschied größer als 0: mit der Geschwindigkeit der Betra / La wäre die Annäherungsstrecke länger als im Plan berechnet. Gerechnet wird mit der Formel des Moduls, der Plan bleibt unverändert.")}</div></div>}
      </div>
    </section>
  );
}

// L'audit de rendu de la maison (audit-schirm-rendu) peint le composant par défaut de chaque fichier d'écran.
export default BetraAbschnitt;
