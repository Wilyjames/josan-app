// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — LE DÉCLENCHEUR DU PILOTE DES RESSOURCES.
//  Monté dans un écran d'un profil du module (Fahrgemeinschaft › Vorschläge ; PSA : porté par le Netz, S112), avec les MAINS de cet
//  écran (haende.js) et la situation qu'il a déjà lue (lage). Lecteur unique d'AUTO, domaine « res » : clé autopilot:res_1214
//  ou zwilling:autopilot_1214 AUS, ou niveau < 4 : rien de monté, rien lu, rien écrit — l'écran d'aujourd'hui, bit pour bit.
//  Clés AN : un passage quand la situation change (plafond 25 gestes, une seule fois par geste et par onglet),
//  trace au Verlauf existant. Ne rend rien à l'écran.
//  La carte (« Heute automatisch erledigt » / « Wartet auf dich ») n'est PAS ici : RessourcenKarte.jsx, chez la GF, lit
//  je_bereich de netz_automatik_heute (AUTO, 120600 ; Leitung seule) — pas de 2e compteur.
// ============================================================
import { useEffect, useMemo, useRef } from "react"; import { useAutomatikDarf } from "../../lib/automatikTor.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { autopilotRessourcenAn } from "./schalter.js";
import { ressourcenPlanen } from "./planer.js";
import { ressourcenAusfuehren } from "./ausfuehren.js";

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
  const automatik = useAutomatikDarf(); const laeuft = useRef(false);
  const signatur = useMemo(() => (an ? JSON.stringify(lage || null) : ""), [an, lage]);

  useEffect(() => {
    if (!an || !automatik || !bereit || laeuft.current) return;
    laeuft.current = true;
    ressourcenLauf({ lage, haende, an, verlauf })
      .catch(() => {})
      .finally(() => { laeuft.current = false; });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un passage par situation (signature), pas par rendu
  }, [an, bereit, signatur, automatik]);

  return null;
}

