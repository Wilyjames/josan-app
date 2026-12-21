# `auth:konto_ohne_akte_hinweis` — un compte sans fiche se dit à la Diagnose

**État livré : AUS.** T44, lot 42 C10.

## Le constat

Un compte connecté dont **aucune fiche Mitarbeiter** ne porte l'identité ne voit
qu'un texte nu : « Profil nicht gefunden. » L'homme ne peut rien faire, et
**personne ne l'apprend** — ni la Verwaltung, ni l'administrateur. Le défaut est
muet, donc il dure.

Deux lieux, tous deux **vivants** : `App.jsx` l.21616 (dans `MaAntraege`, monté)
et `ProfilMaquette.jsx` l.170 (monté sous `MQ_PROFIL`).

## Ce que la clé commande

| | Les deux écrans |
|---|---|
| **AUS** | rien : le texte nu d'aujourd'hui, **octet pour octet**, et aucune entrée nulle part |
| **AN** | le texte nu **plus** une entrée de diagnostic, de type « warnung » |

## Trois choix, et pourquoi

- **« warnung », pas « fehler »** : une warnung reste au journal **local**
  (`errorLog.js`, B.t25) et ne part pas au serveur. Un compte sans fiche est un
  défaut de **données**, pas une erreur de code ; System-Health le montre à qui
  le lit, sans qu'un onglet qui ne fait que lire se mette à écrire.
- **une fois, pas à chaque rendu** : les deux appelants sont des écrans, ils se
  redessinent. L'avis est posé une seule fois par (lieu, compte) et par session —
  sinon un écran ouvert une heure remplirait le journal à lui seul.
- **aucune donnée personnelle** : l'avis porte le lieu et l'identifiant
  technique du compte, **jamais un nom, jamais une adresse**. Le banc le
  vérifie.

## Une réserve que je déclare

Dans `App.jsx`, l'appel est posé **sur la ligne du `return`** — App.jsx est cité
par numéro de ligne dans les registres du LAUF 4, et la règle est de
**remplacer, jamais d'insérer** : un `useEffect` aurait ajouté des lignes. Un
appel pendant le rendu n'est pas idéal en React ; il est ici **idempotent**
(une fois par clé), **local** (aucune écriture serveur) et **incapable de
jeter** (tout est avalé). Le jour où App.jsx pourra bouger de ligne, c'est un
`useEffect` qui doit le porter.

## Fichiers

- `src/modules/diagnose/kontoOhneAkte.js` — la clé, la garde, l'avis.
- `src/legacy/App.jsx` — une ligne **remplacée** (22521 avant et après).
- `src/modules/ma-profil/ProfilMaquette.jsx` — le même geste.

## Banc

`src/__tests__/t44-c10/c10-konto-ohne-akte-meldet-diagnose.test.jsx` : la garde
fermée par défaut ; AUS sans rien ; AN avec une warnung portant le lieu et
l'identifiant et **aucun nom** ; une fois sur vingt rendus ; deux lieux et deux
comptes, chacun le sien ; et les deux écrans qui appellent vraiment, le texte nu
inchangé.

## Retour arrière

Retirer la clé de `app_config.read_from`, ou la mettre à autre chose que `an`.
Aucune migration, aucune donnée.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20045` (`ProfilMaquette`).
