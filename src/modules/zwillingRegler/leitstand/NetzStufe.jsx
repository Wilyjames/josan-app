// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — UNE SEULE ÉCHELLE D'AUTONOMIE (clé zwilling:leitstand_voll_1213 ; ch. 14).
//  Dans l'onglet « Selbstständigkeit » : pour chaque ligne du catalogue, le niveau du Netz (0 Aus, 1 Vorschlagen, 2 Auto mit
//  Einspruch, 3 Auto) repris dans les niveaux 1–4, et l'origine du niveau qui vaut (Leitung, Netz, Start).
//  Clé éteinte : rien n'est lu, rien n'est rendu.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { leitstandAn } from "./schalter.js";
import { leitstandPorten } from "./laden.js"; import { einstellungNachlesen } from "./einstellungSofort1225.js";

export const NETZ_TEXT = Object.freeze({ 0: "Aus", 1: "Vorschlagen", 2: "Auto mit Einspruch", 3: "Auto" });
export const QUELLE_TEXT = Object.freeze({ leitung: "von der Leitung", netz: "aus dem Netz", start: "Start" });

/** { [katalog_id]: { netz, stufe, quelle } } ou null (clé éteinte, lecture tombée). */
export function useNetzStufen(porten = null) {
  const an = leitstandAn();
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    const lesen = () => (porten || leitstandPorten()).autonomieEinheitlich(), setzen = (r) => { if (lebt && r && !r.fehler && Array.isArray(r.zeilen)) setM(Object.fromEntries(r.zeilen.map((z) => [z.id, z]))); };
    (async () => { setzen(await lesen()); })();
    const ab = einstellungNachlesen(lesen, setzen);   // REGLER-100 (25.12.) : réglé ailleurs → relu ici
    return () => { lebt = false; ab(); };
  }, [an, porten]);
  return an ? m : null;
}

export function NetzStufe({ e }) {
  if (!e) return null;
  return (
    <span className="zrg-meta" data-netz={e.netz == null ? "" : String(e.netz)}>
      {tt("Eine Skala")}: {tt("Stufe")} {e.stufe} · {tt(QUELLE_TEXT[e.quelle] || e.quelle)}
      {e.netz != null ? ` · ${tt("Netz")} ${e.netz} (${tt(NETZ_TEXT[e.netz] || "")})` : ""}
    </span>
  );
}
