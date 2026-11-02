# SAKRA · VERWALTUNG · FORMATION · CONGÉS · MÉDICAL (§20 à §24)

---

## S.1 — SAKRA (§20)

Rappel du cahier, à tenir : **SAKRA n'est pas un compte séparé. C'est une fonction
attachée à une mission.** Un scénario qui suppose un « profil Sakra » est faux.

### TF-171 — Mission avec **un** Sakra
**Profil** EL-01 · **Objet** BAU-A · KW34 · Di · MA-02 désigné Sakra
**Action** `plan` → Kasten Di/BAU-A → désigner MA-02 comme Sakra → *Speichern* → *Plan senden*

**SOLL**
1. *UI* — MA-02 porte la marque Sakra sur le Kasten ; MA-01 et MA-10 non.
2. *Persistance* — la fonction Sakra est écrite dans la semaine du plan, pas sur la fiche MA.
3. *Métier* — **seul MA-02** reçoit l'obligation de LN pour ce jour.
4. *Propagation* — `ln` attend un LN pour BAU-A/Di ; `unbest` inchangé ; `durchfuehrung` note le Sakra attendu.
5. *Notification* — MA-02 : avertissement LN sur son onglet `antr` ; MA-01/MA-10 : **rien**.
6. *Recalcul* — aucune heure ne bouge du seul fait de la désignation.

**SOLL par Bereich** — `plan` marque Sakra · `ln` +1 attente · `durchfuehrung` Sakra
attendu · `datencenter` rien tant qu'aucun fichier · **reste : rien**.
**SOLL par profil** — LN-01 voit l'attente ; TL-01 ne voit **pas encore** d'escalade ;
les autres : rien.

### TF-172 — Mission avec **deux** Sakra
**Objet** BAU-A · KW34 · Mi · MA-02 **et** MA-03
**SOLL** — les **deux** reçoivent l'information. Le LN déposé par l'un éteint
l'obligation des deux, ou pas — **la règle doit être explicite dans l'app** ; si le
comportement n'est pas déterminé, c'est un `SPEC-CONFLICT` à trancher, pas un détail.

### TF-173 — Mission **sans** Sakra
**Objet** BAU-A · KW34 · Do
**SOLL** — la responsabilité LN devient **collective** : `ln` attend un LN pour ce
jour sans viser un nom ; aucun Mitarbeiter ne porte d'avertissement individuel.

### TF-174 — Dépôt d'un LN **lisible**
**Profil** MA-02 · **Action** `antr` → *Leistungsnachweis* → photo nette → envoyer
**SOLL** 1) statut `eingereicht` 2) le fichier arrive au `datencenter` classé LN
3) `ln` reçoit la pièce 4) **l'avertissement de MA-02 ne s'éteint PAS** — il ne
s'éteint qu'à l'**acceptation** (§20) 5) LN-01 est notifié 6) aucune recette.

### TF-175 — Dépôt d'un LN **illisible** → refus motivé
**Profil** LN-01 · **Action** `ln` → la pièce de TF-174 remplacée par une photo floue
→ *Ablehnen* → motif « unleserlich »
**SOLL** 1) statut `abgelehnt` 2) le motif est **stocké** 3) MA-02 reçoit
`ln_abgelehnt` **dans sa langue** (`ziel:{tab:"antr",bereich:"ln"}`) 4) aucune
escalade encore 5) `verlauf` porte l'auteur, la date, le motif 6) aucune recette.

### TF-176 — Redépôt du **même** fichier illisible → 2e refus
**SOLL** 1) 2e refus accepté 2) **une seule escalade** vers TL-01 — pas deux
3) `ln_eskalation` (kritisch) → `dispo:lnb` et Teamleiter 4) les **deux motifs**
sont conservés, pas écrasés 5) l'escalade attend une **décision**, elle ne
rouvre pas une relance infinie (§101).

### TF-177 — Refus de signature du client
**Profil** MA-02 · **Action** signaler « client refuse de signer »
**SOLL** — signalement → **Einsatzleitung + LN-Management** ; la Schicht ne devient
pas facturable ; `durchfuehrung` en porte la trace.

### TF-178 — LN **accepté**
**Profil** LN-01 · **Action** *Akzeptieren* sur un LN correct
**SOLL** 1) coche LN sur la **période couverte** 2) **l'avertissement de MA-02
s'éteint maintenant** 3) `postfach` de la Baustelle complet sur ce point
4) `fakturierbar` = true 5) `rentab` reçoit la recette potentielle selon le circuit
6) `datencenter` passe la pièce en `bearbeitet`.

### TF-179 — Sakra absent le jour de la mission
**Objet** MA-02 déclaré krank la veille (lien avec `TF-225`)
**SOLL** — l'obligation LN **suit le remplaçant** ou redevient collective ; elle ne
reste pas sur un absent. C'est un cas que le cahier n'explicite pas : à trancher et
à écrire.

---

## S.2 — Verwaltung : documents & planbarkeit (§21)

### TF-180 — Planifier un MA au document expiré
**Profil** EL-01 · **Objet** MA-05 (G25 échu au 01.07.2026) · BAU-A · KW34
**Action** `plan` → glisser MA-05 dans un Kasten → *Speichern*
**SOLL** 1) **REFUS** explicite, nommant le document 2) rien n'est écrit dans
`plan:week:*` 3) `dokumente` montre pourquoi 4) aucune notification de Schicht
n'est partie vers MA-05 5) `verlauf` peut noter la tentative 6) aucune heure créée.
**SOLL par profil** — VW-01 voit le dossier rouge ; LOHN-01 voit le blocage de paie ;
MA-05 ne reçoit **aucune** Schicht.

### TF-181 — Libérer la paie d'un MA au document expiré
**Profil** LOHN-01 · **Objet** MA-05
**SOLL** — **REFUS**. `Lohn gesperrt` visible, avec le motif et le document en cause.

### TF-182 — Déposer un document **sans date**
**Profil** VW-01 · **Objet** MA-05, nouveau G25 sans date de validité
**SOLL** — le dépôt est accepté **mais** MA-05 reste **non planifiable** ; la
Lohn-Sperre reste. Un document sans date ne vaut pas un document valide.

### TF-183 — Ajouter la date valide → libération
**Profil** VW-01 · **Action** renseigner « valable jusqu'au 30.06.2027 »
**SOLL — immédiatement, sans rechargement :**
1. `planbar = true`
2. Lohn-Sperre **supprimée**
3. **Einsatzleitung informée**
4. **Lohn informé**
5. `dokumente` repasse au vert ; `verlauf` porte l'acte
6. `lohnauto` recalcule l'éligibilité de MA-05.
**SOLL par Bereich** — `dokumente` vert · `stamm` planbar · `lohnauto` débloqué ·
`plan` accepte désormais MA-05 · **reste : rien**.

### TF-184 — Alerte J-30
**Objet** un document arrivant à 30 jours de son échéance (horloge de test, `TF-061`)
**SOLL** — `dokument_ablauf` (wichtig) → `dispo:verwaltung`, `ziel:{view:"stamm"}` ;
**une seule** notification, pas une par ouverture d'écran.

### TF-185 — Alerte J-7
**SOLL** — priorité relevée ; toujours **une seule** chaîne, pas un doublon de J-30.

### TF-186 — Jour de l'expiration
**SOLL** — bascule automatique en non planifiable **et** Lohn-Sperre, sans
intervention humaine ; les Schichten **déjà planifiées** au-delà sont signalées.

### TF-187 — Renouvellement
**SOLL** — retour au vert, alerte éteinte, historique des deux versions conservé.

---

## S.3 — Formation (§22)

### TF-188 — MA-06 en formation, tentative de planification
**Profil** EL-01 · **Objet** MA-06, Schulung 17.08 → 21.08.2026, Schicht le 19.08
**SOLL** 1) **blocage** 2) motif « Schulung » nommé 3) `abwesenheiten` montre la
période 4) aucune notification de Schicht 5) `verlauf` note la tentative si l'app
le fait 6) aucune heure.

### TF-189 — Le lendemain de la fin
**Objet** Schicht le **22.08.2026**
**SOLL** — planification **acceptée**. Le blocage s'arrête au dernier jour inclus,
pas un jour de plus.

### TF-190 — Coûts de formation vers Statistik
**Profil** VW-01 · **Action** `schulungen` → saisir le coût de la formation de MA-06
**SOLL** — le coût remonte à `statzuord` en `Ausbildung`, avec un état de Zuordnung
(`Direkt` / `Vorschlag` / `Pauschalisiert` / `Nicht zugeordnet`), **jamais** absorbé
en silence dans une Baustelle.

### TF-191 — Formation et paie
**SOLL** — les heures de formation suivent la règle configurée (payées ? à quel
taux ?) ; le résultat doit être **explicable** ligne à ligne dans `lohnauto`.

---

## S.4 — Congés (§23)

### TF-192 — Demande de congé
**Profil** MA-01 · **Action** `antr` → *Urlaub* → 07.09 → 11.09.2026 → envoyer
**SOLL** 1) statut `eingereicht` 2) `urlaubverw` reçoit la demande 3) VW-01 notifié
4) le solde **n'est pas encore décrémenté** 5) `plan` n'est pas encore bloqué
6) `verlauf` porte le dépôt.

### TF-193 — `in Prüfung`
**Profil** VW-01 · **SOLL** — statut visible des deux côtés ; MA-01 voit que c'est en cours.

### TF-194 — `genehmigt`
**Profil** VW-01 · **SOLL**
1. statut `genehmigt`
2. **planification impossible** sur 07.09 → 11.09 (tester en `plan` : refus)
3. **Lohn informé** — les jours entrent comme congé, pas comme heures travaillées
4. **Mitarbeiter informé**
5. `abwesenheiten` porte la période
6. le compteur de congés de MA-01 est décrémenté de **5 jours** — et `urlaubverw`
   et l'onglet `profil` du MA affichent **le même** chiffre.

### TF-195 — `abgelehnt`
**SOLL** — motif obligatoire, MA informé, **aucun** effet sur le planning ni sur
le compteur.

### TF-196 — Planifier malgré un congé accordé
**Profil** EL-01 · **SOLL** — refus, motif « Urlaub genehmigt ». C'est le contrôle
que §23 exige explicitement.

### TF-197 — Report de congés et date du **31.03**
**Objet** solde reporté de 2025, horloge de test au 30.03.2026 puis 01.04.2026
**SOLL** — au 30.03 le report est encore utilisable ; au 01.04 il est perdu selon la
règle `urlaubverw` (`TF-055`). Le cahier écrit « 30.03 » au §23 et le paramétrage
de l'app dit **31.03** : `SPEC-CONFLICT` à trancher avant de juger.

### TF-198 — Congé et Werksreset
**SOLL** — le **droit** (`anspruch`, `uebertrag`) survit à la sortie d'usine ; la
**consommation** (`genommen`, `gebuchteAntraege`) part avec les Anträge. Contrôlé
au §129.

---

## S.5 — Dossier médical (§24)

Un scénario par profil. **Action** identique : ouvrir `medizinisch`, puis tenter
l'URL directe, puis chercher par `Ctrl+K`.

| ID | Profil | SOLL |
|---|---|---|
| **TF-199** | VW-01 (`verwaltung`) | **autorisé** — et **chaque consultation crée une trace** (DSGVO) |
| **TF-200** | ADMIN-01 (`master`) | autorisé, tracé |
| **TF-201** | MA-01 | **refusé** sur les trois chemins |
| **TF-202** | EL-01 (`einsatzleiter`) | **refusé** |
| **TF-203** | STAT-01 (`statistiker`) | **refusé** |
| **TF-204** | GF-01 (`chefin`) | `DISPO_ALLOW.chefin` **contient** `medizinisch` — le §24 ne la cite pas. `SPEC-CONFLICT` : la GF a-t-elle le droit ? Trancher, puis corriger le code ou la notice. |

### TF-205 — La trace de consultation
**Profil** VW-01 · **Action** ouvrir le dossier médical de MA-05, puis aller dans `verlauf`
**SOLL** — une entrée : auteur, rôle, date, heure, **quel dossier**, action « consultation ».
Cette entrée est **inmodifiable** (§119) et n'est pas visible du Mitarbeiter concerné
sauf si la règle le prévoit — à écrire.
