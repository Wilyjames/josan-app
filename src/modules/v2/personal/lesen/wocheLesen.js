// ============================================================
//  V2 · R-B · LECTURE MINIMALE DU WOCHENPLAN (lecture seule). Décision REPRISE du 16.12 : le lecteur ne passe plus par
//  lib/woche.js, qui charge lib/lohn.js. « La paie, on ne la lit même pas. »
//  Ce fichier lit les MÊMES champs que `weekEinsaetze` (woche.js:835) et n'importe que des modules sans paie
//  (vérifié par le banc `reinheit.test.js`) :
//   · un jour compte s'il est planifié (`tagGeplant`, lib/tagMarken.js) ;
//   · la personne effective d'une cellule : « abgerechnet » prime sur « gemeldet », avec son identifiant (`abMaId` ou
//     `maId`) — la règle d'`effektiveZelle` (woche.js:821), recopiée en trois lignes faute de module sans paie ;
//   · une Schicht « Storniert » ou « Ausfallschicht … » n'a personne sur place : la règle de `niemandVorOrt`
//     (woche.js:1175), que le Matériel et l'Unterkunft appliquent déjà. ÉCART CONNU avec `geplanteSchicht` : celle-ci
//     suit le statut de paie (`statusWirkung`) et compte un « Ausfallschicht bezahlt » ; pour savoir qui est
//     DISPONIBLE, personne n'est allé sur le chantier, donc il ne compte pas ici ;
//   · l'heure : `splitUhrzeit` (lib/format.js) ; la fonction : `normFunktion` (lib/funktionen.js) ;
//     la Sollbesetzung : `sollNormalisieren` (lib/sollBesetzung.js).
//  N'est PAS repris : le constat d'exécution (`durchfuehrungStatus`), propre à la paie et au Nachweis.
// ============================================================
import { tagGeplant } from "../../../../lib/tagMarken.js";
import { clean, splitUhrzeit } from "../../../../lib/format.js";
import { normFunktion } from "../../../../lib/funktionen.js";
import { sollNormalisieren } from "../../../../lib/sollBesetzung.js";
import { plusTage } from "../../kern/index.js";

/** La personne effective d'une cellule (règle d'`effektiveZelle`). */
export function zellePerson(pd) {
  const z = pd && typeof pd === "object" ? pd : {};
  const ab = clean(z.abgerechnet), gm = clean(z.gemeldet);
  if (ab) return { name: ab, maId: clean(z.abMaId) };
  if (gm) return { name: gm, maId: clean(z.maId) };
  return { name: "", maId: "" };
}

/** Personne sur place ? (règle de `niemandVorOrt`) */
export const vorOrt = (status) => { const s = clean(status); return !(s === "Storniert" || /^Ausfallschicht/i.test(s)); };

/** Le lundi « AAAA-MM-JJ » d'une semaine (`week.monday`, ISO ou Date), lu en heure de Berlin. */
function montag(monday) {
  const d = new Date(monday);
  if (isNaN(d)) return "";
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

/** Les Schichten des semaines lues, au format de `planLesen` : une par Kasten et par jour planifié. */
export function schichtenAusWochen(weeks) {
  const out = [];
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.monday || !Array.isArray(w.blocks)) continue;
    const mo = montag(w.monday);
    if (!mo) continue;
    w.blocks.forEach((b, bi) => {
      if (!b) return;
      for (let d = 0; d < 7; d++) {
        const D = (b.days && b.days[d]) || {};
        if (!tagGeplant(D)) continue;
        const [von, bis] = splitUhrzeit(D.uhrzeit);
        const titel = (b.titles && (b.titles[d] || b.titles.find(Boolean))) || "—";
        const personen = [], offenePosten = [];
        for (const p of Array.isArray(b.pers) ? b.pers : []) {
          const pd = p && p.perDay && p.perDay[d];
          if (!pd) continue;
          const wer = zellePerson(pd);
          const funktion = normFunktion(pd.funktion) || clean(pd.funktion);
          if (!wer.name) { if (funktion) offenePosten.push(funktion); continue; }
          if (!vorOrt(D.status)) continue;
          personen.push({ maId: wer.maId, name: wer.name, funktion, zweitfunktion: normFunktion(pd.zweitfunktion) || "" });
        }
        out.push({ engagementId: `${w.tag}|${bi}|${d}`, baustelle: clean(titel), datum: plusTage(mo, d), von: von || "", bis: bis || "",
          soll: sollNormalisieren(b.soll), personen, offenePosten, storniert: !vorOrt(D.status) });
      }
    });
  }
  return out;
}
