// ============================================================
//  ba04-8 (P03c, gel 39) — LE CONSTAT CORRIGÉ RETIRE SA KRANKMELDUNG.
//  INTERRUPTEUR : `read_from["abwesenheit:krank_df_zuruecknehmen"] = "an"`.
//  AUS (défaut, carte illisible comprise) = la prod d'aujourd'hui : « ↩ Feststellung zurücknehmen »
//  remet le constat à « offen » et la Krankmeldung krank-df ouverte par lui reste « eingereicht ».
//  EIN : le retour à « offen » d'un constat « nicht durchgeführt — krank » la retire (storniert, motif,
//  Verlauf) par la porte `abwesenheitTor.ausDurchfuehrungErledigen` ; une porte refusée sonne la Verwaltung.
//  Fiche : docs/schalter/abwesenheit-krank-df-zuruecknehmen.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const KRANK_DF_ZURUECKNEHMEN_SCHALTER = "abwesenheit:krank_df_zuruecknehmen";
/** AUS par défaut ; une carte illisible vaut AUS. */
export function krankDfZuruecknehmenAn() { try { return schalterAn(KRANK_DF_ZURUECKNEHMEN_SCHALTER); } catch { return false; } }
