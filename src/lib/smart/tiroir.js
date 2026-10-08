// ============================================================
//  Wortlaut 455, lot C (08.10.2026) — LE TIROIR DE JOSAN, sa pastille et son
//  contexte. (Concept V5 SMART V2 §2.1.)
//
//  « Il porte une pastille : le nombre de choses que Josan a à dire sur CET
//  écran et pour CE profil. » La pastille comptait tout ce qui attendait le
//  profil, tous écrans confondus. Elle compte maintenant ce que la bande de
//  CET écran porte (`beifahrerFuer`), et l'écran du Kompass, qui montre tout,
//  garde le compte entier. Le reste (« ailleurs ») voyage à part, pour le
//  titre du bouton : il ne se mélange pas au compte d'ici.
//
//  Le contexte du tiroir : le nom de l'écran, la semaine affichée, et ce que
//  l'hôte sait d'autre (personne ouverte, mois). Une valeur absente ne fait
//  pas de ligne : elle ne s'invente pas.
// ============================================================
import { beifahrerFuer, BEIFAHRER_GRUND, josanZahl } from "./beifahrer.js";

const txt = (v) => String(v == null ? "" : v).trim();

/**
 *  LA PASTILLE D'UN ÉCRAN.
 *  @returns `{ gelesen, zahl, dringend, anderswo, beifahrer }` — `zahl: null`
 *           quand la file n'a pas été lue (pas de pastille, jamais un zéro).
 */
export function josanZahlHier(profil, view, welt, opt = {}) {
  const b = beifahrerFuer(profil, view, welt, opt);
  if (!b.gelesen) return { gelesen: false, zahl: null, dringend: null, anderswo: null, beifahrer: b };
  if (b.grund === BEIFAHRER_GRUND.KOMPASS_HIER) {
    const alle = josanZahl(profil, welt, opt);
    return { ...alle, anderswo: 0, beifahrer: b };
  }
  const hier = b.saetze.length + (b.weitere || 0);
  const dringend = b.saetze.filter((s) => s && s.schwere === "rot").length;
  return { gelesen: true, zahl: hier, dringend, anderswo: b.anderswo || 0, beifahrer: b };
}

/** Le contexte de l'écran, ligne par ligne ; une valeur vide ne fait pas de ligne. */
export function tiroirKontext({ schirm = "", woche = "", person = "", monat = "", baustelle = "" } = {}) {
  return [
    { id: "schirm", wort: "Schirm", wert: txt(schirm) },
    { id: "woche", wort: "Woche", wert: txt(woche) },
    { id: "person", wort: "Person", wert: txt(person) },
    { id: "baustelle", wort: "Baustelle", wert: txt(baustelle) },
    { id: "monat", wort: "Monat", wert: txt(monat) },
  ].filter((k) => k.wert);
}
