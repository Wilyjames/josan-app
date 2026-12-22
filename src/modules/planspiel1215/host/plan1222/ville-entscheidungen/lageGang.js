// PLANSPIEL 1222 · K10 — le déroulé de « Die Lage wiederherstellen » : le jour, l'Einsatz, la personne ; puis une option calculée par tour de la page.
import { weltMitNachweis, basisRechnen } from "./auftrag.js";
import { lageVorbereiten, ordnen } from "./lage.js";
import { tagVon } from "../../../../v2/kern/index.js";

export function lageGang({ spaeter, neu }) {
  const A = { eingabe: { tag: null, einsatz: null, person: null, rest: false }, fall: null, optionen: [], laeuft: false, hinweis: "", lauf: 0 };
  let quelle = null, welt = null, basis = null;
  const leer = () => { A.lauf += 1; Object.assign(A, { fall: null, optionen: [], laeuft: false, hinweis: "" }); };
  function sicht(s) {
    if (quelle !== s) { quelle = s; welt = null; basis = null; leer(); }
    const E = A.eingabe, alle = s.dienst.zeilen.filter((z) => z.posten.some((p) => p.fest && p.id)).sort((a, b) => a.von - b.von), tage = [...new Set(alle.map((z) => tagVon(z.von)))];
    if (!tage.includes(E.tag)) Object.assign(E, { tag: tage[0] || null, einsatz: null, person: null });
    const zeilen = alle.filter((z) => tagVon(z.von) === E.tag), z = zeilen.find((x) => x.id === E.einsatz) || null; if (!z) Object.assign(E, { einsatz: null, person: null });
    const personen = z ? z.posten.filter((p) => p.fest && p.id).map((p) => ({ id: p.id, wer: p.wer, funktion: p.funktion })) : [];
    if (E.person && !personen.some((p) => p.id === E.person)) E.person = null;
    A.wahl = { zeilen, personen };   // l'index part dans le bouton, jamais l'identifiant
    return { ...A, tage, zeilen, personen };
  }
  function rechnen() {
    leer(); const lauf = A.lauf, h = quelle, sicher = (f) => { try { f(); } catch (e) { console.error(e); leer(); A.hinweis = "Das ließ sich nicht rechnen. Nichts wird angenommen."; neu(); } };
    A.laeuft = true; neu();
    spaeter(() => lauf === A.lauf && sicher(() => {
      welt = welt || weltMitNachweis(h.w.l.welt); basis = basis || basisRechnen(welt); const f = lageVorbereiten(h, h.dienst, A.eingabe, { welt, basis });
      if (!f.ok) { leer(); A.hinweis = f.grund; neu(); return; }
      A.fall = f; if (f.abgelaufen) { A.laeuft = false; neu(); return; }
      const schritt = (i) => lauf === A.lauf && sicher(() => { const o = f.rechnen[i](); if (o) A.optionen = ordnen([...A.optionen, o]); if (i + 1 < f.rechnen.length) spaeter(() => schritt(i + 1)); else A.laeuft = false; neu(); });
      neu(); spaeter(() => schritt(0));
    }));
  }
  function tat([was, wert = ""]) {
    const E = A.eingabe, W = A.wahl || { zeilen: [], personen: [] };
    if (was === "tag") Object.assign(E, { tag: wert, einsatz: null, person: null }); else if (was === "einsatz") Object.assign(E, { einsatz: (W.zeilen[+wert] || {}).id || null, person: null });
    else if (was === "person") E.person = (W.personen[+wert] || {}).id || null; else if (was === "rest") E.rest = wert === "1"; else return;
    if (E.einsatz && E.person) rechnen(); else { leer(); neu(); }
  }
  return { sicht, tat, A };
}
