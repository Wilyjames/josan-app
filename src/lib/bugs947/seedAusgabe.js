// ============================================================
//  BUGS-947 · L01 · defaut 47 (route par L16) — LE FICHIER QU'ON DONNE
//  AUX EMPLOYES EMPORTAIT LES PIN ET LES TAUX HORAIRES DE TOUT LE MONDE.
//
//  CE QUI SE PASSAIT. `exportSeedApp` fabrique un HTML autonome, et son
//  propre toast dit a quoi il sert : « an die Mitarbeiter weitergeben ».
//  Il y embarquait :
//
//      stammdaten:{...data.stammdaten, dispoPin:"x…", rollen:{...ROLLEN_DEF}}
//
//  Autrement dit : une LISTE NOIRE de deux champs, et TOUT LE RESTE part.
//  Partaient donc, dans un fichier remis a chaque salarie :
//    · `loehne` — les taux horaires de toute la maison ;
//    · par fiche : `pin` (le code d'acces du collegue), `tel`,
//      `notfallName`, `notfallTel`, `start` (le domicile), `geburtstag` ;
//    · `noten` — les notes portees sur les gens ;
//    · `kunden` / `kundenStammdaten`, `chefTel`, `schreibrechte`.
//
//  Un salarie ouvrait le fichier, lisait le PIN d'un collegue, et se
//  connectait a sa place.
//
//  LA REGLE EST UNE LISTE BLANCHE, ce que L16 demandait expressement :
//  une liste noire oublie le champ ajoute demain, une liste blanche le
//  retient par defaut. Ce qui part est ce dont la LECTURE DU PLAN a
//  besoin, et rien de plus. Le banc epingle la liste : un champ sensible
//  qui reviendrait dans le seed fait rougir une mesure.
//
//  CE QUE CETTE REGLE NE REPARE PAS, ET QUI EST UNE DECISION, PAS UN
//  OUBLI : en retirant `pin`, le fichier remis n'a plus de quoi valider
//  une connexion de salarie. C'etait son SEUL acces encore ouvert (les
//  PIN de role partent deja vides par `ROLLEN_DEF`, et `dispoPin` est
//  deja remplace par un aleatoire). Le rendre a nouveau connectable
//  demanderait une empreinte au lieu du code en clair — or un PIN a
//  quatre chiffres se retrouve par force brute hors ligne quelle que
//  soit l'empreinte, et `crypto.subtle` n'existe pas toujours sur une
//  page ouverte en file://. Ce choix-la revient a Wilfrid ; il est ecrit
//  dans RAPPORT-L01.md avec le moyen de revenir en arriere en une ligne.
// ============================================================

/** Les champs de haut niveau que la lecture du plan a besoin de lire.
 *  Tout ce qui n'est pas la ne quitte pas la maison.
 */
export const SEED_STAMMDATEN_FELDER=[
  "baustellenAdr",      // les adresses des chantiers : le plan les montre
  "doppelfunktionen",   // les doubles fonctions d'une vacation
  "fahrzeugKostenTag",  // le cout jour d'un vehicule, lu par l'ecran du plan
  "funktionen",         // les fonctions, affichees sur chaque vacation
  "imports",            // la trace des imports, affichee en pied d'ecran
  "istToleranz",        // la tolerance de pointage, lue par la saisie du MA
  "kombinationen",      // les combinaisons de fonctions
  "pausenregel",        // la regle de pause, lue par le calcul des heures
  "preis",              // le prix du carburant
  "psa",                // la liste PSA, affichee avec la vacation
  "social",             // les liens publics, deja publics
  "urlaubTage",         // le droit a conges standard
  "verbrauch",          // la consommation standard
  "verbrauchBus",
  "vertragStunden",
  "zielStunden",
];

/** Les champs d'une fiche de personne qui partent. `pin` n'y est PAS, et
 *  c'est tout l'objet de la correction. `tel`, `notfallName`, `notfallTel`,
 *  `start` et `geburtstag` n'y sont pas non plus : lire un plan n'a pas
 *  besoin du domicile ni du contact d'urgence de ses collegues.
 */
export const SEED_MITARBEITER_FELDER=["id","name","sprache","setupOk"];

/** Les jours feries, et eux seuls, dans `zuschlaege` : le plan en a besoin
 *  pour peindre un jour ferie. Les REGLES de majoration, elles, sont de la
 *  paie et restent a la maison.
 */
function feiertageVon(sd){
  const z=sd&&sd.zuschlaege;
  const f=z&&z.feiertage;
  return Array.isArray(f)?{feiertage:f.map(x=>x)}:null;
}

/** Les stammdaten reduites a ce qui part. `dispoPin` est remplace par la
 *  valeur que l'appelant fournit (un aleatoire), et `rollen` par des PIN
 *  vides : les deux portes de la Disposition restent fermees.
 */
export function seedStammdaten(sd,{dispoPin,rollen}={}){
  const aus={};
  const quelle=sd||{};
  for(const k of SEED_STAMMDATEN_FELDER){
    if(quelle[k]!==undefined)aus[k]=quelle[k];
  }
  aus.mitarbeiter=(Array.isArray(quelle.mitarbeiter)?quelle.mitarbeiter:[]).map(m=>{
    const f={};
    for(const k of SEED_MITARBEITER_FELDER){
      if(m&&m[k]!==undefined)f[k]=m[k];
    }
    return f;
  });
  const fe=feiertageVon(quelle);
  if(fe)aus.zuschlaege=fe;
  aus.dispoPin=dispoPin;
  aus.rollen=rollen?{...rollen}:{};
  return aus;
}

/** Les champs dont la PRESENCE dans un seed est un defaut. Le banc s'en
 *  sert pour mesurer la sortie sur des donnees vraies.
 */
export const SEED_VERBOTEN=["loehne","noten","kunden","kundenStammdaten","chefTel",
  "schreibrechte","verbunden","austritte","funktionsZusaetze","fuelBudget"];
export const SEED_VERBOTEN_MA=["pin","tel","notfallName","notfallTel","notfall","start","geburtstag"];
