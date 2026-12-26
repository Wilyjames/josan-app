// ============================================================
//  REPRISE 15.12.2026 — hotfix:rest_1215, R56 (reste de la correction 12, Autonomie). Fiche : docs/schalter/hotfix-rest-1215.md.
//  Sous le gros chiffre de la carte de l'autopilote (« Heute automatisch ausgeführt (laut Protokoll) »), ce que le protocole
//  du jour dit, séparé : les Erinnerungen, les Vorgänge touchés (dont encore ouverts) et les Vorgänge abgeschlossen.
//  Deux relances du même cas ouvert : « 2 Erinnerungen · 1 Vorgang, 1 davon noch offen · 0 abgeschlossen » — jamais « 2 erledigt ».
//  Lecture SEULE : netz_zwilling_verlauf (1 jour), celle que la Steuerung lit déjà (Leitung ; le serveur en retire la paie).
//  Montée par AutopilotKarte seulement clé AN et s'il y a au moins une exécution du jour ; AUS : jamais montée, rien lu.
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { ZpZahl } from "../../zwillingRegler/premium/Teile.jsx";
import { cockpitZiel } from "../../zwillingRegler/premium/kachelKnopf1214.jsx";
import { berlinTag } from "../../../lib/dates.js";
import { autopilotTeile, autopilotTeileZahlen } from "../../../lib/hotfixRest1215.js";

/** La lecture réelle : le verlauf d'un jour (steuerungRepository, chargé seulement ici). */
async function protokollHeuteLesen() {
  const { steuerungRepository } = await import("../netzVorschlaege.js");
  return steuerungRepository.verlauf(1);
}

export default function AutopilotTeile({ lesen = protokollHeuteLesen, jetzt = undefined }) {
  const [stand, setStand] = useState({ laedt: true, teile: null });
  const tabRunde = useTabellenRunde(/^netz_|^zwilling_auftraege$/); useEffect(() => {
    let lebt = true;
    Promise.resolve().then(() => lesen()).then(
      (v) => { if (lebt) setStand({ laedt: false, teile: autopilotTeile(v, berlinTag(jetzt ?? new Date()), berlinTag) }); },
      () => { if (lebt) setStand({ laedt: false, teile: null }); });
    return () => { lebt = false; };
  }, [lesen, jetzt, tabRunde]);
  const t = stand.teile;
  const ziel = (z) => (z.key === "vorgaenge" && t && t.offen > 0 ? cockpitZiel("laufen", t.offen)
    : { titel: t ? "Nichts zu öffnen — die Zahl kommt aus dem Protokoll des Tages" : "Nichts zu öffnen — noch nicht gelesen", onClick: null });
  return (
    <>
      {autopilotTeileZahlen(t, stand.laedt).map((z) => (
        <ZpZahl key={z.key} label={tt(z.label)} wert={z.wert} fuss={tt(z.fuss)} ton={z.wert ? "akzent" : undefined}
          anker={`autopilot-rest-${z.key}`} ziel={ziel(z)} />
      ))}
    </>
  );
}
