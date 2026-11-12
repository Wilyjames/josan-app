// ============================================================
//  DatumFeld — LE CHAMP DE DATE DE LA MAISON.
//
//  Wortlaut 04.09.2026 : « quand on veut mettre la date dans l'app, le
//  tt.mm.jjjj je trouve ça trop bizarre — rends ça plus premium et plus
//  harmonieux partout où il y a des dates ».
//
//  « tt.mm.jjjj » n'est écrit nulle part dans la maison : c'est le gabarit
//  que Chrome peint LUI-MÊME dans un <input type="date"> vide, et il n'est
//  ni traduisible ni remplaçable par un placeholder. Le navigateur le rend
//  aussi, segment par segment, quand la date EST saisie — « 04.09.2026 »
//  sec, sans le jour de la semaine, dans la police du système.
//
//  LE CORRECTIF NE REMPLACE PAS L'INPUT — IL LE COUVRE.
//  L'input natif reste EXACTEMENT ce qu'il était : même `value`, même
//  `onChange(e)` qui rend `e.target.value` en ISO, même `min`/`max`,
//  même sélecteur de date du téléphone, même clavier, même accessibilité.
//  Ses caractères sont seulement rendus transparents, et un calque
//  `aria-hidden` peint par-dessus ce que la maison veut lire :
//    · vide      → « Datum wählen », traduit, au lieu de « tt.mm.jjjj » ;
//    · rempli    → « Fr., 04.09.2026 » — le jour de la semaine d'abord,
//                  parce que sur un chantier on planifie en jours, pas en
//                  numéros ; chiffres tabulaires, donc les colonnes de
//                  dates s'alignent au pixel.
//  Au FOCUS le calque s'efface (`input:focus ~ .datum-anzeige{opacity:0}`)
//  et l'input redevient visible : la frappe segment par segment n'est
//  jamais masquée. C'est la seule façon d'être premium SANS retirer à
//  l'ouvrier le sélecteur natif de son téléphone.
//
//  Aucune dépendance neuve. Aucun appelant ne change de contrat.
// ============================================================
import { useState } from "react"; import LinienIcon from "../modules/gemeinsam/LinienIcon.jsx";
import { tt, activeLocale } from "../i18n.js";

// Une date ISO se lit à MIDI local, pas via `new Date("2026-09-04")` :
// cette forme est comprise comme minuit UTC et recule d'un jour à l'ouest
// de Greenwich. Le champ afficherait alors le 03 pour un 04 stocké.
function ausIso(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
  if (!m) return null;
  // BUGS-947 · S007-5 / S007-6 — UNE ANNÉE À DEUX CHIFFRES DEVENAIT 19xx, ET
  // LE CALQUE CACHAIT LA FAUTE DE FRAPPE. `new Date(y, m, d)` traite 0…99
  // comme 1900 + y : mesuré en node, `new Date(26, 8, 4).getFullYear()` rend
  // 1926. Un « 0026-09-04 » rangé — la frappe ISO sur un clavier allemand
  // produit ce genre de valeur — devenait donc un 04.09.1926, que le contrôle
  // du mois laissait passer (8 === 8). L'œil lisait une date PLAUSIBLE à la
  // place d'une valeur fausse, et personne ne la corrigeait.
  //
  // La forme refusée rejoint celle de l'année à CINQ chiffres (S23, en tête
  // de `datumAnzeige`) : le calque retombe sur son invitation, et c'est la
  // porte des absences qui nomme la valeur brute. On ne RÉPARE pas la saisie
  // à la place de la personne — une année sous 1000 n'est pas une date de
  // chantier, c'est une faute de frappe, et la montrer comme 1926 serait
  // inventer ce qu'elle a voulu écrire.
  if (Number(m[1]) < 1000) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return isNaN(d) || d.getMonth() !== Number(m[2]) - 1 ? null : d;
}

// Non exportée À DESSEIN : un fichier de composant qui exporte aussi une
// fonction perd le rechargement à chaud (react-refresh), et la maison le
// refuse au lint. Le banc la juge par le rendu, comme l'œil la voit.
function datumAnzeige(iso) {
  const d = ausIso(iso);
  // 05.09.2026 · S23 (confirmation KONF2) — CE CALQUE PEINT « Datum wählen »
  // PAR-DESSUS UNE VALEUR QU'IL PORTE. Le champ natif peut tenir une année à
  // CINQ chiffres (« 61005-02-20 » : la frappe ISO sur un clavier allemand
  // donne jour 20, mois 02, année 61005) ; `ausIso` la rejette, et l'œil lit
  // alors un champ VIDE là où quelque chose est saisi. Le dépôt, lui, ne part
  // plus : la porte des absences refuse la forme et le modal nomme la valeur
  // (abwesenheit/logic.js · abwesenheitDatumFehler). CE QUE LE CALQUE DOIT
  // MONTRER dans ce cas — l'invitation, la valeur brute, ou une marque —
  // appartient à le propriétaire : le banc voisin exige aujourd'hui l'invitation en
  // toutes lettres (src/__tests__/agenten-datumfeld.test.jsx, « une valeur
  // illisible retombe sur l'invitation »), et on ne désarme pas un garde
  // pour une question de forme. Rendu en `offen` avec ses chiffres.
  if (!d) return tt("Datum wählen");
  // r3638 TEMPO-MAT (Deploy-Profil 01:29Z, DatumFeld.jsx:63 1,0 s auf master/Stammdaten) :
  // `toLocaleDateString` baute je Aufruf (zweimal je Feld und Render) ein neues
  // Intl-Format. Derselbe Text, aus dem Puffer je (Sprache, Tag) ; ein Fehler
  // (unbekannte Sprache) wird nicht gepuffert und fällt wie bisher auf `iso`.
  const loc = activeLocale();
  const k = `${loc}\u0001${iso}`;
  const alt = ANZEIGE.get(k);
  if (alt !== undefined) return alt;
  let text;
  try {
    text = d.toLocaleDateString(loc, {
      weekday: "short", day: "2-digit", month: "2-digit", year: "numeric",
    });
  } catch {
    return iso;
  }
  if (ANZEIGE.size >= 5000) ANZEIGE.clear();
  ANZEIGE.set(k, text);
  return text;
}
const ANZEIGE = new Map();

export default function DatumFeld({ value, onChange, className, style, disabled, ...rest }) {
  // Les appelants non contrôlés (`defaultValue`) n'ont pas de `value` à
  // relire : le calque suivrait une date vide à vie. On garde donc en
  // interne la dernière valeur VUE, sans jamais contrôler l'input.
  const [gesehen, setGesehen] = useState(value != null ? value : (rest.defaultValue || ""));
  const [war, setWar] = useState(value != null); if (value != null && !war) setWar(true); const gezeigt = value != null ? String(value) : war ? "" : gesehen;   // mod-components 3 : un champ qui a été contrôlé le reste — `value` redevenu null/undefined (formulaire vidé, autre fiche) vide le champ au lieu de laisser la date d'avant

  const klassen = ["datum-feld", className, gezeigt ? "" : "leer", disabled ? "aus" : ""]
    .filter(Boolean).join(" ");

  const anzeige = datumAnzeige(gezeigt);   // r3638 TEMPO-MAT : einmal je Render (Titel und Calque lesen denselben Text)
  return (
    // Wortlaut 474 : dans une colonne étroite du téléphone, le calque de la
    // date s'ellipse ; le title de l'enveloppe la dit en entier.
    <span className={klassen} style={style} title={anzeige || undefined}>
      <input
        type="date"
        {...rest}
        {...(value != null ? { value } : war ? { value: "" } : {})}
        disabled={disabled}
        onChange={(e) => { setGesehen(e.target.value); if (onChange) onChange(e); }}
      />
      <span className="datum-anzeige" aria-hidden="true">{anzeige}</span>
      <span className="datum-icon" aria-hidden="true"><LinienIcon name="plan" size={16} /></span>
    </span>
  );
}
