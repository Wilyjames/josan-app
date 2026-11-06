# GLOCKE-DROITS — audit notifications A1 (Majeur DROITS)

Fenêtre : B.glocke (session_013TyqLGsHFuNxZoXxCNLZR7), coordinateur B, relecteur C.aud-notif.
Modèle : Opus 5.5, autorisé par le Wortlaut 559 (clause 548 levée par Wilfrid).
Branche : `coord/glocke-droits`, née de `a1f95e4a4` ; rebase prévu sur la prod du train 23.

## Décision et raison
- Constat de C : `glocke_senden` (20261106140200) laissait un salarié écrire à n'importe quel
  collègue `ma:<clé>` une cloche de sa plume : typ, titre, texte et ziel libres, kritisch compris.
  C'est contraire au QCM E1.
- **Liste FERMÉE** des typ qu'un salarié peut adresser à `ma:<un autre>`. Elle est mesurée, pas
  supposée :
  - un comptage dans `absender.js#zielFehler` (non commité) sur 9 modules, soit 562 fichiers et
    5905 tests ;
  - un grep des 125 sites `an: "ma:"`.
- Quatre familles sont retenues, toutes de l'app. E1 les appelle « den, den der Sachverhalt nennt » :
  - le Schichttausch (3 typ) ;
  - la Fahrgemeinschaft (5 typ) ;
  - le `chat_nachricht` du fil privé ;
  - le `ma_notfall` envoyé au Sakra.
- Vers un collègue, c'est le TYPE qui fixe le ziel. `kritisch` est ramené à `wichtig`, sauf pour
  `ma_notfall` (Auflage E1 : la sécurité avant la restriction).
- Rien ne change pour la Dispo, pour `dispo:*`, ni pour l'adresse propre du salarié.
- Par analogie avec 20261031123600 : la lecture du plan pour savoir qui est le Sakra du jour reste
  côté client.

## Sources
- `supabase/migrations/20261107170000_glocke_droits_ma_an_kollegen_liste.sql`
- `src/__tests__/glocke-droits/a1-glocke-ma-an-kollegen-pglite.test.js` : le banc de C. Il lit
  la dernière définition.
- `src/__tests__/glocke-droits/a1-glocke-legitime-aufrufer-pglite.test.js` : la non-régression,
  un cas par appelant.

## État
- 06.11 22:1xZ — fait :
  - rouge sans la migration : EXIT=1 ; vert avec : EXIT=0 (18/18) ;
  - les 22 bancs pglite existants qui touchent glocke_senden : EXIT=0 (238/238) ;
  - 6 mutants SQL, 6 tués.
- Hors du lot : App.jsx et absender.js sont intacts. Le serveur fait autorité.
- RENDU envoyé à C.aud-notif.
