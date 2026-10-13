// ============================================================
//  13.10.2026 · LAUF 4 — LES 99 NON TRANCHÉES, PASSÉES AU JALON QUOTIDIEN.
//
//  Ordre de la deuxième adjointe : la forme la plus fréquente des 99 est un ÉTAT DU MONDE que le
//  sol n'avait pas prévu, et l'oracle des 21 jours sait ce que le monde porte à chaque jour.
//
//  LA SEULE RÈGLE QUE L'ORACLE PEUT PROUVER, et je m'y tiens : si le compteur que le geste touche
//  est à ZÉRO le jour où il est joué, l'objet que le geste veut reprendre, corriger ou retirer ne
//  peut pas exister, et la ligne rejoint la famille « le refus juge l'entrée ». C'est tranché, pas
//  devine. Si le compteur n'est pas à zéro, l'oracle sait qu'il y a des objets mais pas LEQUEL est
//  dans QUEL état : la ligne reste non tranchée, AVEC sa raison. Un rangement de force enverrait
//  quelqu'un réparer ce qui va bien.
//
//  LA TABLE DE CORRESPONDANCE CI-DESSOUS EST UN JUGEMENT, et c'est pour cela qu'elle est écrite ici
//  au lieu d'être devinée dans le code : chaque porte est rattachée au compteur du jalon qui dit si
//  sa matière existe. Une porte sans compteur ne se tranche pas, et elle le dit.
//
//  Usage :  node src/__tests__/vt2609/welt/_99-mit-orakel.mjs <classement.json> <sortie.json>
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";

const ZAEHLER = {
  "kraftstoffRepository.lohnabzugVorschlagen": "lohnabzuege.anzahl",
  "kraftstoffRepository.lohnabzugZuruecknehmen": "lohnabzuege.anzahl",
  "materialRepository.rueckgabeEinreichen": "material.ausgaben",
  "materialRepository.nichtErhaltenZuruecknehmen": "material.ausgaben",
  "materialRepository.transferBuchen": "material.ausgaben",
  "materialRepository.verlustZuruecknehmen": "material.ausgaben",
  "verwaltungRepository.schulungWiederherstellen": "schulungen",
  "verwaltungRepository.schulungLoeschen": "schulungen",
  "bueroRepository.eintragen": "bueroTage",
  "bueroRepository.monatOeffnen": "bueroTage",
  "bueroRepository.konditionEntfernen": "bueroTage",
  "zeitbefundRepository.istSetzen": "schichten",
  "zeitbefundRepository.melden": "schichten",
  "zeitbefundRepository.qualifizieren": "schichten",
  "fuhrparkRepository.kfzKostenLoeschen": "kfzKosten",
  "fuhrparkRepository.zuordnungPeriodeSpeichern": "kfzKosten",
  "rechnungRepository.aufheben": "rechnungen",
  "rechnungRepository.zeitraumZuordnen": "rechnungen",
  "statistikRepository.rechnungZeitraumSetzen": "rechnungen",
  "sonstigeAntraegeRepository.abzugStornieren": "vorschuesse.beantragt",
  // 13.10.2026 au soir — les portes de la paie, que le jalon sait désormais trancher : son état de
  // Freigabe et ses dossiers de clarification sont entrés dans les compteurs.
  "lohnRepository.freigeben": "lohnFreigabe.freigegeben",
  "lohnRepository.freigabeZuruecknehmen": "lohnFreigabe.freigegeben",
  "lohnKlaerungRepository.fallVerwerfen": "lohnKlaerung.faelle",
  "lohnKlaerungRepository.freigabeZuruecknehmen": "lohnKlaerung.faelle",
  "lohnKlaerungRepository.verwerfenZuruecknehmen": "lohnKlaerung.faelle",
  "sonstigeAntraegeRepository.checkinKorrigieren": "vorschuesse.beantragt",
};

// CE QUE SIGNIFIE UN ZÉRO, PORTE PAR PORTE. Pour la plupart, un compteur à zéro veut dire que
// l'objet que le geste reprend n'existe pas encore : le refus juge l'entrée. Pour les portes de la
// paie c'est autre chose, et le nuancer est tout l'intérêt de la mesure : le calendrier ne libère
// AUCUNE paie dans la fenêtre et n'ouvre AUCUN dossier de clarification, donc un geste qui attend
// « déjà libéré » ne demande pas un objet absent, il demande un état que SEUL un geste antérieur
// de sa propre chaîne peut créer. L'oracle prouve que le monde ne le fournit pas ; la ligne va donc
// à l'ordre de la chaîne, et pas à l'entrée. Ranger les huit avec les 238 aurait envoyé les lots
// chercher un champ manquant là où il manque un geste.
// 13.10.2026 au soir — LA DÉCISION PAIE DE LA COORDINATION DÉPLACE CES HUIT LIGNES UNE SECONDE
// FOIS. J'avais mesuré qu'elles demandent un état que seul un geste antérieur peut créer, et je
// les avais rangées à l'ordre de la chaîne. La coordination tranche que ce geste ne SERA PAS créé,
// par dessein : libérer la paie en pleine fenêtre verrouillerait des mois et changerait les
// écritures de tout le test, et changer le monde invaliderait tout ce qui a été mesuré dessus, les
// jalons en tête. Une ligne qui attend un état que le monde ne fournira JAMAIS n'attend donc pas
// un ordre : elle attend le mauvais résultat. Son attendu se corrige vers l'état réel, paie non
// libérée, compteur à zéro, et le refus ou l'absence EST le bon résultat. Précédent : la
// Schlussrechnung. L'exception est au lot : s'il montre, règle métier citée, que l'entreprise
// réelle libérerait la paie dans la fenêtre, le Drehbuch gagne le geste créateur à son jour.
const URTEIL_BEI_NULL = {
  "lohnRepository.freigeben": "attendu à corriger vers l'état réel du monde",
  "lohnRepository.freigabeZuruecknehmen": "attendu à corriger vers l'état réel du monde",
  "lohnKlaerungRepository.fallVerwerfen": "attendu à corriger vers l'état réel du monde",
  "lohnKlaerungRepository.freigabeZuruecknehmen": "attendu à corriger vers l'état réel du monde",
  "lohnKlaerungRepository.verwerfenZuruecknehmen": "attendu à corriger vers l'état réel du monde",
};

const [, , quelle, ziel] = process.argv;
const c = JSON.parse(readFileSync(quelle, "utf8"));
const orakel = JSON.parse(readFileSync("src/__tests__/vt2609/welt/orakel.json", "utf8"));
const plat = (x, p = "") => Object.entries(x).flatMap(([k, v]) =>
  (v && typeof v === "object" && !Array.isArray(v)) ? plat(v, `${p}${k}.`) : [[`${p}${k}`, v]]);
const jour = (iso) => (orakel.tagesJalon.tage[iso] ? Object.fromEntries(plat(orakel.tagesJalon.tage[iso])) : null);

const out = { _: "Les 99 lignes non tranchées des VERGLEICH, passées au jalon quotidien de l'oracle. Tranchée = le compteur que la porte touche est à ZÉRO le jour du geste, donc son objet ne peut pas exister. Non tranchée = l'oracle sait qu'il y a des objets mais pas lequel est dans quel état, et la raison est écrite.",
  vomOrakelEntschieden: [], weiterOffen: [] };
for (const r of c.zuEntscheiden.je) {
  const z = ZAEHLER[r.tor];
  const j = jour(r.tag);
  const rec = { ...r, zaehler: z || null };
  if (!j) { rec.grund = `le jour ${r.tag} est hors de la fenêtre de l'oracle (26.11 au 16.12)`; out.weiterOffen.push(rec); continue; }
  if (!z) { rec.grund = `aucun compteur du jalon ne dit si la matière de ${r.tor} existe : l'oracle ne peut pas trancher sans deviner`; out.weiterOffen.push(rec); continue; }
  rec.wert = j[z];
  if (Number(j[z]) === 0) {
    rec.urteil = URTEIL_BEI_NULL[r.tor] || "le refus juge l'entrée";
    rec.grund = URTEIL_BEI_NULL[r.tor]
      ? `l'oracle dit ${z} = 0 au ${r.tag}, et il vaut 0 TOUS les jours de la fenêtre et des sept jours d'hiver : le monde ne fournit JAMAIS cet état, et la décision paie du 13.10 dit qu'il ne le fournira pas, par dessein. L'attendu se corrige donc vers l'état réel, et le refus ou l'absence est le bon résultat`
      : `l'oracle dit ${z} = 0 au ${r.tag} : l'objet que le geste reprend ne peut pas exister ce jour-là`;
    out.vomOrakelEntschieden.push(rec);
  } else {
    rec.grund = `l'oracle dit ${z} = ${j[z]} au ${r.tag} : la matière existe, mais le jalon ne dit pas lequel est dans quel état`;
    out.weiterOffen.push(rec);
  }
}
// Pour chaque ligne que l'oracle ne tranche pas, QUEL instrument la trancherait. C'est la part
// utile du rendu : une ligne non tranchée avec son instrument est une file de travail, une ligne
// non tranchée sans rien est un reste. Et deux de ces instruments ne sont pas le mien, par nature.
const INSTRUMENT = [
  ["la matrice des droits et l'ACTEUR du geste",
    /Keine Berechtigung|Rolle|darf (nicht|im|die|der|das)|Nur (die|der|wer)|Profil/i,
    "le fait qui tranche est QUI joue le geste, et il est dans le Drehbuch, pas dans le monde : un oracle du monde ne peut pas et ne doit pas le trancher"],
  ["l'ordre de la chaîne : le geste qui crée l'objet doit être joué d'abord",
    /bereits|schon|nicht im Papierkorb|zum Zurücknehmen|zwischenzeitlich|nicht mehr|kein[e]? \w+ (zum|gefunden)/i,
    "l'objet est un artefact d'un geste ANTÉRIEUR de la même chaîne (une marque de lecture, une corbeille, un pas de chaîne, une restauration) : aucun compteur du monde ne le suit, parce que ce n'est pas un fait du monde"],
];
for (const r of out.weiterOffen) {
  const t = `${r.attendu} ${r.obtenu}`;
  const i = INSTRUMENT.find(([, re]) => re.test(t));
  r.instrument = i ? i[0] : "à nommer à la main";
  if (i) r.warumNichtDasOrakel = i[2];
}
const parInstrument = out.weiterOffen.reduce((o, r) => ((o[r.instrument] = (o[r.instrument] || 0) + 1), o), {});
out.compte = { entschieden: out.vomOrakelEntschieden.length, offen: out.weiterOffen.length,
  ohneZaehler: out.weiterOffen.filter((r) => !r.zaehler).length,
  mitZaehlerAberNichtNull: out.weiterOffen.filter((r) => r.zaehler).length, parInstrument };
writeFileSync(ziel, JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.compte));
console.log("par instrument :", JSON.stringify(parInstrument));
