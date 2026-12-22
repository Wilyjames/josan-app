// ============================================================
//  V2 · PILOT · losStand1222.jsx (C2-PS-KONZEPT-ENTSCHEIDUNG-2, mission 2, 22.12.2026) — « STAND DER LOSE L0–L7 ».
//  Concept V2 17.1 (chaque Los : un livrable concret, une validation avant d'élargir) et 17.4 (« la direction arbitre
//  l'ouverture au lot suivant ») : la Geschäftsführung (chefin, master) pose ici le Stand de chaque Los — offen, in Arbeit,
//  geliefert, geprüft (= la validation du tableau 17.1 est faite) — avec un Nachweis facultatif (sans nom de personne).
//  Stockage : public.v2_los_stand (migration 20261222126000) ; la base garde le droit (direction) et la clé.
//  Clé planspiel:konzept_auftrag_daten_1222, livrée AUS : `losStandDazu` rend null (l'écran Pilot à l'octet).
//  Rien n'est allumé ni envoyé ; aucune ligne = « nicht hinterlegt ». Le Planspiel (PilotPult) relit ces lignes.
//  Des boutons, jamais de <select>. `nurLesen` (l'écran Pilot monté dans le Planspiel, PilotPult.jsx) : les Stände sans aucun
//  bouton ni champ — le Planspiel n'écrit jamais.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../../i18n.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { appSupabase } from "../../kern/appTor.js";

export const LOS_STAND_SCHALTER = "planspiel:konzept_auftrag_daten_1222";
export const LOS_TABELLE = "v2_los_stand";
export const losStandAn = (an = schalterAn) => { try { return an(LOS_STAND_SCHALTER) === true; } catch { return false; } };

/** Les huit Lose du concept 17.1 (noms traduits comme host/pupitre/pilotReihenfolge.js). */
export const LOSE = Object.freeze([
  ["L0", "Verlässliche Messungen"], ["L1", "Abhängigkeiten"], ["L2", "Machbarkeit"], ["L3", "Wege"],
  ["L4", "Suche nach einem Ziel"], ["L5", "Widerstandskraft"], ["L6", "Gedächtnis"], ["L7", "Selbstständigkeit des neuen Wegs"],
]);
/** Les quatre Stände, dans l'ordre ; « geprueft » = la validation avant d'élargir (17.1) est faite. */
export const STAENDE = Object.freeze([["offen", "offen"], ["in_arbeit", "in Arbeit"], ["geliefert", "geliefert"], ["geprueft", "geprüft (vor dem Ausweiten)"]]);
const STAND_TEXT = Object.fromEntries(STAENDE);
export const standText = (s) => STAND_TEXT[s] || "nicht hinterlegt";

/** La porte, pour la main commune du Planspiel (plan1222/hand/porten.js) : mêmes gestes, même droit. */
export const losTor = () => tor();

/** Les lignes de la base → Map(Los → { stand, nachweis }) ; une ligne hors concept est ignorée. */
export function losKarte(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !LOSE.some(([l]) => l === z.los) || !STAND_TEXT[z.stand]) continue;
    m.set(z.los, { stand: z.stand, nachweis: typeof z.nachweis === "string" && z.nachweis.trim() ? z.nachweis.trim() : null });
  }
  return m;
}

/** La porte de la base (injectable au banc) : { lesen() → lignes, setzen(los, stand, nachweis), loeschen(los) }. */
let TOR = null;
export function losTorSetzen(t) { TOR = t || null; }
function tor() {
  if (TOR) return TOR;
  const sb = appSupabase();
  if (!sb) return null;
  return {
    lesen: async () => { const { data, error } = await sb.from(LOS_TABELLE).select("los,stand,nachweis"); if (error) throw error; return data || []; },
    setzen: async (los, stand, nachweis) => { const { error } = await sb.from(LOS_TABELLE).upsert({ los, stand, nachweis }, { onConflict: "los" }); if (error) throw error; },
    loeschen: async (los) => { const { error } = await sb.from(LOS_TABELLE).delete().eq("los", los); if (error) throw error; },
  };
}
const refus = (e) => (e && e.code === "42501" ? "Nicht gespeichert: nur die Geschäftsführung, Schalter an." : "Nicht gespeichert: keine Verbindung.");

export function LosStandKarte({ nurLesen = false, start = null } = {}) {
  const [karte, setKarte] = useState(start);         // null = wird gelesen ; false = nicht gelesen
  const [nachweis, setNachweis] = useState("");
  const [meldung, setMeldung] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const laden = async () => {
    const t = tor();
    if (!t) { setKarte(false); return; }
    try { setKarte(losKarte(await t.lesen())); } catch { setKarte(false); }
  };
  useEffect(() => { laden(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const geste = async (los, stand) => {
    const t = tor();
    if (!t || laeuft) return;
    setLaeuft(true); setMeldung("");
    try {
      if (stand == null) await t.loeschen(los); else await t.setzen(los, stand, nachweis.trim() ? nachweis.trim().slice(0, 300) : null);
      setNachweis(""); setMeldung(tt("Gespeichert.")); await laden();
    } catch (e) { setMeldung(tt(refus(e))); } finally { setLaeuft(false); }
  };
  return (
    <div className="v2e-karte" data-pilot="los-stand">
      <h3>{tt("Stand der Lose L0–L7")}</h3>
      <p className="v2e-leise">{tt("Die Geschäftsführung entscheidet, ob ein Los geliefert und vor dem Ausweiten geprüft ist (Konzept 17.1 und 17.4). Hier wird nichts eingeschaltet und niemand benachrichtigt.")}</p>
      {karte === null ? <p className="v2e-leise">{tt("wird gelesen …")}</p>
        : karte === false ? <p data-los-stand="nicht-gelesen">{tt("Stand der Lose: nicht gelesen")}</p>
        : (<>
          {nurLesen ? <p className="v2e-leise" data-los-nur-lesen="">{tt("Hier nur lesen. Gesetzt wird der Stand in der Zwilling-Steuerung unter „Pilot“.")}</p> : <label className="v2e-leise" style={{ display: "block", marginBottom: ".5rem" }}>{tt("Nachweis zum nächsten Stand (freiwillig, ohne Namen)")}
            <input type="text" value={nachweis} maxLength={300} onChange={(e) => setNachweis(e.target.value)} style={{ display: "block", width: "100%" }} /></label>}
          <ul>{LOSE.map(([los, n]) => {
            const z = karte.get(los);
            return (
              <li key={los} data-los={los} data-los-stand={z ? z.stand : ""}>
                <b>{`${los} · ${tt(n)}`}</b> · {tt("Stand")}: <b>{tt(standText(z && z.stand))}</b>{z && z.nachweis ? <span className="v2e-leise"> · {z.nachweis}</span> : null}
                {nurLesen ? null : <div role="group" aria-label={`${los} ${tt("Stand")}`} style={{ display: "flex", flexWrap: "wrap", gap: ".35rem", margin: ".3rem 0 .6rem" }}>
                  {STAENDE.map(([k, t]) => <button key={k} type="button" aria-pressed={!!z && z.stand === k} disabled={laeuft} data-los-knopf={k} onClick={() => geste(los, k)}>{tt(t)}</button>)}
                  <button type="button" aria-pressed={!z} disabled={laeuft || !z} data-los-knopf="" onClick={() => geste(los, null)}>{tt("nicht hinterlegt")}</button>
                </div>}
              </li>
            );
          })}</ul>
        </>)}
      {meldung ? <p className="v2e-leise" role="status">{meldung}</p> : null}
    </div>
  );
}

/** Le branchement dans V2Pilot.jsx : clé AUS → null (rien rendu, rien lu). */
export function losStandDazu({ nurLesen = false } = {}) {
  return losStandAn() ? <LosStandKarte nurLesen={nurLesen === true} /> : null;
}
