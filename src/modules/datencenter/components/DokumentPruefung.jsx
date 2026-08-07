// ============================================================
//  DokumentPrüfung — Konzept Optimierung 08.08 §12.1/§12.2.
//    · les DOUBLONS : le même fichier enregistré deux fois, ou le même
//      document arrivé par deux chemins
//    · la COMPLÉTUDE par Baustelle : ce qui manque, chantier par chantier
//
//  Le module ne supprime rien. Un doublon se rapproche, il ne se tranche
//  pas : deux entrées qui pointent le même fichier peuvent être deux
//  rattachements volontaires. C'est à celui qui connaît le dossier de
//  décider — ici on lui montre.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { dubletten, vollstaendigkeit, qualitaet, DUBLETTE_SICHER } from "../../dateien/qualitaet.js";
import { katMeta } from "../logic.js";

// Ce qu'on attend normalement d'un chantier terminé. C'est un DÉFAUT
// raisonnable, pas une vérité : chaque maison a ses usages.
const ERWARTET_JE_BAUSTELLE = ["ln", "rechnung", "tankbeleg", "foto"];

// Un document de Mitarbeiter ou de véhicule n'appartient pas à un
// chantier : lui réclamer un Tankbeleg n'aurait aucun sens.
const BAUSTELLEN_KATEGORIEN = new Set(["ln", "rechnung", "tankbeleg", "anfrage", "foto"]);

export default function DokumentPruefung({ dokumente = [], baustellen = [], onOeffnen }) {
  const [offen, setOffen] = useState(null);   // "dubletten" | "vollstaendig"

  // §12.1 — le même fichier (dateiId) est un doublon CERTAIN ; le même
  // nom sur le même dossier le même jour est très probable.
  const doppelt = useMemo(() => dubletten(dokumente.map((d) => ({
    id: d.id, name: d.name, hash: d.dateiId || "", referenz: d.bezug, datum: d.datum,
  }))), [dokumente]);

  // §12.2 — par Baustelle : ce qui est là, ce qui manque. Le champ `bezug`
  // porte AUSSI des noms de Mitarbeiter, de véhicule ou de dépôt : sans
  // la liste des vraies Baustellen, l'écran inventerait des chantiers et
  // réclamerait un Tankbeleg à un dossier salarié. On ne juge donc que ce
  // qui figure dans la planification.
  const jeBaustelle = useMemo(() => {
    const gueltig = new Set(baustellen.map((b) => clean(b).toLowerCase()).filter(Boolean));
    if (!gueltig.size) return [];
    const orte = new Map();
    for (const d of dokumente) {
      const b = clean(d.bezug);
      if (!b || !gueltig.has(b.toLowerCase())) continue;
      if (!BAUSTELLEN_KATEGORIEN.has(d.kategorie)) continue;
      if (!orte.has(b)) orte.set(b, []);
      orte.get(b).push({ typ: d.kategorie });
    }
    return [...orte.entries()]
      .map(([b, vorhanden]) => vollstaendigkeit({ baustelle: b,
        erwartet: ERWARTET_JE_BAUSTELLE.map((typ) => ({ typ })), vorhanden }))
      .sort((a, b) => a.quote - b.quote);
  }, [dokumente, baustellen]);

  // §12.1 — LA QUALITÉ. Six défauts, dont deux seulement rendent la pièce
  // inexploitable. Ce qui n'est pas mesuré n'est pas reproché : un
  // document sans indice de qualité reste « nicht geprüft », il ne
  // devient pas suspect.
  const maengel = useMemo(() => dokumente.map((d) => ({ d, q: qualitaet({
    lesbar: d.dateiId ? undefined : false,   // un entrée sans fichier ne s'ouvre pas
    seiten: d.seiten, seitenErwartet: d.seitenErwartet,
    ocrSicherheit: d.ocrSicherheit,
    unterschriftNoetig: d.unterschriftNoetig,
    unterschriftGefunden: d.unterschriftGefunden,
    drehung: d.drehung,
  }) })).filter((x) => x.q.maengel.length), [dokumente]);

  const unvollstaendig = jeBaustelle.filter((v) => !v.vollstaendig);
  if (!doppelt.length && !unvollstaendig.length && !maengel.length) return null;

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🔍</span>
        <span className="sec-t">{tt("PRÜFUNG")}</span>
        <span className="grow" />
        {doppelt.length > 0 && (
          <button className={"btn-ghost sm" + (offen === "dubletten" ? " on" : "")}
            onClick={() => setOffen(offen === "dubletten" ? null : "dubletten")}>
            ⧉ {doppelt.length} {tt("Dubletten")}</button>
        )}
        {unvollstaendig.length > 0 && (
          <button className={"btn-ghost sm" + (offen === "vollstaendig" ? " on" : "")}
            onClick={() => setOffen(offen === "vollstaendig" ? null : "vollstaendig")}>
            ◔ {unvollstaendig.length} {tt("unvollständig")}</button>
        )}
        {maengel.length > 0 && (
          <button className={"btn-ghost sm" + (offen === "qualitaet" ? " on" : "")}
            onClick={() => setOffen(offen === "qualitaet" ? null : "qualitaet")}>
            ⚠ {maengel.length} {tt("Qualität")}</button>
        )}
      </div>
      {offen === "qualitaet" && (
        <div className="sec-b">
          <div className="hint">{tt("Was am Dokument selbst nicht stimmt. Ein gedrehtes Blatt oder eine unsichere Texterkennung bleibt brauchbar — eine fehlende Seite nicht.")}</div>
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {maengel.map(({ d, q }) => (
              <div key={d.id} className={"kf-item " + (q.stufe === "schlecht" ? "rot" : "orange")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{clean(d.name)}</b>
                  <span className="grow" />
                  <span className={"kf-chip " + (q.stufe === "schlecht" ? "rot" : "orange")}>
                    {tt(q.stufe === "schlecht" ? "nicht verwendbar" : "brauchbar")}</span>
                </div>
                {q.maengel.map((m, i) => (
                  <div key={i} className="kf-item-z"><span>• {tt(m.text)}</span></div>))}
                {onOeffnen && <div className="kf-lt-akt no-print">
                  <button className="linkbtn" onClick={() => onOeffnen(d.id)}>{tt("ansehen")}</button>
                </div>}
              </div>))}
          </div>
        </div>
      )}
      {offen === "dubletten" && (
        <div className="sec-b">
          <div className="hint">{tt("Nichts wird automatisch gelöscht. Zwei Einträge auf dieselbe Datei können zwei gewollte Zuordnungen sein — entscheiden muss, wer den Vorgang kennt.")}</div>
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {doppelt.map((g, i) => (
              <div key={i} className={"kf-item " + (g.art === DUBLETTE_SICHER ? "rot" : "orange")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{`⧉ ${g.anzahl}× ${clean(g.dateien[0].name)}`}</b>
                  <span className="grow" />
                  <span className={"kf-chip " + (g.art === DUBLETTE_SICHER ? "rot" : "orange")}>
                    {tt(g.art === DUBLETTE_SICHER ? "identisch" : "sehr wahrscheinlich")}</span>
                </div>
                <div className="kf-item-z"><span className="fns">{tt(g.grund)}</span></div>
                {onOeffnen && (
                  <div className="kf-lt-akt no-print">
                    {g.dateien.map((d) => (
                      <button key={d.id} className="linkbtn" onClick={() => onOeffnen(d.id)}>
                        {tt("ansehen")}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {offen === "vollstaendig" && (
        <div className="sec-b">
          <div className="hint">{tt("Erwartet wird je Baustelle: Leistungsnachweis, Rechnung, Tankbeleg, Foto. Das ist ein sinnvoller Ausgangspunkt — kein Gesetz.")}</div>
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {unvollstaendig.map((v) => (
              <div key={v.baustelle} className={"kf-item " + (v.quote < 50 ? "rot" : "orange")}>
                <div className="kf-item-h">
                  <b className="kf-item-t">🚧 {v.baustelle}</b>
                  <span className="grow" />
                  <span className="kf-chip grau">{v.vorhanden}/{v.zeilen.length}</span>
                </div>
                <div className="kf-item-z" style={{ flexWrap: "wrap", gap: 5 }}>
                  {v.offen.map((z) => (
                    <span key={z.typ} className="kf-chip orange">
                      {katMeta(z.typ).ic} {tt(katMeta(z.typ).label)}: {tt(z.wort)}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
