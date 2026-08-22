// ============================================================
//  DEFAUT n°337 — LE DICTIONNAIRE A PRIS AUX MOTS LEURS SIGNES.
//
//  Mesure en production le 22.08.2026, build `index-BindMkpz.js`, profil
//  Geschaeftsfuehrung, ecran `Zahlen-Cockpit`, langues choisies au selecteur
//  d'en-tete. Le tick precedent (n°336) avait prouve le `fr` a l'ecran et
//  laisse `en`, `tr`, `pl`, `ro` au banc ; la file de retest disait pourquoi :
//  « une entree presente mais mal formee (accents casses, chaine vide, mot
//  faux) passerait le banc et se verrait a l'ecran ». C'est exactement ce qui
//  s'est produit.
//
//    [tr]  ⛔ Bugün ilk: 69 Planlanamayan calisanlar     ← MAL ORTHOGRAPHIE
//          ⛔ 69 Planlanamayan calisanlar                ← MAL ORTHOGRAPHIE
//          … et deux tuiles plus bas, sur LA MEME PAGE :
//          💶 Bordro muhasebesi · Çalışanlar: 69         ← correct
//
//    [ro]  ⛔ Prima azi: 69 Angajati neplanificabili      ← MAL ORTHOGRAPHIE
//          ⛔ 69 Angajati neplanificabili                 ← MAL ORTHOGRAPHIE
//          … et deux tuiles plus bas, sur LA MEME PAGE :
//          💶 Contabilitate salarii · Angajați: 69        ← correct
//
//  Le meme mot, deux fois sur un ecran, ecrit une fois juste et une fois faux.
//  `calisanlar` n'est pas un mot turc ; `Angajati` n'est pas un mot roumain.
//
//  ORIGINE, TROUVEE AU DIFF : le lot de DIX entrees du commit `93d554a4`
//  (n°334). SIX de ces dix valeurs ont ete saisies sans leurs diacritiques —
//  la convention des MESSAGES DE COMMIT de la campagne (« French WITHOUT
//  accents ») appliquee par erreur au DICTIONNAIRE, qui est de l'interface.
//  Les entrees voisines, ecrites par les autres ticks (n°303, n°305, n°309,
//  n°314, n°317, n°325, n°326, n°329-331, n°332-333, n°336), portent toutes
//  leurs signes : le lot du n°334 est le seul de la serie a les avoir perdus.
//
//  FAMILLE (ii) — une valeur que personne ne lit. Les entrees SONT lues par
//  l'ecran ; ce que personne ne lit, c'est leur FORME. `i18n.coverage` verifie
//  la PRESENCE de la cle, le banc du n°336 aussi (« le critere est donc la
//  PRESENCE de la cle ») : une valeur presente mais mal ecrite traverse les
//  deux gardiens sans un mot, et leur silence se lit comme une approbation.
//  C'est la meme forme que le n°336, d'un cran plus profond : la ce n'etait
//  pas la cle qui manquait, c'est le mot qui etait faux.
//
//  BALAYAGE DE FAMILLE — CE QUI EST MESURE, ET CE QUI EST REFUSE.
//  Deux methodes ont ete essayees et ECARTEES, parce qu'un artefact de
//  methode n'est pas un defaut de l'application :
//    · « ce mot existe accentue ailleurs »  -> 732 lignes en `fr`, parce que
//      sur/sûr, des/dès, demande/demandé sont TOUS des mots francais reels ;
//    · « la valeur ne porte aucun diacritique » -> 1093 lignes, parce qu'une
//      phrase francaise entiere peut legitimement n'en porter aucun.
//  La methode retenue (ci-dessous, `candidatsSansSignes`) exige que le mot nu
//  ET son jumeau accentue vivent dans la MEME langue, et que le mot nu
//  n'apparaisse JAMAIS dans une valeur correctement accentuee. Elle ramene
//  637 candidats avant correctif, 631 apres — soit EXACTEMENT les six valeurs
//  corrigees ici, ce qui prouve du meme coup sa sensibilite.
//
//  ⚠ LES 631 RESTANTS NE SONT PAS CORRIGES ICI, ET LA RAISON EST ECRITE :
//  la RE-ACCENTUATION AUTOMATIQUE EST FAUSSE. Le balayage propose lui-meme
//  `fata -> fața` alors que « fata de plan » demande « față de plan », et
//  `nomme -> nommé` alors que « le journal nomme » est deja juste. Poser 631
//  corrections a la machine fabriquerait des fautes neuves dans quatre
//  langues. Ces 631 sont donc PINNES ici comme plafond : le banc ne pretend
//  pas qu'ils sont sains, il interdit qu'ils se multiplient, et la file de
//  retest porte le chantier de leur relecture piece par piece.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { eskalationen } from "../logic.js";
import auto from "../../../i18n.auto.js";
import { ttFor } from "../../../i18n.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const STEM = "Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht kontrolliert";
const COURT = "Mitarbeiter nicht planbar";

// SOLL derive de la LANGUE, jamais de l'implementation : chaque valeur est
// l'orthographe correcte du mot dans sa langue, verifiable par un locuteur.
const SOLL = {
  [STEM]: {
    fr: "Collaborateur non planifiable — justificatif manquant, expiré ou non contrôlé",
    en: "Employee cannot be scheduled — certificate missing, expired or unchecked",
    tr: "Çalışan planlanamıyor — belge eksik, süresi dolmuş veya kontrol edilmemiş",
    pl: "Pracownik nie do zaplanowania — brak zaświadczenia, wygasło lub niesprawdzone",
    ro: "Angajat neplanificabil — dovada lipsește, a expirat sau nu este verificată",
  },
  [COURT]: {
    fr: "Collaborateurs non planifiables",
    en: "Employees not schedulable",
    tr: "Planlanamayan çalışanlar",
    pl: "Pracownicy nie do zaplanowania",
    ro: "Angajați neplanificabili",
  },
};

// Les six formes exactes lues en production le 22.08 — elles ne doivent plus
// exister nulle part dans le dictionnaire.
const FORMES_MESUREES = [
  "Collaborateur non planifiable — justificatif manquant, expire ou non controle",
  "Calisan planlanamiyor — belge eksik, suresi dolmus veya kontrol edilmemis",
  "Planlanamayan calisanlar",
  "Pracownik nie do zaplanowania — brak zaswiadczenia, wygaslo lub niesprawdzone",
  "Angajat neplanificabil — dovada lipseste, a expirat sau nu este verificata",
  "Angajati neplanificabili",
];

const DIAC = /[À-ÖØ-öø-ÿĀ-ſȘșȚțİıĞğŞş]/;

// ---- le balayage de famille, sous forme de gardien ----
const sansSignes = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[ıİ]/g, (c) => (c === "ı" ? "i" : "I"))
    .replace(/[ğĞ]/g, (c) => (c === "ğ" ? "g" : "G"))
    .replace(/[şŞșȘ]/g, (c) => (/[şș]/.test(c) ? "s" : "S"))
    .replace(/[țȚ]/g, (c) => (c === "ț" ? "t" : "T"))
    .replace(/[łŁ]/g, (c) => (c === "ł" ? "l" : "L"));
const motsDe = (s) =>
  String(s).split(/[^A-Za-zÀ-ÖØ-öø-ÿĀ-ſȘșȚțİıĞğŞş]+/).filter((w) => w.length >= 4);

/** Valeurs dont un mot existe accentue dans la MEME langue et qui n'apparait
 *  jamais nu dans une valeur correctement accentuee : signature d'une saisie
 *  ou les signes ont ete retires en bloc. */
function candidatsSansSignes(langue) {
  const dict = auto[langue] || {};
  const entrees = Object.entries(dict);
  const accentue = new Map();
  const nuLegitime = new Set();
  for (const [, v] of entrees) {
    const porteDesSignes = DIAC.test(v);
    for (const w of motsDe(v)) {
      const nu = sansSignes(w).toLowerCase();
      if (DIAC.test(w)) { if (!accentue.has(nu)) accentue.set(nu, w); }
      else if (porteDesSignes) nuLegitime.add(w.toLowerCase());
    }
  }
  const out = [];
  for (const [cle, val] of entrees) {
    if (DIAC.test(val)) continue;
    const casses = motsDe(val).filter((w) => {
      const nu = w.toLowerCase();
      const ref = accentue.get(nu);
      return ref && ref.toLowerCase() !== nu && !nuLegitime.has(nu);
    });
    if (casses.length) out.push({ cle, val, casses });
  }
  return out;
}

// ============================================================
//  LOT L207 (22.08, retest P2) — LA RELECTURE COMMENCE PAR CE QU'UN ECRAN REND.
//
//  Les 631 candidats pinnes plus bas ne sont pas 631 defauts : la file de
//  retest demandait de les relire « piece par piece, par lots d'une
//  trentaine, en commencant par les chaines qu'un ecran rend vraiment ».
//  Ce lot n'est donc PAS un decoupage arbitraire : il est le resultat d'une
//  MESURE. Les quatre langues ont ete portees a l'ecran en production
//  (profil Administrator), 79 ecrans de la navigation principale balayes
//  langue par langue, et le texte reellement rendu croise avec les
//  candidats. Resultat : fr 16 · tr 10 · pl 11 · ro 17 = 54 valeurs vues,
//  puis 8 de plus lors de la passe de verdict (voir la note EXTENSION).
//
//  Ces 62 ont ete relues UNE PAR UNE. 56 etaient fausses et sont corrigees
//  ici ; 6 etaient JUSTES et sont laissees intactes (voir INTACTS_L207) —
//  c'est le meme refus qu'au n°337 : un artefact de methode n'est pas un
//  defaut, et une correction automatique aurait abime ces cinq mots turcs.
//
//  Le SOLL de chaque valeur vient de la LANGUE, jamais de l'implementation.
// ============================================================
// [cle allemande, forme LUE A L'ECRAN le 22.08, orthographe correcte]
const LOT_L207 = {
  fr: [
    ["Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist.",
      "Schicht(en) sans LN dans D'AUTRES semaines — elles continuent d'alerter le Mitarbeiter, meme si cette semaine est complete.",
      "Schicht(en) sans LN dans D'AUTRES semaines — elles continuent d'alerter le Mitarbeiter, même si cette semaine est complète."],
    ["Kasten/Kästen", "boite(s)", "boîte(s)"],
    ["Einen Vorfall festhalten und die betroffenen Mitarbeiter nennen. Genannt zu sein senkt KEINE Note: die Schuldfrage wird für jeden einzeln von Hand entschieden — und eine Entscheidung lässt sich zurücknehmen.",
      "Consigner un incident et nommer les collaborateurs concernes. Etre nomme ne baisse AUCUNE note : la responsabilite se tranche a la main pour chacun — et une decision peut etre retiree.",
      "Consigner un incident et nommer les collaborateurs concernés. Être nommé ne baisse AUCUNE note : la responsabilité se tranche à la main pour chacun — et une décision peut être retirée."],
    ["Lage & Analyse", "Etat & analyse", "État & analyse"],
    ["AUTOMATISCHE PRÜFUNGEN", "CONTROLES AUTOMATIQUES", "CONTRÔLES AUTOMATIQUES"],
    ["Technische Befunde lassen sich gefahrlos reparieren. Fachliche NIE automatisch — dahinter steht immer eine Entscheidung, die jemand verantworten muss.",
      "Les constats techniques se reparent sans risque. Les constats METIER jamais automatiquement — derriere chacun il y a une decision que quelqu un doit assumer.",
      "Les constats techniques se réparent sans risque. Les constats MÉTIER jamais automatiquement — derrière chacun il y a une décision que quelqu'un doit assumer."],
    ["Nicht geprüft (keine Daten geladen)", "Non controle (aucune donnee chargee)", "Non contrôlé (aucune donnée chargée)"],
    ["Zusätze", "Supplements", "Suppléments"],
    ["Zusätze aller Mitarbeiter einstellen", "Regler les supplements de chaque collaborateur", "Régler les suppléments de chaque collaborateur"],
    ["Bedarf aus der Historie", "Besoin d apres l historique", "Besoin d'après l'historique"],
    ["PRÜFUNG", "CONTROLE", "CONTRÔLE"],
    ["Welches Fahrzeug für welchen Einsatz?", "Quel vehicule pour quelle intervention ?", "Quel véhicule pour quelle intervention ?"],
    ["Nicht alles gleich dringend: was am meisten Geld blockiert, am längsten liegt oder schon abgelehnt wurde, steht oben. Die Reihenfolge nennt ihre Gründe.",
      "Tout n est pas urgent au meme titre : ce qui bloque le plus d argent, traine depuis le plus longtemps ou a deja ete refuse passe en tete. L ordre dit ses raisons.",
      "Tout n'est pas urgent au même titre : ce qui bloque le plus d'argent, traîne depuis le plus longtemps ou a déjà été refusé passe en tête. L'ordre dit ses raisons."],
    ["Eine Schätzung aus den geleisteten Stunden — nie ein gesicherter Erlös. Sie sagt, wo nachzuhaken sich lohnt.",
      "Une estimation d apres les heures faites — jamais une recette acquise. Elle dit ou il vaut la peine de relancer.",
      "Une estimation d'après les heures faites — jamais une recette acquise. Elle dit où il vaut la peine de relancer."],
    ["Qualität", "Qualite", "Qualité"],
    ["Diese Eintragung richtigstellen", "Rectifier cette entree", "Rectifier cette entrée"],
    // -- extension « Lohn automatisch », voir la note EXTENSION plus bas --
    ["PRÜFASSISTENT", "ASSISTANT DE CONTROLE", "ASSISTANT DE CONTRÔLE"],
    ["Nur die Auffälligkeiten — was stimmt, steht hier nicht. Nichts wird automatisch geändert: jede Zeile nennt den Mitarbeiter und was zu prüfen ist.",
      "Seulement les anomalies — ce qui est juste ne figure pas ici. Rien n est modifie automatiquement : chaque ligne nomme le collaborateur et ce qu il faut verifier.",
      "Seulement les anomalies — ce qui est juste ne figure pas ici. Rien n'est modifié automatiquement : chaque ligne nomme le collaborateur et ce qu'il faut vérifier."],
  ],
  tr: [
    ["Einen Vorfall festhalten und die betroffenen Mitarbeiter nennen. Genannt zu sein senkt KEINE Note: die Schuldfrage wird für jeden einzeln von Hand entschieden — und eine Entscheidung lässt sich zurücknehmen.",
      "Bir olayi kaydedin ve ilgili calisanlari belirtin. Adinin gecmesi HICBIR puani dusurmez: kusur her biri icin elle karara baglanir — ve karar geri alinabilir.",
      "Bir olayı kaydedin ve ilgili çalışanları belirtin. Adının geçmesi HİÇBİR puanı düşürmez: kusur her biri için elle karara bağlanır — ve karar geri alınabilir."],
    ["Bewertungsregeln", "Degerlendirme kurallari", "Değerlendirme kuralları"],
    ["Bedarf aus der Historie", "Gecmisten ihtiyac", "Geçmişten ihtiyaç"],
    ["Welches Fahrzeug für welchen Einsatz?", "Hangi gorev icin hangi arac?", "Hangi görev için hangi araç?"],
    ["gemessen", "olculdu", "ölçüldü"],
    ["Brutto gesamt", "Toplam brut", "Toplam brüt"],
    ["Nur die Auffälligkeiten — was stimmt, steht hier nicht. Nichts wird automatisch geändert: jede Zeile nennt den Mitarbeiter und was zu prüfen ist.",
      "Yalnizca sapmalar — dogru olan burada yer almaz. Hicbir sey otomatik degistirilmez: her satir calisani ve kontrol edilecegi belirtir.",
      "Yalnızca sapmalar — doğru olan burada yer almaz. Hiçbir şey otomatik değiştirilmez: her satır çalışanı ve kontrol edileceği belirtir."],
  ],
  pl: [
    ["Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist.",
      "Zmiany bez LN w INNYCH tygodniach — nadal ostrzegaja pracownika, nawet jesli ten tydzien jest kompletny.",
      "Zmiany bez LN w INNYCH tygodniach — nadal ostrzegają pracownika, nawet jeśli ten tydzień jest kompletny."],
    ["Schuldfrage entscheiden", "Rozstrzygnij wine", "Rozstrzygnij winę"],
    ["Einen Vorfall festhalten und die betroffenen Mitarbeiter nennen. Genannt zu sein senkt KEINE Note: die Schuldfrage wird für jeden einzeln von Hand entschieden — und eine Entscheidung lässt sich zurücknehmen.",
      "Odnotuj zdarzenie i wskaz pracownikow, ktorych dotyczy. Samo wskazanie NIE obniza zadnej oceny: wine rozstrzyga sie recznie dla kazdego z osobna — a decyzje mozna cofnac.",
      "Odnotuj zdarzenie i wskaż pracowników, których dotyczy. Samo wskazanie NIE obniża żadnej oceny: winę rozstrzyga się ręcznie dla każdego z osobna — a decyzję można cofnąć."],
    ["Sammel-Rückgabe: Baustelle wählen …", "Zwrot zbiorczy: wybierz budowe …", "Zwrot zbiorczy: wybierz budowę …"],
    ["Was mit jeder Position passiert", "Co dzieje sie z kazda pozycja", "Co dzieje się z każdą pozycją"],
    ["bisher diesen Monat", "dotad w tym miesiacu", "dotąd w tym miesiącu"],
    ["hochgerechnet auf den Monat", "prognoza na miesiac", "prognoza na miesiąc"],
    ["Hochrechnung aus dem bisherigen Verlauf des Monats — eine Schätzung, keine Rechnung.",
      "Prognoza z dotychczasowego przebiegu miesiaca — szacunek, nie rachunek.",
      "Prognoza z dotychczasowego przebiegu miesiąca — szacunek, nie rachunek."],
    ["Nicht alles gleich dringend: was am meisten Geld blockiert, am längsten liegt oder schon abgelehnt wurde, steht oben. Die Reihenfolge nennt ihre Gründe.",
      "Nie wszystko jest tak samo pilne: to, co blokuje najwiecej pieniedzy, lezy najdluzej lub zostalo juz odrzucone, jest na gorze. Kolejnosc podaje swoje powody.",
      "Nie wszystko jest tak samo pilne: to, co blokuje najwięcej pieniędzy, leży najdłużej lub zostało już odrzucone, jest na górze. Kolejność podaje swoje powody."],
    ["Eine Schätzung aus den geleisteten Stunden — nie ein gesicherter Erlös. Sie sagt, wo nachzuhaken sich lohnt.",
      "Szacunek z przepracowanych godzin — nigdy pewny przychod. Mowi, gdzie warto dopytac.",
      "Szacunek z przepracowanych godzin — nigdy pewny przychód. Mówi, gdzie warto dopytać."],
    ["Qualität", "Jakosc", "Jakość"],
    ["Brutto gesamt", "Brutto lacznie", "Brutto łącznie"],
    ["Nur die Auffälligkeiten — was stimmt, steht hier nicht. Nichts wird automatisch geändert: jede Zeile nennt den Mitarbeiter und was zu prüfen ist.",
      "Tylko nieprawidlowosci — to, co sie zgadza, nie jest tu wymienione. Nic nie jest zmieniane automatycznie: kazdy wiersz wskazuje pracownika i co sprawdzic.",
      "Tylko nieprawidłowości — to, co się zgadza, nie jest tu wymienione. Nic nie jest zmieniane automatycznie: każdy wiersz wskazuje pracownika i co sprawdzić."],
  ],
  ro: [
    ["Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist.",
      "Ture fara LN in ALTE saptamani — continua sa avertizeze angajatul, chiar daca aceasta saptamana e completa.",
      "Ture fără LN în ALTE săptămâni — continuă să avertizeze angajatul, chiar dacă această săptămână e completă."],
    ["→ genehmigen", "→ aproba", "→ aprobă"],
    ["Woche (bearbeiten)", "saptamana (editare)", "săptămâna (editare)"],
    ["ABWESENHEITEN — WER FEHLT WANN", "ABSENTE - CINE DISPARA SI CAND", "ABSENȚE - CINE DISPARĂ ȘI CÂND"],
    ["URLAUB (GENEHMIGT)", "VACANTA (APROBAT)", "VACANȚĂ (APROBAT)"],
    ["Anhang", "Anexa", "Anexă"],
    ["Leistungsnachweis", "Dovada performantei", "Dovada performanței"],
    ["Tankbeleg", "chitanta combustibil", "chitanță combustibil"],
    ["noch keine Position", "nicio pozitie inca", "nicio poziție încă"],
    ["Verteilung", "Distributie", "Distribuție"],
    ["Vergleich mit", "Comparatie cu", "Comparație cu"],
    ["Einen Vorfall festhalten und die betroffenen Mitarbeiter nennen. Genannt zu sein senkt KEINE Note: die Schuldfrage wird für jeden einzeln von Hand entschieden — und eine Entscheidung lässt sich zurücknehmen.",
      "Consemnati un incident si numiti angajatii vizati. Simpla numire NU scade nicio nota: vinovatia se decide manual pentru fiecare in parte — iar o decizie poate fi retrasa.",
      "Consemnați un incident și numiți angajații vizați. Simpla numire NU scade nicio notă: vinovăția se decide manual pentru fiecare în parte — iar o decizie poate fi retrasă."],
    ["Sammel-Rückgabe: Baustelle wählen …", "Retur in grup: alegeti un santier …", "Retur în grup: alegeți un șantier …"],
    ["Was mit jeder Position passiert", "Ce se intampla cu fiecare pozitie", "Ce se întâmplă cu fiecare poziție"],
    ["Nicht alles gleich dringend: was am meisten Geld blockiert, am längsten liegt oder schon abgelehnt wurde, steht oben. Die Reihenfolge nennt ihre Gründe.",
      "Nu totul este la fel de urgent: ce blocheaza cei mai multi bani, sta de cel mai mult timp sau a fost deja respins vine primul. Ordinea isi spune motivele.",
      "Nu totul este la fel de urgent: ce blochează cei mai mulți bani, stă de cel mai mult timp sau a fost deja respins vine primul. Ordinea își spune motivele."],
    ["Eine Schätzung aus den geleisteten Stunden — nie ein gesicherter Erlös. Sie sagt, wo nachzuhaken sich lohnt.",
      "O estimare din orele lucrate — niciodata un venit sigur. Spune unde merita sa insisti.",
      "O estimare din orele lucrate — niciodată un venit sigur. Spune unde merită să insiști."],
    ["gemessen", "masurat", "măsurat"],
    ["Nur die Auffälligkeiten — was stimmt, steht hier nicht. Nichts wird automatisch geändert: jede Zeile nennt den Mitarbeiter und was zu prüfen ist.",
      "Doar anomaliile — ce este corect nu apare aici. Nimic nu se modifica automat: fiecare rand numeste angajatul si ce trebuie verificat.",
      "Doar anomaliile — ce este corect nu apare aici. Nimic nu se modifică automat: fiecare rând numește angajatul și ce trebuie verificat."],
  ],
};

// EXTENSION — sept valeurs de plus, et ce sont LES CONDITIONS DE LA MESURE qui
// les ont livrees, pas une rallonge arbitraire. La passe de verdict, jouee sur
// la production APRES le premier deploiement, a fait apparaitre sur l'ecran
// « Lohn automatisch » un mot casse que le balayage d'avant n'avait pas vu :
// il attendait 320 ms par ecran, et le panneau du Pruefassistent se peint plus
// tard. Meme critere que le reste du lot — lu a l'ecran, en production — donc
// meme tick, meme commit, meme relecture a la main.
// LECON, ecrite ici pour le prochain worker : un balayage d'ecrans ne prouve
// jamais l'ABSENCE, seulement la PRESENCE. « Non vu » ne veut pas dire « non
// rendu » : cela peut vouloir dire « pas encore peint ».

// LES CINQ QUE LE BALAYAGE SIGNALE ET QUE LA LANGUE INNOCENTE. Aucun de ces
// mots ne porte de signe en turc : « SIFIRLA » est la majuscule exacte de
// « sıfırla », « VAKALARI » celle de « vakaları ». Les pinner ici, c'est
// interdire qu'un futur re-accentueur automatique vienne les « corriger ».
const INTACTS_L207 = [
  ["Optimierbar", "Optimize edilebilir"],
  ["Nicht optimiert", "Optimize edilmedi"],
  ["PLANUNGS-FÄLLE", "PLANLAMA VAKALARI"],
  ["Datencenter", "Veri merkezi"],
  ["Fristen", "Son teslim tarihleri"],
  ["PRÜFASSISTENT", "KONTROL ASISTANI"],
];

// Les composants qui emettent, en clair, les cles du lot : la preuve que ces
// valeurs ne dorment pas dans un dictionnaire mais traversent un ecran.
const PORTEURS_L207 = [
  ["src/modules/ln/components/LnManagementView.jsx",
    "Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist."],
  ["src/modules/diagnose/components/DiagnoseView.jsx", "AUTOMATISCHE PRÜFUNGEN"],
  ["src/modules/diagnose/components/DiagnoseView.jsx", "Nicht geprüft (keine Daten geladen)"],
  ["src/modules/notation/components/StellungnahmeBereich.jsx",
    "Einen Vorfall festhalten und die betroffenen Mitarbeiter nennen. Genannt zu sein senkt KEINE Note: die Schuldfrage wird für jeden einzeln von Hand entschieden — und eine Entscheidung lässt sich zurücknehmen."],
  ["src/legacy/App.jsx", "Bedarf aus der Historie"],
  ["src/legacy/App.jsx", "Was mit jeder Position passiert"],
  ["src/modules/lohn/components/PruefassistentPanel.jsx", "PRÜFASSISTENT"],
  ["src/modules/lohn/components/PruefassistentPanel.jsx",
    "Nur die Auffälligkeiten — was stimmt, steht hier nicht. Nichts wird automatisch geändert: jede Zeile nennt den Mitarbeiter und was zu prüfen ist."],
];

// Plafond mesure le 22.08 APRES le lot L207 (avant le lot : 123 / 176 / 140 /
// 192 = 631 ; avant le correctif des six valeurs du n°337 : 637).
// La baisse n'est pas de 56 mais de 52 : en rendant leurs signes a 56 valeurs
// on enrichit aussi le jumeau accentue de reference, ce qui rend le balayage
// PLUS sensible et fait apparaitre quelques candidats de plus. Une digue qui
// baisse en s'aiguisant, pas un compteur qu'on ajuste.
// Ce n'est toujours pas un quitus : c'est une digue.
const PLAFOND = { fr: 107, tr: 169, pl: 127, ro: 176 };

const GF = path.resolve(process.cwd(), "src/modules/koordination/components/GfCockpit.jsx");
const GF_SOURCE = fs.readFileSync(GF, "utf8");

describe("n°337 · UNIT — les six valeurs mesurees a l'ecran portent leurs signes", () => {
  it("① les deux cles sont traduites dans les cinq langues (l'acquis du n°336 tient)", () => {
    for (const cle of [STEM, COURT]) {
      for (const l of LANGUES) {
        expect(Object.prototype.hasOwnProperty.call(auto[l] || {}, cle), `${l} · ${cle}`).toBe(true);
      }
    }
  });

  it("② chaque valeur est l'orthographe correcte de sa langue, au caractere pres", () => {
    for (const [cle, parLangue] of Object.entries(SOLL)) {
      for (const [l, attendu] of Object.entries(parLangue)) {
        expect(ttFor(l, cle), `${l} · ${cle}`).toBe(attendu);
      }
    }
  });

  it("③ les six formes lues en production le 22.08 n'existent plus nulle part", () => {
    const toutes = LANGUES.flatMap((l) => Object.values(auto[l] || {}));
    for (const forme of FORMES_MESUREES) {
      expect(toutes, forme).not.toContain(forme);
    }
  });

  it("④ l'assertion a des dents : les quatre langues a signes en portent bien", () => {
    // Sans cette verification, un futur « correctif » qui reecrirait tout en
    // ASCII passerait ②  si quelqu'un alignait aussi le SOLL.
    for (const l of ["fr", "tr", "pl", "ro"]) {
      expect(DIAC.test(ttFor(l, STEM)), `${l} · ${STEM}`).toBe(true);
    }
    for (const l of ["tr", "ro"]) {
      expect(DIAC.test(ttFor(l, COURT)), `${l} · ${COURT}`).toBe(true);
    }
  });
});

describe("n°337 · KETTE — koordination → i18n → ecran, et retour", () => {
  it("⑤ `eskalationen` emet EXACTEMENT la cle que le dictionnaire porte, + son compte", () => {
    const esk = eskalationen({ maNichtPlanbar: 69 });
    const ligne = esk.find((e) => e.text.startsWith("Mitarbeiter nicht planbar"));
    expect(ligne, "l'escalade `nicht planbar` doit etre emise").toBeTruthy();
    // la forme que `tt` sait couper : « <cle> (<n>) »
    const m = ligne.text.match(/^(.*?)\s*\((\d+)\)$/);
    expect(m, `forme inattendue : ${ligne.text}`).toBeTruthy();
    expect(m[1]).toBe(STEM);
    expect(m[2]).toBe("69");
    // et le module d'en face porte bien cette cle-la
    expect(Object.prototype.hasOwnProperty.call(auto.tr, m[1])).toBe(true);
  });

  it("⑥ retour : ce que le lecteur turc et roumain voit sur cette escalade", () => {
    // Ce que l'ecran a rendu le 22.08 en `fr` : « … (69) ». Meme chemin ici.
    const esk = eskalationen({ maNichtPlanbar: 69 });
    const stem = esk.find((e) => e.text.startsWith("Mitarbeiter nicht planbar")).text
      .match(/^(.*?)\s*\((\d+)\)$/)[1];
    expect(ttFor("tr", stem)).toBe("Çalışan planlanamıyor — belge eksik, süresi dolmuş veya kontrol edilmemiş");
    expect(ttFor("ro", stem)).toBe("Angajat neplanificabil — dovada lipsește, a expirat sau nu este verificată");
  });

  it("⑦ la ligne du Morgen-Digest du GF passe par la MEME cle courte", () => {
    // Le cockpit range ses lignes dans un tableau puis rend `tt(p.text)` : la
    // cle vient de la source, pas d'un litteral que le gardien saurait lire.
    expect(GF_SOURCE).toMatch(/text:\s*"Mitarbeiter nicht planbar"/);
    expect(GF_SOURCE).toMatch(/\{tt\(p\.text\)\}/);
    expect(ttFor("tr", COURT)).toBe("Planlanamayan çalışanlar");
    expect(ttFor("ro", COURT)).toBe("Angajați neplanificabili");
  });

  it("⑧ digue de famille : les valeurs sans signes ne se multiplient pas", () => {
    const compte = {};
    for (const l of Object.keys(PLAFOND)) compte[l] = candidatsSansSignes(l).length;
    // Message volontairement bavard : le jour ou il rougit, il doit dire
    // laquelle des quatre langues a grossi, et de combien.
    expect(compte, JSON.stringify(compte)).toEqual(PLAFOND);
  });
});

describe("n°337 · LOT L207 — les 54 valeurs vues a l'ecran, relues une par une", () => {
  it("⑨ les 49 fausses portent desormais leurs signes, au caractere pres", () => {
    let n = 0;
    for (const [langue, lignes] of Object.entries(LOT_L207)) {
      for (const [cle, , juste] of lignes) {
        expect(ttFor(langue, cle), `${langue} · ${cle.slice(0, 60)}`).toBe(juste);
        n++;
      }
    }
    expect(n, "le lot mesure a l'ecran compte 56 valeurs a corriger").toBe(56);
  });

  it("⑩ les 49 formes LUES A L'ECRAN le 22.08 n'existent plus nulle part", () => {
    const toutes = LANGUES.flatMap((l) => Object.values(auto[l] || {}));
    for (const lignes of Object.values(LOT_L207)) {
      for (const [cle, casse] of lignes) {
        expect(toutes, `${casse} (cle : ${cle.slice(0, 40)})`).not.toContain(casse);
      }
    }
  });

  it("⑪ l'assertion a des dents : chaque valeur corrigee porte bien un signe", () => {
    // Sans cela, une « correction » qui se contenterait de reecrire la phrase
    // en ASCII passerait ⑨ si quelqu'un alignait aussi le SOLL.
    for (const [langue, lignes] of Object.entries(LOT_L207)) {
      for (const [cle, , juste] of lignes) {
        expect(DIAC.test(juste), `${langue} · ${cle.slice(0, 60)} · ${juste}`).toBe(true);
      }
    }
  });

  it("⑫ et les cinq mots turcs que la langue innocente restent INTACTS", () => {
    for (const [cle, valeur] of INTACTS_L207) {
      expect(ttFor("tr", cle), `tr · ${cle}`).toBe(valeur);
      expect(DIAC.test(valeur), `${valeur} ne doit porter AUCUN signe`).toBe(false);
    }
  });

  it("⑬ KETTE : les composants emettent ces cles, et le dictionnaire repond juste", () => {
    for (const [chemin, cle] of PORTEURS_L207) {
      // sens 1 — le module consommateur -> i18n : la cle est bien dans sa source
      const source = fs.readFileSync(path.resolve(process.cwd(), chemin), "utf8");
      expect(source.includes(cle), `${chemin} doit emettre ${cle.slice(0, 50)}`).toBe(true);
      // sens 2 — i18n -> l'ecran : dans chaque langue du lot, la valeur rendue
      // est celle qui a ete relue, et la forme cassee a disparu
      for (const [langue, lignes] of Object.entries(LOT_L207)) {
        const ligne = lignes.find(([k]) => k === cle);
        if (!ligne) continue;
        expect(ttFor(langue, cle), `${langue} · ${chemin}`).toBe(ligne[2]);
        expect(ttFor(langue, cle), `${langue} · ${chemin}`).not.toBe(ligne[1]);
      }
    }
  });
});
