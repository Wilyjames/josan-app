// ============================================================
//  V2 · lesen/repli22/serverUhrEcht.js (compte 2, I166) — R35 sur les VRAIES données (« fermer tous les navigateurs pendant une
//  échéance → les contrôles annoncés comme permanents continuent, ou leur indisponibilité est signalée ; aucun doublon à la
//  reconnexion »). Réel : la Wächter-Uhr du serveur (pg_cron, toutes les 5 Min.), lue par la fonction de lecture EXISTANTE
//  `public.waechter_uhr_stand()` (20261031122000_w1k2_waechter_uhr.sql : stable, security definer, aucune écriture, exécutable
//  par authenticated ; déjà lue par src/modules/notifications/waechterUhr.js). Aucune porte neuve, aucune migration.
//   · aktiv = false → « serverseitig aus : les contrôles ne tournent que navigateur ouvert » (indisponibilité SIGNALÉE) ;
//   · dernier Takt plus vieux que 15 Min. (3 Takte manqués) → « unterbrochen », signalé ;
//   · sinon → « laufen serverseitig weiter » (âge du Takt et du dernier Lauf, familles reprises).
//   · « aucun doublon à la reconnexion » : nicht gemessen (aucune source réelle des envois) — dit, jamais supposé.
//  Clé `concept:v2_server_uhr_echt_1219`, AUS. Fiche docs/schalter/concept-v2-server-uhr-echt-1219.md.
//  Profils : droit sonder.vollzugriff (repli : chefin, master). Mitarbeiter : rien lu. Aucun nom, aucun montant.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { echteDatenAn, darf, txt, NICHT_GELESEN, KEIN_RECHT } from "./gemeinsam.js";

export const V2_SERVER_UHR_ECHT = "concept:v2_server_uhr_echt_1219";
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict. */
export const serverUhrEchtAn = () => { try { return schalterAn(V2_SERVER_UHR_ECHT) === true && echteDatenAn(); } catch { return false; } };
export const PROFILE = Object.freeze(["chefin", "master"]);
export const TAKT_MAX_S = 15 * 60;
// I172e : les familles de Glocken reprises par le serveur, nommées en allemand (jamais le code brut ; inconnue → « weitere Kontrolle »)
export const FAMILIE_DE = Object.freeze({ "ks-beleg-mahnung": "Mahnung fehlender Tankbelege", "uk-bedarf": "Unterkunftsbedarf",
  "uk-leerstand": "Leerstand der Unterkünfte", "uk-freigabe": "Freigabe der Unterkünfte", "material-rueckgabe": "Materialrückgabe" });
export const familieDe = (k) => FAMILIE_DE[k] || "weitere Kontrolle";
const minuten = (s) => (s == null || !Number.isFinite(Number(s)) ? null : Math.floor(Number(s) / 60));
const alterDe = (s) => { const m = minuten(s); return m == null ? "nicht gemessen" : m < 120 ? `vor ${m} Min.` : `vor ${Math.floor(m / 60)} Std.`; };
export const DOPPELT = "Doppelte Meldung nach Wiederverbindung: nicht gemessen";

/** PUR : la valeur de waechter_uhr_stand() → { gelesen, zustand, text }. */
export function uhrBewerten(stand) {
  if (!stand || typeof stand !== "object" || typeof stand.aktiv !== "boolean") return { gelesen: false, text: `Serverseitige Kontrollen: ${NICHT_GELESEN}` };
  const familien = Array.isArray(stand.uebernommen) ? stand.uebernommen.map(txt).filter(Boolean) : [];
  const fam = familien.length ? `${familien.length} Familie(n) serverseitig: ${familien.map(familieDe).join(", ")}` : "keine Familie serverseitig übernommen";
  if (!stand.aktiv) return { gelesen: true, zustand: "aus", text: `Serverseitige Kontrollen: aus. Sie laufen nur, solange ein Browser offen ist: bei geschlossenen Browsern unterbrochen (Hinweis). ${DOPPELT}` };
  const t = stand.letzter_tick_alter_s;
  if (t == null || !Number.isFinite(Number(t)) || Number(t) > TAKT_MAX_S) {
    return { gelesen: true, zustand: "unterbrochen", text: `Serverseitige Kontrollen: unterbrochen (letzter Takt ${alterDe(t)}, erwartet alle 5 Min.). Hinweis: die Kontrollen laufen gerade nicht. ${fam} · ${DOPPELT}` };
  }
  const lauf = stand.letzter_lauf_ok === false ? `letzter Lauf ${alterDe(stand.letzter_lauf_alter_s)} mit Fehler` : `letzter Lauf ${alterDe(stand.letzter_lauf_alter_s)}`;
  return { gelesen: true, zustand: "laeuft", text: `Serverseitige Kontrollen: laufen weiter, auch ohne Browser (letzter Takt ${alterDe(t)}, ${lauf}). ${fam} · ${DOPPELT}` };
}

export async function serverUhrEchtLesen(client, { profil = "" } = {}) {
  if (!serverUhrEchtAn()) return { aus: true };
  if (!darf(profil, "sonder.vollzugriff", PROFILE)) return { aus: false, recht: false, text: KEIN_RECHT };
  let stand = null;
  try { const { data, error } = await client.rpc("waechter_uhr_stand"); stand = error ? null : data; } catch { stand = null; }
  const b = uhrBewerten(stand);
  return { aus: false, recht: true, gelesen: b.gelesen, quellen: { "waechter_uhr_stand()": b.gelesen ? "gelesen" : NICHT_GELESEN }, zustand: b.zustand || null,
    zeilen: b.gelesen && b.zustand !== "laeuft" ? [{ code: b.zustand === "aus" ? "KONTROLLEN_NUR_IM_BROWSER" : "KONTROLLEN_UNTERBROCHEN", text: b.text }] : [], text: b.text };
}
