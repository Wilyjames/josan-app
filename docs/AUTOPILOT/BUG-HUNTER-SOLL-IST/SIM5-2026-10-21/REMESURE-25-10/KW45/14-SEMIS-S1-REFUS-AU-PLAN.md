# 14 · LE SEMIS DE LA KW45, TENTÉ PAR L'ÉCRAN QUI POSE — ET REFUSÉ, AVEC SON MOTIF

Ligne **S1 semis KW45**, branche `sim5-s1-semis-kw45`, 25.10.2026.
Bundle **`index-D4ndsxHK.js`** relevé au début et à la fin de chaque passe.

Ce fichier continue la numérotation du lot `sim5-kw45-deblocage` parce qu'il
répond à la question que son n°13 laissait ouverte, et par **une autre porte,
une autre session et un autre compte** que les siens.

---

## 0. CE QUI CHANGE PAR RAPPORT AU N°13 — ET CE QUI NE CHANGE PAS

Le n°13 concluait : « les cinq sont GESPERRT ; sans `planbar` aucun Einsatz ne
se pose ». C'était **une déduction**, honnête et annoncée comme telle : elle
partait de l'état lu dans la **Verwaltung** (`aufnahme-schirm` rendu ssi
`!planbar`, Funktions-Lage 3/3 GESPERRT) et concluait sur ce que ferait
**l'écran du plan**, qu'elle n'avait pas interrogé.

**L'écran du plan a maintenant été interrogé, et il confirme la déduction.**
Ce n'est donc plus un raisonnement : c'est §0 au complet — l'écran d'abord.

Ce qui ne change pas : **rien n'est semé**, et les deux sorties identifiées par
le n°12 (déposer ~75 pièces / décocher les `Pflicht`) restent hors de portée de
tout lot. Je ne les ai pas prises.

---

## 1. CE QUE J'AI TENTÉ, ET RIEN DE PLUS

La fixture prescrit cinq Einsätze pour la semaine FIN
(`paket/03-FIXTURE-5-MA.json#financial_shifts`) :

| id | salarié | Baustelle | jour | fonction |
|---|---|---|---|---|
| FIN-A-M01 | Alice Muster | Musterstadt A - déroulement nominal | lu. 02.11 | 150 SA |
| FIN-A-M02 | Benoit Muster | Musterstadt A - déroulement nominal | lu. 02.11 | 100 SI |
| FIN-B-M03 | Cem Muster | Musterstadt B - imprévus | ma. 03.11 | 150 SA |
| FIN-B-M04 | Daria Muster | Musterstadt B - imprévus | ma. 03.11 | 100 SI |
| FIN-C-M05 | Elena Beispiel | Musterstadt C - évolution de commande | me. 04.11 | 150 SA |

**La Baustelle, le jour, l'horaire 08:00-16:30 et les postes vides existaient
déjà** (posés au chapitre 6, S027 bis). Le seul geste tenté est donc :
**écrire le nom du salarié dans le champ `GEMELDET ALS` de son poste**, un
champ que l'écran offre vide et qu'il annonce lui-même manquant.

Aucun document déposé. Aucune bascule `Pflicht` touchée. Aucun rôle, aucune
affectation, aucun mois rouvert. Aucune horloge falsifiée.

---

## 2. CE QUE L'ÉCRAN RÉPOND — LE REFUS, EN ENTIER

Preuve : `evidence/semis-kw45-FIN-A-M01/kasten-apres-saisie.png`
(capture cadrée sur `#k2-detail`, aucune personne hors jeu).

> ⛔ **Alice Muster kann nicht eingeplant werden** — Psychologische
> Untersuchung (fehlt), Bahnarzt-Untersuchung (fehlt), Aufenthaltstitel und
> Arbeitserlaubnis (fehlt), Prüfungsschein (fehlt), Prüfungsschein 100 SI
> Sicherungsposten (fehlt), Prüfungsschein 200 HELFER Helfer (fehlt),
> Prüfungsschein 250 BAE Bahnerder (fehlt), Prüfungsschein 275 MO LF Monteur /
> Lokführer (fehlt), Prüfungsschein 300 SAS Schaltantragsteller (fehlt),
> Prüfungsschein 325 BÜP Bahnübergangsposten (fehlt), Prüfungsschein 350 HBÜP
> Hilfs-Bahnübergangsposten (fehlt), Prüfungsschein 375 HIB Hilfsbediener
> (fehlt), Prüfungsschein 400 ATWS BED ATWS-Bediener (fehlt), Prüfungsschein
> 425 WS HFE Weichenschließer / HFE (fehlt)

**Quatorze motifs, tous « (fehlt) ».** C'est `darfEingeplantWerden`
(`src/modules/einsatzsteuerung/logic.js:433`) qui refuse, et **il se nomme** :
ce n'est pas un refus muet, la doctrine X05 est respectée à cette porte.

**Le mot « (fehlt) » date la cause.** La branche qui produit un motif `fehlt`
n'existe QUE sous le régime strict `auch_fehlend`
(`src/modules/verwaltung/logic.js`, `maPlanbar` : `if (dokumentRegel(...) ===
"auch_fehlend")`). Sous le régime STANDARD `nur_abgelaufen`, un document jamais
déposé **ne bloque pas**. Le staging est donc bien sur le régime strict.

---

## 3. CE QUE LE REFUS CORROBORE DU N°12 — SANS QUE JE L'AIE CHERCHÉ

Le n°12 affirmait que la chaîne 13 → 14 fonctionne : la pièce
« Prüfungsschein 150 SA Sakra », déposée puis contrôlée, avait disparu des
motifs de 150 SA.

**Mon bandeau le dit aussi, et par un autre écran : « Prüfungsschein 150 SA
Sakra » n'y figure pas** — alors que ce type EST `Pflicht` (contre-mesure du
§10 ci-dessous, ligne 6 sur 15). Quatorze motifs restent, quinze types sont
`Pflicht` : **15 − 1 déposée = 14.** Le compte tombe juste, sans que j'aie eu
à le chercher — c'est une corroboration indépendante du n°12 bien plus forte
qu'un simple recomptage, parce qu'elle vient d'un écran qui ne compte rien.

---

## 4. ET AUCUNE ÉCRITURE DU PLAN NE PART

Journal des écritures du geste (méthode, chemin, clef, statut — jamais un
corps, jamais un en-tête), `evidence/semis-kw45-FIN-A-M01/geste-*.json` :

- **zéro `plan_woche_schreiben`**, zéro clef portant le nom ;
- uniquement de l'ambiant : `state:eventlog`, `state:eventlog_stand`,
  `state:notifv2`, `plan:praesenz:02.11-08.11.26`, `glocke_senden`.

**Et ces mêmes clefs s'écrivaient déjà pendant la passe de RECONNAISSANCE**,
avant toute frappe de ma part (`evidence/semis-kw45-recon/recon3-*.json`) :
elles ne sont donc pas l'effet de mon geste. C'est ce qui permet de dire sans
réserve : **le semis n'a rien semé.**

---

## 5. CE N'EST PAS LA LATENCE DU TEMPS ④ — MESURÉ, PAS SUPPOSÉ

Le piège est connu et il a déjà fait une victime : l'essai du 23.10
(`evidence/M01-SCHICHT/…v3….json`) avait conclu « écriture non persistante »
après ~2 s, et le temps ④ a dû corriger ce verdict (20 à 135 s).

Ici : **17 relectures PAR RECHARGEMENT, étalées sur 480 s** (14,9 s · 44,1 s ·
73,0 s · 102,2 s · 129,9 s · 159,0 s · 188,4 s · 217,4 s · 246,9 s · 276,4 s ·
305,7 s · 334,8 s · 363,4 s · 392,5 s · 420,9 s · 449,7 s · 478,5 s). Le poste
est relu **vide à chaque fois**. La règle « attends le FAIT, jamais une durée »
est tenue — et elle ne sauve pas ce geste-ci.

---

## 6. LE PIÈGE QUI A FAIT CROIRE À UNE RÉUSSITE LE 23.10

La **NamensWahl propose « Alice Muster »** et **accepte le choix localement** :
le champ se relit « Alice Muster » juste après le clic. Le verrou est **en aval
du choix**, pas dans la liste. Un script qui s'arrête à « la valeur est dans le
champ » conclut donc à un succès qui n'existe pas. C'est exactement ce qui
s'est passé le 23.10.

Relevé au passage, non expliqué et laissé NOMMÉ : la ligne de Benoit Muster
dans la liste porte la mention **« noch nicht eingeordnet »**, que celle
d'Alice ne porte pas. Je ne sais pas ce qu'elle recouvre et je ne le devine
pas.

---

## 7. CE QUE LA GRILLE DIT D'ELLE-MÊME

`evidence/semis-kw45-recon/kw45-grille.png` (aucune personne à l'écran) :

- en-tête : **KW 45 · 02.11-08.11.26** ;
- bandeau : **« 0:00 h geplant · Lohn ≈ 0,00 € »**, **« 0/0 bestätigt · 0:00 h »** ;
- trois Kompass **« Schicht unvollständig »** sur Musterstadt A, B et C au
  **2026-11-02**.

La semaine FIN existe, elle est vide de toute personne, et l'app le dit.

---

## 8. UN BLANC SECOND, NOMMÉ ET NON TRANCHÉ

En étendant la mesure aux quatre autres Einsätze prescrits, les Kästen de
**Musterstadt B (mardi)** et **Musterstadt C (mercredi)** se sont ouverts
**sans aucune ligne de poste** (`k2-funktion` : liste vide) — alors que
Musterstadt A (lundi) en porte deux. FIN-B-M03, FIN-B-M04 et FIN-C-M05 n'ont
donc pas pu être tentés : il n'y avait pas de poste à remplir.

**Je ne le donne PAS comme établi.** Les trois lectures se sont enchaînées dans
la même page, et je n'ai pas prouvé que `#k2-detail` montrait bien la carte que
je venais de cliquer et non la précédente. C'est un **blanc à rejouer sur page
fraîche**, pas un constat. Il ne change rien à la conclusion : le verrou est
démontré sur FIN-A-M01, et il vaut pour les cinq par construction (un type
`Pflicht` ferme toutes les fonctions de tout le monde).

---

## 9. CE QUE JE NE FAIS PAS, ET POURQUOI

- **Je ne dépose pas les ~75 pièces.** La source prescrit *un* Prüfungsschein
  par fonction (p. 8-9), pas treize par personne. Les déposer pour qu'une
  mesure passe, c'est fabriquer la donnée qui fabrique le verdict.
- **Je ne décoche aucun `Pflicht`.** C'est une configuration du monde.
- **Je ne joue pas l'A/B.** `lohn_sonderfall_gesetzt` et
  `lohn_sonderfall_aufgehoben` appartiennent à S2. Je lui rends le monde tel
  qu'il est — et ici, tel qu'il refuse.

**Verdict : `BLOCKED_ENV`, cause nommée et prouvée à l'écran** — le semis
prescrit ne peut pas être posé tant que le régime documentaire du staging reste
`auch_fehlend` avec quinze types `Pflicht`. Ce n'est pas un défaut de Josan :
l'app applique fidèlement un réglage, et elle dit son motif en toutes lettres.


---

## 10. CONTRE-MESURE DU COMPTE DES `Pflicht` — le n°12 se reproduit au type près

Demandée par la coordination. Même instrument que le n°12
(`kw45-temps8-pflicht.mjs`, recopié sous
`kw45-semis-pflicht-contremesure-25-10.mjs` pour ne pas écraser son dossier),
rejoué par une autre session, sous `p-rolle-verwaltung`, en lecture seule.
Preuve : `evidence/semis-kw45-pflicht-contre-mesure/`.

L'écran n'a pas besoin d'être interprété : la colonne s'intitule elle-même
**« PFLICHT (SPERRT ALLES) »** (capture `A-dokumenttypen.png`), et chaque
bascule porte son `aria-pressed`.

**24 types au registre, 15 cochés `Pflicht`, 9 non-`Pflicht`** — dont 8 sans
restriction de fonction, et un seul restreint (« SIM5 — Pièce de jeu (exercice
S010) ⚙ Voraussetzung für 100 SI »). **Les chiffres du n°12 se reproduisent
exactement.**

Les quinze, dans l'ordre du registre :

| # | type |
|---|---|
| 1 | 🔒 Psychologische Untersuchung |
| 2 | 🔒 Bahnarzt-Untersuchung |
| 3 | 📄 Aufenthaltstitel und Arbeitserlaubnis |
| 4 | 📄 Prüfungsschein |
| 5 | 📄 Prüfungsschein 100 SI Sicherungsposten |
| 6 | 📄 Prüfungsschein 150 SA Sakra |
| 7 | 📄 Prüfungsschein 200 HELFER Helfer |
| 8 | 📄 Prüfungsschein 250 BAE Bahnerder |
| 9 | 📄 Prüfungsschein 275 MO LF Monteur / Lokführer |
| 10 | 📄 Prüfungsschein 300 SAS Schaltantragsteller |
| 11 | 📄 Prüfungsschein 325 BÜP Bahnübergangsposten |
| 12 | 📄 Prüfungsschein 350 HBÜP Hilfs-Bahnübergangsposten |
| 13 | 📄 Prüfungsschein 375 HIB Hilfsbediener |
| 14 | 📄 Prüfungsschein 400 ATWS BED ATWS-Bediener |
| 15 | 📄 Prüfungsschein 425 WS HFE Weichenschließer / HFE |

**Une correction de détail au n°12, et elle ne change pas sa conclusion :** il
écrit « les TREIZE Prüfungsscheine du catalogue sont Pflicht ». J'en compte
**douze** (lignes 4 à 15). Les trois premiers `Pflicht` ne sont pas des
Prüfungsscheine. Le fait que le n°12 établissait — *chaque* Prüfungsschein du
catalogue est `Pflicht`, donc chacun ferme toutes les fonctions de tout le
monde — tient entièrement ; seul le nombre bouge d'une unité.

Contrôle de non-écriture : 23 écritures spontanées de l'app, **aucune** sur
`state:verwaltung`, aucune bascule cliquée.

---

## 11. LE VERROU N'EST PAS CELUI DES CINQ — IL TIENT TOUTE LA MAISON

Trouvé en relisant les preuves d'une autre ligne, et c'est le relevé le plus
ancien de cette affaire : `evidence/S029-S030-sans-nom/*.json`, **22.10 à
12 h 16**, l'assistant de planification affiche

> **⛔ Gesperrt: 110 · Dokument 110**

**Cent dix personnes bloquées, les cent dix pour cause de documents** — le
registre entier du staging, pas les cinq du jeu. Et le détail d'une personne
hors jeu y porte **la même liste de « (fehlt) »** que celle qu'Alice reçoit
aujourd'hui, avec « Prüfungsschein 150 SA Sakra (fehlt) » encore présent (elle,
ne l'a pas) et « 200 ARB Arbeiter » au lieu de « 200 HELFER » — le nom d'avant
la clause 552, ce qui date le relevé tout seul.

Trois conséquences :

1. **Le verrou préexiste de trois jours au n°12** et il a été vu par une ligne
   qui ne le cherchait pas. Ce n'est pas un effet du travail de la campagne sur
   les cinq.
2. **Ce n'est pas une affaire de « semis incomplet »** : aucun semis ne
   déboucherait, puisque personne dans la base n'est `planbar`.
3. **La question est bien de SOLL, et elle est plus large que SIM5.**

### ⟶ CORRECTION, 25.10 — « soit voulu, soit un reste de configuration » est TRANCHÉ : c'est VOULU

J'avais laissé l'alternative ouverte. La coordination m'a donné deux
références de source ; **je les ai vérifiées moi-même avant de les reprendre**,
et elles tiennent toutes les deux :

- **`src/modules/verwaltung/repository.js:1618`**, en toutes lettres :
  « Sous le régime strict (`auch_fehlend`, **celui du monde VT2609** et de
  toute maison qui l'a choisi) ». Le régime strict n'est donc pas un accident :
  c'est celui de ce monde, et le réglage a été construit exprès (décision
  maison du 24.07, en-tête de `logic.js:245-262`, qui prévient lui-même que
  « le passage au régime strict peut bloquer beaucoup de monde d'un coup :
  c'est une décision d'exploitation, prise sciemment dans les réglages »).
- **`src/modules/koordination/logic.js:1786`**, mesure **en production du
  22.08** : « des 69 bloqués, **68 n'ont AUCUN document au dossier** (« fehlt »)
  et le dernier n'en a qu'un, valable, dont le contrôle a été retiré. **Pas un
  seul document périmé dans toute la maison.** »

**Mon 110/110 du staging n'est donc pas une anomalie de SIM5** : c'est le même
phénomène, deux mois plus tôt, sur le vrai parc. Ce que je prenais pour la
signature d'une configuration oubliée est la signature **normale** de ce
régime dans cette maison.

**Et cela corrige une prémisse des consignes elles-mêmes.** `CONSIGNES-SIM5.md`
§0 bis (22.10, 14 h 30) écrit que le staging sur `auch_fehlend` est « **un
reste de campagne antérieure, comme l'octobre clos** », et c'est sur cette
lecture que reposait la décision d'y remettre `nur_abgelaufen`. La source dit
autre chose : c'est le régime du monde VT2609, et la production le portait
aussi en août. **La prémisse « reste de campagne » ne tient pas** — ce qui ne
tranche pas la décision, mais la déplace : basculer le régime ne serait pas
« remettre le standard », ce serait **désarmer une garde** (« sans preuve
d'habilitation, personne ne monte sur la voie ») à l'échelle du monde.

Ce qui ne change pas : **ce n'est toujours pas à un lot de trancher**, et
toujours pas à moi.

⚠ Un point que je ne surinterprète pas : ces deux sources établissent que le
régime strict est **un choix assumé de cette maison**. Elles ne prouvent pas,
à elles seules, que la valeur présente **sur le staging aujourd'hui** ait été
posée sciemment pour SIM5. Elles déplacent fortement la balance ; elles ne la
ferment pas.

---

## 12. LA VÉRIFICATION DEMANDÉE : `/lohnmonat` → Mitarbeiter-Verlauf → NOVEMBRE 2026

Faite **après** la tentative de semis, sous `p-rolle-master`, lecture seule.
Preuve : `evidence/semis-kw45-lohnmonat/` (relevé + capture cadrée sur la seule
section de détail).

Le mois a été atteint par le pas `›` du bandeau `.mp` (App.jsx:16695) —
`Oktober 2026` → **un pas** → `November 2026`, le `aria-label` du bouton
annonçant « November 2026 » avant le clic. Le salarié a été choisi par la
JosanWahl `.w-name`, choix relu à chaque fois (`art: "hauswahl"`, texte exact).

| salarié | mois lu | « keine Einsätze » | lignes d'Einsatz | boutons `lohn-monat-sonderfall` |
|---|---|---|---|---|
| Alice Muster | November 2026 | oui | 0 | **0** |
| Benoit Muster | November 2026 | oui | 0 | **0** |
| Cem Muster | November 2026 | oui | 0 | **0** |
| Daria Muster | November 2026 | oui | 0 | **0** |
| Elena Beispiel | November 2026 | oui | 0 | **0** |

**Le bouton n'est pas là, et c'est normal :** il se rend par LIGNE d'Einsatz
(`App.jsx:16930`), et il n'y a aucune ligne. Le `MINDEST_PFLICHT_AB` du
22.10.2026 n'est même pas atteint comme condition — on s'arrête avant, faute
d'Einsatz.

**Mesuré deux fois, à 14:04:05Z et 14:04:57Z, résultats identiques.** Cela
reproduit, sous un autre compte et après ma tentative de semis, exactement ce
que S2 rapportait. Ses deux codes `lohn_sonderfall_gesetzt` et
`lohn_sonderfall_aufgehoben` restent donc `BLOCKED_ENV` — avec, désormais, une
cause mesurée à l'écran de bout en bout plutôt que déduite.

**⚠ Correction d'une passe à moi.** Un premier relevé de cet écran, à 13:58Z,
appelait `waehlen(page, "select", …)` : l'écran n'a **aucun `<select>` natif**
et le mois n'est pas une JosanWahl du tout. Les deux choix ont échoué en
silence, l'écran est resté sur **Oktober 2026** et sur un salarié hors jeu, et
j'ai failli lire « 0 bouton » comme un résultat de novembre. Le relevé fautif a
été **supprimé** (il portait en plus un nom hors jeu dans sa capture, §7) et la
mesure refaite. Je le note parce que la même erreur guette toute ligne qui
mesure cet écran : **ici, `waehlen` veut `.w-name`, et le mois se change au
bouton `›`.**

---

## 12 bis. LES CINQ, UN PAR UN — le trou que j'avais reconnu est fermé

La coordination demandait le `GESPERRT` **de chacun des cinq**, et je n'avais
mesuré nominativement qu'Alice. Fermé ici, en lecture seule sous
`p-rolle-verwaltung`, par la matrice **« 📊 ÜBERSICHT — ALLE MITARBEITER ×
DOKUMENTTYPEN »** de `/dokumente` : une ligne par personne, une colonne par
type. On y lit les cinq **sans sélectionner personne et sans rien ouvrir**.
Preuve : `evidence/semis-kw45-serrure-les-cinq/uebersicht-…14-14-59….json`
(et son `LISEZ-MOI.md`, qui dit lequel des trois relevés fait foi).

**125 Mitarbeiter au registre.** Les cinq y sont, et **tous les cinq portent
`GESPERRT` dans leur propre ligne** :

| salarié | état | documents détenus sur 24 types |
|---|---|---|
| Alice Muster | **GESPERRT** | **1** — `Prüfungsschein 150 SA Sakra`, ✓ valable au 02.11.27 |
| Benoit Muster | **GESPERRT** | **0** |
| Cem Muster | **GESPERRT** | **0** |
| Daria Muster | **GESPERRT** | **0** |
| Elena Beispiel | **GESPERRT** | **0** |

**Et l'arithmétique se referme une troisième fois.** Alice détient exactement
une pièce, et c'est celle que le n°12 avait déposée ; 15 types `Pflicht` − 1
détenue = **14 motifs**, le compte exact de son bandeau de refus. Les quatre
autres ne détiennent rien : leur refus porterait les quinze.

Contrôle de non-écriture : **zéro** écriture sur `state:verwaltung`.

**⚠ Et une erreur à moi que j'ai rattrapée avant de la rendre, parce qu'elle
aurait été grave.** Ma première lecture de cette matrice comparait le nom par
`===` à la première cellule. Or cette cellule vaut `👤 <nom> GESPERRT`, jamais
le nom nu : elle a donc rendu `les_cinq_absents: [les cinq]`, ce qui se lit
« les cinq salariés du jeu ne sont pas au registre » — une affirmation fausse
et alarmante. Je l'ai vérifiée avant de l'écrire (les cinq noms sont bien dans
la page, cinq lignes portent « Muster »/« Beispiel ») et le relevé fautif est
marqué nul dans son dossier. **Une absence fabriquée par un sélecteur
ressemble exactement à un fait.**

Reste non mesuré, et je ne le comble pas : **`verwaltung.aufnahme-schirm`**,
que le n°12 cite comme témoin de `!planbar`. Je n'ai pas ouvert cet écran-là.
Le `GESPERRT` des cinq est maintenant établi par un autre chemin, donc ce
témoin n'est plus nécessaire à la conclusion — mais il reste à moi de dire que
je ne l'ai pas vu.

---

## 13. CE QUE JE RENDS, EN UNE PHRASE

**Le semis prescrit de la KW45 ne peut pas être posé, et ce n'est pas un défaut
de Josan :** l'application refuse correctement, elle nomme ses quatorze motifs,
elle n'écrit rien, et le réglage qui la fait refuser bloque 110 personnes sur
110 depuis au moins le 22.10. Le bouton `lohn-monat-sonderfall` est absent pour
les cinq en novembre 2026, par absence d'Einsatz. **Je m'arrête là** : les deux
sorties connues n'appartiennent à aucun lot, et je n'en cherche pas de
troisième.
