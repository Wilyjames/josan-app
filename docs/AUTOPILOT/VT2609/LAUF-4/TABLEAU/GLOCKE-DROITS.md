# GLOCKE-DROITS — audit notifications A1 + A6 (Majeur DROITS)

Fenêtre : B.glocke (session_013TyqLGsHFuNxZoXxCNLZR7), coordinateur B, relecteur C.aud-notif.
Modèle : Opus 5.5, autorisé par le Wortlaut 559 (clause 548 levée par le propriétaire).
Branche : `coord/glocke-droits`, née de `a1f95e4a4` ; rebase prévu sur la prod du train 23.

## A1 — glocke_senden : MA → ma:<x> seulement sur un Sachverhalt lu par le SERVEUR
Décision de A (06.11), appliquée.

Migration : `20261107170000_glocke_droits_ma_an_kollegen_sachverhalt.sql`. Le serveur vérifie
quatre Sachverhalte, puis rédige lui-même le titre, le texte, la priorité et le ziel :
- **Tausch** : l'Antrag nommé par la quelle_id (state:sonstige_antraege), avec les parties dans le
  bon sens et le statut attendu.
- **Fahrgemeinschaft** : les deux personnes sont dans la même FG (state:fahrgemeinschaften et
  state:fahrgemeinschaft). Cas du conducteur remplacé : c'est le nouveau conducteur qui envoie.
- **ma_notfall** : seulement vers le Sakra (code 150/175) du Kasten où le melder est planifié
  aujourd'hui, ou la nuit d'hier (plan:week:*, lu par identifiant). Le message reste celui du
  melder, avec son nom devant (Auflage E1 : la sécurité avant la restriction).
- **chat_nachricht** du fil privé : les deux personnes sont dans la Schicht du fil. Ce cas n'est
  pas dans la liste de A. Je l'ai tranché seul, par analogie avec la Fahrgemeinschaft : sans lui,
  la cloche du fil privé se perdrait en silence. Le contenu ne voyage pas dans la cloche.

Le recensement est mesuré : 562 fichiers de bancs (5905 tests) et 125 sites `an: "ma:"`. Tous les
autres appelants vers ma: sont des profils Büro.

Bancs anciens adaptés au contrat de A. Seule la pose du Sachverhalt est ajoutée ; aucune borne
ne monte :
- `qcm/qcm-los-n1-server-pglite` ② bis et ④ : cas rouge sans Sachverhalt, puis le Sachverhalt
  posé ;
- `qcm-los-n2/notfall-sakra-spalten-pglite` ⑦ : le plan du jour est posé.

## A6 — glocke_zurueckziehen : la cloche de fil se retire chez son lecteur seul
Migration : `20261107170100_glocke_droits_zurueckziehen_lesers_kopie.sql`.
- Elle reprend mot pour mot la DERNIÈRE définition de droits-fuites, `20261106120500` ⑨, qui couvre
  le cas ② et garde la clause médicale (C.rel-df, BLOQUE du 21:33Z). Sans droits-fuites dans le
  monde, une garde `to_regprocedure` fait tourner la même porte sans la clause médicale.
- Elle ajoute la porte lecteur pour les `chat:%`. Le cas ① restait ROUGE sur la tête de
  droits-fuites `ce17d6730`, mesuré : DF_EXIT=1.
- Les cloches de maison et le relais restent retirables chez tous par un Büro-Platz.

## Bancs (src/__tests__/glocke-droits/)
- a1-glocke-ma-an-kollegen (C), a1-glocke-legitime-aufrufer ;
- a6-glocke-zurueckziehen-fuer-alle (C), a6-glocke-zurueckziehen-aufraeumer.

## État
- 06.11 21:5xZ — fait :
  - lot : 33/33, EXIT=0 ;
  - les 23 bancs pglite existants sur glocke_senden et glocke_zurueckziehen : EXIT=0 (244/244) ;
  - contrôle rouge : A1 sans la migration EXIT=1 ; A6 sur la base EXIT=1, sur droits-fuites
    EXIT=1 ;
  - 9 mutants SQL, 9 tués.
- Hors du lot : App.jsx et absender.js sont intacts.
- RENDU envoyé à C.aud-notif.
- 06.11 21:5xZ — 787f7aa99 (patch-id 047d272b322e) : BLOQUE de C.rel-df levé, 170100 part de 120500.
  - Arbre ce17d6730 + d772bf88e + lot : droits-fuites + glocke-droits 216/216, EXIT=0.
  - Le même arbre sans le lot : 182/183 ; le seul rouge est le banc de durée b1-kosten-perf, sans
    rapport avec le lot.
- VERDICT C.aud-notif sur b5dd804c5 : ACCEPTÉ, A1 et A6 clos.
- 06.11 21:5xZ — VERDICT C.rel-df sur 2baca2ca2 : BLOQUE levé (223/223), avec un mineur mi-G1.
  - Correction : les deux bancs a6 se jouent dans les DEUX mondes : avec les helpers droits-fuites
    (stubs neutres, branche 1) et sans eux (branche 2). Lot à 40/40.
  - Mutants : G3 (clause chat retirée de la branche 1) TUÉ ; G3b (retirée de la branche 2) TUÉ.
  - Ordre de pose : 170100 APRÈS 120500, ce que garantit la version. 120500 ne doit jamais être
    reposée après 170100, sinon la clause chat s'efface.
  - B (21:47Z) : glocke_meldungen n'est pas touchée par le lot (aucune des deux migrations) ;
    140300 fait foi.
- 06.11 21:5xZ — VERDICT C.aud-notif sur 2baca2ca2 : ACCEPTÉ (A1 + A6), 1170/1170 sur l'arbre
  fusionné.
  - CONDITION DE TRAIN : glocke-droits ne passe qu'AVEC droits-fuites ET glocke-zwei-masken
    d772bf88e.
  - Cadence : je n'ai plus de chaîne de rappels (ordre de A, 21:49Z). B joue le facteur.
- 06.11 22:5xZ — rebasé par MERGE de la prod train 23 dcccbfb32 (sans force).
  - Delta sur dcccbfb32 : les 9 fichiers du lot seulement ; patch-id 317422706271 sur cette base.
  - Branche : les 29 fichiers pglite qui touchent glocke_senden et glocke_zurueckziehen →
    296/305. Les 9 rouges sont tous rappels-push-integration, rouge connu de la prod : 9/9 rouges
    sur dcccbfb32 SANS le lot.
  - Garde : ce17d6730 + d772bf88e + delta du lot (droits-fuites ne fusionne pas proprement avec
    le train 23 : conflits echtzeitKarte.js et lohn/repository.js, hors lot) → droits-fuites +
    glocke-droits + anrufen 355/355.
  - RENDU delta envoyé à A.rel-droits (C en pause).
