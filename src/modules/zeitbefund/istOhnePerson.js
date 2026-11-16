// ============================================================
//  D6 (14.11.2026, M2.a2-droits) — « STUNDEN OHNE PERSON ».
//
//  Réponse du propriétaire (14.11 04:00Z) : les heures sans personne se
//  rattachent PAR L'APP, pas par un outil SQL. Le Lohnmanager (droit réglable
//  `sonder.ist_person_zuordnen`, standard : Administrator, Geschäftsführung,
//  Lohn) voit les cases de `state:ist` qui n'ont pas de personne et les
//  rattache. L'écriture passe par la RPC `ist_person_zuordnen` (migration
//  20261113433120), qui juge le droit, refuse une case qui a déjà une personne
//  ou un mois clos, pose `maId` + la marque `zugeordnet` et journalise
//  (event_log « ist_person_zugeordnet »).
//
//  INTERRUPTEUR `read_from["zeit:ist_person_zuordnen"]` (AUS par défaut) :
//  AUS → aucun bouton, et le serveur refuse (42501) — l'écran au bit près
//  comme aujourd'hui.
//
//  LA LISTE : une case sans `maId` dont la cellule du plan n'a pas de maId
//  (personne effective : abgerechnet, puis gemeldet — comme le serveur,
//  kvs_ist_person). Le Vorschlag est la fiche Stammdaten au MÊME nom, s'il n'y
//  en a qu'une ; sinon rien n'est proposé (le doute n'invente pas de lien).
//  Une case dont la cellule porte un maId n'est pas listée : le serveur lui
//  donne déjà cette personne.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { clean, namensSchluessel } from "../../lib/format.js";
import { effektiveZelle } from "../../lib/woche.js";
import { sGet, gelesenVersion, versionVergessen } from "../../lib/storage.js";
import { istSchluesselTeile, istZelle } from "./istMaId.js";

export const ZUORDNEN_SCHALTER = "zeit:ist_person_zuordnen";
export const ZUORDNEN_RECHT = "sonder.ist_person_zuordnen";
export const IST_KEY = "state:ist";

const karteVon = (karte) => {
  try { const k = karte || readFromKarte(); return k && typeof k === "object" ? k : {}; } catch { return {}; }
};
/** L'interrupteur est-il sur « an » ? Toute erreur = AUS. */
export const zuordnenAn = (karte = null) => karteVon(karte)[ZUORDNEN_SCHALTER] === "an";
/** Ce profil porte-t-il le droit (table role_permissions lue, sinon le standard du catalogue) ? */
export const zuordnenRecht = (drole) => rechtOderStandard(ZUORDNEN_RECHT, String(drole == null ? "" : drole).trim(), standardRollen(ZUORDNEN_RECHT) || []);
/** Le bouton se montre-t-il ? Interrupteur AN ET droit. */
export const zuordnenSichtbar = (drole, karte = null) => zuordnenAn(karte) && zuordnenRecht(drole);

/** Le Vorschlag d'un nom : la fiche au même nom (casse et espaces ignorés), si elle est seule. */
export function vorschlagFuer(name, stammdaten) {
  const n = namensSchluessel(name);
  if (!n) return { maId: "", grund: "kein_name" };
  const fiches = (stammdaten && Array.isArray(stammdaten.mitarbeiter) ? stammdaten.mitarbeiter : [])
    .filter((m) => m && clean(m.id) && namensSchluessel(m.name) === n);
  const ids = [...new Set(fiches.map((m) => clean(m.id)))];
  if (ids.length === 1) return { maId: ids[0], grund: "eindeutig" };
  return { maId: "", grund: ids.length ? "mehrdeutig" : "keine_fiche" };
}

/** Les cases sans personne. `wochen` : { [weekTag]: semaine (empaquetée ou non) }.
 *  Rend { faelle: [...], ohneWoche: n } — une case dont la semaine n'est pas lue est
 *  comptée à part (on ne sait pas si sa cellule a une personne). */
export function ohnePersonListe({ ist, wochen, stammdaten }) {
  const I = ist && typeof ist === "object" && !Array.isArray(ist) ? ist : {};
  const W = wochen && typeof wochen === "object" ? wochen : {};
  const faelle = [];
  let ohneWoche = 0;
  for (const key of Object.keys(I).sort()) {
    const v = I[key];
    if (!v || typeof v !== "object" || clean(v.maId)) continue;
    const ort = istSchluesselTeile(key);
    if (!ort) continue;
    const pd = istZelle(W[ort.weekTag], ort);
    if (!pd) { ohneWoche += 1; continue; }
    const eff = effektiveZelle(pd);
    if (clean(eff.maId)) continue;
    const vs = vorschlagFuer(eff.name, stammdaten);
    faelle.push({ key, weekTag: ort.weekTag, tag: ort.d, von: clean(v.von), bis: clean(v.bis),
      name: clean(eff.name), vorschlag: vs.maId, vorschlagGrund: vs.grund, geprueft: !!v.geprueft });
  }
  return { faelle, ohneWoche };
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Rattache. `eintraege` : [{ key, maId, quelle? }]. Lit `state:ist` FRAÎCHE (sa version),
 *  vérifie que chaque case est encore sans personne, puis appelle la RPC. Rend
 *  { ok: true, zugeordnet } ou { ok: false, fehler } — rien n'est écrit en cas de refus. */
export async function personenZuordnen(eintraege, { rpc = echtesRpc } = {}) {
  const liste = (Array.isArray(eintraege) ? eintraege : []).map((e) => ({ key: clean(e && e.key), maId: clean(e && e.maId), quelle: "hand" }))
    .filter((e) => e.key && e.maId);
  if (!liste.length) return { ok: false, fehler: "Keine Zuordnung gewählt." };
  try { versionVergessen(IST_KEY); } catch { /* rien */ }
  const I = (await sGet(IST_KEY, {})) || {};
  const gv = gelesenVersion(IST_KEY);
  if (!gv || gv.v == null) return { ok: false, fehler: "Die Stunden konnten nicht frisch gelesen werden — nichts wurde geschrieben." };
  const schon = liste.filter((e) => !I[e.key] || typeof I[e.key] !== "object" || clean(I[e.key].maId));
  if (schon.length) return { ok: false, fehler: "Inzwischen geändert — bitte neu laden. Nichts wurde geschrieben." };
  try {
    const r = await rpc("ist_person_zuordnen", { p_version: Number(gv.v), p_eintraege: liste });
    try { versionVergessen(IST_KEY); } catch { /* rien */ }
    return { ok: true, zugeordnet: Number(r && r.zugeordnet) || liste.length };
  } catch (e) {
    return { ok: false, fehler: clean(e && e.message) || "Nicht gespeichert." };
  }
}
