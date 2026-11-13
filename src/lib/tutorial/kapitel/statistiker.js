// ============================================================
//  TUTORIAL · LES CHAPITRES DU STATISTIKER. (Wortlaut 346 et 347 ; concept,
//  section 6.12.)
//
//  Trois chapitres, et ils suivent l'ordre dans lequel la question se pose
//  vraiment : d'abord LIRE ce qu'un chantier a coûté et rapporté, ensuite
//  EXPLIQUER l'écart par des contributions nommées, enfin COMPARER et lire la
//  série dans son tableau.
//
//  LES ANCRES SONT LUES CHEZ LEUR PRODUCTEUR, une par une, dans
//  `modules/statistik/components/`. C'est la leçon de la nuit : j'avais écrit
//  une cible de navigation (`view: "statistik"`) qui ne désignait aucun
//  écran, parce que je l'avais devinée. « STATISTIK » est un nom de groupe ;
//  la vue de ces trois chapitres est `defizit` (« Wirtschaft »), et les vues
//  voisines s'appellent `statzuord`, `rentab` et `monat`. Une ancre devinée
//  donne une étape qui ne s'allume jamais, et le tutoriel ment en silence.
//
//  CE QUE CES CHAPITRES N'ENSEIGNENT PAS, et le disent : ils ne montrent
//  aucun écran que ce profil n'a pas, et ils ne font écrire personne. Le seul
//  geste qui écrit, proposer une contribution, est nommé comme une
//  PROPOSITION : c'est un humain qui tranche, et le chapitre le dit.
// ============================================================
const P = "statistiker";
/** La vue de ces trois chapitres : « Wirtschaft ». Lue dans la navigation. */
const S = "defizit";

export const KAPITEL_STATISTIKER = Object.freeze([
  {
    id: "st-wirtschaft", profil: P, modul: "Wirtschaft", sicht: S, minuten: 2,
    titel: "Kosten und Erlös einer Baustelle lesen",
    wozu: "Du siehst für eine Baustelle, was sie gekostet und was sie gebracht hat — und wie sicher die Zahl ist.",
    schritte: [
      { id: "wahl", anker: "wirtschaft.baustelle-wahl", geste: "tippen",
        satz: "Wähle zuerst die Baustelle. Alles Weitere gilt nur für sie.",
        beweis: { art: "anker_da", anker: "wirtschaft.kopf" } },
      { id: "kosten", anker: "wirtschaft.kosten", geste: "lesen",
        satz: "Hier stehen die Kosten, die dieser Baustelle zugeordnet sind." },
      { id: "erloes", anker: "wirtschaft.erloes", geste: "lesen",
        satz: "Daneben steht der Erlös aus den Rechnungen dieser Baustelle." },
      { id: "vollstaendig", anker: "wirtschaft.vollstaendigkeit", geste: "lesen",
        satz: "Diese Zeile sagt, worauf die Zahl beruht: Was nicht gelesen wurde, wird nicht als Null gezählt." },
      { id: "urteil", anker: "wirtschaft.urteil", geste: "lesen",
        satz: "Das Urteil fasst zusammen. Es nennt sich unsicher, solange eine Quelle fehlt." },
    ],
    merke: [
      "Eine Zahl ohne ihre Vollständigkeit ist keine Zahl, sondern eine Vermutung.",
      "Nicht gelesen und null sind zwei verschiedene Dinge, und der Schirm trennt sie.",
    ],
    fehler: [
      "Ein Minus für ein Urteil zu halten, bevor alle Kosten zugeordnet sind.",
    ],
  },
  {
    id: "st-beitraege", profil: P, modul: "Wirtschaft", sicht: S, minuten: 3,
    titel: "Den Abstand durch Beiträge erklären",
    wozu: "Ein Fehlbetrag erklärt sich nicht von selbst. Hier bekommt jeder Teil davon einen Namen und einen Urheber.",
    schritte: [
      { id: "luecke", anker: "wirtschaft.luecke", geste: "lesen",
        satz: "Die Lücke ist der Teil des Abstands, den noch niemand erklärt hat." },
      { id: "beitraege", anker: "wirtschaft.beitraege", geste: "lesen",
        satz: "Darunter stehen die Beiträge: benannte Ursachen mit ihrem Betrag." },
      // 11.11.2026 (audit, mesuré à l'écran) : la ligne n'est rendue que s'il reste une part non expliquée.
      { id: "ungedeckt", anker: null, geste: "lesen",
        satz: "Was keine Ursache hat, bleibt sichtbar: es steht unter den Beiträgen. Eine Lücke verschwindet nicht, weil man sie nicht benennt." },
      { id: "vorschlagen", anker: "wirtschaft.beitrag.vorschlagen", geste: "lesen",
        satz: "Du schlägst eine Ursache vor; eintragen tut sie erst ein Mensch, der zustimmt." },
    ],
    merke: [
      "Ein Beitrag nennt immer seinen Betrag und seine Quelle.",
      "Ein Vorschlag ist keine Buchung: Erst die Zustimmung trägt ihn ein.",
    ],
    fehler: [
      "Eine Lücke mit einem runden Betrag zu schließen, nur damit die Summe aufgeht.",
    ],
  },
  {
    id: "st-reihen", profil: P, modul: "Wirtschaft", sicht: S, minuten: 3,
    titel: "Vergleichen und die Reihe im Tabellenblatt lesen",
    wozu: "Zwei Baustellen nebeneinander, und dieselbe Zahl über die Zeit: so siehst du, was wirklich aus der Reihe fällt.",
    schritte: [
      { id: "vergleich", anker: "wirtschaft.vergleich", geste: "lesen",
        satz: "Der Vergleich stellt zwei Baustellen nebeneinander." },
      { id: "nenner", anker: "wirtschaft.vergleich.nenner-wahl", geste: "tippen",
        satz: "Wähle, worauf du beziehst — zwei Baustellen verschiedener Größe vergleichen sich nicht roh.",
        beweis: { art: "anker_da", anker: "wirtschaft.vergleich.ergebnis" } },
      // 11.11.2026 (audit, mesuré à l'écran) : ce message n'est rendu que si la comparaison est impossible.
      { id: "kein", anker: null, geste: "lesen",
        satz: "Fehlt einer Seite ihre Zahl, sagt der Schirm es an dieser Stelle, statt eine Null zu vergleichen." },
      { id: "achse", anker: "wirtschaft.reihen.achse-wahl", geste: "tippen",
        satz: "In der Reihe wählst du die Achse: Woche, Monat oder Jahr.",
        beweis: { art: "anker_da", anker: "wirtschaft.reihen.tabelle" } },
      { id: "tabelle", anker: "wirtschaft.reihen.tabelle", geste: "lesen",
        satz: "Die Tabelle zeigt jeden Punkt der Reihe mit seinem Wert." },
      // 11.11.2026 (audit, mesuré à l'écran) : la ligne n'est rendue que s'il existe un mouvement sans date.
      { id: "ohne-datum", anker: null, geste: "lesen",
        satz: "Was kein Datum trägt, steht gesondert unter der Tabelle: Es gehört zu keiner Periode und wird in keine gerechnet." },
    ],
    merke: [
      "Ein Ausreißer ist erst einer, wenn die Reihe lang genug ist, um ihn zu erkennen.",
      "Zwei Seiten vergleichen sich nur, wenn beide gelesen sind.",
    ],
    fehler: [
      "Rohe Beträge zweier verschieden großer Baustellen nebeneinanderzustellen und das einen Vergleich zu nennen.",
      "Einen Punkt ohne Datum stillschweigend der laufenden Periode zuzuschlagen.",
    ],
  },
]);
