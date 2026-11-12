# AUDIT-FINDINGS — constats, preuves, corrections

> Un constat par section. Preuve `fichier:ligne`, reproduction, cause racine,
> correction, test, validation. Les constats fermés restent ici : ils disent
> comment le défaut avait échappé, ce qui vaut souvent plus que le correctif.

---

## JOSAN-P0-002 — le Lohn ne pouvait voir AUCUN Vorschuss · VALIDÉ

**Priorité** P0 · **Clauses** n°114, n°115

> « (b) ÜBERSICHT : l'onglet Abzüge du Lohn-Managers montre désormais, au-dessus
> des coupures carburant, la liste des VORSCHÜSSE (nom, montant, date, statut) —
> les genehmigt en évidence comme « à déduire du Lohn », les beantragt comme
> « en attente ». » — n°114
>
> « L'Übersicht du Lohn-Managers (onglet Abzüge, n°114) montre chaque Vorschuss
> accordé : nom complet, date, montant, motif, décideur — ET sa FÄLLIGKEIT :
> accordé jusqu'au 15 inclus → coupé au salaire du 15 de CE mois ; accordé après
> le 15 → au 15 du mois SUIVANT. » — n°115

**Attendu** — un Vorschuss déposé apparaît chez le Lohn-Manager.
**Observé** — « VORSCHÜSSE — ÜBERSICHT & ABZUG AM 15. (0) · Keine
Vorschuss-Anträge », alors qu'un Vorschuss de 250 € BEANTRAGT existe et
s'affiche côté Mitarbeiter.

**Preuve** — `src/modules/lohn/components/LohnabzuegeTab.jsx:101` appelait
`sonstigeAntraegeRepository.liste()`. Le repository
(`src/modules/antraege/repository.js:50-211`) expose : `uebersicht`,
`antragStellen`, `antragBearbeiten`, `antragLoeschen`,
`checkinBuchen`. **`liste` n'existe pas.**

**Reproduction** — profil Mitarbeiter (Dorian Hellmann) → Anträge → Vorschuss →
250 € → « Antrag senden » (l'écran confirme `BEANTRAGT`) → basculer sur le profil
Lohnbuchhaltung → Lohn (automatisch) → Abzüge.

**Cause racine** — l'appel d'une méthode inexistante lève ; `useQuery` capture
l'erreur sans la propager ; l'écran lit `(((vq.data || {}).antraege) || [])`.
Le `|| {}` transforme **un échec dur en liste vide**. L'écran annonce donc
« aucun Vorschuss » là où il devrait annoncer « je n'ai pas pu lire ». Un écran
qui ment ainsi ne se soupçonne pas : « (0) » se lit comme une information.

**Impact métier** — aucun Vorschuss n'était jamais visible chez le Lohn, donc la
coupure au salaire du 15 (n°115) ne pouvait jamais être exécutée. Le circuit
était mort-né, et invisible.

**Correction** — `LohnabzuegeTab.jsx:101` appelle `uebersicht()`.

**Test** — `src/__tests__/interaktion.repository-methodes.test.js` : lit les
sources et exige que chaque `xxxRepository.methode()` appelée existe réellement.
Structurel — il attrapera tout renommage ou faute de frappe à venir, pas
seulement celui-ci.

**Validation** — VORSCHÜSSE **(2)** avec le tableau complet du n°115
(nom · montant · beantragt am · genehmigt am · **ABZUG FÄLLIG (15.)** · motif ·
décideur · statut). Vu en moins de 2 s. Console vierge. 2925 tests verts.

**Risque résiduel** — le motif `|| {}` qui masque les erreurs de requête existe
ailleurs. À traiter comme sujet transversal.

---

## JOSAN-P1-004 — trois écrans n'attendaient que le balayage des 15 s · VALIDÉ

**Priorité** P1 · **Clauses** n°39, n°96, n°110, n°114

> « une modification dans un module se reflète immédiatement dans tous les
> modules concernés, sans double saisie et sans rechargement manuel » — n°39

**Observé** — trois requêtes portaient une racine de clé qu'**aucune**
invalidation ne visait.

**Preuve**

| Racine lue | Fichier | Invalidée par |
|---|---|---|
| `["sonstige","lohn"]` | `LohnabzuegeTab.jsx:101` | personne (le domaine invalide `sonstige_antraege`) |
| `["antraege","lohn"]` | `LohnBereich.jsx:133` | personne |
| `["ma-warnung","fuelreq"]` | `App.jsx:5098` | personne |

**Cause racine** — TanStack Query invalide par **préfixe**. `sonstige_antraege`
n'est pas le préfixe de `sonstige` : deux racines distinctes ne se rencontrent
jamais. Asymétrie révélatrice : `LohnabzuegeTab.jsx:124` invalidait bien
`["sonstige"]` après **sa propre** action — l'onglet se rafraîchissait après
lui-même, jamais après autrui.

**Nuance, mesurée et non supposée** — `App.jsx:605` lance un
`queryClient.invalidateQueries()` **sans clé** toutes les 15 secondes et à chaque
événement temps réel. Rien n'était donc éternellement périmé. Mais ce balayage
aveugle est un **filet**, pas le mécanisme : le n°39 dit « immédiatement », et
attendre quinze secondes pour voir une avance à déduire n'est pas immédiat.
Le n°110 est plus sensible encore — le gros Warnung « ne s'éteint que quand le
LN est bearbeitet », pas quinze secondes après.

**Correction**
- `LohnabzuegeTab.jsx:101,124` → racine `sonstige_antraege` (lecture et invalidation)
- `App.jsx:632` → `setAntraege` invalide `["antraege"]` (seul écrivain de `state:antraege`, qui n'a pas de repository)
- `App.jsx:5098` → `["kraftstoff","ma-warnung"]`, pour hériter des invalidations du domaine qu'il lit

**Test** — `src/__tests__/interaktion.invalidation-clefs.test.js` : toute racine
interrogée doit avoir une invalidation ciblée.

**Validation** — Vorschuss visible en moins de 2 s. 2925 tests verts.

---

## JOSAN-P1-001 — les pastilles de statut mentaient · VALIDÉ (commit `dc1d875`)

**Clause** n°116 · **Preuve** `App.jsx:1491` (avant correction)

La mosaïque indexait ses libellés sur la **classe CSS** de la carte, pas sur le
statut : `{g:"Erfolg", b:"Geplant", a:"Problem", r:"Kritisch", x:"Offen"}`.
Trois de ces mots ne figurent dans aucun catalogue. Et `Storniert` tombait sur la
classe `x`, libellée **« Offen »** — un chantier annulé s'affichait « Offen ».

Constaté sur **Homburg (Saar)**, annulé dans les données de démo depuis toujours.
Les compteurs l'excluaient correctement : l'affichage contredisait son propre
compteur.

**Correction** — table des libellés dans `lib/woche.js`, collée au catalogue
`STATUS`. Un Kasten sans statut n'affiche plus rien.
**Test** — `interaktion.status-pastille.test.js` (7 tests).

---

## JOSAN-P1-002 — écrasement silencieux entre navigateurs · VALIDÉ (`dc1d875`)

**Preuve** `supabase.js:32` (avant) — `upsert` inconditionnel.

Chaque écriture est un cycle lire-modifier-écrire sur `app_state`. La file
`sSeriell` ne protège qu'un onglet ; entre deux navigateurs, le premier écrivain
disparaissait sans bruit.

**Correction** — compare-and-swap par version, la reprise rejouant la **mutation
entière** (rejouer la seule écriture réappliquerait l'état périmé).
Rétrocompatible : sans la colonne, repli sur l'ancien `upsert`.
**Test** — `interaktion.kollision-cas.test.js` (6 tests, dont un qui reproduit le défaut).
**Reste à faire** — appliquer `supabase/migrations/20260806000000_app_state_version_cas.sql`.

---

## JOSAN-P1-003 — solde de congés négatif inventé · VALIDÉ (`dc1d875`)

**Clause** n°64 · **Preuve** `verwaltung/logic.js:329` (avant) ·
`VerwaltungBereich.jsx:583`

Le droit dérivé du contrat (Vollzeit 24 / Teilzeit 12) n'existait qu'en
**pré-remplissage du formulaire**. Le solde affiché comptait l'Anspruch pour 0.
Séquence réelle : contrat Vollzeit + 5 jours approuvés → « Anspruch : — ·
Rest : −5 » au lieu de 24 et 19.

**Correction** — le droit du contrat compte dans le solde ; l'écran distingue le
dérivé (« du contrat ») du saisi ; une saisie manuelle garde le dernier mot,
y compris un `0` explicite.
**Test** — `interaktion.urlaub-anspruch.test.js` (11 tests).

---

## JOSAN-P0-001 — l'autorisation `app_state` · RÉPONDU 07.08 : DÉJÀ PROTÉGÉ

**Priorité** P0 · **Preuve** `src/supabase.js:20-60` · aucune policy `app_state`
dans `supabase/migrations/`.

Toute l'app lit et écrit **une seule table** avec la **clé publiable**. Les
cloisons entre profils sont posées dans l'écran (`roles.js`), et elles tiennent
parfaitement **à l'écran** — vérifié sur les 12 profils. La question ouverte est
celle de la porte arrière : un compte parlant directement à la base obtient-il
les données ?

**Pourquoi bloqué** — la réponse est dans la base, pas dans le dépôt. Une sonde
depuis la console exigerait `import('/src/supabase.js')`, interdit (seconde
instance de module → écriture dans le vrai KV). Le classificateur l'a d'ailleurs
refusée, à juste titre.

**Ce qui est fourni** — `docs/CONTROLE-AUTORISATION.md` : trois requêtes en
lecture seule à coller dans le SQL Editor, la grille de lecture de chaque
résultat, et les deux remèdes selon le verdict.

**RÉPONSE DU 07.08 — le diagnostic a été lancé.** `rls_aktiv = true`,
`anzahl_policies = 1`, `user_darf_lesen = true` ; et une sonde anonyme depuis
l'extérieur (clé publiable, sans session) rend `Content-Range: */0` — **zéro
ligne visible**. Deux signaux indépendants concordent : **la porte anonyme est
fermée**. Ce constat n'était pas un défaut, c'était une inconnue que le dépôt
ne pouvait pas lever — et la réponse est bonne.

**Reste, mineur et non urgent** : `anon_darf_lesen` et `anon_darf_schreiben`
valent encore `true`. Ce sont des DROITS DE TABLE, neutralisés par la RLS tant
qu'elle tourne — ils ne donnent rien aujourd'hui. Mais ils rendraient la table
immédiatement ouverte si la RLS était un jour désactivée. La ligne `revoke` de
`supabase/migrations/20260807000000_app_state_rls.sql` les retire. le propriétaire
applique plus tard, avec la migration CAS.

---

## JOSAN-P1-008 — le matériel sortait sans personne responsable · CORRIGÉ

**Priorité** P1 · **Clause** Cahier §8, « Wahl des Empfängers » · **Preuve**
`src/modules/material/repository.js:153` (avant correctif) et
`src/modules/material/components/MaterialAktionSheet.jsx:140`.

**Le Wortlaut** — « la personne à qui le matériel doit être remis doit
normalement être planifiée sur la Baustelle de destination. Si aucune personne
planifiée n'est disponible, le Material Manager peut choisir une autre personne,
mais il doit obligatoirement indiquer un **Grund**. »

**Ce qui a été trouvé.** La règle existait — mais dans `transferBuchen` **seul**,
c'est-à-dire sur le chemin **rare** : déplacer du matériel d'un chantier à un
autre. Le chemin **fréquent** — scanner le QR et remettre le matériel, via
`bewegungBuchen({typ:"ausgabe"})` — n'exigeait rien : ni destinataire, ni
contrôle du planning, ni motif. L'écran l'écrivait noir sur blanc :
`placeholder="Mitarbeiter (optional)"`.

L'inversion était complète : **déposer** du matériel dans un dépôt exigeait un
destinataire nommé (`if (!empfaengerProfil) throw`), le **remettre en main
propre** n'exigeait personne.

**Racine.** Le contrôle avait été écrit là où la question s'était posée — le
transfert, où deux chantiers sont en jeu — et non là où la règle s'applique :
partout où du matériel change de mains. Un garde-fou posé sur une branche, pas
sur le tronc.

**Conséquence mesurable, et c'est elle qui fait mal.**
`rueckgabeFaelligNotifikationen` (`ereignisse.js:193-200`) résout le dernier
détenteur par `empfaengerIdVon(o)`, et son propre commentaire dit « null → pas
de notif MA ». Du matériel sorti sans destinataire n'avait donc **aucun
responsable à relancer** : le rappel de retour tombait dans le vide. Sans erreur,
sans trace, sans que personne s'en aperçoive.

**Correctif.**
1. `bewegungBuchen` refuse une Ausgabe sans destinataire, et refuse un
   destinataire non planifié sans motif — **au repository**, pas seulement à
   l'écran ;
2. `empfaengerGeplant` et `abweichungGrund` sont **écrits sur le mouvement**,
   comme le transfert le fait déjà : on saura plus tard pourquoi ;
3. l'écran de sortie sépare « Auf dieser Baustelle eingeplant » de « Andere
   (Grund Pflicht) », fait apparaître le motif quand il le faut, et **bloque le
   bouton** tant qu'il manque ;
4. `empfaengerGeplant: null` (planning inconnu) n'invente **pas** d'infraction —
   le motif n'est pas exigé, mais le destinataire l'est toujours.

**Vérifié au navigateur** (Bf Bruchsal, ATWS-Signalgeber) : 2 planifiés / 62
autres dans deux `optgroup` ; sans destinataire → bouton bloqué ; Fabian Nack
(non planifié) → champ motif affiché, bouton bloqué ; motif saisi → bouton
libéré ; Dorian Hellmann (planifié) → champ motif retiré, bouton libéré.

**Test** — `interaktion.material-empfaenger.test.js` (9 tests), dont la
non-régression du transfert.

**Ce que les fixtures ont dit au passage.** Douze tests existants sont tombés au
premier passage. Aucun n'affirmait qu'une sortie anonyme était légitime : tous
omettaient le destinataire par commodité d'installation. Le seul cas de
production, lui, le nommait déjà partout. La règle ne contrariait donc aucun
usage réel — elle formalisait ce que tout le monde faisait déjà, sauf le code.

---

## JOSAN-P1-009 — « l'acte est réversible » ne l'était pas · CORRIGÉ

**Priorité** P1 · **Clause** Cahier §1, historique et traçabilité · **Preuve**
`src/modules/demo/global.js:123-129` face à `src/lib/backup.js:14-28` (avant
correctif).

**Ce qui a été trouvé.** Le Werksreset écrit, en commentaire de son propre code :

    // 1) La sauvegarde COMPLÈTE — l'acte est réversible.
    const backup = await sammleBackup();

Puis il vide 42 magasins. **Six d'entre eux n'étaient pas dans la sauvegarde**
qui venait d'être prise : `state:durchfuehrung` (§3, la présence réelle),
`state:datencenter`, `state:lnklaerung` (les clarifications LN),
`state:buero`, `state:nachweis`, `state:fahrgemeinschaft` (§12). L'étape
suivante vide en outre les occupations et les paiements de `state:unterkunft`
(§9) — septième magasin absent de la sauvegarde.

**Racine.** `STATE_KEYS` servait à **deux choses qui ne se recouvrent pas** :
décider ce qu'un reset détruit, et décider ce qu'une sauvegarde emporte. Une
seule constante pour deux portées. Les modules nés après elle — Projekte,
Unterkunft, Fahrgemeinschaft, Büro, Durchführung, Monatsabschluss — ont été
ajoutés au reset et oubliés à la sauvegarde. Quinze magasins au total.

**Ce qui rendait la panne invisible.** `backupWiederherstellen` n'écrase pas ce
qu'il ne contient pas (`if (v == null) continue`). Une restauration ne
produisait donc pas une erreur, ni même un vide : elle rendait **les semaines
d'hier en gardant les projets d'aujourd'hui**. Un état mixte, cohérent en
apparence, indétectable. C'est pire qu'une perte franche.

**Correctif.** Les deux portées sont séparées : `ZUSATZ_BACKUP_KEYS` (15 clés)
et `BACKUP_KEYS = [...STATE_KEYS, ...ZUSATZ_BACKUP_KEYS]`. `sammleBackup`
parcourt `BACKUP_KEYS` ; `dashboardsZuruecksetzen` continue de parcourir
`STATE_KEYS` — **ce qu'un reset détruit ne change pas**.

**Test** — `interaktion.backup-portee.test.js` (7 tests), tous **structurels** :
chaque magasin vidé par `KOMPLETT_LEEREN` doit être dans `BACKUP_KEYS` ; chaque
clé `state:` écrite par un module aussi ; aucune clé fantôme ; les deux portées
restent distinctes — dont un test qui **refuse** qu'un reset se mette un jour à
parcourir la portée de sauvegarde.

**Vérifié par contre-épreuve** : confronté à l'ancienne liste, le premier test
échoue en nommant les six magasins détruits sans filet.

**Ce que cela coûtait vraiment.** `state:nachweis` n'est pas un magasin
d'affichage : il porte les **corrections manuelles du solde AZK** saisies par le
Lohnbüro (`{ azkVormonat, autor, datum, grund }`), et `azkVormonatAuto` les lit
en priorité sur douze mois de recul. Un Werksreset effaçait donc des heures
arbitrées à la main — donc de l'argent — sans que la sauvegarde puisse les
rendre. C'est le genre de perte qu'on ne découvre qu'au moment de payer.

---

## JOSAN-P1-010 — la Fahrt partait avec la voiture du garage · CORRIGÉ

**Priorité** P1 · **Clause** Cahier §12 + Wortlaut 289 · **Preuve**
`src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:192`
(avant correctif) et `src/modules/fahrgemeinschaft/repository.js:28-40`.

**Le Wortlaut.** §12 : « L'objectif est de limiter … les **incohérences entre
planning et Fuhrpark**. » Et 289, chez le Fuhrpark : « le système bloque-t-il
l'utilisation d'un Fahrzeug dont le TÜV est expiré ? » — un TÜV dépassé est une
**interdiction légale de rouler**.

**Ce qui a été trouvé.** `fahrzeugNutzungssperre` était lue à trois endroits :
la liste du Fuhrpark, l'affectation d'un conducteur, la prise en charge
(Protokoll). L'écran de la Fahrgemeinschaft, lui, faisait `fahrzeuge.map(...)`
**sans aucun filtre**, et son repository ne validait que le trajet, les places
et le motif du second véhicule — **rien sur l'état du véhicule**.

On pouvait donc planifier un trajet vers un chantier avec une voiture au TÜV
expiré, **en atelier**, ou stillgelegt. Sans un mot : le trajet s'enregistrait.

**Racine — la même que le n°75.** Une règle lue par quatre écrans et ignorée
par le cinquième. Ici avec une circonstance aggravante : la Fahrgemeinschaft est
justement le module que le Cahier décrit comme « géré à deux mains, Einsatz-
planung ET Fuhrpark ». C'est celui qui avait le plus de raisons de connaître
l'état de la flotte.

**Correctif.** `fahrzeugEinsatzFehler` dans la logique pure de la
Fahrgemeinschaft, qui **réutilise** `fahrzeugNutzungssperre` du Fuhrpark au lieu
de la recopier — deux copies d'une même règle finissent toujours par diverger.
Appliquée à la création **et** à la modification (sinon il suffisait de changer
le véhicule après coup). La flotte est transmise par l'appelant, comme
`gueltigeBaustellen` côté Material : cohérence de la maison, pas exception
locale. À l'écran, le véhicule bloqué reste **visible mais désactivé, avec son
motif** — on doit pouvoir comprendre pourquoi il n'est pas disponible.

**Vérifié au navigateur, sur les données de l'app** : dans la liste,
**GG-JS 152** — le Sprinter que le rapport Fuhrpark annonce lui-même « noch in
der Werkstatt (Getriebe) » — apparaît désactivé avec son motif ; les trois
autres restent choisissables. L'incohérence que le §12 nomme, prise sur le fait.

**Test** — `interaktion.fahrgemeinschaft-fahrzeug.test.js` (14 tests) : la règle
pure, le refus au repository pour les trois états, le véhicule disparu, la
voiture privée qui n'est pas du Fuhrpark, et la modification qui ne peut pas
glisser la voiture du garage.

---

## JOSAN-P0-003 — le bouton de la coupe du 15 levait a chaque clic · CORRIGE

**Priorite** P0 · **Clause** n°115 · **Preuve** `src/modules/antraege/repository.js:200-206`
(avant correctif) face a `src/modules/lohn/components/LohnabzuegeTab.jsx:128`.

**Ce qui a ete trouve.** `kv.vorschussAbziehen` existait. La delegation exportee,
elle, ne le reprenait pas — et `seriellesRepository` ne reexpose que les cles de
l'objet qu'on lui passe. `sonstigeAntraegeRepository.vorschussAbziehen` valait
donc `undefined`, et le bouton « am 15. abgezogen » levait `is not a function` a
chaque clic, attrape par le `catch` en toast rouge.

Le Vorschuss restait `genehmigt` pour toujours : ni `abgezogenAm`, ni trace
Verlauf, ni notification au Mitarbeiter. Le meme montant ressortait « a deduire »
tous les mois. **La coupe au salaire du 15 exigee par le n°115 etait
inapplicable.**

**C'est le pendant ECRITURE de JOSAN-P0-002.** Le matin meme j'avais corrige la
LECTURE des Vorschusse — sans jamais actionner le bouton. Une moitie de circuit
reparee, l'autre laissee morte.

**Ce qui a laisse passer le defaut : mon propre banc d'essai.**
`interaktion.repository-methodes.test.js:44` cherche `async nom(` sur le **texte
entier** du fichier. Il trouvait donc le `async vorschussAbziehen(` de l'objet
**interne** `kv` et concluait que la methode etait exposee. Son commentaire
enoncait meme l'hypothese fausse : « seriellesRepository reexpose les cles de
l'objet brut, toutes couvertes par les passes ci-dessus ».

C'est la lecon de la session, retournee contre moi : **un outil de mesure qui
regarde a cote fabrique une certitude, pas une preuve.**

**Correctif.** (1) la delegation manquante, en ecriture serialisee ; (2) un
nouveau banc, `interaktion.repository-surface.test.js`, qui n'analyse plus le
texte mais **importe** les modules et interroge `typeof` sur les objets
reellement exportes, pour chaque `<x>Repository.methode(` appele dans `src/`.
Aucune reecriture interne ne peut le tromper.

**Test** — `interaktion.repository-surface.test.js` (5 tests).

---

## JOSAN-P0-004 — deux chiffres officiels pour les memes heures · CORRIGE

**Priorite** P0 · **Clause** Wortlaut Bloc 11 (mission 48) · **Preuve**
`src/modules/lohn/nachweis.js:145` (avant correctif) face a `src/lib/lohn.js:132-135`.

**Le Wortlaut** : « le Zusatz peut etre INDIVIDUEL — le bareme de Lili (par MA,
par code : SI +0, SA +1, ATWS B +2 …). Sans bareme propre, le Zusatz GLOBAL du
code s'applique. **Ne les impose pas a tous les Mitarbeiter.** »

**Ce qui a ete trouve.** La PAIE respectait la regle : `rateFor` lisait
`l.zusaetze[code]` d'abord, la table globale ensuite. Le NACHWEIS resolvait le
Zusatz de son cote — `funktionsZusatz(f.code, sd.funktionsZusaetze)`, la table
**globale**, et elle seule.

Pour tout Mitarbeiter ayant son bareme propre, le **Stundenzettel qu'il recoit
annoncait un montant different de sa fiche de paie**. Deux documents de
l'entreprise, deux chiffres, les memes heures. Invisible tant que les deux
baremes coincident — et le jour ou le Lohn-Manager en regle un individuel, il
fabrique la divergence sans le savoir.

**Correctif.** La regle sort dans `zusatzFuer(fn, lohnRec, sd)`, dans
`src/lib/lohn.js`. La paie et le Nachweis la lisent tous les deux. Un test
verifie **mecaniquement** que le Zusatz ajoute par `rateFor` est exactement celui
de `zusatzFuer` — si quelqu'un recopie la regle ailleurs, c'est lui qui tombe.

**Test** — `interaktion.nachweis-zusatz.test.js` (10 tests), dont le cas du
bareme individuel a **zero** : `0` est falsy, et s'il retombait sur le global un
Mitarbeiter explicitement mis a 0 serait paye +3 €.

---

## JOSAN-P1-012 — la Fahrgemeinschaft ne voyait aucune voiture de service · CORRIGE

**Priorite** P1 · **Clause** n°113 · **Preuve**
`src/modules/fahrgemeinschaft/logic.js:222 et 406` (avant correctif) face a
`src/modules/fuhrpark/repository.js:167-169`.

**Ce qui a ete trouve.** Les deux fonctions de reconnaissance cherchaient
l'affectation ainsi : `zuordnungen.find((z) => z.maId === p.maId && !z.ende)`.
Or le Fuhrpark ecrit `mitarbeiterId` et `bis` — **jamais** `maId` ni `ende`.
`dienst` etait donc toujours `null` : **aucune voiture de service n'etait jamais
reconnue**, et l'ecran affirmait « niemand in dieser Gruppe hat ein Auto »
pendant que trois personnes en avaient une.

**Ce defaut est le mien**, introduit le soir meme : la nouvelle recommandation a
recopie le motif de `planVorschlaege` sans verifier la forme reellement produite
par le Fuhrpark. Et mes propres tests fabriquaient `{maId, fahrzeugId}` — une
forme que l'application ne produit **jamais**. Ils passaient donc au vert sur une
fiction, y compris celui qui s'intitule « une voiture de service attribuee fait
de son detenteur un conducteur ».

**Correctif.** On lit desormais par `fahrzeugFuerMitarbeiterAm(zuordnungen, maId,
datumIso)` — la fonction du Fuhrpark, qui respecte en outre les **periodes
von/bis** au lieu de la seule periode ouverte. Les fixtures des trois tests
concernes fabriquent maintenant la forme exacte du Fuhrpark.

**La lecon.** Une fixture inventee ne teste rien : elle valide le code contre
lui-meme. Quand un test fabrique une donnee, il doit la fabriquer comme
l'application la produit — sinon il est un miroir, pas une epreuve.

---

## Audit des 37 `eslint-disable` sans justification écrite · VÉRIFIÉ SANS DÉFAUT (07.08)

**Demande de le propriétaire** : option B — auditer chacun des 37 `eslint-disable
react-hooks/exhaustive-deps` qui ne portent pas de commentaire `--`, pour voir
si l'un masque une dépendance manquante réelle (closure périmée).

**Méthode.** Extraction automatisée de chaque disable avec le hook qu'il
silence, son tableau de dépendances déclaré et son corps ; lecture du code réel
de chacun. Aucun n'a été jugé sur son apparence.

**Verdict : 37/37 sûrs.** Ils se répartissent en quatre motifs, tous légitimes :

| Motif | Occurrences | Pourquoi c'est sûr |
|---|---:|---|
| **Gabarit API-store** — `useMemo` qui assemble données + actions du module | 15 | `refresh`/`aktion` sont définies DANS le memo et ne capturent que `queryClient` (stable au niveau module) ; les données sont en dépendances |
| **Dérivé couvert par sa source** | 7 | `daten = q.data \|\| LEER`, `lnState = q.data \|\| {}`, `namenKey = namen.join("\|")` — la source est en dépendance, le dérivé lui est strictement équivalent |
| **Init avec garde fonctionnelle** | 9 | pré-remplissages via `setX((e) => e.champ ? e : …)` : le setter relit l'état FRAIS, la closure ne peut pas mentir ; seeds idempotents on-mount |
| **Cadence délibérée** | 6 | `routenSchluessel` (signature par VALEUR du trajet — correctif du 24.07), `bump` (relecture explicite du journal), cycle caméra, job « 14 jours » dédupliqué par ref |

**Les deux cas qui méritaient le plus l'examen :**

- `ln/hooks.js:50` — `eintraege` lit `lnState` qui n'est pas en dépendance.
  Résolu : `lnState = q.data \|\| {}` deux lignes plus haut — c'est `q.data`
  sous un autre nom, et `q.data` EST en dépendance.
- `bestaetigung/hooks.js:33-35` — le risque de closure sur `onLegacy` est
  déjà traité par le motif `onLegacyRef` : le code connaissait le piège.

**Risque résiduel accepté, nommé** : `VerwaltungBereich.jsx:605` — le Verfall
automatique de l'Übertrag dépend de `[vw.urlaubKonto]` seul ; un Mitarbeiter
AJOUTÉ avec un vieil Übertrag ne déclencherait la passe qu'au prochain
changement d'un compte. L'écriture est idempotente par année et se rejoue à
chaque montage : la fenêtre est marginale et se referme d'elle-même.

**Aucun commentaire n'a été collé sur les 37** : les justifier en bloc pour
faire verdir un compteur aurait été le faux progrès que la mission interdit.
La justification, c'est CET audit — chaque cas lu, chaque motif nommé.

---

## Sujet transversal ouvert — le motif `|| {}` qui masque les pannes

Découvert par JOSAN-P0-002 : `(((vq.data || {}).antraege) || [])` a transformé
une requête en échec en liste vide crédible. À recenser partout où une lecture
de cache retombe silencieusement sur une valeur par défaut : ce sont autant
d'écrans capables d'annoncer « rien » au lieu de « je n'ai pas pu lire ».
