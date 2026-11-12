# Le cahier du 25.07 — comment je vais m'y prendre

> Ceci est ma consigne à moi-même : le cahier de le propriétaire traduit en travail exécutable,
> dans mes mots. Le texte qui fait foi reste `CAHIER-2026-07-25.md` — celui-ci dit
> seulement dans quel ORDRE, et POURQUOI cet ordre-là.

## Ce que j'ai compris, en une phrase

L'application sait faire beaucoup de choses, mais chaque module raconte sa propre version
de la vérité. Le cahier demande qu'il n'y en ait plus qu'une : **un statut de Schicht qui
décide pour tout le monde**, **une trace qui n'oublie rien**, et **des calculs de paie qui
tiennent devant un contrôleur**.

## L'ordre, et sa raison

Je ne prends pas les chapitres dans l'ordre du cahier. Je les prends dans l'ordre des
**dépendances**, parce que faire l'inverse obligerait à tout refaire deux fois.

### Bloc 1 — LE SOCLE (rien ne tient sans lui)

**1.1 · Le statut d'une Schicht décide pour tous.**
Aujourd'hui chaque module réinterprète `gelöscht`, `storniert`, `Ausfall bezahlt` et
`Ausfall unbezahlt` à sa façon. Une seule fonction doit trancher, et tous doivent la
consulter : Lohn, LN, Wochenbilanz, statistiques, matériel, carburant, Unterkunft.
*Pourquoi d'abord :* c'est le tableau du cahier (§1). Tant qu'il n'est pas central, chaque
correction ailleurs se fera sur du sable.

**1.2 · La trace universelle.**
Un helper unique que chaque repository appelle : quoi, quand, qui, ancien statut → nouveau,
motif, pièce jointe. Jamais le nom de la Baustelle tout seul — toujours daté.
*Pourquoi tôt :* écrire vingt Verlauf à la main, c'est vingt occasions d'en oublier un.

**1.3 · Sans confirmation, rien ne remonte.**
Une Schicht non confirmée ne produit ni heure, ni ligne de paie, ni LN, ni droit à une
demande de carburant. Après la fin de la Schicht, seul l'Einsatzleiter peut confirmer
rétroactivement. Et une confirmation d'hier ne confirme jamais ce qu'on ajoute demain.

**1.4 · Gelöscht = cascade automatique, documentée** *(Wortlaut 04.08, n° 40)*.
Une Schicht/Baustelle supprimée entraîne TOUT ce qui s'y rattache, partout, sans
nettoyage manuel d'un admin — et seul l'historique de suppression reste archivé.
Auditer et compléter `lib/baustelleCascade.js` jusqu'à couvrir tout (confirmations,
LN, Tankbelege, matériel, chat, notifications, Durchführung, Ist, Hinweise, stats).

### Bloc 2 — L'ARGENT (le plus coûteux si c'est faux)

**2.1 · Grundlohn individuel + Zusatz par fonction.**
15 €/h de base, +1 € Bahnerder, +2 € ATWS. Et **aucun** Zusatz sur UP, Krank, Urlaub,
Feiertag — ces heures se paient au Grundlohn nu.
*(Wortlaut 04.08, n° 37 : les montants se règlent DANS L'APP — Grundlohn par
Mitarbeiter, Zusatz par code de fonction, tenus par le Lohn-Manager. Rien en dur.)*

**2.2 · Vertragsarten et AZK.**
Geringfügig 36 h (SAKRA) ou 40 h, Teilzeit 80/100 h avec ou sans Zuschläge, Werkstudent
80 h, Vollzeit 168 h. Au-delà du contrat, l'excédent tombe dans l'AZK : Aufbau, Abbau,
solde précédent, nouveau solde.

**2.3 · Baustelle et bureau, séparés.**
Deux calculs qui ne se mélangent jamais, même pour la même personne. Le bureau suit ce que
le Lohnmanager saisit et valide, pas l'Einsatztabelle.

**2.4 · Le Nachweis mensuel, par Mitarbeiter.**
Le template VIDE est livré (04.08) : `docs/vorlagen/Vorlage_Nachweis_leer.pdf`, décodé
cellule par cellule dans `docs/VORLAGE-NACHWEIS.md` — en-tête, damier des compteurs par
code, tableau journalier (als/von/bis/Pause/Std./ÜZ/NZ/SZ/FZ/Baustelle/VMA), panneau
Lohnkosten avec les taux imprimés (ÜZ 25 % · NZ 25 % · SZ 50 % · FZ 100 %), chaîne AZK
(NEU = Vormonat + Aufbau − Abbau). L'app le génère rempli des valeurs de chacun.

**2.5 · Lohnsteuerklasse 1 à 6**, et les congés reportés remis à zéro le **30 mars**.

### Bloc 3 — LES DEUX MODULES QUI N'EXISTENT PAS

**3.1 · Unterkunft.** Adresse, Baustelle, distance, occupants, périodes, fin de contrat,
coût, capacité, taux d'occupation. Une colonne 🏠 à côté de chaque Mitarbeiter dans le
plan. Et le repérage de ce qui coûte pour rien : logements vides, sous-occupés, devenus
inutiles après un changement de planning, contrats qui expirent.

**3.2 · Fahrgemeinschaft.** Conducteurs, passagers, véhicules, capacité, départs,
destinations. Géré à deux mains — Einsatzplanung et Fuhrpark — pour arrêter les trajets en
double et les voitures qui roulent à vide.

### Bloc 4 — CE QUI EXISTE MAIS PAS ASSEZ

**4.1 · Matériel.** Transfert d'une Baustelle à l'autre avec les deux noms et le motif ;
acceptation totale, refus, ou réception partielle documentée ; annulation d'une Ausgabe
avec retour au stock ; les statuts qui ne disparaissent pas avant clarification
(ausstehend, unterwegs, nicht geliefert, abgelehnt, teilweise, fehlgeschlagen, storniert).

**4.2 · Carburant.** Plusieurs PDF par demande ; OCR multi-tickets et Multitank ; blocage
tant que la Schicht n'est pas confirmée ; adresses allemandes réelles vérifiées ;
Belegverlust une fois par mois et par personne, enregistrable par le seul Tank-Manager ;
avance non remboursée sur Schicht annulée = argent manquant.

**4.3 · Présence réelle et LN.** Ce qui était prévu contre ce qui s'est passé : présents,
absents, remplacements, fonctions réellement tenues, horaires réels. Le SAKRA le
documente ; le LN-Manager peut questionner l'Einsatzleiter, et la réponse reste attachée à
la Schicht.

**4.4 · SAKRA-Kanal.** Destinataire individuel, pièces jointes, rapport lié à une Schicht.

**4.5 · Verwaltung.** Document manquant, expiré, invalide ou non vérifié → ni
planification, ni libération du salaire. Les échéances visibles dans les trois écrans.
Urlaubsantrag : modèle téléchargeable, rempli, redéposé, suivi (eingereicht → in Prüfung →
genehmigt / abgelehnt).

**4.6 · Baustellen-Postfach restructuré, en osmose** *(Wortlaut 04.08, n° 36)*.
Repenser la structure du Postfach de chaque chantier — les pièces (LN, Rechnungen,
Tankbelege, documents) rangées par période et par type, lisibles d'un coup d'œil — et
le brancher des deux sens : tout ce qu'un module produit pour un chantier s'y retrouve
sans double saisie, tout ce qui s'y décide se reflète chez les modules concernés.

### Bloc 5 — LA FORME

**5.1 · Planification sans limite** (plusieurs décennies), archivage automatique, et rien
de perdu quand on rouvre un ancien planning.
**5.2 · Aufgabenverwaltung** : attribution simple, priorité, échéance, pièces jointes.
**5.3 · Menus** : Material / Material QR / Lohn / Lohn automatisch / Lohnmonat /
Stundenlohn se recoupent — les regrouper, une fonction à un seul endroit.

### Bloc 6 — LA CLÔTURE DU CHANTIER *(Wortlaut 04.08, n° 41-42 — à la FIN, pas avant)*

**6.1 · Sortie d'usine.** Remise à neuf complète : restent intacts les comptes et
invitations (toutes les personnes connectées), et les bases de référence de chaque
Abteilung — Mitarbeiter, catalogue des fonctions, Fuhrpark, Lager, rôles, réglages.
TOUTES les saisies fictives de test partent — plannings, confirmations, LN,
Tankbelege, chats, notifications, protocoles de test. Zéro SAISIE d'exploitation,
pas zéro CONFIGURATION *(précision 41bis du 04.08)*.

**6.2 · La démo partagée, en ligne.** Un interrupteur global que SEUL le master
actionne : branché, toute personne qui se connecte est automatiquement en démo —
interactive, en ligne, partagée entre tous — et rien n'y compte dans le réel.
Mécanique visée : les écritures basculent vers un espace de clés `demo:` séparé
(le mode démo local par navigateur existe déjà ; celui-ci est GLOBAL et commun).
Débranché, chacun retrouve l'app réelle intacte.

**6.3 · La grande recette finale** *(Wortlaut 04.08, n° 43)*. Des tests
ultra-puissants sur TOUS les scénarios possibles, tous les modules, tous les
profils de bout en bout — chaque défaillance corrigée dans la foulée. Sans
agents parallèles : le banc vitest existant s'étend, un scénario à la fois.

### Contrôle transversal — à chaque bloc *(Wortlaut 04.08, n° 39)*

**Synchronicité & Echtzeit.** Toute modification se reflète immédiatement dans les
modules concernés, sans double saisie ni rechargement manuel. À vérifier à CHAQUE
livraison, pas une fois à la fin. **Notifications optimisées** : bonnes personnes,
bon moment, zéro doublon, actionnables (le clic ouvre la chose visée), remplacement
des anciennes quand elles portent sur le même objet.

## Comment je travaille

- **Un bloc à la fois, livré et déployé** avant d'ouvrir le suivant. Un gros paquet qui
  ne part jamais ne sert à personne.
- **La logique d'abord, l'écran ensuite.** Une règle métier se teste sans navigateur.
- **Chaque règle à UN seul endroit.** Si je dois l'écrire deux fois, c'est que le premier
  endroit était le mauvais.
- **Je vérifie dans le navigateur** à chaque fois — les tests ne voient pas tout (un
  ré-export oublié a déjà rendu une page blanche pendant que 12 tests étaient verts).
- **Rien d'automatique n'est définitif** sans qu'un humain libère — la règle du 25.07 vaut
  pour tout ce qui suit.

## Ce que je ne peux pas faire

Ce cahier représente plusieurs semaines. Je ne le finis pas en une fois et je ne vais pas
prétendre le contraire. Ce qui est en revanche vrai : chaque bloc part en production dès
qu'il est fini, donc l'app s'améliore en continu au lieu d'attendre un grand soir.

**Deux choses ne dépendent que de le propriétaire**, et je ne peux pas les faire à sa place :
- confirmer la mise en page exacte du Vorlage-Nachweis (le PDF est un scan, je n'ai pu en
  extraire que la liste des colonnes, qu'il a heureusement écrite dans son texte) ;
- dire quel Grundlohn et quel Zusatz s'appliquent réellement à chaque fonction — je mets
  la mécanique en place, les montants sont les siens.
