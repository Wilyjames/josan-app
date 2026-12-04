# C3 mail-verlauf (M10-C3) — rapport

**Branche** `m10/c-mail-verlauf-1204` @**7e227f4e6c**, poussée. Base : la prod ecb654f141. Worktree : /home/user/wt/c-mail-verlauf.
Le lot ne contient **que des bancs**, tous dans des fichiers neufs `src/modules/projekte/lnVersand/__tests__/offenbach-mail-1204*` :
- aucun code applicatif, aucune migration, aucune clé, aucune fiche, aucune edge ;
- rien à poser pour M3, rien à allumer.

Les données sont inventées : adresses @example.com, LN et PDF fictifs. Microsoft Graph est **simulé** : un faux login, /sendMail, « Gesendete Elemente » et la boîte de réception ; toute autre adresse réseau lève une erreur. Aucun secret, aucun nom de personne, aucune donnée de paie.

## Reprise
Je repars du commit de l'agent précédent (4e111503b7) et de sa passation `/home/user/rapports/C/PASSATION-mail-verlauf.md`. Les deux ordres de M10, « enrichir » et « rien ne se perd », sont appliqués.

**Repris tels quels**, jugés justes :
- le décor `offenbach-mail-1204-welt.js` : la fonction `ln-mail/index.ts` livrée, transpilée et jouée contre PGlite (toutes les migrations, droits de prod), plus le faux Graph ;
- le banc vert pglite (27 cas) ;
- le banc vert schirm (4 cas) ;
- defauts-schirm (D-C3-8, D-C3-9) ;
- defauts-pglite (D-C3-1 à D-C3-7).

**Corrigé** : le cas D-C3-2a (« aucun Absender prêt ») était vert à tort. La cloche « fehlt » d'un autre LN (lnf3, non freigegeben) comptait comme trace. Il ne compte plus que la trace de l'échec, et il vérifie en plus que cette cloche « fehlt » affirme à tort « versendet wurden nur die freigegebenen ». Il est maintenant rouge pour la bonne cause.

**Ajouté** : D-C3-10. Aucun envoi n'entre au Verlauf de l'app (ni `event_log`, ni `state:eventlog`). La spec OF-2 dit pourtant : « Trace : Verlauf « LN per E-Mail versendet » (date, destinataires comptés, message-id) ».

**Prouvé** : le banc vert n'est pas vacant. J'ai fait trois mutations temporaires de l'edge :
- le nom de pièce, dans `anhangName` ;
- la cloche d'échec ;
- la boîte de la reprise.

Résultat : 7 cas rouges sur 27, puis restauration par `git checkout` (`git diff HEAD` vide, vérifié).

**Retiré** : rien.

## Couverture demandée → état

| point | banc vert (ce qui tient) | défaut (banc rouge) |
|---|---|---|
| Absender | zuständige ; Vertretung si absente ; personne connectée si elle est dans la liste ; la reprise part de la MÊME boîte | D-C3-1 : la zuständige « Standard » n'est jamais utilisée |
| Empfänger | To/CC/BCC du projet ; défaut global ; comptés et hachés, jamais stockés en clair ; aucune adresse au journal | — |
| Standardnachricht | 6 variables remplies ; ordre projet → global → défaut ; texte de CET envoi par l'API ; ≤ 8000 caractères | D-C3-6 : « (, G0115…) » si pas de Baustelle ; D-C3-9 : l'écran n'envoie jamais le texte de CET envoi |
| Testmail | OK ; 403 → « nicht freigegeben » ; secrets absents → « nicht eingerichtet », 0 appel réseau | D-C3-7 : un 503 passager déclasse l'adresse en « abgelehnt » |
| Pièce jointe | seulement le PDF de la Freigabe, nommé par le numéro ; LN non freigegeben exclus ; PDF absent → « fehler » + cloche | — |
| Numéro F/K/L/M-AAAA-NNNN | même numéro dans l'objet, le fichier et le journal ; compteur par projet et par année, journal des tirages ; une version 2 garde le numéro | D-C3-5 : un LN sans numéro (projet sans lettre, état actuel de la prod) part quand même |
| Échecs Graph | 403 : aucune autre boîte essayée ; MS_SENDER_MAILBOX jamais pris en repli ; Freigabe retirée → rien ne part | D-C3-2 : le Termin échoue en silence et clôt la période ; D-C3-3 : échec du jeton sans cloche |
| Reprise | 503 → recherche dans « Gesendete Elemente » puis 1 renvoi ; réponse perdue → message retrouvé, pas de doublon ; recherche impossible → rien ne part ; 6 essais au plus | D-C3-4 : « Erneut senden » puis reprise = le LN part 2 fois |
| Trace / Verlauf | journal `ln_mail_versand` (date, expéditrice, nombre de destinataires, ids, qui a déclenché) ; Verlauf des réglages (qui, quand, avant/après) ; onglet Verlauf de l'écran | D-C3-8 : expéditrice et message-id absents de l'écran ; D-C3-10 : rien au Verlauf de l'app |

Le détail des défauts (fichier:ligne, scénario, gravité, proposition) est ajouté en fin de `/home/user/rapports/C/DEFAUTS.md`. On y trouve aussi les soupçons sans banc de l'agent précédent. La correction revient à C5. Les fichiers touchés appartiennent à M12 (`lnVersand/**`, edge `ln-mail`) : chaque correction se vérifie par `git merge-tree` contre la branche de M12.

## Bancs (`npx vitest run <fichier> --maxWorkers=1`)

| fichier | UTC | Berlin |
|---|---|---|
| offenbach-mail-1204-pglite.test.js | 27/27 verts | 27/27 verts |
| offenbach-mail-1204-schirm.test.jsx | 4/4 verts | 4/4 verts |
| offenbach-mail-1204-defauts-pglite.test.js | 9/9 rouges voulus | 9/9 rouges voulus |
| offenbach-mail-1204-defauts-schirm.test.jsx | 3/3 rouges voulus | 3/3 rouges voulus |
| mutations de l'edge (pglite, UTC) | 7 rouges sur 27 → banc non vacant | — |

Les bancs pglite ont tourné sous le verrou :
- d'abord `/tmp/m10-banc.lock`, où la file était de 30 à 80 attentes ;
- puis `/home/user/rapports/banc.sh`, à partir du message de M10 qui l'a introduit.

Deux de mes mises en file sur `/tmp/m10-banc.lock` ont fini par tourner après coup, sans effet. La troisième (le script de mutation) était encore en file : je l'ai vidée en no-op, sans la tuer, pour qu'elle ne touche pas le worktree plus tard. Mes fichiers temporaires du dossier scratchpad sont supprimés.

## Questions (propriétaire / M3)
1. **D-C3-5** : un LN Büro sans numéro doit-il être refusé (avec un message), ou envoyé avec un avertissement ? Aujourd'hui les 4 projets n'ont pas de lettre : c'est un geste de la Leitung, à faire avant le 14.12.
2. **D-C3-6** : la Leitung saisit-elle la Baustelle (le Bahnhof) de chaque projet, ou le texte standard s'adapte-t-il quand elle est vide ?
3. **D-C3-10** : dans quel Verlauf la trace « LN per E-Mail versendet » doit-elle entrer ? Le Verlauf de l'app (event_log, domaine ln), celui du document LN, ou les deux ? Aujourd'hui elle n'est que dans `ln_mail_versand`.
4. **D-C3-8** : faut-il montrer l'expéditrice et le message-id à l'écran, ou le journal en base suffit-il ?
