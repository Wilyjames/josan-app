# Faire repartir les mails de connexion : la page à recopier (23.12.2026)

Ces mails sont l'**invitation** et le **mot de passe oublié**. Fais les pas dans l'ordre, et passe au suivant seulement quand « Vérifier » est bon. Personne d'autre que toi ne tape un mot de passe.
Les noms de menus viennent de l'aide de Strato et de Supabase : un mot peut différer un peu à l'écran.

## Pas 0. Sans Strato : les invitations par Microsoft (2 minutes)
1. Dans l'app : **Projekte & Nachträge › LN-Versand (E-Mail) › Absender**, choix « Standard (alle Projekte) ».
2. Ligne **« Absender für Einladungen »** : choisis une adresse. Seules celles dont la Testmail a réussi sont proposées.
- **Vérifier :** le message « Gespeichert. » apparaît et l'adresse reste choisie. Les invitations et « Erneut senden » partent alors par Microsoft.
- **Reste à faire :** « Passwort vergessen? » passe toujours par Strato. Il faut donc aussi les pas 1 à 7.

## Pas 1. Strato : la facture
1. Espace client Strato, choisis le paquet qui porte **josyan.net**. Le 01.10. il était encore verrouillé après ton paiement.
2. Regarde les factures ouvertes. Si tout est payé et qu'il reste rouge, appelle Strato : « Das Paket ist bezahlt, bitte entsperren. »
- **Vérifier :** le paquet n'est plus marqué « gesperrt ».

## Pas 2. Strato : la boîte et son mot de passe
1. Ouvre le Webmail de Strato avec l'adresse qui envoie les mails de l'app (elle commence par « info »).
2. Le mot de passe ne marche plus ? Donnes-en un nouveau dans la gestion des e-mails de Strato, et garde-le pour le pas 6.
- **Vérifier :** depuis ce Webmail, envoie-toi un mail. Il arrive.

## Pas 3. Strato : SPF (dit qui a le droit d'envoyer)
1. **Domains › Domainverwaltung ›** roue dentée de **josyan.net › DNS › TXT- und CNAME-Records**.
2. Zone **« STRATO SPF-Regel »** : choisis la règle des serveurs mail de Strato, puis enregistre.
3. Seulement si cette règle n'est pas proposée, crée une ligne **TXT**, préfixe vide, valeur :
```
v=spf1 include:_spf.strato.com ~all
```
Une seule ligne « v=spf1 » par domaine. S'il y en a déjà une, n'en ajoute pas : envoie une photo de la page à COORD2.
- **Vérifier :** la règle est encore là quand tu rouvres la page. L'effet peut prendre jusqu'à 24 heures.

## Pas 4. Strato : DKIM (la signature)
Rien à faire : Strato signe tout seul les mails envoyés par ses serveurs.
- **Vérifier :** au pas 7, ligne DKIM.

## Pas 5. Strato : DMARC (ce qu'on fait d'un faux)
1. Même page que le pas 3. Zone DMARC : désactive la règle de Strato, pour ne pas en avoir deux.
2. Crée une ligne **TXT**, préfixe `_dmarc`, valeur :
```
v=DMARC1; p=none
```
« none » veut dire : on observe, rien n'est bloqué.
- **Vérifier :** une seule ligne `_dmarc` dans la liste.

## Pas 6. Supabase : l'expéditeur (staging d'abord, puis production)
**Authentication › Emails › SMTP Settings**, « Enable custom SMTP » allumé :

| Champ | À mettre |
|---|---|
| Host | `smtp.strato.de` |
| Port | `465` |
| Username | l'adresse complète de la boîte du pas 2 |
| Password | le mot de passe du pas 2, tapé par toi |
| Sender email | **la même adresse** que Username |
| Sender name | `Josan Cockpit` |

Puis **Authentication › Rate Limits** : le nombre de mails par heure. Supabase commence à 30. Mets `100` si tu invites beaucoup de monde d'un coup.
- **Vérifier :** « Save » passe sans erreur, et l'adresse est la même dans les deux champs.

## Pas 7. L'essai final, avec ta propre adresse
1. Page de connexion de l'app : tape **ton** adresse, puis **« Passwort vergessen? »**.
2. Le mail arrive en quelques minutes. Regarde aussi le Spam. Pas besoin de changer ton mot de passe.
3. Dans Gmail : trois points › **« Original anzeigen »**. Il faut lire **SPF: PASS, DKIM: PASS, DMARC: PASS**.
- **Rien n'arrive ?** Supabase › **Logs › Auth** donne la raison exacte :
  - « authentication failed » ou « 535 » : mot de passe, refais les pas 2 et 6 ;
  - « rate limit » : le nombre par heure du pas 6 ;
  - pas d'erreur du tout : le mail est parti, regarde le Spam et attends la fin des 24 heures du pas 3.

## En attendant : personne ne reste dehors
**Stammdaten › Mitarbeiter ›** ligne de la personne **› Reset** donne un mot de passe tout de suite, sans mail. Tu le lui dis toi-même. Il faut que son compte existe déjà ; pour une personne jamais invitée, c'est le pas 0.

## Plus tard (pas urgent)
Envoyer depuis le domaine de l'app au lieu de l'ancien domaine : à faire seulement quand le pas 7 est bon.
