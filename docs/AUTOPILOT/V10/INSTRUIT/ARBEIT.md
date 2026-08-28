# DOSSIER INSTRUIT · KONSTAT K-0062 — compile le 2026-08-28 07:16

L'entree du registre, verbatim :

    {"id":"K-0062","am":"2026-08-28T05:30:32.504Z","art":"konstat","defekt":"n370","schluessel":"n370|les-taux-horaires-vivent-hors-de-la-serrure-de-la-paie","revier":"R01","was":"A JOUER PAR LE MOTEUR — Wilfrid a rendu la main le 28.08 (verbatim : « fais aussi le n370 maintenant », puis « non laisse le moteur le faire »). LE FAIT, RE-MESURE le 28.08 et non herite : le compte p-rolle-verwaltung (role verwaltung, donc SANS lohn.select), connecte en production, obtient par une seule requete REST (GET /rest/v1/app_state?key=eq.app:stammdaten) le blob entier, 13921 signes, dont loehne (12 taux horaires), zuschlaege (2 clefs) et funktionsZusaetze — ET AUSSI dispoPin et chefTel, que le constat d origine ne nommait pas. La serrure de la paie (migration 20260813120000) nomme huit clefs et app:stammdaten n en fait pas partie.","dossier_instruit":"docs/AUTOPILOT/V10/DOSSIERS/N370-SERRURE-DER-LOEHNE.md — LIS-LE EN ENTIER AVANT DE TOUCHER UNE LIGNE. Il porte la voie, les sept points de passage mesures, les quatre pieges, et l ordre des quatre gestes reversibles.","voie":"la serrure couvre state:lohn% par un LIKE : une clef state:lohnsaetze est protegee LE JOUR OU ELLE NAIT, sans toucher ni la migration ni la policy. Les 109 usages de sd.loehne ne changent PAS — sept points de passage seulement (cinq lectures, toutes via normSd ; trois ecritures).","gefahr":"QUATRE PIEGES MESURES, dont le plus vicieux : baustelleCascade.js l.489 reecrit le blob ENTIER a partir d une lecture — s il lit un blob FUSIONNE et le reecrit, il REMET les taux dans app:stammdaten et rouvre la faille EN SILENCE. Les trois autres : le role lohn regle les taux sans avoir l ecran Stammdaten ; le miroir doit connaitre la clef neuve ; la sauvegarde et la sortie d usine doivent la porter, sinon une restauration rend une entreprise sans aucun taux horaire.","beweis_verlangt":"Wortlaut 177, des DEUX cotes, a l ecran et en production, avec les comptes de role deja crees : p-rolle-verwaltung lit toujours app:stammdaten (Mitarbeiter, PSA, adresses) mais SANS un seul taux ; p-rolle-lohn lit ET REGLE les taux comme avant ; la paie d aout d un P-R01-* est au centime identique avant et apres."}

Les clauses citees, verbatim :

[→ (177) LE MOTEUR APPLIQUE LES MIGRATIONS, ET LES ÉPROUVE À L'ÉCRAN.
   Décision de Wilfrid, 27.08.2026, verbatim : « il doit appliquer les
   migration mais les tester sur la console du browser et dans l
   application », précisée dans la même heure : « avant de faire la
   migration il doit tester et verifier tout sur le browser et la
   console , le terminal du browser ».
   LA RÈGLE, qui remplace « le moteur écrit les migrations, il ne les
   applique pas » : le worker APPLIQUE lui-même la migration qu'il a
   écrite, par le mécanisme éprouvé de la maison (sept portes : jeton,
   bonne base lue dans .env, banc à blanc, marqueur exigé pour tout
   geste destructif, photo des lignes AVANT, un seul appel enveloppé
   dans BEGIN/COMMIT, photo APRÈS).
   MAIS D'ABORD, AVANT DE FAIRE LA MIGRATION : il TESTE ET VÉRIFIE
   TOUT au navigateur — l'écran, la console, et le terminal du
   navigateur — et il ÉCRIT cet état AVANT. Sans lui, « ça marche »
   ne veut rien dire : on ne saurait pas si la migration a réparé,
   cassé, ou rien changé. C'est le différentiel de la maison appliqué
   à la base : état AVANT, migration, état APRÈS, comparaison.
   Puis il la PROUVE, et la preuve
   n'est pas le SQL : ① la CONSOLE DU NAVIGATEUR sur la production,
   qui doit rester muette (aucune erreur neuve PAR RAPPORT À L'ÉTAT
   AVANT) ; ② l'APPLICATION
   elle-même, jouée à l'écran sur les surfaces que la migration touche
   — ce qui marchait avant marche encore, et ce que la migration
   promettait est vrai. Un privilège retiré se vérifie des DEUX côtés :
   celui qui devait perdre a perdu, celui qui devait garder a gardé.
   Sans ces deux preuves, la migration n'est pas appliquée : elle est
   seulement partie. Une migration DESTRUCTIVE garde sa règle propre :
   le marqueur explicite ne se pose jamais par le worker.]

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:20 — …","am":"2026-08-27T12:00:46.645Z","art":"konstat","defekt":"n370","schluessel":"n370|la-serrure-de-la-paie-nomme-huit-cles-le-taux-vit-dans-une-neuvieme","revier":"R01","was":"LA SERRURE DE LA PAIE NOMME HUIT CLES, ET LE TAUX HORAIRE VIT DANS UNE NEUVIEME. La migration du 13.08 (20260813120000_app_s…

Un fait deja constate ne se re-declare pas : il se CITE, et le tick
juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;
va les lire a la source avant d'ecrire qu'un fait est neuf.

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "n370|les-taux-horaires-vivent-hors-de-la-serrure-de-la-paie".
