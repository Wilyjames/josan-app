// ============================================================
//  C2-KONZEPT-RESTE (22.12.2026) · v2Nachtfahrten1222.js — LA LECTURE POUR LA LEÇON DES DÉPARTS DE NUIT (concept 15.2), HORS V2.
//  Appelée par src/lib/v2Zufuhr.js#v2NachtfahrtenLaden, sous concept:v2_nachtabfahrt_echt_1222 (AUS : jamais appelée).
//  Lit, par les portes de l'app et avec les droits du serveur pour la session, SANS rien écrire :
//   · state:fahrgemeinschaften (les trajets traités) ;
//   · le Verlauf du domaine « fahrgemeinschaft » (fenêtre vive + archive) sur la même période.
//  Ne laisse sortir que l'utile : ni nom, ni adresse, ni kilomètre, ni motif, ni Baustelle.
//  Une lecture tombée ou tronquée → null (« nicht gelesen »), jamais une liste vide.
// ============================================================
export const NACHT_WOCHEN = 12;   // = gedaechtnis/voreinstellung.js verlaufWochen (concept 15.1 point 3 « jusqu'à douze semaines »)
const txt = (v) => (v == null ? "" : String(v)).trim();

export const fahrtSchlank = (f) => ({ id: txt(f.id), datum: txt(f.datum).slice(0, 10), abfahrtZeit: txt(f.abfahrtZeit), abfahrtEmpfohlen: txt(f.abfahrtEmpfohlen),
  abfahrtTageVorher: Number(f.abfahrtTageVorher) > 0 ? Math.floor(Number(f.abfahrtTageVorher)) : 0, ts: txt(f.ts), status: txt(f.status),
  fahrzeugArt: txt(f.fahrzeugArt), startQuelle: txt(f.fahrer && f.fahrer.startQuelle) });
export const ereignisSchlank = (e) => ({ ref: txt(e.ref), aktion: txt(e.aktion), ts: txt(e.ts), nachher: txt(e.aktion) === "status_gesetzt" ? txt(e.nachher) : "" });

export async function nachtfahrtenLaden({ jetzt = new Date(), wochen = NACHT_WOCHEN, tore = null } = {}) {
  const t = tore || (await Promise.all([import("./storage.js"), import("./verlauf.js"), import("./dates.js"), import("./verlaufGanzAus.js")])
    .then(([st, vl, da, ga]) => ({ ganzAus: ga.verlaufGanzAus, sGetStand: st.sGetStand, verlaufListe: vl.verlaufListe, verlaufArchiv: vl.verlaufArchiv, berlinTag: da.berlinTag, berlinTagPlus: da.berlinTagPlus })));
  const bis = t.berlinTag(jetzt), von = t.berlinTagPlus(bis, -7 * wochen);
  const lies = async () => {
    try { const s = await t.sGetStand("state:fahrgemeinschaften", null); const l = s && !s.gefallen && s.wert && s.wert.fahrgemeinschaften;
      return Array.isArray(l) ? l.filter((f) => f && txt(f.id) && txt(f.datum) >= von && txt(f.datum) <= bis).map(fahrtSchlank) : null; } catch { return null; }
  };
  const verlauf = async () => {
    try {
      if (typeof t.ganzAus === "function" && t.ganzAus()) return null;   // journal coupé : rien n'est su, jamais « aucune Umplanung »
      // la confirmation peut précéder le trajet de deux semaines : la fenêtre du Verlauf commence plus tôt
      const spanne = { von: t.berlinTagPlus(von, -14), bis };
      const [a, b] = await Promise.all([t.verlaufListe("fahrgemeinschaft", spanne), t.verlaufArchiv("fahrgemeinschaft", spanne)]);
      if (!Array.isArray(a) || !Array.isArray(b) || a.unvollstaendig || b.unvollstaendig) return null;
      return [...a, ...b].filter((e) => e && txt(e.ref)).map(ereignisSchlank);
    } catch { return null; }
  };
  const [fahrten, ereignisse] = await Promise.all([lies(), verlauf()]);
  return { fahrten, ereignisse };
}
