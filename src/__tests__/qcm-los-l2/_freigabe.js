// ============================================================
//  QCM K10.6b (Inhaber, 30.10.2026) — « Seulement après validation » : der
//  Mitarbeiter unterschreibt einen LN erst nach der Freigabe des
//  LN-Managements. Bänke, die eine Unterschrift spielen und die Freigabe
//  selbst nicht prüfen, legen sie hiermit ab — genau in der Form, die die Tür
//  `freigeben` schreibt (`entscheidungEintrag`, art « freigabe », Version der
//  Fassung). Rein für Bänke.
// ============================================================
export const FREIGABE_AM = "2026-10-05T07:00:00.000Z";

/** Die Fassung mit einer Freigabe ihrer Version (rein). */
export async function mitFreigabe(dok, { am = FREIGABE_AM, von = "TEST-LNM" } = {}) {
  const O = await import("../../lib/dokument/objekt.js");
  if (!dok || O.letzteFreigabe(dok)) return dok;
  return O.normDokument({ ...dok, entscheidungen: [...(dok.entscheidungen || []), O.entscheidungEintrag({ art: O.D_FREIGABE, am, von, version: dok.version || 1 })] });
}

/** Legt im Magasin (`state:dokumente`) die Freigabe auf die Fassung `id`. */
export async function freigabeEinspielen(id, opt = {}) {
  const S = await import("../../lib/storage.js");
  const K = "state:dokumente";
  const liste = await S.sGet(K, []);
  let neu = null;
  const aus = [];
  for (const d of Array.isArray(liste) ? liste : []) {
    if (d && d.id === id) { neu = await mitFreigabe(d, opt); aus.push(neu); } else aus.push(d);
  }
  await S.sSet(K, aus);
  return neu;
}
