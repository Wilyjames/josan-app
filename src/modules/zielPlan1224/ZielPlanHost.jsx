// ============================================================
//  ZIEL → PLAN · zielPlan1224/ZielPlanHost.jsx (ZWILLING-SMART-4, 24.12.2026) — le raccord de « Ein Ziel, drei Pläne » sous « Ziel suchen »
//  (onglet « Vergleich » des réglages du Zwilling). Clé zwilling:ziel_drei_plaene_1224 (AUS : null, aucun crochet, rien n'est lu).
//  Le plan est celui que l'app a déjà chargé (`useAppStand`). Les deux portes d'écriture ne sont remises qu'à un profil qui a le droit
//  d'écrire le plan (lib/roles.js `darfSchreiben("plan")`, la règle des gestes de Wily) ; les autres voient les trois plans, sans bouton.
//  Le serveur juge de toute façon chaque écriture.
//  lib/roles.js est chargé à part (import différé) : sa chaîne atteint la paie (roles.js → lohnKontoProfile.js), et cet hôte est importé
//  par l'écran « Vergleich » (garde c2-vergleich-ng-1219 « aucune paie chargée »). Tant qu'il n'est pas là : pas de bouton.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { wocheLadenFuer } from "./wocheLaden.js";
import { useAppStand } from "../v2/anschluss/QuellenBand.jsx";
import { betragRolle } from "../v2/ansicht/inverse/reelSchalter.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { dossierAn } from "./nachJa.js"; import { dreiPlaeneAn } from "./dreiPlaene.js";
import { DreiPlaene } from "./DreiPlaene1224.jsx";
import { zielPlanTuerenFaul } from "./uebernehmen.js"; import { vorschlagTueren } from "./vorschlag1225.js"; import { darfPlanen } from "../../lib/zwilling/planungNur1225.js";

const heuteBerlin = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const akteur = () => { try { return verlaufAkteur() || {}; } catch { return {}; } };
/** Le profil courant peut-il écrire le plan ? Règle pas encore chargée, lecteur qui lève, profil absent : non. */
const darfPlanSchreiben = (darfSchreiben, a) => { try { return !!darfSchreiben && !!a.drole && darfSchreiben("plan", a.drole) === true; } catch { return false; } };

function Innen({ mitDossier, offene, ziel, stand: standVon, heute: heuteVon }) {
  const live = useAppStand(), a = akteur(), [regel, setRegel] = useState(null);
  useEffect(() => { let lebt = true; import("../../lib/roles.js").then((m) => { if (lebt) setRegel(() => m.darfSchreiben); }, () => {}); return () => { lebt = false; }; }, []);
  const schreibt = darfPlanSchreiben(regel, a);
  const plant = schreibt && darfPlanen(a.drole), tueren = useMemo(() => (plant ? zielPlanTuerenFaul() : null), [plant]);
  //  ordre du Chef du 25.12 : seule l'Einsatzleitung planifie ; les autres qui écrivaient le plan le lui proposent
  const vorschlag = useMemo(() => (schreibt && !plant ? vorschlagTueren(a.drole) : null), [schreibt, plant, a.drole]);
  //  la semaine du but, relue par la page elle-même : gardée ici, à côté du plan de l'app (jamais écrite)
  const [dazu, setDazu] = useState([]);
  const basis = standVon === undefined ? live : standVon;
  //  le plan a changé pendant que la carte était ouverte : la semaine relue vaut jusqu'à ce que l'app rende elle-même un plan plus neuf
  const [neuer, setNeuer] = useState(null);
  const stand0 = useMemo(() => (basis && Array.isArray(basis.weeks) && dazu.length ? { ...basis, weeks: [...basis.weeks, ...dazu.filter((w) => !basis.weeks.some((x) => x && x.tag === w.tag))] } : basis), [basis, dazu]);
  const stand = useMemo(() => (neuer && neuer.basis === basis && stand0 ? { ...stand0, weeks: stand0.weeks.map((w) => (w && w.tag === neuer.woche.tag ? neuer.woche : w)) } : stand0), [stand0, neuer, basis]);
  const neuLesen = useCallback(async (montag) => { const r = await wocheLadenFuer(montag); if (r.ok) setNeuer({ basis, woche: r.woche }); return r; }, [basis]);
  const laden = useCallback(async (montag) => { const r = await wocheLadenFuer(montag); if (r.ok) setDazu((l) => [...l.filter((w) => w.tag !== r.woche.tag), r.woche]); return r; }, []);
  //  l'Anfahrt : la matrice des distances et LA lecture du Wochenplan, chargées une fois ; pas lues : la ligne dit « nicht gelesen »
  const [mx, setMx] = useState(null);
  useEffect(() => { let lebt = true; import("./anfahrtLaden.js").then((m) => m.anfahrtLaden(a.drole)).then((f) => { if (lebt && f) setMx(() => f); }, () => {}); return () => { lebt = false; }; }, [a.drole]);
  const anfahrtVon = useMemo(() => (mx && stand ? mx(stand) : null), [mx, stand]);
  const bettenVon = useCallback(async (auftrag, s) => (await import("./betten.js")).vorbereiten(auftrag, s, { drole: akteur().drole, schreibRechte: (s && s.sd && s.sd.schreibrechte) || null }), []);
  //  le dossier en main (dossierZiel.js) : lu avant le premier calcul ; clé éteinte : null, rien n'est chargé
  const [hand, setHand] = useState(() => (mitDossier && dossierAn() ? { laedt: true } : null));
  useEffect(() => { if (!hand || !hand.laedt) return undefined; let lebt = true; import("./dossierHand.js").then((m) => { if (lebt) setHand(m.dossierHand); }, () => { if (lebt) setHand(null); }); return () => { lebt = false; }; }, [hand]);
  if (hand && hand.laedt && typeof window !== "undefined") return null;
  return <DreiPlaene offene={offene} ziel={ziel} dossierHand={hand && !hand.laedt ? hand : null} stand={stand} heute={heuteVon || heuteBerlin()} rolle={betragRolle()} tueren={tueren} vorschlag={vorschlag} wer={String(a.name || "").trim()} onWocheLaden={laden} onNeuLesen={neuLesen} anfahrtVon={anfahrtVon} bettenVon={bettenVon} />;
}

/** `offene` : la page propose d'abord ce qui manque dans les 7 jours (« Ziel suchen »). `mitDossier` faux : une nouvelle Baustelle, le dossier en main ne donne pas le but. `ziel` : le but déjà dit (dans la ville). */
export function ZielPlanHost({ mitDossier = true, offene = false, ziel = null, stand = undefined, heute = undefined, an = dreiPlaeneAn }) {
  if (!an()) return null;
  return <Innen ziel={ziel} mitDossier={mitDossier} offene={offene} stand={stand} heute={heute} />;
}
