import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { registerRepository } from "./registerRepository.js";
import { leseDatencenter } from "../../lib/dokument/leser.js";
import { personenDeckungsLage } from "./deckungLage.js"; import { medizinVerdeckt } from "../verwaltung/medizinUrteil.js";
import { berlinTag } from "../../lib/dates.js";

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
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S104-5/S104-6 — « AUJOURD'HUI » ÉTAIT FIGÉ DANS
  //  LE MEMO.
  //
  //  `jetzt: new Date()` vivait DANS le `useMemo` de la lage, dont les
  //  dépendances ne nomment que les sources. Un écran du Datencenter laissé
  //  ouvert à travers minuit gardait donc la veille pour « heute » : les
  //  échéances d'hier restaient « fällig heute », celles du jour ne se
  //  levaient pas, et le radar du jour (`radarAusLage`) montrait les
  //  vacations de la veille. Rien ne bougeait jusqu'à ce qu'une source change
  //  — c'est-à-dire, sur un écran de veille, jamais.
  //
  //  LE JOUR EST CELUI DE BERLIN, NOMMÉ. `berlinTag` (lib/dates.js, étalon
  //  n°252) le dit par Intl, et non par le fuseau du navigateur : un écran
  //  ouvert à Varsovie ou à Lisbonne tourne la page au MÊME instant que la
  //  maison. Une minute de battement suffit : la bascule est journalière, et
  //  le state ne change que quand le jour change — un intervalle qui ne
  //  réveille rien ne coûte qu'une comparaison de chaînes.
  // ------------------------------------------------------------
  const [tagSchluessel, setTagSchluessel] = useState(() => berlinTag(new Date()));
  useEffect(() => {
    const tagPruefen = () => setTagSchluessel((alt) => { const neu = berlinTag(new Date()); return neu === alt ? alt : neu; });
    tagPruefen();
    const t = setInterval(tagPruefen, 60000);
    return () => clearInterval(t);
  }, []);
  // L'instant que le moteur reçoit : MIDI du jour de Berlin, dans le fuseau du
  // lecteur. `fensterVon` (deckungLage.js) lit le jour par `getFullYear/
  // getMonth/getDate`, qui sont LOCAUX : lui tendre un jour écrit se
  // tromperait d'un jour à l'ouest de Greenwich, et lui tendre `new Date()`
  // laisse le navigateur décider de la date de la maison. Midi local du jour
  // de Berlin tombe sur CE jour-là dans tous les fuseaux habités.
  const jetztTag = useMemo(() => {
    const [j, m, t] = String(tagSchluessel || "").split("-").map(Number);
    return j && m && t ? new Date(j, m - 1, t, 12, 0, 0, 0) : new Date();
  }, [tagSchluessel]);
  const lesung = useMemo(() => {
    if (!quellen) return null;
    return leseDatencenter({ quellen, weeks: weeks || [], einstellungen: einst || null,
      statusOverlay: statusOverlay || {}, register: register || [], zeiger: zeiger || [] });
  }, [quellen, weeks, einst, statusOverlay, register, zeiger]);
  const verdeckt = medizinVerdeckt(); const lage = useMemo(() => { void verdeckt;   // M2 : ce que le profil ne lit pas ne se juge pas
    if (!quellen) return null;
    const ma = stammdaten && Array.isArray(stammdaten.mitarbeiter) ? stammdaten.mitarbeiter
      : (Array.isArray(quellen.mitarbeiter) ? quellen.mitarbeiter : null);
    try {
      return personenDeckungsLage({ verwaltung: quellen.verwaltung || null, mitarbeiter: ma,
        weeks: Array.isArray(weeks) ? weeks : null, stammdaten: stammdaten || null,
        register: register || [], zeiger: zeiger || [], jetzt: jetztTag });
    } catch (e) {
      // S104-5 : la chute rendait `null`, et l'écran lisait « nicht gemessen »
      // — le même mot que pour une source absente. K0 : une source qui n'a pas
      // pu être lue se NOMME. Le motif part à la console et voyage avec le
      // résultat, pour que l'écran puisse dire laquelle des deux il affiche.
      console.warn("[datencenter] Deckungslage", e);
      return null;
    }
  }, [quellen, weeks, stammdaten, register, zeiger, jetztTag, verdeckt]);
  // S104-5 : le motif de la chute, nommé, à côté de celui du registre.
  const lageFehler = useMemo(() => {
    if (!quellen || lage) return null;
    return "Deckungslage nicht gemessen";
  }, [quellen, lage]);
  return {
    laedt: registerQ.isLoading,
    registerFehler: registerQ.isError ? String((registerQ.error && registerQ.error.message) || "") || "unlesbar" : null,
    register, zeiger, lesung, lage, lageFehler, tagSchluessel,
    refresh: () => registerQ.refetch(),
  };
}
