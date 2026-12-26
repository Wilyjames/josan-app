// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — LA CARTE DES RESSOURCES chez la GF (Zahlen-Cockpit), décision DOK 14.12.
//  « Heute automatisch erledigt: n » / « Wartet auf dich: n ». Un seul compteur : netz_automatik_heute() d'AUTO, clé
//  je_bereich.ressourcen (20261214120600 ; Leitung seule, 42501 sinon). Aucun 2e compteur, aucun nom, aucun montant.
//  Clés zwilling:autopilot_1214 ou autopilot:res_1214 AUS : rien monté, RIEN LU. Lecture tombée, droit refusé, serveur
//  sans je_bereich : rien à l'écran (l'écran d'aujourd'hui). Un bereich absent de je_bereich se lit 0 (règle d'AUTO).
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../lib/useTabellenRunde.js";
import { tt } from "../../i18n.js";
import { autopilotAn } from "../../lib/autopilot/autopilot.js";
import { ZpStil, ZpKarte, ZpKopf, ZpZahlen, ZpZahl } from "../zwillingRegler/premium/Teile.jsx";

/** Le nom du Bereich du code « res » dans le réglage d'AUTO (public.autopilot_bereich('res')). */
export const RES_BEREICH = "ressourcen";

export const RES_KARTE_TEXT = Object.freeze({
  marke: "Autopilot",
  titel: "Ressourcen",
  satz: "Fuhrpark, Material, Unterkunft, Fahrgemeinschaft und PSA laufen von allein – der Lohn bleibt bei dir.",
  erledigt: "Heute automatisch erledigt",
  wartet: "Wartet auf dich",
  wartetFuss: "Einspruch läuft – ohne Nein geschieht es von selbst.",
});

const ganz = (n) => (typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : 0);

/** Les deux chiffres de la carte, depuis la réponse de netz_automatik_heute() ; null = rien à montrer. */
export function ressourcenZahlen(automatik) {
  if (!automatik || typeof automatik !== "object" || typeof automatik.fehler === "string") return null;
  const je = automatik.je_bereich;
  if (!je || typeof je !== "object" || Array.isArray(je)) return null;
  const b = je[RES_BEREICH] && typeof je[RES_BEREICH] === "object" ? je[RES_BEREICH] : {};
  return Object.freeze({ erledigt: ganz(b.automatisch_heute), wartet: ganz(b.einspruch) });
}

async function lesenStandard() {
  const { automatikRepository } = await import("../tagesbericht/netzVorschlaege.js");
  return automatikRepository.heute();
}

/** La lecture, sans React : clés AUS → null sans RIEN lire ; toute erreur → null. */
export async function ressourcenKarteLaden({ an, lesen = lesenStandard } = {}) {
  if (!an) return null;
  try { return ressourcenZahlen(await lesen()); } catch { return null; }
}

/** La vue seule (chiffres prêts). */
export function RessourcenKarteAnsicht({ z }) {
  if (!z) return null;
  const T = RES_KARTE_TEXT;
  return (
    <div className="zp" data-res-karte="1214">
      <ZpStil />
      <ZpKarte ton="ok" label={tt(T.titel)}>
        <ZpKopf marke={tt(T.marke)} titel={tt(T.titel)} satz={tt(T.satz)} klein />
        <ZpZahlen label={tt(T.titel)}>
          <ZpZahl label={tt(T.erledigt)} wert={z.erledigt} ton="ok" anker="res-erledigt" />
          <ZpZahl label={tt(T.wartet)} wert={z.wartet} ton={z.wartet ? "akzent" : undefined} fuss={z.wartet ? tt(T.wartetFuss) : ""} anker="res-wartet" />
        </ZpZahlen>
      </ZpKarte>
    </div>
  );
}

export default function RessourcenKarte({ an = autopilotAn("res"), lesen = lesenStandard }) {
  const [z, setZ] = useState(null), runde = useTabellenRunde(/^(netz_motor_|tagesbericht_netz_vorschlaege$)/);   // 26.12 (echtzeit:tabellen_1226)
  useEffect(() => {
    if (!an) { setZ(null); return undefined; }
    let aktiv = true;
    ressourcenKarteLaden({ an, lesen }).then((r) => { if (aktiv) setZ(r); });
    return () => { aktiv = false; };
  }, [an, lesen, runde]);
  if (!an) return null;
  return <RessourcenKarteAnsicht z={z} />;
}
