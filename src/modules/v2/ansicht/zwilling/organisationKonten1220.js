// ============================================================
//  P-INNEN-ORGANISATION · 20.12.2026 (ordre n°102, lot Organisation, HOTFIX PROD) — l'écran Organisation (V2 Digitaler Zwilling,
//  mode « Organisation », OrganisationEcht.jsx) montrait « Konten: nicht gelesen » pour les 15 profils : V2Zwilling le monte sans
//  `daten`, rien ne lui passait les comptes (relevé docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md, branche c3/innen-releve-1220).
//  Clé fix:planspiel_innen_organisation_1220 (AUS ; fiche docs/schalter/fix-planspiel-innen-organisation-1220.md).
//  AN : la MÊME lecture que l'écran Büro de ce même Zwilling (ReelModi.jsx / BueroEcht.jsx) : la RPC zwilling_buero_offen_lesen
//  (migration 20261218510000 ; garde serveur : bureau seulement, Lohn exclu), par la porte commune kern/appTor.js (aucun import de
//  supabase.js : keine-paie), avec la garde client bueroTor.js (compte hors bureau : AUCUN appel). On n'en garde que le NOMBRE de
//  comptes par profil ; aucun nom, aucun id, aucune autre donnée n'atteint l'écran.
//  Ce que la lecture ne donne pas reste dit tel quel (rien n'est inventé) :
//   · Personen / « mit mehreren Funktionen » : aucun lien compte → personne n'est lu (un Zweitkonto n'est pas une 2e personne) ;
//   · Abwesend : aucune absence n'est lue (la seule source des absences est la paie : jamais lue ici, jamais un motif) ;
//   · Kapazität : aucune plage de travail n'existe dans l'app → « nicht gemessen » ;
//   · Ergebnisse : aucun fait par profil hors paie → « nicht gelesen ».
//  AUS (clé absente, illisible, ≠ "an") : aucun appel, l'écran d'avant à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { appSupabase } from "../../kern/appTor.js";
import { bueroKonto, nichtBueroFehler } from "./bueroTor.js";
import { kontenJeProfil } from "../../arbeit/organisation.js";

export const ORGANISATION_1220_SCHALTER = "fix:planspiel_innen_organisation_1220";

export function organisation1220An(an = schalterAn) {
  try { return an(ORGANISATION_1220_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** La lecture : la RPC de l'écran Büro, par la porte de l'app ; hors bureau ou porte vide → null, sans appel. */
export async function bueroAntwortLesen({ client = undefined } = {}) {
  try {
    if (!bueroKonto()) throw nichtBueroFehler();
    const supabase = client === undefined ? appSupabase() : client;
    if (!supabase || typeof supabase.rpc !== "function") return null;
    const { data, error } = await supabase.rpc("zwilling_buero_offen_lesen", {});
    return error || !istObj(data) ? null : data;
  } catch { return null; }
}

/**
 * Le nombre de comptes de chaque profil, d'après la réponse de zwilling_buero_offen_lesen (`profile: [{ profil, konten: [{ id }] }]`).
 * → { [profil]: { stand: "gelesen", konten: n, personen: n | null, mehrfach: n | null, besetzt: null } } pour les profils de `profile` ;
 * réponse illisible ou sans liste de profils → null (l'écran garde « nicht gelesen »). Un profil ABSENT de la réponse n'est pas
 * compté (la RPC exclut « lohn » et ne liste que zwilling_buero_profile()) : il garde « nicht gelesen », jamais 0.
 */
export function kontenAusBuero(antwort, profile) {
  if (!istObj(antwort) || antwort.fehler || !Array.isArray(antwort.profile)) return null;
  const je = new Map();
  for (const p of antwort.profile) {
    if (!istObj(p) || !txt(p.profil)) continue;
    const ids = new Set((Array.isArray(p.konten) ? p.konten : []).map((k) => (istObj(k) ? txt(k.id) : "")).filter(Boolean));
    je.set(txt(p.profil), ids.size);
  }
  // JUMEAU-3 24.12 (migration 20261224012900) : le serveur dit à qui appartient chaque compte (« person », clé interne jamais montrée).
  // Quand TOUS les comptes la portent : personnes distinctes et « mit mehreren Funktionen » sont comptées (kontenJeProfil, la règle du
  // concept l. 859). Sinon (serveur d'avant) : « nicht gelesen », comme hier. Les absences ne sont toujours pas lues : besetzt reste null.
  const flach = antwort.profile.flatMap((p) => (istObj(p) && txt(p.profil) && Array.isArray(p.konten) ? p.konten.filter((k) => istObj(k) && txt(k.id)).map((k) => ({ konto: txt(k.id), profil: txt(p.profil), person: txt(k.person) })) : []));
  const mitPerson = flach.length > 0 && flach.every((k) => k.person) ? kontenJeProfil(flach, null, [...je.keys()]) : null;
  const out = {};
  for (const p of Array.isArray(profile) ? profile : []) if (je.has(p)) out[p] = { stand: "gelesen", konten: je.get(p), personen: mitPerson ? mitPerson[p].personen : null, mehrfach: mitPerson ? mitPerson[p].mehrfach : null, besetzt: null };
  return out;
}

/** Les lignes de organisationBild, avec les comptes lus (`kj` de kontenAusBuero) ; `kj` null → les lignes telles quelles. */
export function zeilenMitKonten(zeilen, kj) {
  if (!kj || !Array.isArray(zeilen)) return zeilen;
  return zeilen.map((z) => (z && kj[z.profil] ? { ...z, konten: kj[z.profil] } : z));
}
