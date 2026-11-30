// ============================================================
//  T02 (12.11.2026, M1.ba-05, validé par le propriétaire 07:30Z) — DÉGÂT OU
//  UNFALL SUR TOUT VÉHICULE QUE LE MITARBEITER A UTILISÉ, AVEC PHOTO ET DATE.
//
//  Avant : « Panne melden » n'existait que sur le véhicule ATTRIBUÉ
//  (ProfilMaquette.jsx « meins »), sans type Unfall, toujours datée du jour.
//  Un homme qui accroche le Caddy du pool ou le bus de sa Fahrgemeinschaft
//  n'avait aucune porte.
//
//  La règle :
//   · « utilisé » = attribué maintenant, une période de Zuordnung à son id, un
//     PV (Übernahme/Rückgabe) à son id non révoqué, ou une Fahrgemeinschaft où
//     il est conducteur ou passager du véhicule ;
//   · Panne / Schaden / Unfall : le MÊME cycle que la panne d'aujourd'hui
//     (`typ: "panne"`, `panneStatus: "gemeldet"`, la nature dans `schadenArt`) —
//     le Fuhrpark la traite, le MA voit le statut, rien ne change en aval ;
//   · le moment est modifiable VERS LE PASSÉ : 7 jours au plus, au-delà avec un
//     motif ; jamais dans le futur ;
//   · photo (fotoId, chemin fotoAnhang.js) et lieu facultatifs.
//  Interrupteur `read_from["fuhrpark:schaden_jedes_fahrzeug"]`, AUS par défaut :
//  aucun bouton, l'app d'aujourd'hui. Porte serveur public.fuhrpark_schaden_melden
//  (migration 20261113432330) : rejuge le véhicule utilisé, le moment, le motif.
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";

export const SCHADEN_SCHALTER = "fuhrpark:schaden_jedes_fahrzeug";
export const SCHADEN_TUER = "fuhrpark_schaden_melden";
export const SCHADEN_ARTEN = Object.freeze(["panne", "schaden", "unfall"]);
export const SCHADEN_ART_WORT = Object.freeze({ panne: "Panne", schaden: "Schaden", unfall: "Unfall" });
export const SCHADEN_MAX_TAGE = 7; export const SCHADEN_HANDFAHRT_SCHALTER = "fuhrpark:schaden_handfahrt_zaehlt_1121"; export function schadenHandfahrtAn() { try { return schalterAn(SCHADEN_HANDFAHRT_SCHALTER) === true; } catch { return false; } }   // NUIT 21.11 (n°178, décision 8A) : Schalter neuf, Standard AUS (= hier) — l'appelant ne passe `fahrten` (state:fahrgemeinschaft.fahrten, saisies à la main) que s'il est allumé ; fiche docs/schalter/fuhrpark-schaden-handfahrt-zaehlt-1121.md
export const SCHADEN_TEXTE = Object.freeze({
  knopf: "Schaden / Unfall melden",
  titel: "Schaden oder Unfall melden",
  nichtGenutzt: "Dieses Fahrzeug hast du nicht genutzt — melde den Schaden beim Fuhrpark.",
  zukunft: "Der Zeitpunkt liegt in der Zukunft",
  zuAlt: `Mehr als ${SCHADEN_MAX_TAGE} Tage her — bitte begründen, warum erst jetzt gemeldet wird`,
  beschreibungPflicht: "Was ist passiert? (Pflicht)",
  artUnbekannt: "Panne, Schaden oder Unfall wählen",
  zeitUngueltig: "Zeitpunkt ungültig", monatZu: "Der Monat ist bereits abgeschlossen — der Fuhrpark prüft deine Meldung gesondert.",   // NUIT 21.11 (n°179)
}); export const SCHADEN_MONAT_ZU_SCHALTER = "fuhrpark:schaden_monat_zu_warnung_1121"; export function schadenMonatZuWarnungAn() { try { return schalterAn(SCHADEN_MONAT_ZU_SCHALTER) === true; } catch { return false; } }   // NUIT 21.11 (n°179, décision 9A) : Schalter neuf, Standard AUS (= hier) — un Schaden d'un mois clos passe, avec un avertissement ; fiche docs/schalter/fuhrpark-schaden-monat-zu-warnung-1121.md

export function schadenJedesFahrzeugAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(SCHADEN_SCHALTER) === true; } catch { return false; }
}

/** Les ids des véhicules que ce MA a utilisés (attribué, Zuordnung, PV non révoqué, Fahrgemeinschaft). */
export function genutzteFahrzeuge({ fp = {}, fahrgemeinschaften = [], fahrten = [], ma = {} } = {}) {
  const id = clean(ma && ma.id), name = clean(ma && ma.name);
  const ich = (x, n) => (id && clean(x) === id) || (!id && name && clean(n) === name);
  const ids = new Set();
  for (const f of fp.fahrzeuge || []) if (f && ich(f.mitarbeiterId)) ids.add(f.id);
  for (const z of fp.zuordnungen || []) if (z && ich(z.mitarbeiterId, z.mitarbeiterName)) ids.add(z.fahrzeugId);
  for (const p of fp.protokolle || []) if (p && !p.widerrufen && ich(p.maId, p.maName)) ids.add(p.fahrzeugId);
  for (const g of [...(fahrgemeinschaften || []), ...(fahrten || [])]) {
    if (!g || !clean(g.fahrzeugId)) continue;
    // NUIT 21.11 : une Fahrgemeinschaft CONFIRMÉE porte fahrer:{maId,name} (fahrerId est la forme d'une Fahrt saisie à la main).
    if (ich(g.fahrerId, g.fahrerName) || (g.fahrer && ich(g.fahrer.maId, g.fahrer.name)) || (g.mitfahrer || []).some((m) => m && ich(m.maId, m.name))) ids.add(g.fahrzeugId);
  }
  const bekannt = new Set((fp.fahrzeuge || []).map((f) => f && f.id));
  return [...ids].filter((x) => x && bekannt.has(x));
}

/** Le contrôle d'une déclaration (le client ; la porte serveur rejuge). Rend le message ou null. */
export function schadenFehler({ art, beschreibung, zeitpunkt, spaetGrund, fahrzeugId, genutzt = [], jetzt = new Date() }) {
  if (!SCHADEN_ARTEN.includes(art)) return SCHADEN_TEXTE.artUnbekannt;
  if (!clean(beschreibung)) return SCHADEN_TEXTE.beschreibungPflicht;
  if (!genutzt.includes(fahrzeugId)) return SCHADEN_TEXTE.nichtGenutzt;
  const t = zeitpunkt ? new Date(zeitpunkt) : jetzt;
  if (Number.isNaN(t.getTime())) return SCHADEN_TEXTE.zeitUngueltig;
  if (t.getTime() > jetzt.getTime() + 5 * 60000) return SCHADEN_TEXTE.zukunft;   // 5 min de jeu d'horloge
  if (jetzt.getTime() - t.getTime() > SCHADEN_MAX_TAGE * 86400000 && !clean(spaetGrund)) return SCHADEN_TEXTE.zuAlt;
  return null;
}

// ---------- la porte serveur (même forme que material/uebergabeTuer.js) ----------
const OHNE_RPC = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404 || error.status === 404);
export async function schadenTuerSenden({ ereignis, client = null } = {}) {
  let sb = client;
  if (!sb) { try { sb = (await import("../../supabase.js")).supabase; } catch { return { fehlt: true }; } }
  if (!sb || typeof sb.rpc !== "function") return { fehlt: true };
  const { data, error, status } = (await sb.rpc(SCHADEN_TUER, { p_ereignis: ereignis })) || {};
  if (!error) return { gesendet: true, ereignis: data && data.ereignis ? data.ereignis : null };
  if (OHNE_RPC(error, status)) return { fehlt: true };
  const f = new Error(error.message || "Meldung abgelehnt"); f.code = error.code; f.status = status;
  throw f;
}

// ============================================================
//  AUDIT L6 (30.11.2026) · C35 — UN UNFALL AVEC UN BLESSÉ REJOINT LE VERBANDBUCH (C26).
//  Le formulaire « Unfall » ne parlait que du véhicule : un conducteur blessé n'était renvoyé nulle
//  part, et le Verbandbuch (Arbeitsunfall, BG) ne l'apprenait jamais. Sous
//  read_from["fuhrpark:unfall_verletzt_hinweis_1130"] = "an" (AUS par défaut = l'écran d'hier) :
//  quand « Unfall » est choisi, le formulaire et la confirmation le disent. Aucune donnée médicale
//  n'entre dans la Schadenmeldung (elle se lit au Fuhrpark) : la blessure se déclare par la voie du
//  Verbandbuch (lesen.verbandbuch seulement).
// ============================================================
export const UNFALL_VERLETZT_SCHALTER = "fuhrpark:unfall_verletzt_hinweis_1130";
export function unfallVerletztHinweisAn() { try { return schalterAn(UNFALL_VERLETZT_SCHALTER) === true; } catch { return false; } }
export const UNFALL_VERLETZT_TEXTE = Object.freeze({
  mitFormular: "Wurde jemand verletzt? Bitte zusätzlich unter „Problem melden“ → „Arbeitsunfall / Verletzung“ melden — für das Verbandbuch und die Berufsgenossenschaft. Bei einer schweren Verletzung sofort anrufen.",
  ohneFormular: "Wurde jemand verletzt? Bitte sofort die Verwaltung anrufen — der Unfall gehört ins Verbandbuch.",
});
/** Le renvoi vers le Verbandbuch, ou null (pas un Unfall, ou interrupteur AUS). */
export function unfallVerletztHinweis(art, { arbeitsunfallAn = false } = {}) {
  if (art !== "unfall" || !unfallVerletztHinweisAn()) return null;
  return arbeitsunfallAn ? UNFALL_VERLETZT_TEXTE.mitFormular : UNFALL_VERLETZT_TEXTE.ohneFormular;
}
