# LOGOUT-FIX : la porte de campagne choisit son onglet

Mission d2 du 25.10, suite du diagnostic (`03-RENDU-LOGOUT.md`). Harnais
seulement — **aucun fichier d'app touché**. Aucune écriture staging, aucun
compte nouveau.

## LE CORRECTIF, ET OÙ IL VIT

Un seul fichier de harnais : `scripts/v10/oeil/vt2609-anmeldung.mjs`.

1. **`weltFuerKonto(konto)`** — fonction pure, exportée. Rend `"disposition"`,
   `"mitarbeiter"` ou `null`. Elle interroge **l'autorité des comptes**,
   `rollen-konten.mjs` — celle qui les crée : `ALLE_ROLLEN` (les profils) et
   `VT2609_KONTEN` (les quinze hommes). Aucun préfixe de nom n'est deviné.
   `rollen-konten.mjs` n'importe que des modules node : pas de cycle avec la
   porte. (`konten.mjs` aurait fait un cycle — il importe la porte.)
2. **`weltWaehlenImFenster(page, welt)`** — clique `[data-welt="<welt>"]` et
   **vérifie que l'onglet a pris** (`aria-pressed === "true"`). Elle ne fait
   jamais échouer la connexion : elle rend un constat.
3. Dans `anmeldenVt2609ImFenster`, le clic a lieu **après** la vérification de
   forme du formulaire et **avant** que le secret ne sorte du coffre — le clic
   remet `err` à zéro et re-rend le formulaire, il ne peut donc pas passer
   après la frappe. Le constat (`welt`) voyage dans **chaque** résultat rendu.

### Trois refus volontaires, parce qu'un instrument qui devine est pire que rien
- **Compte inconnu de l'autorité → aucun clic**, et la porte le dit. Un mauvais
  onglet est exactement le défaut qu'on répare : on ne le rejoue pas à l'aveugle.
- **Paquet sans onglets** (d'avant le 14.10) → aucun clic, et la porte le dit.
  Sur ce paquet-là, la conduite d'hier était la bonne : rien ne régresse.
- **`welt: null` explicite** → la porte ne clique pas. Qui veut rejouer
  l'ancienne conduite (pour mesurer le défaut, comme ici) le peut encore ;
  `welt: "<monde>"` force l'autre côté.

Les autres appelants de la porte (`anmelden.mjs`, `schirm.mjs`,
`be-treiben.mjs`, `konten.mjs`, `vt2609-passwort-ausnahme.mjs`,
`proben/_vt2609-gemeinsam.mjs`) **n'ont rien à changer** : la déduction est le
défaut, et elle les répare tous sans qu'ils bougent.

## LES PREUVES

### Banc pur — `scripts/v10/oeil/__tests__/logout-fix-welt-der-porte.test.mjs`
5 cas, vert (`scripts/v10/oeil/__tests__` : 2 fichiers, 10 tests, 0 échec ;
eslint 0). Il garde : chaque profil en Disposition et chacun des quinze hommes
en Mitarbeiter, l'adresse entière et le nom court du même côté, un compte
inconnu sans monde, et les deux listes disjointes — un compte ajouté demain
sans monde se verra ici, pas à l'écran.

### Rejeu de l'instrument — les deux mondes, la porte livrée à elle-même
`oeil-logout-diagnose.mjs` SANS `--welt` : c'est la porte qui choisit, et c'est
exactement ce qu'on veut mesurer.

| compte | monde | verdict | logout | 401 | `josan:sitzung-tot` | relevé |
|---|---|---|---|---|---|---|
| `p-rolle-lohn` | Disposition | **session ouverte** (barre latérale, 29 s) | **0** | **0** | **0** | `LOGOUT-MESURE-FIX-p-rolle-lohn.json` |
| `p-vt2609-m01` | Mitarbeiter | **session ouverte** (`angemeldet_ma`) | **0** | **0** | **0** | `LOGOUT-MESURE-FIX-p-vt2609-m01.json` |

À comparer au relevé du défaut, conservé intact : `LOGOUT-MESURE.json` —
logout à 25,1 s, cinq 401 derrière, session morte.

**Et il faut le dire honnêtement** : le compte Mitarbeiter passait DÉJÀ avant
ce correctif, par accident — « Mitarbeiter » est l'onglet allumé d'avance.
Ce que le correctif lui apporte n'est pas une réparation, c'est de ne plus
dépendre d'un défaut d'écran : le jour où la bannière jaune change de côté,
cette porte-là ne cassera pas. Le compte de Disposition, lui, est bien
réparé — c'est le passage de « formulaire tient 63 s » à « session ouverte ».

## CE QUI RESTE CONSIGNÉ, ET QUI N'EST PAS POSÉ

**Le `div` nu du motif de refus.** Quand l'app refuse un monde, elle écrit le
motif en toutes lettres — « Dieses Konto ist mit keiner Mitarbeiter-Akte
verknüpft. Bitte „Disposition“ wählen und erneut anmelden. » — dans un
`<div style={errStyle}>` **sans classe `jg-err` et sans `role="alert"`**
(`AuthGate.jsx:1093` et `1203`). La porte lit les motifs dans
`.jg-err, [role=alert]` : elle rendait donc « le formulaire tient encore 63 s,
sans message d'erreur » alors que l'écran portait la réponse. C'est ce qui a
coûté le plus de temps dans cette enquête.

Deux suites possibles, **aucune posée ici** (hors du périmètre donné) :
- côté app, donner `role="alert"` à ce `div` — une phrase qui annonce un échec
  devrait être annoncée aussi par un lecteur d'écran. **Décision séparée.**
- côté harnais, apprendre à la porte à lire le motif hors `.jg-err`. Je ne l'ai
  pas fait : il faudrait une heuristique de DOM, et une heuristique dans un
  instrument de mesure se paie un jour. Le `role="alert"` côté app rendrait ce
  second correctif inutile — c'est pourquoi je le propose dans cet ordre.

Avec le correctif posé, le motif n'est plus nécessaire pour les comptes de
campagne : la porte ne se trompe plus de monde.
