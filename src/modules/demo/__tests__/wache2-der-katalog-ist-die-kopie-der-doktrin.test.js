// ============================================================
//  GARDE ② : LE CATALOGUE EST LA COPIE DE LA DOCTRINE, PAS UNE SECONDE
//  DOCTRINE.
//
//  LA DOCTRINE TIENT EN UNE PHRASE, elle est du 41 et du 41bis : ce qui se
//  paramètre reste, ce qui se saisit part. Elle est écrite, une seule fois, en
//  JavaScript : la liste « KOMPLETT_LEEREN » et les huit magasins que la
//  sortie d usine traite en MIXTE, dans « src/modules/demo/global.js ».
//
//  LE 12.09.2026, LA MÊME PHRASE A ÉTÉ ÉCRITE UNE SECONDE FOIS, en SQL, table
//  par table, dans « public.tabellen_klassen ». Il le fallait : la donnée vit
//  désormais aux deux étages, et une table ne sait pas dire d elle même si
//  elle porte un réglage ou une saisie. Mais deux écritures de la même règle
//  divergent toujours, et la divergence est SILENCIEUSE : la sortie d usine
//  du premier étage garde une chose, celle du second l emporte, personne ne
//  le voit, et on ne s en aperçoit qu au premier vrai jour d exploitation,
//  quand le chiffre qui manque ne se relit plus nulle part.
//
//  CE BANC EST LE SEUL QUI TIENNE LES DEUX ENSEMBLE. Il ne redit jamais quelle
//  clef se vide : il le LIT dans « KOMPLETT_LEEREN », et pour les magasins
//  mixtes il ne le lit même pas, il le MESURE en exécutant vraiment la sortie
//  d usine sur un monde semé. Puis il confronte cette mesure au catalogue lu
//  dans les migrations. Si les deux ne disent plus la même chose, il nomme la
//  table, la clef et le sens de l écart.
//
//  LES DEUX EXCEPTIONS DE LE PROPRIÉTAIRE, DU 12.09, QU IL FAUT CONNAÎTRE PAR LEUR
//  NOM SOUS PEINE DE ROUGIR SUR UNE DÉCISION LÉGITIME :
//   ① la grille des forfaits de coûts (« kostenmodell_saetze ») est du
//      paramétrage, alors qu elle partage un tiroir du magasin avec les
//      factures et les dépenses, qui partent. Ces montants ne se relisent
//      nulle part ailleurs dans l app ; perdus, il faut les redemander à la
//      comptabilité, et entre temps la rentabilité par chantier est fausse EN
//      SILENCE, puisqu une grille vide se calcule très bien et rend zéro.
//   ② le carnet à souches des documentations (« dokumentation_nummernkreise »)
//      est du paramétrage, alors que la clef dont il naît est vidée. C est la
//      seule des décisions de ce jour dont les conséquences sortent des murs :
//      un compteur remis à zéro redonne un numéro déjà parti chez un client,
//      un assureur ou une administration, et cela ne se rattrape pas une fois
//      le papier sorti.
//
//  ET LA RAISON DE FOND POUR LAQUELLE CE BANC DOIT LES NOMMER, plutôt que de
//  les déduire : ces deux lignes du catalogue ne portent PAS de « quelle_key ».
//  Leur lien avec la clef dont elles naissent n a jamais été écrit. Aucun
//  contrôle automatique ne peut donc les voir, ni dans un sens ni dans l autre.
//  Tant que ce lien manque, elles vivent ici, avec leur motif. Le jour où une
//  migration l écrit, le contrôle ① les attrapera tout seul et ce bloc pourra
//  redevenir une simple vérification de classe.
//
//  CE QUE CE BANC NE TIENT PAS, ET IL FAUT LE SAVOIR. Le catalogue ne porte la
//  clef d origine que sur les lignes de PARAMÉTRAGE, trente six sur deux cent
//  quatorze. Les cent soixante trois lignes de saisie n en portent aucune :
//  elles viennent de la photographie de masse, qui a classé « tout le reste »
//  sans nommer personne. On peut donc contrôler qu une clef VIDÉE n a pas
//  laissé de table du côté qui survit, et c est le contrôle ① ; on ne peut PAS
//  contrôler l inverse, à savoir que chaque clef vidée a bien au second étage
//  une table qui disparaîtra. Ce contrôle là ne pourra s écrire que le jour où
//  « quelle_key » sera renseigné sur les lignes de saisie. En attendant, le
//  contrôle ④ n en garde que l ombre : il exige au moins qu une migration ait
//  NOMMÉ la clef, ce qui prouve que le déversement l a vue, pas qu il l a bien
//  rangée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { werksReset, KOMPLETT_LEEREN } from "../global.js";
import { migrationsBild } from "../../../lib/__tests__/_katalog-aus-den-migrationen.mjs";

const bild = migrationsBild();
const GLOBAL_QUELLE = fs.readFileSync(
  path.resolve(process.cwd(), "src", "modules", "demo", "global.js"), "utf8");

// ------------------------------------------------------------
//  LES DEUX DÉCISIONS DU 12.09, ET RIEN D AUTRE. Cette liste est fermée : un
//  troisième nom qui y entrerait sans une décision de le propriétaire ferait taire le
//  contrôle ① exactement là où il sert.
// ------------------------------------------------------------
const AUSNAHMEN = [
  {
    tabelle: "kostenmodell_saetze",
    magasin: "state:finanzen",
    motif: "Décision de le propriétaire du 12.09.2026 : « les forfaits de coûts restent, les factures et les dépenses partent ». "
      + "Ce sont des réglages posés une fois pour toutes ; ils ne se relisent nulle part ailleurs, et une grille vide "
      + "se calcule très bien en rendant zéro, donc la perte serait silencieuse.",
  },
  {
    tabelle: "dokumentation_nummernkreise",
    magasin: "state:dokumentationen",
    motif: "Décision de le propriétaire du 12.09.2026. Un compteur remis à zéro redistribue un numéro déjà parti sur du papier : "
      + "la documentation remise à un client, un assureur ou une administration se retrouverait avec un sosie. "
      + "Le conserver ne coûte rien : ni nom, ni euro, ni chantier, seulement une année et un dernier numéro.",
  },
];
const istAusnahme = (tabelle) => AUSNAHMEN.some((a) => a.tabelle === tabelle);

// ------------------------------------------------------------
//  LE SEMIS DES MAGASINS MIXTES. Ce n est pas une doctrine, c est de la
//  matière : chaque champ porte un objet reconnaissable, et c est la sortie
//  d usine elle même qui décidera, en tournant, lequel survit. Les formes
//  suivent celles que les lecteurs attendent (« RESET_DEFAULTS » de
//  lib/backup.js) : rendre un objet là où une liste est attendue ne vide pas
//  un écran, il le casse.
// ------------------------------------------------------------
const SEMIS = {
  "state:material": {
    inventar: [{ id: "i1", name: "Leitkegel", bestand: 200 }],
    qrEinzelKategorien: { atws: true },
    bewegungen: [{ id: "b1" }], rueckgaben: [{ id: "r1" }],
    vorschlagEntscheidungen: { v1: "ja" }, audit: [{ id: "a1" }],
  },
  "state:fuhrpark": {
    fahrzeuge: [{ id: "f1", kennzeichen: "KL-JO-1" }], einstellungen: { verbrauch: 7 },
    zuordnungen: [{ id: "z1" }], ereignisse: [{ id: "e1" }], kfzKosten: [{ id: "k1" }],
  },
  "state:verwaltung": {
    dokumentTypen: [{ id: "d1" }], maDokumente: [{ id: "md1" }], maFunktionen: { m1: ["150"] },
    psaArtikel: [{ id: "psa1" }], schulungen: [{ id: "s1" }], kostenPositionen: [{ id: "kp1" }],
    medizinischZugriffe: [{ id: "mz1" }], psaBestellungen: [{ id: "pb1" }],
    urlaubKonto: { m1: { anspruch: 30, uebertrag: 5, genommen: 12, gebuchteAntraege: { a1: { tage: 12 } } } },
    urlaubFreigaben: { a1: { status: "freigegeben" } },
  },
  "state:statistik": { kostenmodell: [{ id: "km1" }], eigeneKosten: [{ id: "ek1" }], zuordnungen: { b1: "p1" } },
  // 12.09.2026 (Wortlaut n°217 ②) — LE CARNET À SOUCHES DES DOCUMENTATIONS
  // devient MIXTE : ses lignes partent, son COMPTEUR reste. Un numéro déjà
  // parti sur du papier ne doit jamais être réémis. Le semis porte donc les
  // DEUX faces, sinon la garde ne mesurerait que celle qui l'arrange :
  // `eintraege` doit disparaître, `zaehler` doit survivre.
  "state:dokumentationen": {
    eintraege: [{ id: "DOK-2026-VW-0002-v1", nummer: "DOK-2026-VW-0002", von: "Anna Müller" }],
    zaehler: { "verwaltung|2026": 2 },
  },
  "state:finanzen": {
    kostenmodell: [{ id: "km-1", kat: "PSA/Kleidung", betrag: 35, einheit: "monat_ma" }],
    margeZiel: 20, matpreise: { schotter: 42 }, reglinks: { "R-2026-001": "VT2609-B01" },
    rechnungen: [{ id: "r1" }], ausgaben: [{ id: "a1" }], regZeit: { "R-2026-001": { von: "2026-09-01" } },
  },
  "state:fuelreq": {
    anfragen: [{ id: "a1" }], transaktionen: [{ id: "t1" }], belege: [{ id: "b1" }],
    bewegungen: [{ id: "bw1" }], konten: { m1: { saldo: 12 } }, chats: [{ id: "c1" }],
    rueckzahlungen: [{ id: "rz1" }], lohnabzuege: [{ id: "la1" }], belegverluste: [{ id: "bv1" }],
  },
  "state:unterkunft": {
    unterkuenfte: [{ id: "u1", name: "Haus Fulda", plaetze: 10, betten: [{ id: "bt1" }],
      belegungen: [{ maId: "m1" }], zahlungen: [{ id: "p1" }] }],
  },
  "state:koordination": { todos: [{ id: "t1" }], ziele: [{ id: "z1" }], berichte: [{ id: "ber1" }] },
};

/** Un champ « porte encore quelque chose » : une liste non vide, un objet non
 *  vide, ou une valeur simple posée. Une liste vide n est pas une survivance,
 *  c est la forme que la sortie d usine rend pour ne pas casser les écrans. */
const traegtNoch = (v) => {
  if (v == null) return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") return Object.keys(v).length > 0;
  return true;
};

/** Les magasins que la sortie d usine traite en MIXTE, lus dans son corps.
 *  On lit la liste, jamais le partage : le partage se mesure en tournant. */
function gemischteMagazine() {
  const von = GLOBAL_QUELLE.indexOf("// 3) Les magasins MIXTES");
  const bis = GLOBAL_QUELLE.indexOf("// 4) Le PLAN");
  if (von < 0 || bis < 0 || bis < von) {
    throw new Error("le bloc des magasins MIXTES de werksReset ne se laisse plus repérer dans global.js : "
      + "ce banc lirait alors une liste vide et rendrait un vert sur du vide");
  }
  const bloc = GLOBAL_QUELLE.slice(von, bis);
  return [...new Set([...bloc.matchAll(/sSet\("(state:[a-z_]+)"/g)].map((m) => m[1]))];
}

/** Les tables du catalogue nées d une clef donnée, par classe. */
const tabellenVon = (key) => [...bild.klassen]
  .filter(([, v]) => v.quelle_key === key)
  .map(([tabelle, v]) => ({ tabelle, klasse: v.klasse }));

describe("garde ② ① · une clef vidée ne laisse pas de table du côté qui survit", () => {
  it("aucune table née d une clef de KOMPLETT_LEEREN n est classée « referenz » ou « system »", () => {
    const fautives = [...bild.klassen]
      .filter(([tabelle, v]) => v.quelle_key
        && KOMPLETT_LEEREN.includes(v.quelle_key)
        && v.klasse !== "betrieb" && v.klasse !== "gemischt"
        && !istAusnahme(tabelle))
      .map(([tabelle, v]) => ({ tabelle, klasse: v.klasse, clef: v.quelle_key }));
    expect(fautives, "Ces tables sont la copie d une clef que la sortie d usine VIDE, et le catalogue les range du côté "
      + "de ce qui SURVIT. Les deux étages ne disent plus la même chose : le jour où la lecture bascule sur les tables, "
      + "les données de recette resteront dans l app après une remise à neuf, sans que rien ne l annonce. Il faut trancher "
      + "et écrire la décision d un seul côté : soit la clef sort de KOMPLETT_LEEREN parce que c est du paramétrage, soit "
      + `la table devient « betrieb ». ${JSON.stringify(fautives)}`).toEqual([]);
  });

  it("et réciproquement, une table de saisie ne se réclame pas d une clef qui survit", () => {
    const suspectes = [...bild.klassen]
      .filter(([, v]) => v.klasse === "betrieb" && v.quelle_key
        && v.quelle_key.startsWith("state:") && !KOMPLETT_LEEREN.includes(v.quelle_key)
        && !gemischteMagazine().includes(v.quelle_key))
      .map(([tabelle, v]) => ({ tabelle, clef: v.quelle_key }));
    expect(suspectes, "Ces tables se disent nées d une clef que la sortie d usine ne touche PAS et ne partage pas non "
      + "plus champ par champ, et elles se donnent pourtant pour de la saisie. L un des deux étages va perdre ce que "
      + `l autre garde. Le sens de l écart se tranche à la clef, pas à la table. ${JSON.stringify(suspectes)}`).toEqual([]);
  });
});

describe("garde ② ② · les magasins mixtes, mesurés en faisant le geste", () => {
  beforeEach(async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
    for (const [k, v] of Object.entries(SEMIS)) await sSet(k, JSON.parse(JSON.stringify(v)));
  });

  it("le semis couvre tous les magasins mixtes que la sortie d usine traite", () => {
    const manquants = gemischteMagazine().filter((k) => !SEMIS[k]);
    expect(manquants, "La sortie d usine partage désormais un magasin de plus, et ce banc ne le sème pas : il ne "
      + "mesurera donc rien pour lui, et le trou passera au vert. Ajoute son semis ci dessus, avec la forme que ses "
      + `lecteurs attendent. ${JSON.stringify(manquants)}`).toEqual([]);
  });

  it("ce qui reste au premier étage a une maison au second", async () => {
    await werksReset("Banc", "master", "garde des deux étages");
    const ecarts = [];
    for (const key of gemischteMagazine()) {
      if (!SEMIS[key]) continue;
      const nach = (await sGet(key, {})) || {};
      const ueberlebt = Object.keys(SEMIS[key]).filter((f) => traegtNoch(nach[f]));
      if (ueberlebt.length === 0) continue;                 // rien ne survit : ce magasin n a pas de paramétrage à loger
      const daheim = tabellenVon(key).filter((t) => t.klasse !== "betrieb");
      const parAusnahme = AUSNAHMEN.filter((a) => a.magasin === key);
      if (daheim.length === 0 && parAusnahme.length === 0) {
        ecarts.push({ magasin: key, survivent: ueberlebt, tables_connues: tabellenVon(key) });
      }
    }
    expect(ecarts, "Pour ces magasins, la sortie d usine GARDE des champs au premier étage, et le catalogue ne connaît "
      + "au second aucune table qui survive : tout ce qui en est né est classé « betrieb », donc destiné à disparaître. "
      + "Le même geste gardera et détruira la même chose selon l étage. Ce qui reste à trancher est l un des deux : ou "
      + "bien ces champs sont de la saisie, et la sortie d usine du premier étage doit les vider aussi, ou bien ils sont "
      + "du paramétrage, et la table qui les porte doit changer de classe, avec son motif, dans une migration. "
      + `${JSON.stringify(ecarts)}`).toEqual([]);
  });

  it("le geste agit encore : il garde et il vide, dans les mêmes magasins", async () => {
    // LE CONTRE TÉMOIN, sans lequel le contrôle précédent serait un vert sur
    // du vide. Si la sortie d usine ne retirait plus rien nulle part, « ce qui
    // survit a une maison au second étage » resterait vrai en ne mesurant plus
    // aucun partage. On exige donc que le partage existe encore, à l échelle
    // de l ensemble : magasin par magasin la règle serait fausse, parce que le
    // logement vide ses places et ses paiements DANS chaque fiche, sans perdre
    // le champ qui les porte.
    await werksReset("Banc", "master", "garde des deux étages");
    let bleibt = 0;
    let geht = 0;
    for (const key of gemischteMagazine()) {
      if (!SEMIS[key]) continue;
      const nach = (await sGet(key, {})) || {};
      for (const f of Object.keys(SEMIS[key])) (traegtNoch(nach[f]) ? bleibt++ : geht++);
    }
    expect(geht > 0 && bleibt > 0,
      `la sortie d usine ne partage plus rien dans les magasins mixtes (gardés : ${bleibt}, vidés : ${geht}). `
      + "Ou bien le partage a été défait sans que personne le dise, ou bien le semis de ce banc ne porte plus les "
      + "champs que le geste vise, et la mesure du contrôle précédent ne vaut alors plus rien").toBe(true);
  });
});

describe("garde ② ③ · les deux décisions de le propriétaire, nommées, et pas une de plus", () => {
  it("les deux tables sont bien du paramétrage dans le catalogue", () => {
    const perdues = AUSNAHMEN
      .map((a) => ({ ...a, klasse: (bild.klassen.get(a.tabelle) || {}).klasse || "absente" }))
      .filter((a) => a.klasse !== "referenz")
      .map((a) => ({ tabelle: a.tabelle, klasse: a.klasse, motif: a.motif }));
    expect(perdues, "Une décision prise sur dossier le 12.09 vient d être défaite par une migration. Ce ne sont pas des "
      + "lignes de catalogue comme les autres : chacune a été posée à le propriétaire parce que les deux réponses se défendaient, "
      + "et le motif est écrit ici pour que personne n ait à la reprendre de mémoire. Si elle doit changer, elle se "
      + `retranche, elle ne se corrige pas. ${JSON.stringify(perdues)}`).toEqual([]);
  });

  it("la liste des exceptions reste fermée", () => {
    // Une exception n existe que tant que son lien vers la clef n est pas
    // écrit. Le jour où « quelle_key » est renseigné, le contrôle ① sait la
    // voir tout seul, et garder le nom ici ferait taire ce contrôle.
    const inutiles = AUSNAHMEN
      .map((a) => ({ ...a, quelle: (bild.klassen.get(a.tabelle) || {}).quelle_key || null }))
      .filter((a) => a.quelle);
    expect(inutiles, "Ces exceptions portent désormais leur clef d origine dans le catalogue : le contrôle ① les "
      + "attrape tout seul, et les laisser ici le rendrait aveugle sur elles. Retire les de AUSNAHMEN et vérifie que le "
      + `contrôle ① reste vert, ce qui prouvera que la décision a survécu. ${JSON.stringify(inutiles)}`).toEqual([]);
    expect(AUSNAHMEN.length, "la liste des exceptions n a que deux entrées, celles du 12.09 ; une troisième ne "
      + "s ajoute pas dans un banc, elle se décide, et la décision s écrit d abord dans la migration").toBe(2);
  });
});

describe("garde ② ④ · aucune clef de la doctrine n est inconnue du second étage", () => {
  it("chaque clef vidée est nommée par au moins une migration", () => {
    const inconnues = KOMPLETT_LEEREN.filter((k) => !bild.texte.includes(k));
    expect(inconnues, "Ces clefs se vident au premier étage et aucune migration ne les a jamais nommées : rien n a été "
      + "déversé pour elles, ou le déversement les a oubliées. Tant que la lecture reste sur le magasin, le geste est "
      + "juste ; le jour de la bascule, ce sont des données de recette qui survivront à une remise à neuf, et dans ce "
      + `sens là le défaut ne se voit pas, il se découvre. ${JSON.stringify(inconnues)}`).toEqual([]);
  });
});
