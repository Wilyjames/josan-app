// S1 (24.12.2026) · « Noch offen » de Heute, tel que l'écran vient de le calculer : Josan lit la même liste (ma-f24), il n'en refait pas une deuxième. Seulement en mémoire, seulement pour cette personne.
let stand = null;
export function offenMerken(maId, liste, gelesen) {
  stand = { maId: String(maId || ""), gelesen: !!gelesen, liste: (Array.isArray(liste) ? liste : []).filter(Boolean).map((z) => ({ id: String(z.id || ""), g: z.g ?? 1, verb: z.verb || "", sub: z.sub || "", due: z.due || "", zahl: z.zahl || null })) };
}
/** null : Heute n'a pas encore tout lu pour cette personne ; jamais une liste vide à la place. */
export const offenLesen = (maId) => (stand && stand.gelesen && stand.maId && stand.maId === String(maId || "") ? stand.liste : null);
