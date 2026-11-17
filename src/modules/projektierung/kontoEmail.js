// ============================================================
//  PROJEKTIERUNG · L'ADRESSE E-MAIL DU COMPTE CONNECTÉ
//
//  Le propriétaire, 17.11.2026 : « c'est le système qui remplit l'Abschnitt 1 »,
//  « automatiquement ». L'Abschnitt 1 demande en 1.1 l'adresse e-mail de qui le
//  remplit : c'est celle du compte connecté. Elle se lit dans la session déjà
//  ouverte (aucun appel au serveur) et n'est écrite nulle part : elle est une
//  proposition, comme le nom du compte.
//
//  Hors session (démo, banc, lecture impossible) : "" — la ligne reste libre.
// ============================================================

const FORM = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sitzungLesen() {
  const { supabase } = await import("../../supabase.js");
  return supabase.auth.getSession();
}

/**
 * @param {{sitzung?: () => Promise<object>}} [wahl]  la lecture de la session (bancs)
 * @returns {Promise<string>} l'adresse du compte, ou ""
 */
export async function kontoEmailLesen({ sitzung = sitzungLesen } = {}) {
  try {
    const r = await sitzung();
    const mail = String((r && r.data && r.data.session && r.data.session.user && r.data.session.user.email) ?? "").trim();
    return FORM.test(mail) && mail.length <= 200 ? mail : "";
  } catch { return ""; }
}
