// ============================================================
//  PLANSPIEL 1215 — les données de la ville dans l'app (lectures, droits, « Du bist dran », gestes, O5 Einstellen).
//  Chargé PAR import() depuis PlanspielTor.jsx, seulement clé AN et à l'ouverture de l'onglet : clé AUS, rien de ce module
//  (ni quellen.js, ni les lecteurs, ni le pont des gestes) n'entre dans les morceaux de l'app (build du 15.12 : +560 ko évités
//  dans « geteilt »).
// ============================================================
import { neuMalen } from "./neuMalen.js";
export { quellenLesen } from "./quellen.js";
import { werteAus } from "./werte.js";
import { quellenLesen, rechteAus, schritteAus } from "./quellen.js";
import { alleLesen, ficheLeser } from "./leser.js";
import { einstellenBauen, eingabeAus } from "./gestenBruecke.js";
import { createRoot } from "react-dom/client";
import Einstellen from "./einstellen/Einstellen.jsx";   // O5 : l'onglet « Einstellen » d'une fiche (étape 2)

// « Du bist dran » : les entrées « dran » du lecteur des Abläufe ; null = pas lu (« nicht gelesen »), jamais une liste inventée.
// « Du bist dran » : d'abord le lecteur O1 (dossiers en cours, { art: "dran", name, nr, von, schritt, frist }) ; s'il n'a pas pu
// lire les dossiers, la lecture de « Mein Zwilling » (la même que l'écran) ; sinon null (« nicht gelesen »), jamais inventé.
const ungelesen = (r, id) => !r || (r.nichtGemessen || []).some((x) => x === id || (x && x.id === id));
export function schritteAusLesen(ablaeufe, meinZwilling = null) {
  if (!ungelesen(ablaeufe, "dran") && !ungelesen(ablaeufe, "verteilung")) {
    return (ablaeufe.eintraege || []).filter((e) => e && e.art === "dran").map((e) => ({ name: e.name || "", nr: e.nr || null, anzahl: e.von ?? e.anzahl ?? null, titel: e.schritt || e.titel || "", frist: e.frist || null }));
  }
  return schritteAus(meinZwilling);
}
const heuteIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** Tout ce que la ville reçoit, depuis les lectures existantes (pur sauf l'appel de `laden`). */
export async function appDatenLaden(app, profil, laden = quellenLesen) {
  const heute = heuteIso();
  let quellen = null; try { quellen = await laden({ profil, heute }); } catch { quellen = null; }
  const q = quellen || {};
  const lesen = alleLesen(q, { profil, heute });
  const rechte = rechteAus(q, profil);
  const w = werteAus({ soll: q.soll, regler: q.regler, selbst: q.selbst });
  app.werte = Object.keys(w).length ? w : null;
  app.meineSchritte = schritteAusLesen(lesen.ablaeufe, q.meinZwilling);
  app.lesen = lesen;
  // O7 : un chunk à part (fiche.js + son relevé de 1,3 Mo, ≈ 140 ko gz). KORREKTUR 16.12 (audit 3 C3) : chargé À LA DEMANDE, à la
  // première fiche ouverte — plus à l'ouverture de l'onglet (la ville et ses lectures ne l'attendent plus). Pendant le chargement,
  // la fiche dit « wird geladen » (ficheLaedt) ; chargée, la fiche ouverte est repeinte. Une erreur : « nicht gelesen », comme hier.
  let ficheFn = null, ficheImport = null;
  const ficheHolen = () => (ficheImport = ficheImport || import("../lesen/fiche.js").then(({ lesenFiche }) => lesenFiche, () => null).then((lesenFiche) => {
    ficheFn = ficheLeser(lesenFiche, q, { profil, heute });
    try { const B = window.PL && window.PL.blatt; if (window.PL_APP === app && B && B.id()) B.oeffnen(B.id(), B.reiter()); } catch { /* ville pas prête */ }
  }));
  app.fiche = (element) => { if (ficheFn) return ficheFn(element); ficheHolen(); return null; };
  app.ficheLaedt = () => !ficheFn;
  app.rechte = rechte;
  const nachher = () => appDatenLaden(app, profil, laden).then(neuMalen);
  app.einstellen = einstellenBauen({ profil, quellen: q, rechte, nachher });
  // O5 : la ville pose un conteneur dans l'onglet « Einstellen » d'une fiche ; l'hôte y monte <Einstellen/> (un seul à la fois)
  const d = q.leitstand || null;
  const porten = {
    quellen: { soll: { soll: q.soll && Array.isArray(q.soll.soll) ? q.soll.soll : [], historie: d && d.historie && Array.isArray(d.historie.zeilen) ? d.historie.zeilen : [], gemessen: null },
      selbst: { lesen: q.selbst || null }, fristen: { fristen: q.regler && Array.isArray(q.regler.fristen) ? q.regler.fristen : [] },
      vertretung: { matrix: q.regler && Array.isArray(q.regler.matrix) ? q.regler.matrix : [] }, netz: { verlauf: q.netzVerlauf || null } },
    eingabeAus: (k, v) => eingabeAus(k, v, q),
    wert: (k) => (app.werte && Object.prototype.hasOwnProperty.call(app.werte, k) ? app.werte[k] : undefined),
    nachher,
  };
  app.einstellenMontieren = (el, element) => {
    try { if (app._o5) { app._o5.unmount(); app._o5 = null; } } catch { app._o5 = null; }
    if (!el) return;
    try { app._o5 = createRoot(el); app._o5.render(<Einstellen element={element} profil={profil} rechte={rechte} porten={porten} />); } catch (e) { console.error(e); }
  };
  return app;
}
