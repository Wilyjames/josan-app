// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — LE DÉCLENCHEUR DU PILOTE DES RESSOURCES.
//  Monté dans un écran d'un profil du module (Fahrgemeinschaft › Vorschläge ; PSA : porté par le Netz, S110), avec les MAINS de cet
//  écran (haende.js) et la situation qu'il a déjà lue (lage). Lecteur unique d'AUTO, domaine « res » : clé autopilot:res_1214
//  ou zwilling:autopilot_1214 AUS, ou niveau < 4 : rien de monté, rien lu, rien écrit — l'écran d'aujourd'hui, bit pour bit.
//  Clés AN : un passage quand la situation change (plafond 25 gestes, une seule fois par geste et par onglet),
//  trace au Verlauf existant. Ne rend rien à l'écran.
//  La carte (« Heute automatisch erledigt » / « Wartet auf dich ») : vue prête (RessourcenAutopilotAnsicht, karte.js),
//  NON montée — elle lira netz_automatik_heute quand AUTO l'expose (décision DOK 14.12 : pas de 2e compteur).
// ============================================================
import { useEffect, useMemo, useRef } from "react";
import { tt } from "../../i18n.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { autopilotRessourcenAn } from "./schalter.js";
import { ressourcenPlanen } from "./planer.js";
import { ressourcenAusfuehren, VERLAUF_AKTION } from "./ausfuehren.js";
import "./ressourcen-autopilot-1214.css";

async function verlaufStandard(e) {
  const { logEreignis } = await import("../../lib/verlauf.js");
  return logEreignis(e);
}

/** Les gestes menés dans cet onglet (jamais deux traces pour le même geste). */
const ERLEDIGT = new Set();

/** Le passage, sans React : planifie, garde les gestes qui ont une main ici, exécute. Rend le résultat de l'exécuteur. */
export async function ressourcenLauf({ lage, haende, an, verlauf = verlaufStandard, jetzt = new Date(), erledigt = ERLEDIGT }) {
  if (!an) return { lauf: "aus", ergebnisse: [] };
  const heute = berlinTag(jetzt);
  const h = Object.fromEntries(Object.entries(haende || {}).filter(([, f]) => typeof f === "function"));
  const gesten = ressourcenPlanen(lage, { heute, morgen: berlinTagPlus(heute, 1) })
    .filter((g) => h[g.geste && g.geste.art]);
  if (!gesten.length) return { lauf: "an", ergebnisse: [], ausgefuehrt: 0 };
  return ressourcenAusfuehren(gesten, { haende: h, an, erledigt, verlauf: (e) => { Promise.resolve(verlauf(e)).catch(() => {}); } });
}

export default function RessourcenAutopilot({ lage, haende, bereit = true, an = autopilotRessourcenAn(), verlauf = verlaufStandard }) {
  const laeuft = useRef(false);
  const signatur = useMemo(() => (an ? JSON.stringify(lage || null) : ""), [an, lage]);

  useEffect(() => {
    if (!an || !bereit || laeuft.current) return;
    laeuft.current = true;
    ressourcenLauf({ lage, haende, an, verlauf })
      .catch(() => {})
      .finally(() => { laeuft.current = false; });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un passage par situation (signature), pas par rendu
  }, [an, bereit, signatur]);

  return null;
}

/** La vue de la carte (chiffres déjà prêts par karte.js) — sans lecture ; montée quand AUTO expose netz_automatik_heute. */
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
