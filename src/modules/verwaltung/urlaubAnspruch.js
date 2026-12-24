// ============================================================
//  30.10.2026 · K3-FIX W1-e (Audit 19-H2) — DER ANSPRUCH IM KONTO IST NUR
//  DIE ABWEICHUNG.
//
//  Das Formular „Urlaubskonto“ füllt das Feld mit dem Standard vor
//  (`urlaubsAnspruchStandard`: „Urlaub/J.“ der Stammdaten, sonst der Vertrag)
//  und schrieb diese Zahl beim Speichern fest in `urlaubKonto.anspruch`. Ab dann
//  gewann das Konto in `urlaubRest`: eine spätere Änderung von „Urlaub/J.“
//  (24 → 30) änderte den Rest still nicht. Ein geleertes Feld wurde zu 0, der
//  Rest negativ.
//
//  Regel: leer oder gleich dem Standard → `""` („aus Stammdaten/Vertrag“);
//  nur eine echte Abweichung wird als Zahl gespeichert.
// ============================================================
import { vertragsAnspruch } from "../../lib/vertrag.js"; import { urlaubSaisieFestAn, URLAUB_NICHT_ERFASST, urlaubAnspruchStandardFest } from "./urlaubSaisieFest.js"; import { nurAnteilig } from "./urlaubProrataFiche1224.js"; import { urlaubRegelAn } from "../../lib/urlaubRegel.js";   /* P1 P54 (d1) delta M5 (2xnd · 3) : sous la règle, la source se NOMME */   // fix congés 11.11 (verwaltung:urlaub_saisie_fest)

const leer = (v) => v == null || String(v).trim() === "";

/** Was als `anspruch` ins Konto geht: `""` oder die abweichende Zahl.
 *  Keine Zahl (Komma, Text) bleibt die Eingabe — `urlaubFehler` nennt den Grund. */
export function anspruchZumSpeichern(eingabe, standard = null) {
  if (leer(eingabe)) return "";
  const n = Number(String(eingabe).trim());
  if (!Number.isFinite(n)) return eingabe;
  if (standard != null && n === +standard && !urlaubSaisieFestAn()) return "";   // fix congés ① (EIN) : la saisie égale au défaut reste un NOMBRE
  return n;
}

/** Woher der Standard kommt — für den Hinweis neben dem Feld. */
export function anspruchQuelle(ma, jahr = null) {
  const eigen = ma && ma.urlaubTage;
  if (!leer(eigen) && Number.isFinite(Number(eigen)) && Number(eigen) >= 0) {
    const w = urlaubAnspruchStandardFest(ma, jahr);   // 24.12 : dieselbe Zahl wie in der Tabelle — im Jahr des Ein- oder Austritts der Anteil (6), nicht 24
    return { wert: w == null ? Number(eigen) : Number(w), quelle: `Stammdaten „Urlaub/J.“${nurAnteilig(ma, jahr) ? ", anteilig" : ""}` };
  }
  //  P1 P54 (d1), delta M5 (2xnd · 3). Sous `verwaltung:urlaub_saisie_fest` EIN,
  //  « nicht erfasst » disait qu'AUCUNE source ne donnait de droit. Sous
  //  `lohn:urlaub_regel` AN, c'est faux : la RÈGLE en donne un, et elle a un
  //  nom. L'écran doit le dire, sinon il annonce « nicht erfasst » à côté d'un
  //  chiffre bien réel. ÉTEINTE, la ligne d'hier mot pour mot.
  if (urlaubSaisieFestAn() && urlaubRegelAn()) {
    const ausRegel = urlaubAnspruchStandardFest(ma, jahr);
    if (ausRegel != null) return { wert: ausRegel, quelle: "der Urlaubsregel" };
  }
  const v = urlaubSaisieFestAn() ? null : vertragsAnspruch(ma);   // « nicht erfasst » (12.11, EIN) : le contrat n'est pas une saisie — aucune source « Vertrag »
  return v == null ? { wert: null, quelle: null } : { wert: v, quelle: "Vertrag" };
}

/** Der Hinweis unter dem Feld. */
export function anspruchHinweis(ma, jahr = null) {
  const q = anspruchQuelle(ma, jahr);
  if (q.wert == null) return urlaubSaisieFestAn() ? `Leer = ${URLAUB_NICHT_ERFASST} (kein Wert aus dem Vertrag)` : "Leer = kein Standard (weder „Urlaub/J.“ noch Vertrag)";   // « nicht erfasst » (12.11, EIN)
  return urlaubSaisieFestAn() ? `Leer = aus ${q.quelle} (${q.wert})` : `Leer oder ${q.wert} = aus ${q.quelle}`;   // fix congés ① (EIN) : un nombre saisi égal au défaut reste une saisie
}
