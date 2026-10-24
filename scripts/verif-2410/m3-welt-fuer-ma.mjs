// ============================================================
//  MESURE M3 (lot verif-anforderungen-2410) — CE QUE LE MITARBEITER VOIT
//  D'UNE SEMAINE NON ENVOYEE, SUR LA TETE POSEE.
//
//  Deux exigences se croisent sur le MEME fabricant (`weltFuerMa`,
//  src/modules/einsatzsteuerung/planSenden.js:68) :
//   ① 4e ordre du 24.10 (planSenden.js l.44-46) — « La confirmation, la
//     notification et meme le fait que la Schicht apparaisse dans le compte
//     du Mitarbeiter : il faut d'abord qu'on appuie sur Plan senden. »
//   ② 5e ordre du meme jour — « le collaborateur doit avoir la possibilite
//     de naviguer meme dans les semaines futures ».
//
//  Le script joue la MEME semaine KW44 dans le format que la production
//  stocke (packWeek, src/lib/woche.js:437) et dans le format que le banc
//  `plan-senden-nur-neue.test.js:18` epingle (jour nu), a deux instants.
//  `weltFuerMa` est appele comme le portail l'appelle (App.jsx:19594 :
//  TROIS arguments, `heute` absent) et aussi avec un `heute` explicite.
// ============================================================
import { weltFuerMa, schichtFreigegeben } from "../../src/modules/einsatzsteuerung/planSenden.js";
import { berlinTag } from "../../src/lib/dates.js";

const MONTAG_PROD = "2026-10-25T23:00:00.000Z";   //  KW44 comme la production la stocke
const MONTAG_BANC = "2026-10-26";                 //  KW44 comme le banc l'ecrit
const NAME = "Anna Muster";

const woche = (monday) => ({ tag: "26.10-01.11.26", monday, blocks: [{
  titles: ["Baustelle 1"], days: [{ sid: "s1" }],
  pers: [{ perDay: [{ gemeldet: NAME, maId: "ma-anna", abgerechnet: NAME }] }],
}] });
const welt = (monday) => ({ weeks: [woche(monday)], stammdaten: { mitarbeiter: [{ id: "ma-anna", name: NAME }] } });

function messen(etikett, monday, heute) {
  const W = welt(monday);
  const porte = schichtFreigegeben({ tag: W.weeks[0].tag, monday, name: NAME, waState: {}, heute });
  const w = weltFuerMa(W, NAME, {}, heute);
  const zelle = w.weeks[0].blocks[0].pers[0].perDay[0];
  const sichtbar = !!(zelle && zelle.gemeldet);
  console.log(`${etikett}`);
  console.log(`  monday=${monday}  (lundi de Berlin ${berlinTag(monday) || "—"})  heute=${heute || "(defaut UTC)"}`);
  console.log(`  porte « semaine commencee ou envoyee » : ${porte}`);
  console.log(`  case du MA apres weltFuerMa           : ${JSON.stringify(zelle)}`);
  console.log(`  -> il NAVIGUE : ${sichtbar ? "OUI" : "NON"}   | il peut BESTAETIGEN : ${sichtbar ? "OUI" : "NON"}`);
  return { porte, sichtbar };
}

console.log("AUCUN envoi n'a eu lieu (waState vide) dans les quatre mesures.\n");
// ① Le DIMANCHE qui precede le lundi de Berlin : la semaine est encore A VENIR.
const a = messen("① format PRODUCTION · dimanche 25.10 (veille du lundi de Berlin)", MONTAG_PROD, "2026-10-25");
// ② Le samedi : deux jours avant.
const b = messen("\n② format PRODUCTION · samedi 24.10", MONTAG_PROD, "2026-10-24");
// ③ Le meme cas dans le format du banc.
const c = messen("\n③ format du BANC (jour nu) · dimanche 25.10", MONTAG_BANC, "2026-10-25");
// ④ Comme le portail appelle vraiment : sans `heute`.
const d = messen("\n④ format PRODUCTION · appel du portail (App.jsx:19594, sans `heute`)", MONTAG_PROD, undefined);

const rouges = [];
if (a.sichtbar) rouges.push("① le dimanche, la semaine NON ENVOYEE s'ouvre : plan, Bestaetigung et cloche sans « Plan senden » (4e ordre viole)");
if (!b.sichtbar) rouges.push("② le samedi, la semaine est VIDEE : aucune navigation possible (5e ordre viole)");
if (c.sichtbar) rouges.push("③ format du banc : la porte s'ouvre aussi");
console.log(`\nM3 : ${rouges.length} ROUGE(S)`);
rouges.forEach((r) => console.log(`  · ${r}`));
console.log(`  (④ suit ① ou ② selon la date du jour de la machine : ${d.sichtbar ? "ouvert" : "vide"})`);
process.exit(rouges.length ? 1 : 0);
