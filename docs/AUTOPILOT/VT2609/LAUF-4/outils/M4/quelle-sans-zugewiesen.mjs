// ============================================================
//  M4 · `koordinationRepository.todoSpeichern` — LE GESTE QUI DIT
//       « ASSIGNÉE PAR » ET OUBLIE « ASSIGNÉE ».
//
//  LA PORTE SONNE, ET SOUS TROIS CONDITIONS (koordination/repository.js:365) :
//      if (!alt && neu.quelle === "zugewiesen" && neu.besitzerRolle)
//        await melde(aufgabeZugewiesenNotif(…));
//
//  LA RAISON EST ÉCRITE, JUSTE AU-DESSUS (`:363-364`) : « Wortlaut 18.07 : une
//  NOUVELLE tâche assignée à une Abteilung → ce profil reçoit la notification
//  (organiser + tenir la Frist). » Les trois conjonctions y sont nommées une à
//  une : NOUVELLE (`!alt`), ASSIGNÉE (`quelle`), À UNE ABTEILUNG
//  (`besitzerRolle`). PREMIÈRE COLONNE : TENUE.
//
//  LES SŒURS FONT PAREIL : dix-huit sites d'envoi dans ce module, et le
//  déclenchement conditionnel est la norme. SECONDE COLONNE : TENUE.
//
//  DONC CE N'EST PAS UN DÉFAUT D'APP, ET LA QUESTION DEVIENT : LE GESTE
//  PORTAIT-IL LE CHAMP ? Mesuré : les quatre gestes en échec portent
//  `besitzerRolle`, ne portent pas d'`id` (donc `!alt` est vrai), et NE
//  PORTENT PAS `quelle`. La condition tombe sur ce seul champ.
//
//  ET LA SECONDE QUESTION — CELLE QUI SÉPARE LE DREHBUCH DE L'APP — A UNE
//  RÉPONSE DANS LA SOURCE : L'ÉCRAN LE PORTE TOUJOURS. Les deux seuls écrans
//  qui assignent une tâche posent les deux champs SUR LA MÊME LIGNE :
//      koordination/components/GfCockpit.jsx:346        quelle: "zugewiesen", zugewiesenVon: akteur,
//      koordination/components/TeamleiterBereich.jsx:521 quelle: "zugewiesen", zugewiesenVon: akteur,
//  DONC UN GESTE QUI PORTE `zugewiesenVon` SANS `quelle` EST UNE FORME QUE
//  L'APP NE PEUT PAS PRODUIRE. C'est un défaut de Drehbuch, et il est
//  détectable mécaniquement — c'est ce que fait cet outil, sur TOUS les
//  gestes de tous les jours, pour ne pas le trouver seulement là où je le
//  cherchais.
//
//  Lecture seule. Sort à 1 si la forme n'est plus détectable comme décrite.
// ============================================================
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../../../../scripts/v10/lauf4/geste-schema.mjs";

const DREH = join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch");
const ECRANS = [
  "src/modules/koordination/components/GfCockpit.jsx",
  "src/modules/koordination/components/TeamleiterBereich.jsx",
];

/** LA PREUVE QUE LES DEUX CHAMPS SONT SOLIDAIRES DANS L'APP : la même ligne. */
const memeLigne = ECRANS.map((f) => {
  const l = readFileSync(join(RACINE, f), "utf8").split("\n");
  const i = l.findIndex((x) => /quelle:\s*"zugewiesen"/.test(x) && /zugewiesenVon/.test(x));
  return { ecran: f, ligne: i + 1, texte: i >= 0 ? l[i].trim() : null };
});

const gestes = [];
for (const f of readdirSync(DREH).filter((x) => x.endsWith(".json"))) {
  const j = JSON.parse(readFileSync(join(DREH, f), "utf8"));
  for (const g of j.gesten || []) {
    const e = g.eingabe || {};
    if (!e || typeof e !== "object" || Array.isArray(e)) continue;
    const aVon = Object.prototype.hasOwnProperty.call(e, "zugewiesenVon") && e.zugewiesenVon;
    const aQuelle = Object.prototype.hasOwnProperty.call(e, "quelle") && e.quelle;
    if (aVon && !aQuelle) gestes.push({ id: g.id, tor: g.tor, fichier: f,
      besitzerRolle: e.besitzerRolle ?? null, id_: e.id ?? null, zugewiesenVon: e.zugewiesenVon });
  }
}

const faits = {
  _quoi: "« ASSIGNÉE PAR » SANS « ASSIGNÉE » : une forme de geste que l app ne peut pas produire. Instruit le 15.10.2026 par M4.",
  solidariteDansLApp: memeLigne,
  gestesQuiDisentVonSansQuelle: gestes.length,
  gestes,
  parPorte: gestes.reduce((m, g) => ({ ...m, [g.tor]: (m[g.tor] || 0) + 1 }), {}),
};

const ecarts = [];
for (const m of memeLigne) if (!m.texte) ecarts.push(`${m.ecran} ne pose plus les deux champs sur la même ligne : la solidarité n est plus prouvée`);
if (!gestes.length) ecarts.push("aucun geste de cette forme : la mesure ne porte sur rien");
// ET CHACUN DOIT ÊTRE UNE CRÉATION (`!alt`), sans quoi la condition tomberait
// pour une AUTRE raison et mon diagnostic serait trop court.
for (const g of gestes) if (g.id_) ecarts.push(`${g.id} porte un id (${g.id_}) : ce n est pas une création, la cause est ailleurs`);
faits.ecarts = ecarts;
faits.verdict = ecarts.length ? "RÉFUTÉE" : "TENUE";
console.log(JSON.stringify(faits, null, 1));
process.exitCode = ecarts.length ? 1 : 0;
