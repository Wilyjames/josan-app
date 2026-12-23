// ZWILLING NEU · Z1 — la lecture de « Mein digitaler Zwilling » : les Teile du direct (`dran`, `files`), sans deuxième calcul, donc les mêmes cas que le Planspiel.
// Chaque Teil est rendu dès qu'il est lu. `faelle` (les cas calculés de la semaine) a besoin de presque tout le direct : pas lu ici, et nommé par la liste.
import { laufen } from "../../planspielFassung/direkt/lauf.js";
import { kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { teil as files } from "../../planspielFassung/direkt/teile/files.js";
import { teil as dran } from "../../planspielFassung/direkt/teile/dran.js";
export const TEILE = [dran, files];
export const TABELLEN = [...new Set(TEILE.flatMap((t) => t.tabellen))];

/** `gib({ FILES?, DRAN? })` à chaque Teil lu ; un Teil tombé n'est pas dans l'objet : la liste le nomme « nicht gelesen ». */
export async function meinLesen({ sb, profil, gib = () => {}, alt = null, tabellen = null, jetzt = Date.now() }) {
  const K = kontextNeu({ sb, profil, alt, jetzt }), stand = () => Object.fromEntries(["FILES", "DRAN"].filter((w) => K.werte.has(w)).map((w) => [w, K.werte.get(w)]));
  await laufen(K, TEILE, { gleichzeitig: 2, tabellen, melde: (e) => { if (e.zustand === "fertig") gib(stand()); } });
  return { teile: stand(), K };
}
