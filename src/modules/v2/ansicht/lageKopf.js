// ============================================================
//  V2 · ÉCRANS · lageKopf.js — LA PHRASE DU HAUT DE LA LAGE (concept 10.2, libellés ; 2.2).
//  « 69 Std. noch zu klären · 211,5 von 280,5 Std. bestätigt · 75,4 % » — calculée par le moteur V2 en prod
//  (v2/zeit/lage.js `bestaetigungsLuecke`, v2/l0 `anteil`) à partir des DEUX maillons que la Lage montre déjà
//  (2 · Geplant, 3 · Bestätigt), avec la même valeur affichée (Ist si des heures sont offen, sinon wirksam).
//  Décision de la coordination (17.12) : la phrase se met AU-DESSUS de l'ouverture actuelle ; les deux restent visibles.
//  Maillon non mesuré : « nicht gemessen », jamais 0. Le maillon 6 (paie) n'est pas lu. PUR.
// ============================================================
import { bestaetigungsLuecke } from "../zeit/lage.js";
import { anteil, messwert } from "../l0/messung.js";
import { gliedKlar } from "../../zwillingRegler/leitstand/lageKlar1223.js";   // LAGE KLAR 23.12

const wert = (g) => (g && g.gemessen ? (g.offen > 0 && typeof g.ist === "number" ? g.ist : g.wirksam) : null);
const klar = (g) => gliedKlar(g, (n) => `${String(n).replace(".", ",")} Std.`);
const zustandWort = (g) => (!g || !g.gemessen ? ((k) => (k ? [k.wert, k.kurz && `(${k.kurz})`].filter(Boolean).join(" ") : "nicht gemessen"))(klar(g)) : g.geschaetzt ? "geschätzt" : "gemessen");

/**
 * @param kette  la chaîne de la Lage ({ glieder: [{ nr, gemessen, wirksam, ist?, offen?, geschaetzt? }] })
 * @param tag    libellé de la période (« KW 51 »), facultatif
 * → { gemessen, satz, zahl, quote, folge, luecke }
 */
export function lageKopf(kette, tag = "") {
  const gl = kette && Array.isArray(kette.glieder) ? kette.glieder : [];
  const g = (nr) => gl.find((x) => x && x.nr === nr) || null;
  const geplant = wert(g(2)), bestaetigt = wert(g(3));
  const folge = `Durchführung ${zustandWort(g(4))} · Nachweis ${zustandWort(g(5))}`;
  if (geplant == null || bestaetigt == null) {
    if (gl.length && gl.every((x) => x && x.gemessen === false)) return { gemessen: false, satz: "Noch keine Schicht zu Ende", zahl: tag ? `Geplant und Bestätigt · ${tag}` : "Geplant und Bestätigt", quote: "noch keine Stunden", folge: "", luecke: null };   // LAGE KLAR 23.12 : lu, mais rien de fini
    return { gemessen: false, satz: "Bestätigung nicht gemessen", zahl: tag ? `Geplant und Bestätigt · ${tag}` : "Geplant und Bestätigt", quote: "nicht gemessen", folge, luecke: null };
  }
  const r = bestaetigungsLuecke([
    { id: "bestaetigt", stunden: bestaetigt, stand: "bestaetigt" },
    { id: "offen", stunden: Math.max(0, geplant - bestaetigt), stand: "offen" },
  ], { tag });
  const [satz, ...rest] = r.satz.split(" · ");
  const q = anteil(messwert({ wert: r.bestaetigt, einheit: "Std." }), messwert({ wert: r.geplant, einheit: "Std." }), { bedarfFestgestellt: true });
  return { gemessen: true, satz, zahl: rest.join(" · "), quote: q.zustand === "gemessen" ? q.text : "nicht gemessen", folge, luecke: r.luecke };
}
