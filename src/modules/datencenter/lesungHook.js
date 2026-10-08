import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { registerRepository } from "./registerRepository.js";
import { leseDatencenter } from "../../lib/dokument/leser.js";
import { personenDeckungsLage } from "./deckungLage.js";

// ============================================================
//  WORTLAUT 455, LOT D · 08.10.2026 : LA LECTURE DES TROIS REGARDS.
//
//  Le lecteur commun (`leseDatencenter`) avec le registre et ses Zeiger, et
//  la lage de couverture des personnes (`personenDeckungsLage`), calculés une
//  fois par changement de source. Le registre se relit par SA clé de requête
//  (`["dokumentregister", …]`) : chaque porte du registre l'invalide déjà
//  (`invalidateRegister`), donc une confirmation se voit sans recharger.
//
//  TROIS ÉTATS : `register`/`zeiger` à `null` tant que le registre n'a pas
//  répondu (ou s'il est illisible, `registerFehler` le dit) ; la lage à `null`
//  quand une de ses sources manque.
//
//  UN FICHIER À PART, et ce n'est pas un caprice : `hooks.js` est importé par
//  `veilleQuelle.js` (sa clé de requête), donc tiré tôt ; ce hook-ci tire le
//  lecteur, le registre et le moteur de couverture, que seul l'écran du
//  Datencenter, chargé à la demande, doit payer.
// ============================================================
export function useDatencenterLesung({ weeks = [], quellen = null, einst = null, statusOverlay = null, stammdaten = null } = {}) {
  const registerQ = useQuery({ queryKey: ["dokumentregister", "dc-blicke"],
    queryFn: async () => {
      const [register, zeiger] = await Promise.all([registerRepository.liste(), registerRepository.zeiger()]);
      return { register, zeiger };
    } });
  const register = registerQ.data ? registerQ.data.register : null;
  const zeiger = registerQ.data ? registerQ.data.zeiger : null;
  const lesung = useMemo(() => {
    if (!quellen) return null;
    return leseDatencenter({ quellen, weeks: weeks || [], einstellungen: einst || null,
      statusOverlay: statusOverlay || {}, register: register || [], zeiger: zeiger || [] });
  }, [quellen, weeks, einst, statusOverlay, register, zeiger]);
  const lage = useMemo(() => {
    if (!quellen) return null;
    const ma = stammdaten && Array.isArray(stammdaten.mitarbeiter) ? stammdaten.mitarbeiter
      : (Array.isArray(quellen.mitarbeiter) ? quellen.mitarbeiter : null);
    try {
      return personenDeckungsLage({ verwaltung: quellen.verwaltung || null, mitarbeiter: ma,
        weeks: Array.isArray(weeks) ? weeks : null, stammdaten: stammdaten || null,
        register: register || [], zeiger: zeiger || [], jetzt: new Date() });
    } catch { return null; }
  }, [quellen, weeks, stammdaten, register, zeiger]);
  return {
    laedt: registerQ.isLoading,
    registerFehler: registerQ.isError ? String((registerQ.error && registerQ.error.message) || "") || "unlesbar" : null,
    register, zeiger, lesung, lage,
    refresh: () => registerQ.refetch(),
  };
}
