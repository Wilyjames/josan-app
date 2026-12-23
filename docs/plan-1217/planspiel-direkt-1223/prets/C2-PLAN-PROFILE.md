# C2-PLAN-PROFILE (ligne 11)

PRÊT · dernières corrections avant h96 · c2/direkt-profile-1223 @ f60e178c1ef4054a1a1306530d6fac8320a1ce12 (remplace 56bbc6ed1c3)

Rejoué avec h96 @ f0f9ce72ec4 + K9 (`gleiche-zahl.mjs --fg`, 71 Teile sur 71), sans puis avec ce lot :
1. **Schichten ohne Fahrt** : le Profil dit 3 (26 avant), comme la maison. L'Einsatzleitung dit 4 : pas à moi.
2. **Nicht besetzt** : le Profil dit 1 Schicht (2 avant) : celle du vendredi à qui il manque un Posten ; l'annulée ne compte plus. La gare de la STUNDE dit 0 à cette heure : elle ne voit pas ce Posten → C2-PLAN-STUNDE.
3. **Z_profil** = `{ liste, ich }`. Profil inconnu : erreur, testé. Le Mitarbeiter n'est pas dans `ich.js` : erreur aussi.
4. **Noms des Abläufe** : `klarName` (heute/worte.js) sur les noms et les pas du catalogue et des 53 modèles. Plus aucun « sichtbar_ab » ni identifiant dans ABLAEUFE (cherché sur le banc). Les dossiers en cours ne passent pas par là.

Tests : 95 verts en UTC et à Berlin (`planspielFassung`, quatre fichiers de `profile/`). Suite `planspiel1215`, Berlin : les 5 mêmes rouges qu'avant, aucun nouveau.
Le lot réunit aussi c2/direkt-ablaeufe-1223 @ c03536e548e (qui enlève l'attente de 15 s d'`ablaufBild`, pas encore dans h96) et c4/direkt-k12-1223 @ db8f1567a07. Fusion avec h96 : aucun conflit.
Z_profil joué sur de vrais cas du banc : 15 profils ont un premier cas ; Lohn et Sakra n'en ont pas, comme prévu.
Pas prouvé : navigateur, données réelles.

---

# Première livraison (56bbc6ed1c3)

PRÊT · Teile `funk`, `netzv`, `files`, `profilstand`, `profil`, Bauer `profil` · c2/direkt-profile-1223 @ 56bbc6ed1c3feff0a3a33da631f93ffbb13405fb · égalité 6/6 hors écarts voulus (FUNK, NETZV, SJE, SJEF, PSTAND : 0 écart ; PROFILE : 12 valeurs, toutes voulues) · funk 0,2 s, netzv 0,35 s, files 0,02 s, profilstand 2 s, profil 0,2 s (46 requêtes)

- Base 339836e4ede. 22 tests verts dans `planspielFassung/direkt`, UTC et Berlin. Suite Planspiel, Berlin : 4 855 verts, 5 rouges, tous déjà rouges sans mon lot (3 sur h94, 2 sur la base nue : `wenn-eins-hand` et `inventar`). Joué avant le dernier commit, qui ne touche que `teile/profil.js` ; `direkt/` et l'égalité ont été refaits après.
- Livrent : FUNK, PROFILKONTEN ; NETZV ; FILES ; SJE, SJEF, APPS, PSTAND, PM ; PROFIL15, PROFILE ; Z_profil. PM et FUNK ne sont livrés qu'une fois : pas besoin de FUNK12 ni PM4.
- Attendent : `graph`, `bau`, `quellen` ; MOTM et NAMEN sont facultatifs (`gern`, dans le socle de c2/direkt-rest). Z_profil attend FAELLE.
- **FILES sans se connecter 15 fois, sans migration ni droit nouveau** : la liste de la session, plus `zwilling_buero_offen_lesen` et `zwilling_katalog_lesen`. Hors direction, la liste des autres profils dit « für dein Profil nicht sichtbar ».
- **Premier cas d'un profil** (`profile/ersterFall.js`) : il en répond ; rouge ; à faire aujourd'hui ou demain ; le plus d'heures ; l'échéance la plus proche. Paie : aucun. Sakra : la page ajoute elle-même des cas à sa liste ; sans cas adressé, Z_profil dit null et la page prend le premier de cette liste.

## Écarts voulus
1. Un cas que la paie reçoit aussi et qui n'est pas adressé à la session n'est pas rendu : 4 sur 20 cas inventés et leurs suites (Administrator 2, Lohn 1, Verwaltung 1). `FILES[p].hinweis` le dit.
2. Un pas d'Ablauf non adressé à la session porte le titre du catalogue, pas celui du pas (9 dans le banc) ; `FILES[p].ohneInhalt` les compte. L'égalité ci-dessus est mesurée une fois 1 et 2 mis à part des deux côtés.
3. Un pas d'Ablauf compte pour 1 cas ; le script ajoutait le nombre de pas (« Schritt 2 von 4 » comptait 4).
4. Unterkunft : « 3 Entscheidungen » et « 122 Kandidaten » étaient écrits à la main. Lu maintenant : décisions de la semaine, et ce qui reste ouvert dans la maison.
5. Semaine et Engpass viennent des données ; « 1 Fall » au singulier ; fonctions pas lues ou jour sans travail : dit, plus « 0 von 17 ».

## Aussi dans ce lot (code de l'app)
`profile/schirme.js` : Unterkunft, Fahrt, Akte, Führerschein et Rückgabe disaient « erreicht » sur une liste muette ; ils disent « noch nicht geprüft » tant que leur écran n'est pas lu en entier. Test ajouté.

## Pas prouvé
Dans le navigateur ; Z_profil avec de vrais FAELLE (pas encore calculables sur la réunion) ; sur une copie des données réelles.

## Vu en réunissant 30 branches (02:05)
Aucun conflit de fusion. Avec AS, NAMEN et MOTM pris aux scripts d'origine, mes Teile tournent sur `graph`, `bau` et `sakra` des autres fenêtres.
- **R2, passage complet (3 passages, modules chargés, Node, sans réseau, 13 à 15 Teile encore sans entrée)** : 30 s. Les plus lents : `ablaufBild` 15 s, `bau` 5 à 7 s, `szenen` 2 à 3 s ; puis `profilstand` 2 s.
  - `ablaufBild` ne calcule pas 15 s : `leserAufruf` (lib/vernetzung/leserRpc.js) attend jusqu'à 15 s que la coque de l'app nomme le compte, et elle n'est pas là dans le banc. À vérifier dans l'app : si la page s'ouvre avant la coque, tout le passage attend 15 s.
  - Écran figé (`stau`) : `bau` 1,1 à 1,7 s, `quellen` 0,8 à 1 s, `szenen` 0,5 à 0,9 s, `einst_katalog` 0,7 s, `einst_wirkung` 0,5 s, `profilstand` 0,2 s. Le but est moins de 0,1 s.
- `rechte.test.js` est rouge sur la réunion : `bau` nomme la table `lohn_konfig` (C2-PLAN-BILD).
- Personne ne livre encore : AS, NAMEN, MOTM, WERTE, MOTORENZ, KENN, D1. `faelle_werkzeug` a besoin de la fonction serveur `planspiel_fassung_fakten`.

FINI · ligne 11 et Réserve R2.
