// ============================================================
//  V2 · ZIEL · lesen/wocheEntpacken.js (T-B, vague 2, 16.12.2026) — LA SEMAINE STOCKÉE, LUE SANS lib/woche.js.
//  `plan:week:<tag>` (app_state) est stocké compacté ; le décodeur de la maison est `unpackWeek` (src/lib/woche.js:596),
//  que la V2 n'importe pas (woche.js charge la paie). On recopie ici SEULEMENT les champs que lit `schichtenAusWochen`
//  (v2/personal/lesen/wocheLesen.js, R-B), aux mêmes positions que woche.js:596-650 :
//    bloc  : t → titles, d → days, p → pers, sl → soll
//    jour  : [uhrzeit, kunde, anr, ln, lo, re, status, …, (15) marken]
//    ligne : par jour [funktion, gemeldet, abgerechnet, auto, maId, abMaId, zweitfunktion]
//  Une semaine déjà décompactée (blocks[].days existe) passe telle quelle. Aucune normalisation de fonction ici (R-B
//  applique `normFunktion`). Lecture seule, aucune écriture. PUR : aucun import.
// ============================================================

const sieben = (l, leer) => { const o = Array.isArray(l) ? l.slice(0, 7) : []; while (o.length < 7) o.push(leer()); return o; };

export function wocheEntpacken(x) {
  if (!x || typeof x !== "object" || !Array.isArray(x.blocks)) return null;
  if (x.blocks.some((b) => b && Array.isArray(b.days))) return x;
  return {
    tag: x.tag, monday: x.monday,
    blocks: x.blocks.map((b) => {
      const B = b || {};
      return {
        titles: sieben(B.t, () => ""),
        days: sieben(B.d, () => null).map((a) => (Array.isArray(a)
          ? { uhrzeit: a[0] || "", kunde: a[1] || "", anr: a[2] || "", status: a[6] || "", ...(a[15] && typeof a[15] === "object" ? { marken: a[15] } : {}) }
          : { uhrzeit: "", kunde: "", anr: "", status: "" })),
        pers: (Array.isArray(B.p) ? B.p : []).map((r) => ({
          perDay: sieben(Array.isArray(r) ? r : [], () => null).map((z) => (Array.isArray(z)
            ? { funktion: z[0] || "", gemeldet: z[1] || "", abgerechnet: z[2] || "", maId: z[4] || "", abMaId: z[5] || "", zweitfunktion: z[6] || "" }
            : { funktion: "", gemeldet: "", abgerechnet: "", maId: "", abMaId: "", zweitfunktion: "" })),
        })),
        ...(B.sl ? { soll: B.sl } : {}),
      };
    }),
  };
}
