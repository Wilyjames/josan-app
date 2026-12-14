// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — LE DÉCLENCHEUR ET LA CARTE DU PILOTE DES RESSOURCES.
//  Monté dans un écran d'un profil du module (Entscheidungsfeld, PSA, Fahrgemeinschaft › Vorschläge), avec les MAINS
//  de cet écran (haende.js) et la situation qu'il a déjà lue (lage). Clés AUS (autopilot:ressourcen_1214 ou
//  zwilling:autopilot_1214) : rien de monté, rien lu, rien écrit — l'écran d'aujourd'hui, bit pour bit.
//  Clés AN : un passage quand la situation change (plafond 25 gestes, journal serveur = une fois pour tout le monde),
//  puis la carte « Heute automatisch erledigt » / « Wartet auf dich » (ressourcen_autopilot_1214_heute).
//  Le bouton « Einspruch » d'un geste en attente l'annule (ressourcen_autopilot_1214_widersprechen).
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { autopilotRessourcenAn } from "./schalter.js";
import { ressourcenPlanen } from "./planer.js";
import { ressourcenAusfuehren, VERLAUF_AKTION } from "./ausfuehren.js";
import { ressourcenKarte } from "./karte.js";
import "./ressourcen-autopilot-1214.css";

async function rpcStandard(name, args) {
  const { supabase } = await import("../../supabase.js");
  return supabase.rpc(name, args);
}
async function verlaufStandard(e) {
  const { logEreignis } = await import("../../lib/verlauf.js");
  return logEreignis(e);
}

/** Le passage, sans React : planifie, garde les gestes qui ont une main ici, exécute. Rend le résultat de l'exécuteur. */
export async function ressourcenLauf({ lage, haende, an, rpc = rpcStandard, verlauf = verlaufStandard, jetzt = new Date() }) {
  if (!an) return { lauf: "aus", ergebnisse: [] };
  const heute = berlinTag(jetzt);
  const h = Object.fromEntries(Object.entries(haende || {}).filter(([, f]) => typeof f === "function"));
  const gesten = ressourcenPlanen(lage, { heute, morgen: berlinTagPlus(heute, 1) })
    .filter((g) => h[g.geste && g.geste.art]);
  if (!gesten.length) return { lauf: "an", ergebnisse: [], ausgefuehrt: 0 };
  return ressourcenAusfuehren(gesten, { rpc, haende: h, an, verlauf: (e) => { verlauf(e); } });
}

export default function RessourcenAutopilot({ lage, haende, bereit = true, karte = true, an = autopilotRessourcenAn(), rpc = rpcStandard, verlauf = verlaufStandard }) {
  const [heute, setHeute] = useState(null);
  const [neu, setNeu] = useState(0);
  const laeuft = useRef(false);
  const signatur = useMemo(() => (an ? JSON.stringify(lage || null) : ""), [an, lage]);

  useEffect(() => {
    if (!an || !bereit || laeuft.current) return undefined;
    let lebt = true;
    laeuft.current = true;
    ressourcenLauf({ lage, haende, an, rpc, verlauf })
      .then((r) => { if (lebt && r && r.ausgefuehrt) setNeu((n) => n + 1); })
      .catch(() => {})
      .finally(() => { laeuft.current = false; });
    return () => { lebt = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un passage par situation (signature), pas par rendu
  }, [an, bereit, signatur]);

  useEffect(() => {
    if (!an || !karte) return undefined;
    let lebt = true;
    Promise.resolve(rpc("ressourcen_autopilot_1214_heute", {}))
      .then((r) => { if (lebt && r && !r.error && r.data) setHeute(r.data); })
      .catch(() => {});
    return () => { lebt = false; };
  }, [an, karte, neu, rpc]);

  if (!an || !karte) return null;
  const k = ressourcenKarte(heute);
  if (!k) return null;
  const widersprechen = async (id) => {
    try {
      const r = await rpc("ressourcen_autopilot_1214_widersprechen", { p_id: id, p_grund: "Einspruch über die Karte" });
      if (r && !r.error) setNeu((n) => n + 1);
    } catch { /* la carte se relit au prochain passage */ }
  };
  return <RessourcenAutopilotAnsicht k={k} onEinspruch={widersprechen} />;
}

/** La vue seule (chiffres déjà prêts) — sans lecture. */
export function RessourcenAutopilotAnsicht({ k, onEinspruch = null }) {
  if (!k) return null;
  return (
    <section className="res-auto" data-res-auto="1214" data-anker="ressourcen.autopilot" data-verlauf-aktion={VERLAUF_AKTION} aria-label={tt("Ressourcen-Autopilot")}>
      <div className="res-auto-zahlen">
        <div className="res-auto-zahl" data-art="erledigt">
          <span className="res-auto-wert">{k.erledigt}</span>
          <span className="res-auto-label">{tt("Heute automatisch erledigt")}</span>
        </div>
        <div className="res-auto-zahl" data-art="wartet" data-leer={k.wartet.length === 0 ? "ja" : undefined}>
          <span className="res-auto-wert">{k.wartet.length}</span>
          <span className="res-auto-label">{tt("Wartet auf dich")}</span>
        </div>
      </div>
      {k.jeModul.length > 0 && (
        <p className="res-auto-module">{k.jeModul.map((m) => `${tt(m.name)}: ${m.n}`).join(" · ")}</p>
      )}
      <p className="res-auto-satz">{tt(k.satz)}</p>
      {k.wartet.length > 0 && (
        <ul className="res-auto-liste">
          {k.wartet.map((w) => (
            <li key={w.id} className="res-auto-zeile">
              <span className="res-auto-grund">{w.name ? `${tt(w.name)} · ` : ""}{w.grund}</span>
              <span className="res-auto-frist">{tt("noch")} {w.std} {tt("Std.")}</span>
              {onEinspruch && (
                <button type="button" className="res-auto-einspruch" onClick={() => onEinspruch(w.id)}>{tt("Einspruch")}</button>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="res-auto-bleibt">{tt(k.bleibt)}</p>
    </section>
  );
}
