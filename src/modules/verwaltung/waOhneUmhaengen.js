// ============================================================
//  LAUF 4 · ma-erreichbarkeit tour 10 (MJ1) ; repris au 39 (D5) hors de src/lib.
//  state:wa_ohne : { <tag>_<nom>: « pos@maId,… » }, la liste des cellules
//  orphelines au moment de l'envoi de la clef. Recopier la liste ENTIÈRE sous le
//  nom neuf, en laissant l'ancienne, se trompe deux fois : l'ancienne liste pointe
//  des cellules qui ne portent plus l'ancien nom (périmée → renvoi à celui qui
//  garde l'ancien nom), et la neuve liste des cellules d'un autre (périmée →
//  renvoi). La règle suit donc les CELLULES, comme `wocheUmbenennen` : une entrée
//  sans maId, ou avec la maId renommée, part sous la clef neuve et QUITTE
//  l'ancienne ; une entrée d'une autre maId reste. Une clef neuve déjà là reçoit
//  l'union (une entrée de plus = un renvoi, jamais un faux reçu). Rejouée : rien.
//  Même règle en SQL : wa_ohne_umbenennen_karte (20261113432950).
// ============================================================
import { namensSchluessel, clean } from "../../lib/format.js";

export function waOhneKarteUmhaengen(karte, alt, neu, id) {
  if (!karte || typeof karte !== "object") return { karte, zahl: 0 };
  const a = namensSchluessel(alt), b = namensSchluessel(neu);
  if (!a || !b || a === b) return { karte, zahl: 0 };
  const mid = clean(id);
  const eigen = (x) => { const i = x.indexOf("@"); const m = i < 0 ? "" : clean(x.slice(i + 1)); return !m || m === mid; };
  const teile = (v) => String(v).split(",").filter(Boolean);
  const aus = {};
  let zahl = 0;
  for (const k of Object.keys(karte)) {
    const i = k.lastIndexOf("_");
    if (i < 0 || k.slice(i + 1) !== a || typeof karte[k] !== "string") continue;
    const ziel = k.slice(0, i + 1) + b;
    if (karte[ziel] !== undefined && typeof karte[ziel] !== "string") continue;
    const liste = teile(karte[k]);
    const mit = liste.filter(eigen), bleibt = liste.filter((x) => !eigen(x));
    if (!mit.length) continue;   //  14.11 (relecture a2-droits, quatre yeux) : rien à emporter = rien à écrire. La garde ne tenait que le cas « la clef neuve existe déjà » ; sans elle, un renommage qui ne déplace RIEN posait `aus[ziel] = ""` — une clef vide, donc une réponse jamais demandée — et comptait zahl++, ce qui faisait écrire la carte et journaliser un renommage pour rien. Le SQL jumeau (wa_ohne_umbenennen_karte, 20261113432950) juge déjà ainsi.
    aus[ziel] = [...new Set([...(karte[ziel] !== undefined ? teile(karte[ziel]) : []), ...mit])].join(",");
    if (mit.length) aus[k] = bleibt.join(",");
    zahl++;
  }
  return zahl ? { karte: { ...karte, ...aus }, zahl } : { karte, zahl: 0 };
}
