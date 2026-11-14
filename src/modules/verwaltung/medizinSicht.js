// ============================================================
//  27.10.2026 · r33 — LE MASQUE QM1 ÉTAIT ÉCRIT, ET BRANCHÉ NULLE PART.
//
//  `medizinmaske.js` (QM1, 01.10.2026) dit exactement ce qu'il faut cacher :
//  le NOM d'une visite médicale posé à côté du nom d'une personne. Mais aucun
//  écran ne l'appelait. Mesuré au navigateur sous le profil
//  Qualitätsmanagement, « Dokumente & Befähigungen » : la matrice montrait
//  « 🔒 G25-Untersuchung … », « 🔒 Bahnarzt-Untersuchung » en colonnes, une
//  ligne par homme avec sa date — une donnée de santé par personne nommée,
//  pour un profil qui, par décision du Inhaber, voit tout SANS la santé.
//
//  QUI REÇOIT LE MASQUE : qui ne porte PAS `personal.gesundheit_lesen`
//  (role_permissions, lu par `hatRecht` — la seule source). Le repli, tant
//  que la table n'est pas lue, est la liste de la migration 040770 :
//  Administrator, Geschäftsführung, Verwaltung. Un profil inconnu ou vide est
//  masqué : se tromper ici coûte une donnée de santé, pas un affichage.
//
//  CE QUI CHANGE : le nom des types de catégorie médicale devient
//  « Pflichtuntersuchung » pour tout l'écran (matrice, radars, Kasten,
//  registre). La DATE reste — c'est elle dont le QM a besoin (concept §19).
//  Les identifiants restent : l'écran ne fait que lire, et ce profil n'a pas
//  l'écriture de la Verwaltung (la garde d'écriture refuse avant toute
//  écriture).
//
//  STABLE PAR RÉFÉRENCE : la même liste de types rend la même liste masquée.
//  L'écran met ses calculs sous `useMemo([vw.dokumentTypen])` ; une liste
//  neuve à chaque rendu les relancerait tous, à chaque rendu.
// ============================================================
import { hatRecht } from "../../lib/rechte.js"; import { liveRollen } from "../../lib/rechteSpeicher.js";   // VW-04 : le repli reste STRICT (décision M4 17:42Z)
import { istMedizinisch, DOKUMENT_KATEGORIEN } from "./logic.js";
import { MEDIZIN_MASKE_TEXT } from "./medizinmaske.js";
import { schalterAn } from "../../lib/schalterKarte.js";   // VW-04 (train 41) : lecteur pur de la carte read_from

//  14.11.2026 · TRAIN 41 · VW-04 (M2.a2-droits ; couvre B14 du 42, décision M4 17:32Z) — repris de feat/qcm-pa1 @9642d99804 (K09.15b) SOUS INTERRUPTEUR :
//  masquer le nom de l'examinateur et la note RETIRE une vue (⚠ retrait), donc AUS par défaut.
//  AUS (clé absente, autre valeur, carte illisible) : medizinSicht = celle d'hier, octet pour octet (seuls les
//  noms de types sont masqués, r33). AN : maDokumente passe aussi par dokumenteMaskiert.
//  Fiche : docs/schalter/personal-medizin-dokument-maske.md.
export const MEDIZIN_DOKUMENT_MASKE_SCHALTER = "personal:medizin_dokument_maske";
export function medizinDokumentMaskeAn() { try { return schalterAn(MEDIZIN_DOKUMENT_MASKE_SCHALTER) === true; } catch { return false; } }

export const GESUNDHEIT_REPLI = Object.freeze(["master", "chefin", "verwaltung"]);

/** Ce profil lit-il les données de santé en clair ? */
export function liestGesundheit(drole) {
  const d = String(drole || "").trim();
  return !!d && (liveRollen("personal.gesundheit_lesen") ? hatRecht("personal.gesundheit_lesen", d) : GESUNDHEIT_REPLI.includes(d));   // VW-04 (M4 17:42Z) : table lue → elle juge ; sinon le repli STRICT, jamais le standard du catalogue (qui suit le serveur)
}

const sensibel = (kat) => !kat || !DOKUMENT_KATEGORIEN.includes(kat) || istMedizinisch(kat);

const CACHE = new WeakMap();
/** La liste des types, noms médicaux remplacés — même entrée, même sortie. */
export function typenMaskiert(typen) {
  if (!Array.isArray(typen)) return typen;
  let aus = CACHE.get(typen);
  if (!aus) {
    aus = typen.map((t) => (t && sensibel(t.kategorie)
      ? { ...t, name: MEDIZIN_MASKE_TEXT, maskiert: true } : t));
    CACHE.set(typen, aus);
  }
  return aus;
}

// ============================================================
//  QCM DES INHABERS, 30.10.2026 · K09.15b — « Documents médicaux : nom et
//  note visibles » → a) Masquer NOM ET NOTE médicaux pour les profils sans
//  droit santé (⚠ retrait de vue).
//
//  WAS GEMESSEN WAR, und wo der Vorhang fehlte. Der Name der Untersuchung
//  war seit QM1 verdeckt: `typenMaskiert` ersetzt ihn, und `dokumenteVon`
//  (logic.js) leitet `typName` aus derselben, maskierten Typenliste ab. Zwei
//  Felder hingen aber NICHT am Typ, sondern am Dokument selbst, und standen
//  in „Dokumente & Befähigungen" offen da:
//   · `pruefung.notiz`, gezeigt als „🔎 …" (VerwaltungBereich.jsx:1407) —
//     die NOTE der Prüfung. Sie ist genau das Feld, in das hineingeschrieben
//     wird, warum ein Papier `unklar` oder `ungueltig` ist: bei einer
//     Pflichtuntersuchung ein medizinischer Befund in Prosa.
//   · `pruefung.wer`, gezeigt neben dem Datum (:1394) — der NAME dessen,
//     der die Untersuchung geprüft hat. Neben dem Namen des Mitarbeiters
//     gelesen, nennt er den Betriebsarzt, der ihn untersucht hat.
//  Dazu `notiz` des Dokuments: der Schirm verbirgt sie heute an EINER Stelle
//  selbst (`!istMedizinisch(d.kategorie)`, :1409) — ein Vorhang, den jeder
//  neue Leser (Handbuch, Ausfuhr, Bericht) neu ziehen müsste. Sie wird
//  darum HIER entfernt, an der Quelle, für alle Leser auf einmal.
//
//  WAS BLEIBT, und warum. Die DATEN DER FRIST bleiben: `ausgestelltAm`,
//  `ablaufAm`, `pruefung.status` und `pruefung.am`. Das ist dieselbe
//  Abwägung wie im Kopf dieser Datei und wie in `medizinmaske.js`: das
//  Qualitätsmanagement muss eine offene Voraussetzung MELDEN können und sie
//  dafür in der Zeit verorten — ohne die Frist meldet es einen Mangel, den
//  es nicht datieren kann, und das hilft niemandem. Was es nicht braucht,
//  ist der Befund und der Arzt.
//
//  EIN UNBEKANNTES BLEIBT VERDECKT: `sensibel` behandelt eine unbekannte
//  Kategorie als medizinisch (siehe oben). Hier gilt dasselbe, und zwar
//  über denselben Weg: die Kategorie wird am TYP nachgesehen, und ein
//  Dokument, dessen Typ nicht auffindbar ist, wird maskiert.
//
//  KEIN RECHT WIRD ANGEFASST. Wer die Maske bekommt, sagt `liestGesundheit`
//  — dasselbe `hatRecht`, dieselbe Saat, keine zweite Rechtetabelle.
// ============================================================

/** Was an der Stelle einer verdeckten Prüfnotiz steht. Die Prüfung selbst
 *  (Status und Datum) bleibt lesbar — nur ihr Wortlaut nicht. */
export const MEDIZIN_NOTIZ_MASKE_HINWEIS =
  "Vermerk nicht angezeigt: nur mit dem Recht „Gesundheitsdaten lesen“.";

// ------------------------------------------------------------
//  31.10.2026 · ROT 1 von K3-PRÜFER-W (#43) — DER SPEICHER HIELT NUR DIE
//  HÄLFTE SEINES SCHLÜSSELS, UND DAS ⚠ RETRAIT FIEL DADURCH AUS.
//
//  Der Treffer hing allein an `dokumente`. Was über „sensibel" entscheidet,
//  steht aber in `typen` — und `typen` stand nicht im Schlüssel. Gemessen
//  vom Prüfer durch die echte Kette: der QM liest, solange der Typ
//  „pruefung" ist (Vermerk sichtbar, richtig); die Verwaltung stellt den Typ
//  auf „medizinisch" (`verwaltungRepository.dokumentTypSpeichern` schreibt
//  `{ ...S, dokumentTypen: … }` und lässt `maDokumente` DIESELBE Referenz,
//  `norm()` ist ein flacher Spread, und `sGet` gibt den Gegenstand aus `MEM`
//  unverändert zurück) — und derselbe QM liest danach weiter „BEFUND" und
//  „Dr. Weber". Genau das, was K09.15b wegnehmen soll.
//
//  Der Schlüssel trägt jetzt beide Hälften. Die referenzielle Stabilität,
//  um die es dem Speicher geht (`useMemo` der Schirme), bleibt: dieselbe
//  Liste mit DENSELBEN Typen gibt weiter dieselbe Ausgabe.
// ------------------------------------------------------------
const DOK_CACHE = new WeakMap();

/** Die Dokumente, Name und Vermerk der medizinischen entfernt — gleiche
 *  Eingabe, gleiche Ausgabe (die Schirme rechnen unter `useMemo`). */
export function dokumenteMaskiert(dokumente, typen) {
  if (!Array.isArray(dokumente)) return dokumente;
  const gemerkt = DOK_CACHE.get(dokumente);
  let aus = gemerkt && gemerkt.typen === typen ? gemerkt.aus : null;
  if (!aus) {
    const katVon = new Map((Array.isArray(typen) ? typen : []).map((t) => [t && t.id, t && t.kategorie]));
    aus = dokumente.map((d) => {
      if (!d) return d;
      // Eine Kategorie, die sich nicht nachsehen lässt, gilt als sensibel —
      // `sensibel(undefined)` ist wahr, und das ist hier gewollt.
      if (!sensibel(katVon.get(d.typId))) return d;
      const o = { ...d, maskiert: true };
      if (o.notiz != null) o.notiz = null;
      if (o.fname != null) o.fname = null;
      if (o.pruefung) {
        // Status und Datum bleiben; Vermerk und Namen gehen. Zwei Marken
        // sagen dem Schirm, dass dort etwas WAR — damit er nicht „ohne
        // Namen" schreibt, wo ein Name steht, den dieses Profil nicht liest.
        const { notiz, wer, ...rest } = o.pruefung;
        o.pruefung = rest;
        if (notiz != null) o.pruefung.notizMaskiert = true;
        if (wer != null) o.pruefung.werMaskiert = true;
      }
      return o;
    });
    DOK_CACHE.set(dokumente, { typen, aus });
  }
  return aus;
}

/** La vue Verwaltung telle que ce profil a le droit de la lire. */
export function medizinSicht(vw, drole) {
  if (!vw || liestGesundheit(drole)) return vw;
  if (!medizinDokumentMaskeAn()) return { ...vw, dokumentTypen: typenMaskiert(vw.dokumentTypen) };   // VW-04 AUS : la vue d'hier
  return { ...vw,
    dokumentTypen: typenMaskiert(vw.dokumentTypen),
    // K09.15b (QCM 30.10) : nom et note des pièces médicales, à la source.
    maDokumente: dokumenteMaskiert(vw.maDokumente, vw.dokumentTypen) };
}

// ============================================================
//  r33 · Etappe 3 (Koordinator, Befund 2) — « Medizin. Unterlagen » PRÜFT
//  SELBST. Der Menüpunkt hing nur an der Menü-Liste des Profils (role
//  menu.medizinisch). Wird `personal.gesundheit_lesen` einem Profil entzogen
//  (z. B. der Verwaltung über role_permissions), blieb der Punkt stehen und
//  der Reiter öffnete — die Dateien sperrte erst der Server (040700). Jetzt
//  zeigt der Reiter selbst ohne das Recht nur einen Hinweis. Der Menüpunkt
//  bleibt (Inhaber 3.2 : QM sieht alle Menüs lesend, rollen-16-pglite). Keine Rechte-Änderung: dasselbe hatRecht, dieselbe Saat.
// ============================================================
export const MEDIZIN_GESPERRT_TEXT = "Medizinische Unterlagen sind nur mit dem Recht „Gesundheitsdaten lesen“ sichtbar.";
