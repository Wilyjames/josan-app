// ============================================================
//  TUTORIAL · LES CHAPITRES DE LA GESCHÄFTSFÜHRUNG. (Wortlaut 373 ; concept
//  Tutorial v1, section 6.)
//
//  Les lignes du registre : « Du siehst den Stand des Hauses im Cockpit. Du
//  triffst die Entscheidungen, die bei dir liegen. » Et ce qui remonte vers
//  elle : les Berichte des Abteilungen. Trois chapitres sur le Zahlen-Cockpit.
//
//  CE QU'ILS ENSEIGNENT. Le cockpit ne recalcule rien : il lit la même file
//  de décisions que tous les écrans. Ce qui ne relève que de la
//  Geschäftsführung y monte en tête ; un report porte sa date, un refus son
//  motif, et un refus ne lève aucune obligation.
//
//  LES ANCRES du cockpit ont été posées le 02.10 : deux de ses sections ne
//  portaient leur ancre que par une constante, que le banc des chapitres ne
//  lit pas.
// ============================================================
const P = "chefin";

export const KAPITEL_CHEFIN = Object.freeze([
  {
    id: "gf-stand-des-hauses", profil: P, modul: "Cockpit", ic: "💼", sicht: "gfcockpit", minuten: 2,
    titel: "Den Stand des Hauses lesen",
    wozu: "Das Zahlen-Cockpit zeigt auf einer Seite, wie es um das Haus steht, und was davon eine Entscheidung von dir braucht.",
    schritte: [
      { id: "gesamtlage", anker: "gf.gesamtlage", geste: "lesen",
        satz: "Die Gesamtlage zeigt die Zahlen des Hauses: Schichten, Stunden, offene Entscheidungen." },
      { id: "kompass", anker: "kompass-gfcockpit", geste: "lesen",
        satz: "Dein Kompass sammelt, was nur du entscheiden kannst. Er steht oben, damit nichts darunter verschwindet." },
      { id: "abteilungen", anker: "gf.abteilungen", geste: "lesen",
        satz: "Die Dashboards je Abteilung zeigen, was jede Abteilung offen hat." },
      { id: "dashboard", anker: "gf.ma-dashboard", geste: "lesen",
        satz: "Das Mitarbeiter-Dashboard zeigt jede Person mit ihren Stunden, Abwesenheiten und Hinweisen." },
      // 11.11.2026 (audit, mesuré à l'écran) : les Berichte ne sont plus dans le Zahlen-Cockpit, ils ont
      // leur propre écran (« Berichte » im Menü) : l'étape le DIT.
      { id: "berichte", anker: null, geste: "lesen",
        satz: "Die Berichte der Abteilungen haben ihren eigenen Schirm: „Berichte“ im Menü. Ein kritischer Bericht steht dort oben." },
    ],
    merke: [
      "Das Cockpit rechnet nicht selbst. Es liest dieselbe Warteschlange wie jeder andere Bildschirm.",
    ],
    fehler: [
      "Eine Zahl ohne ihre Quelle weitergeben. „Nicht gemessen“ ist kein Null.",
    ],
  },
  {
    id: "gf-entscheiden", profil: P, modul: "Kompass", ic: "⚖", sicht: "gfcockpit", minuten: 3,
    titel: "Entscheiden, was bei dir liegt",
    wozu: "Manche Entscheidungen kann nur die Geschäftsführung treffen: eine Ausnahme, ein Nachtrag, eine Freigabe. Du entscheidest, vertagst oder gibst die Aufgabe weiter.",
    schritte: [
      { id: "kompass", anker: "kompass-gfcockpit", geste: "lesen",
        satz: "Oben stehen die Fälle, die eine Entscheidung von dir brauchen." },
      { id: "aufgabe", anker: "kompass-aufgabe", geste: "lesen",
        satz: "Eine Aufgabe nennt den Fall, wer ihn trägt und bis wann." },
      { id: "oeffnen", anker: "kompass-aufgabe-oeffnen", geste: "lesen",
        satz: "„Öffnen“ bringt dich an die Stelle, an der du entscheidest." },
      // 11.11.2026 (audit, mesuré à l'écran) : le Kompass du cockpit n'a que « Öffnen » ; « Vertagen »
      // vit dans la Lage (« Assistenz »), sous « Alle Aufgaben ». Ces deux étapes se DISENT.
      { id: "vertagen", anker: null, geste: "lesen",
        satz: "Was heute nicht dran ist, vertagst du in der Lage („Assistenz“), unter „Alle Aufgaben“. Die Aufgabe kommt zurück." },
      { id: "ablehnen", anker: null, geste: "lesen",
        satz: "Ein Nein löscht keine Pflicht: Solange der Fakt besteht, bleibt die Aufgabe in deinem Kompass." },
      { id: "zuweisen", anker: "gf.aufgabe-neu", geste: "tippen",
        satz: "Was eine andere Abteilung lösen soll, weist du ihr als Aufgabe zu, mit Frist.",
        beweis: { art: "anker_da", anker: "gf.aufgabe-zuweisen" } },
      { id: "senden", anker: "gf.aufgabe-zuweisen", geste: "lesen",
        satz: "„Zuweisen“ legt die Aufgabe bei der Abteilung ab. Sie meldet sich, wenn sie erledigt ist." },
    ],
    merke: [
      "Ein Nein löscht keine Pflicht. Die Aufgabe kommt wieder, solange der Fakt besteht.",
      "Eine zugewiesene Aufgabe trägt deinen Namen als Absender.",
    ],
    fehler: [
      "Eine Aufgabe ohne Frist zuweisen. Ohne Frist erinnert niemand daran.",
    ],
  },
  {
    // 11.11.2026 (audit) : l'écran des Berichte est la vue « berichte » ; le chapitre s'y ouvre.
    id: "gf-bericht-lesen", profil: P, modul: "Berichte", ic: "📣", sicht: "berichte", minuten: 2,
    titel: "Einen Bericht lesen und beantworten",
    wozu: "Ein Bericht aus einer Abteilung braucht eine Antwort: gelesen, eine Aufgabe daraus, oder beides.",
    schritte: [
      { id: "berichte", anker: "gf.berichte", geste: "lesen",
        satz: "Die Berichte der Abteilungen stehen hier, die kritischen zuerst." },
      { id: "lesen", anker: "gf.bericht-lesen", geste: "tippen",
        satz: "„Lesen“ öffnet den Bericht.",
        beweis: { art: "anker_da", anker: "bericht-leser" } },
      { id: "kopf", anker: "bericht-leser-kopf", geste: "lesen",
        satz: "Der Kopf nennt Baustelle, Schicht und Stand." },
      { id: "fakten", anker: "bericht-leser-fakten", geste: "lesen",
        satz: "Die Fakten sagen, wer ihn geschrieben hat und wann. Was nicht angegeben ist, steht so da." },
      { id: "aufgabe", anker: "bericht-leser-aufgabe", geste: "lesen",
        satz: "Aus einem Bericht wird eine Aufgabe. Der Text bleibt beim Bericht, die Aufgabe verweist darauf." },
      { id: "gelesen", anker: "bericht-leser-gelesen", geste: "lesen",
        satz: "„Gelesen“ hält fest, dass du ihn gelesen hast. Der Absender sieht es." },
      { id: "schliessen", anker: "bericht-leser-schliessen", geste: "lesen",
        satz: "Schließen führt zurück zu den Berichten." },
    ],
    merke: [
      "Ein gelesener Bericht ist noch nicht beantwortet. Die Antwort ist eine Aufgabe oder eine Entscheidung.",
    ],
    fehler: [
      "Einen kritischen Bericht als gelesen markieren und keine Aufgabe daraus machen.",
    ],
  },
]);
