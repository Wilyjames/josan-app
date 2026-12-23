// « Text läuft über » nomme le champ : la mesure du PDF (pdf.js, `plan.ueberlaeufe`) le connaît, l'écran ne le disait pas.
const kurz = (t) => { const s = String(t == null ? "" : t).replace(/\s+/g, " ").trim(); return s.length > 40 ? s.slice(0, 39) + "…" : s; };

/** Les champs qui débordent, une fois chacun : « Bauleiter („Muster…“) ». Un bloc plus haut que la page n'a pas de champ. */
export function ueberlaufFelder(plan) {
  const namen = (plan && Array.isArray(plan.ueberlaeufe) ? plan.ueberlaeufe : []).map((u) => {
    if (!u) return "";
    if (u.ort === "seite") return "ein Abschnitt ist höher als eine Seite";
    const name = kurz(u.label || u.feld).replace(/:$/, ""), wert = kurz(u.text);
    return wert && wert.replace(/:$/, "") !== name ? `${name || "ohne Namen"} („${wert}“)` : name;
  });
  return [...new Set(namen.filter(Boolean))];
}

/** Vide quand tout tient. */
export function ueberlaufSatz(plan, hoechstens = 3) {
  const f = ueberlaufFelder(plan), mehr = f.length - hoechstens;
  if (!f.length) return plan && Array.isArray(plan.ueberlaeufe) && plan.ueberlaeufe.length ? "Text läuft über. Bitte die Felder prüfen." : "";
  return `Text läuft über: ${f.slice(0, hoechstens).join(", ")}${mehr > 0 ? ` und ${mehr} weitere` : ""}. Bitte kürzen.`;
}

/** La mesure de la feuille IMPRIMÉE. `messeDokumentPdf` mesure la feuille de la maison ; une pièce sortie sur un original
 *  ne l'imprime pas : là, seul compte ce que le formulaire a coupé (`gekuerzt`). « Rottenwarngerät » tenait sur le LN et
 *  l'app disait « Text läuft über », jusqu'à refuser la libération. */
export function gedruckterPlan(plan, ausgabe) {
  if (!plan || !ausgabe || !ausgabe.original) return plan;
  return { ...plan, ueberlaeufe: (ausgabe.gekuerzt || []).map((g) => ({ ort: "formular", feld: String(g.ort || ""), label: `Seite ${g.seite}`, text: g.text })) };
}
