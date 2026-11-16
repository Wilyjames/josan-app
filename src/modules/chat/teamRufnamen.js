// ============================================================
//  04.11.2026 · LES PRÉNOMS DE L'ÉQUIPE, LISIBLES ET DISTINCTS.
//
//  Inhaber 04.11 (profil LN, Baustellen-Chat) : « ce n'est pas beau du tout
//  cette fenêtre ». Sur le chantier de Kitzingen, la carte portait deux
//  jetons « YANNICK » : deux hommes DIFFÉRENTS, rendus identiques par le
//  seul prénom, en capitales serrées. Personne ne savait lequel était là.
//
//  CE QUE FAIT CETTE FONCTION, ET RIEN D'AUTRE (pure, sans React) :
//    · un prénom unique dans l'équipe reste un prénom : « Dorian » ;
//    · deux prénoms égaux reçoivent l'initiale du nom : « Yannick K. »,
//      « Yannick S. » ; si l'initiale ne suffit pas, le nom s'allonge lettre
//      par lettre (« Yannick Kl. », « Yannick Kr. ») ;
//    · un nom écrit TOUT EN CAPITALES est remis en casse normale
//      (« YANNICK KOCH » → « Yannick Koch ») ; une casse mixte est respectée ;
//    · AUCUN dédoublonnage : deux entrées restent deux jetons, même quand les
//      noms complets sont identiques (alors les deux jetons se ressemblent).
// ============================================================

/** « YANNICK » → « Yannick », « ANNA-LENA » → « Anna-Lena » ; casse mixte gardée. */
export function normaleSchreibung(wort) {
  const w = String(wort || "");
  if (!w || w !== w.toUpperCase() || w === w.toLowerCase()) return w;
  return w.toLowerCase().replace(/(^|[-'\s])(\p{L})/gu, (_, vor, b) => vor + b.toUpperCase());
}

function zerlege(name) {
  const teile = String(name || "").trim().split(/\s+/).filter(Boolean).map(normaleSchreibung);
  return { vorname: teile[0] || "", nachname: teile.slice(1).join(" ") };
}

/**
 * Les noms d'appel d'une équipe, dans l'ordre reçu, un par entrée.
 * @param {string[]} namen noms complets (« Vorname Nachname »)
 * @returns {string[]}
 */
export function teamRufnamen(namen) {
  const liste = (namen || []).map(zerlege);
  const gruppen = new Map();
  liste.forEach((p, i) => {
    const k = p.vorname.toLocaleLowerCase("de");
    if (!gruppen.has(k)) gruppen.set(k, []);
    gruppen.get(k).push(i);
  });
  const out = liste.map((p) => p.vorname || p.nachname);
  for (const idx of gruppen.values()) {
    if (idx.length < 2) continue;
    const laengste = Math.max(...idx.map((i) => liste[i].nachname.length));
    for (let n = 1; n <= laengste; n++) {
      const kurz = idx.map((i) => kuerze(liste[i], n));
      const verschieden = new Set(kurz.map((s) => s.toLocaleLowerCase("de"))).size === new Set(
        idx.map((i) => (liste[i].vorname + " " + liste[i].nachname).toLocaleLowerCase("de"))).size;
      if (verschieden || n === laengste) { idx.forEach((i, j) => { out[i] = kurz[j]; }); break; }
    }
  }
  return out;
}

function kuerze({ vorname, nachname }, n) {
  if (!nachname) return vorname;
  if (n >= nachname.length) return vorname + " " + nachname;
  return vorname + " " + nachname.slice(0, n) + ".";
}
