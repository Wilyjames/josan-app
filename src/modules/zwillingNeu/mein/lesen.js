// ZWILLING NEU · Z1 — la seule lecture propre à « Mein digitaler Zwilling » : le Teil `dran` du direct (Abläufe et Aufgaben en cours, Vertretung), le même
// que le Planspiel. La liste des cas vient de ce que l'app tient déjà (kern/teile.js). Tombé : exception, et l'écran nomme ce qui manque.
import { laufen } from "../../planspielFassung/direkt/lauf.js";
import { kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { teil as dran } from "../../planspielFassung/direkt/teile/dran.js";
export const TABELLEN = dran.tabellen;
export async function dranLesen({ sb, profil, jetzt = Date.now() }) {
  const K = kontextNeu({ sb, profil, jetzt }), r = await laufen(K, [dran]), e = r.bericht.find((x) => x.name === "dran");
  if (!e || e.zustand !== "fertig") throw new Error((e && e.grund) || "nicht gelesen");
  return K.werte.get("DRAN");
}
