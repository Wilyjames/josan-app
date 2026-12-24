// « Stoppe, was der Zwilling heute Nacht allein macht » (JUMEAU-2, 24.12.2026 ; COORD, 22:06) : der Knopf unter der Antwort zw-f7. Clé `josan:zwilling_eins_1223`.
// Dieselbe Liste wie die Antwort (zwillingBericht/tag.js), dieselbe Tür wie « Alle stoppen » auf « Mein digitaler Zwilling » (neinSagen). Der Server prüft jeden Auftrag selbst.
import { nein } from "../handelnBueroHilfe.js";
/** Eine Sorte allein : Stoppe „Unterlage anfordern“ vom Zwilling heute Nacht. */
const SORTE = /„([^“]+)“\s+vom\s+zwilling\s+heute\s+nacht/iu;
const STOPP = /^(?:bitte\s+)?(?:stopp\S*|halt\S*|verhinder\S*)[\s,]+(?:bitte\s+)?(?:„[^“]+“\s+vom\s+zwilling\s+heute\s+nacht\b.*|(?:alles\s*,?\s*)?was\s+der\s+zwilling\s+(?:heute|diese)\s+nacht\b.*|den\s+zwilling\s+(?:für\s+)?(?:heute|diese)\s+nacht\b.*)$/iu;
export const NACHT_TUER = "zwillingNachtStoppen";
const wort = (n) => `${n} ${n === 1 ? "Schritt" : "Schritte"}`;
async function lesen(o) {
  const T = o.nacht !== undefined ? o.nacht : await (await import("../wissen/fragen-quellen/zwilling.js")).QUELLEN.zwTag(o.kontext);
  if (!T) return { halt: "Was für heute Nacht angekündigt ist, ist gerade nicht gelesen. Es wird nichts gestoppt." };
  const nur = (SORTE.exec(o.satz || "") || [])[1], l = T.nacht.sorten.filter((g) => g.ids.length && (!nur || g.thema === nur)), ids = l.flatMap((g) => g.ids); if (!ids.length) return { halt: nur && !T.nacht.sorten.some((g) => g.thema === nur) ? `„${nur}“ macht der Zwilling heute Nacht nicht mehr allein.` : T.nacht.zahl ? "Diese Schritte darf dein Profil nicht stoppen." : "Heute Nacht macht der Zwilling nichts allein. Es gibt nichts zu stoppen." };
  return { zeilen: l.map((g) => [g.thema, wort(g.ids.length)]), offen: ["Was danach noch zu tun ist, machst du selbst: Gestoppte Schritte holt der Zwilling nicht von allein nach."],
    schritt: { porte: NACHT_TUER, args: { ids }, text: `${wort(ids.length)} für heute Nacht stoppen` } };
}
export const NACHT_GESTEN = Object.freeze([{ id: "zwilling-nacht-stoppen", titel: "Zwilling heute Nacht stoppen", auftrag: "aufgabe-zuweisen", ansichten: null, re: STOPP, passt: (s, welt, k) => !k || k.drole !== "mitarbeiter", lesen }]);
export const nachtTueren = (porten = null) => ({
  [NACHT_TUER]: async ({ ids = [] } = {}) => {
    const [{ AUFTRAG_PORTEN, neinSagen }, { fuerAlle }] = await Promise.all([import("../../../lib/vernetzung/ausfuehren.js"), import("../../zwillingNeu/mein/auftraege.js")]), P = porten || AUFTRAG_PORTEN;
    let fertig = 0, offen = 0;   // einer, der schon gelaufen ist, hält die anderen nicht auf
    for (let i = 0; i < ids.length; i += 4) { const r = await fuerAlle(ids.slice(i, i + 4).map((id) => ({ id })), async (a) => { const x = await neinSagen(a, "Mit Wily gestoppt", P); if (x && x.lief) fertig += 1; else offen += 1; return { lief: true }; }, { gleichzeitig: 4 }); if (r.gestoppt) break; }
    if (!fertig) return nein("nicht_gestoppt", "Kein Schritt wurde gestoppt. Vielleicht sind sie schon gelaufen.");
    return { ok: true, ...(offen ? { hinweis: `${wort(fertig)} gestoppt. ${wort(offen)} ${offen === 1 ? "war" : "waren"} nicht mehr zu stoppen.` } : {}) };
  },
});
