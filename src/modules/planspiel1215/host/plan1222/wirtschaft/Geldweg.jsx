// ============================================================
//  PLANSPIEL · WIRTSCHAFT P2 (compte 4, 22.12.2026 ; AU-4.2k) — LE BÂTIMENT DE L'ARGENT, dessiné sous l'intérieur de Finanzen et de
//  Statistik und Rechnung : six pièces, du Vertrag à la Bilanz. Le même bâtiment ouvert que les Belege (ville-uploads/Weg.jsx#WegBild).
//  Clé planspiel:wirtschaft_1222, chargé par import() (host/pied1221/wirtschaftGeldweg.js). Montants : wirtschaftGeld1222.js — sans ce
//  droit, RIEN n'est lu et le bâtiment n'est pas posé (la section Wirtschaft dit déjà pourquoi chez Finanzen ; ici, la même phrase).
//  Toucher un projet ouvre sa fiche : ses six étapes, chaque montant justifié ou le nom de ce qui manque. Rien n'est écrit.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { ansichtenVon } from "../../../../../lib/roles.js";
import { ziel } from "../../../lesen/innen/modell1222/domaenen/_w3.js";
import { BAU_CSS } from "../../../lesen/innen/modell1222/bild/stil.js";
import { WegBild } from "../ville-uploads/Weg.jsx";
import { betraegeSicht } from "../../wirtschaftGeld1222.js";
import { geldwegModell } from "./geldweg.js";
import { Wirkung } from "./Wirkung.jsx";

const CSS = `
.wg{margin:1rem 0 0;padding:1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tinte,#F2F7FA)}
.wg .el-kopf p b{color:var(--ps-gold,#FFD27A);font-weight:650}
.wg .wg-neu{min-height:2.75rem;padding:0 1rem;border:1px solid var(--akzent,#5BC0EB);border-radius:62.5rem;background:transparent;color:inherit;font:inherit;cursor:pointer}
@media (max-width:47.99em){.wg{padding:.75rem .5rem}}
`;
const NAMEN = { finanzen: "Finanzen", statistiker: "Statistik und Rechnung" };
/** L'écran où compléter ou décider, par pièce ; seulement s'il est ouvert au profil. */
const WOHIN = { vertrag: ["projekte", "Projekt öffnen"], geplant: ["projekte", "Projekt öffnen"], gebunden: ["unterkunft", "Mietverträge öffnen"], erbracht: ["statzuord", "Kosten zuordnen"], abweichung: ["rentab", "Kosten der Baustelle öffnen"], bilanz: ["rentab", "Kosten der Baustelle öffnen"] };
const gesteFuer = (rechte) => (id) => { const [v, name] = WOHIN[id], z = rechte.includes(v) ? ziel(v) : null; return z ? { id: `${id}-oeffnen`, name, ziel: z } : null; };

const lesenEcht = (o) => import("./geldwegLesen.js").then((m) => m.geldwegLesen(o));

export default function Geldweg({ ort, profil = null, heute = null, lesen = lesenEcht, sicht = betraegeSicht, start = null }) {
  const recht = sicht(profil), darf = recht.darf === true, [s, setS] = useState(start ? { stand: "ok", d: start } : { stand: "laedt" }), [runde, setRunde] = useState(0);
  useEffect(() => {
    if (!darf || !heute) return undefined;
    let lebt = true;
    Promise.resolve().then(() => lesen({ heute, neu: runde > 0 })).then((d) => { if (lebt) setS({ stand: "ok", d }); }, () => { if (lebt) setS({ stand: "fehler" }); });
    return () => { lebt = false; };
  }, [darf, heute, runde]);   // eslint-disable-line react-hooks/exhaustive-deps
  const M = useMemo(() => (s.d ? geldwegModell({ bild: s.d.bild, G: s.d.gebunden, geste: gesteFuer(ansichtenVon(profil)) }) : null), [s, profil]);
  const satz = !darf ? recht.hinweis : s.stand === "laedt" ? "Der Weg des Geldes wird gelesen …" : s.stand === "fehler" ? "Der Weg des Geldes ist nicht gelesen." : null;
  return (
    <section className="wg" data-wirt-geldweg={ort} data-wirt-stand={darf ? s.stand : "verborgen"} aria-label="Der Weg des Geldes">
      <style>{BAU_CSS}{CSS}</style>
      <div className="el"><header className="el-kopf"><p><b>Der Weg des Geldes</b> · vom Vertrag bis zur Bilanz</p></header>
        {satz ? <p role="status">{satz}</p> : null}
        {darf && s.stand === "fehler" ? <button type="button" className="wg-neu" onClick={() => { setS({ stand: "laedt" }); setRunde(runde + 1); }}>Neu lesen</button> : null}</div>
      {darf && M ? <WegBild modell={M} name={NAMEN[ort] || ""} art="Projekte" tor={["Beginnt mit", "dem Vertrag"]} /> : null}
      {darf && s.d && s.d.wirkung ? <Wirkung tabelle={s.d.wirkung} /> : null}
    </section>
  );
}
