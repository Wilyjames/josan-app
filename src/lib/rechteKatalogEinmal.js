// PR-gf-l-04 (wagon b, A.u-app3) — sous read_from["stamm:rechte_zu"], RechteMatrix et ModuleJeProfil lisent
// rechte_katalog chacun de leur côté. Cette enveloppe donne à l'un et à l'autre UNE seule lecture (toutes les
// colonnes que les deux demandent), partagée ; toute autre table passe telle quelle au client d'origine.
export const RECHTE_KATALOG_SPALTEN = "recht, art, gruppe, label, erklaerung, standard, unentziehbar";

export function rechteKatalogEinmal(sb) {
  if (!sb || typeof sb.from !== "function") return sb;
  let kat = null;
  const einmal = () => kat || (kat = Promise.resolve(sb.from("rechte_katalog").select(RECHTE_KATALOG_SPALTEN))
    .then((r) => { if (!r || r.error) kat = null; return r; }, (e) => { kat = null; throw e; }));
  return new Proxy(sb, { get(z, k) {
    if (k === "from") return (t) => (t === "rechte_katalog" ? { select: einmal } : z.from(t));
    const v = Reflect.get(z, k); return typeof v === "function" ? v.bind(z) : v;
  } });
}
