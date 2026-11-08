// Branchement des écrans C2 convertis (MaC2Einreichen.jsx) : la maquette
// délègue ses gestes par data-a / data-v ; on lit le même attribut ici.
// Aucune écriture, aucune lecture d'identité : le geste remonte à l'hôte.
export function lies(e) {
  const root = e.currentTarget;
  if (e.target === root) return { a: "hintergrund", v: null };
  const b = e.target.closest && e.target.closest("[data-a]");
  if (!b || !root.contains(b)) return null;
  return { a: b.getAttribute("data-a"), v: b.getAttribute("data-v") };
}

// clé de la maquette (team.html FORMS) → id de l'entrée de prod
export const C2_ZU_PROD = Object.freeze({
  ln: "ln", tank: "tankbeleg", krank: "krank", urlaub: "urlaub", tausch: "schicht_tausch",
  problem: "problem", material: "material", vorschuss: "vorschuss", gespraech: "gespraech", sonst: "sonstiges",
});

// Les types que MaC2Antrag sait monter ; les autres (urlaub, tausch) restent sur AntragModal.
export const C2_ANTRAG_TYPEN = Object.freeze(["krank", "gespraech", "sonstige", "vorschuss"]);
// ANTRAG_META[typ].label d'App.jsx (repli du detail), mêmes mots.
export const ANTRAG_LABEL = Object.freeze({ krank: "Krankmeldung (AU)", gespraech: "Mitarbeitergespräch", vorschuss: "Vorschuss", sonstige: "Sonstiger Antrag" });

/** Les valeurs du formulaire converti, lues par leurs id (wf-*), au format d'AntragModal. */
export function antragWerte(typ, form) {
  const v = (id) => { const e = form.querySelector("#" + id); return e ? String(e.value || "") : ""; };
  const f = form.querySelector("#wf-file");
  const detail = typ === "krank" ? v("wf-bem") : typ === "gespraech" ? v("wf-thema") : typ === "sonstige" ? v("wf-anl") : typ === "vorschuss" ? v("wf-grund") : "";
  const roh = v("wf-betrag").replace(/\s|€/g, "").replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
  return { von: v("wf-von"), bis: v("wf-bis"), detail, betrag: roh, datei: (f && f.files && f.files[0]) || null };
}

// TK-03 : l'entrée Tankbeleg ouvre l'onglet Tank (einreichen({tab}) d'App.jsx, déjà câblé).
export const C2_TANKBELEG_FORMULAR = Object.freeze({ tab: "tank" });

/** L'entrée de prod que rend un geste « w-form » de la feuille (TK-03 inclus). */
export function c2Eintrag(v, eintraege) {
  const e = (eintraege || []).find((x) => x.id === C2_ZU_PROD[v]);
  if (!e) return null;
  return e.id === "tankbeleg" ? { ...e, formular: C2_TANKBELEG_FORMULAR } : e;
}
