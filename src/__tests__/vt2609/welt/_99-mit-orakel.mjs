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
  "sonstigeAntraegeRepository.checkinKorrigieren": "vorschuesse.beantragt",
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
    rec.urteil = "le refus juge l'entrée";
    rec.grund = `l'oracle dit ${z} = 0 au ${r.tag} : l'objet que le geste reprend ne peut pas exister ce jour-là`;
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
