// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026, OUI M4 …zv0x) — LES 8 SOURCES DU GARDIEN, CÔTÉ SERVEUR.
//  Même contrat que src/modules/kraftstoff/schaetzQuellen.js (la référence « navigateur ») : 8 fonctions async.
//  Chaque source relit selon le MÊME interrupteur que l'app (la carte lue au moment de l'exécution) et n'applique
//  QUE les normaliseurs de l'app, importés tels quels (modules purs) :
//   weeks        : read_from.planung (kv | dual | tables ; absent = « tables », TEAM_STANDARD de planung.js).
//                  kv / dual : plan:index puis plan:week:<tag> → unpackWeek (planung.js wochenLesen, branche KV).
//                  tables : EN LECTURE SEULE (planAusTabellen) : index = union plan:index + plan_wochen (comme
//                  indexMitEntscheidung), semaine = netz_plan_wochen_lesen (service_role seul, telle que plan_woche_lesen
//                  la rend ; plan_wochen_lesen refuse un appel sans compte), sinon la copie KV. L'app ne rapproche pas à la
//                  lecture (quellenRegister : abgleichBeimLesen("planung") = false) : la table fait foi. Le banc le tient.
//   mitarbeiter, preisEurL : normSd(app:stammdaten). L'app lit verschmelzen(sd, lohnsaetze) dans TOUS les modes ;
//                  les taux (LOHN_FELDER) ne touchent ni mitarbeiter ni preis : le serveur ne lit pas la paie. Le banc le prouve.
//   anfragen, regeln : state:fuelreq → norm → leitstandAus / verbrauchRegelnAus (kraftstoff/fuelreqRein.js).
//   fahrzeuge    : read_from.kraftstoff = « tables » → table fahrzeuges (FAHRZEUG_SPALTEN, fahrzeugZeileAus), en panne → KV ;
//                  sinon state:fuhrpark → norm (fuhrpark/fuhrparkRein.js) → listeFuerAnfrage (fuhrpark/logic.js).
//   matrix, unterkuenfte : kvQuelle.js.
//  `db` : appState(key), tuer(keys) (voir kvQuelle.js), fahrzeugeZeilen() → lignes de fahrzeuges (projection,
//  status ≠ stillgelegt, triées par kennzeichen), planWochen() → [{ tag, monday }] (kopf posé, non supprimées),
//  planWochenLesen(lundis) → [{ montag, woche }] ; lève sur erreur.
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

/** Le plan en mode « tables », lu comme l'écran (planungRepository.listWeeks + wochenLesen), SANS aucune écriture.
 *  Plus strict que l'app : une lecture tombée lève (rien n'est écrit), là où l'écran se replie. */
async function planAusTabellen({ db, karte, heuteIsoTag }) {
  const ausKv = await kvLesen(db, "plan:index", karte, null);
  const zeilen = (await db.planWochen()).filter((z) => z && z.tag);
  const bekannt = new Set(ausKv || []);
  const idx = !ausKv || !ausKv.length ? (zeilen.length ? zeilen.map((z) => z.tag) : null)
    : [...ausKv, ...zeilen.map((z) => z.tag).filter((t) => !bekannt.has(t))];
  if (idx == null) throw new Error("plan:index nicht lesbar");
  const tags = [...new Set(nahe(idx, heuteIsoTag))];
  const meine = zeilen.filter((z) => tags.includes(z.tag));
  if (meine.some((z) => !z.monday)) throw new Error("plan_wochen: Woche ohne Montag");
  const gelesen = meine.length ? await db.planWochenLesen([...new Set(meine.map((z) => z.monday))]) : [];
  const wochen = [];
  for (const tag of tags) {
    const z = meine.find((x) => x.tag === tag);
    if (z) {
      const amTag = gelesen.filter((g) => g && g.montag === z.monday);
      const g = amTag.find((x) => x.woche && x.woche.tag === tag)
        || (amTag.length === 1 && zeilen.filter((x) => x.monday === z.monday).length === 1 ? amTag[0] : null);
      if (!g || !g.woche) throw new Error("plan: Woche der Tabellen nicht gelesen");
      wochen.push(unpackWeek(g.woche));
    } else {
      const p = await kvLesen(db, "plan:week:" + tag, karte, null);
      wochen.push(p ? unpackWeek(p) : null);
    }
  }
  return wochen.filter(Boolean);
}

export function serverQuellen({ db, karte, heuteIsoTag }) {
  let sd = null;
  const stamm = async () => (sd ||= normSd(await kvLesen(db, "app:stammdaten", karte, null)));
  let fr = null;
  const fuelreq = async () => (fr ||= fuelNorm(await kvLesen(db, "state:fuelreq", karte, null)));
  return {
    weeks: async () => {
      if (planungModus(karte) === "tables") return planAusTabellen({ db, karte, heuteIsoTag });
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
