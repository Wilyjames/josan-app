// ============================================================
//  V2 · ANSCHLUSS · assistentDeckung1220.js (compte 3, 20.12.2026) — CONCEPT 15.3 (l. 1178, 15-30 et 15-32), la part qui ne dépend d'aucune
//  donnée nouvelle. Clé concept:v2_assistent_deckung_1220, AUS par défaut : `folgewochenLesen` rend null et `deckungMit` rend la réponse
//  reçue, MÊME OBJET (app identique à l'octet).
//   · 15-30 « le bouton ouvre le contrôle commun avec la semaine sélectionnée » : sous AN, le geste « Gemeinsame Prüfung … öffnen » et
//     toute ligne qui mène au contrôle commun portent la semaine (`weekTag`, `montag`) et le texte nomme la semaine (« ab TT.MM.JJJJ »).
//     Semaine illisible → le geste d'avant, tel quel.
//   · 15-32 « la conclusion sur un besoin durable reste ouverte seulement si les semaines suivantes sont illisibles » : sous AN, les
//     semaines suivantes PRÉSENTES dans l'état de l'Assistent (3 au plus) sont calculées par le même moteur et les mêmes droits que
//     la semaine montrée ; chaque semaine lue donne une ligne ; aucune semaine suivante lue → « Folgewochen nicht gelesen », conclusion ouverte.
//  Aucun nom, aucun montant, aucune paie, aucune écriture. PUR. Fiche : docs/schalter/concept-v2-assistent-deckung-1220.md.
//  (La part « Deckung je Funktion » — concept 15-29 — n'est PAS ici : elle attend une donnée que l'hôte ne fournit pas.)
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { plusTage, istIsoTag } from "../kern/zeit.js";
import { montagVon, wocheWaehlen } from "./echt.js";
import { v2Lage } from "./lage.js";
import { lageSicht } from "./sicht.js";

export const DECKUNG_SCHALTER = "concept:v2_assistent_deckung_1220";
export const deckungAn = () => { try { return schalterAn(DECKUNG_SCHALTER) === true; } catch { return false; } };
export const MAX_FOLGEWOCHEN = 3;
const GEMEINSAM_ANKER = "v2.dossier.172";

const ttmmjjjj = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : null; };
const liste = (x) => (Array.isArray(x) ? x : []);

/** La semaine montrée : { von (lundi ISO), tag } ou null si illisible. */
export function gewaehlteWoche(stand, heute, lVon) {
  try {
    const w = wocheWaehlen(stand, heute);
    const von = istIsoTag(lVon) ? lVon : w.von;
    if (!istIsoTag(von)) return null;
    return { von, tag: w.week && typeof w.week.tag === "string" ? w.week.tag : null };
  } catch { return null; }
}

/**
 * Les semaines suivantes LUES (présentes avec leurs blocs dans l'état, calculées avec les droits du lecteur L).
 * → null (clé AUS) | { gelesen: n, zeilen: [{ text }] } ; n = 0 : aucune lue → la conclusion reste ouverte.
 */
export function folgewochenLesen(stand, woche, L, an = deckungAn) {
  let ein = false; try { ein = an() === true; } catch { ein = false; }
  if (!ein) return null;
  const zeilen = [];
  let gelesen = 0;
  if (woche && istIsoTag(woche.von)) {
    const weeks = liste(stand && stand.weeks);
    for (let k = 1; k <= MAX_FOLGEWOCHEN; k++) {
      const tag = plusTage(woche.von, 7 * k);
      const da = weeks.find((w) => w && Array.isArray(w.blocks) && montagVon(w) === tag);
      if (!da) continue;
      try {
        const v = lageSicht(v2Lage(stand, { heute: tag }), L).verdikte;
        const nicht = v.filter((x) => x && x.zustand === "nicht_moeglich").length;
        gelesen += 1;
        zeilen.push({ text: `Folgewoche ab ${ttmmjjjj(tag)}: ${nicht === 0 ? `alle ${v.length} Schichten gemeinsam besetzbar` : `${nicht} von ${v.length} Schichten nicht gemeinsam besetzbar`}` });
      } catch { /* semaine illisible : pas de ligne, pas comptée */ }
    }
  }
  return { gelesen, zeilen };
}

/** 15-30 : la semaine dans le geste. Clé AUS ou semaine illisible → LA MÊME réponse (même objet). */
export function deckungMit(antwort, woche, an = deckungAn) {
  let ein = false; try { ein = an() === true; } catch { ein = false; }
  if (!ein || !antwort || !woche || !istIsoTag(woche.von)) return antwort;
  const ab = ttmmjjjj(woche.von);
  const istGemeinsam = (z) => !!z && z.anker === GEMEINSAM_ANKER;
  const mitWoche = (z) => (istGemeinsam(z) ? Object.freeze({ ...z, montag: woche.von, ...(woche.tag ? { weekTag: woche.tag } : {}) }) : z);
  const text = (t) => String(t).replace("Gemeinsame Prüfung dieser Woche öffnen", `Gemeinsame Prüfung der Woche ab ${ab} öffnen`);
  const zeilen = liste(antwort.zeilen).map((x) => ({ ...x, ...(x.text != null ? { text: text(x.text) } : {}), ...(x.ziel ? { ziel: mitWoche(x.ziel) } : {}) }));
  const rahmen = antwort.rahmen && antwort.rahmen.aktion ? { ...antwort.rahmen, aktion: { ...antwort.rahmen.aktion, text: text(antwort.rahmen.aktion.text) } } : antwort.rahmen;
  return { ...antwort, zeilen, ziel: mitWoche(antwort.ziel), rahmen };
}
