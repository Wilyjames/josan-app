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
import { clean, gleicherName } from "../../lib/format.js";
import { fahrgemeinschaftRepository } from "./repository.js";

export const HANDFAHRTEN_HEUTE = "fahrgemeinschaft:handfahrten_heute_1223";
export const handfahrtenHeuteAn = () => { try { return schalterAn(HANDFAHRTEN_HEUTE) === true; } catch { return false; } };

/** Une Fahrt saisie à la main, dans la forme d'une Fahrgemeinschaft. `hand` : elle ne se confirme pas, le bureau l'a posée. */
export const handAlsFg = (f) => ({ id: `hand:${f.id}`, hand: true, status: "Bestätigt", datum: clean(f.datum).slice(0, 10), baustelle: clean(f.baustelle || f.zielOrt),
  treffpunkt: clean(f.abfahrtOrt), abfahrtZeit: clean(f.abfahrtZeit), fahrzeugId: f.fahrzeugId || null, plaetze: f.plaetze,
  fahrer: { maId: f.fahrerId || null, name: clean(f.fahrerName) }, mitfahrer: (f.mitfahrer || []).filter(Boolean).map((m) => ({ maId: m.maId || null, name: clean(m.name) })) });

const gleicher = (a, b) => (a && b && a.maId && b.maId ? clean(a.maId) === clean(b.maId) : !!(a && b && a.name && gleicherName(a.name, b.name)));
/** Les confirmées d'abord ; une Fahrt du même conducteur le même jour est la même voiture (règle de `fahrtenKollisionPruefen`). */
export function mitHandfahrten(fgListe, fahrten) {
  const fgs = Array.isArray(fgListe) ? fgListe : [], lebt = (g) => g && ["Bestätigt", "Problem"].includes(g.status);
  return [...fgs, ...(Array.isArray(fahrten) ? fahrten : []).filter((f) => f && f.id && !f.geloescht && !f.durchgefuehrt).map(handAlsFg)
    .filter((h) => !fgs.some((g) => lebt(g) && clean(g.datum).slice(0, 10) === h.datum && (`hand:${g.id}` === h.id || gleicher(g.fahrer, h.fahrer))))];
}

/** [la liste, tout est-il lu ?] — AUS : la liste reçue, et rien de demandé au serveur. */
export function useMitHandfahrten(fgListe) {
  const an = handfahrtenHeuteAn();   // la clé de cache est celle du bureau (FAHRG_QK, repository.js) : les signaux en direct la rafraîchissent déjà
  const q = useQuery({ queryKey: ["fahrgemeinschaft"], queryFn: () => fahrgemeinschaftRepository.liste(), enabled: an });
  return an ? [q.data === undefined ? fgListe : mitHandfahrten(fgListe, q.data), q.data !== undefined] : [fgListe, true];
}
