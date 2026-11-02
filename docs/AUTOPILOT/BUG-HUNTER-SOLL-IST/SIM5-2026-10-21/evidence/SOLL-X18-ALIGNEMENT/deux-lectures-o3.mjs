// ============================================================
//  ABW-X18-DST-01 — LES DEUX LECTURES DE LA NUIT DU 24 AU 25.10.2026,
//  MESUREES EN APPELANT LES FONCTIONS VIVANTES DE LA MAISON.
//
//  Ce script ne JUGE rien et ne corrige rien. Il appelle les trois lectures
//  que /plan fait tourner — `netMinutes`, `arbzgMap`, `arbzgMessung` et
//  `ruheVerstoesse` — sur la semaine REELLE 19-25.10.2026, celle qui porte
//  le passage a l'heure d'hiver (dimanche 25.10, 03:00 -> 02:00), et imprime
//  ce que chacune rend. Les deux lectures possibles de la question se lisent
//  alors en nombres, pas en raisonnement.
//
//  Aucune horloge n'est touchee : la semaine est construite avec ses vraies
//  dates, et Europe/Berlin est impose par TZ a l'appel.
// ============================================================
import { emptyBlock, ruheVerstoesse } from "../../../../../../src/lib/woche.js";
import { arbzgMap } from "../../../../../../src/lib/planungsAssistent.js";
import { arbzgMessung, ARBZG_MINUTEN } from "../../../../../../src/lib/arbzg.js";
import { netMinutes } from "../../../../../../src/lib/lohn.js";
import { namensSchluessel } from "../../../../../../src/lib/format.js";

const MONTAG = new Date(2026, 9, 19);   // lundi 19.10.2026
const SA = 5, SO = 6;
const NAME = "P-X18-MA Muster";

const mkPers = (name, tage) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  tage.forEach((d) => { perDay[d] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};

function mkWoche(stunden) {
  const b = emptyBlock();
  const tage = Object.keys(stunden).map(Number);
  for (const d of tage) {
    b.titles[d] = "P-X18-MUSTERSTADT";
    b.days[d] = { ...b.days[d], uhrzeit: stunden[d], status: "Erfolgreich" };
  }
  b.pers = [mkPers(NAME, tage)];
  return { tag: "19.10-25.10.26", monday: MONTAG.toISOString(), blocks: [b] };
}

const h = (min) => `${Math.floor(min / 60)}:${String(Math.round(min % 60)).padStart(2, "0")}`;
const out = [];
const dire = (s) => { out.push(s); console.log(s); };

dire("TZ lue par node        : " + Intl.DateTimeFormat().resolvedOptions().timeZone);
dire("Semaine mesuree        : 19.10-25.10.2026 (porte le passage a l'heure d'hiver)");
dire("Decalage sa 24.10 12:00: " + new Date(2026, 9, 24, 12).toString().slice(25, 40));
dire("Decalage di 25.10 12:00: " + new Date(2026, 9, 25, 12).toString().slice(25, 40));
dire("");

// ------------------------------------------------------------
//  CAS A — LA DUREE D'UNE VACATION QUI ENJAMBE LA NUIT DOUBLEE.
//  Samedi 24.10, 22:00-06:00 : l'heure 02:00-03:00 est vecue DEUX fois.
// ------------------------------------------------------------
dire("== CAS A · une vacation 22:00-06:00 dans la nuit du 24 au 25.10 ==");
const wA = mkWoche({ [SA]: "22:00-06:00" });
const mA = arbzgMessung(wA, NAME);
const debut = new Date(2026, 9, 24, 22, 0, 0);
const fin   = new Date(2026, 9, 25, 6, 0, 0);
const brutEcoule = (fin.getTime() - debut.getTime()) / 60000;   // minutes reellement vecues
// Pour comparer ce qui se compare : les DEUX bruts passent par la MEME regle
// de pause de la maison. `netMinutes('22:00','07:00')` donne a `netMinutes` un
// brut de 540 minutes, celui que la lecture ECOULEE lui donnerait cette
// nuit-la ; la pause est donc celle de la maison, pas une pause inventee ici.
const netHorloge = netMinutes("22:00", "06:00");                // brut 480
const netEcoule  = netMinutes("22:00", "07:00");                // brut 540
dire("  brut HORLOGE     · 22:00 -> 06:00 a l'horloge        = 480 min");
dire("  brut ECOULE      · instants Berlin 24.10 22:00 -> 25.10 06:00 = " + brutEcoule + " min (" + (brutEcoule / 60) + " h)");
dire("  net  HORLOGE     · netMinutes('22:00','06:00')       = " + netHorloge + " min nettes (pause de la maison deduite)");
dire("  net  ECOULE      · meme regle de pause sur 540 brut  = " + netEcoule + " min nettes");
dire("  net  HORLOGE     · arbzgMessung.jeTag[samedi]        = " + mA.jeTag[SA] + " min (la meme lecture, par l'autre porte)");
dire("  ECART DE PAIE    = " + (netEcoule - netHorloge) + " min nettes, soit " + h(netEcoule - netHorloge) + " h pour cette seule nuit");
dire("");

// ------------------------------------------------------------
//  CAS B — LE REPOS DE ONZE HEURES, LA MEME NUIT.
//  Samedi fin 22:00, dimanche debut 08:30. Les deux lois du repos que la
//  maison fait tourner sur /plan repondent-elles la meme chose ?
// ------------------------------------------------------------
dire("== CAS B · repos entre sa 24.10 (fin 22:00) et di 25.10 (debut 08:30) ==");
const wB = mkWoche({ [SA]: "14:00-22:00", [SO]: "08:30-16:00" });
const mB = arbzgMessung(wB, NAME);
const luecke = mB.ruheLuecken.find((l) => l.tag === SO);
dire("  lecture HORLOGE  · arbzgMessung.ruheLuecken[dimanche] = " + luecke.minuten + " min = " + h(luecke.minuten) + " h"
  + "  -> " + (luecke.minuten < ARBZG_MINUTEN.ruhe ? "CONSTAT (<11 h)" : "rien a dire"));
const carte = arbzgMap(wB);
const cleSo = Object.keys(carte).filter((k) => k.includes(namensSchluessel(NAME)));
dire("  lecture HORLOGE  · arbzgMap -> " + (cleSo.length ? JSON.stringify(carte) : "AUCUN avertissement"));
const vio = ruheVerstoesse({ weeks: [wB] });
dire("  lecture ECOULEE  · ruheVerstoesse -> " + (vio.length
  ? vio.map((v) => `${v.name} : ${v.gap} h`).join(" | ")
  : "AUCUN constat (le repos reellement ecoule atteint onze heures)"));
const reelDebut = new Date(2026, 9, 24, 22, 0, 0), reelFin = new Date(2026, 9, 25, 8, 30, 0);
dire("  lecture ECOULEE  · instants Berlin = " + ((reelFin - reelDebut) / 36e5) + " h reellement reposees");
dire("");
dire("== CE QUE CELA DIT ==");
dire("  Les deux lois du repos que /plan fait tourner ne repondent PAS la meme");
dire("  chose sur cette nuit-la : l'une compte a l'horloge, l'autre en temps");
dire("  ecoule, et l'ecart vaut exactement une heure. Aucune des deux n'est");
dire("  designee par un texte de la maison comme la bonne.");
