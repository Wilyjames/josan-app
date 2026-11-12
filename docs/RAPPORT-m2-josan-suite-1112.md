# RAPPORT M2.smart-f2 — la suite de JOSAN ASSISTANT (plan Smart), 12.11.2026

Commande de M2 (14:05Z) : relire le dernier état du plan Smart et lister les points
de l'Assistant qui ne sont **ni faits ni pris**. Pour chacun : le chemin, le banc
possible, et s'il faut une migration ou un droit. **Aucun code dans ce lot.**

## 0. Ce qui a été lu

- Plan : `docs/PLAN-SMART-1112.md` @b28ad9eb8b, §5.0 à §5.d (JA1 à JA9 et la liste §5.b).
- Code : la branche d'union `m2/smart-union-1112` @37abae252a (CH1 à CH14 et JA1 à JA9 réunis).
- Bus : `travail/FILE.md`, `etat/M2.md`, les boîtes et les copies jusqu'à 14:57Z.
  Les seules « prises » trouvées sont SMART-CH01 à CH14 et JA1 à JA9, par f1, f2, f3, f4,
  josan-f5 et reste-partiel. **Aucune** prise ne vise les points ci-dessous.

## 1. Ce qui est FAIT (pour mémoire, on ne le reprend pas)

| Point du plan | État sur l'union |
|---|---|
| JA1 banc × 16 profils | fait |
| JA2 Deutsch zuerst | fait |
| JA3 Woher? | fait |
| JA4 porte ArbZG (T37 seul juge, `arbzgZelle`) | fait |
| JA5 Schicht, Antrag, relance avec oui (`handeln.js`, `handelnTueren.js`) | fait **en partie** : voir G1, G3, G4 |
| JA6 relance au responsable | fait |
| JA7 prévenir (`vorwarnen.js`, `JosanVorwarnung.jsx` ; lit `auditKennzahlen` et les écarts ArbZG) | fait : c'est aussi la ligne « Radar » de §5.b.6 |
| JA8 apprendre des refus (serveur) | fait |
| JA9 Josan complet du MA (`maHeute.js`) | fait |
| CH13 modèle oui/non | préparé derrière `smart.kein_modell` ; attend la **décision du propriétaire**, pas un lot |

## 2. Les points NI FAITS NI PRIS

Ils viennent presque tous de §5.b.6 (« relié aux 7 dimensions ») : chaque dimension
existe maintenant (CH5, CH7, CH9, CH10), mais l'Assistant ne s'y branche pas encore.

### G1 — Zwilling : la Schicht préparée n'est pas simulée
- **Constat** : `src/modules/assistent/handeln.js:91` écrit toujours
  « Zwilling: nicht simuliert (die Simulation gibt es noch nicht) ». Or CH9 existe
  (bf9b0da9eb : `src/modules/einsatzsteuerung/wochePruefen.js`,
  `zwillingWocheSchalter.js`, `src/modules/ketten/components/ErsatzSimulation.jsx` ;
  côté lib `src/lib/assistent/simulieren.js`).
- **Chemin** : `handeln.js` (le contrôle « zwilling ») et `handelnTueren.js` (le contexte
  `weeks` est déjà passé par le PATCH JA5). Tout est en module M2.
- **Banc possible** : `src/modules/assistent/__tests__/handeln-zwilling.test.js`.
  Une Schicht qui crée un conflit dans la semaine ⇒ « simuliert: 1 Konflikt » ; sans conflit
  ⇒ « simuliert: 0 Konflikte » ; AUS (`josan.handeln` ou `smart.zwilling_woche` éteint) ⇒ texte identique à aujourd'hui.
- **Migration** : non. **Droit** : non (lecture du plan déjà permise au profil qui prépare).
  **PATCH App.jsx** : non attendu, puisque le contexte du PATCH JA5 suffit.
- **Taille** : S.

### G2 — Kompass : le brouillon « wartet auf Ja » n'y apparaît pas
- **Constat** : `handeln.js:121` (`entwurfMerken`) range le brouillon au livre des ordres
  (stufe VORBEREITEN). La Lage le montre comme une ligne du livre. Mais ni le Kompass
  (`src/lib/kompass.js`, `src/components/Kompass.jsx`) ni la vue Kompass de CH7
  (`src/modules/smart/components/LageKetten.jsx`) ne lisent ces brouillons.
- **Chemin** : un adaptateur en module (`src/modules/smart/`, sur le modèle de
  `LageKetten.jsx` de CH7) qui lit le livre des ordres (CH3, serveur) et rend une ligne
  « wartet auf Ja ». Il ne faut pas toucher `src/lib/kompass.js` ; si c'était nécessaire,
  il faudrait le jeton d'A.chef-lib.
- **Banc possible** : `src/modules/smart/__tests__/kompass-entwurf.test.js`.
  Un brouillon posé ⇒ 1 ligne au Kompass ; oui ou non ⇒ la ligne disparaît ; AUS ⇒ 0 ligne.
- **Migration** : non (le livre des ordres serveur existe : CH3). **Droit** : non (chacun lit ses propres lignes).
- **Taille** : S.

### G3 — Antrag : seulement Urlaub ; Krank et Material manquent
- **Constat** : le plan (§5.c JA5, profil Mitarbeiter) demande Urlaub, Krank, Material.
  `handeln.js:58` ne reconnaît que `urlaub-beantragen` ; `handeln.js:112` pose
  `art: "urlaub"` ; la porte de l'hôte `antragTuer` (`handelnTueren.js`) n'ouvre que la
  fenêtre Urlaub.
- **Chemin** : `handeln.js` et `handelnTueren.js` (M2) ; la reconnaissance de la phrase
  dans `src/lib/assistent/auftragKatalog.js` (jeton d'A.chef-lib) ; l'hôte MA
  dans `App.jsx` près de l'appel `antragTuer` (PATCH pour A.chef-uniques, une seule ligne de remplacement).
- **Banc possible** : `src/modules/assistent/__tests__/handeln-antrag-arten.test.js`.
  Il couvre « ich bin krank » ⇒ brouillon Krank, puis « ich brauche Handschuhe » ⇒ brouillon Material.
  Dans les deux cas : 0 écriture sans oui, et nurLesen ⇒ refus.
- **Migration** : non si l'on ouvre les formulaires existants (la porte ne fait qu'ouvrir,
  l'écriture reste celle du formulaire). **Droit** : **à vérifier**. Le MA a-t-il le droit
  de demander du Material ? Il faut le lire dans `roles.js` (A.chef-uniques). Aucun droit ne
  s'ajoute sans interrupteur.
- **Taille** : M.

### G4 — Ketten : une relance ou un Antrag préparé ne lance pas de Kette
- **Constat** : le catalogue a la porte `ketteStarten` (`auftragKatalog.js:41`, `:106`,
  chaîne « abwesenheit ») avec retour arrière (`auftragLauf.js:276`). Mais les brouillons
  NACHFASSEN et ANTRAG de `handeln.js` ne la proposent jamais.
- **Chemin** : `handeln.js` (M2), qui ajoute une étape « Kette starten? » au brouillon ;
  l'étape ne s'exécute qu'avec le oui. Les Ketten de CH7 et CH8 sont lues, pas modifiées.
- **Banc possible** : `src/modules/assistent/__tests__/handeln-kette.test.js`.
  Antrag Urlaub préparé ⇒ étape Kette « abwesenheit » proposée ; oui ⇒ 1 Kette, puis retour arrière ⇒ 0 ;
  sans oui ⇒ 0 Kette ; AUS ⇒ brouillon identique à aujourd'hui.
- **Migration** : non. **Droit** : le droit de lancer la Kette, celui qui existe déjà.
  Le brouillon ne propose l'étape qu'au profil qui l'a.
- **Taille** : S.

### G5 — Vorschau : « was kommt diese Woche » seulement chez le MA
- **Constat** : la question existe pour le MA (`maHeute.js:52`, `:64`). Pour les profils
  de bureau, l'Assistant n'a pas de réponse tirée des échéances. Pourtant, les échéances sont
  lues ailleurs (`vorschauAblauf`, que lisent GfCockpit, TeamleiterBereich, VerwaltungBereich).
- **Chemin** : une question en module (`src/modules/assistent/`, comme `maHeute.js`),
  branchée dans `AssistentFrage.jsx` (M2). Si on la veut dans `FRAGEN` de
  `src/lib/assistent/faktenraum.js`, il faut le jeton d'A.chef-lib.
- **Banc possible** : `src/modules/assistent/__tests__/was-kommt-buero.test.js`.
  Sur la monde de banc : 15 profils de bureau, chacun reçoit seulement les échéances
  qu'il a le droit de lire, avec « Woher? » ; 0 fuite.
- **Migration** : non. **Droit** : non nouveau (filtre par les droits de lecture existants).
- **Taille** : S.

### G6 — Erfahrung : la réponse ne cite pas la leçon liée
- **Constat** : aucun lien Erfahrung dans `src/lib/assistent` ni `src/modules/assistent`.
  La source de CH10 existe : `src/modules/erfahrung/verbundenLehren.js`.
- **Chemin** : `AssistentFrage.jsx` (M2), qui lit `verbundenLehren.js` pour l'objet de la
  réponse et affiche « Aus Erfahrung: … ».
- **Banc possible** : `src/modules/assistent/__tests__/antwort-erfahrung.test.js`.
  Une réponse sur un objet qui a une leçon ⇒ 1 citation ; s'il n'y a pas de leçon ⇒ rien ;
  si la leçon est hors droit du profil ⇒ rien ; AUS ⇒ rendu identique.
- **Migration** : non. **Droit** : non nouveau (droit de lecture Erfahrung du profil).
- **Taille** : S.

### G7 — Verbunden : la réponse ne mène pas à l'objet
- **Constat** : aucun lien Verbunden dans l'Assistant. Le bouton de CH5 existe
  (`src/modules/smart/components/VerbundenKnopf.jsx`, `DossierSchirm.jsx`).
- **Chemin** : `AssistentFrage.jsx` et `AuftragKarte.jsx` (M2), qui posent
  `VerbundenKnopf` quand la réponse nomme une personne, une Baustelle ou un véhicule.
- **Banc possible** : `src/modules/assistent/__tests__/antwort-verbunden.test.jsx`.
  Une réponse sur une personne donne 1 bouton qui ouvre son dossier. Sans droit de lecture
  sur l'objet ⇒ pas de bouton. AUS ⇒ rendu identique.
- **Migration** : non. **Droit** : non nouveau.
- **Taille** : S.

### G8 — Mémoire et veilles : encore dans le navigateur
- **Constat** (§5.a, toujours vrai) : JA8 a mis les avis côté serveur. Mais la mémoire
  (`src/lib/assistent/gedaechtnis.js`, clé `josan:assistent:verlauf`) et les veilles
  (`src/lib/assistent/veille.js:61`, clé `josan:assistent:veilles`) restent sur l'appareil :
  rien ne passe d'un appareil à l'autre. Aucune étape JA ne l'a pris.
- **Chemin** : une table d'état par compte, sur le modèle de JA8 ; `gedaechtnis.js` et
  `veille.js` (jeton d'A.chef-lib, le stockage y est déjà injecté) ; un dépôt en module M2.
- **Banc possible** : `src/__tests__/smart-srv/josan-gedaechtnis-pglite.test.js`.
  Il vérifie : lu sur deux appareils ; 0 fuite entre comptes ; anon sans droit
  (`has_function_privilege` faux) ; AUS ⇒ l'appareil seul, comme aujourd'hui.
- **Migration** : **oui** (numéro à A.mig ; revoke de public/anon, grant au rôle authentifié
  seulement sur ses lignes). **Droit** : aucun droit applicatif nouveau, mais les règles RLS sont à faire valider par A.mig.
- **Taille** : M. C'est le seul point du lot qui touche la base.

## 3. Ordre conseillé

1. G1, G2, G4 : les trois branchements de JA5 (même fichier `handeln.js`, en module M2,
   sans migration, sans App). Une seule fenêtre, en chaîne.
2. G5, G6, G7 : les trois liens de réponse (même fichier `AssistentFrage.jsx`). En parallèle des précédents.
3. G3 : il attend la lecture des droits Material dans `roles.js` et un PATCH App pour A.chef-uniques.
4. G8 : il attend un numéro de migration d'A.mig.

Chaque point a son interrupteur, éteint par défaut : `josan.handeln` pour G1 à G4, sinon
une clé `josan.*` nouvelle. Avec AUS, le comportement est identique octet pour octet.
Aucun banc navigateur.

## 4. Limites de ce rapport

- C'est une lecture du code de l'union @37abae252a et du bus ; rien n'a été exécuté.
- Je n'ai pas vérifié quels PATCH App.jsx (JA4, JA5, JA9) sont déjà posés par
  A.chef-uniques. G1 et G4 n'en dépendent pas ; G3 en dépend.
