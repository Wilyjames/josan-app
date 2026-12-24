# ma:zwei_geraete_1224 — coupure et deux appareils : rien en double, rien de bloqué, et l'écran dit « gesendet » (MA-3, 24.12.2026, audit F2)

**Clé** : `read_from["ma:zwei_geraete_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration.
Modules : `src/lib/nachsendenDoppelt1224.js` (annoncé à `storage.js` par `src/lib/nachsendenAnbinden1224.js`), `src/modules/chat/eingangWarten.js`, `src/lib/gesendet1224.js`, `src/lib/wartetHier1224.js`.
**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → l'app d'hier. Un avis d'arrivée gardé sur un téléphone part quand même au retour du réseau.

## Les défauts, vus au banc (360, 4G faible 1,5 Mbit/s et 300 ms, coupure au milieu)

1. Une Krankmeldung, un Urlaub ou un Tankbeleg fait sans réseau, puis refait sur le second téléphone : il arrivait deux fois.
2. Une Schicht confirmée sans réseau, puis aussi sur le second téléphone : la réponse restait en file pour toujours, « wird automatisch gesendet » n'était pas vrai.
3. Une demande déposée sans réseau arrivait, mais son avis (`team_eingang_melden`) était perdu : l'Abteilung ne voyait pas l'Eingang.
4. Au retour du réseau, la barre disparaissait sans dire que tout était parti. App rouverte une heure après : l'écran de connexion ne disait pas que des saisies attendaient.

## Clé AN

- Le même geste déjà au serveur (même personne, même genre, mêmes jours ; ou même Tankung, même montant qui la couvre en entier) ne repart pas, ni ses cloches. Une remarque, une pièce jointe, un kilomètre ou un montant différent : les deux restent.
- Une réponse à une Schicht se juge à la Schicht. Même réponse : rien à faire. Deux réponses différentes de la personne : la plus récente vaut, l'autre reste tracée. Réponse du bureau ou plan renuméroté : comme hier, une personne tranche.
- Bautagebuch dans la même fraction de seconde (`20261224011400_bautagebuch_stand_1224.sql`) : l'app dit au serveur quelle version elle a lue. Une autre est arrivée entre-temps : rien n'est écrit, l'app réunit et renvoie. Migration pas posée : comme avant.
- L'avis d'arrivée attend sur le téléphone et part seul, une fois.
- « Alles gesendet. Deine Eingaben sind angekommen. » (6 s, écran du Mitarbeiter), seulement quand tout est parti et que rien n'a été refusé ni jeté.
- Écran de connexion : « Auf diesem Gerät liegen noch nicht gesendete Eingaben. … » tant que l'appareil garde quelque chose. Aucun nom ni nombre.
- Sans carte lue, la dernière valeur du serveur gardée par l'appareil répond (`v2:schalter_gemerkt`).

- Bautagebuch : avant d'envoyer la feuille, l'app relit l'entrée du jour et réunit les deux. Textes et photos des deux appareils restent ; un élément changé des deux côtés est gardé deux fois ; Wetter et Temperatur n'ont qu'une valeur, la plus récente, et la feuille nomme l'autre. Elle dit « Zu diesem Tag gab es schon einen anderen Eintrag. Beide sind jetzt zusammen gespeichert. » Clé éteinte : la dernière feuille arrivée remplace, champ par champ (l'ancienne valeur reste dans `korrekturen`).

- PSA-Bestätigung : par Schicht, au nom. Avant, la même personne qui confirmait sur deux téléphones gardait une saisie bloquée pour toujours sur le premier (mesuré au banc ; un collègue qui confirme ne gênait pas). Maintenant une seule reste, sans phrase, et le retrait part aussi.

- Ist-Zeit et Anwesenheit : jugées par Schicht, plus sur toute la liste. Avant, un seul téléphone sans réseau suffisait : si un collègue entrait ses heures entre-temps, la saisie restait bloquée pour toujours. Maintenant elle part. La même personne a entré deux fois : la plus récente vaut, l'autre est tracée au Verlauf, et la barre dit « Alles gesendet. Du hattest zweimal eingetragen, es gilt deine neuere Eingabe. » Heures déjà vues par le bureau, Schicht passée à quelqu'un d'autre, semaine renumérotée : comme hier, une personne tranche. Une saisie bloquée avant la pose se libère à l'ouverture suivante.

- Leistungsnachweis : par Schicht, la pièce entière. Avant, celui envoyé sans réseau du premier téléphone remplaçait sans un mot celui du second, pourtant plus récent. Maintenant le plus récent vaut, l'autre est tracé, et la barre dit la même phrase. Accepté par le bureau entre-temps : il reste. Refusé par le bureau : le refus visait l'ancien, le nouveau part. Autre Baustelle sous le même numéro : une personne tranche.

- Un « Ja » donné à Wily sans réseau (app du Mitarbeiter) : avant, rien ne partait et il fallait redire oui. Maintenant l'ordre attend sur le téléphone, la carte dit « wartet auf Netz », et il part seul au retour du réseau, sur tous les onglets et même si l'app a été fermée. Le même jeton est gardé : le serveur ne le prend qu'une fois. Un refus du serveur se dit avec son motif. Un ordre avec photo (Krankenschein, Tankbeleg, Notfall-Tankung, Rückgabe) la fait choisir au « Ja » ; elle attend avec les fichiers et part avec l'ordre. Module : `src/modules/assistent/jaWarten1224.js`, essai `src/__tests__/wily-ja-ohne-netz-1224.test.js`.

## Toujours (sans la clé)

- « 1 Änderung wartet — … sie **wird** automatisch gesendet » (hier « werden »). Une saisie qui attend une décision n'est plus promise « automatisch ».

Essais : `src/__tests__/nachsenden-doppelt-1224.test.js`, `src/__tests__/gesendet-1224.test.js`, `src/modules/bautagebuch/__tests__/zusammen-1224.test.js`. À l'écran : `scripts/ma-sachen-1223/proben/netz-mitte.js`.
