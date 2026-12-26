// ============================================================
//  JOSAN VOLL (Z1, 13.12.2026) — clé `josan:wissen_voll_1213`.
//  Ce que l'hôte lit pour Josan, UNE fois à l'ouverture de l'assistant, en
//  lecture seule, par les repositories que les modules utilisent déjà.
//  welt.wissen[nom] : undefined = pas encore lu ; null = lecture échouée.
//  AUS : aucun appel, `{}`.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { wissenAn } from "../../../lib/assistent/wissen/vertrag.js";
import { QUELLEN as BETRIEB } from "./quellen-betrieb.js";
import { QUELLEN as RESSOURCEN } from "./quellen-ressourcen.js";
import { QUELLEN as KAUFMAENNISCH } from "./quellen-kaufmaennisch.js";
import { QUELLEN as ZWILLING } from "./quellen-zwilling.js";
import { dossierQuelleDazu } from "../../v2/anschluss/nachDossierQuelle1220.js";   // LOT concept:v2_assistent_dossier_1220 : AUS = la même liste

export const ALLE_QUELLEN = Object.freeze({ ...ZWILLING, ...BETRIEB, ...RESSOURCEN, ...KAUFMAENNISCH });

/** Lit toutes les sources ; chaque échec reste local (null). Exporté pour le banc. */
export async function wissenLaden(ctx, quellen = ALLE_QUELLEN, setzen = () => {}) {
  const aus = {};
  await Promise.all(Object.entries(quellen).map(async ([name, laden]) => {
    try { aus[name] = await laden(ctx); } catch { aus[name] = null; }
    setzen(name, aus[name]);
  }));
  return aus;
}

let unterwegs = 0;
/** Aucune lecture en route : chaque source est revenue, lue ou non (wirtBereit1225.js). */
export const quellenRuhig = () => unterwegs === 0;

export function useWissenQuellen(kontext, { quellen = ALLE_QUELLEN, aktiv = true } = {}) {
  const [wissen, setWissen] = useState({});
  const lauf = useRef(0);
  const drole = kontext && kontext.drole; const personName = kontext && kontext.person && kontext.person.name;   // le Mitarbeiter : drole null, sa personne
  useEffect(() => {
    if (!aktiv || !wissenAn() || (!drole && !personName)) return undefined;
    const id = ++lauf.current;
    const ctx = { drole, kontoId: kontext && kontext.kontoId, person: kontext && (kontext.person || kontext.name) || null, kontext };
    unterwegs += 1;
    wissenLaden(ctx, dossierQuelleDazu(quellen), (name, wert) => {
      if (lauf.current === id) setWissen((w) => ({ ...w, [name]: wert }));
    }).catch(() => {}).then(() => { unterwegs -= 1; });
    return () => { lauf.current += 1; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drole, personName, aktiv]);
  return wissen;
}
