// ============================================================
//  KONF2 · S61 « Der Schichtfaden, der niemanden vergisst »
//  — LA SEMAINE GLISSAIT SOUS L'ÉCRAN, ET LE CHANTIER DEVENAIT INTROUVABLE.
//
//  CE QUE LE MESUREUR A RENDU (05.09, voie 5, ROUGE). Il sème un Kasten
//  `P-KETTE-S61-KONF2` au LUNDI DE LA SEMAINE SUIVANTE, le confirme présent
//  juste après le geste — capture à l'appui — change de profil
//  (Administrator → Einsatzleitung → Teamleiter), et la fiche du Kasten n'est
//  plus dans KOMMUNIKATION › Mitteilungen. Trois fois. Aucun message n'a donc
//  pu partir, aucun badge ni aucune cloche n'a pu être lu : les trois lignes
//  `repariert[]` du 04.09 (`dispoIch`, `chatBilanz`, `dispoKanal`) sont
//  restées NON ÉPROUVÉES — et il l'a écrit en clair, au lieu de les déclarer
//  cassées. Son constat, dans le motif : « la position de semaine affichée
//  n'est pas recalculée depuis la date du jour à chaque page mais PERSISTÉE
//  — et “Profil wechseln” la fait dériver de façon imprévisible. »
//
//  IL A RAISON, ET LE DÉFAUT N'EST PAS DANS LE CHAT. Ce banc mesure les DEUX
//  portes qui le produisaient, et rien d'autre.
//
//   ① `wi` SE RECALAIT PAR NUMÉRO, PAS PAR TAG. Le démarrage ne charge
//      qu'une FENÊTRE de semaines (`wochenFenster`, −240 j) ; le
//      rafraîchissement `plan:index` / complet relit l'index ENTIER. Toutes
//      les archives antérieures s'insèrent DEVANT la semaine affichée et
//      l'ancien `setWi(i => min(i, n−1))` gardait le MÊME NUMÉRO : l'écran
//      glissait de N semaines en arrière, sans un mot. Et ce chemin court à
//      chaque `visibilitychange` — c'est-à-dire ENTRE DEUX CAPTURES d'une
//      sonde, ce qui explique qu'un Kasten confirmé présent devienne
//      introuvable au geste suivant. La règle était déjà écrite en tête de
//      `ladeplan.js` (« la semaine affichée se ré-ancre par TAG, jamais par
//      index numérique ») et déjà tenue par la vague d'hydratation : elle
//      n'avait pas d'autorité unique. C'est `wocheNeuVerankern`.
//
//   ② LA CLOCHE DU CHANTIER MENAIT À L'ÉCRAN, PAS AU FIL, dès que le
//      chantier n'était pas de la semaine affichée. `chatNachrichtNotifs`
//      porte `ziel:{view:"msgs", konvId}` — SANS semaine (sa forme est
//      vérifiée au banc voisin, on ne la change pas) — et `DispoChatFaeden`
//      ne liste que les fils de la semaine montrée. Son propre commentaire
//      enregistrait la conséquence : « Un fil VISÉ qui n'est pas dans la
//      semaine affichée ne s'invente pas. » L'id porte pourtant la semaine
//      (`b_<slug(weekTag)>_b<block>`) : `wocheZuKonvId` la relit, à côté de
//      la fabrique de l'id. Et l'écran des Mitteilungen reçoit enfin le
//      sélecteur de semaine, pour le chantier dont on n'a pas reçu d'avis.
//
//  CE QUI N'EST PAS REJOUÉ ICI, ET POURQUOI. Les trois réparations du 04.09
//  (`dispoIch` / `chatBilanz` / `dispoKanal`) ont leur banc, vert, dans
//  `src/modules/chat/__tests__/agenten-szenario-s61-das-buero-schrieb-ohne-
//  namen.test.js` — le mesureur n'a pas prouvé qu'elles étaient fausses, il a
//  prouvé qu'il ne pouvait pas les ATTEINDRE. On lève l'obstacle ; on ne
//  réécrit pas ce banc-là.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { wocheNeuVerankern, wochenFenster } from "../lib/ladeplan.js";
import { wocheZuKonvId, baustelleKonvId } from "../modules/chat/logic.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

const p2 = (n) => String(n).padStart(2, "0");
/** Une semaine de plan : `{ tag, monday }`, la forme que lit `data.weeks`. */
function woche(montag) {
  const so = new Date(montag); so.setDate(so.getDate() + 6);
  const tag = `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}`
    + `-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
  return { tag, monday: new Date(montag).toISOString(), blocks: [] };
}
/** Le lundi de la semaine (ISO) qui contient `d`. */
function montagVon(d) {
  const m = new Date(d); m.setHours(0, 0, 0, 0);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}
/** `n` semaines consécutives à partir de `montag`. */
function reihe(montag, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const m = new Date(montag); m.setDate(m.getDate() + 7 * i);
    out.push(woche(m));
  }
  return out;
}

const HEUTE = new Date(2026, 8, 6); HEUTE.setHours(0, 0, 0, 0);   // 06.09.2026
const MO_HEUTE = montagVon(HEUTE);                                 // 31.08-06.09.26
const MO_NAECHSTE = new Date(MO_HEUTE); MO_NAECHSTE.setDate(MO_NAECHSTE.getDate() + 7);

describe("KONF2 · S61 ① la semaine affichée se ré-ancre par TAG", () => {
  it("LE TORT REJOUÉ : l'index relu en entier pousse les archives devant — le NUMÉRO ment", () => {
    // La fenêtre de démarrage : 4 semaines autour d'aujourd'hui. L'homme
    // regarde la SEMAINE PROCHAINE, celle où son Kasten est semé.
    const fenster = reihe(new Date(MO_HEUTE.getTime() - 7 * 86400000), 4);
    const i = fenster.findIndex((w) => w.tag === woche(MO_NAECHSTE).tag);
    expect(i).toBeGreaterThan(0);
    // Le rafraîchissement relit TOUT l'index : 30 semaines d'archives arrivent
    // DEVANT. Le vieux calcul gardait le numéro.
    const alles = [...reihe(new Date(MO_HEUTE.getTime() - 37 * 7 * 86400000), 30), ...fenster];
    const alterWert = Math.max(0, Math.min(i, Math.max(0, alles.length - 1)));
    expect(alles[alterWert].tag).not.toBe(fenster[i].tag);          // il montrait une AUTRE semaine
    // LE REMÈDE : le tag, pas le numéro.
    const j = wocheNeuVerankern(fenster, alles, i, HEUTE);
    expect(alles[j].tag).toBe(fenster[i].tag);
  });

  it("une semaine INCONNUE glissée devant par le temps réel ne décale plus l'écran", () => {
    const vorher = reihe(MO_HEUTE, 3);
    const neu = woche(new Date(MO_HEUTE.getTime() - 7 * 86400000));   // arrive en tête
    const nachher = [neu, ...vorher];
    expect(wocheNeuVerankern(vorher, nachher, 1, HEUTE)).toBe(2);
    expect(nachher[2].tag).toBe(vorher[1].tag);
  });

  it("le TAG a disparu pour de bon → la semaine d'AUJOURD'HUI, jamais un numéro voisin", () => {
    const vorher = reihe(MO_HEUTE, 3);
    const nachher = vorher.filter((_, k) => k !== 1);                // la sienne est supprimée
    const j = wocheNeuVerankern(vorher, nachher, 1, HEUTE);
    expect(nachher[j].tag).toBe(woche(MO_HEUTE).tag);                // = celle qui contient HEUTE
    // Le vieux calcul rendait 1 — c'est-à-dire la SUIVANTE, sans le dire.
    expect(j).not.toBe(Math.max(0, Math.min(1, nachher.length - 1)));
  });

  it("les bords ne lèvent pas — et l'ordre des recours est le bon : TAG, puis AUJOURD'HUI, puis le numéro", () => {
    expect(wocheNeuVerankern([], [], 0, HEUTE)).toBe(0);
    expect(wocheNeuVerankern(null, null, 3, HEUTE)).toBe(0);
    // Un index hors bornes n'a pas de tag à porter : on ne le BORNE pas sur un
    // voisin muet — on retombe sur la semaine d'aujourd'hui. (Écrit ici parce
    // que ce banc l'avait d'abord attendu à l'envers : la mesure a corrigé
    // l'auteur, pas l'inverse.)
    const w = reihe(MO_HEUTE, 2);
    expect(wocheNeuVerankern(w, w, 99, HEUTE)).toBe(0);
    expect(w[0].tag).toBe(woche(MO_HEUTE).tag);
    expect(wocheNeuVerankern(w, w, undefined, HEUTE)).toBe(0);
    // DERNIER recours seulement : ni tag connu, ni semaine d'aujourd'hui dans
    // la liste — de vieilles archives. Là, et là seulement, le numéro borné.
    const alt = reihe(new Date(2024, 0, 1), 3);
    expect(wocheNeuVerankern([], alt, 2, HEUTE)).toBe(2);
    expect(wocheNeuVerankern([], alt, 99, HEUTE)).toBe(2);
    const ohneTag = [{ monday: "pas-une-date" }];
    expect(wocheNeuVerankern(ohneTag, ohneTag, 0, HEUTE)).toBe(0);
  });

  it("la fenêtre de démarrage EST bien plus courte que l'index — la dérive n'était pas théorique", () => {
    const idx = reihe(new Date(MO_HEUTE.getTime() - 60 * 7 * 86400000), 70).map((w) => w.tag);
    const { sofort, spaeter } = wochenFenster(idx, HEUTE);
    expect(spaeter.length).toBeGreaterThan(0);
    expect(sofort.length).toBeLessThan(idx.length);
  });

  it("L'ÉCRAN POUSSE VRAIMENT CETTE PORTE : les trois chemins de `wi` passent par le même juge", () => {
    expect(APP).toContain("wocheNeuVerankern");
    // le vieux recalage à l'aveugle du rafraîchissement `plan:index` a disparu
    expect(APP).not.toContain("setWi(i=>Math.max(0,Math.min(i,Math.max(0,weeks.length-1))))");
    // trois appels : vague d'hydratation, semaine unique du temps réel, index complet
    expect((APP.match(/setWi\(i=>wocheNeuVerankern\(vorher,nachher,i\)\)/g) || []).length).toBe(3);
  });
});

describe("KONF2 · S61 ② la cloche du chantier mène au FIL, même d'une autre semaine", () => {
  it("`wocheZuKonvId` relit la semaine dans l'id du fil", () => {
    const weeks = reihe(MO_HEUTE, 3);
    const konvId = baustelleKonvId(weeks[1].tag, 2);
    expect(wocheZuKonvId(weeks, konvId)).toBe(1);
  });

  it("une semaine NON chargée, un fil privé, un id vide → −1, jamais un faux voisin", () => {
    const weeks = reihe(MO_HEUTE, 2);
    expect(wocheZuKonvId(weeks, baustelleKonvId(woche(new Date(2027, 0, 4)).tag, 0))).toBe(-1);
    expect(wocheZuKonvId(weeks, "d_anna__bernd")).toBe(-1);
    expect(wocheZuKonvId(weeks, "")).toBe(-1);
    expect(wocheZuKonvId(null, baustelleKonvId(weeks[0].tag, 0))).toBe(-1);
  });

  it("L'ÉCRAN POUSSE VRAIMENT CETTE PORTE : `oeffneZiel` résout la semaine d'un `msgs`+`konvId`", () => {
    expect(APP).toContain("wocheZuKonvId(data.weeks,z.konvId)");
    // …et le sélecteur de semaine existe enfin sur l'écran qui n'affiche
    // qu'« un fil par Baustelle DE CETTE SEMAINE ».
    const ligne = APP.split("\n").find((l) => l.includes("<WeekPicker data={data}"));
    expect(ligne).toBeTruthy();
    expect(ligne).toContain('"msgs"');
  });
});
