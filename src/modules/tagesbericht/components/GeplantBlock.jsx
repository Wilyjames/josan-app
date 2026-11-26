// ============================================================
//  TAGESBERICHT · F1 — « Seit deinem letzten Bericht » (fiche TB.2 FICHE 3, règles 3 et 4 ; clé tagesbericht:schnell).
//
//  <GeplantBlock bericht datum bloecke entwurf idPraefix onUebernehmen(themaId, feld, zeile) />
//   · le dernier jour d < datum (14 jours au plus) où une tâche d'AUJOURD'HUI a un Geplant non vide
//     (schnell.letzterGeplantTag) — le lundi, c'est le vendredi ; aucun : pas de bloc ;
//   · par Punkt (schnell.punkteAus) : « Erledigt » → ajouté à l'Erledigt d'aujourd'hui de la tâche ; « Noch offen » →
//     ajouté à son Geplant ; « Entfällt » → la ligne se cache (état d'écran seulement : rien écrit, rien stocké).
//     L'ajout passe par onUebernehmen (TagEditor : schnell.anhaengen, JAMAIS d'écrasement) ;
//   · un Punkt déjà dans l'Erledigt ou le Geplant d'aujourd'hui (schnell.schonDrin) ne s'affiche plus ;
//   · « Alles wie geplant » : la boîte de la maison (frage, sans le rouge des actes graves), « {n} geplante Punkte als
//     erledigt übernehmen? » (n = 1 : « 1 geplanten Punkt … ») ;
//     Übernehmen = « Erledigt » pour chaque Punkt visible ; Abbrechen = rien. Ni statut ni heure ne bougent.
//  JAMAIS l'Erledigt du dernier rapport, ni son Zielbezug, ni son statut, ni son heure. Texte nu, jamais de HTML.
//  Kompakt (clé tagesbericht:kompakt) : le Geplant DU JOUR du dernier rapport (letzterGeplantTag → `tag`) donne aussi ses
//  Punkts, sans tâche : « Erledigt bei … » (la tâche d'aujourd'hui choisie, JosanWahl) → son Erledigt ; « Noch offen » →
//  onUebernehmen(null, "geplant", zeile), le Geplant du jour ; « Entfällt ». « Alles wie geplant » ne prend que les Punkts
//  d'une tâche. Sans Geplant du jour (clé AUS : il n'existe pas) : le bloc d'hier.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { reinText } from "../textFormat.js";
import { letzterGeplantTag, punkteAus, schonDrin, kurzDatum } from "../schnell.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de liste native

export default function GeplantBlock({ bericht, datum, bloecke, entwurf, idPraefix = "geplant", onUebernehmen }) {
  const [entfallen, setEntfallen] = useState(() => new Set());
  const themen = [];
  for (const b of Array.isArray(bloecke) ? bloecke : []) for (const t of (b && b.themen) || []) if (t && t.id) themen.push(t);
  const letzter = letzterGeplantTag(bericht, datum, themen.map((t) => t.id));
  if (!letzter) return null;

  const eintraege = (entwurf && entwurf.eintraege) || {};
  const sichtbar = [];
  for (const t of themen) {
    const text = letzter.geplant[t.id];
    if (!text) continue;
    const heute = eintraege[t.id] || {};
    punkteAus(text).forEach((p, i) => {
      const key = t.id + "|" + i + "|" + p.text;
      if (entfallen.has(key) || schonDrin(heute.erledigt, p) || schonDrin(heute.geplant, p)) return;
      sichtbar.push({ ...p, key, themaId: t.id, titel: t.titel });
    });
  }
  // Kompakt : les Punkts du Geplant du jour (sans tâche) — absents si le dernier rapport n'en a pas
  const tagPunkte = [];
  if (letzter.tag) {
    const heuteTag = entwurf && typeof entwurf.geplant === "string" ? entwurf.geplant : "";
    punkteAus(letzter.tag).forEach((p, i) => {
      const key = "tag|" + i + "|" + p.text;
      if (entfallen.has(key) || schonDrin(heuteTag, p) || Object.values(eintraege).some((e) => e && schonDrin(e.erledigt, p))) return;
      tagPunkte.push({ ...p, key, themaId: null, titel: "" });
    });
  }
  if (!sichtbar.length && !tagPunkte.length) return null;

  const kopfId = idPraefix + "-geplant";
  const nehmen = (p, feld) => { if (typeof onUebernehmen === "function") onUebernehmen(p.themaId, feld, p.zeile); };
  const alles = async () => {
    const liste = sichtbar.slice();
    // FIX9 (M3-4 n°3, n°4) : un ajout de texte qui n'écrase rien n'est pas un acte grave (gefahr: false) ; 1 → le singulier
    const ja = await frage({
      titel: liste.length === 1 ? tt("1 geplanten Punkt als erledigt übernehmen?")
        : tt("{n} geplante Punkte als erledigt übernehmen?").replace("{n}", String(liste.length)),
      okLabel: tt("Übernehmen"), abbrechenLabel: tt("Abbrechen"), gefahr: false,
    });
    if (!ja) return;
    for (const p of liste) nehmen(p, "erledigt");
  };

  return (
    <section className="tb-geplant-block" aria-labelledby={kopfId} data-anker="tagesbericht.geplant">
      <header className="tb-geplant-kopf">
        <h3 id={kopfId}>{tt("Seit deinem letzten Bericht")} ({kurzDatum(letzter.datum)})</h3>
        {sichtbar.length ? <button type="button" className="tb-knopf" onClick={alles}>{tt("Alles wie geplant")}</button> : null}
      </header>
      <ul>
        {sichtbar.map((p, i) => {
          const textId = kopfId + "-" + i;
          return (
            <li key={p.key} className="tb-geplant-punkt">
              <p className="tb-geplant-text" id={textId}>
                <strong>{p.titel}</strong>{" · "}{tt("Geplant:")}{" "}{reinText(p.text)}
              </p>
              <div className="tb-geplant-aktion" role="group" aria-labelledby={textId}>
                <button type="button" className="tb-knopf" onClick={() => nehmen(p, "erledigt")}>{tt("Erledigt")}</button>
                <button type="button" className="tb-knopf" onClick={() => nehmen(p, "geplant")}>{tt("Noch offen")}</button>
                <button type="button" className="tb-knopf" onClick={() => setEntfallen((alt) => new Set([...alt, p.key]))}>{tt("Entfällt")}</button>
              </div>
            </li>
          );
        })}
        {tagPunkte.map((p, i) => {
          const textId = kopfId + "-tag-" + i;
          return (
            <li key={p.key} className="tb-geplant-punkt" data-anker="tagesbericht.geplant.tag">
              <p className="tb-geplant-text" id={textId}>{tt("Geplant:")}{" "}{reinText(p.text)}</p>
              <div className="tb-geplant-aktion" role="group" aria-labelledby={textId}>
                <JosanWahl id={textId + "-bei"} value="" aria-label={tt("Erledigt bei …")}
                  onChange={(e) => { const v = e.target.value; if (v) nehmen({ ...p, themaId: v }, "erledigt"); }}>
                  <option value="">{tt("Erledigt bei …")}</option>
                  {themen.map((t) => <option key={t.id} value={t.id}>{t.titel}</option>)}
                </JosanWahl>
                <button type="button" className="tb-knopf" onClick={() => nehmen(p, "geplant")}>{tt("Noch offen")}</button>
                <button type="button" className="tb-knopf" onClick={() => setEntfallen((alt) => new Set([...alt, p.key]))}>{tt("Entfällt")}</button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
