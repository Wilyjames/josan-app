// ZWILLING-LOHN 1224 (Z4, tranché par COORD4 le 24.12) — « LOHN BEZAHLT » : la confirmation de l'Administrator, par mois et par personne (migration 20261224000600).
//  Aucun montant ne part ni ne revient, aucun virement : l'app note seulement que c'est fait, quand, et par qui. Le serveur juge le droit ; ici on demande et on dit la réponse.
import { DEMO, istGlobalDemo, istTeamModus } from "../../lib/storage.js";
import { logEreignis } from "../../lib/verlauf.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";

const s = (x) => String(x ?? "").trim(), FEHLT = new Set(["PGRST202", "42883"]);
export const darfAuszahlung = (profil) => profil === "master";   // comme dans l'Ablauf « Monatsabschluss Stunden und Lohn », étape 6
export const darfAuszahlungLesen = (profil) => ["lohn", "chefin", "master"].includes(profil);   // wie lohn_auszahlung_garde am Server : wer nicht darf, fragt nicht
const echt = async (name, args) => { const { supabase } = await import("../../supabase.js"); if (!supabase) return { error: { code: "PGRST202" } }; return supabase.rpc(name, args); };

/** @returns [{ monat, person, bezahltAm, von, ts (l'heure de la confirmation), zurueck: null | { von, grund } }] ; null = nicht gelesen ; undefined = le serveur n'a pas (encore) cette porte, l'étape n'existe pas */
export async function auszahlungenLesen(rpc = echt) {
  if (rpc === echt && (DEMO || istGlobalDemo() || !istTeamModus())) return undefined;
  let r; try { r = await rpc("lohn_auszahlungen_lesen", {}); } catch { return null; }
  if (r && r.error) return FEHLT.has(s(r.error.code)) ? undefined : null;
  return r && Array.isArray(r.data) ? r.data.map((x) => ({ monat: s(x.monat), person: s(x.person), bezahltAm: s(x.bezahlt_am).slice(0, 10), von: s(x.von), ...(x.ts ? { ts: s(x.ts) } : {}), zurueck: x.zurueck_ts ? { von: s(x.zurueck_von), grund: s(x.zurueck_grund) } : null })) : null;
}
const FEHLER = Object.freeze({ "42501": "Nur die Administration bestätigt die Auszahlung.", "22023": "Nicht gespeichert: Bitte Tag, Personen und Grund prüfen." });
// la preuve est dans la table ; le Verlauf la montre au même endroit que le reste de la paie, sans nom ni montant (« spure » : la porte que le banc K-1676 lit)
async function spure({ aktion, monat, nachher, grund = null, details }) {
  try { const a = verlaufAkteur() || {}; await logEreignis({ domaene: "lohn", aktion, akteur: s(a.name) || null, rolle: s(a.drole) || null, vorher: null, nachher, grund, ref: { monat }, details }); } catch (e) { console.warn("[lohn-auszahlung] Verlauf", String((e && e.message) || e).slice(0, 120)); }
}
async function schreiben(rpc, name, args, danach) {
  let r; try { r = await rpc(name, args); } catch (e) { r = { error: e }; }
  if (!r || r.error || !r.data) return { fehler: FEHLER[s(r && r.error && r.error.code)] || "Nicht gespeichert. Bitte noch einmal versuchen." };
  await danach(r.data);
  return r.data;
}
export const auszahlungBestaetigen = ({ monat, personen, am }, rpc = echt) => schreiben(rpc, "lohn_auszahlung_bestaetigen", { p_monat: monat, p_personen: personen, p_bezahlt_am: am },
  (details) => spure({ aktion: "lohn_auszahlung_bestaetigt", monat, nachher: `bezahlt am ${am.split("-").reverse().join(".")}`, details }));
export const auszahlungZuruecknehmen = ({ monat, personen, grund }, rpc = echt) => schreiben(rpc, "lohn_auszahlung_zuruecknehmen", { p_monat: monat, p_personen: personen, p_grund: grund },
  (details) => spure({ aktion: "lohn_auszahlung_zurueck", monat, nachher: "nicht bezahlt", grund: grund || null, details }));
