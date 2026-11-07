# Rendu volet « notif-pdf » (m8, L-D7, PDF Büro et Verlauf)

Worktree /home/user/lo-no, branche lohn-ouverts-no, base e9e700e1f. Toutes les données sont inventées. TZ=Europe/Berlin.

## 1. m8 : les cloches Lohn vont au profil Lohn et au master, plus à la chefin

**Où se fait le routage.** Il se fait côté client. L'émetteur choisit l'adresse. Ensuite, `passtZuWho` (notifications/logic.js:131, règle n°59 : le master voit tout `dispo:<x>`) et `glocke_empfaenger` côté serveur livrent l'avis. La dernière définition de `glocke_empfaenger` est 20261029180800_r35, l.67. Pour `dispo:lohn`, elle livre aux porteurs du profil lohn et au master. Aucune migration n'écrit de cloche `dispo:chefin` (vérifié par grep). **Aucune migration n'est donc nécessaire**, et le fichier 20261107190000 n'a pas été créé.

**Fichiers modifiés** (le nombre de lignes de chaque fichier est inchangé) :
- `src/modules/abschluss/repository.js:79` : nouvelle constante `LOHN_GLOCKE = ["dispo:lohn"]`. Les lignes `:273` (clôture) et `:379` (réouverture) bouclent maintenant sur `LOHN_GLOCKE`.
- `src/modules/lohn/klaerung.js:406` : l'avis « Alle Lohn-Klärungen erledigt » part vers `dispo:lohn` au lieu de `dispo:chefin`.
- `src/modules/lohn/repository.js:778, 896, 938` : cloches VMA-Regel, Kondition gesetzt et Kondition zurückgenommen. La liste `["chefin","lohn"]` devient `["lohn"]`.
- `src/modules/abschluss/components/MonatsAbschluss.jsx:234` : le texte du dialogue de réouverture dit « … die Lohnbuchhaltung wird benachrichtigt ».
- `src/modules/abschluss/dialogTexte.js` : commentaire 17-M2 mis à jour.

**Bancs.**
- `src/modules/lohn/__tests__/audit/lohn-ouverts-m8-glocke-lohn.test.js` : il était rouge sur 5 cas, il est vert. Après la clôture et après la réouverture, on calcule qui reçoit l'avis avec `wirdGeliefert`. Résultat : `["lohn","master"]`. La chefin, l'einsatzleiter, le profil kraftstoff et le MA ne le reçoivent pas. Le banc lit aussi le source de klaerung.js et de lohn/repository.js.
- `lohn-ouverts-m8-glocke-lohn-pglite.test.js` : il est vert dès le départ (témoin). Il joue toutes les migrations dans PGlite et vérifie que `glocke_empfaenger('dispo:lohn')` = {lohn, master}, sans chefin, einsatzleiter, kraftstoff ni MA.
- **Mutant tué** : `LOHN_GLOCKE = ["dispo:chefin","dispo:lohn"]` donne 3 rouges.

**Bancs qui figeaient l'ancienne règle (la chefin recevait l'avis), mis à jour selon la décision du propriétaire :**
- agenten-phase2-…-10-glocke (cas ① et ④)
- agenten-phase3-…-29 (cas ④ : 3 ids, la cloche Büro reste chez la chefin, voir le point ouvert ci-dessous)
- k3-17-abschluss-dialoge-ehrlich
- vt-lns-lohn-abschluss
- vt10f-abschluss
- vt-lns-lohn-klaerung-freigabe
- agenten-szenario-S12 (l'avis « Monat frei » se repère maintenant par son id `lohnklaerung-monat-frei:` et doit partir vers `dispo:lohn`)
- agenten-e36
- agenten-lns-005 (une seule cloche par geste)

**OUVERT, hors volet : `src/modules/lohn/buero.js:815` et `:866`.** La clôture et la réouverture du mois Büro bouclent encore sur `["dispo:chefin", "dispo:lohn"]`. Correctif à poser par l'agent qui tient buero.js :
- remplacer la liste par `["dispo:lohn"]` (ou importer `LOHN_GLOCKE` depuis abschluss/repository.js, après avoir vérifié qu'aucun cycle d'import n'apparaît) ;
- puis retirer le `.skip` du dernier cas de lohn-ouverts-m8-glocke-lohn.test.js ;
- et dans agenten-phase3-…-29 ④, enlever les deux ids `buero-monat-geschlossen:…:dispo:chefin` (`toBe(2)`).

**Laissés tels quels, à trancher par le propriétaire.** Ce sont des circuits où le destinataire doit agir, pas des avis de paie :
- `legacy/App.jsx:19743-19745` : les Anträge Urlaub et Vorschuss partent vers verwaltung, lohn, teamleiter et chefin. C'est le domaine Anträge, et quelqu'un doit décider.
- `klaerung.js:553, :726` : `dispo:einsatzleiter`, la question posée à l'EL.
- `kraftstoff/repository.js:1897, 1965, 2018` : `dispo:kraftstoff`, qui est l'auteur du Lohnabzug. L'avis vers `dispo:lohn` (:1836) est déjà correct.

**Voisins verts** : src/modules/abschluss, src/modules/lohn/__tests__ (379 fichiers, 3 713 tests au 1er passage, puis les 14 rouges attendus corrigés), src/modules/notifications, vt-lns/lohn, vt10f, lauf4/m4, agenten-axe-r06, src/__tests__/anrufen. src/__tests__/droits-fuites n'existe pas sur cette base.

## 2. L-D7 : NON CONFORME sur cette base. Banc rouge, puis correctif

L'audit disait : « clés de suivi sans € par personne ». C'était vrai le 30.10 (20261031138200 rangeait `state:lohnfreigabe` parmi les clés qui « restent telles quelles »). Ce n'est plus vrai depuis **L-M8** (paie-reelle, fusionné dans la base) : `lohnRepository.freigeben` (repository.js:603) écrit désormais `brutto`, le Brutto libéré **par personne**, dans chaque Freigabe. L'EL (lohn.select sans lohn.betraege_lesen) le lisait en entier. Il le lisait aussi dans la table miroir `lohn_kv_eintraege`, ouverte par `app_state_lesbar`.

**Banc** `lohn-ouverts-ld7-el-freigabe-ohne-betrag-pglite.test.js`. La Freigabe est produite par la vraie porte, posée dans PGlite avec le miroir allumé, puis lue sous chaque profil.
- Avant le correctif : 3 rouges (EL sur app_state, EL sur le miroir, liste du client).
- Après : 7 verts. L'EL lit toujours « freigegeben » mais plus le Brutto. Lohn, chefin et master lisent la Freigabe entière.

**Correctif :**
- Nouvelle migration `supabase/migrations/20261107190100_lohn_ouverts_ld7_freigabe_ohne_betrag.sql`, jouée seulement dans PGlite. Elle ajoute une spec `app_state_eigen_spec` (lecture avec lohn.select, `["*","brutto"]` retiré sans lohn.betraege_lesen) et une ligne dans la lesematrix (lohn.betraege_lesen, active). C'est la même forme que pour buerokonfig.
- `src/lib/kvEigen.js` : ajout de `state:lohnfreigabe` dans `EIGEN_SCHLUESSEL`.
- `src/lib/__tests__/w4-kv-eigen-adapter.test.js` ⑥ : la migration est ajoutée à la liste qui doit être égale à celle du client.
- Aucune ligne de role_permissions ne change.
- **Mutant tué** : chemin `["*","betrag"]` au lieu de `brutto` donne 1 rouge.
- Voisins verts : qcm/los-r1b-c3, umzug kern-eigen, u6 et u8 eigen, k4-teil-abgelehnt.

**Les autres clés de suivi n'ont pas changé.** La relecture du code ne trouve aucun champ en € dans lohnsonderfall, lohnklaerung, nachweis, azkkorrektur, azkeinstellungen et lohnexporte (cette dernière ne contient que des sommes de contrôle et des noms de fichiers).

## 3. PDF Büro et Verlauf-PDF : rendus, relus, conformes

Banc `lohn-ouverts-pdf-buero-verlauf-gleich-lohn.test.js` : 12 verts. Les PDF sont rendus en node avec jsPDF, puis relus avec `pdftotext -layout`.

**PDF Büro** (`bueroNachweisPdfDok`, le document `n` construit comme `NachweisTab#nBuero`). Ce PDF n'imprime **aucun euro**, seulement des heures. On compare donc ses heures à celles que la paie paie, calculées par `bueroAbwesenheitDazu(bueroLohnMonat(...), …, bueroKategorienJeMa(...))`.

- **Stundenlohn, Teilzeit 80**, 20 €/h, 20 h par semaine :
  - le code 999 donne 12 h = `paie.stunden` (le jour non validé est exclu des deux côtés) ;
  - Urlaub 8 h et Krank 4 h, au Soll/Tag : leur somme, 12 h, = `paie.abwesenheit.stunden`, et chacune correspond à sa ligne de `je` ;
  - (12 + 12) × 20 = 480 € = `paie.betrag` ;
  - aucun « 480,00 » ni « € » dans le PDF.
- **Fixgehalt 1 600 €** :
  - le code 999 donne 12 h = `paie.stunden` ;
  - la paie donne 1 600 € sans absence ajoutée, et le PDF n'imprime aucun montant.
- **Verlauf-PDF chantier** (`nachweisReihe`, puis `verlaufSeiten` et `zeichneSeite`, comme LohnBereich.jsx:1737). Mêmes données que le témoin reste2, sur 2 mois (septembre et octobre). On obtient 2 pages. Sur chaque page, les chiffres suivants sont égaux à `berechneLohnMonat` du mois :
  - Grundlohn (heures, taux, €) ;
  - ÜZ, NZ, SZ et FZ (heures et €) ;
  - Std. + Zulagen = Brutto ;
  - VMA ;
  - Gesamt = Brutto + VMA.

  La chaîne AZK de la série ne déplace aucun chiffre.
- **Mutant tué** : +1 h par ligne Büro dans `bueroNachweisModell` donne 3 rouges.

**ÉCART D'HEURES (décrit, pas corrigé ici, figé par un banc témoin vert) : Krank pendant la Wartezeit.**
- Le cas : Eintritt le 01.10, Krank le 19.10. La paie Büro ne paie pas ce jour (EFZG §3 Abs. 3) et le documente dans `abwesenheit.wartezeit = {tage:["2026-10-19"], stunden:4}`, pour un total de 400 €.
- Le PDF Büro imprime pourtant « Krank 4,00 » comme une absence ordinaire. Il affiche ainsi 12 h d'absence pour 8 h payées.
- Aucun euro n'est faux sur le document, mais rien n'y signale que ce jour n'est pas payé.
- La cause est dans `nachweis.js#kategorienAusDaten`, qui ignore la Wartezeit. Ce fichier est interdit à ce volet.
- Correctif proposé, à trancher par le propriétaire :
  - soit `kategorienAusDaten` marque le jour `wartezeit:true` (avec la même règle que `bueroKrankInWartezeit`) et `bueroNachweisModell` le compte à part, par exemple « Krank (Wartezeit) » ;
  - soit on le retire des heures Krank du document Büro.

## Commits
Voir l'en-tête de la branche lohn-ouverts-no (commit local, non poussé).
