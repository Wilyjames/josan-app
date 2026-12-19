# Que voit un compte Mitarbeiter dans le Planspiel ? — C2-SICHT-MA-PLANSPIEL (lot F52, compte 2)

Écrit le 19.12.2026. La base relue est `origin/reprise/pose-1218-n-essai` @ `fb80c7f245` : c'est la seule pose qui contient `lesen/liste.js`, apporté par le lot P, `reprise/p-liste-1218`.
Branche : `reprise/c2-sicht-ma-planspiel-1219`.

J'ai appliqué la méthode F43 (`reprise/c2-relecture-planspiel-1219`) : pour chaque cas, un banc `it.fails` qui reste vert tant que le bug existe, et une version rouge avec `C2_ROUGE=1`.

Périmètre (lecture seule, zone interdite) : tous les fichiers de `src/modules/planspiel1215/lesen/innen/**` (les domaines, `profil/**`, `ansicht/**`, `_innen.js`, `_schichten.js`, `kw.js`) et `lesen/liste.js`.

Aucun fichier de paie n'a été ouvert. `profil/buchhaltung.js` est l'intérieur du profil « lohn » : je l'ai cité, pas exécuté.

Monde piégé :
- m1 « Anna Selbst » : le compte MA ;
- m2 « Bruno Fremd » : un collègue malade (« Krankheit », Dresden) ;
- m3 « Anna Selbst » : un homonyme de m1 ;
- des montants, un dossier en cours « Krankmeldung bestätigen » pour m2, et un fil de chat privé entre deux autres personnes.

Bancs :
- `src/__tests__/c2-sicht-ma/sicht-ma-planspiel.test.js` : 4 fuites (P1, L1a, L1b, B1) et 2 cas sains ;
- `src/__tests__/c2-sicht-ma/sicht-ma-innen.test.js` : les 9 lecteurs de domaine (M1 à M9). Ce fichier est identique à celui de `reprise/c2-sicht-ma-1219`, et le rapport détaillé est `SICHT-MA.md`.

## Bugs CONFIRMÉS (nouveaux)

Tous sont **latents** : aujourd'hui, un compte Mitarbeiter n'ouvre pas le Planspiel (`ansichtenVon("mitarbeiter") = []`, `host/innen.js` passe `selbst: null`). Le contrat de ces lecteurs est faux quand même.

| # | Fichier:ligne | Ce qu'un compte MA reçoit | Gravité | Banc (cas) | Correctif proposé (compte 1) |
|---|---|---|---|---|---|
| P1 | `innen/profil/kern.js:89` (`darfProfilInnen` : `b === z`), `:196` (`laufend = D.dran.filter(e.profil === p)`) | Le compte MA a le droit d'ouvrir l'intérieur du profil « mitarbeiter ». Il y lit **tous** les dossiers en cours dont un pas est porté par ce profil, c'est-à-dire ceux de toute l'équipe. Exemple : `arbeit` = « **Krankmeldung bestätigen** », frist 17.12, pour la kette du collègue m2. Le motif passe par le nom de l'Ablauf, et `zahlen.laufend` est un compteur d'équipe. | **haute** (latente) | `constat P1` + `attendu P1` | Pour `betrachter === "mitarbeiter"` : ne garder que les ketten dont `kontext.ma === selbst` (l'option `selbst` est à ajouter au contrat). Masquer les Abläufe d'absence par la règle de `zentrale.js` (`/abwesen\|krank\|urlaub\|arbeitsunf\|\bAU\b/i` → « Abwesenheit », sans pas ni modèle). |
| L1a | `lesen/liste.js:225` (`lesenListe` : aucune garde de profil), `:87-99` (`ablaufKw`) | La ligne Ablauf « **Krankmeldung bestätigen** » porte « KW 51: 1 offene Frist · 1 läuft ». Le MA apprend donc qu'un collègue est malade cette semaine : motif + compteur d'équipe. | **haute** (latente) | `attendu L1a` | Quand le profil n'est pas du bureau : `kwWort` = `nicht gelesen` et pas de `kwZahl` pour un Ablauf d'absence (même expression que zentrale.js). Mieux : aucun compteur de dossiers hors bureau. |
| L1b | `lesen/liste.js:114-130` (`baustellenZeilen`), `:238` | **Toutes** les Baustellen de la firme sortent, avec leurs Schichten et leurs Std. (« BS Süd : 4 Schichten · 32 Std. », où travaille seulement Bruno). Ce sont les compteurs d'équipe d'autres chantiers. | moyenne (latente) | `attendu L1b` | Pour un compte MA : ne garder que les Baustellen dont `leute` contient `selbst`. Mieux : un id (`maId`), car le nom seul confond les homonymes (même famille que RELECTURE-PLANSPIEL B4). |
| B1 | `innen/berichte.js:68-75` | Chaque compte du Tagesbericht sort (`tagesbericht:p2` : soll 20, erfasst 18, 1 offen en KW, et le lien `konto:p2`). Le lecteur n'a même pas d'option `selbst`. | moyenne (latente) | `constat B1` + `attendu B1` | Ajouter `selbst` au contrat. En vue MA : seulement `profil_id === selbst`, ou refus (un MA n'a pas de Tagesbericht : `tagesbericht_konto` le refuse par 42501). |
| M1–M9 | `innen/{antraege,wochenplan,unterkunft,verwaltung,kraftstoff,fahrgemeinschaft,qm,fuhrpark,material}.js` | Les objets et liens des collègues : `selbst` ne filtre que les noms. Détail dans `SICHT-MA.md`. | haute à faible (latentes) | `sicht-ma-innen.test.js` (9 cas attendu) | Une aide `nurSelbst` dans `_innen.js` (voir SICHT-MA.md). |

Version rouge (`C2_ROUGE=1`), en UTC et à Berlin :
- `sicht-ma-planspiel` : 4 rouges sur 4, chacun sur sa fuite. Exemples : `['bau.sued','bau.nord']` au lieu de `['bau.nord']`, et `['tagesbericht:p2','konto:p2']` au lieu de `[]` ;
- `sicht-ma-innen` : 9 rouges sur 9.

## Déjà prouvé ailleurs (non refait)

- `innen/mitarbeiter.js:176/197/198` : les compteurs d'équipe. Voir RELECTURE-PLANSPIEL B1 et RELECTURE-C1-POSE-M B3.
- `innen/baustelle.js` : les collègues et leur absence. Voir RELECTURE-PLANSPIEL B2.
- `innen/mitarbeiter.js:158-160` et `innen/baustelle.js:207` : le nom d'un Ablauf d'absence à côté du nom de la personne. Voir RELECTURE-PLANSPIEL B3.
- `_schichten.js` / `wochenplan.js` : la table nom → id qui écrase les homonymes. Voir RELECTURE-PLANSPIEL B4.
- `_schichten.js` / `wochenplan.js` / `kommunikation.js` : la KW décalée par `isoTag`. Voir RELECTURE-C1-POSE-M B1, B2 et B4.
- `finanzen.js` : `offen` vide compté « bezahlt ». Voir RELECTURE-PLANSPIEL B5.

## Écarté (vérifié sain, ou non prouvé)

1. **Noms.** Aucun lecteur ne rend le nom d'un autre à un compte MA ou à un profil hors bureau. `namenRegel` (`_innen.js:58`) ne donne que « Du » au MA, et rien du tout à un profil hors bureau sans `selbst`. Les vues (`ansicht/InnenAnsicht.jsx:188-191`, `_spezial.js:41-43`) lisent les noms seulement dans `innen.namen`, sinon elles écrivent « Mitarbeiter ». Prouvé par les cas « sain » des deux bancs.
2. **`kommunikation.js`.** Ni le texte d'un message (« Krankheit Bruno ») ni un fil privé d'autres personnes ne sortent. Cas « sain ».
3. **`signale.js`.** Le libellé « Krankmeldung eingegangen » vient du catalogue statique. Les `meldungen` sont la liste propre du compte, et une absence n'y est que comptée.
4. **`finanzen.js` / `projekte.js`.** Ce sont des montants de factures, de budgets et de Nachträge, pas de paie (règle COORD 18.12 19:41 ; RELECTURE-PLANSPIEL n° 9). Le banc existant `finanzen.test.js:26` vérifie déjà le refus des profils sans le droit.
5. **`zwilling.js`.** Il ne contient que des noms de profils (`profilNamen`), aucune personne.
6. **Ville.** Aucun lecteur ne lit `wohnort`, `stadt` ou une adresse de personne : `addr` dans `wocheKw51` est l'adresse d'une Baustelle, et elle n'est pas rendue au compte MA. Le nom d'une Unterkunft a déjà été écarté (RELECTURE-PLANSPIEL n° 7).
7. **`liste.js`, `wer` par nom.** Un homonyme de `selbst` serait affiché « Du ». C'est la même cause que B4 (déjà prouvé) ; le correctif L1b, par id, le règle.
8. **`profil/buchhaltung.js`** (intérieur « lohn ») : fichier de paie au sens large, cité sans être exécuté. `kern.js` le masque déjà (`lohn: true`, `INNEN_TEXT.lohn`).

## Contrôles

- Chaque fichier lancé seul, `--maxWorkers=1`, en `TZ=UTC` et en `TZ=Europe/Berlin`. `grep -E 'failed|skipped|:: *$'` est vide.
  - `sicht-ma-planspiel` : 5 passed + 4 expected fail ;
  - `sicht-ma-innen` : 19 passed + 9 expected fail.
- `keine-paie` est vert.
- Aucun fichier existant n'a été modifié : 3 fichiers sont ajoutés (2 bancs, ce rapport).

## BESOIN COMPTE 1

1. **P1** : ajouter `selbst` au contrat de `profil/kern.js`. Un compte MA ne lit que ses ketten, et les Abläufe d'absence y sont masqués (règle de `zentrale.js`).
2. **L1a et L1b** : une garde de profil dans `lesen/liste.js` (pas de compteur de dossiers hors bureau ; pour le MA, seulement ses Baustellen, par id). C'est à faire **avant** d'allumer `planspiel:liste_1218` pour un profil hors bureau.
3. **B1** : `selbst` dans `innen/berichte.js`, ou un refus pour le profil mitarbeiter.
4. **M1 à M9** : voir `SICHT-MA.md` (aide `nurSelbst` dans `_innen.js`).
5. Après chaque correctif, retirer `.fails` du cas « attendu » et le cas « constat » correspondant.
