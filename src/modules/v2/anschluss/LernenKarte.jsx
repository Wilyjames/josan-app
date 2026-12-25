// ============================================================
//  V2 · ANSCHLUSS · LernenKarte.jsx (compte 3, lot P1 K-LERNEN-ECRAN, 19.12.2026) — « BEIM LETZTEN MAL » DANS LE DOSSIER.
//  Concept V2 §15.2 (la fiche d'une leçon, son adoption selon les niveaux). Monté par SignalMarken.jsx (le dossier d'un signal
//  V2 de la Schicht, dans le Wochenplan réel, sous le droit « plan ») — aucun fichier épinglé, EchtAnsicht.jsx inchangé.
//  Clés concept:v2_lernen_ecran_1219 + concept:v2_lernen_1219 + concept:v2_echte_daten_1217 : sinon `lernenDazu` rend null
//  (le dossier d'avant, à l'octet). Les leçons sont lues dans v2_lektion (migration 20261219680000, ÉCRITE seulement) à la
//  demande ; table absente, refus ou erreur → « Lektionen: nicht gelesen ». « Übernehmen » / « Ablehnen » : Geschäftsführung
//  et Administrator seulement (la base le garde aussi) ; rien n'est exécuté. Mitarbeiter : rien.
// ============================================================
import { liveZeile } from "../../../lib/liveSpur1225.js";
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { lernenEcranAn, lernenKarte, lernenEntscheiden, fallAusSchicht, GESTE_ANTWORT } from "../gedaechtnis/lernenEcran1219.js";
import { lektionAusZeile, LEKTION_TABELLE } from "../gedaechtnis/lernen1219.js";
import { appSupabase } from "../kern/appTor.js";
import { v2Signale } from "./signale.js";
import { lauf } from "./echt.js";
import { tagVon } from "../kern/zeit.js";

const SPALTEN = "id,engagement_id,vorfall,vorfall_text,bedingungen,ergebnis,prognose,abweichung_std,quelle,am,entscheidung";

/** Le cas de la Schicht dans son dossier : type = première cause du dossier, plage = début de la Schicht. Illisible : null. */
export function fallFuer(stand, dossierId, engagementId, jetzt) {
  try {
    const heute = tagVon(jetzt);
    const { dossiers } = v2Signale(stand, { jetzt, heute });
    const d = dossiers.find((x) => x.id === dossierId);
    const b = lauf(stand, { heute }).a.eingabe.bedarfe.find((x) => x.engagementId === engagementId);
    return fallAusSchicht({ engagementId, vorfall: d && d.ursachen && d.ursachen[0] && d.ursachen[0].typ, segment: b && b.segment });
  } catch { return null; }
}

/** La porte de la base (injectable au banc) : { lesen(vorfall) → lignes, entscheiden(id, entscheidung) }. */
let TOR = null;
export function lernenTorSetzen(t) { TOR = t && typeof t.lesen === "function" && typeof t.entscheiden === "function" ? t : null; }
async function tor() {
  if (TOR) return TOR;
  const supabase = await appSupabase();
  if (!supabase) return null;
  return {
    lesen: async (vorfall) => { const { data, error } = await supabase.from(LEKTION_TABELLE).select(SPALTEN).eq("vorfall", vorfall); if (error) throw error; return data || []; },
    entscheiden: async (id, entscheidung) => { const { error } = await supabase.from(LEKTION_TABELLE).update({ entscheidung }).eq("id", id); if (error) throw error; liveZeile({ domaene: "koordination", aktion: "lektion_entschieden", ref: String(id) }); return true; },
  };
}

/** La carte. `lektionen` = null tant que rien n'est lu (« nicht gelesen »). */
export function LernenKarte({ fall, profil, lektionenAnfang = null }) {
  const [lektionen, setLektionen] = useState(lektionenAnfang);
  const [ids, setIds] = useState({});
  const [meldung, setMeldung] = useState("");
  useEffect(() => {
    let weg = false;
    if (!fall || lektionenAnfang) return undefined;
    tor().then((t) => (t ? t.lesen(fall.vorfall) : null)).then((zeilen) => {
      if (weg || !Array.isArray(zeilen)) return;
      const m = {}; const l = zeilen.map((z) => { const x = lektionAusZeile(z); if (x && z && z.id) m[`${x.engagementId}|${x.vorfall}`] = z.id; return x; }).filter(Boolean);
      setIds(m); setLektionen(l);
    }).catch(() => { /* nicht gelesen */ });
    return () => { weg = true; };
  }, [fall && fall.vorfall, lektionenAnfang]);   // eslint-disable-line react-hooks/exhaustive-deps
  const k = useMemo(() => lernenKarte(fall, lektionen, profil), [fall, lektionen, profil]);
  if (!k) return null;
  const geste = (g) => {
    const r = lernenEntscheiden(k, g, profil);
    if (!r.ok) { setMeldung(r.grund); return; }
    const id = ids[`${k.lektion.engagementId}|${k.lektion.vorfall}`];
    tor().then((t) => { if (!t || !id) throw new Error("nicht gespeichert"); return t.entscheiden(id, r.entscheidung); })
      .then(() => { setLektionen((alt) => (alt || []).map((l) => (l === k.lektion ? { ...l, entscheidung: GESTE_ANTWORT[g] } : l))); setMeldung(""); })
      .catch(() => setMeldung("nicht gespeichert"));
  };
  return (
    <div className="v2e-stapel" data-v2-lernen={k.zustand} style={{ gap: ".25rem" }}>
      <p className="v2e-leise"><b>{tt(k.titel)}</b></p>
      {k.zustand !== "lektion" ? k.zeilen.map((z) => <p key={z} className="v2e-leise">{tt(z)}</p>) : (
        <>
          <dl className="v2e-stapel" style={{ gap: ".125rem", margin: 0 }}>
            {k.felder.map((f) => <div key={f.k} data-v2-lernen-feld={f.k}><dt className="v2e-leise" style={{ display: "inline" }}>{tt(f.k)}: </dt><dd className="v2e-leise" style={{ display: "inline", margin: 0 }}>{tt(f.v)}</dd></div>)}
          </dl>
          <p className="v2e-leise" data-v2-lernen-entscheidung="">{tt(`Entscheidung: ${k.entscheidung}`)}</p>
          {k.gesten.length ? <div className="v2e-quellen">{k.gesten.map((g) => <button key={g} type="button" className="v2e-knopf" data-v2-lernen-geste={g} onClick={() => geste(g)}>{tt(g)}</button>)}</div> : null}
          {k.wer ? <p className="v2e-leise">{tt(k.wer)}</p> : null}
          <p className="v2e-leise">{tt(k.hinweis)}</p>
        </>
      )}
      {meldung ? <p className="v2e-leise" role="status">{tt(meldung)}</p> : null}
    </div>
  );
}

/** Pour l'hôte (SignalMarken.jsx) : la carte, ou null (clés AUS, pas de cas lisible, Mitarbeiter). */
export function lernenDazu({ stand, dossierId, engagementId, profil, jetzt, an = lernenEcranAn }) {
  if (!an()) return null;
  const fall = fallFuer(stand, dossierId, engagementId, jetzt);
  return fall && profil !== "mitarbeiter" ? <LernenKarte fall={fall} profil={profil} /> : null;
}
