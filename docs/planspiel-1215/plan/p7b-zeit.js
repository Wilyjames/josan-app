// ============================================================
//  Planspiel 1215 · ZEIT 1218 (clé planspiel:zeit_1218) — la place du Zeitregler dans l'en-tête de la ville, et ce que la ville
//  refait quand la semaine change. L'hôte (host/zeitHost.jsx) monte le Zeitregler du Leitstand dans PL.zeitPlatz() et appelle
//  PL.zeitGesetzt(lage) : la fiche ouverte se repeint pour la semaine choisie, l'intérieur ouvert se rouvre sur sa KW.
//  PL.nurLesen() : hors « Jetzt », la ville ne règle rien (p2-motor.js) — aucune écriture possible hors de « Jetzt ».
//  Sans hôte (clé AUS : PL_APP.zeit absent, personne n'appelle ces fonctions) : rien n'est posé, la ville d'aujourd'hui.
// ============================================================
(() => {
  const PL = window.PL;
  if (!PL) return;
  const wurzel = () => window.PL_WURZEL || null;
  PL.nurLesen = () => { const a = window.PL_APP; return !!(a && a.zeit && a.zeit.jetzt === false); };
  PL.NUR_JETZT = "Nur lesen: die Stadt zeigt eine andere Woche. Eingestellt wird in „Jetzt“.";
  PL.zeitPlatz = () => {
    const w = wurzel(), kopf = w && w.querySelector ? w.querySelector(".pl-kopf") : null;
    if (!kopf) return null;
    let el = kopf.querySelector(":scope > .pl-zeit");
    if (!el) { el = document.createElement("div"); el.className = "pl-zeit"; kopf.insertBefore(el, kopf.querySelector(":scope > .pl-werk")); }
    return el;
  };
  PL.zeitGesetzt = (lage) => {
    const w = wurzel(), pl = w && w.querySelector ? w.querySelector(".pl") : null;
    if (pl) { if (lage && lage.jetzt === false) pl.setAttribute("data-pl-zeit", lage.art); else pl.removeAttribute("data-pl-zeit"); }
    try { if (PL.blatt && (PL.blatt.id() || PL.blatt.zeile() != null)) PL.blatt.malen(); } catch (e) { /* aucune fiche ouverte */ }
    try { const i = w && w.querySelector ? w.querySelector(".pl-innen[data-innen]") : null; if (i && window.PL_SEITE && window.PL_SEITE.innen) window.PL_SEITE.innen(i.getAttribute("data-innen")); } catch (e) { /* aucun intérieur ouvert */ }
  };
})();
