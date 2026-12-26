// K7 · 26.12.2026 — der Weg zur Präsenz-Kontrolle (plan-f49, leser/praesenz1226.js) : was der Schirm « Durchführung » zeigt, sagt Wily denen, die ihn haben. Dieselbe Form wie WEGE in alltagWeg1226.js. PUR.
const SCHIRM = ["einsatzleiter", "teamleiter", "lohn", "chefin", "master", "qm"], LEITUNG = ["einsatzleiter", "teamleiter"], MIT_QM = ["chefin", "master", "qm"];
const w = (muster) => new RegExp(` (?:${muster})(?= )`, "u"), alles = (...m) => (s) => m.every((x) => x.test(s));
const nach = (marke, rollen = SCHIRM) => (s, o) => (rollen.includes(o.drole) ? `plan-f49 ${marke} ${s.trim()}` : "");
const KONTROLLE = w("(?:qualitäts|baustellen|präsenz)? ?kontrollen?|(?:nach)?kontrolliert"), ANDERE = /führerschein|fahrzeug|(?:^|\s)(?:autos?|bus|zoll|polizei|bahn)(?=\s)|\p{L}*fahrt|tüv|quittung|beleg|ausweis|zugang|alkohol|lohn|stunden|wirksam|unterkunft|zimmer/u;

export const PRAESENZ_WEGE = [
  [(s, o) => (LEITUNG.includes(o.drole) || w("schicht\\p{L}*|präsenz\\p{L}*|durchführung").test(s) ? nach("#klaerung")(s, o) : ""), alles(w("klärung(?:en)?")), /lohn|abrechn|leistungsnach|rechnung|(?:^|\s)ln(?=\s)/u],
  [nach("#kuerzer", LEITUNG), alles(w("kürzer|weniger (?:stunden|zeit)"), w("geplant\\p{L}*|(?:im|laut|nach) plan"), w("gearbeitet|geschafft|gemacht|geblieben|da")), /kunde|budget/u],
  [nach("#laenger", LEITUNG), alles(w("länger|mehr (?:stunden|zeit)"), w("geplant\\p{L}*|(?:im|laut|nach) plan"), w("gearbeitet|geschafft|gemacht|geblieben|da")), /kunde|budget/u],
  [nach("#nichtda"), alles(w("wer|welche leute|alle"), w("(?:nicht|nich|ned|net) (?:\\p{L}+ )?(?:erschienen|aufgetaucht|angetreten|gekommen)")), /krank|urlaub|büro|fahr|schulung|gruppe|(?:^|\s)morgen(?=\s)/u],
  [nach("#da"), alles(w("wer|wie viele?|welche leute"), w("anwesend|erschienen")), /nicht|kein|spät|schulung|audit|unterweis|büro|(?:^|\s)morgen(?=\s)/u],
  [nach("#ungemeldet"), alles(w("schicht\\p{L}*|baustellen?"), w("(?:nicht|nich|ned|net) gemeldet|ungemeldet")), /krank|vor ort|(?:^|\s)wer(?=\s)/u],
  [nach("#abweichung"), alles(w("abweichung\\p{L}*|unterschied\\p{L}*|weicht|weichen"), w("plan|planung|geplant\\p{L}*"), w("durchführung|durchgeführt\\p{L}*|wirklich\\p{L}*|tatsächlich\\p{L}*|realität|schicht\\p{L}*|präsenz")), /rechnung|kosten|budget|umsatz/u],
  [nach("#kontrolle"), alles(w("schicht\\p{L}*"), w("(?:nicht|nich|ned|net) abgeschlossen")), null],
  [nach("#abgeschlossen"), alles(w("schicht\\p{L}*|präsenz ?kontrollen?"), w("abgeschlossen\\p{L}*")), /nicht|kein|monat|projekt|auftrag/u],
  [nach("#konstat"), alles(w("durchführung\\p{L}*"), w("fehl\\p{L}*|offen\\p{L}*|nicht|festgestellt|mit|steht|stand|welche")), /abweich|kontroll|lohn|audit/u],
  [(s, o) => (MIT_QM.includes(o.drole) && !/präsenz/u.test(s) ? `qm-f15 #gemacht ${s.trim()}` : nach("#kontrolle #letzte")(s, o)), alles(KONTROLLE, w("wann|letzte\\p{L}*|zuletzt"), w("letzte\\p{L}*|zuletzt")), ANDERE],
  [(s, o) => (MIT_QM.includes(o.drole) && !/präsenz/u.test(s) ? "" : nach("#kontrolle #gemacht")(s, o)), alles(KONTROLLE, w("wie viele?|wieviele?|anzahl|wie oft|welche|wo"), w("gemacht|durch ?geführt|gelaufen|hatten|gab|gabs|erledigt|geschafft|bestätigt|fertig")), /(?:^|\s)(?:nicht|nie|kein\p{L}*|ohne|schlecht\p{L}*)(?=\s)|fehl|führerschein|fahrzeug|(?:^|\s)(?:autos?|bus|zoll|polizei|bahn)(?=\s)|tüv|beleg|ausweis|alkohol|lohn|stunden|wirksam/u],
  [(s, o) => (MIT_QM.includes(o.drole) && !/präsenz/u.test(s) ? "" : nach("#kontrolle")(s, o)), alles(KONTROLLE, w("fehl\\p{L}*|nicht|nie|kein\\p{L}*|ohne|offen\\p{L}*")), ANDERE],
  [nach("#stand"), alles(w("präsenz ?(?:kontrolle)?"), w("wie|was|steht|stand|zeig\\p{L}*")), ANDERE],
];
