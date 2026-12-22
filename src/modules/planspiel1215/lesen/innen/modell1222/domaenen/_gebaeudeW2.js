// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — LE BÂTIMENT des domaines Fuhrpark, Kraftstoff, Fahrgemeinschaft, Unterkunft et Material
//  (CONTRAT-INNEN-1222, précision du Chef 09:08Z). Module PUR. La même forme que les domaines W1 (_raeume.js) et W3 (_w3.js) :
//   · achse.stufen = les pièces dans l'ordre du travail { id, name, raum: { name, moebel, wort }, leer } ; `leer` = pourquoi la pièce est
//     vide, ou ce qui n'est pas lu ; null si elle est occupée ;
//   · achse.gaenge = les couloirs { von, nach, art: weiter | direkt | zurueck, name? } ; eingang / ausgang = les bâtiments voisins ;
//   · objekt.tuer = { nach, name, grund, wer } : la porte fermée devant laquelle un objet BLOQUÉ est arrêté ; sinon null ;
//   · inhalte = les Abläufe, les signaux et les gestes de l'intérieur d'aujourd'hui, chacun dans la pièce de son étape.
//  Un plan : { raeume: [{ id, name, moebel, wort, leer, quellen }], tuer, zurueck, eingang, ausgang, ablauf, signal } ; `quellen` = les mots de
//  `nichtGelesen` qui rendent la pièce aveugle ; `ablauf` et `signal` = [[motif, pièce]…], le dernier motif prend tout.
//  Meubles dessinés : schalter, schreibtisch, besprechung, tafel, regal, tresor, postfach, pult, bett, parkplatz.
// ============================================================
import { txt, liste, istObj } from "./_hilfeW2.js";

const zahlOderNull = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const link = (v) => (/^\//.test(txt(v)) ? txt(v) : null);
const raumFuer = (tafel, id, da) => { const r = (tafel.find(([re]) => re.test(txt(id))) || [])[1]; return da.has(r) ? r : [...da][0]; };

/** Les Abläufe, signaux et gestes d'aujourd'hui, chacun une fois, dans une pièce. */
export function heutigeInhalte(alt, plan, da) {
  if (!istObj(alt) || alt.verweigert === true || !da.size) return [];
  const aus = [], ort = new Map(), dazu = (art, id, name, stufe, mehr) => aus.push({ id: `${art}:${id}`, art, name: txt(name), stufe, stand: null, anzahl: null, links: [], ziel: null, ...mehr });
  for (const a of liste(alt.ablaeufe).filter(istObj)) {
    const s = raumFuer(plan.ablauf, a.ablaufId, da), schritte = liste(a.schritte).filter(istObj);
    dazu("ablauf", txt(a.ablaufId), a.name, s, { anzahl: zahlOderNull(a.laufend), links: liste(a.objekte), schritte: schritte.map((x) => ({ nr: x.nr, name: txt(x.titel), offen: zahlOderNull(x.offen) })) });
    for (const x of schritte) if (!ort.has(txt(x.titel))) ort.set(txt(x.titel), s);
  }
  for (const g of liste(alt.signale).filter(istObj)) if (txt(g.code)) dazu("signal", txt(g.code), g.titel, raumFuer(plan.signal, g.code, da), { anzahl: zahlOderNull(g.anzahl), links: liste(g.objekte) });
  for (const g of liste(alt.gesten).filter(istObj)) if (txt(g.gesteId)) dazu("geste", txt(g.gesteId), g.titel, ort.get(txt(g.titel)) || [...da][0], { ziel: link(g.link), links: liste(g.fuer) });
  return aus;
}

/** Le modèle d'un domaine rendu comme un bâtiment. `nur` = les pièces que la personne peut ouvrir (absent : toutes). */
export function gebaeude(M, { plan, alt = null, nur = null }) {
  const T = plan.raeume.filter((r) => !nur || nur.includes(r.id)), da = new Set(T.map((r) => r.id)), name = new Map(T.map((r) => [r.id, r.name]));
  const besetzt = new Set(M.objekte.map((o) => o.stufe)), blind = new Set(M.nichtGelesen);
  const danach = (id) => { const z = (plan.tuer || {})[id]; return da.has(z) ? z : (T[T.findIndex((r) => r.id === id) + 1] || {}).id || null; };
  const stufen = T.map((r) => {
    const fehlt = r.quellen.filter((q) => blind.has(q));
    return { id: r.id, name: r.name, raum: { name: r.name, moebel: r.moebel, wort: r.wort }, leer: besetzt.has(r.id) ? null : fehlt.length ? `${fehlt.join(", ")}: nicht gelesen.` : r.leer };
  });
  const gaenge = [
    ...T.slice(1).map((r, i) => ({ von: T[i].id, nach: r.id, art: "weiter" })),
    ...Object.entries(plan.tuer || {}).filter(([von, nach]) => da.has(von) && da.has(nach) && T.findIndex((r) => r.id === nach) > T.findIndex((r) => r.id === von) + 1).map(([von, nach]) => ({ von, nach, art: "direkt" })),
    ...liste(plan.zurueck).filter(([von, nach]) => da.has(von) && da.has(nach)).map(([von, nach, wort]) => ({ von, nach, art: "zurueck", name: wort })),
  ];
  const objekte = M.objekte.map((o) => {
    const nach = o.zustand === "blockiert" ? danach(o.stufe) : null;
    return { ...o, tuer: o.zustand !== "blockiert" ? null : { nach, name: nach ? `Tür zu ${name.get(nach)}` : `Ausgang zu ${plan.ausgang.name}`, grund: o.grund, wer: o.verantwortlich } };
  });
  return { ...M, achse: { art: "fluss", stufen, gaenge }, objekte, eingang: { ...plan.eingang }, ausgang: { ...plan.ausgang }, inhalte: heutigeInhalte(alt, plan, da) };
}
/** Une pièce : son id, son nom, son meuble (forme dessinée et mot), ce qu'elle dit vide, les sources qui la remplissent. */
export const raum = (id, name, moebel, wort, leer, ...quellen) => Object.freeze({ id, name, moebel, wort, leer, quellen: Object.freeze(quellen) });
