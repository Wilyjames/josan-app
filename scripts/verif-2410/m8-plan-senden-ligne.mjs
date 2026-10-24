// ============================================================
//  MESURE M8 (lot verif-anforderungen-2410) — CE QUE LA LIGNE « PLAN SENDEN »
//  DIT, ET CE QU'ELLE TAIT.
//
//  Les Wortlaute (src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx
//  l.5-11, et planSenden.js l.101-106) : « Le chiffre entre parentheses... si
//  c est le nombre de personnes qui n ont pas encore recu leur plan, c est
//  tres faux. Quand on clique, ca doit envoyer le planning chez tous les
//  mitarbeiter ; si un mitarbeiter a deja recu le planning, ca ne doit plus
//  envoyer a ce mitarbeiter-la. » — et le compte ne doit pas etre « le compte
//  brut des noms du plan (39, qui comptait aussi les noms sans fiche) ».
//
//  Le script fabrique la Lage et RECOMPOSE le texte de la ligne exactement
//  comme le composant le compose (PlanSendenKnopf.jsx l.31, l.40-44), pour
//  lire ce qu'un Einsatzleiter voit. Aucune ecriture, aucun envoi.
// ============================================================
import { planSendenLage } from "../../src/modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../src/modules/bestaetigung/logic.js";

let rouges = 0;
const dit = (nom, ok, detail) => { if (!ok) rouges += 1; console.log(`  ${ok ? "OK   " : "ROUGE"} ${nom}${detail ? " — " + detail : ""}`); };

const WEEK = { tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z", blocks: [] };
const EINS = [
  { name: "Anna Muster", block: 0, tag: 0 },
  { name: "Bernd Beispiel", block: 0, tag: 1 },
  { name: "Ohne Akte Eins", block: 1, tag: 2 },
  { name: "Ohne Akte Zwei", block: 1, tag: 3 },
];
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-bernd", name: "Bernd Beispiel" }] };

/** Le texte de la ligne, recompose comme PlanSendenKnopf.jsx le compose. */
function ligne(lage) {
  if (!lage.mitFiche.length) return null;                     //  l.31 : la ligne DISPARAIT
  const n = lage.zuSenden.length;
  const etat = n ? `${n} / ${lage.mitFiche.length} haben den Plan noch nicht erhalten`
    : "Alle Eingeplanten haben den Plan erhalten";            //  l.40-42
  const ambre = lage.veraltet.length ? ` | ⚠ ${lage.veraltet.length} Änderungen noch nicht gesendet` : "";
  return `${etat}${ambre}${n ? `  [bouton: Plan an alle senden (${n})]` : "  [aucun bouton]"}`;
}

console.log("① rien n'est encore parti (4 eingeplante, 2 avec fiche) :");
const L1 = planSendenLage({ week: WEEK, waState: {}, stammdaten: STAMM, eins: EINS });
console.log(`   alle=${L1.alle.length} [${L1.alle.join(", ")}]`);
console.log(`   mitFiche=${L1.mitFiche.length}  offen=${L1.offen.length}  zuSenden=${L1.zuSenden.length}`);
console.log(`   ligne : « ${ligne(L1)} »`);
const sansAkte = L1.alle.filter((x) => !L1.mitFiche.includes(x));
dit("la Lage SAIT qui est eingeplant sans fiche", sansAkte.length === 2, `[${sansAkte.join(", ")}]`);
dit("le chiffre n'est PAS le compte brut des noms du plan", L1.zuSenden.length === 2 && L1.alle.length === 4, `${L1.zuSenden.length} et non ${L1.alle.length}`);
dit("la LIGNE nomme les eingeplante sans fiche", /ohne|Akte|Kontaktdaten/i.test(String(ligne(L1))),
  "la ligne ne dit que « 2 / 2 » : les 2 sans fiche ne sont NULLE PART a l'ecran");

console.log("\n② tout le monde (avec fiche) a recu :");
const ws = { [wKey(WEEK.tag, "Anna Muster")]: "2026-10-24T12:00:00.000Z", [wKey(WEEK.tag, "Bernd Beispiel")]: "2026-10-24T12:00:00.000Z" };
const L2 = planSendenLage({ week: WEEK, waState: ws, stammdaten: STAMM, eins: EINS });
console.log(`   ligne : « ${ligne(L2)} »`);
dit("la ligne ne dit pas « TOUS » quand 2 eingeplante sur 4 n'ont rien recu",
  !/Alle Eingeplanten haben den Plan erhalten/.test(String(ligne(L2))),
  "elle affirme « Alle Eingeplanten haben den Plan erhalten » alors que 2 eingeplante n'ont pas de fiche et ne recevront jamais rien");

console.log("\n③ cas limite : AUCUN eingeplanter n'a de fiche :");
const L3 = planSendenLage({ week: WEEK, waState: {}, stammdaten: { mitarbeiter: [] }, eins: EINS });
console.log(`   alle=${L3.alle.length}  mitFiche=${L3.mitFiche.length}  ligne : ${ligne(L3) === null ? "ABSENTE (le composant rend null)" : `« ${ligne(L3)} »`}`);
dit("la ligne existe encore pour DIRE que personne ne peut etre atteint", ligne(L3) !== null,
  "elle disparait : 4 hommes eingeplant, aucun avis possible, et l'ecran est MUET");

console.log("\n④ la regle « qui a deja recu n'est plus derange » :");
const ws1 = { [wKey(WEEK.tag, "Anna Muster")]: "2026-10-24T12:00:00.000Z" };
const L4 = planSendenLage({ week: WEEK, waState: ws1, stammdaten: STAMM, eins: EINS });
dit("un seul reste a servir", L4.offen.length === 1 && L4.offen[0] === "Bernd Beispiel", `offen=[${L4.offen.join(", ")}]`);
dit("la graphie divergente ne fait pas deux hommes",
  planSendenLage({ week: WEEK, waState: {}, stammdaten: STAMM,
    eins: [...EINS, { name: "Anna  Muster", block: 2, tag: 4 }] }).mitFiche.length === 2);

console.log("\n⑤ le rappel d'assistance (modification APRES envoi) :");
const WOCHE_STAND = { tag: WEEK.tag, monday: WEEK.monday, blocks: [{
  titles: ["B1"], days: [{ sid: "s1", stand: { am: "2026-10-24T14:00:00.000Z", von: "EL" } }],
  pers: [{ perDay: [{ gemeldet: "Anna Muster", maId: "ma-anna" }] }] }] };
const L5 = planSendenLage({ week: WOCHE_STAND, waState: ws, stammdaten: STAMM, eins: EINS });
dit("envoye PUIS modifie -> veraltet nomme l'homme", L5.veraltet.length === 1 && L5.veraltet[0] === "Anna Muster", `veraltet=[${L5.veraltet.join(", ")}]`);
console.log(`   ligne : « ${ligne(L5)} »`);

console.log(`\nM8 : ${rouges} ROUGE(S)`);
process.exit(rouges ? 1 : 0);
