// ============================================================
//  Z5 · 23.12.2026 — « NEUE FAHRT » DU BUREAU ARRIVE DANS HEUTE ET DANS LE PLAN (clé fahrgemeinschaft:handfahrten_heute_1223, AUS).
//  Constat C2-UEBUNG O3 : le bureau crée une Fahrt à la main (`state:fahrgemeinschaft`) et y assied quelqu'un. Heute et le
//  Plan du Mitarbeiter ne lisaient que les Fahrgemeinschaften confirmées (`state:fahrgemeinschaften`) : « Keine Mitfahrt eingetragen »,
//  alors que sa cloche et son Profil la montraient. AN : les deux registres se lisent ensemble, comme au bureau (`fgAlsFahrten`).
//  Rien n'est écrit, rien n'est recopié d'un registre à l'autre ; le serveur ne donne au Mitarbeiter que ses propres Fahrten.
//  AUS (absente, autre valeur, carte illisible) : l'app d'hier, aucune lecture de plus. Fiche : docs/schalter/fahrgemeinschaft-handfahrten-heute-1223.md
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { schalterAn } from "../../lib/schalterKarte.js";
import { mitHandfahrten } from "./handfahrten1223.js";
import { fahrgemeinschaftRepository } from "./repository.js";

export const HANDFAHRTEN_HEUTE = "fahrgemeinschaft:handfahrten_heute_1223";
export const handfahrtenHeuteAn = () => { try { return schalterAn(HANDFAHRTEN_HEUTE) === true; } catch { return false; } };

/** [la liste, tout est-il lu ?] — AUS : la liste reçue, et rien de demandé au serveur. */
export function useMitHandfahrten(fgListe) {
  const an = handfahrtenHeuteAn();   // la clé de cache est celle du bureau (FAHRG_QK, repository.js) : les signaux en direct la rafraîchissent déjà
  const q = useQuery({ queryKey: ["fahrgemeinschaft"], queryFn: () => fahrgemeinschaftRepository.liste(), enabled: an });
  return an ? [q.data === undefined ? fgListe : mitHandfahrten(fgListe, q.data), q.data !== undefined] : [fgListe, true];
}
