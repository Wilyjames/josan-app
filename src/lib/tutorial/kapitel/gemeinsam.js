// ============================================================
//  TUTORIAL · LES CHAPITRES COMMUNS À TOUS LES PROFILS DU BUREAU. (Wortlaut 373 ;
//  concept Tutorial v1, lot F.)
//
//  Deux outils servent chaque profil, et chacun avait sa page sans chapitre :
//   · LE KOMPASS, en tête de l'écran par lequel le profil ENTRE. Il montre ce
//     qui attend une décision de CE profil, avec responsable, échéance, geste
//     et condition de clôture (concept concret §5).
//   · LE JOSAN-ASSISTENT, qui répond par un calcul et ouvre le geste
//     correspondant, dans les droits de la personne (concept concret §3).
//
//  UNE SEULE ÉCRITURE, POSÉE CHEZ CHACUN. Le chapitre du Kompass est le même
//  texte pour tous ; seule sa vue change, et elle vient de `KOMPASS_HEIMAT`
//  (lib/kompass.js), la table que l'hôte du Kompass lit lui-même. Une seconde
//  liste des vues d'accueil aurait divergé au premier changement.
// ============================================================
import { KOMPASS_HEIMAT } from "../../kompass.js";

/** Le chapitre du Kompass pour un profil ; `null` pour un profil sans Kompass.
 *
 *  11.11.2026 (audit, mesuré à l'écran) : depuis le 07.10 (SMART v2, lot B) le
 *  Kompass a quitté l'écran de métier ; il vit dans la LAGE, replié sous
 *  « Alle Aufgaben » (modules/smart/components/Lage.jsx). Le chapitre se jouait
 *  encore sur l'écran de métier : sept étapes sur sept ne montraient rien, chez
 *  dix profils. Il se joue maintenant là où le Kompass est : la Lage, et sa
 *  première étape l'ouvre. Seule la Geschäftsführung (et l'Administrator)
 *  garde le sien en tête de son cockpit, toujours visible. `KOMPASS_HEIMAT`
 *  dit encore QUI a un Kompass. */
export function kompassKapitel(profil) {
  const heimat = KOMPASS_HEIMAT[profil];
  if (!heimat) return null;
  const imCockpit = heimat === "gfcockpit";
  const lesen = [
    { id: "aufgabe", anker: "kompass-aufgabe", geste: "lesen",
      satz: "Eine Aufgabe nennt den Fall, die Baustelle, den Tag und die Person, um die es geht." },
    { id: "verantwortlich", anker: "kompass-aufgabe-verantwortlich", geste: "lesen",
      satz: "Jede Aufgabe hat einen Verantwortlichen. Fehlt er, steht das da, statt einer leeren Stelle." },
    { id: "frist", anker: "kompass-aufgabe-frist", geste: "lesen",
      satz: "Die Frist sagt, bis wann. Eine unbekannte Frist wird genannt, nicht erfunden." },
    { id: "abschluss", anker: "kompass-aufgabe-abschluss", geste: "lesen",
      satz: "Die Bedingung sagt, wann die Aufgabe von selbst verschwindet: wenn der Fakt gelöst ist, nie durch einen Klick." },
    { id: "oeffnen", anker: "kompass-aufgabe-oeffnen", geste: "lesen",
      satz: "„Öffnen“ bringt dich genau an die Stelle, an der du handeln kannst." },
  ];
  const anzahl = { id: "anzahl", anker: "kompass-anzahl", geste: "lesen",
    satz: "Die Zahl sagt, wie viele Aufgaben warten. „Nicht gemessen“ heißt: eine Quelle hat nicht geantwortet." };
  return Object.freeze({
    id: profil + "-kompass", profil, modul: "Kompass", ic: "🧭", sicht: imCockpit ? heimat : "lage", minuten: 2,
    titel: "Dein Kompass: was heute auf dich wartet",
    wozu: imCockpit
      ? "Der Kompass steht oben auf deinem ersten Bildschirm. Er zeigt nur, was eine Entscheidung von dir braucht, und wie es sich schließt."
      : "Der Kompass steht in deiner Lage unter „Alle Aufgaben“. Er zeigt nur, was eine Entscheidung von dir braucht, und wie es sich schließt.",
    schritte: imCockpit ? [
      { id: "kompass", anker: "kompass", geste: "lesen",
        satz: "Der Kompass ist dein Arbeitsvorrat. Er rechnet nichts selbst: er liest die eine Warteschlange der Entscheidungen." },
      anzahl, ...lesen,
    ] : [
      { id: "alle", anker: "start.alle.oeffnen", geste: "tippen",
        satz: "„Alle Aufgaben“ öffnet den Kompass, deinen Arbeitsvorrat. Er rechnet nichts selbst: er liest die eine Warteschlange der Entscheidungen.",
        beweis: { art: "anker_da", anker: "kompass-anzahl" } },
      anzahl, ...lesen,
    ],
    merke: [
      "Eine Aufgabe verschwindet, wenn ihr Fakt gelöst ist. Sie lässt sich verschieben, nicht wegklicken.",
      "Ein Aufschub trägt sein Datum, ein Nein seinen Grund. Ein Nein löscht keine Pflicht.",
    ],
    fehler: [
      "Einen leeren Kompass als „alles erledigt“ lesen, obwohl „nicht gemessen“ dasteht.",
    ],
  });
}

/** Le chapitre du Josan-Assistent, le même pour chaque profil du bureau. */
export function assistentKapitel(profil) {
  return Object.freeze({
    id: profil + "-assistent", profil, modul: "Josan-Assistent", ic: "💬", sicht: "assistent", minuten: 2,
    titel: "Den Josan-Assistent fragen",
    wozu: "Du fragst in deinen Worten. Die Antwort ist gerechnet, sie sagt, woher sie kommt, und sie öffnet den passenden Schritt.",
    schritte: [
      { id: "eingabe", anker: "assistent.eingabe", geste: "lesen",
        satz: "Hier fragst du, wie du sprichst: wer kann, was fehlt, was ist offen." },
      { id: "beispiel", anker: "assistent.beispiel", geste: "tippen",
        satz: "Die Beispiele zeigen, was der Assistent versteht. Ein Tipp stellt die Frage.",
        beweis: { art: "klick", anker: "assistent.beispiel" } },
      // 11.11.2026 (audit) : `assistent.ergebnis` n'est rendu que pour certaines réponses ; la phrase
      // calculée de la réponse (`assistent.satz`) l'est toujours.
      { id: "ergebnis", anker: "assistent.satz", geste: "lesen",
        satz: "Die Antwort ist gerechnet, nicht erfunden. Sie stützt sich nur auf das, was du sehen darfst." },
      { id: "quelle", anker: "assistent.quelle", geste: "lesen",
        satz: "Unter jeder Zahl steht, woher sie kommt. Eine nicht gelesene Quelle wird genannt." },
      { id: "gesten", anker: "assistent.gesten", geste: "lesen",
        satz: "Die Antwort öffnet den passenden Schritt, dort, wo du handelst. Der Assistent handelt nicht für dich." },
      { id: "rueckmeldung", anker: "assistent.rueckmeldung", geste: "lesen",
        satz: "„Hilfreich“ oder „nicht hilfreich“: deine Rückmeldung zeigt, wo eine Antwort besser werden muss." },
    ],
    merke: [
      "Was du nicht sehen darfst, sagt dir der Assistent auch nicht.",
      "Eine Antwort ist ein Vorschlag mit seinen Gründen. Entschieden wird an der Stelle, die sie öffnet.",
    ],
    fehler: [
      "Eine Antwort ohne Quelle weitergeben. Lies zuerst, worauf sie sich stützt.",
    ],
  });
}

/** Les chapitres communs d'un profil du bureau, dans l'ordre de sa journée. */
export function gemeinsameKapitel(profil) {
  return [kompassKapitel(profil), assistentKapitel(profil)].filter(Boolean);
}
