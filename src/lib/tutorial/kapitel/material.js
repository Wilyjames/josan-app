// ============================================================
//  TUTORIAL · LES CHAPITRES DE LA MATERIALWIRTSCHAFT. (Wortlaut 373 ; concept
//  Tutorial v1, section 6.)
//
//  Les trois lignes du registre : « Du siehst, was heute das Lager verlässt. Du
//  buchst Ausgabe und Rückgabe. Du klärst, was nicht angekommen ist. » Le
//  troisième geste vit surtout dans le Kompass (le « Nicht erhalten » de la
//  Sakra-Mappe y arrive comme une tâche, chapitre commun) ; les trois chapitres
//  d'ici portent la semaine, le stock et ses radars, et la consommation.
//
//  CE QU'ILS ENSEIGNENT. Une quantité vide n'est pas un zéro ; une annulation
//  de Schicht lève la réservation mais laisse les mouvements saisis ; et ce
//  qui est dehors a une valeur, que le radar des retours montre.
//
//  LES ANCRES de l'écran ont été posées le 02.10 : il n'en portait que deux.
// ============================================================
const P = "material";

export const KAPITEL_MATERIAL = Object.freeze([
  {
    id: "mat-woche", profil: P, modul: "Material", ic: "📦", sicht: "material", minuten: 2,
    titel: "Sehen, was diese Woche das Lager verlässt",
    wozu: "Jede Baustelle der Woche hat ihre Liste: was gebraucht wird, an welchem Tag, und in welchem Stand es ist.",
    schritte: [
      { id: "volet", anker: "mat-volet-woche", geste: "tippen",
        satz: "„Woche“ zeigt das Material der geplanten Woche, Baustelle für Baustelle.",
        beweis: { art: "anker_da", anker: "mat.baustelle" } },
      { id: "baustelle", anker: "mat.baustelle", geste: "lesen",
        satz: "Ein Kasten ist eine Baustelle mit ihren Tagen. Darin steht jede Position, die sie braucht." },
      { id: "position", anker: "mat.position", geste: "lesen",
        satz: "Eine Position nennt den Tag, den Artikel, die Menge und den Standort." },
      { id: "status", anker: "mat.position-status", geste: "lesen",
        satz: "Der Stand sagt, wo die Position steht: reserviert, ausgegeben, zurück. Die App schlägt ihn aus den Bewegungen vor." },
      { id: "neu", anker: "mat.position-neu", geste: "lesen",
        satz: "„+ Material“ fügt eine Position hinzu, wenn eine Baustelle mehr braucht als geplant." },
    ],
    merke: [
      "Eine leere Menge ist keine Null. Ohne Menge ist die Position nicht erfasst.",
    ],
    fehler: [
      "Material ausgeben, ohne die Position zu buchen. Dann weiß niemand, wo es ist.",
    ],
  },
  {
    id: "mat-bestand-radar", profil: P, modul: "Material", ic: "🗄", sicht: "material", minuten: 2,
    titel: "Bestand und Radar lesen",
    wozu: "Der Bestand sagt, was im Lager liegt. Die beiden Radare sagen, was fehlen wird und was draußen ist.",
    schritte: [
      // 11.11.2026 (audit, mesuré à l'écran) : « Bestand & Radar » n'est visible que dans le Bereich
      // « Lager & Bestand » ; sans ce toucher, les quatre étapes ne montraient rien.
      { id: "bereich", anker: "material.bereich-lager", geste: "tippen",
        satz: "Der Bestand liegt im Bereich „Lager & Bestand“. Ein Tipp öffnet ihn.",
        beweis: { art: "anker_da", anker: "mat-volet-bestand" } },
      { id: "volet", anker: "mat-volet-bestand", geste: "tippen",
        satz: "„Bestand & Radar“ zeigt das Lager und seine zwei Warnungen.",
        beweis: { art: "anker_da", anker: "mat.inventar" } },
      { id: "inventar", anker: "mat.inventar", geste: "lesen",
        satz: "Das Inventar zeigt jeden Artikel mit seiner Menge im Lager." },
      { id: "nachbestellen", anker: "mat.nachbestellen", geste: "lesen",
        satz: "Das Nachbestell-Radar nennt, was unter seine Mindestmenge fällt, bevor es fehlt." },
      { id: "rueckgabe", anker: "mat.rueckgabe-radar", geste: "lesen",
        satz: "Das Rückgabe-Radar zeigt, was draußen ist und zurückkommen muss, mit seinem Wert." },
    ],
    merke: [
      "Was draußen ist, gehört noch dem Lager. Das Radar zeigt, bei wem es liegt.",
    ],
    fehler: [
      "Das Nachbestell-Radar erst lesen, wenn der Artikel schon fehlt.",
    ],
  },
  {
    id: "mat-verbrauch", profil: P, modul: "Material", ic: "📉", sicht: "material", minuten: 3,
    titel: "Die Lage mit dem Verbrauch buchen",
    wozu: "Für eine Schicht siehst du, was reserviert, was ausgegeben und was verbraucht wurde, und du buchst den Verbrauch.",
    schritte: [
      // 11.11.2026 (audit, mesuré à l'écran) : le volet vit dans le Bereich « Lage & Verbrauch », et les
      // tableaux n'apparaissent qu'une fois la Schicht choisie (le Tutorial ne choisit pas à ta place) :
      // la suite se DIT, sans halo sur du vide.
      { id: "bereich", anker: "material.bereich-analyse", geste: "tippen",
        satz: "Der Verbrauch liegt im Bereich „Lage & Verbrauch“. Ein Tipp öffnet ihn.",
        beweis: { art: "anker_da", anker: "mat-volet-verbrauch" } },
      { id: "volet", anker: "mat-volet-verbrauch", geste: "tippen",
        satz: "„Material-Lage mit Verbrauch“ zeigt das Material einer Schicht.",
        beweis: { art: "anker_da", anker: "mlv-schicht-wahl" } },
      { id: "schicht", anker: "mlv-schicht-wahl", geste: "lesen",
        satz: "Wähle zuerst die Schicht. Erst dann erscheinen ihr Kopf und ihre Tabellen." },
      { id: "tabelle", anker: null, geste: "lesen",
        satz: "Der Kopf nennt die Schicht, die Scans und ob sie storniert ist. Die Tabelle stellt für jeden Artikel Reservierung, Ausgabe und Rückgabe nebeneinander." },
      { id: "verbrauch", anker: null, geste: "lesen",
        satz: "Der bestätigte Verbrauch steht in seiner eigenen Tabelle. Er wird nicht aus der Differenz geraten." },
      { id: "neu", anker: null, geste: "lesen",
        satz: "Darunter buchst du einen Verbrauch: Artikel und Menge. Ohne Menge ist nichts erfasst." },
      { id: "storno", anker: null, geste: "lesen",
        satz: "Wird die Schicht storniert, fällt die Reservierung. Die erfassten Bewegungen bleiben bestehen." },
    ],
    merke: [
      "Verbrauch wird gebucht, nicht geschätzt.",
      "Eine Stornierung löscht keine Bewegung. Sie hebt nur die Reservierung auf.",
    ],
    fehler: [
      "Eine leere Menge als null Verbrauch lesen.",
    ],
  },
]);
