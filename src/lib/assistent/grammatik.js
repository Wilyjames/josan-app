// ============================================================
//  LA GRAMMAIRE DE LA MAISON — SMART lot C partie 2 (concept V2 §3 et §6).
//
//  07.10.2026, clauses 380 et 381. Le Faktenraum reconnaît cinq familles par
//  des MOTIFS FIXES : une phrase doit tomber dans un moule, sinon elle est
//  refusée. La question du 01.10, « Wer am von 02.october 2026 », a montré la
//  limite : trois langues mêlées, un mot en trop, et plus rien n'est compris.
//
//  CE FICHIER NE DEVINE PAS, IL DÉCOUPE. Il range une phrase dans des CASES
//  (verbe, objet, temps, lieu, client, fonction, conditions) et il dit, case
//  par case, CE QU'IL A COMPRIS et D'OÙ il l'a tiré. Ce qu'il n'a pas trouvé
//  est nommé dans `fehlt`. Rien n'est inféré : un verbe absent reste absent,
//  et `sicher` tombe à faux dès qu'une case a été lue de travers possible.
//
//  LES MOTS VIENNENT DE LA MAISON. Les chantiers, les clients, les personnes
//  et les fonctions sont passés par `woerter` : aucune liste de noms n'est
//  écrite ici, parce qu'une liste écrite dans le code est fausse le lendemain.
//  Seuls les VERBES et les OBJETS sont une langue, et ils sont dans les six.
//
//  CE QU'IL S'INTERDIT. Aucun modèle, aucun réseau, aucune donnée qui sort
//  (décision 56) ; aucun import d'écran ni de repository ; et il ne répond à
//  aucune question : `zuFrage` rend la famille du Faktenraum et ses
//  paramètres, et c'est le Faktenraum qui lit les faits, avec les droits.
// ============================================================
import { clean } from "../format.js";
import { schalterAn as zeitWortSchalterAn } from "../schalterKarte.js";   // SMART-FIN-1121 lot 2 (josan:zeit_wort_1121)
import {
  normalisieren, datumAus, relativesDatum, uhrzeitAus, kwAus, jahrAus,
} from "./lesehilfe.js";

export const SPRACHEN = Object.freeze(["de", "fr", "en", "tr", "pl", "ro"]);

/** Les verbes que Josan connaît, par racine normalisée, dans les six langues.
 *  Une racine, pas un mot entier : « plane », « planst », « planifier »,
 *  « planujesz » se ramènent au même geste. */
export const VERBEN = Object.freeze({
  wer: {
    de: ["wer", "wessen"], fr: ["qui"], en: ["who", "whose"], tr: ["kim", "kimin"],
    pl: ["kto", "czyje", "czyj"], ro: ["cine", "cui"],
  },
  was_fehlt: {
    de: ["fehlt", "fehlen", "fehlende"], fr: ["manque", "manquent", "manquant"],
    en: ["missing", "lack"], tr: ["eksik"], pl: ["brak", "brakuje"], ro: ["lipse", "lipsa"],
  },
  zeig: {
    de: ["zeig", "zeige", "offne", "oeffne", "liste", "welche", "welcher", "welches", "wie", "wo", "was"],   // Z0 24.12 : « Öffne den Plan » wurde als englisches « plan » (einplanen) gelesen
    fr: ["montre", "affiche", "quels", "quelles", "quel", "quelle", "combien", "comment", "ou", "que", "qu"],
    en: ["show", "list", "which", "what", "where", "how"],
    tr: ["goster", "hangi", "ne", "nerede", "nasil", "kac"],
    pl: ["pokaz", "ktore", "ktory", "jakie", "jaka", "gdzie", "ile", "jak", "czego", "co"],
    ro: ["arata", "care", "ce", "unde", "cum", "cat", "cati", "cate"],
  },
  plane: {
    de: ["plane", "planen", "planst", "einplanen"], fr: ["planifie", "planifier", "planification"],
    en: ["plan", "schedule"], tr: ["planla"], pl: ["zaplanuj", "planuj"], ro: ["planifica"],
  },
  bereite_vor: {
    de: ["bereite", "vorbereiten", "erstell", "erstelle", "lege", "anlegen", "trag", "eintragen",
      "fulle", "starte", "bereinige", "speichere", "schreib", "buche", "stell", "setz",
      "spiel", "einspielen"],
    fr: ["prepare", "preparer", "etablis", "cree", "creer", "saisis", "constitue", "rassemble",
      "comble", "lance", "nettoie", "enregistre", "ecris", "reserve", "compose", "fixe"],
    en: ["prepare", "create", "build", "compile", "enter", "fill", "start", "clean", "save",
      "write", "book", "set"],
    tr: ["hazirla", "olustur", "gir", "derle", "doldur", "baslat", "duzelt", "kaydet", "yaz", "ayirt", "belirle"],
    pl: ["przygotuj", "utworz", "wprowadz", "zestaw", "uzupelnij", "uruchom", "uporzadkuj",
      "zapisz", "zarezerwuj", "ustal", "ustaw"],
    ro: ["pregateste", "creeaza", "intro", "aduna", "alcatuieste", "completeaza", "porneste",
      "curata", "salveaza", "scrie", "rezerva", "stabileste"],
  },
  ordne_zu: {
    de: ["ordne", "zuordnen", "weise", "zuweisen", "ablegen", "leg", "ablage"],
    fr: ["rattache", "affecte", "attribue", "classe", "range"],
    en: ["assign", "file", "allocate"],
    tr: ["ata", "kaydet yerine", "ilişkilendir", "iliskilendir"],
    pl: ["przypisz", "przydziel"],
    ro: ["aloca", "atribuie", "depune"],
  },
  beende: {
    de: ["beende", "beenden", "schliess", "schliesse", "abschliessen"],
    fr: ["termine", "cloture", "clos", "mets fin"],
    en: ["end", "close", "finish"],
    tr: ["sonlandir", "kapat", "bitir"],
    pl: ["zakoncz", "zamknij"],
    ro: ["incheie", "inchide", "finalizeaza"],
  },
  such: {
    de: ["such", "suche", "finde"], fr: ["cherche", "trouve"], en: ["find", "search"],
    tr: ["bul", "ara"], pl: ["znajdz", "szukaj"], ro: ["cauta", "gaseste"],
  },
  tausche: {
    de: ["tausche", "tauschen", "wechsel"], fr: ["echange", "permute"], en: ["swap", "exchange"],
    tr: ["degistir"], pl: ["zamien"], ro: ["schimba"],
  },
  dupliziere: {
    de: ["dupliziere", "kopiere", "kopieren"], fr: ["duplique", "copie", "copier"],
    en: ["duplicate", "copy"], tr: ["kopyala", "coğalt"], pl: ["powiel", "skopiuj"],
    ro: ["duplica", "copiaza"],
  },
  pruefe: {
    de: ["prufe", "prufen", "kontrolliere", "pruf", "konnen", "kann"],
    fr: ["verifie", "controle", "examine", "pouvons", "peut"],
    en: ["check", "verify", "review", "can"],
    tr: ["denetle", "kontrol", "incele", "edebilir"],
    pl: ["sprawdz", "skontroluj", "mozemy", "moze"],
    ro: ["verifica", "putem", "poate"],
  },
  vergleiche: {
    de: ["vergleiche", "vergleich"], fr: ["compare", "comparaison"], en: ["compare"],
    tr: ["karsilastir"], pl: ["porownaj"], ro: ["compara"],
  },
  simuliere: {
    de: ["simuliere", "simulier"], fr: ["simule"], en: ["simulate"], tr: ["simule"],
    pl: ["zasymuluj", "symuluj"], ro: ["simuleaza"],
  },
  bearbeite: {
    de: ["bearbeite", "bearbeiten", "erfass", "erfasse"],
    fr: ["traite", "traiter", "enregistre un"],
    en: ["handle", "process"], tr: ["isle", "islemek"],
    pl: ["obsluz", "zarejestruj"], ro: ["trateaza", "inregistreaza"],
  },
  schlage_vor: {
    de: ["schlag", "schlage", "vorschlagen"], fr: ["propose", "proposer"],
    en: ["propose", "suggest"], tr: ["oner"], pl: ["zaproponuj"], ro: ["propune"],
  },
  verschiebe: {
    de: ["verschieb", "verschiebe", "vertage"], fr: ["reporte", "decale"],
    en: ["postpone", "move"], tr: ["ertele"], pl: ["przesun"], ro: ["muta", "amana"],
  },
  lehne_ab: {
    de: ["lehn", "lehne", "ablehnen"], fr: ["refuse", "rejette"],
    en: ["decline", "reject"], tr: ["reddet"], pl: ["odrzuc"], ro: ["refuza", "respinge"],
  },
  uebersetze: {
    de: ["ubersetz", "ubersetze"], fr: ["traduis", "traduire"],
    en: ["translate"], tr: ["cevir"], pl: ["przetlumacz"], ro: ["tradu"],
  },
  frage_an: {
    de: ["frag", "fragen"], fr: ["demande a", "interroge"], en: ["ask"],
    tr: ["sor"], pl: ["zapytaj"], ro: ["intreaba"],
  },
  erinnere: {
    de: ["erinnere", "mahne", "mahnen", "fordere"], fr: ["relance", "rappelle", "demande", "exige"],
    en: ["remind", "chase", "request"], tr: ["hatirlat", "iste", "somur"],
    pl: ["przypomnij", "ponagl", "popros"], ro: ["aminteste", "someaza", "solicita"],
  },
  sag_mir_wenn: {
    de: ["bescheid", "benachrichtige", "melde mir"], fr: ["previens", "avertis"],
    en: ["notify", "tell me when"], tr: ["haber ver"], pl: ["daj znac", "powiadom"],
    ro: ["anunta"],
  },
  schick: {
    de: ["schick", "sende", "senden", "informiere", "sag"], fr: ["envoie", "informe", "transmets", "dis"],
    en: ["send", "inform", "tell"], tr: ["gonder", "bilgilendir", "soyle"],
    pl: ["wyslij", "poinformuj", "powiedz"], ro: ["trimite", "informeaza", "spune"],
  },
  erklaere: {
    de: ["erklar", "erklare", "warum", "woher", "lies", "vorlesen"],
    fr: ["explique", "pourquoi", "lis"],
    en: ["explain", "why", "read"], tr: ["acikla", "neden", "oku"],
    pl: ["wyjasnij", "dlaczego", "skad", "przeczytaj"],
    ro: ["explica", "citeste"],
  },
  rueckgaengig: {
    de: ["ruckgangig", "zurucknehmen", "nimm"], fr: ["annule", "retire"],
    en: ["undo", "take back"], tr: ["geri al"], pl: ["wycofaj", "cofnij"], ro: ["retrage", "anuleaza"],
  },
  melde: {
    de: ["melde", "melden", "bestatige", "beantrage", "lade", "hochladen"],
    // 07.10.2026 — « poser un congé », « apply for leave », « cere concediu » :
    // le verbe de la demande, pour l'objet « urlaub ». « demande », « request »
    // et « solicita » sont à `erinnere` (relancer) et y restent.
    fr: ["signale", "declare", "confirme", "televerse", "pose"],
    en: ["report", "confirm", "upload", "apply"],
    tr: ["bildir", "onayla", "yukle", "talep"],
    pl: ["zglos", "potwierdz", "przeslij", "wnios"],
    ro: ["raporteaza", "confirma", "incarca", "cere"],
  },
});

/** Les objets du métier, par racine, dans les six langues. */
export const OBJEKTE = Object.freeze({
  person: {
    de: ["person", "mitarbeiter", "mann", "leute", "team"], fr: ["personne", "collaborateur", "equipe"],
    en: ["person", "employee", "team", "crew"], tr: ["kisi", "calisan", "ekip"],
    pl: ["osoba", "osobie", "pracownik", "zespol"], ro: ["persoana", "angajat", "echipa"],
  },
  baustelle: {
    de: ["baustelle", "bau"], fr: ["chantier"], en: ["site"], tr: ["santiye"],
    pl: ["budow"], ro: ["santier"],
  },
  schicht: {
    de: ["schicht", "nachtschicht", "fruhschicht", "spatschicht"], fr: ["vacation", "poste de nuit"],
    en: ["shift"], tr: ["vardiya"], pl: ["zmian"], ro: ["tura"],
  },
  posten: {
    de: ["posten", "besetzung"], fr: ["poste", "postes"], en: ["post", "slot"],
    tr: ["gorev"], pl: ["stanowisk"], ro: ["post", "posturi"],
  },
  ln: {
    de: ["leistungsnachweis", "nachweis", "lnw", "ln"], fr: ["justificatif", "justificatifs"],
    en: ["performance record", "record"], tr: ["hizmet belge", "belge"],
    pl: ["potwierdzen", "zaswiadcz"], ro: ["dovada", "dovezi"],
  },
  dokument: {
    de: ["dokument", "scan", "unterlage"], fr: ["document", "scan", "piece"],
    en: ["document", "scan"], tr: ["belge", "tarama"], pl: ["dokument", "skan"],
    ro: ["document", "scanare"],
  },
  fahrzeug: {
    de: ["fahrzeug", "transporter", "auto"], fr: ["vehicule", "voiture"], en: ["vehicle", "car"],
    tr: ["arac"], pl: ["pojazd", "samochod"], ro: ["vehicul", "masina"],
  },
  unterkunft: {
    de: ["unterkunft", "bett", "haus"], fr: ["hebergement", "logement", "lit"],
    en: ["accommodation", "bed", "house"], tr: ["konaklama", "yatak", "ev"],
    pl: ["zakwaterowan", "lozko", "dom"], ro: ["cazare", "pat", "locuinta"],
  },
  monat: {
    de: ["monat", "abschluss", "lohn"], fr: ["mois", "cloture", "paie"],
    en: ["month", "closing", "payroll"], tr: ["ay", "kapanis", "bordro"],
    pl: ["miesiac", "zamkniecie", "place"], ro: ["luna", "inchidere", "salariz"],
  },
  auftrag: {
    de: ["auftrag", "projekt", "nachtrag"], fr: ["commande", "projet", "avenant"],
    en: ["order", "project", "supplement"], tr: ["siparis", "proje"],
    pl: ["zlecenie", "projekt", "aneks"], ro: ["comanda", "proiect", "supliment"],
  },
  kette: {
    de: ["kette", "ersatz"], fr: ["chaine", "remplacement", "remplacant"],
    en: ["chain", "replacement"], tr: ["zincir", "yedek"], pl: ["lancuch", "zastepstwo"],
    ro: ["lant", "inlocuitor"],
  },
  material: {
    de: ["material", "gerat", "ausgabe"], fr: ["materiel", "appareil"],
    en: ["material", "device"], tr: ["malzeme", "cihaz"], pl: ["material", "urzadzen"],
    ro: ["material", "aparat"],
  },
  abweichung: {
    de: ["abweichung", "massnahme", "maßnahme", "mangel"],
    fr: ["ecart", "mesure", "non-conformite"],
    en: ["deviation", "measure"], tr: ["sapma", "onlem"], pl: ["odchylen", "dzialan"],
    ro: ["abatere", "masura"],
  },
  // 07.10.2026 — concept Assistent V4 l.61 : « Mitarbeiter … déposer un
  // Tankbeleg par photo, demander un congé ». Deux objets du Mitarbeiter, qui
  // ne mènent qu'à SES écrans (le formulaire décide, avec son oui).
  urlaub: {
    de: ["urlaub", "ferien"], fr: ["conge", "vacances"], en: ["vacation", "leave", "holiday"],
    tr: ["izin", "tatil"], pl: ["urlop"], ro: ["concediu"],
  },
  tankbeleg: {
    de: ["tankbeleg", "tankquittung", "tankrechnung"], fr: ["carburant"], en: ["fuel"],
    tr: ["yakit"], pl: ["paliw"], ro: ["combustibil"],
  },
});

/** L'ordre dans lequel deux objets d'une même phrase se départagent. Il va du
 *  PLUS PRÉCIS au plus général : « Welche Abweichungen gibt es auf einer
 *  Baustelle ? » parle d'écarts, pas de chantiers, et le chantier n'y est
 *  qu'un lieu. Sans cet ordre, le mot le plus banal gagnerait. */
export const OBJEKT_RANG = Object.freeze([
  "tankbeleg", "urlaub", "abweichung", "ln", "unterkunft", "fahrzeug", "kette", "posten", "material",
  "dokument", "auftrag", "monat", "schicht", "baustelle", "person",
]);

/** Les jours de la semaine, par racine, dans les six langues : index 0 = lundi. */
const WOCHENTAGE = [
  ["montag", "lundi", "monday", "pazartesi", "poniedzialek", "luni"],
  ["dienstag", "mardi", "tuesday", "sali", "wtorek", "marti"],
  ["mittwoch", "mercredi", "wednesday", "carsamba", "sroda", "miercuri"],
  ["donnerstag", "jeudi", "thursday", "persembe", "czwartek", "joi"],
  ["freitag", "vendredi", "friday", "cuma", "piatek", "vineri"],
  ["samstag", "sonnabend", "samedi", "saturday", "cumartesi", "sobota", "sambata"],
  ["sonntag", "dimanche", "sunday", "pazar", "niedziela", "duminica"],
];

/** BUGS-947/JOSAN-V2-F03 — la longueur minimale d'une racine de jour pour
 *  qu'un PREFIXE compte.
 *  Au-dessous, seul le mot entier decide : « cuma » (vendredi turc) est un
 *  prefixe de « cumartesi » (samedi), « marti » dort dans « Martin », « joi »
 *  dans « joint », « sali » dans « Salih ». Six lettres laissent passer les
 *  formes flechies qui existent vraiment — « montags », « dienstags ». */
const TAG_STAMM_MIN = 6;

/** « la semaine prochaine », dans les six langues. */
const NAECHSTE_WOCHE = /\b(nachste woche|kommende woche|semaine prochaine|next week|gelecek hafta|przyszlym tygodniu|saptamana viitoare)\b/;
/** Les trois traces d'une Schicht nommée par son moment. */
const SPUR_WORT = [
  ["N", /\b(nacht|nachtschicht|nuit|night|gece|noc|nocn|noapte)\b/],
  ["F", /\b(fruh|fruhschicht|matin|morning|sabah|rano|poranna|dimineata)\b/],
  ["S", /\b(spat|spatschicht|apres-midi|soir|afternoon|evening|aksam|popoludni|dupa-amiaza)\b/],
];

//  LE « ß » N'EST PAS UNE COUPURE. `normalisieren` retire les signes mais ne
//  décompose pas le « ß » (rien ne le décompose) : découpé sur les lettres
//  latines, « maßnahmen » devenait « ma » et « nahmen », et le mot « mesure »
//  n'existait plus. Il est ramené à « ss » AVANT la coupure, ici seulement :
//  les motifs du Faktenraum, eux, l'écrivent déjà comme ils veulent le lire.
const mots = (n) => String(n || "").replace(/ß/g, "ss").split(/[^a-z0-9]+/).filter(Boolean);

/** La distance d'édition, bornée à UNE faute : une lettre ajoutée, retirée,
 *  changée, ou DEUX LETTRES INVERSÉES (« Hanua » pour « Hanau », la faute de
 *  frappe la plus commune). Au-delà, deux mots différents ne sont pas le même
 *  mot : une tolérance plus large ferait lire un chantier pour un autre, et
 *  c'est exactement ce qu'une planification ne pardonne pas. */
export function fastGleich(a, b) {
  const x = String(a || ""), y = String(b || "");
  if (x === y) return true;
  if (Math.abs(x.length - y.length) > 1) return false;
  if (Math.min(x.length, y.length) < 4) return false;
  let i = 0, j = 0, fehler = 0;
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) { i += 1; j += 1; continue; }
    fehler += 1;
    if (fehler > 1) return false;
    if (x.length === y.length && x[i + 1] === y[j] && x[i] === y[j + 1]) { i += 2; j += 2; continue; }
    if (x.length > y.length) i += 1;
    else if (y.length > x.length) j += 1;
    else { i += 1; j += 1; }
  }
  return fehler + (x.length - i) + (y.length - j) <= 1;
}

/** La langue de la phrase, par le nombre de mots reconnus. À égalité, la
 *  langue proposée par l'hôte gagne, puis l'allemand : jamais un tirage. */
export function spracheRaten(text, vorgabe = null) {
  const w = mots(normalisieren(text));
  const punkte = {};
  for (const s of SPRACHEN) {
    punkte[s] = 0;
    for (const tabelle of [VERBEN, OBJEKTE]) {
      for (const eintrag of Object.values(tabelle)) {
        for (const stamm of eintrag[s] || []) {
          if (w.some((m) => m.startsWith(stamm) || stamm.startsWith(m) && m.length >= 4)) punkte[s] += 1;
        }
      }
    }
  }
  const beste = Math.max(...SPRACHEN.map((s) => punkte[s]));
  if (!beste) return vorgabe && SPRACHEN.includes(vorgabe) ? vorgabe : "de";
  if (vorgabe && punkte[vorgabe] === beste) return vorgabe;
  return SPRACHEN.find((s) => punkte[s] === beste);
}

/** Le premier nom de la liste de la maison qui apparaît dans la phrase, avec
 *  le morceau de texte qui l'a donné. Le plus long gagne, et une faute d'une
 *  lettre est tolérée sur un mot d'au moins quatre lettres. */
function nameAus(text, liste) {
  const n = normalisieren(text);
  const wort = mots(n);
  const kandidaten = (Array.isArray(liste) ? liste : [])
    .map((x) => clean(typeof x === "string" ? x : (x && (x.name || x.titel || x.bezeichnung)) || ""))
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  for (const k of kandidaten) {
    const kn = normalisieren(k);
    const teile = mots(kn);
    if (!teile.length) continue;
    //  UN NOM SE LIT PAR SES BORDS, jamais par un morceau de mot. « BE » est
    //  une fonction de la maison, et « october » le contient : une recherche
    //  par sous-chaîne lisait la fonction BE dans une date, et la question de
    //  la journée devenait celle des candidats. Mesuré le 07.10.2026.
    if (teile.length > 1) {
      const re = new RegExp(`(^|[^a-z0-9])${teile.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^a-z0-9]+")}([^a-z0-9]|$)`);
      if (re.test(n)) return { wert: k, text: k };
      continue;
    }
    //  BUGS-947/S036-5 — UNE LECTURE EXACTE REND LE NOM DE LA MAISON, pas le
    //  jeton coupe. `sicher` tombe quand le texte et le nom diffèrent, parce
    //  que c'est la trace d'un nom reconnu a une lettre pres. Or « Groß »
    //  donnait le jeton « gross » (le « ß » est ramene a « ss » avant la
    //  coupure) et « Hanau- » donnait « hanau » : une lecture exacte se
    //  declarait incertaine. La branche a plusieurs mots rendait deja `k`.
    if (wort.includes(teile[0])) return { wert: k, text: k };
    const nah = wort.find((m) => fastGleich(m, teile[0]));
    if (nah) return { wert: k, text: nah };
  }
  return null;
}

/** Tous les mots de la table que la phrase porte : `[{ id, text }]`, dans
 *  l'ordre de la table. La langue devinée passe d'abord, les cinq autres
 *  ensuite — c'est ce qui laisse passer une phrase à deux langues. */
function alleAusTabelle(tabelle, n, sprache) {
  const w = mots(n);
  const out = [];
  for (const [id, eintrag] of Object.entries(tabelle)) {
    const staemme = [...(eintrag[sprache] || []), ...SPRACHEN.flatMap((s) => (s === sprache ? [] : eintrag[s] || []))];
    for (const stamm of staemme) {
      if (stamm.includes(" ")) {
        if (n.includes(stamm)) { out.push({ id, text: stamm, laenge: stamm.length }); break; }
        continue;
      }
      //  LA TOLÉRANCE AUX FAUTES NE VAUT PAS POUR LES MOTS COURTS. Mesuré le
      //  07.10.2026 : « eine » et « cine » (« qui » en roumain) ne diffèrent
      //  que d'une lettre, et toute phrase allemande portant « eine » devenait
      //  une question « wer ». Un verbe se reconnaît donc par son début, et la
      //  faute n'est pardonnée qu'à partir de six lettres, où la collision
      //  entre deux langues n'existe plus.
      //  BUGS-947/S036-6 — ET LE PREFIXE NE VAUT PAS NON PLUS POUR LES
      //  RACINES COURTES. « wer » (qui) dort au debut de « werden » : « Was
      //  werden wir Montag machen » enregistrait un verbe que personne
      //  n'avait employe, avec `sicher` vrai. Le meme travers vise toutes les
      //  racines de moins de quatre lettres des six langues : « wo » dans
      //  « Wochenende », « ev » (maison, turc) dans « evet », « pat » (lit,
      //  roumain) dans « patron ». Sous quatre lettres, le mot ENTIER decide.
      const treffer = w.find((m) => m === stamm
        || (stamm.length >= 4 && m.startsWith(stamm))
        || (stamm.length >= 6 && fastGleich(m, stamm)));
      if (treffer) { out.push({ id, text: treffer, laenge: stamm.length }); break; }
    }
  }
  return out;
}


/** L'objet de la phrase quand elle en porte plusieurs : le plus précis gagne
 *  (`OBJEKT_RANG`). Les autres restent lisibles dans `objekte`. */
function objektAus(n, sprache, z = null) {   // G3 : `z` = tables avec un ajout (zusatzTabellen), sinon les tables d'hier
  const alle = alleAusTabelle(z ? z.objekte : OBJEKTE, n, sprache);
  if (!alle.length) return { beste: null, alle };
  const R = z ? z.rang : OBJEKT_RANG; const rang = (id) => { const i = R.indexOf(id); return i < 0 ? R.length : i; };
  const beste = [...alle].sort((a, b) => rang(a.id) - rang(b.id))[0];
  return { beste, alle };
}

/** Le temps de la phrase : une date, une semaine, un jour de la semaine, une
 *  trace (Früh, Spät, Nacht) et une plage horaire. Rien n'est inventé : une
 *  année absente reste absente. */
export function zeitAus(text, jetzt = null) {
  const n = normalisieren(text);
  const d = datumAus(text);
  const relativ = relativesDatum(text, jetzt);
  const kw = kwAus(text);
  const uhr = uhrzeitAus(text, d ? d.roh : "");
  //  BUGS-947/JOSAN-V2-F03 — UN JOUR DE LA SEMAINE EST UN MOT, PAS UNE
  //  SOUS-CHAINE. `n.includes(w)`
  //  lisait « marti » dans « Martin », « joi » dans « joint », « sali » dans
  //  « Salih », et « cuma » (vendredi) dans « cumartesi » (samedi) : la phrase
  //  gagnait un `wochentag` que personne n'avait dit, donc `hatTag`, donc une
  //  question TAGESLAGE a la place de celle qui etait posee. On compare des
  //  mots entiers ; le prefixe ne sert qu'aux racines longues.
  const tagWorte = mots(n);
  const tagIndex = WOCHENTAGE.findIndex((liste) => liste.some((w) => tagWorte.some(
    (t) => t === w || (w.length >= TAG_STAMM_MIN && t.startsWith(w)),
  )));
  const spur = (SPUR_WORT.find(([, re]) => re.test(n)) || [null])[0];
  const naechste = NAECHSTE_WOCHE.test(n);
  if (!d && !relativ && kw == null && !uhr && tagIndex < 0 && !spur && !naechste) return null;
  return {
    datum: d ? { tag: d.tag, monat: d.monat, jahr: d.jahr != null ? d.jahr : jahrAus(text) } : null,
    iso: relativ || null,
    kw: kw == null ? null : kw,
    naechsteWoche: naechste,
    wochentag: tagIndex < 0 ? null : tagIndex,
    spur: spur || null,
    uhrzeit: uhr || null,
    roh: d ? d.roh : (relativ || null),
  };
}

// ============================================================
//  SMART-FIN-1121 · LOT 2 — LE MORCEAU DE PHRASE D'UN TEMPS SANS DATE.
//  Un temps dit par un jour de la semaine, « nächste Woche », une trace
//  (Nacht, Früh, Spät) ou une plage horaire n'a ni `roh` ni `kw` : la pastille
//  « Verstanden » affichait « ZEIT : [object Object] » (`String(objet)`).
//  Sous la clé NEUVE AUS read_from["josan:zeit_wort_1121"] === "an" (fiche
//  docs/schalter/josan-zeit-wort-1121.md), la pastille porte le mot tel que
//  la personne l'a écrit (la correction par clic le retrouve dans la phrase).
//  AUS = le texte d'hier, au caractère près. Les cases lues ne changent pas.
// ============================================================
export const ZEIT_WORT_SCHALTER = "josan:zeit_wort_1121";
export function zeitWortAn() {
  try { return zeitWortSchalterAn(ZEIT_WORT_SCHALTER) === true; } catch { return false; }
}
function zeitStueck(roh, zeit) {
  const worte = String(roh || "").split(/[^\p{L}\p{N}-]+/u).filter(Boolean);
  const norm = worte.map((w) => mots(normalisieren(w)).join("-"));
  const teile = [];
  if (zeit.wochentag != null) {
    const liste = WOCHENTAGE[zeit.wochentag] || [];
    const i = norm.findIndex((t) => liste.some((w) => t === w || (w.length >= TAG_STAMM_MIN && t.startsWith(w))));
    if (i >= 0) teile.push(worte[i]);
  }
  if (zeit.naechsteWoche) {
    const i = norm.findIndex((t, k) => k + 1 < norm.length && NAECHSTE_WOCHE.test(t + " " + norm[k + 1]));
    if (i >= 0) teile.push(worte[i] + " " + worte[i + 1]);
  }
  if (zeit.spur) {
    const re = (SPUR_WORT.find(([k]) => k === zeit.spur) || [null, null])[1];
    const i = re ? norm.findIndex((t) => re.test(t)) : -1;
    if (i >= 0) teile.push(worte[i]);
  }
  if (zeit.uhrzeit && zeit.uhrzeit.von && zeit.uhrzeit.bis) teile.push(zeit.uhrzeit.von + "–" + zeit.uhrzeit.bis);
  return teile.join(" ");
}

// ============================================================
//  SMART-FIN-1121 · LOT 8 — LE MOT PORTEUR D'UNE BAUSTELLE.
//  Le Kasten s'appelle « Germersheim Bf » ; on écrit « in Germersheim ».
//  `nameAus` exige tous les mots du nom : aucun lieu n'était lu, et l'ordre
//  « Plane … ein » se refusait (« Auf welche Baustelle? »).
//  Sous la clé NEUVE AUS read_from["josan:ort_teilname_1121"] === "an" (fiche
//  docs/schalter/josan-ort-teilname-1121.md), et SEULEMENT quand aucun nom
//  complet n'est lu : le mot porteur d'un nom (son premier mot d'au moins
//  cinq lettres, hors mots de service) dit en MOT ENTIER désigne la Baustelle
//  si elle est LA SEULE à le porter. Deux Baustellen : rien n'est deviné. Un
//  mot du client ou de la personne lus n'est jamais un lieu. La pastille
//  « Verstanden » montre le nom complet retenu : une lecture fausse se voit.
// ============================================================
export const ORT_TEILNAME_SCHALTER = "josan:ort_teilname_1121";
export function ortTeilnameAn() {
  try { return zeitWortSchalterAn(ORT_TEILNAME_SCHALTER) === true; } catch { return false; }
}
const ORT_DIENSTWORT = new Set(["demo", "baustelle", "bahnhof", "strecke", "bereich", "abschnitt", "noch", "kommt", "lauft", "fertig", "nord", "sued", "west", "mitte", "tunnel", "bruecke", "brucke", "station", "gleis"]);
const ORT_TEIL_MIN = 5;
function ortTeilname(roh, liste, belegt) {
  const worte = String(roh || "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const norm = worte.map((w) => mots(normalisieren(w)).join(""));
  const gesperrt = new Set((belegt || []).filter(Boolean).flatMap((t) => mots(normalisieren(t.wert))));
  const treffer = new Map();   // nom normalisé → { wert, text }
  for (const x of Array.isArray(liste) ? liste : []) {
    const k = clean(typeof x === "string" ? x : (x && (x.name || x.titel || x.bezeichnung)) || "");
    if (!k) continue;
    const kn = normalisieren(k);
    if (treffer.has(kn)) continue;
    const traeger = mots(kn).find((t) => t.length >= ORT_TEIL_MIN && !/^\d+$/.test(t) && !ORT_DIENSTWORT.has(t));
    if (!traeger || gesperrt.has(traeger)) continue;
    const i = norm.indexOf(traeger);
    if (i >= 0) treffer.set(kn, { wert: k, text: worte[i] });
  }
  return treffer.size === 1 ? [...treffer.values()][0] : null;
}

/** LES CASES D'UNE PHRASE.
 *
 *  `woerter` porte les mots de la maison : `{ baustellen, kunden, personen,
 *  funktionen }`, chacun une liste de chaînes ou d'objets nommés. Rien n'est
 *  cherché que l'hôte n'ait donné : sans `baustellen`, aucun lieu n'est lu, et
 *  c'est DIT (`fehlt` porte « ort »), au lieu d'être deviné sur un mot en
 *  capitale qui pourrait être un client.
 */
export function lesen(text, optionen = {}) {
  const roh = clean(text);
  const woerter = optionen.woerter || {};
  const sprache = spracheRaten(roh, optionen.sprache || null);
  const n = normalisieren(roh);
  const verstanden = [];
  const merken = (feld, wert, stueck) => {
    if (wert == null || wert === "") return null;
    verstanden.push({ feld, wert, text: clean(stueck) || String(wert) });
    return wert;
  };

  const z = zusatzTabellen(optionen.zusatz); const o = roh ? objektAus(n, sprache, z) : { beste: null, alle: [] };   // G3 : sans `zusatz`, z = null et rien ne change
  // 07.10.2026 — DEUX RÈGLES DE LECTURE DU VERBE, mesurées sur « Je pose un
  // congé » et « Cere concediu » :
  //  ① un mot déjà lu comme OBJET n'est pas aussi un verbe — la racine
  //    polonaise « co » prenait « congé » et « combustibil » pour « zeig ».
  //    Sauf pour les verbes qui portent le nom de leur objet (`material`,
  //    `abweichung`), où le même mot dit les deux ;
  //  ② sur un MÊME mot, la racine la plus longue gagne : « cere » est le verbe
  //    de la demande, pas la racine roumaine « ce » de la question.
  //  Hors de ces deux cas, l'ordre de la table décide comme avant.
  const objektWort = new Map(o.alle.map((x) => [x.text, x.id]));
  const verbKandidaten = roh ? alleAusTabelle(z ? z.verben : VERBEN, n, sprache)
    .filter((x) => !objektWort.has(x.text) || objektWort.get(x.text) === x.id)
    // Z0 24.12 : dans une phrase allemande, « Plan » au milieu de la phrase est le nom (« Öffne den 22.12. im Plan », « das Recht „Plan schreiben“ »),
    // pas le verbe anglais « plan ». En tête (« Plan Hanau am Montag »), il reste l'ordre.
    .filter((x) => !(sprache === "de" && x.id === "plane" && x.text === "plan" && !/^(?:bitte\s+)?plan/u.test(n))) : [];
  const v = verbKandidaten.length
    ? verbKandidaten.filter((x) => x.text === verbKandidaten[0].text)
      .sort((a, b) => b.laenge - a.laenge)[0]
    : null;
  const verb = v ? merken("verb", v.id, v.text) : null;
  const objekt = o.beste ? merken("objekt", o.beste.id, o.beste.text) : null;
  const objekte = o.alle.map((x) => x.id);

  const zeit = roh ? zeitAus(roh, optionen.jetzt || null) : null;
  if (zeit) merken("zeit", zeit, zeit.roh || (zeit.kw != null ? `KW ${zeit.kw}` : "") || (zeitWortAn() ? zeitStueck(roh, zeit) : ""));

  const ortTreffer = nameAus(roh, woerter.baustellen);
  const kundeTreffer = nameAus(roh, woerter.kunden);
  const personTreffer = nameAus(roh, woerter.personen);
  const funktionTreffer = nameAus(roh, woerter.funktionen);
  const ortTeil = !ortTreffer && roh && ortTeilnameAn() ? ortTeilname(roh, woerter.baustellen, [kundeTreffer, personTreffer]) : null;   // SMART-FIN-1121 lot 8 (AUS = null, comme hier)
  const ort = ortTreffer ? merken("ort", ortTreffer.wert, ortTreffer.text) : ortTeil ? merken("ort", ortTeil.wert, ortTeil.text) : null;
  const kunde = kundeTreffer ? merken("kunde", kundeTreffer.wert, kundeTreffer.text) : null;
  const person = personTreffer ? merken("person", personTreffer.wert, personTreffer.text) : null;
  const funktion = funktionTreffer ? merken("funktion", funktionTreffer.wert, funktionTreffer.text) : null;

  /** Les conditions : ce qui restreint la demande sans être un objet. */
  const bedingungen = [];
  if (/\b(offen|ouvert|open|acik|otwart|deschis)\w*\b/.test(n)) bedingungen.push("offen");
  if (/\b(uberfallig|en retard|overdue|gecikm|zalegl|intarziat)\w*\b/.test(n)) bedingungen.push("ueberfaellig");
  if (/\b(nicht bestatigt|noch nicht bestatigt|pas confirme|not confirmed|onaylamayan|nie potwierdzil|nu a confirmat)\b/.test(n)) bedingungen.push("unbestaetigt");
  if (/\b(frei|libre|free|bos|wolny|wolna|liber)\b/.test(n)) bedingungen.push("frei");
  if (/\b(unvollstandig|incomplet|incomplete|eksik|niekompletn|incomplet)\w*\b/.test(n)) bedingungen.push("unvollstaendig");
  for (const b of bedingungen) verstanden.push({ feld: "bedingung", wert: b, text: b });

  const fehlt = [];
  if (!verb) fehlt.push("verb");
  if (!objekt) fehlt.push("objekt");
  if (!zeit) fehlt.push("zeit");
  if (!ort && !kunde && !person) fehlt.push("ort");

  //  `sicher` ne dit pas « j'ai tout » : il dit « ce que j'ai lu ne peut pas
  //  être lu autrement ». Deux cas le font tomber : aucune case comprise, et
  //  une phrase où un nom a été reconnu à une lettre près.
  const unsicher = verstanden.some((x) => ["ort", "kunde", "person", "funktion"].includes(x.feld)
    && normalisieren(x.text) !== normalisieren(x.wert));
  return {
    sprache, verb, objekt, objekte, zeit, ort, kunde, person, funktion, bedingungen,
    verstanden, fehlt, sicher: verstanden.length > 0 && !unsicher, roh,
  };
}

/** Les familles du Faktenraum, nommées ici pour que `zuFrage` ne dépende pas
 *  de lui (c'est lui qui dépendra de cette grammaire). Les valeurs sont celles
 *  de `FRAGE` dans `faktenraum.js`, et un banc le vérifie. */
export const FAMILIE = Object.freeze({
  WER_KANN: "wer_kann",
  LN_VORBEREITEN: "ln_vorbereiten",
  WAS_FEHLT: "was_fehlt",
  TAGESLAGE: "tageslage",
  ABWEICHUNGEN: "abweichungen",
});

/**
 *  La famille du Faktenraum que ces cases suffisent à poser, ou `null`.
 *
 *  Rend `{ familie, parameter, verstanden }` quand la phrase porte assez, et
 *  `{ familie: null, fehlt: [...] }` sinon. La règle est écrite en clair, et
 *  chaque branche nomme ce qui l'a décidée : rien ne tombe dans une famille
 *  « par défaut ».
 */
export function zuFrage(lesart) {
  const l = lesart || {};
  const zeit = l.zeit || null;
  const hatTag = Boolean(zeit && (zeit.datum || zeit.iso || zeit.wochentag != null));
  //  BUGS-947/S036-7 — LE GARDE NE GARDAIT RIEN. `lesart || {}` protege d'une
  //  lecture absente, puis la premiere branche lisait `includes` sur une liste
  //  de conditions inexistante et mourait aussitot. `lesen` pose toujours
  //  `bedingungen`, donc seul un appel direct le rencontrait — mais un garde
  //  qui ne garde pas est pire que pas de garde : la fonction doit DIRE
  //  qu'elle n'a pas de famille, pas lever un TypeError.
  const bedingungen = Array.isArray(l.bedingungen) ? l.bedingungen : [];

  //  ① LA QUALITÉ. Un écart, une mesure, ou le mot « ouvert » avec un lieu.
  if (l.objekt === "abweichung" || (bedingungen.includes("offen") && l.ort)) {
    return { familie: FAMILIE.ABWEICHUNGEN, parameter: { ort: l.ort || null }, fehlt: [] };
  }

  //  ② LE JUSTIFICATIF. Préparer un LN : il faut la semaine ou le client.
  if (l.objekt === "ln" && ["bereite_vor", "erinnere", "zeig"].includes(l.verb)) {
    const kw = zeit && zeit.kw != null ? zeit.kw : null;
    const fehlt = [];
    if (kw == null) fehlt.push("kw");
    if (!l.kunde) fehlt.push("kunde");
    return fehlt.length === 2
      ? { familie: null, fehlt }
      : { familie: FAMILIE.LN_VORBEREITEN, parameter: { kw, kunde: l.kunde || null }, fehlt };
  }

  //  ③ CE QUI MANQUE À UNE PERSONNE OU À UNE SCHICHT.
  if (l.verb === "was_fehlt" || (bedingungen.includes("unvollstaendig") && l.objekt === "schicht")) {
    return { familie: FAMILIE.WAS_FEHLT, parameter: { person: l.person || null }, fehlt: [] };
  }

  //  ④ QUI PEUT. Le « qui » avec une fonction : la question des candidats.
  if (l.verb === "wer" && l.funktion) {
    const fehlt = hatTag ? [] : ["zeit"];
    return hatTag
      ? { familie: FAMILIE.WER_KANN, parameter: { funktion: l.funktion, ort: l.ort || null, zeit }, fehlt }
      : { familie: null, fehlt };
  }

  //  ⑤ LA JOURNÉE. Le « qui » avec un jour, sans fonction : qui travaille,
  //  qui est libre. C'est la question du 01.10, et elle doit passer.
  if (l.verb === "wer" && hatTag) {
    return { familie: FAMILIE.TAGESLAGE, parameter: { zeit, ort: l.ort || null }, fehlt: [] };
  }

  const fehlt = [];
  if (!l.verb) fehlt.push("verb");
  if (!hatTag) fehlt.push("zeit");
  if (!l.objekt) fehlt.push("objekt");
  return { familie: null, fehlt };
}

// ============================================================
//  G3 · 12.11.2026 — LES MOTS DE LA DEMANDE DU MITARBEITER : KRANK ET MATERIAL.
//  (plan M2.smart-f4, GO M2 14:36Z ; interrupteur `josan.antrag_arten`, lu par l'hôte.)
//
//  Les tables d'hier ne changent PAS. Un ajout nommé ne vaut que si l'appelant le
//  demande : `lesen(text, { zusatz: ["antrag"] })`. Sans `zusatz`, `lesen` lit
//  exactement comme avant (mêmes verbes, mêmes objets, même rang).
//  Les verbes ajoutés vont EN FIN de table : ceux d'avant gardent leur priorité
//  (« Ich melde mich krank » : verbe `melde`, objet `krank`).
// ============================================================
export const ZUSATZ = Object.freeze({
  antrag: Object.freeze({
    verben: {
      krank: { de: ["krank", "krankmeld", "krankschreib"], fr: ["malade"], en: ["sick", "ill"], tr: ["hasta"], pl: ["chory", "chora"], ro: ["bolnav"] },
      brauche: { de: ["brauche", "brauchst", "benotige"], fr: ["besoin"], en: ["need"], tr: ["lazim", "ihtiyac"], pl: ["potrzeb"], ro: ["nevoie"] },
    },
    objekte: {
      krank: { de: ["krank", "krankmeld", "krankschreib"], fr: ["malade"], en: ["sick", "ill"], tr: ["hasta"], pl: ["chory", "chora"], ro: ["bolnav"] },
    },
    //  Des racines de plus pour un objet qui existe : ce que le MA demande.
    worte: {
      material: { de: ["handschuh", "arbeitskleidung", "arbeitshose", "sicherheitsschuh", "warnweste", "helm", "werkzeug"], fr: ["gants", "outil"], en: ["gloves", "tool"] },
    },
    rangNach: { krank: "urlaub" },
  }),
  //  SMART-FIN-1121 · LOT 9 — LES MOTS DE QUATRE ORDRES DE BUREAU (ajout « buero »,
  //  demandé par l'hôte derrière `josan:buero_auftraege_1121`). AUCUN verbe de plus :
  //  « lege … an », « erstelle », « stell … zusammen » sont déjà `bereite_vor`,
  //  « weise … zu » est déjà `ordne_zu`. Deux OBJETS de plus, que la maison nomme
  //  tous les jours et que la grammaire ne lisait pas (« Aufgabe » se lisait
  //  « Ausgabe », à une lettre près : material).
  buero: Object.freeze({
    objekte: {
      aufgabe: { de: ["aufgabe"] },
      fahrgemeinschaft: { de: ["fahrgemeinschaft"] },
    },
    rangNach: { fahrgemeinschaft: "unterkunft", aufgabe: "posten" },
  }),
});

/** Les tables avec les ajouts nommés, ou `null` (= les tables d'hier). */
function zusatzTabellen(namen) {
  const liste = (Array.isArray(namen) ? namen : []).filter((x) => ZUSATZ[x]);
  if (!liste.length) return null;
  const verben = { ...VERBEN }; const objekte = { ...OBJEKTE }; const rang = [...OBJEKT_RANG];
  for (const name of liste) {
    const z = ZUSATZ[name];
    for (const [id, e] of Object.entries(z.verben || {})) if (!verben[id]) verben[id] = e;
    for (const [id, e] of Object.entries(z.objekte || {})) if (!objekte[id]) objekte[id] = e;
    for (const [id, e] of Object.entries(z.worte || {})) {
      if (!objekte[id]) continue;
      const neu = { ...objekte[id] };
      for (const [s, w] of Object.entries(e)) neu[s] = [...(neu[s] || []), ...w];
      objekte[id] = neu;
    }
    for (const [id, nach] of Object.entries(z.rangNach || {})) {
      if (rang.includes(id)) continue;
      const i = rang.indexOf(nach);
      rang.splice(i < 0 ? rang.length : i + 1, 0, id);
    }
  }
  return { verben, objekte, rang };
}
