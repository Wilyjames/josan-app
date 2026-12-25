// ZWILLING-SMART-2 (25.12.2026 ; clé zwilling:dossier_1225, lue par l'appelant) · LES NACHWEISE POUR JUGER : la même lecture pour la solution proposée (ersatzLoesen.js) et pour la Machbarkeit (dossierRechnen.js).
/** Les Nachweise comme le Wochenplan les juge : le dossier de la Verwaltung, avec ses fonctions ; ce que ce profil ne voit pas (médical), le serveur le juge par oui ou non (medizinVorab : demander, attendre, rejouer). */
export async function nachweiseLesen(stand) {
  const [st, M] = await Promise.all([import("../../lib/storage.js"), import("../verwaltung/medizinUrteil.js")]), vw = await st.sGet("state:verwaltung", null), da = vw && typeof vw === "object" && !Array.isArray(vw) ? vw : null;
  return { dokumente: dokumenteVon(da ? { ...stand, ...Object.fromEntries(["maDokumente", "dokumentTypen", "schulungen", "maFunktionen"].filter((k) => da[k]).map((k) => [k, da[k]])) } : stand), urteilen: M.medizinVorab, offen: () => M.medizinLage() !== null };
}
/** Le dossier personnel que l'app a déjà lu ; une part non lue reste null, le juge la nomme. */
export const dokumenteVon = (st) => { const f = (k) => (Array.isArray(st[k]) ? st[k] : null), o = { maDokumente: f("maDokumente"), dokumentTypen: f("dokumentTypen"), schulungen: f("schulungen"), qualis: f("qualis") }; return Object.values(o).some(Boolean) ? { ...o, ...(st.maFunktionen ? { maFunktionen: st.maFunktionen } : {}) } : null; };
