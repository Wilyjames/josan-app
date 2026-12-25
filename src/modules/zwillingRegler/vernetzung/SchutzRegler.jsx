// ============================================================
//  VERNETZUNG V3 (17.12.2026) — « Schutz als Regler » : les plafonds de zwilling_schutz_regler, montés dans l'onglet
//  Autonomie du Regler (etape7) sous la clé vernetzung:schutz_regler_1217 (avec la maîtresse). Clé AUS : le composant
//  n'est pas monté (ReglerSeite teste schutzReglerAn()).
//  Lecture : zwilling_schutz_regler_lesen ; réglage : zwilling_schutz_regler_setzen (Geschäftsführung, Grund obligatoire).
//  Les plafonds LUS par les lecteurs ont un nom allemand ; les lignes d'inventaire montrent leur id, leur fichier:ligne et
//  leur valeur, avec « Noch ohne Wirkung » : aucun lecteur ne les lit encore (V6.*), elles ne s'offrent donc pas au réglage
//  ici (le setter serveur les accepte). Une « Grenze » est seulement affichée. Aucun nom de personne.
// ============================================================
import { useEffect, useState } from "react"; import { grundFrei, grundSatz } from "../../../lib/grundFrei.js"; import { einstellungNachlesen } from "../leitstand/einstellungSofort1225.js";
import { tt } from "../../../i18n.js";
import { schutzReglerLaden } from "../../../lib/vernetzung/leser.js"; import "../../../lib/vernetzung/leserRpc.js";   // C21 : l'appel serveur par défaut
import { PLAFOND_NAME, SCHUTZ_FEHLER } from "./schutzText.js"; import { nurAnsehen } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../NurAnsehen.jsx"; const fehlerWort = (c) => (c === "42501" ? nurAnsehen(SCHUTZ_FEHLER[c]) : SCHUTZ_FEHLER[c]);

// der Grund ist freiwillig (lib/grundFrei.js)
const GRUND_MAX = 300;

async function rpc(name, args) {
  try {
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = await supabase.rpc(name, args);
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

/** `porten` : bancs ; sinon le vrai serveur. */
export default function SchutzRegler({ porten = null }) {
  const lesen = porten ? porten.lesen : () => rpc("zwilling_schutz_regler_lesen", {});
  const setzen = porten ? porten.setzen : (a) => rpc("zwilling_schutz_regler_setzen", a);
  const [d, setD] = useState(null);
  const [grund, setGrund] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [alle, setAlle] = useState(false);
  const holen = async () => { setD(await lesen()); };
  useEffect(() => { let weg = false; lesen().then((r) => { if (!weg) setD(r); }); const ab = einstellungNachlesen(() => lesen(), setD); return () => { weg = true; ab(); }; }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return <p className="zrg-leer" role="status">{tt("Wird geladen …")}</p>;
  if (d.fehler) return <p className="zrg-meldung" data-ton="fehler" role="alert">{tt(fehlerWort(d.code) || "Nicht geladen — bitte erneut versuchen.")}</p>;
  const zeilen = Array.isArray(d.zeilen) ? d.zeilen : [];
  const plafonds = zeilen.filter((z) => z.leser);
  const inventar = zeilen.filter((z) => !z.leser);
  const grundOk = grundFrei(grund);
  const stellen = async (z, n) => {
    const r = await setzen({ p_id: z.id, p_wert: n, p_grund: grundSatz(grund) });
    if (r && r.fehler) { setMeldung({ fehler: true, text: fehlerWort(r.code) || "Nicht gespeichert — bitte erneut versuchen." }); return; }
    setMeldung({ fehler: false, text: `${PLAFOND_NAME[z.id] || z.id}: Stufe ${n}` });
    setGrund("");
    await holen();
    if (!porten) schutzReglerLaden();
  };
  const zeile = (z) => (
    <li key={z.id} className="zrg-zeile" data-schutz={z.id}>
      <div className="zrg-oben">
        <span className="zrg-marke" data-ton="info">{PLAFOND_NAME[z.id] ? tt(PLAFOND_NAME[z.id]) : z.id}</span>
        {z.paie ? <span className="zrg-marke" data-ton="warn">{tt("Lohn")}</span> : null}
        <span className="zrg-marke">{z.art === "grenze" ? tt("Grenze: wie heute im Code") : `${tt("Stufe")} ${z.wert}${z.wert !== z.standard ? ` (${tt("Standard")} ${z.standard})` : ""}`}</span>
      </div>
      <small className="zrg-hinweis">{z.beleg}</small>
      {!z.leser ? <small className="zrg-hinweis">{tt("Noch ohne Wirkung: diese Stelle liest den Wert noch nicht.")}</small> : null}
      {d.darf && z.art === "stufe" && z.leser ? (
        <ul className="zrg-chips" aria-label={tt("Stufe wählen")}>
          {[0, 1, 2, 3, 4, 5].map((n) => <li key={n}><button type="button" className="zrg-chip" aria-pressed={String(n) === z.wert} disabled={!grundOk} title={grundOk ? "" : `Der Grund ist zu lang (höchstens ${GRUND_MAX} Zeichen)`} onClick={() => stellen(z, n)}>{n}</button></li>)}
        </ul>
      ) : null}
    </li>
  );
  return (
    <section className="zrg-block" aria-label={tt("Schutz als Regler")} data-vernetzung="schutz">
      <h3>{tt("Schutz als Regler")}</h3>
      <p className="zrg-hinweis">{tt("Jeder Schutz hat eine Obergrenze. Standard ist der Wert von heute. Jede Änderung steht im Verlauf.")}</p>
      {d.darf ? <input className="zrg-eingabe" type="text" value={grund} onChange={(e) => setGrund(e.target.value)} maxLength={GRUND_MAX} placeholder={tt("Grund (freiwillig)")} aria-label={tt("Grund")} /> : <NurAnsehen klasse="zrg-hinweis" />}
      {meldung ? <p className="zrg-meldung" data-ton={meldung.fehler ? "fehler" : "ok"} role="status">{tt(meldung.text)}</p> : null}
      <ul className="zrg-liste">{plafonds.map(zeile)}</ul>
      <button type="button" className="zrg-chip" aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? tt("Weitere Schutz-Stellen ausblenden") : `${tt("Weitere Schutz-Stellen")} (${inventar.length})`}</button>
      {alle ? <ul className="zrg-liste">{inventar.map(zeile)}</ul> : null}
    </section>
  );
}
