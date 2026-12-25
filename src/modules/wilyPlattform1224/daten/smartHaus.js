// 25.12.2026 · CE QUI EST OUVERT DANS LA MAISON DE CETTE PERSONNE (gemeldet von FONCTIONS-2 : « nichts mehr zu tun », obwohl eine Mitfahrt nicht eingetragen ist ; clé zwilling:dossier_1225).
//  La liste commune ne dit pas tout : un lit à confirmer, une Übernahme non signée, un matériel dehors ne se lisent que dans la maison du service. La lecture et son jugement sont ceux de la ville
//  et de Wily (assistent/diensteSachen1225.js) ; seulement pour les quatre services qui ont une maison, et seulement ce qu'un vrai bouton règle. Les autres : null, rien n'est lu.
import { useEffect, useState } from "react";
import { dossierAn } from "../../planspielFassung/direkt/dossierSchalter.js";

const HAUS = Object.freeze({ unterkunft: "Unterkunft", material: "Material", fuhrpark: "Fuhrpark", fahrgemeinschaft: "Fahrgemeinschaft" }), RUHE_MS = 1500, NOCHMAL_MS = 20000;
const lesen = async (profil) => (await import("../../assistent/diensteSachen1225.js")).diensteZeilen(profil);
/** → null | { name, zeilen: [{ ursache, dinge }] | null, laedt, fehlt }. `liste` : la liste commune ; chaque fois qu'elle change (un appui, le plan), la maison est relue ; une lecture ratée garde la dernière et recommence. */
export function useHausSchritte(profil, liste, { holen = lesen } = {}) {
  const an = !!HAUS[profil] && dossierAn(), [z, setZ] = useState({ profil: null, zeilen: null, fehlt: false }), [mal, setMal] = useState(0);
  useEffect(() => {
    if (!an || !liste) return undefined; let da = true, wieder = null;
    const t = setTimeout(() => { holen(profil).then((l) => { if (da) setZ({ profil, zeilen: l, fehlt: false }); }, (e) => { console.warn("[smart-haus]", String((e && e.message) || e).slice(0, 160)); if (!da) return; setZ((x) => ({ profil, zeilen: x.profil === profil ? x.zeilen : null, fehlt: true })); wieder = setTimeout(() => setMal((n) => n + 1), NOCHMAL_MS); }); }, z.profil === profil ? RUHE_MS : 0);
    return () => { da = false; clearTimeout(t); clearTimeout(wieder); };
  }, [an, liste, profil, holen, mal]);   // eslint-disable-line react-hooks/exhaustive-deps -- z.profil ne choisit que l'attente
  const mein = z.profil === profil; if (!an) return null;
  return { name: HAUS[profil], zeilen: mein ? z.zeilen : null, laedt: !mein, fehlt: mein && z.fehlt && !z.zeilen };
}
