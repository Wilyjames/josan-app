# Les 403 de `tagesbericht_herkunft_lesen` (M3, bus t35p, 29.11)

Rapport d'abord, sans demande de pose. Aucune migration et aucun changement d'écran dans ce lot : un relevé READ ONLY et un banc.

## 1. Qui appelle, quand

| Couche | Ce qui se passe |
|---|---|
| `repository.herkunftLesen({ datum })` | `supabase.rpc("tagesbericht_herkunft_lesen", { p_datum })` ; aucun profil ne passe (c'est toujours le compte connecté) |
| `hooks.useHerkunft(datum, { an })` | une requête React Query par jour affiché. Pas de nouvel essai sur un refus (`nochmal` : réseau seulement). Elle est relue à chaque montage, retour sur l'onglet ou changement de jour (réglages par défaut de React Query) |
| `VorschlagPanel.HerkunftQuelle` | `useHerkunft(datum, { an: true })` ; rend `null` |
| `TagEditor.jsx` | `{vorschlagAn ? <HerkunftQuelle …/> : null}`. La condition `vorschlagAn` vaut : pas en lecture, pas un jour futur, au plus 7 jours en arrière, et la **clé client** `tagesberichtVorschlagAn()` allumée (`tagesbericht:modul` et `tagesbericht:vorschlag`). **La classe du compte n'y entre pas** |
| Menu | « Mein Tagesbericht » entre au menu du **profil principal de tout compte Büro** (`tagesberichtMenue`, `istHauptprofil`), **la Leitung comprise** (master, chefin : `sonder.vollzugriff`) |

Le panneau lui-même (`VorschlagPanel`, donc `tagesbericht_vorschlag_lesen`) ne lit le serveur qu'une fois ouvert, et seulement s'il y a des tâches ce jour-là. `HerkunftQuelle`, lui, est monté **dès que la clé est allumée, même sans tâche**. C'est pourquoi les 403 visent `herkunft_lesen` et non `vorschlag_lesen`.

## 2. Pourquoi le serveur répond 403

PostgREST rend le 42501 en 403. Il vient de `tagesbericht_konto()` puis de `tagesbericht_vorschlag_konto()`, dans cet ordre :

1. `tagesbericht:modul` éteinte → 42501 ;
2. pas de session, pas de profil, ou profil désactivé → 42501 ;
3. **Leitung** (`sonder.vollzugriff`) → `tagesbericht_konto()` rend `'leitung'` ;
4. compte qui n'est pas `disposition` (Mitarbeiter) → 42501 ;
5. `tagesbericht:vorschlag` éteinte → 42501 ;
6. **classe ≠ `'buero'` → 42501** : « der Vorschlag gehört nur zum eigenen Büro-Konto ». **C'est le refus de la Leitung.**

Le banc `herkunft-403-releve-pglite` ① le montre, les deux clés allumées :

- un compte Büro (verwaltung, lnb) lit ;
- chefin, master, un Mitarbeiter et un compte désactivé reçoivent 42501 ;
- clé `vorschlag` éteinte : 42501 pour tous.

**Cause la plus probable :** la Leitung ouvre son propre « Mein Tagesbericht » avec la clé `vorschlag` allumée. Chaque montage, retour sur l'onglet ou changement de jour fait un appel refusé. Une ou deux personnes de la Leitung en une journée suffisent pour environ 55 appels.

Un Mitarbeiter n'a pas la vue, et un compte désactivé ne se connecte pas : ce ne sont pas des sources réalistes.

**Seconde hypothèse, plus rare :** un Büro dont l'écran garde la clé « an » en mémoire alors qu'elle vient d'être éteinte au serveur. Le relevé ② (les bascules datées) la confirme ou l'écarte.

## 3. Ce que la base peut dire, et ce qu'elle ne garde pas

- Elle **ne garde pas** les réponses HTTP. Le 42501 annule la transaction et rien n'est écrit. Le nombre de 403 et les comptes appelants ne se lisent que dans les journaux de l'API Supabase, hors de Postgres.
- `scripts/betrieb/herkunft-403-releve.sql` (READ ONLY, nombres seulement) sort :
  1. l'état de `tagesbericht:modul` et `tagesbericht:vorschlag` aujourd'hui ;
  2. leurs **bascules depuis le 24.11** (`event_log`, l'audit de `app_config`) : l'heure UTC à la minute, avant → après ;
  3. les comptes **par classe du serveur** (leitung, buero, sonst, inaktiv), avec pour chaque classe :
     - combien ont été vus depuis le 27.11 ;
     - combien ont un jour de rapport le 26, 27, 28, 29.11 ;
     - combien de champs portent une marque de provenance (attendu : 0 pour la Leitung).
- Rien d'autre ne sort : ni nom, ni e-mail, ni id, ni texte.

## 4. Effet aujourd'hui

**Aucun effet sur les données ni sur la paie.**

- Pour la Leitung, `HerkunftQuelle` rend `null` : la lecture refusée laisse seulement les marques « aus Vorschlag » absentes.
- Le bouton « Vorschlag ansehen » reste visible pour la Leitung, si elle a des tâches ce jour-là. Ouvert, il afficherait la lecture refusée : un bouton inutile.
- Les gestes (`herkunft_setzen`, `vorschlag_abwahl`) ne partent que sur un clic dans ce panneau.
- Il reste du bruit : environ 55 lignes 403 par jour dans les journaux, et des avertissements dans la console.

## 5. Proposition (rien n'est fait)

**A, recommandée : front seul, aucune migration.** Une porte `vorschlagFuerProfil(drole)` :

- elle vaut `tagesberichtVorschlagAn()`, et en plus `istProfil(drole)` et `!istAdmin(drole)` (`sonder.vollzugriff`, le même droit que le serveur) ;
- `MeinTagesbericht` la calcule et la passe à `TagEditor`, au travers de `DialogTagRahmen` ;
- `vorschlagAn` exige cette porte ; sans la prop, `TagEditor` garde le comportement d'hier.

Effet : la Leitung ne monte plus `HerkunftQuelle` ni le panneau, donc plus aucun appel et plus de bouton qui échoue. Le Büro reste à l'identique, à l'octet. Bancs : le rendu Leitung / Büro, et aucun appel de `herkunftLesen` pour la Leitung.

**B : c'est normal et sans effet.** On ne touche à rien et on accepte le bruit. Le bouton inutile de la Leitung reste.

**Pas recommandé :** rendre `{}` au serveur pour la Leitung. Cela changerait le sens du refus, qui est voulu (« nur zum eigenen Büro-Konto »), et il faudrait une migration.
