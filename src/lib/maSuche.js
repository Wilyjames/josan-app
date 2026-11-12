// ============================================================
//  09.10.2026 — LA RECHERCHE DANS LA LISTE DES MITARBEITER (Stammdaten).
//  le propriétaire : « dans la liste des Mitarbeiter on doit pouvoir faire la
//  recherche, pour retrouver rapidement un nom ».
//
//  La liste compte plus de cent fiches, et le nom vit dans un champ de
//  saisie : le Strg+F du navigateur ne le trouve pas. La recherche lit la
//  fiche elle-même — nom, e-mail, téléphone, point de départ — et chaque mot
//  tapé doit se retrouver au DÉBUT d'un mot de la fiche, dans n'importe quel
//  ordre (« nzoupet hon » trouve « Honnore Nzoupet Kaptuemen »), sans tenir
//  compte des majuscules ni des accents (« ruhl » trouve « Dylan Rühl »).
//  Les chiffres d'un téléphone se cherchent sans les espaces.
// ============================================================

/** Minuscules, sans accents, ß → ss, ponctuation en espace. */
export function suchFalten(v) {
  return String(v == null ? "" : v)
    .toLowerCase()
    .replace(/ß/g, "ss").replace(/[ıłøđæœ]/g, (c) => ({ ı: "i", ł: "l", ø: "o", đ: "d", æ: "ae", œ: "oe" })[c])   // revue 11.11 (gemeinsam H1) : ces lettres ne se décomposent pas en NFD — « Yıldız » restait « y ld z »
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9@.+]+/g, " ")
    .trim();
}

const woerter = (v) => suchFalten(v).split(/[\s.]+/).filter(Boolean);

/** La fiche répond-elle à la recherche ? Une recherche vide laisse tout passer. */
export function maPasst(m, suche) {
  const gesucht = woerter(suche);
  if (!gesucht.length) return true;
  if (!m) return false;
  const tel = String(m.tel || "").replace(/\D+/g, "");
  const felder = [m.name, m.email, m.start].flatMap(woerter);
  return gesucht.every((g) => felder.some((f) => f.startsWith(g))
    || (/^\+?\d+$/.test(g) && (tel.includes(g.replace(/\D+/g, "")) || (/^0[1-9]/.test(g) && tel.includes(g.slice(1))))));   // audit 11.11 (mod-lib T6) : « 0171 » trouve le numéro rangé « 49171… »
}
