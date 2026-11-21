# G2b — preuves AUS/AN des 4 clés, sur le code de la PROD 726322de76 (F3, 09:52Z)

Rejoué dans un worktree détaché sur 726322de76 (HN5, en prod depuis 09:37:52Z) : **6 fichiers, 42/42 verts, 0 sauté**.

| clé | lot | bancs |
|---|---|---|
| material:verlust_entscheid_glocke_1121 | n°56 | src/__tests__/h-mat-verlust/m8-nacht-verlust-entscheid-glocke-pglite.test.js (PGlite, demandé par CTRL) |
| ln:erinnern_nur_offen_1121 | n°55 | src/__tests__/nuit-1121/lnw-erinnern-nur-offen.test.js |
| ln:anfrage_ma_erfuellt_1121 | n°28 | src/__tests__/nuit-1121/lnw-anfrage-ma-liest-eigenes-pglite.test.js (PGlite TABLES, demandé par CTRL) + lnw-anfrage-schliesst-am-ma-upload.test.js + lnw-lnbuch-anfrage-beantwortet.test.js |
| ln:gesten_ehrlich_1121 | n°69 | src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js |

## ln:gesten_ehrlich_1121 (n°69) : la clé RETIRE une écriture, elle n'en ajoute pas
Code : src/modules/maDesign2/plan/planGesten.js l.138 (lnEntfernen) :
`if (!r.ok && streng) return;` — streng = schalterAn("ln:gesten_ehrlich_1121") === true.
- AUS (aujourd'hui) : « LN entfernen » REFUSÉ par le magasin, mois clos → la ligne de Verlauf **ln_entfernt part quand même** (fausse : rien n'a été retiré). Banc « témoin AUS » ×5 : la ligne part, octet pour octet comme f1f589cd4e.
- AN : même geste refusé → **aucune ligne de Verlauf** (banc « ROUGE sur la base … sous la clé an, pas de ligne de Verlauf »).
- Écriture ACCEPTÉE : la ligne ln_entfernt part, AUS comme AN (banc « la clé ne change rien quand l'écriture est acceptée »).
Donc sous AN, la seule différence est une écriture de Verlauf EN MOINS, et seulement sur refus. Il n'y a aucune écriture nouvelle à « montrer ».

Le geste exact (pour le R9 de M6, si CTRL le veut quand même) :
- écran : Mitarbeiter › Plan (maDesign2/plan/Plan.jsx), carte d'un jour dont le LN est « digital », dans un MOIS CLOS ;
- rôle : Mitarbeiter (akteur = le MA) ;
- geste : « LN entfernen » sur cette carte ;
- condition : le magasin doit REFUSER l'écriture de state:ln (r.ok false, par exemple un retrait refusé par la porte du mois clos) ;
- attendu : AUS → une ligne ln_entfernt au Verlauf malgré le refus ; AN → aucune ligne. Contre-cas : écriture acceptée → la ligne part dans les deux cas.
Avis F3 : c'est le précédent C4/C9 à l'envers (on retire une fausse trace). Le R9 en lecture suffit : avec AN, le Verlauf ne gagne pas de ligne fausse. Sinon, que CTRL tranche ; la clé reste AUS sans bloquer les 3 autres.

```
 ✓ |baenke| src/__tests__/nuit-1121/lnw-erinnern-nur-offen.test.js > LN · « Erneut erinnern » sur une box déjà servie > ① clé AN : après le dépôt, re-demander ouvre une demande NEUVE et solde la servie
 ✓ |baenke| src/__tests__/nuit-1121/lnw-erinnern-nur-offen.test.js > LN · « Erneut erinnern » sur une box déjà servie > ② clé AN : sans dépôt, re-demander reste une Erinnerung
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ① le dépôt du Mitarbeiter referme SA réclamation > demandé, puis déposé par le Sakra : la carte « offen » n'est plus dans ses A
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ① le dépôt du Mitarbeiter referme SA réclamation > un dépôt sur une AUTRE Baustellenbox ne referme rien
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ① le dépôt du Mitarbeiter referme SA réclamation > un dépôt d'AVANT la demande ne la referme pas (la Disposition réclame en le vo
 ✓ |baenke| src/__tests__/nuit-1121/lnw-erinnern-nur-offen.test.js > LN · « Erneut erinnern » sur une box déjà servie > ③ clé AN : un dépôt REFUSÉ ne solde rien
 ✓ |baenke| src/__tests__/nuit-1121/lnw-erinnern-nur-offen.test.js > LN · « Erneut erinnern » sur une box déjà servie > ④ le libellé du bouton : une demande servie n'est plus « offen » pour l'écran — AUS :
 ✓ |baenke| src/__tests__/nuit-1121/lnw-erinnern-nur-offen.test.js > LN · « Erneut erinnern » sur une box déjà servie > ⑤ témoin, clé AUS : aujourd'hui — la même demande, Mahnung 1, kritisch
 ✓ |baenke| src/__tests__/nuit-1121/lnw-erinnern-nur-offen.test.js > LN · « Erneut erinnern » sur une box déjà servie > ⑥ state:ln illisible : la porte ne tombe pas, la relance part comme aujourd'hui
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ① le dépôt du Mitarbeiter referme SA réclamation > le dépôt REFUSÉ rouvre la carte : il doit corriger
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ① le dépôt du Mitarbeiter referme SA réclamation > une relance VOULUE après le dépôt rouvre la carte (la Disposition réclame enc
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ② la clôture éteint la cloche de la demande > `erledigen` retire « Leistungsnachweis angefordert » de la cloche du Sakra
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ② la clôture éteint la cloche de la demande > clore une AUTRE box ne retire rien
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ③ le Mitarbeiter qui a livré éteint SA cloche (sa copie, pas celle des autres) > après son dépôt, « bitte hochladen » de cette b
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ③ le Mitarbeiter qui a livré éteint SA cloche (sa copie, pas celle des autres) > une clé d'une autre box, ou illisible : rien ne tom
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ④ hors ligne : la clôture n'attend pas le retrait de la cloche > `erledigen` rend la main alors que le retrait ne répond jamais
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ④ hors ligne : la clôture n'attend pas le retrait de la cloche > le hook du dépôt n'attend pas la cloche (appel sans await, épingl�
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ⑤ TÉMOIN — clé AUS (défaut) : aujourd'hui, rien de plus > carte {} : la carte reste « offen » après le dépôt, aucune cloche n
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ⑤ TÉMOIN — clé AUS (défaut) : aujourd'hui, rien de plus > carte {"ln:anfrage_ma_erfuellt_1121":"aus"} : la carte reste « offen »
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ⑤ TÉMOIN — clé AUS (défaut) : aujourd'hui, rien de plus > carte {"ln:anfrage_ma_erfuellt_1121":"ein"} : la carte reste « offen »
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-schliesst-am-ma-upload.test.js > ⑤ TÉMOIN — clé AUS (défaut) : aujourd'hui, rien de plus > carte null : la carte reste « offen » après le dépôt, aucune cloche
 ✓ |baenke| src/__tests__/nuit-1121/lnw-lnbuch-anfrage-beantwortet.test.js > TÉMOIN — clé AUS (défaut) : le livre d'aujourd'hui > la demande servie reste comptée ouverte et « ohne Antwort », son statut reste «
 ✓ |baenke| src/__tests__/nuit-1121/lnw-lnbuch-anfrage-beantwortet.test.js > LN-Buch — une demande servie n'est plus « ohne Antwort » > sans dépôt : la demande est ouverte (comme avant)
 ✓ |baenke| src/__tests__/nuit-1121/lnw-lnbuch-anfrage-beantwortet.test.js > LN-Buch — une demande servie n'est plus « ohne Antwort » > le Mitarbeiter a déposé APRÈS la demande : ni comptée ouverte, ni « ohne 
 ✓ |baenke| src/__tests__/nuit-1121/lnw-lnbuch-anfrage-beantwortet.test.js > LN-Buch — une demande servie n'est plus « ohne Antwort » > le dépôt refusé rouvre la demande
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-ma-liest-eigenes-pglite.test.js > le Mitarbeiter lit son dépôt par la porte de la prod > ① avant le dépôt : ses deux demandes sont ouvertes
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-ma-liest-eigenes-pglite.test.js > le Mitarbeiter lit son dépôt par la porte de la prod > ② il dépose ; sa lecture de state:ln rend SON rec, avec sa date — et pas c
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > témoin : écrit (true ou setter sans verdict) → les phrases d'
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > ROUGE sur la base : « entfernen » REFUSÉ (false) → pas de «
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > témoin AUS (carte absente) : « entfernen » REFUSÉ, mois clos 
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > témoin AUS (carte vide) : « entfernen » REFUSÉ, mois clos →
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > témoin AUS (« aus ») : « entfernen » REFUSÉ, mois clos → 
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > témoin AUS (« ein ») : « entfernen » REFUSÉ, mois clos → 
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > témoin AUS (true) : « entfernen » REFUSÉ, mois clos → la li
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > la clé ne change rien quand l'écriture est acceptée : la ligne
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > ROUGE sur la base : « digital » REFUSÉ (false), mois clos → 
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > ROUGE sur la base : en file hors ligne → « Noch nicht gesendet
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-gesten-ehrliche-rueckmeldung.test.js > nuit 1121 · LN digital / LN entfernen — le geste attend le verdict > l'écran est MONTÉ : Plan.jsx appelle les deux gestes de planGes
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-ma-liest-eigenes-pglite.test.js > le Mitarbeiter lit son dépôt par la porte de la prod > ③ clé AN : la demande de SA box n'est plus « offen » ; celle de l'autre bo
 ✓ |baenke| src/__tests__/nuit-1121/lnw-anfrage-ma-liest-eigenes-pglite.test.js > le Mitarbeiter lit son dépôt par la porte de la prod > ④ témoin, clé AUS : comme sur la base, les deux restent
 ✓ |baenke| src/__tests__/h-mat-verlust/m8-nacht-verlust-entscheid-glocke-pglite.test.js > M8 nuit · Verlust melden (MA) : la cloche de retour, côté serveur > clé AN : le serveur garde maId ; la décision du bureau
 ✓ |baenke| src/__tests__/h-mat-verlust/m8-nacht-verlust-entscheid-glocke-pglite.test.js > M8 nuit · Verlust melden (MA) : la cloche de retour, côté serveur > clé AUS : ni maId au serveur, ni cloche de retour
 Test Files  6 passed (6)
      Tests  42 passed (42)
```
