# JOSAN COCKPIT — TEST FINAL ORIENTÉ USAGES RÉELS · PLAN

Version testée : branche `v2-socle`, commit `71c2b70`, environnement **PRODUCTION**
(www.josan-cockpit.de) — décision de le propriétaire du 09.08.2026 : *« fait le test sur
l'app normal pas sur le staging… après on fera le Zurücksetzung »*, confirmée par
le §3 du cahier du 09.08 : *« Le test est réalisé dans l'application réellement
utilisée. »*

Doctrine : `docs/ANFORDERUNGEN-WORTLAUT.md`, section **09.08.2026 — Test final
orienté usages réels** (§1–§5). Ce fichier-ci n'est que son application ; en cas
d'écart, c'est le Wortlaut qui fait foi.

---

## 1. L'unité de test a changé de forme

La première version de ce plan (09.08, 12h) découpait le test **par module** :
*Phase H — Kraftstoff*, *Phase M — Lohn*, *Phase O — Statistik*. C'est exactement
ce que le §1 interdit : « Pas de scénario du type : *Vérifier que le module
carburant fonctionne.* »

L'unité de test est désormais la **chaîne de travail** :

```text
Une vraie personne
→ effectue une vraie action
→ dans son vrai profil
→ sur une vraie Baustelle de test
→ un autre service reçoit le résultat
→ agit à son tour
→ le processus continue
→ jusqu'à sa conséquence finale.
```

Un scénario s'appelle `U-xxx` (usage). Il traverse autant de profils et autant de
Bereiche qu'il en faut, et il ne s'arrête **jamais** sur « la sauvegarde
fonctionne » (§5) : il s'arrête quand la conséquence métier est connue.

La colonne vertébrale du §5 :

```text
Planung → Bestätigung → Fahrzeug → Kraftstoff → Durchführung
→ LN → Rechnung → Lohn → Statistik
```

---

## 2. Ce que deviennent les 648 contrôles déjà écrits

Quatre fichiers avaient été écrits avant ce cahier — `01-UNIVERS.md`,
`02-AUDIT-CODE.md`, `03-AUTH-DROITS.md`, `04-SAKRA-VERWALTUNG.md` — soit les
contrôles `TF-001` à `TF-190` avec leur SOLL chiffré ; les quinze fichiers
suivants n'existaient encore qu'en table des matières, et **ne seront pas
écrits sous cette forme**. **La matière déjà écrite reste, son statut change :
ce ne sont plus des scénarios, ce sont les vérifications embarquées dans les
chaînes `U-xxx`.**

C'est le §2, appliqué à la lettre :

| Part | Nature | Forme |
|---|---|---|
| **80–90 %** | usages métier réels | les chaînes `U-xxx`, de la personne à la conséquence |
| **10–20 %** | contrôles techniques | les `TF-xxx`, **déclenchés par** ces usages, jamais joués seuls |

Exemple, mot pour mot du §2 : on ne joue pas « tester la notification LN ». On
joue la chaîne Sakra → LN → refus → motif → correction → acceptation → Rechnung
→ Statistik, et **dans cette chaîne** on vérifie au passage : notification,
traduction, permission, deep link, stockage, historique, propagation, doublon,
facturation.

Un `TF-xxx` qui ne se rattache à aucune chaîne est un signal, pas un scénario :
soit la fonction est `DORMANT` (aucun chemin utilisateur n'y mène), soit le plan
de chaînes est incomplet. Les deux se tranchent, aucun ne se contourne.

---

## 3. L'univers de test — nommage du §3

Le préfixe `TF` de la première version cède la place au nommage dicté :

```text
FINALTEST-BAU-001
FINALTEST-PROJEKT-001
FINALTEST-MA-01
FINALTEST-FZ-01
```

Objets créés dans la **vraie** application, reconnaissables d'un coup d'œil et
retrouvables tous ensemble par une recherche sur `FINALTEST`. Aucune donnée
personnelle réelle.

**Règle du §3, non négociable :** *« On ne contourne jamais les workflows métier
pour préparer le scénario. »* Une Baustelle de test se crée par l'écran de
création de Baustelle ; un Mitarbeiter par `stamm` ; une affectation par le
planning. Jamais par la console, jamais par une écriture KV directe.

**Le nettoyage est lui-même la dernière conséquence métier.** Le §3 dit :
*« les données de test sont archivées/supprimées selon le comportement normal de
l'application »* — donc l'archivage d'une Baustelle terminée, la désactivation
d'un Mitarbeiter, la sortie d'un véhicule, chacun par son chemin normal. Si l'un
de ces chemins n'existe pas ou laisse des orphelins, c'est un défaut du test
final, pas une corvée d'après-test. Le Werksreset (`werksreset-portee`) reste un
acte séparé, déclenché par le propriétaire, après.

---

## 4. Format obligatoire d'un scénario (§4)

Chaque `U-xxx` porte, dans cet ordre :

1. **Situation de départ** — Baustelle, Datum, Schicht, Mitarbeiter, SAKRA,
   Fahrzeug : les valeurs exactes, pas des catégories.
2. **Profil n — <nom du profil>** puis **Action exacte** : la suite numérotée des
   gestes réels, écran par écran, bouton par bouton.
3. **Résultat immédiatement attendu** — ce que l'action produit, nommé objet par
   objet.
4. **Vérifications automatiques** — *sans changer de données* : ce que les autres
   Abteilungen doivent voir à cet instant précis (« Lohn ne compte encore aucune
   heure » en fait partie : l'absence est un attendu).
5. Profil suivant, et ainsi de suite **jusqu'à la fin complète du workflow**.
6. **Fin métier** — la conséquence finale, chiffrée.

Et la sanction du §5 : **un défaut à n'importe quelle étape = scénario échoué.**
Pas de « échoué partiellement ».

Le §4 donne le gabarit sur `U-001` (Einsatzleitung planifie, MA-01 et MA-02
confirment, MA-03 refuse cette seule Schicht avec motif). `U-001` est repris
mot pour mot dans `U-001.md`, sans un mot ajouté.

---

## 5. Le référentiel qui reste valable

Il ne dépend pas du découpage, il décrit l'app ; il sert de grille au « SOLL de
chaque Abteilung ».

**60 Bereiche Dispo** (`NAVG`, `src/legacy/App.jsx:1005`) et **6 onglets
Mitarbeiter** (`plan · stunden · chat · material · antr · profil`,
`src/legacy/App.jsx:5800`) :

| Groupe | Bereiche |
|---|---|
| GESCHÄFTSFÜHRUNG | `gfcockpit` `berichte` |
| KOORDINATION | `koord` `todosall` `ziele` `ueberwachung` |
| STEUERUNG | `cockpit` `monat` `finanzen` |
| STATISTIK | `rentab` `statzuord` `statkosten` `defizit` |
| PLANUNG | `plan` `quartal` `bilanz` `postfach` `datencenter` `fuel` `material` `matverfolgung` `ln` `notation` |
| KOMMUNIKATION | `wa` `unbest` `durchfuehrung` `msgs` `antr` `abwesenheiten` |
| MEINE AUFGABEN | `todos` |
| UNTERKUNFT & FAHRTEN | `unterkunft` `fahrgemeinschaft` |
| FUHRPARK | `fzliste` `fzzuord` `fzprotokoll` `fzpostfach` `fzfuehrerschein` `fzadac` `fzwartung` `fzereignis` `fzfahrten` `fzversicherung` `fzkosten` |
| PERSONAL & KOSTEN | `dokumente` `schulungen` `urlaubverw` `kosten` `psakleidung` `medizinisch` |
| VERWALTUNG | `lohnauto` `lohn` `lohnmonat` `loehne` `speicher` `stamm` |
| PROJEKTMANAGEMENT | `projekte` |
| PROTOKOLL | `verlauf` |
| SYSTEM | `diagnose` |
| TEAM | `konto` `showroom` |

Les 14 profils Dispo (`DROLE_LABEL`, `src/lib/roles.js:19`) :
`master · chefin · teamleiter · einsatzleiter · unterkunft · fahrgemeinschaft ·
statistiker · projektmanager · lohn · kraftstoff · fuhrpark · verwaltung ·
material · lnb`.

Les 14 domaines d'écriture (`SCHREIB_BEREICHE`, `src/lib/roles.js:208`) :
`plan · material · fuhrpark · bestaetigung · durchfuehrung · nachtrag ·
nachtrag_entscheiden · abschluss · kraftstoff · unterkunft · fahrgemeinschaft ·
kosten · entscheidung`.

---

## 6. Deux registres d'écriture, jamais mélangés

| Registre | Où ça écrit | Quels scénarios | Nettoyage |
|---|---|---|---|
| **RÉEL** | le vrai KV de production | tout le corps du test | par les chemins métier normaux (§3) |
| **DÉMO** | mémoire seule (`if(DEMO){…return;}` dans `sSet`/`sGet`) | les seules chaînes qui testent le mode Démo | rien à nettoyer |

Le piège connu (mémoire `verification-navigateur-piege`) : en vérification
navigateur, `import("/src/lib/storage.js")` peut rendre une **seconde instance**
du module — `setDemo(true)` protège alors mon instance et **pas** celle de l'app.
→ **Sonde d'identité obligatoire avant toute écriture par la console** ; sinon on
passe par l'UI. Et le §3 impose de toute façon l'UI pour préparer un scénario :
la console ne sert qu'à *lire* et à *mesurer*.

---

## 7. Convention de verdict

| Verdict | Quand |
|---|---|
| `PASS` | la chaîne va jusqu'à sa conséquence métier, chaque étape mesurée et capturée |
| `FAIL` | un défaut à n'importe quelle étape (§5) |
| `BLOCKED` | la chaîne ne peut pas démarrer — la raison est nommée, et la chaîne de déblocage est écrite |
| `SPEC-CONFLICT` | le code fait A, une notice dit B |
| `DORMANT` | la fonction existe dans le code mais aucune chaîne d'usage ne l'atteint |
| `NOT IMPLEMENTED` | la fonction est documentée, rien ne la porte dans le code |

Aucun scénario ne reste `UNKNOWN` ni `NOT TESTED`.

---

## 8. Trois actes qui restent à le propriétaire

Écrits pour ne bloquer rien d'autre :

1. **Créer les comptes et saisir les mots de passe.** Créer un compte et taper un
   mot de passe sont des actes que je ne pose pas à sa place. Les chaînes qui en
   dépendent sont rédigées **pour qu'il les exécute** ; je mesure et je juge.
   Pour parcourir les 14 profils, le sélecteur de profil de l'app suffit
   (`droleListe`, `src/lib/roles.js:137`) : aucun mot de passe n'est nécessaire.
2. **Appliquer la migration RLS**
   `supabase/migrations/20260807000000_app_state_rls.sql` dans son dashboard
   Supabase — décidée le 07.08, encore non appliquée. Sans elle, la chaîne qui
   contrôle les droits côté serveur ne peut pas conclure.
3. **Le Werksreset**, après le test.

---

## 9. Les quatre questions de chaque clic (§27)

Elles passent avant toute inspection technique :

```text
1. Est-ce que l'utilisateur peut faire son travail ?
2. Est-ce que le résultat affiché est correct ?
3. Les autres profils voient-ils exactement ce qu'ils doivent voir ?
4. Les modules dépendants ont-ils changé correctement ?
```

Et seulement **en cas de problème** : console, network, backend, state,
permissions. *« Le technique sert à expliquer l'erreur d'usage. Il ne remplace
pas le test d'usage. »*

C'est ce qui produit mécaniquement le ratio du §2 : les questions 1 et 2 sont
l'usage, les questions 3 et 4 sont la propagation — et l'inspection technique
n'arrive qu'en troisième temps, sur défaut.

---

## 10. Catalogue des chaînes

`U-001` est le gabarit dicté au §4. Les vingt suivantes sont les grands scénarios
§6–§25, dans l'ordre du cahier, sous leur nom d'origine.

| Chaîne | § | Titre | Fin métier (ce qui doit être connu à l'arrêt) |
|---|---|---|---|
| `U-001` | §4 | Planification d'une Schicht de nuit — deux confirmations, un refus motivé | MA-03 refusé **le seul 10.08**, ses autres missions intactes, Einsatzleitung informée |
| `U-002` | §6 | **Journée normale complète** — le scénario de référence | Statistik porte coûts **et** Erlöse sur la bonne Baustelle |
| `U-003` | §7 | Modification de dernière minute (20:00 → 22:00) | après reconfirmation, tout revient au vert |
| `U-004` | §8 | Krank le matin même — le Fahrer tombe à 06:00 | remplaçant posé, état redevenu cohérent module par module |
| `U-005` | §9 | Véhicule bloqué — TÜV qui expire aujourd'hui | nouveau TÜV saisi **sans recréer le véhicule** : blocage levé partout |
| `U-006` | §10 | Covoiturage + carburant — refus sans motif, puis avec | après changement d'horaire, une proposition **nouvelle et cohérente** |
| `U-007` | §11 | Tankbeleg manquant — relances J+3, J+7, J+14 | la retenue n'atteint Lohn qu'à l'activation de la compensation |
| `U-008` | §12 | Material réel — sortie QR, retour sans photo refusé | stock remonté **à la validation**, jamais à la déclaration |
| `U-009` | §13 | Schicht storniert — une Schicht entièrement préparée | 0 h, aucun LN attendu, aucun coût fictif — **mais** les coûts réels engagés restent |
| `U-010` | §14 | LN refusé deux fois — photo illisible | **une seule** escalade Teamleiter, puis extinction de toutes les alertes |
| `U-011` | §15 | LN multi-jours — 5 travaillés, 1 storniert, 1 Ausfall | on sait exactement quelles missions ont la coche |
| `U-012` | §16 | Projet / Nachtrag — 32 h contractées, 70 h réalisées | après `genehmigt` : cadre augmenté, recette chez Statistik |
| `U-013` | §17 | **Faux Nachtrag interdit** — 100 h contractées, 80 h faites | Statistik Rot **et** Projekte `KEIN NACHTRAG` — scénario bloquant |
| `U-014` | §18 | Statistik réel — six sources de coûts, aucune double saisie | somme des répartitions = coût original, à l'euro |
| `U-015` | §19 | Chantier artificiellement rouge — facture non rattachée | Statistik dit *recette manquante*, pas *déficitaire* ; recalcul sans ressaisie |
| `U-016` | §20 | Lohn complet — huit natures d'heures sur un seul MA | chaque ligne juste, **puis** le total |
| `U-017` | §21 | Correction rétroactive après calcul du Lohn | recalcul propagé **et** ancienne valeur traçable |
| `U-018` | §22 | Unterkunft inutile — chantier fortement raccourci | alerte de sous-occupation, contrat conservé, vacance payée visible |
| `U-019` | §23 | Multi-profils — Fuhrpark ↔ Kraftstoff sans logout | aucune permission du premier ne survit dans le second |
| `U-020` | §24 | Notification réelle — clic sur « LN déposé » | bon écran **et** bon LN déjà sélectionné ; une liste générique = défaut |
| `U-021` | §25 | Offline — confirmation réseau coupé | **une** confirmation synchronisée au retour, pas deux |

### Les chaînes du §26

Le §26 impose de continuer *sur ce même modèle* sur 34 situations du quotidien :

```text
planning normal · planning tardif · remplacement · Krank · Urlaub · refus ·
Schichttausch · Fahrer absent · TÜV expiré · panne · Fahrgemeinschaft ·
Privatfahrzeug · Unterkunft · Kraftstoff · Tankbeleg · Belegverlust · Material ·
QR · retour · Ausfallschicht · Problem · Storniert · LN · Clarification ·
Facture · Nachtrag · Lohn · Vorschuss · Statistik · Todo · Chat · Datencenter ·
Verlauf · GF · Administration
```

Elles s'écrivent `U-022` et suivantes, **après** les vingt-et-une premières, et
sous la même contrainte : une histoire métier concrète, jamais une checklist.
Plusieurs sont déjà couvertes en traversée par `U-002`…`U-021` ; celles qui ne le
sont pas reçoivent leur propre chaîne. Le décompte se fait à la fin de `U-021`,
pas maintenant : c'est ce que ces vingt-et-une chaînes auront réellement traversé
qui le décide, pas une estimation.

---

## 11. La définition finale (§28)

> « Nous allons faire vivre Josan Cockpit pendant plusieurs jours fictifs, avec
> plusieurs salariés, plusieurs Baustellen, des changements, des erreurs, des
> annulations, du carburant, des voitures, du matériel, des logements, des LN,
> des factures, de la paie et des décisions économiques. À chaque étape nous
> changeons réellement de profil et vérifions ce que l'autre utilisateur
> reçoit. »

Ce que ce test doit trouver, et que le précédent découpage par module ne pouvait
pas trouver : une propagation oubliée, une notification fausse, un écran qui ne
se met pas à jour, une donnée comptée deux fois, un statut mal interprété, un
workflow qui se bloque.
