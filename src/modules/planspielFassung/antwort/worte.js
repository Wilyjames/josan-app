// PLANSPIEL-FASSUNG · ANTWORT — à quoi se rapporte un ordre, en mots : la personne, le document, la date. PUR (les sources sont données).
//  Ce qui n'est pas trouvé est dit (« Person nicht gelesen »), jamais remplacé. Les noms restent dans la feuille de l'app, ils ne partent pas à la page.
import { inhaltVon } from "../../zwillingNeu/mein/auftraege.js";
const L = (x) => (Array.isArray(x) ? x : []), t = (v) => (v == null ? "" : String(v).trim()), nach = (l) => new Map(L(l).filter(Boolean).map((x) => [t(x.id), x]));
const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(t(v)) ? t(v).slice(0, 10).split("-").reverse().join(".") : "");
/** @param q { mitarbeiter: [{ id, name }] | null, verwaltung: state:verwaltung | null } ; null = pas lu */
export function worteNeu({ mitarbeiter = null, verwaltung = null } = {}) {
  const S = verwaltung || {}, ma = nach(mitarbeiter), typ = nach([...L(S.dokumentTypenPapierkorb), ...L(S.dokumentTypen)]), dok = nach([...L(S.maDokumentePapierkorb), ...L(S.maDokumente)]);
  const person = (id) => (t(id) ? t((ma.get(t(id)) || {}).name) || "Person nicht gelesen" : ""), art = (id) => (t(id) ? t((typ.get(t(id)) || {}).name) || "Dokumenttyp nicht gelesen" : "");
  return (a) => {
    const { ma: m, typ: ty, dok: d, neuer, stufe, ...rest } = (a && a.entwurf) || {}, x = dok.get(t(d)) || null, n = dok.get(t(neuer)) || null;
    const teile = [person(m || (x && x.mitarbeiterId)), art(ty || (x && x.typId)), x && tag(x.ablaufAm) ? `gültig bis ${tag(x.ablaufAm)}` : "", n && tag(n.ablaufAm) ? `ersetzt durch gültig bis ${tag(n.ablaufAm)}` : "", d && !x && !m && !ty ? "Dokument nicht gelesen" : "", inhaltVon(rest)];
    void stufe;   // un mot du code
    return teile.filter(Boolean).join(" · ") || "ohne weitere Angaben";
  };
}
