// TEMPS RÉEL POUR TOUS LES PROFILS (Z4, 26.12.2026, clé echtzeit:tabellen_1226 : AUS, aucun canal) — l'écoute commence quand le profil est lu et s'arrête à la sortie.
// Les tables que app_state n'annonce pas : cloches, groupes, échanges, Tagesbericht, ordres du Zwilling… (data/tabellenKlingel1226.js), chargé après l'ouverture.
import { useEffect } from "react";

export const istBueroProfil = (p) => !!(p && (p.drole || (Array.isArray(p.droles) && p.droles.length)));
export function useTabellenKlingel(profil, da) {
  const konto = (da && profil && profil.id) || null, buero = istBueroProfil(profil);
  useEffect(() => {
    if (!konto) return undefined;
    let lebt = true, halt = null;
    Promise.all([import("../data/tabellenKlingel1226.js"), import("./storage.js")]).then(([m, s]) => { if (lebt && !s.DEMO && s.istTeamModus()) halt = m.tabellenKlingelStarten({ konto, buero }); }).catch((e) => console.warn("[tabellen] nicht gestartet", e && e.message));
    return () => { lebt = false; if (halt) halt(); };
  }, [konto, buero]);
}
