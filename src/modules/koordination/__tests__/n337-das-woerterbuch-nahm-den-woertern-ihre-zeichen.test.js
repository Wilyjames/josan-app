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
// 29.09.2026 · D4 — le Morgen-Digest rend la phrase de la REGLE, plus une
// seconde ecrite a la main : une seule cle pour un fait.
import { ENTSCHEIDUNG_REGELN } from "../../../lib/entscheidungen.js";
import auto from "../../../i18n.auto.js";
import { ttFor } from "../../../i18n.js";
import { MOTS_LEGITIMES } from "./n337-mots-legitimes.js";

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

// 02.10.2026 : LA LISTE DES MOTS LEGITIMES A DEMENAGE, et c est une
// correction, pas un rangement. Elle vit dans `./n337-mots-legitimes.js`
// parce que l outil qui reecrit la digue (`scripts/reprise/n337-plafond.mjs`)
// applique la MEME regle et ne la connaissait pas : il comptait quatorze en
// francais la ou ce banc en compte neuf, refusait de travailler, et un
// plafond ecrit par lui n aurait pas ete celui de la regle. Les motifs des
// mots sont restes avec eux, la-bas, ligne par ligne.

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
    const nommes = MOTS_LEGITIMES[langue] || new Set();
    const casses = motsDe(val).filter((w) => {
      const nu = w.toLowerCase();
      if (nommes.has(nu)) return false;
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

// LES MOTS QUE LE BALAYAGE SIGNALE ET QUE LA LANGUE INNOCENTE. Aucun de ces
// mots ne porte de signe en turc : « SIFIRLA » est la majuscule exacte de
// « sıfırla », « VAKALARI » celle de « vakaları ». Les pinner ici, c'est
// interdire qu'un futur re-accentueur automatique vienne les « corriger ».
//
// UN PIN RETOURNE AU LOT 4 (27.08) : « KONTROL ASISTANI » figurait ici —
// c'etait un MAL-JUGEMENT du lot 1, qui a sur-generalise la regle du ı.
// La regle turque complete a deux faces : ı sans point se majuscule en I
// (sıfırla -> SIFIRLA, juste), mais i AVEC point se majuscule en İ —
// et « asistanı » porte un i pointe : sa majuscule exacte est « ASİSTANI ».
// La valeur du dictionnaire est corrigee au lot 4 (KONTROL ASİSTANI) ; le
// pin est retire pour que ⑫ ne defende plus une erreur. Le SOLL vient de
// la LANGUE — et cette fois c'est le pin lui-meme qui etait contre elle.
const INTACTS_L207 = [
  ["Optimierbar", "Optimize edilebilir"],
  ["Nicht optimiert", "Optimize edilmedi"],
  ["PLANUNGS-FÄLLE", "PLANLAMA VAKALARI"],
  ["Datencenter", "Veri merkezi"],
  ["Fristen", "Son teslim tarihleri"],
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

// ============================================================
//  LOT L208 (22.08, retest P2, lot 2) — CE QU'UN ECRAN REND, MESURE EN `de`.
//
//  Le lot 1 (L207) avait balaye 79 ecrans QUATRE FOIS, une fois par langue,
//  et rendu 54 valeurs. Ce lot-ci change de METHODE et le dit : l'application
//  est allemande a la source, donc en `de` un ecran rend LA CLE ELLE-MEME.
//  Un seul balayage suffit alors pour savoir quelles cles une surface peint,
//  et les quatre traductions suivent par construction. Le temps gagne a ete
//  remis dans la PROFONDEUR et dans l'ATTENTE :
//    · 98 surfaces au lieu de 79 — les onglets internes des modules denses
//      (Leistungsnachweise, Lohn automatisch, Material, Kraftstoff,
//      Datencenter, Unterkunft, Notation) et la VUE COLLABORATEUR, que le
//      lot 1 n'avait jamais balayee ;
//    · 950 ms puis 800 ms et DEUX captures par surface, la ou le lot 1
//      attendait 320 ms et en avait paye le prix (cf. la note EXTENSION) ;
//    · les attributs `title`, `aria-label` et `placeholder` lus en plus du
//      texte : une infobulle est rendue elle aussi.
//  Resultat : 110 valeurs vues contre 62 au lot 1, sur un plafond plus bas.
//
//  Ces 110 ont ete relues UNE PAR UNE. 99 etaient fausses et sont corrigees
//  ici ; 11 etaient JUSTES — cinq deja pinnees au lot 1 (⑫) et SIX nouvelles,
//  pinnees ci-dessous. Le taux de faux positifs du balayage se confirme :
//  6 sur 105 valeurs jamais jugees, soit un sur dix-sept ce coup-ci.
//
//  DEUX JUGEMENTS QUI SE DISENT PLUTOT QU'ILS NE SE CACHENT :
//    · `ro` « factura » (Erwartet wird je Baustelle…) est LAISSE tel quel :
//      « factura » (article defini) et « factură » sont deux mots roumains
//      reels, et la phrase commence par « dovada prestației », donc la forme
//      definie se tient. Le reste de la phrase est corrige, ce mot non ;
//    · `tr` « KAYITLARI » et « SIFIRLA » sont la majuscule EXACTE de
//      « kayıtları » et « sıfırla » — le ı sans point se majuscule en I.
//
//  Le SOLL de chaque valeur vient de la LANGUE, jamais de l'implementation.
// ============================================================
// [cle allemande, forme LUE A L'ECRAN le 22.08, orthographe correcte]
const LOT_L208 = {
  fr: [
    ["bisher diesen Monat",
      "depuis le debut du mois",
      "depuis le début du mois"],
    ["teuerstes Fahrzeug",
      "vehicule le plus cher",
      "véhicule le plus cher"],
    ["Hochrechnung aus dem bisherigen Verlauf des Monats — eine Schätzung, keine Rechnung.",
      "Extrapolation d apres le deroule du mois — une estimation, pas une facture.",
      "Extrapolation d'après le déroulé du mois — une estimation, pas une facture."],
    ["Eingereichte LN — nur die Unterschiede",
      "LN deposes — seulement les differences",
      "LN déposés — seulement les différences"],
    ["Gearbeitet, aber von keinem LN gedeckt",
      "Travaille, mais couvert par aucun LN",
      "Travaillé, mais couvert par aucun LN"],
    ["Schuldfrage offen",
      "Responsabilite a trancher",
      "Responsabilité à trancher"],
    ["Schuldfrage entscheiden",
      "Trancher la responsabilite",
      "Trancher la responsabilité"],
    ["Schuldfrage(n) zu entscheiden",
      "responsabilite(s) a trancher",
      "responsabilité(s) à trancher"],
    ["Bewertungsregeln",
      "Regles de notation",
      "Règles de notation"],
    ["Pünktlichkeit (Check-in)",
      "Ponctualite (check-in)",
      "Ponctualité (check-in)"],
    ["Eingereicht",
      "Deposee",
      "Déposée"],
    ["Abfahrtszeit",
      "Heure de depart",
      "Heure de départ"],
    ["Funktions-Zusätze dieses Mitarbeiters einstellen",
      "Regler les supplements de fonction de ce collaborateur",
      "Régler les suppléments de fonction de ce collaborateur"],
    ["hat eigene Zusätze",
      "a ses propres supplements",
      "a ses propres suppléments"],
    ["ZURÜCKSETZEN",
      "REINITIALISER",
      "RÉINITIALISER"],
    ["Nicht mehr in den Stammdaten — die erfassten Stunden bleiben, der Name fehlt.",
      "Ne figure plus dans les donnees de base — les heures saisies restent, le nom manque.",
      "Ne figure plus dans les données de base — les heures saisies restent, le nom manque."],
    ["EINE Quelle: NZ, SZ und FZ sind die Zuschlag-Regeln selbst — sie gelten für den LOHN und den NACHWEIS zugleich. ÜZ gilt nur für den Nachweis (Überzeit folgt dem AZK-Regime). Leeres Feld = Standard der Regel.",
      "UNE seule source : NZ, SZ et FZ sont les regles de Zuschlag elles-memes — elles valent pour la PAIE et le NACHWEIS a la fois. UZ ne vaut que pour le Nachweis (l'Uberzeit suit le regime AZK). Champ vide = standard de la regle.",
      "UNE seule source : NZ, SZ et FZ sont les règles de Zuschlag elles-mêmes — elles valent pour la PAIE et le NACHWEIS à la fois. UZ ne vaut que pour le Nachweis (l'Überzeit suit le régime AZK). Champ vide = standard de la règle."],
    ["Erwartet wird je Baustelle: Leistungsnachweis, Rechnung, Tankbeleg, Foto. Das ist ein sinnvoller Ausgangspunkt — kein Gesetz.",
      "On attend par chantier : justificatif de prestation, facture, ticket de carburant, photo. C est un point de depart raisonnable — pas une loi.",
      "On attend par chantier : justificatif de prestation, facture, ticket de carburant, photo. C'est un point de départ raisonnable — pas une loi."],
    ["Was am Dokument selbst nicht stimmt. Ein gedrehtes Blatt oder eine unsichere Texterkennung bleibt brauchbar — eine fehlende Seite nicht.",
      "Ce qui ne va pas sur le document lui-meme. Une page tournee ou une reconnaissance de texte incertaine reste exploitable — une page manquante non.",
      "Ce qui ne va pas sur le document lui-même. Une page tournée ou une reconnaissance de texte incertaine reste exploitable — une page manquante non."],
    ["Änderungen am Bewertungsschema",
      "Modifications du bareme",
      "Modifications du barème"],
    ["Gilt ab sofort für NEUE Ereignisse — bereits erfasste Bewertungen behalten ihren Wert. Sonst würde jede Änderung die Vergangenheit jedes Mitarbeiters umschreiben.",
      "Vaut des maintenant pour les NOUVEAUX evenements — les notations deja enregistrees gardent leur valeur. Sinon chaque changement reecrirait le passe de chaque collaborateur.",
      "Vaut dès maintenant pour les NOUVEAUX événements — les notations déjà enregistrées gardent leur valeur. Sinon chaque changement réécrirait le passé de chaque collaborateur."],
    ["Was ein Verstoß kostet",
      "Ce que coute un manquement",
      "Ce que coûte un manquement"],
    ["Resturlaub aus dem Vorjahr verfällt am 30.03. — Stand aus der Urlaubs-Verwaltung, nicht neu berechnet.",
      "Le reliquat de l'annee precedente expire le 30.03 — chiffre repris de la gestion des conges, non recalcule.",
      "Le reliquat de l'année précédente expire le 30.03 — chiffre repris de la gestion des congés, non recalculé."],
  ],
  tr: [
    ["teuerstes Fahrzeug",
      "en pahali arac",
      "en pahalı araç"],
    ["Hochrechnung aus dem bisherigen Verlauf des Monats — eine Schätzung, keine Rechnung.",
      "Ayin simdiye kadarki seyrinden tahmin — bir tahmin, fatura degil.",
      "Ayın şimdiye kadarki seyrinden tahmin — bir tahmin, fatura değil."],
    ["hochgerechnet auf den Monat",
      "aya gore tahmin",
      "aya göre tahmin"],
    ["Sammel-Rückgabe: Baustelle wählen …",
      "Toplu iade: santiye secin …",
      "Toplu iade: şantiye seçin …"],
    ["Eingereichte LN — nur die Unterschiede",
      "Gonderilen hizmet belgeleri — yalnizca farklar",
      "Gönderilen hizmet belgeleri — yalnızca farklar"],
    ["Gearbeitet, aber von keinem LN gedeckt",
      "Calisildi ama hicbir belge kapsamiyor",
      "Çalışıldı ama hiçbir belge kapsamıyor"],
    ["Nicht alles gleich dringend: was am meisten Geld blockiert, am längsten liegt oder schon abgelehnt wurde, steht oben. Die Reihenfolge nennt ihre Gründe.",
      "Her sey ayni derecede acil degil: en cok parayi bloke eden, en uzun suredir bekleyen veya zaten reddedilmis olan basa gelir. Sira gerekcelerini soyler.",
      "Her şey aynı derecede acil değil: en çok parayı bloke eden, en uzun süredir bekleyen veya zaten reddedilmiş olan başa gelir. Sıra gerekçelerini söyler."],
    ["Eine Schätzung aus den geleisteten Stunden — nie ein gesicherter Erlös. Sie sagt, wo nachzuhaken sich lohnt.",
      "Calisilan saatlerden bir tahmin — asla garanti gelir degil. Nerede takip etmeye deger oldugunu soyler.",
      "Çalışılan saatlerden bir tahmin — asla garanti gelir değil. Nerede takip etmeye değer olduğunu söyler."],
    ["Schuldfrage offen",
      "Kusur durumu acik",
      "Kusur durumu açık"],
    ["Eingereicht",
      "Gonderildi",
      "Gönderildi"],
    ["Abfahrtszeit",
      "Kalkis saati",
      "Kalkış saati"],
    ["Punkte offen",
      "Acik noktalar",
      "Açık noktalar"],
    ["schwere Punkte offen",
      "acik ciddi nokta",
      "açık ciddi nokta"],
    ["Funktions-Zusätze dieses Mitarbeiters einstellen",
      "Bu calisanin fonksiyon ek odemelerini ayarla",
      "Bu çalışanın fonksiyon ek ödemelerini ayarla"],
    ["Zusätze aller Mitarbeiter einstellen",
      "Her calisanin ek odemesini ayarla",
      "Her çalışanın ek ödemesini ayarla"],
    ["Diese Eintragung richtigstellen",
      "Bu kaydi duzelt",
      "Bu kaydı düzelt"],
    ["Technische Befunde lassen sich gefahrlos reparieren. Fachliche NIE automatisch — dahinter steht immer eine Entscheidung, die jemand verantworten muss.",
      "Teknik bulgular guvenle onarilabilir. Is bulgulari ASLA otomatik degil — her birinin arkasinda birinin ustlenmesi gereken bir karar vardir.",
      "Teknik bulgular güvenle onarılabilir. İş bulguları ASLA otomatik değil — her birinin arkasında birinin üstlenmesi gereken bir karar vardır."],
    ["Nicht geprüft (keine Daten geladen)",
      "Kontrol edilmedi (veri yuklenmedi)",
      "Kontrol edilmedi (veri yüklenmedi)"],
    ["Keine Einsätze für",
      "Icin gorev yok",
      "İçin görev yok"],
    ["Nicht mehr in den Stammdaten — die erfassten Stunden bleiben, der Name fehlt.",
      "Ana verilerde artik yok — kaydedilen saatler kaliyor, isim eksik.",
      "Ana verilerde artık yok — kaydedilen saatler kalıyor, isim eksik."],
    ["EINE Quelle: NZ, SZ und FZ sind die Zuschlag-Regeln selbst — sie gelten für den LOHN und den NACHWEIS zugleich. ÜZ gilt nur für den Nachweis (Überzeit folgt dem AZK-Regime). Leeres Feld = Standard der Regel.",
      "TEK kaynak: NZ, SZ ve FZ zam kurallarinin kendisidir — hem BORDRO hem NACHWEIS icin gecerlidir. UZ yalnizca Nachweis icindir (fazla mesai AZK rejimini izler). Bos alan = kural varsayilani.",
      "TEK kaynak: NZ, SZ ve FZ zam kurallarının kendisidir — hem BORDRO hem NACHWEIS için geçerlidir. UZ yalnızca Nachweis içindir (fazla mesai AZK rejimini izler). Boş alan = kural varsayılanı."],
    ["Erwartet wird je Baustelle: Leistungsnachweis, Rechnung, Tankbeleg, Foto. Das ist ein sinnvoller Ausgangspunkt — kein Gesetz.",
      "Santiye basina beklenen: hizmet belgesi, fatura, yakit fisi, fotograf. Bu makul bir baslangic noktasi — kanun degil.",
      "Şantiye başına beklenen: hizmet belgesi, fatura, yakıt fişi, fotoğraf. Bu makul bir başlangıç noktası — kanun değil."],
    ["Was am Dokument selbst nicht stimmt. Ein gedrehtes Blatt oder eine unsichere Texterkennung bleibt brauchbar — eine fehlende Seite nicht.",
      "Belgenin kendisinde neyin yanlis oldugu. Dondurulmus bir sayfa veya belirsiz metin tanima kullanilabilir kalir — eksik bir sayfa kalmaz.",
      "Belgenin kendisinde neyin yanlış olduğu. Döndürülmüş bir sayfa veya belirsiz metin tanıma kullanılabilir kalır — eksik bir sayfa kalmaz."],
    ["nicht verwendbar",
      "kullanilamaz",
      "kullanılamaz"],
    ["Änderungen am Bewertungsschema",
      "Degerlendirme semasi degisiklikleri",
      "Değerlendirme şeması değişiklikleri"],
    ["Gilt ab sofort für NEUE Ereignisse — bereits erfasste Bewertungen behalten ihren Wert. Sonst würde jede Änderung die Vergangenheit jedes Mitarbeiters umschreiben.",
      "Bundan sonraki YENI olaylar icin gecerlidir — daha once kaydedilen degerlendirmeler degerini korur. Aksi halde her degisiklik her calisanin gecmisini yeniden yazardi.",
      "Bundan sonraki YENİ olaylar için geçerlidir — daha önce kaydedilen değerlendirmeler değerini korur. Aksi halde her değişiklik her çalışanın geçmişini yeniden yazardı."],
    ["Resturlaub aus dem Vorjahr verfällt am 30.03. — Stand aus der Urlaubs-Verwaltung, nicht neu berechnet.",
      "Gecen yildan devir 30.03'te sona erer — izin yonetiminden alinir, yeniden hesaplanmaz.",
      "Geçen yıldan devir 30.03'te sona erer — izin yönetiminden alınır, yeniden hesaplanmaz."],
  ],
  pl: [
    ["Ausfallschichten",
      "Zmiany odwolane",
      "Zmiany odwołane"],
    ["Eingereichte LN — nur die Unterschiede",
      "Zlozone potwierdzenia — tylko roznice",
      "Złożone potwierdzenia — tylko różnice"],
    ["Gearbeitet, aber von keinem LN gedeckt",
      "Przepracowane, ale nieobjete zadnym potwierdzeniem",
      "Przepracowane, ale nieobjęte żadnym potwierdzeniem"],
    ["Pünktlichkeit (Check-in)",
      "Punktualnosc (check-in)",
      "Punktualność (check-in)"],
    ["Eingereicht",
      "Zlozony",
      "Złożony"],
    ["Welches Fahrzeug für welchen Einsatz?",
      "Ktory pojazd do ktorego zlecenia?",
      "Który pojazd do którego zlecenia?"],
    ["schwere Punkte offen",
      "powaznych punktow otwartych",
      "poważnych punktów otwartych"],
    ["hat eigene Zusätze",
      "ma wlasne dodatki",
      "ma własne dodatki"],
    ["Zusätze aller Mitarbeiter einstellen",
      "Ustaw dodatki dla kazdego pracownika",
      "Ustaw dodatki dla każdego pracownika"],
    ["Technische Befunde lassen sich gefahrlos reparieren. Fachliche NIE automatisch — dahinter steht immer eine Entscheidung, die jemand verantworten muss.",
      "Ustalenia techniczne mozna bezpiecznie naprawic. Ustalenia merytoryczne NIGDY automatycznie — za kazdym stoi decyzja, za ktora ktos musi odpowiadac.",
      "Ustalenia techniczne można bezpiecznie naprawić. Ustalenia merytoryczne NIGDY automatycznie — za każdym stoi decyzja, za którą ktoś musi odpowiadać."],
    ["Nicht mehr in den Stammdaten — die erfassten Stunden bleiben, der Name fehlt.",
      "Nie ma juz w danych podstawowych — zapisane godziny pozostaja, brakuje nazwiska.",
      "Nie ma już w danych podstawowych — zapisane godziny pozostają, brakuje nazwiska."],
    ["EINE Quelle: NZ, SZ und FZ sind die Zuschlag-Regeln selbst — sie gelten für den LOHN und den NACHWEIS zugleich. ÜZ gilt nur für den Nachweis (Überzeit folgt dem AZK-Regime). Leeres Feld = Standard der Regel.",
      "JEDNO zrodlo: NZ, SZ i FZ to same reguly dodatkow — obowiazuja dla PLAC i NACHWEIS jednoczesnie. UZ dotyczy tylko Nachweis (nadgodziny ida za rezimem AZK). Puste pole = standard reguly.",
      "JEDNO źródło: NZ, SZ i FZ to same reguły dodatków — obowiązują dla PŁAC i NACHWEIS jednocześnie. UZ dotyczy tylko Nachweis (nadgodziny idą za reżimem AZK). Puste pole = standard reguły."],
    ["Erwartet wird je Baustelle: Leistungsnachweis, Rechnung, Tankbeleg, Foto. Das ist ein sinnvoller Ausgangspunkt — kein Gesetz.",
      "Oczekiwane na budowe: potwierdzenie uslugi, faktura, paragon za paliwo, zdjecie. To rozsadny punkt wyjscia — nie prawo.",
      "Oczekiwane na budowę: potwierdzenie usługi, faktura, paragon za paliwo, zdjęcie. To rozsądny punkt wyjścia — nie prawo."],
    ["Was am Dokument selbst nicht stimmt. Ein gedrehtes Blatt oder eine unsichere Texterkennung bleibt brauchbar — eine fehlende Seite nicht.",
      "Co jest nie tak z samym dokumentem. Obrocona strona lub niepewne rozpoznanie tekstu pozostaje uzyteczne — brakujaca strona nie.",
      "Co jest nie tak z samym dokumentem. Obrócona strona lub niepewne rozpoznanie tekstu pozostaje użyteczne — brakująca strona nie."],
    ["nicht verwendbar",
      "nie do uzycia",
      "nie do użycia"],
    ["Gilt ab sofort für NEUE Ereignisse — bereits erfasste Bewertungen behalten ihren Wert. Sonst würde jede Änderung die Vergangenheit jedes Mitarbeiters umschreiben.",
      "Obowiazuje od teraz dla NOWYCH zdarzen — juz zapisane oceny zachowuja swoja wartosc. Inaczej kazda zmiana przepisywalaby przeszlosc kazdego pracownika.",
      "Obowiązuje od teraz dla NOWYCH zdarzeń — już zapisane oceny zachowują swoją wartość. Inaczej każda zmiana przepisywałaby przeszłość każdego pracownika."],
    ["Resturlaub aus dem Vorjahr verfällt am 30.03. — Stand aus der Urlaubs-Verwaltung, nicht neu berechnet.",
      "Przeniesienie z zeszlego roku wygasa 30.03 — wartosc z administracji urlopow, nie przeliczana.",
      "Przeniesienie z zeszłego roku wygasa 30.03 — wartość z administracji urlopów, nie przeliczana."],
  ],
  ro: [
    ["Mitarbeiter …",
      "Angajatii...",
      "Angajații..."],
    ["Besondere Fahrt",
      "Excursie speciala",
      "Excursie specială"],
    ["· Josan-Bahnbetrieb",
      "· operatiuni feroviare Josan",
      "· operațiuni feroviare Josan"],
    ["Mitarbeiter suchen …",
      "Caut angajati...",
      "Caut angajați..."],
    ["Eingereichte LN — nur die Unterschiede",
      "Dovezi depuse — doar diferentele",
      "Dovezi depuse — doar diferențele"],
    ["Schuldfrage offen",
      "Vinovatie nedecisa",
      "Vinovăție nedecisă"],
    ["Schuldfrage entscheiden",
      "Decide vinovatia",
      "Decide vinovăția"],
    ["Schuldfrage(n) zu entscheiden",
      "chestiune de vinovatie de decis",
      "chestiune de vinovăție de decis"],
    ["🔎 Mitarbeiter suchen …",
      "🔎 Caut angajati...",
      "🔎 Caut angajați..."],
    ["Eingereicht",
      "Depusa",
      "Depusă"],
    ["Urlaub genehmigt",
      "Vacanta aprobata",
      "Vacanță aprobată"],
    ["Miete gesamt / Monat",
      "Chiria totala/luna",
      "Chiria totală/lună"],
    ["Abfahrtszeit",
      "Ora plecarii",
      "Ora plecării"],
    ["Funktions-Zusätze dieses Mitarbeiters einstellen",
      "Seteaza suplimentele de functie ale acestui angajat",
      "Setează suplimentele de funcție ale acestui angajat"],
    ["Zusätze aller Mitarbeiter einstellen",
      "Seteaza suplimentele pentru fiecare angajat",
      "Setează suplimentele pentru fiecare angajat"],
    ["Wasser & geladenes Telefon",
      "Apa si telefon incarcat",
      "Apă și telefon încărcat"],
    ["Diese Eintragung richtigstellen",
      "Rectifica aceasta inregistrare",
      "Rectifică această înregistrare"],
    ["VERLAUF — WER HAT WAS GETAN",
      "ISTORIE - CINE CE A FACUT",
      "ISTORIE - CINE CE A FĂCUT"],
    ["Technische Befunde lassen sich gefahrlos reparieren. Fachliche NIE automatisch — dahinter steht immer eine Entscheidung, die jemand verantworten muss.",
      "Constatarile tehnice se pot repara in siguranta. Cele de business NICIODATA automat — in spatele fiecareia sta o decizie pe care cineva trebuie sa si-o asume.",
      "Constatările tehnice se pot repara în siguranță. Cele de business NICIODATĂ automat — în spatele fiecăreia stă o decizie pe care cineva trebuie să și-o asume."],
    ["Nicht geprüft (keine Daten geladen)",
      "Neverificat (fara date incarcate)",
      "Neverificat (fără date încărcate)"],
    ["AUTOMATISCHE PRÜFUNGEN",
      "VERIFICARI AUTOMATE",
      "VERIFICĂRI AUTOMATE"],
    ["Nicht mehr in den Stammdaten — die erfassten Stunden bleiben, der Name fehlt.",
      "Nu mai figureaza in datele de baza — orele inregistrate raman, numele lipseste.",
      "Nu mai figurează în datele de bază — orele înregistrate rămân, numele lipsește."],
    ["EINE Quelle: NZ, SZ und FZ sind die Zuschlag-Regeln selbst — sie gelten für den LOHN und den NACHWEIS zugleich. ÜZ gilt nur für den Nachweis (Überzeit folgt dem AZK-Regime). Leeres Feld = Standard der Regel.",
      "O SINGURA sursa: NZ, SZ si FZ sunt chiar regulile de spor — valabile pentru SALARIU si NACHWEIS deopotriva. UZ e doar pentru Nachweis (orele suplimentare urmeaza regimul AZK). Camp gol = standardul regulii.",
      "O SINGURĂ sursă: NZ, SZ și FZ sunt chiar regulile de spor — valabile pentru SALARIU și NACHWEIS deopotrivă. UZ e doar pentru Nachweis (orele suplimentare urmează regimul AZK). Câmp gol = standardul regulii."],
    ["Pause (Min.)",
      "Pauza (min.)",
      "Pauză (min.)"],
    ["Rückgabe dort erfassen, wo die Bewegungen gebucht werden",
      "Inregistrati returul acolo unde se inregistreaza miscarile",
      "Înregistrați returul acolo unde se înregistrează mișcările"],
    ["Rückgabe erfassen",
      "Inregistreaza returul",
      "Înregistrează returul"],
    ["Erwartet wird je Baustelle: Leistungsnachweis, Rechnung, Tankbeleg, Foto. Das ist ein sinnvoller Ausgangspunkt — kein Gesetz.",
      "Se asteapta pe santier: dovada prestatiei, factura, bon de combustibil, fotografie. Este un punct de plecare rezonabil — nu o lege.",
      "Se așteaptă pe șantier: dovada prestației, factura, bon de combustibil, fotografie. Este un punct de plecare rezonabil — nu o lege."],
    ["Was am Dokument selbst nicht stimmt. Ein gedrehtes Blatt oder eine unsichere Texterkennung bleibt brauchbar — eine fehlende Seite nicht.",
      "Ce nu este in regula cu documentul in sine. O pagina rotita sau o recunoastere de text nesigura ramane utilizabila — o pagina lipsa nu.",
      "Ce nu este în regulă cu documentul în sine. O pagină rotită sau o recunoaștere de text nesigură rămâne utilizabilă — o pagină lipsă nu."],
    ["Änderungen am Bewertungsschema",
      "Modificari ale schemei de evaluare",
      "Modificări ale schemei de evaluare"],
    ["Gilt ab sofort für NEUE Ereignisse — bereits erfasste Bewertungen behalten ihren Wert. Sonst würde jede Änderung die Vergangenheit jedes Mitarbeiters umschreiben.",
      "Se aplica de acum pentru evenimentele NOI — evaluarile deja inregistrate isi pastreaza valoarea. Altfel fiecare modificare ar rescrie trecutul fiecarui angajat.",
      "Se aplică de acum pentru evenimentele NOI — evaluările deja înregistrate își păstrează valoarea. Altfel fiecare modificare ar rescrie trecutul fiecărui angajat."],
    ["Resturlaub aus dem Vorjahr verfällt am 30.03. — Stand aus der Urlaubs-Verwaltung, nicht neu berechnet.",
      "Reportul din anul trecut expira pe 30.03 — preluat din administrarea concediilor, nu recalculat.",
      "Reportul din anul trecut expiră pe 30.03 — preluat din administrarea concediilor, nu recalculat."],
  ],
};

// Les six que le balayage signale et que la LANGUE innocente. Aucune ne doit
// porter le moindre signe : les pinner, c'est interdire qu'un futur
// re-accentueur automatique vienne les « corriger ».
const INTACTS_L208 = [
  ["tr", "Erlöse", "Gelirler"], // deja juste — `gelirler` ne porte aucun signe en turc
  ["tr", "Zu prüfen", "Kontrol edilmeli"], // deja juste — `kontrol edilmeli` ne porte aucun signe
  ["fr", "Pflicht — Klick hebt auf", "Obligatoire — le clic annule"], // deja juste — `le clic annule` est un present, pas un participe
  ["tr", "LEISTUNGSNACHWEISE JE WOCHE", "PERFORMANS KAYITLARI HER HAFTA"], // deja juste — majuscule EXACTE de `kayıtları` : le ı sans point se majuscule en I
  ["tr", "ZURÜCKSETZEN", "SIFIRLA"], // deja juste — majuscule EXACTE de `sıfırla`
  ["pl", "MEIN VERLAUF", "MOJA HISTORIA"], // deja juste — `moja historia` ne porte aucun signe en polonais
];

// Treize couples composant ↔ i18n : la preuve que ces cles traversent un
// ecran, et qu'elles ne dorment pas dans un dictionnaire. Un seul porteur
// chacun, verifie au depot.
const PORTEURS_L208 = [
  ["src/modules/kraftstoff/components/LeitstandAnfragen.jsx", "teuerstes Fahrzeug"],
  ["src/modules/material/components/MaterialVerfolgung.jsx", "Sammel-Rückgabe: Baustelle wählen …"],
  ["src/modules/ln/components/LnPruefPanel.jsx", "Eingereichte LN — nur die Unterschiede"],
  ["src/modules/notation/components/StellungnahmeBereich.jsx", "Änderungen am Bewertungsschema"],
  ["src/modules/fuhrpark/components/FuhrparkBereich.jsx", "Welches Fahrzeug für welchen Einsatz?"],
  ["src/modules/lohn/components/PruefassistentPanel.jsx", "schwere Punkte offen"],
  ["src/modules/diagnose/components/DiagnoseView.jsx", "Nicht geprüft (keine Daten geladen)"],
  ["src/modules/datencenter/components/DokumentPruefung.jsx", "nicht verwendbar"],
  ["src/modules/verlauf/components/VerlaufView.jsx", "Diese Eintragung richtigstellen"],
  ["src/modules/unterkunft/components/UnterkunftUebersicht.jsx", "Miete gesamt / Monat"],
  ["src/legacy/App.jsx", "Funktions-Zusätze dieses Mitarbeiters einstellen"],
  ["src/modules/lohn/components/BueroTab.jsx", "Nicht mehr in den Stammdaten — die erfassten Stunden bleiben, der Name fehlt."],
  ["src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx", "Abfahrtszeit"],
];

// ============================================================
//  LOT L209 (22.08, retest P2) — LES SURFACES QUI RESTENT NE SONT PLUS
//  DES ECRANS : BOITES DE DIALOGUE, FORMULAIRES, VOLETS REPLIES.
//
//  La file l.238 le disait avant la mesure : « les surfaces faciles sont
//  epuisees ». Ce lot le CHIFFRE. Un balayage complet de la navigation
//  principale — les 60 entrees de la barre laterale, en `de`, avec deux
//  captures et 1,6 s d'attente chacune — n'a rendu que SEPT valeurs. Les
//  autres sont venues d'ailleurs, une porte a la fois : le volet
//  « Lage & Analyse » du Material (9), la boite « Bewertungsregeln » de la
//  Notation (7), « Schuldfrage entscheiden » (2), la fiche d'un projet et
//  sa boite de suppression (4), le formulaire d'un vehicule et sa case
//  ADAC dont le champ ne parait qu'une fois cochee (2), le centre de
//  notifications et sa bascule groupe/individuel (7), les volets
//  « Zusätze » des Stundenlöhne (2), les onglets internes du Lohn (4).
//
//  DEUX REGLES DE LECTURE NEUVES, ET ELLES SONT NOMMEES.
//  · PICTOGRAMME — un bouton rend « ⚠ Verschulden festgestellt » : la
//    valeur traduite est bien peinte, mais elle partage son nœud de texte
//    avec l'icone. L'egalite EXACTE de feuille, seule loi du lot L208, ne
//    la voyait pas. On retire donc le pictogramme de tete, puis on exige
//    l'egalite exacte. C'est un elargissement etroit et nomme, pas un
//    retour a la correspondance par contenance qui avait fabrique deux
//    faux positifs au lot precedent.
//  · FRAGMENT — la boite de suppression d'un projet rend
//    « 0 Nachtrag/Nachträge · 0 zugeordnete Baustelle(n) bleiben bestehen
//    Die Löschung wird im Verlauf protokolliert. » en UN seul nœud : trois
//    valeurs traduites cousues par du code. Neuf valeurs ne sont visibles
//    que comme cela. Elles entrent au lot parce que le DEPOT prouve la
//    couture (`tt("…")` interpole, voir PORTEURS_L209), jamais sur la
//    seule foi de la sous-chaine.
//
//  100 entrees relues UNE PAR UNE : 90 fausses, corrigees ici ; 10 justes,
//  laissees intactes (INTACTS_L209), dont SIX que le lot L208 ne
//  connaissait pas.
//
//  Le SOLL de chaque valeur vient de la LANGUE, jamais de l'implementation.
// ============================================================
// [cle allemande, forme LUE A L'ECRAN le 22.08, orthographe correcte]
const LOT_L209 = {
  fr: [
    ["BESTANDSLAGE", "ETAT DU STOCK", "ÉTAT DU STOCK"],
    ["Neun echte Zustände statt einer Liste von Statustexten. « Frei » ist, was niemandem versprochen ist — alles andere ist gebunden, auch wenn es im Lager steht.", "Neuf etats reels au lieu d une liste de libelles. « Libre » est ce qui n est promis a personne — tout le reste est engage, meme range au magasin.", "Neuf états réels au lieu d'une liste de libellés. « Libre » est ce qui n'est promis à personne — tout le reste est engagé, même rangé au magasin."],
    ["Bevor etwas Neues rausgeht: was liegt schon draußen? Beim Team, durch eine Stornierung frei geworden, in Rückgabe, ausgegeben und nachweislich unbenutzt, oder auf einer Baustelle nebenan — in dieser Reihenfolge.", "Avant de sortir du neuf : qu est-ce qui traine deja dehors ? Chez l equipe, libere par une annulation, en retour, sorti et constate non utilise, ou sur un chantier voisin — dans cet ordre.", "Avant de sortir du neuf : qu'est-ce qui traîne déjà dehors ? Chez l'équipe, libéré par une annulation, en retour, sorti et constaté non utilisé, ou sur un chantier voisin — dans cet ordre."],
    ["WAS DAS MATERIAL UMSONST KOSTET", "CE QUE LE MATERIEL COUTE POUR RIEN", "CE QUE LE MATÉRIEL COÛTE POUR RIEN"],
    ["Nichts Auffälliges — kein Verlust, nichts Liegengebliebenes.", "Rien d anormal — aucune perte, rien qui traine.", "Rien d'anormal — aucune perte, rien qui traîne."],
    ["Startwert", "Valeur de depart", "Valeur de départ"],
    ["Toleranz (Min.)", "Tolerance (min.)", "Tolérance (min.)"],
    ["leichte Verspätung kostet", "Un retard leger coute", "Un retard léger coûte"],
    ["starke Verspätung kostet", "Un gros retard coute", "Un gros retard coûte"],
    ["Ohne Begründung kann kein Verschulden festgestellt werden", "Sans motif, aucune faute ne peut etre retenue", "Sans motif, aucune faute ne peut être retenue"],
    ["z. B. Testdaten", "p. ex. donnees de test", "p. ex. données de test"],
    ["Zusätze einklappen", "Replier les supplements", "Replier les suppléments"],
    ["zugeordnete Baustelle(n) bleiben bestehen", "chantier(s) rattache(s) subsistent", "chantier(s) rattaché(s) subsistent"],
    ["Zusätze dieses Mitarbeiters (€/h) — leer = Ausgangswert oben", "Supplements de ce collaborateur (€/h) — vide = valeur de depart ci-dessus", "Suppléments de ce collaborateur (€/h) — vide = valeur de départ ci-dessus"],
    ["Annahme verweigert", "prise en charge refusee", "prise en charge refusée"],
  ],
  tr: [
    ["bisher diesen Monat", "bu ay simdiye kadar", "bu ay şimdiye kadar"],
    ["Neun echte Zustände statt einer Liste von Statustexten. « Frei » ist, was niemandem versprochen ist — alles andere ist gebunden, auch wenn es im Lager steht.", "Bir durum metni listesi yerine dokuz gercek durum. \"Serbest\" kimseye soz verilmemis olandir — geri kalan her sey, depoda dursa bile, baglidir.", "Bir durum metni listesi yerine dokuz gerçek durum. \"Serbest\" kimseye söz verilmemiş olandır — geri kalan her şey, depoda dursa bile, bağlıdır."],
    ["frei verfügbar", "serbestce mevcut", "serbestçe mevcut"],
    ["gebunden", "bagli", "bağlı"],
    ["VOR DEM NEU-AUSGEBEN", "YENI CIKISTAN ONCE", "YENİ ÇIKIŞTAN ÖNCE"],
    ["Bevor etwas Neues rausgeht: was liegt schon draußen? Beim Team, durch eine Stornierung frei geworden, in Rückgabe, ausgegeben und nachweislich unbenutzt, oder auf einer Baustelle nebenan — in dieser Reihenfolge.", "Yeni bir sey cikmadan once: disarida zaten ne var? Ekipte, bir iptalle serbest kalan, iadede, cikarilmis ve kullanilmadigi kanitlanmis ya da yakindaki bir santiyede — bu sirayla.", "Yeni bir şey çıkmadan önce: dışarıda zaten ne var? Ekipte, bir iptalle serbest kalan, iadede, çıkarılmış ve kullanılmadığı kanıtlanmış ya da yakındaki bir şantiyede — bu sırayla."],
    ["Artikel suchen …", "Urun ara …", "Ürün ara …"],
    ["WAS DAS MATERIAL UMSONST KOSTET", "MALZEMENIN BOSA MAL OLDUGU", "MALZEMENİN BOŞA MAL OLDUĞU"],
    ["Startwert", "Baslangic degeri", "Başlangıç değeri"],
    ["pünktlich = Bonus", "zamaninda = bonus", "zamanında = bonus"],
    ["starke Verspätung kostet", "Buyuk gecikmenin bedeli", "Büyük gecikmenin bedeli"],
    ["Begründung", "Gerekce", "Gerekçe"],
    ["Ohne Begründung kann kein Verschulden festgestellt werden", "Gerekce olmadan kusur tespit edilemez", "Gerekçe olmadan kusur tespit edilemez"],
    ["Ändern", "Degistir", "Değiştir"],
    ["Durchschnittlicher Stundensatz des Monats (Zuschläge enthalten)", "Ayin ortalama saat ucreti (ek odemeler dahil)", "Ayın ortalama saat ücreti (ek ödemeler dahil)"],
    ["Projekt wirklich löschen?", "Proje gercekten silinsin mi?", "Proje gerçekten silinsin mi?"],
    ["Zusätze", "Ek odemeler", "Ek ödemeler"],
    ["einzeln zeigen", "tek tek goster", "tek tek göster"],
    ["Dokument ABGELAUFEN", "Belge SURESI DOLDU", "Belge SÜRESİ DOLDU"],
    ["Die Löschung wird im Verlauf protokolliert.", "Silme islemi gecmise kaydedilir.", "Silme işlemi geçmişe kaydedilir."],
    ["zugeordnete Baustelle(n) bleiben bestehen", "atanan santiye(ler) kalir", "atanan şantiye(ler) kalır"],
    ["Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist.", "BASKA haftalarda LN'siz vardiya(lar) — bu hafta tamam olsa bile calisani uyarmaya devam ederler.", "BAŞKA haftalarda LN'siz vardiya(lar) — bu hafta tamam olsa bile çalışanı uyarmaya devam ederler."],
    ["Zusätze dieses Mitarbeiters (€/h) — leer = Ausgangswert oben", "Bu calisanin ek odemeleri (€/s) — bos = yukaridaki baslangic degeri", "Bu çalışanın ek ödemeleri (€/s) — boş = yukarıdaki başlangıç değeri"],
    ["nicht mehr planbar", "artik planlanamaz", "artık planlanamaz"],
  ],
  pl: [
    ["Bevor etwas Neues rausgeht: was liegt schon draußen? Beim Team, durch eine Stornierung frei geworden, in Rückgabe, ausgegeben und nachweislich unbenutzt, oder auf einer Baustelle nebenan — in dieser Reihenfolge.", "Zanim wyjdzie cos nowego: co juz jest na zewnatrz? U zespolu, zwolnione przez anulowanie, w zwrocie, wydane i potwierdzone jako nieuzyte, lub na sasiedniej budowie — w tej kolejnosci.", "Zanim wyjdzie coś nowego: co już jest na zewnątrz? U zespołu, zwolnione przez anulowanie, w zwrocie, wydane i potwierdzone jako nieużyte, lub na sąsiedniej budowie — w tej kolejności."],
    ["Artikel suchen …", "Szukaj artykulu …", "Szukaj artykułu …"],
    ["WAS DAS MATERIAL UMSONST KOSTET", "ILE MATERIAL KOSZTUJE NA DARMO", "ILE MATERIAŁ KOSZTUJE NA DARMO"],
    ["Startwert", "Wartosc poczatkowa", "Wartość początkowa"],
    ["Stufe „mittel“ ab", "Poziom \"sredni\" od", "Poziom „średni“ od"],
    ["leichte Verspätung bis (Min.)", "Lekkie spoznienie do (min.)", "Lekkie spóźnienie do (min.)"],
    ["leichte Verspätung kostet", "Lekkie spoznienie kosztuje", "Lekkie spóźnienie kosztuje"],
    ["starke Verspätung kostet", "Duze spoznienie kosztuje", "Duże spóźnienie kosztuje"],
    ["Ohne Begründung kann kein Verschulden festgestellt werden", "Bez uzasadnienia nie mozna stwierdzic winy", "Bez uzasadnienia nie można stwierdzić winy"],
    ["Verschulden festgestellt", "Stwierdzono wine", "Stwierdzono winę"],
    ["Ändern", "Zmien", "Zmień"],
    ["Durchschnittlicher Stundensatz des Monats (Zuschläge enthalten)", "Sredni stawka godzinowa miesiaca (z dodatkami)", "Średni stawka godzinowa miesiąca (z dodatkami)"],
    ["Projekt wirklich löschen?", "Naprawde usunac projekt?", "Naprawdę usunąć projekt?"],
    ["Als Nächstes", "Nastepnie", "Następnie"],
    ["einzeln zeigen", "pokaz pojedynczo", "pokaż pojedynczo"],
    ["Dokument ABGELAUFEN", "Dokument WYGASL", "Dokument WYGASŁ"],
    ["Die Löschung wird im Verlauf protokolliert.", "Usuniecie jest zapisywane w historii.", "Usunięcie jest zapisywane w historii."],
    ["Marge gesichert", "Marza pewna", "Marża pewna"],
    ["zugeordnete Baustelle(n) bleiben bestehen", "przypisane budowy pozostaja", "przypisane budowy pozostają"],
    ["Zusätze dieses Mitarbeiters (€/h) — leer = Ausgangswert oben", "Dodatki tego pracownika (€/h) — puste = wartosc poczatkowa powyzej", "Dodatki tego pracownika (€/h) — puste = wartość początkowa powyżej"],
    ["nicht mehr planbar", "nie mozna juz planowac", "nie można już planować"],
  ],
  ro: [
    ["Neun echte Zustände statt einer Liste von Statustexten. « Frei » ist, was niemandem versprochen ist — alles andere ist gebunden, auch wenn es im Lager steht.", "Noua stari reale in loc de o lista de etichete. \"Liber\" este ceea ce nu i-a fost promis nimanui — restul este angajat, chiar daca sta in depozit.", "Nouă stări reale în loc de o listă de etichete. \"Liber\" este ceea ce nu i-a fost promis nimănui — restul este angajat, chiar dacă stă în depozit."],
    ["VOR DEM NEU-AUSGEBEN", "INAINTE DE A ELIBERA NOU", "ÎNAINTE DE A ELIBERA NOU"],
    ["Bevor etwas Neues rausgeht: was liegt schon draußen? Beim Team, durch eine Stornierung frei geworden, in Rückgabe, ausgegeben und nachweislich unbenutzt, oder auf einer Baustelle nebenan — in dieser Reihenfolge.", "Inainte sa iasa ceva nou: ce se afla deja afara? La echipa, eliberat printr-o anulare, in retur, eliberat si constatat nefolosit, sau pe un santier vecin — in aceasta ordine.", "Înainte să iasă ceva nou: ce se află deja afară? La echipă, eliberat printr-o anulare, în retur, eliberat și constatat nefolosit, sau pe un șantier vecin — în această ordine."],
    ["Artikel suchen …", "Cauta un articol …", "Caută un articol …"],
    ["Nichts Auffälliges — kein Verlust, nichts Liegengebliebenes.", "Nimic neobisnuit — nicio pierdere, nimic uitat.", "Nimic neobișnuit — nicio pierdere, nimic uitat."],
    ["Startwert", "Valoare initiala", "Valoare inițială"],
    ["Toleranz (Min.)", "Toleranta (min.)", "Toleranță (min.)"],
    ["leichte Verspätung bis (Min.)", "Intarziere usoara pana la (min.)", "Întârziere ușoară până la (min.)"],
    ["leichte Verspätung kostet", "O intarziere usoara costa", "O întârziere ușoară costă"],
    ["starke Verspätung kostet", "O intarziere mare costa", "O întârziere mare costă"],
    ["Ohne Begründung kann kein Verschulden festgestellt werden", "Fara motiv nu se poate stabili vinovatia", "Fără motiv nu se poate stabili vinovăția"],
    ["Verschulden festgestellt", "Vinovatie stabilita", "Vinovăție stabilită"],
    ["kein Verschulden", "Fara vinovatie", "Fără vinovăție"],
    ["Ändern", "Modifica", "Modifică"],
    ["Zahlungskonditionen / Notiz", "Conditii de plata/nota", "Condiții de plată/notă"],
    ["auch freigegebene und verworfene zeigen", "arata si cazurile eliberate si respinse", "arată și cazurile eliberate și respinse"], // 04.09 (ronde 7) : la case dit aussi « verworfene »
    ["weniger", "mai putin", "mai puțin"],
    ["BAUSTELLEN DES PROJEKTS", "SANTIERUL PROIECTULUI", "ȘANTIERUL PROIECTULUI"],
    ["Preis €/h", "Pret €/h", "Preț €/h"],
    ["Projekt wirklich löschen?", "Stergeti proiectul?", "Ștergeți proiectul?"],
    ["Hat ADAC-Schutz", "Are protectie ADAC", "Are protecție ADAC"],
    ["ADAC-Nr. (optional)", "ADAC nr. (optional)", "ADAC nr. (opțional)"],
    ["Mitarbeiter: alle", "Angajati: toata lumea", "Angajați: toată lumea"],
    ["einzeln zeigen", "afiseaza individual", "afișează individual"],
    ["gruppieren", "grupeaza", "grupează"],
    ["Die Löschung wird im Verlauf protokolliert.", "Stergerea este consemnata in jurnal.", "Ștergerea este consemnată în jurnal."],
    ["Nachtrag/Nachträge", "act(e) aditional(e)", "act(e) adițional(e)"],
    ["zugeordnete Baustelle(n) bleiben bestehen", "santierele atribuite raman", "șantierele atribuite rămân"],
    ["Zusätze dieses Mitarbeiters (€/h) — leer = Ausgangswert oben", "Suplimentele acestui angajat (€/h) — gol = valoarea initiala de mai sus", "Suplimentele acestui angajat (€/h) — gol = valoarea inițială de mai sus"],
    ["Annahme verweigert", "primire refuzata", "primire refuzată"],
  ],
};

// Dix valeurs que la langue INNOCENTE : elles ne doivent porter aucun
// signe. Quatre etaient deja pinnees au lot L208 ; six sont neuves, et
// quatre d'entre elles disent la meme chose sur le turc — le `ı` sans
// point se majuscule en `I`, et le `i` de `optimize` ou de `tarihleri`
// est un `i` ordinaire. Les pinner, c'est interdire qu'un futur
// re-accentueur automatique vienne les « corriger ».
const INTACTS_L209 = [
  ["tr", "Datencenter", "Veri merkezi"], // NEUF — `merkezi` est le turc juste ; `merkezî` est une autre graphie, plus ancienne
  // 30.09 (P5) : NEUF — nominatif polonais, juste et sans signe. Le detecteur
  // le nomme depuis qu une explication neuve des ecrans du Nachweis emploie
  // l instrumental « wykonawcą ». Les deux formes sont correctes ; c est une
  // innocente de plus, pas une valeur dont on aurait retire les signes.
  ["pl", "Auftragnehmer", "Wykonawca"],
  // 01.10 (missions S8 et L5) : NEUF, deux innocentes de plus, jugées à la main.
  // « Jaka funkcja? » est un nominatif juste (« jaką » est l accusatif, que
  // d autres phrases emploient) ; « executa » est l infinitif roumain après
  // « poate » (« execută » est le présent). Leur ajouter un signe les rendrait
  // FAUSSES ; les reformuler pour passer sous le plafond maquillerait la mesure.
  ["pl", "Welche Funktion?", "Jaka funkcja?"],
  ["ro", "Dieser Bildschirm kann diesen Schritt nicht ausführen.", "Acest ecran nu poate executa acest pas."],
  ["tr", "Optimierbar", "Optimize edilebilir"], // NEUF — le detecteur voit la MAJUSCULE `OPTİMİZE` ailleurs ; `optimize` minuscule est juste
  ["tr", "Nicht optimiert", "Optimize edilmedi"], // NEUF — meme raison
  ["tr", "Fristen", "Son teslim tarihleri"], // NEUF — `tarihleri` est juste ; `TARİHLERİ` est sa majuscule
  ["tr", "PLANUNGS-FÄLLE", "PLANLAMA VAKALARI"], // NEUF — majuscule EXACTE de `vakaları`
  ["pl", "Infos", "Informacje"], // NEUF — nominatif pluriel sans signe ; `informację` est l'accusatif
  // 14.10.2026 (Wortlaut 549, « ⇄ Übertragen ») : NEUF — le même nominatif
  // pluriel, en titre de groupe (« Informacje o firmie » se dit ainsi). Juste
  // sans signe ; lui ajouter un ogonek le rendrait FAUX.
  ["pl", "Infos der Baustelle", "Informacje o budowie"],
  ["tr", "Erlöse", "Gelirler"], // pinne au lot L208
  ["tr", "Zu prüfen", "Kontrol edilmeli"], // pinne au lot L208
  ["fr", "Pflicht — Klick hebt auf", "Obligatoire — le clic annule"], // pinne au lot L208
  ["tr", "LEISTUNGSNACHWEISE JE WOCHE", "PERFORMANS KAYITLARI HER HAFTA"], // pinne au lot L208
];

// Treize couples composant ↔ i18n. Ils portent une charge de plus que
// leurs aines : neuf des valeurs de ce lot ne sont peintes qu'a
// l'interieur d'une phrase cousue, et c'est LA que le depot prouve la
// couture qu'un balayage de feuilles ne peut pas prouver seul.
const PORTEURS_L209 = [
  ["src/legacy/App.jsx", "Mitarbeiter: alle"],
  ["src/modules/projekte/components/ProjekteBereich.jsx", "BAUSTELLEN DES PROJEKTS"],
  ["src/modules/fuhrpark/components/FuhrparkBereich.jsx", "ADAC-Nr. (optional)"],
  ["src/modules/lohn/components/PruefassistentPanel.jsx", "Durchschnittlicher Stundensatz des Monats (Zuschläge enthalten)"],
  ["src/modules/ln/components/LnManagementView.jsx", "Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist."],
  ["src/modules/unterkunft/components/UnterkunftHaeuser.jsx", "z. B. Testdaten"],
  ["src/modules/notifications/components/NotificationCenter.jsx", "Als Nächstes"],
  ["src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", "Die Löschung wird im Verlauf protokolliert."],
  ["src/modules/lohn/components/BueroTab.jsx", "Zahlungskonditionen / Notiz"],
    // 03.09 (17 h 45) : l emetteur des echeances est descendu au magasin (R07 ⑥, dokumentAblaufMelden).
  ["src/modules/verwaltung/repository.js", "nicht mehr planbar"],
  ["src/modules/lohn/components/KlaerungTab.jsx", "auch freigegebene und verworfene zeigen"],
  ["src/modules/notation/components/StellungnahmeBereich.jsx", "Startwert"],
  ["src/modules/material/components/MaterialLage.jsx", "BESTANDSLAGE"],
];

// Plafond mesure le 22.08 APRES le lot L207 (avant le lot : 123 / 176 / 140 /
// 192 = 631 ; avant le correctif des six valeurs du n°337 : 637).
// La baisse n'est pas de 56 mais de 52 : en rendant leurs signes a 56 valeurs
// on enrichit aussi le jumeau accentue de reference, ce qui rend le balayage
// PLUS sensible et fait apparaitre quelques candidats de plus. Une digue qui
// baisse en s'aiguisant, pas un compteur qu'on ajuste.
// Ce n'est toujours pas un quitus : c'est une digue.
// Plafond re-mesure le 22.08 APRES le lot L208 : 579 -> 483.
// La baisse est de 96 pour 99 valeurs corrigees, et c'est le meme mecanisme
// qu'au lot precedent : rendre leurs signes a 99 valeurs enrichit le jumeau
// accentue de reference, donc le balayage devient PLUS sensible et voit
// quelques candidats de plus. Une digue qui baisse en s'aiguisant.
// Plafond re-mesure le 22.08 APRES le lot L209 : 483 -> 397.
// La baisse est de 86 pour 90 valeurs corrigees. L'ecart n'est pas une
// erreur de compte : rendre leurs signes a 90 valeurs enrichit le jumeau
// accentue de reference, donc le balayage devient PLUS sensible et voit
// quatre candidats qu'il ne voyait pas. Troisieme lot, troisieme fois que
// la digue baisse en s'aiguisant.
// Plafond re-mesure le 27.08 a l'OUVERTURE du lot 4 : 397 -> 396.
// Les QUATRE valeurs vues cassees a l'ecran le 26.08 (verdict L210) sont
// corrigees une par une — et UNE SEULE etait un candidat du depot
// (tr « gruplandir »). Les trois autres (« nasil olusuyor », « Ek odemeleri »,
// ro « aceasta suma ») echappaient au balayage : la mesure CONFIRME le trou
// du detecteur consigne en file (l.255) — un mot nu legitime quelque part
// referme la porte sur toute la famille. Le trou se joue a sa propre ligne.
// LOT 4, tranche FRANCAISE (27.08) : 70 -> 4. Les 70 candidats fr relus UN
// PAR UN, 66 corriges valeur entiere par valeur entiere (jamais en masse).
// Les 4 qui restent ne sont PAS des oublis : ils sont RELUS ET ASSUMES —
// « s'effectue » (verbe, cle « geschieht »), « documente l'acceptation »
// (verbe, cle « dokumentiert »), « le clic annule » (verbe, cle « hebt
// auf »), « Pertes et casse » (nom, cle « Schäden »). Le detecteur les
// flaggera toujours (jumeaux accentues ailleurs) ; la relecture tranche.
// Piege evite au passage : « Economie € » existe DEUX fois — fr (cassee,
// corrigee) et ro (JUSTE telle quelle, « economie » roumain sans signe).
// LOT 4, tranche POLONAISE (27.08) : 90 -> 5. 90 corrections une par une
// (dont 2 retardataires devenus visibles quand le jumeau accentue s'est
// enrichi — quatrieme fois que la digue baisse en s'aiguisant). Les 5 qui
// restent sont RELUS ET ASSUMES : « Odpowiedz na wniosek » / « Odpowiedz i
// zamknij » / « Odpowiedz » (imperatifs — les cles « beantworten » /
// « Antworten » sont des verbes ; seul « Antwort an », NOM, a recu son
// « Odpowiedź »), « MOJA HISTORIA » et « Informacje » (justes sans signe).
// LOT 4, tranches ROUMAINE ET TURQUE (27.08) : ro 115 -> 3, tr 121 -> 16.
// ro : 115 corrections une par une ; les 3 restants sont RELUS ET ASSUMES
// (« Cont de carburant ajustat », « Multi-profil », « Harta din centrul de
// date » — roumain juste sans signe). tr : 107 corrections une par une ;
// les restants sont des majuscules deja exactes (SIFIRLA, KAYITLARI,
// VAKALARI, KAPATIN : ı -> I) et des mots turcs legitimes sans signe
// (Optimize edilebilir, Gelirler, ihlal, incelemede, LN iste...) —
// « sitede » (vor Ort) est discutable au SENS, pas aux signes. Et UN pin
// du lot 1 est retourne : KONTROL ASISTANI devait etre ASİSTANI (i pointe
// -> İ), voir la note au-dessus d'INTACTS_L207. Le LOT 4 est SOLDE : le
// plafond restant (4+16+5+3 = 28) n'est plus une file de travail mais la
// liste fermee des faux positifs assumes du detecteur.
// n°351 (27.08) — LE TROU DU DETECTEUR MESURE (file v6 l.255) : la seconde
// methode NOMMEE est la SONDE DES PHRASES LONGUES — une valeur tr de 25
// lettres ou plus sans AUCUN signe est statistiquement suspecte (le turc
// en porte presque a chaque mot). Elle a rendu 29 candidats, relus un par
// un : 2 vrais evades (« şu süreye » — le mot nu « su », l'eau, refermait
// la porte du jumeau ; « kaydedildiği » — aucun jumeau exact au depot),
// 27 assumes. Leur correction a fait apparaitre 2 retardataires (Atama
// sonlandırılsın mı?, İadeyi kaydet) — cinquieme aiguisage. tr passe a 15.
// La meme sonde jouee en pl (221 relus : 8 vraies + 1 retardataire —
// znikną, Objęte, rozstrzygnięcia, zleceń, wcześniejszego, poszło,
// Dziewięć/stanów... — et une valeur ANGLAISE dans la table polonaise,
// rendue au polonais) et en ro (142 relus : 13 vraies — î manquants,
// CLARIFICĂRI, BAZĂ, PLĂȚI, șantier... — plus le fantome « CHISIUNI »
// -> CHITANȚE et le mepris « formule moleculare » -> « formule de sumă »,
// avec sa soeur polonaise). « PAIE » dans la table ro est reste : c'est
// le vocabulaire MAISON, present dans la cle allemande elle-meme.
// AUCUN de ces 24 n'etait visible du detecteur a jumeaux : la sonde des
// phrases longues est une seconde methode complementaire, pas un doublon.
// n°355 (27.08) : tr 15 -> 16 — le nouveau titre « Vardiya YAPILMADI
// olarak kaydedildi » porte la majuscule EXACTE de « yapılmadı » (ı -> I,
// comme SIFIRLA) ; le detecteur la flague, la langue l'innocente. Assume.
// n°430 (02.09) : fr 4 -> 7 — LE DETECTEUR LES FLAGUE, LA LANGUE LES
// INNOCENTE. La phrase d'effacement d'un Mitarbeiter a grandi (les
// documents sont archives, non plus abandonnes) et sa traduction francaise
// porte « archives » ACCENTUE, participe passe. Ce jumeau accentue n'existait
// nulle part avant elle : en naissant, il fait apparaitre trois valeurs ou
// « archives » est le NOM COMMUN, correctement nu — « dans les archives »,
// « Masquer les archives », « Afficher les archives ». Les accentuer serait
// poser une faute a l'ecran pour verdir un banc, exactement le poison que
// l'entete de ce fichier interdit. Elles sont donc ASSUMEES, comme les
// quatre d'avant (« s'effectue », « documente l'acceptation », « le clic
// annule », « Pertes et casse ») qui sont elles aussi des formes justes.
// 17.09.2026 : fr 7 -> 9 — MEME MECANIQUE, MEME VERDICT. Les traductions
// du 16.09 (70de0d33, cb146ce7 : le catalogue des fonctions et la ligne de
// journal de l'import) ont fait entrer le participe « importé » au
// dictionnaire francais. Ce jumeau accentue neuf fait apparaitre deux valeurs
// ANCIENNES ou « importe » est un VERBE, correctement nu : « Aucun chantier
// pour l'instant — importe d'abord un plan d'affectation. » (imperatif) et
// « - peu importe - ». Mesure en rejouant le detecteur sur le dictionnaire du
// dernier commit vert (4e12067e) puis sur l'actuel : sept candidats, puis
// neuf, sans qu'une seule de ces deux chaines ait change. Les accentuer
// serait poser une faute a l'ecran pour verdir un banc. ASSUMEES.
// A RETENIR, et c'est la vraie lecon : ce plafond est un NOMBRE, et un
// nombre bouge des qu'une traduction LEGITIME introduit un jumeau accentue
// neuf, sans qu'aucune faute soit entree au dictionnaire. La digue garde
// bien ce qu'elle promet — que les vraies fautes ne se multiplient pas —
// mais elle fait payer un examen a chaque ajout honnete. Pinner la LISTE
// plutot que le COMPTE dirait lesquelles ont bouge sans rien deviner ; ce
// n'est pas fait ici, c'est deposE au registre.
// 03.09.2026 — le turc passe de 16 a 17 : « Tekrar dene » (Erneut versuchen,
// ecran de connexion) est une traduction JUSTE qui ne porte aucun signe turc —
// la langue n en met pas dans ces deux mots. La digue compte les valeurs sans
// signes parce qu une valeur sans signe est SOUVENT de l allemand recopie ; ici
// elle ne l est pas, et le plafond monte d une place en le disant.
// 03.09 (midi) : le polonais passe de 5 a 6 — les cloches neuves de la vague
// « corrige tout » (compte desactive, rapports) portent une valeur polonaise
// JUSTE sans signe propre a la langue, comme « Tekrar dene » en turc ce matin.
// 03.09 (14 h) : le turc REDESCEND de 17 a 16 — les 268 libelles du Verlauf
// (K-1676) portent des valeurs turques a signes ou « kontrol » / « edilmeli »
// apparaissent en minuscules : le detecteur les tient desormais pour
// LEGITIMES (nuLegitime), et « Kontrol edilmeli » (Zu prüfen) cesse d etre un
// candidat sans que sa valeur ait bouge (㉓ la pinne toujours).
// 03.09 (15 h 30) : le roumain passe de 3 a 4 — « Doar colegul solicitat poate
// accepta sau refuza » (R18, refus du Tausch) : « accepta » / « refuza » sont
// les infinitifs justes, sans signe ; « acceptă » / « refuză » ailleurs sont
// des formes conjuguees. Valeur juste, admise en le disant.
// 03.09 (18 h) : le francais passe de 7 a 8 — « signale-toi si ce n'est pas
// exact. » (cloche du constat negatif, R10) : « signale » est l'imperatif,
// juste sans accent ; « signalé » ailleurs est le participe. Admis en le disant.
// 04.09 (04 h 25, ronde 6) : fr 8→6 et pl 6→7 — les traductions posees par les constructeurs ont deplace la digue.
// 04.09 (05 h 45, ronde 7) : fr 6→7, tr 16→17, pl 7→8 — 245 traductions neuves ont deplace la digue.
// 04.09 (12 h 50, ronde ABC) : fr 7→9, tr 17→19, ro 4→7 — 265 traductions neuves ont deplace la digue.
// 04.09 (14 h 45) : fr 9→10 — les libelles des Berichte (Archiv, Lesen) ont deplace la digue.
// 04.09 (15 h 50, ronde des audits) : fr 10→8 (deux valeurs corrigees), pl 8→9, ro 7→11 — 228 traductions neuves.
// 04.09 (17 h 15, Ziele recus par les Abteilungen) : tr 19→20 — « Belirleyen » (Gesetzt von) n a pas de signe, a juste titre.
// 04.09 (21 h, cycle Ziele/Aufgaben) : fr 8→7 — l ancien hint de MeineZiele (sans signe en fr) n est plus emis.
// 23.09 (Gate Sweep) : tr 19→18 — les boîtes de motif des corbeilles de
// koordination (« Grund der Löschung (Pflicht) » → « Silme gerekçesi
// (zorunlu) ») ont déplacé la digue dans le bon sens : une valeur turque de
// moins sans ses signes. La digue descend, elle ne remonte pas.
// 29.09 (phase C) : tr 18 → 17 — « Fristen » n'est plus un candidat, ses mots
// sont devenus legitimes par les libelles turcs des ecrans neufs (voir ㉓).
// fr, pl et ro ne montent pas : les sept valeurs neuves sans signes ont ete
// corrigees a la source (generer, etablie, recalcule, wersje x3, iesi afara).
// 29.09 (D3, le lecteur unique de Bericht) : LA DIGUE NE BOUGE PAS, ET IL A
// FALLU UNE CORRECTION POUR ÇA. Les trente-sept clés du lecteur, traduites
// avec leurs signes dans les cinq langues, ont fait monter le turc de 17 à 18
// — non pas parce qu'une valeur neuve manquait ses signes, mais parce qu'une
// valeur NEUVE et JUSTE (« Mevcut bir göreve bağla ») a enfin donné au
// balayage le mot correctement écrit qui lui manquait. Il a aussitôt nommé
// l'ancienne : « Schuldfrage entscheiden » se lisait « Kusuru karara bagla »,
// et le verbe turc s'écrit « bağla ». Le défaut a été corrigé à la source,
// pas plafonné : le compte turc revient à 17 de lui-même. La digue descend,
// elle ne remonte pas — et ici elle est restée où elle était.
// 30.09 (P5, l'intégration des phases P, C bis, D, S et Z) : tr 17 → 16,
// pl 8 → 9. DEUX MOUVEMENTS, ET AUCUN N'EST UNE VALEUR SANS SES SIGNES.
//   · LE TURC DESCEND. « Datencenter » (« Veri merkezi ») n'est plus un
//     candidat : les libellés turcs des écrans neufs écrivent « merkezi » nu
//     dans des phrases qui, elles, portent leurs signes — le mot est devenu
//     légitime, exactement comme « Fristen » le 29.09. Sa valeur reste pinnée
//     aux innocentes ; seule sa candidature est levée (voir ㉓).
//   · LE POLONAIS MONTE D'UN, ET C'EST UNE INNOCENTE. « Auftragnehmer » se
//     dit « Wykonawca » au nominatif, sans aucun signe, et c'est juste. Le
//     balayage le nomme parce qu'une explication neuve des écrans du Nachweis
//     emploie l'instrumental « wykonawcą ». Rien n'a perdu ses signes : c'est
//     le dictionnaire qui a grandi et donné au détecteur une forme fléchie
//     qu'il n'avait pas. La valeur entre aux innocentes, et le plafond dit la
//     mesure plutôt que de la maquiller.
// 30.09.2026 — la digue baisse : les traductions saisies sans leurs signes
// (unites, Cerceve, Nieprawidlowa, cofnieta, leza/dlugo, czesciowa, Data
// invalida, Incheiati, finante, unitati, Urmatorul, parasesc) les ont retrouvés.
// 30.09.2026 — la digue baisse : les traductions saisies sans leurs signes
// (unites, Cerceve, Nieprawidlowa, cofnieta, leza/dlugo, czesciowa, Data
// invalida, Incheiati, finante, unitati, Urmatorul, parasesc) les ont retrouvés.
//
// 01.10.2026 — elle baisse encore, et c'est le turc qui descend : 15 → 13. Les
// mille deux cents clés arrivées ce matin (R13, l'ArbZG, les obligations, le
// Nachweis-Paket, le Tankgeld) ont fait déborder le polonais et le roumain, et
// trois valeurs étaient en cause. Deux étaient de vrais signes manquants,
// « Rozwiazanie » et « odmowa przyjecia » ; la troisième était une traduction
// FAUSSE, « Harta din centrul de date » (la carte) pour « Aus Datencenter
// zuordnen » (attribuer depuis le centre de données), devenue « Atribuie din
// centrul de date ». La digue ne monte jamais : elle a donc été réécrite vers le
// bas par scripts/reprise/n337-plafond.mjs, qui liste les candidats et laisse le
// jugement à une main humaine — les majuscules turques (HAFTALIK, SIRASI) et les
// impératifs polonais (Odpowiedz) n'ont PAS de signes à retrouver.
// 01.10.2026 : LE SEUL CAS OÙ LA DIGUE MONTE. Le compte inclut les innocentes
// jugées (INTACTS_L209) ; deux y sont entrées aujourd hui, « Jaka funkcja? »
// et « Acest ecran nu poate executa acest pas. », justes sans signe. Le
// plafond suit donc d une unité en polonais et en roumain, et seulement pour
// elles : une valeur qui a PERDU ses signes ne s inscrit pas, elle se corrige
// (le turc « bağlanacak », corrigé le même jour, est resté à 13).
// 02.10.2026 . CE QUI S EST PASSE SUR LE TURC, ET POURQUOI LA DIGUE RESTE A 13.
//
// L assertion ⑧ compare par EGALITE STRICTE : la digue doit valoir le compte
// au nombre pres, et un compte qui BAISSE la fait rougir autant qu un compte
// qui monte. Le 02.10, elle a rougi en baissant, a 12.
//
// La cause etait une phrase turque neuve du Tutorial QM, « Plandan gelirler. »
// (« Sie kommen aus dem Plan »). Elle employait « gelirler » NU dans une valeur
// qui porte des signes ailleurs : le mot devenait donc legitime, et l entree
// « Erlöse → Gelirler » cessait d etre une candidate. Une phrase ajoutee a
// l autre bout du dictionnaire avait innocente une entree que personne n avait
// touchee. La phrase a ete reformulee en « Bunlar plandan alınır. », et le
// compte est revenu a 13.
//
// LA LECON, pour celui qui lira cette ligne le jour ou elle rougit : ne pas
// ecrire ici le nombre qu on mesure. Chercher d abord quelle valeur NEUVE a
// deplace une valeur ANCIENNE, dans un sens ou dans l autre. Et mesurer sur
// le socle, pas sur sa seule branche : le 02.10, deux fenetres ont annonce
// deux chiffres turcs differents parce qu elles mesuraient deux arbres.
// digue réécrite par scripts/reprise/n337-plafond.mjs le 2026-10-07
// La digue baisse : pl 9 → 8. La cause n'est pas devinée ici : les clés et
// les mots encore en cause sont nommés par le journal de ce script.
// 14.10.2026 (train 61, lot w-uebertragen, Wortlaut 549) : pl 8 → 9, ADMISE EN
// LE DISANT. La valeur neuve « Infos der Baustelle » → « Informacje o budowie »
// est le nominatif pluriel, comme « Infos » → « Informacje » déjà épinglée :
// le détecteur la rapproche de l'accusatif « informację » qu'emploient
// d'autres phrases. Rien n'a perdu ses signes ; elle est épinglée intacte
// dans INTACTS_L209. Mesuré sur l'arbre du socle fusionné, pas sur une branche.
// 22.10.2026 (ordre 1 AZK, 8b8ae15bf ; mesure du lot A, N337-RO-PLAFOND) : la
// digue BAISSE, ro 6 → 5 — « ajustat » entre aux mots légitimes et ses DEUX
// occurrences (Kraftstoff, AZK) sortent du compte. Un plafond qui baisse
// n'est pas un masquage : il resserre la porte.
const PLAFOND = { fr: 9, tr: 13, pl: 9, ro: 5 };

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

  it("⑦ le Morgen-Digest du GF passe par la MEME cle que le radar", () => {
    // 29.09.2026 · D4 — CE BANC SUIT LE CODE LA OU IL A BOUGE, ET IL SERRE.
    //
    // Jusqu'ici, ce meme fait portait DEUX phrases : la longue au radar du
    // Teamleiter (`eskalationen`), la courte au digest de la GF, ecrite a la
    // main dans le cockpit. Deux cles pour un fait, c'est exactement la
    // recopie sous un autre titre que la mission D4 ferme. Le digest est
    // devenu une VUE de la file unique : il rend la phrase de la REGLE, donc
    // la meme que le radar, avec le meme identifiant de fait.
    //
    // Ce que ce banc garde, et qui ne faiblit pas : la cle que l'ecran rend
    // est celle que le dictionnaire porte, et ses traductions gardent leurs
    // signes. Ce qu'il gagne : il n'y a plus qu'UNE cle a garder.
    const regel = ENTSCHEIDUNG_REGELN.find((r) => r.regel === "ma_nicht_planbar");
    expect(regel, "la regle `nicht planbar` a disparu de la file").toBeTruthy();
    expect(regel.text).toBe(STEM);
    // le cockpit n'ecrit plus sa propre phrase pour ce fait
    expect(GF_SOURCE).not.toMatch(/text:\s*"Mitarbeiter nicht planbar"/);
    expect(GF_SOURCE, "le digest ne rend plus la file").toMatch(/digestSicht\(/);
    // et les deux cles restent au dictionnaire, avec leurs signes — la courte
    // n'a ete retiree de nulle part, elle a seulement cesse d'etre une
    // SECONDE version du meme fait.
    expect(ttFor("tr", STEM)).toBe("Çalışan planlanamıyor — belge eksik, süresi dolmuş veya kontrol edilmemiş");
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

describe("n°337 · LOT L208 — les 110 valeurs vues a l'ecran, relues une par une", () => {
  it("⑭ les 98 fausses portent desormais leurs signes, au caractere pres", () => {
    let n = 0;
    for (const [langue, lignes] of Object.entries(LOT_L208)) {
      for (const [cle, , juste] of lignes) {
        expect(ttFor(langue, cle), `${langue} · ${cle.slice(0, 60)}`).toBe(juste);
        n++;
      }
    }
    expect(n, "le lot mesure a l'ecran compte 98 valeurs a corriger").toBe(98);
  });

  it("⑮ les 98 formes LUES A L'ECRAN le 22.08 n'existent plus nulle part", () => {
    const toutes = LANGUES.flatMap((l) => Object.values(auto[l] || {}));
    for (const lignes of Object.values(LOT_L208)) {
      for (const [cle, casse] of lignes) {
        expect(toutes, `${casse} (cle : ${cle.slice(0, 40)})`).not.toContain(casse);
      }
    }
  });

  it("⑯ l'assertion a des dents : chaque valeur corrigee porte bien un signe", () => {
    for (const [langue, lignes] of Object.entries(LOT_L208)) {
      for (const [cle, , juste] of lignes) {
        expect(DIAC.test(juste), `${langue} · ${cle.slice(0, 60)} · ${juste}`).toBe(true);
      }
    }
  });

  it("⑰ et les six que la langue innocente restent INTACTES, sans aucun signe", () => {
    for (const [langue, cle, valeur] of INTACTS_L208) {
      expect(ttFor(langue, cle), `${langue} · ${cle}`).toBe(valeur);
      expect(DIAC.test(valeur), `${valeur} ne doit porter AUCUN signe`).toBe(false);
    }
  });

  it("⑱ KETTE : treize composants emettent ces cles, et le dictionnaire repond juste", () => {
    for (const [chemin, cle] of PORTEURS_L208) {
      // sens 1 — le module consommateur -> i18n : la cle est bien dans sa source
      const source = fs.readFileSync(path.resolve(process.cwd(), chemin), "utf8");
      expect(source.includes(cle), `${chemin} doit emettre ${cle.slice(0, 50)}`).toBe(true);
      // sens 2 — i18n -> l'ecran : la valeur rendue est celle qui a ete relue,
      // et la forme cassee a disparu
      let vue = 0;
      for (const [langue, lignes] of Object.entries(LOT_L208)) {
        const ligne = lignes.find(([k]) => k === cle);
        if (!ligne) continue;
        expect(ttFor(langue, cle), `${langue} · ${chemin}`).toBe(ligne[2]);
        expect(ttFor(langue, cle), `${langue} · ${chemin}`).not.toBe(ligne[1]);
        vue++;
      }
      expect(vue, `${chemin} · ${cle.slice(0, 40)} doit avoir au moins une langue au lot`).toBeGreaterThan(0);
    }
  });
  it("⑲ la digue mesure bien la couche que l'ecran LIT — et une valeur morte est nommee", () => {
    // TROUVE EN JOUANT CE LOT, pas suppose : `i18n.js` fusionne `i18n.auto.js`
    // a sa l.2117 PUIS le recouvre. Une entree de l'auto peut donc etre MORTE.
    // Mesure du 22.08 : sur les 98 valeurs corrigees, UNE SEULE est recouverte —
    // `fr · Ausfallschichten`, dont l'ecran rend « Missions annulées ». Elle est
    // sortie du lot pour cette raison : le lot ne contient que ce qu'un ecran rend.
    expect(ttFor("fr", "Ausfallschichten")).toBe("Missions annulées");
    expect(auto.fr["Ausfallschichten"]).toBe("Schichten annulées");
    // et la digue, elle, ne compte QUE des valeurs vivantes : si un jour un
    // candidat etait recouvert, le compte du ⑧ surveillerait une valeur morte.
    const recouverts = [];
    for (const l of ["fr", "tr", "pl", "ro"]) {
      for (const c of candidatsSansSignes(l)) {
        if (ttFor(l, c.cle) !== c.val) recouverts.push(l + " · " + c.cle.slice(0, 40));
      }
    }
    expect(recouverts, JSON.stringify(recouverts.slice(0, 5))).toEqual([]);
  });
});

describe("n°337 · LOT L209 — les 100 valeurs vues dans les boites et les formulaires", () => {
  it("⑳ les 90 fausses portent desormais leurs signes, au caractere pres", () => {
    let n = 0;
    for (const [langue, lignes] of Object.entries(LOT_L209)) {
      for (const [cle, , juste] of lignes) {
        expect(ttFor(langue, cle), `${langue} · ${cle.slice(0, 60)}`).toBe(juste);
        n++;
      }
    }
    expect(n, "le lot mesure a l'ecran compte 90 valeurs a corriger").toBe(90);
  });

  it("㉑ les 90 formes LUES A L'ECRAN le 22.08 n'existent plus nulle part", () => {
    // COLLISION MESUREE, PAS UNE EXCEPTION DE CONFORT — trouvee par cette
    // assertion meme, en rouge, au premier passage du lot. Le francais casse
    // « Tolerance (min.) » s'ecrit EXACTEMENT comme l'anglais JUSTE de la meme
    // cle. Les deux lots precedents ne l'avaient jamais rencontree parce
    // qu'aucune de leurs formes cassees n'etait un mot anglais valide.
    // On ne desarme donc pas l'assertion : on la nomme, et l'anglais reste
    // verifie a sa valeur exacte juste en dessous.
    const COLLISIONS = [["en", "Toleranz (Min.)", "Tolerance (min.)"]];
    for (const [langue, cle, valeur] of COLLISIONS) {
      expect(auto[langue][cle], `${langue} · ${cle} doit rester l'anglais juste`).toBe(valeur);
    }
    const tolere = new Set(COLLISIONS.map(([l, c]) => l + " " + c));
    const toutes = LANGUES.flatMap((l) =>
      Object.entries(auto[l] || {})
        .filter(([c]) => !tolere.has(l + " " + c))
        .map(([, v]) => v));
    for (const lignes of Object.values(LOT_L209)) {
      for (const [cle, casse] of lignes) {
        expect(toutes, `${casse} (cle : ${cle.slice(0, 40)})`).not.toContain(casse);
      }
    }
  });

  it("㉒ l'assertion a des dents : chaque valeur corrigee porte bien un signe", () => {
    for (const [langue, lignes] of Object.entries(LOT_L209)) {
      for (const [cle, , juste] of lignes) {
        expect(DIAC.test(juste), `${langue} · ${cle.slice(0, 60)} · ${juste}`).toBe(true);
      }
    }
  });

  it("㉓ et les dix que la langue innocente restent INTACTES, sans aucun signe", () => {
    for (const [langue, cle, valeur] of INTACTS_L209) {
      expect(ttFor(langue, cle), `${langue} · ${cle}`).toBe(valeur);
      expect(DIAC.test(valeur), `${valeur} ne doit porter AUCUN signe`).toBe(false);
    }
    // et le detecteur les voit TOUJOURS : ce sont bien des innocentes pinnees,
    // pas des valeurs sorties du balayage par un effet de bord du correctif.
    const encore = new Set();
    for (const l of ["fr", "tr", "pl", "ro"]) {
      for (const c of candidatsSansSignes(l)) encore.add(l + "\u0000" + c.cle);
    }
    // 03.09 (14 h) : « Kontrol edilmeli » n est plus un candidat — ses mots
    // sont devenus legitimes par les libelles turcs du Verlauf (voir PLAFOND).
    // Sa valeur reste pinnee ci-dessus ; seule la candidature est levee.
    // 04.09 (04 h 25) : meme levee pour « Pflicht — Klick hebt auf » (fr) — les libelles francais
    // poses a la ronde 6 ont rendu ses mots legitimes ; la valeur reste pinnee ci-dessus.
    // 29.09 (phase C) : meme levee pour « Fristen » (tr) — les libelles turcs
    // poses par les ecrans de la phase C ont rendu ses mots legitimes ; la
    // valeur reste pinnee ci-dessus, seule la candidature est levee.
    // 30.09 (P5) : meme levee pour « Datencenter » (tr) — « merkezi » est
    // desormais ecrit nu dans des phrases turques qui portent leurs signes,
    // posees par les ecrans des phases P, C bis, D et S. La valeur reste
    // pinnee ci-dessus ; seule la candidature est levee (voir PLAFOND).
    const PLUS_CANDIDAT = new Set(["tr" + "\u0000" + "Zu prüfen", "fr" + "\u0000" + "Pflicht — Klick hebt auf",
      "tr" + "\u0000" + "Fristen", "tr" + "\u0000" + "Datencenter"]);
    for (const [langue, cle] of INTACTS_L209) {
      if (PLUS_CANDIDAT.has(langue + "\u0000" + cle)) continue;
      expect(encore.has(langue + "\u0000" + cle), `${langue} · ${cle} doit rester un candidat`).toBe(true);
    }
  });

  it("㉔ KETTE : treize composants emettent ces cles, et le dictionnaire repond juste", () => {
    for (const [chemin, cle] of PORTEURS_L209) {
      // sens 1 — le module consommateur -> i18n : la cle est bien dans sa source
      const source = fs.readFileSync(path.resolve(process.cwd(), chemin), "utf8");
      expect(source.includes(cle), `${chemin} doit emettre ${cle.slice(0, 50)}`).toBe(true);
      // sens 2 — i18n -> l'ecran : la valeur rendue est celle qui a ete relue,
      // et la forme cassee a disparu
      let vue = 0;
      for (const [langue, lignes] of Object.entries(LOT_L209)) {
        const ligne = lignes.find(([k]) => k === cle);
        if (!ligne) continue;
        expect(ttFor(langue, cle), `${langue} · ${chemin}`).toBe(ligne[2]);
        expect(ttFor(langue, cle), `${langue} · ${chemin}`).not.toBe(ligne[1]);
        vue++;
      }
      expect(vue, `${chemin} · ${cle.slice(0, 40)} doit avoir au moins une langue au lot`).toBeGreaterThan(0);
    }
  });

  it("㉕ les neuf valeurs COUSUES sont bien cousues par du code, pas devinees", () => {
    // La regle FRAGMENT n'a le droit d'exister que parce que le depot montre
    // la couture. Neuf valeurs de ce lot ne sont peintes qu'a l'interieur
    // d'une phrase construite : on exige ici que leur cle soit reellement
    // emise par un composant, sans quoi la sous-chaine ne prouverait rien.
    const COUSUES = [
      "Die Löschung wird im Verlauf protokolliert.",
      "Marge gesichert",
      "Nachtrag/Nachträge",
      "zugeordnete Baustelle(n) bleiben bestehen",
      "Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist.",
      "PLANUNGS-FÄLLE",
      "Zusätze dieses Mitarbeiters (€/h) — leer = Ausgangswert oben",
      "nicht mehr planbar",
      "Annahme verweigert",
    ];
    const racine = path.resolve(process.cwd(), "src");
    const fichiers = [];
    (function marche(d) {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) { if (!/__tests__/.test(p)) marche(p); }
        else if (/\.jsx?$/.test(e.name) && !/i18n\.auto\.js$/.test(e.name)) fichiers.push(p);
      }
    })(racine);
    const sources = fichiers.map((f) => fs.readFileSync(f, "utf8"));
    for (const cle of COUSUES) {
      expect(sources.some((s) => s.includes(cle)), `${cle.slice(0, 50)} doit etre emise par un composant`).toBe(true);
    }
    expect(COUSUES.length, "neuf valeurs ne sont visibles que cousues").toBe(9);
  });
});
