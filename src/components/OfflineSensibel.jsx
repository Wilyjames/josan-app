// ============================================================
//  11.11.2026 · LOT G 1 — CE QUE LE BANDEAU DIT D'UNE SAISIE HORS LIGNE GARÉE
//  POUR UN CHAMP SENSIBLE (heures, paie, argent, quantités, statut).
//
//  La file (lib/storage.js, cause « sensibel ») n'a RIEN écrit : elle a gardé
//  la saisie et les deux valeurs de chaque champ changé des deux côtés. Ici on
//  les montre, en allemand, champ par champ : « Ende: deine Eingabe 14:00 ·
//  inzwischen gespeichert 13:00 ». Les trois gestes vivent dans OfflineLeiste
//  (« Meine Eingabe senden », « Gespeicherten Wert behalten », « Verwerfen »).
//  Aucune classe neuve : celles du bandeau (styles.js n'est pas touché).
//  Banc : src/__tests__/lot-g-1111/offline-sensibel-anzeige.test.jsx
// ============================================================
import { tt } from "../i18n.js";
import { istSensibelGeparkt, sensibelZeilen, SENSIBEL_SATZ, SENSIBEL_MEINS_WORT, SENSIBEL_SERVER_WORT, SENSIBEL_LEER, SENSIBEL_WEITERE } from "../lib/offlineSensibel.js";

const wert = (v) => (v == null || v === "" ? tt(SENSIBEL_LEER) : v);

export function OfflineSensibel({ eintrag }) {
  if (!istSensibelGeparkt(eintrag)) return null;
  const { zeilen, weitere } = sensibelZeilen(eintrag);
  return (
    <span className="off-wartend" role="alert" data-sensibel={eintrag.key}>
      {tt(SENSIBEL_SATZ)}{" "}
      {zeilen.map((z, i) => (
        <span key={z.pfad + "|" + i} className="off-alt" title={z.pfad}>
          <b>{tt(z.name)}</b>: {tt(SENSIBEL_MEINS_WORT)} <b>{wert(z.meins)}</b> · {tt(SENSIBEL_SERVER_WORT)} <b>{wert(z.server)}</b>{i < zeilen.length - 1 || weitere > 0 ? "; " : ""}
        </span>))}
      {weitere > 0 && <span className="off-alt">+{weitere} {tt(SENSIBEL_WEITERE)}</span>}
    </span>
  );
}
