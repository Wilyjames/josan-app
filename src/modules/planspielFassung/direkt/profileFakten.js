// PLANSPIEL-FASSUNG, DIRECT : la file de chaque profil, en une lecture (C2-VITESSE-SERVEUR, 23.12.2026).
//  Remplace les quinze connexions de ausfuhr/f/p3.js : une session de direction lit, sans devenir quelqu'un d'autre.
/** → Map profil → { fakten, ich, gelesenAm, verdeckt } : la forme de zustandLesen (faelleDesProfils(p, stand)), plus le nombre de faits protégés.
 *  Un refus ou une panne est lancé : le Teil est alors « nicht gelesen », jamais « aucun cas ». */
export async function profileFaktenLesen(sb) {
  // la file de la direction d'abord : elle remet le miroir du Netz à jour (un fait devenu faux se ferme). Dans un passage, le Lesefenster la partage.
  const v = await sb.rpc("zwilling_fakten_lesen", {})
  if (v.error) throw new Error("zwilling_fakten_lesen: " + (v.error.code || v.error.message || "nicht gelesen"))
  const { data, error } = await sb.rpc("planspiel_profile_fakten_lesen", {})
  if (error) throw new Error("planspiel_profile_fakten_lesen: " + (error.code || error.message || "nicht gelesen"))
  if (!data || !Array.isArray(data.fakten) || !Array.isArray(data.profile)) throw new Error("planspiel_profile_fakten_lesen: nicht gelesen")
  return new Map(data.profile.map((p) => [p, { fakten: data.fakten.filter((f) => f.profile.includes(p)), ich: [p], gelesenAm: data.gelesen_am || null, verdeckt: Number((data.verdeckt || {})[p]) || 0 }]))
}
