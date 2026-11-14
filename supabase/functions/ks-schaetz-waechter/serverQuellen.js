// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026, OUI M4 …zv0x) — LES 8 SOURCES DU GARDIEN, CÔTÉ SERVEUR.
//  Même contrat que src/modules/kraftstoff/schaetzQuellen.js (la référence « navigateur ») : 8 fonctions async.
//  Chaque source relit selon le MÊME interrupteur que l'app (la carte lue au moment de l'exécution) et n'applique
//  QUE les normaliseurs de l'app, importés tels quels (modules purs) :
//   weeks        : read_from.planung (kv | dual | tables ; absent = « tables », TEAM_STANDARD de planung.js).
//                  kv / dual : plan:index puis plan:week:<tag> → unpackWeek (planung.js wochenLesen, branche KV).
//                  tables : PAS ENCORE BRANCHÉ (porte plan_wochen_lesen + tabellenAbgleichen, qui ÉCRIT) → la source
//                  lève, rien n'est écrit. DÉCLARÉ.
//   mitarbeiter, preisEurL : normSd(app:stammdaten). L'app lit verschmelzen(sd, lohnsaetze) dans TOUS les modes ;
//                  les taux (LOHN_FELDER) ne touchent ni mitarbeiter ni preis : le serveur ne lit pas la paie. Le banc le prouve.
//   anfragen, regeln : state:fuelreq → norm → leitstandAus / verbrauchRegelnAus (kraftstoff/fuelreqRein.js).
//   fahrzeuge    : read_from.kraftstoff = « tables » → table fahrzeuges (FAHRZEUG_SPALTEN, fahrzeugZeileAus), en panne → KV ;
//                  sinon state:fuhrpark → norm (fuhrpark/fuhrparkRein.js) → listeFuerAnfrage (fuhrpark/logic.js).
//   matrix, unterkuenfte : kvQuelle.js.
//  `db` : appState(key), tuer(keys) (voir kvQuelle.js), fahrzeugeZeilen() → lignes de fahrzeuges (projection,
//  status ≠ stillgelegt, triées par kennzeichen) ; lève sur erreur.
// ============================================================
import { kvLesen, unterkuenfteLesen, matrixLesen } from "./kvQuelle.js";
import { nahe } from "../../../src/modules/kraftstoff/schaetzNahe.js";
import { unpackWeek } from "../../../src/lib/woche.js";
import { normSd } from "../../../src/lib/lohn.js";
import { norm as fuelNorm, leitstandAus, verbrauchRegelnAus, fahrzeugZeileAus } from "../../../src/modules/kraftstoff/fuelreqRein.js";
import { norm as fuhrNorm } from "../../../src/modules/fuhrpark/fuhrparkRein.js";
import { listeFuerAnfrage } from "../../../src/modules/fuhrpark/logic.js";

const BACKENDS = ["kv", "dual", "tables"];
/** planungBackend() sans navigateur : la décision d'équipe lue, sinon « tables » (TEAM_STANDARD). */
export const planungModus = (karte) => { const v = karte && karte.planung; return BACKENDS.includes(v) ? v : "tables"; };
/** backendFuer("kraftstoff"). */
export const kraftstoffModus = (karte) => (karte && karte.kraftstoff === "tables" ? "tables" : "kv");

export function serverQuellen({ db, karte, heuteIsoTag }) {
  let sd = null;
  const stamm = async () => (sd ||= normSd(await kvLesen(db, "app:stammdaten", karte, null)));
  let fr = null;
  const fuelreq = async () => (fr ||= fuelNorm(await kvLesen(db, "state:fuelreq", karte, null)));
  return {
    weeks: async () => {
      if (planungModus(karte) === "tables") throw new Error("T40 e5: planung=tables serverseitig noch nicht angeschlossen");
      const idx = await kvLesen(db, "plan:index", karte, null);
      if (idx == null) throw new Error("plan:index nicht lesbar");
      const wochen = [];
      for (const tag of nahe(idx, heuteIsoTag)) {
        const p = await kvLesen(db, "plan:week:" + tag, karte, null);
        wochen.push(p ? unpackWeek(p) : null);
      }
      return wochen.filter(Boolean);
    },
    mitarbeiter: async () => (await stamm()).mitarbeiter,
    preisEurL: async () => +((await stamm()) || {}).preis || null,
    anfragen: async () => leitstandAus(await fuelreq()).anfragen,
    regeln: async () => verbrauchRegelnAus(await fuelreq()),
    fahrzeuge: async () => {
      if (kraftstoffModus(karte) === "tables") {
        try { return (await db.fahrzeugeZeilen()).map(fahrzeugZeileAus); } catch { /* comme l'app : retombe sur le KV */ }
      }
      const S = fuhrNorm(await kvLesen(db, "state:fuhrpark", karte, null));
      return listeFuerAnfrage(S.fahrzeuge, S.einstellungen);
    },
    matrix: () => matrixLesen(db, karte),
    unterkuenfte: () => unterkuenfteLesen(db, karte),
  };
}
