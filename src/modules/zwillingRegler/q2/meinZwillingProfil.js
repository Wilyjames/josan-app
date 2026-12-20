// ============================================================
//  Z1 · t7 (13.12.2026), lignes 144 + 188 — « Mein digitaler Zwilling » lit la file servie PAR PROFIL.
//  Clé zwilling:q2_konzept_1213 ET zwilling:ein_zustand_1213 (schlangeSchirmeAn) ; AUS : jamais appelé, l'écran d'hier.
//  Serveur : public.zwilling_mein_zwilling_profil_lesen() (migration 20261213731000) — même forme de réponse que
//  tagesbericht_mein_zwilling_lesen ; Schritte, Aufträge et Vertretung viennent des faits servis à MES profils.
//  Ici, deux choses seulement :
//   · la porte de lecture : la RPC neuve ; absente ou éteinte au serveur (55000, 42883, PGRST202) → la lecture d'hier ;
//   · la Vertretung de la file (des profils) mise dans la forme des cartes d'hier : le libellé du profil (DROLE_LABEL)
//     là où l'écran mettait la Funktion, jamais une personne.
//  Pur, sauf l'appel au dépôt.
// ============================================================
import { DROLE_LABEL } from "../../../lib/roles.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const ZURUECK = new Set(["55000", "42883", "PGRST202"]);
export const profilName = (p) => (p && DROLE_LABEL[p]) || String(p || "");

/** La Vertretung de la file → les cartes d'hier (ich_vertrete / mich_vertreten). Autre forme : rendue telle quelle. */
export function profilVertretung(v) {
  if (!v || v.art !== "profil") return v;
  return {
    ich_vertrete: liste(v.ich_vertrete).map((x) => ({
      funktion_id: `profil:${x.profil}`, funktion: profilName(x.profil), datum: x.datum || null, titular: null, profil: x.profil,
    })),
    mich_vertreten: liste(v.mich_vertreten).map((x) => ({
      funktion_id: `profil:${x.profil}`, funktion: profilName(x.profil), name: profilName(x.durch), rang: null, heute: !!x.heute,
      profil: x.profil, durch: x.durch,
    })),
    art: "profil",
  };
}

/** La réponse du serveur, prête pour l'écran. */
export function profilAntwort(r) {
  if (!r || r.fehler || !r.vertretung || r.vertretung.art !== "profil") return r;
  return { ...r, vertretung: profilVertretung(r.vertretung) };
}

/** La lecture sous la clé : la file par profil, sinon (serveur sans la RPC neuve, ou clé éteinte au serveur) celle d'hier. */
export async function meinZwillingProfilLesen(repo) {
  const r = await repo.meinZwillingProfilLesen();
  if (r && r.fehler && ZURUECK.has(String(r.code || ""))) return repo.meinZwillingLesen();
  return profilAntwort(r);
}
