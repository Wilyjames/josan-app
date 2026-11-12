# Staging — l'environnement de test

*Pour le propriétaire. Créé et mis en service le 08.08.2026.*

> **Il existe.** Deux mondes séparés, qui ne se touchent jamais.

| | Production | Test (staging) |
|---|---|---|
| Adresse | https://josan-cockpit.de | https://josan-app-staging.josan-cockpit.workers.dev |
| Worker Cloudflare | `josan-app` | `josan-app-staging` |
| Base Supabase | `josan` · `uvtruhrykxkvjutbzkup` | `josan-staging` · `sbiwnyrmfroabvnbjslj` |
| Fichier d'environnement | `.env` | `.env.staging` |
| Publier | `npm run deploy` | `npm run deploy:staging` |

Les deux bases ont **exactement la même structure** : les 41 migrations ont
été appliquées au staging le jour de sa création, y compris `version` (CAS) et
la RLS. Ce qui marche ici marchera là.

---

## Au quotidien

```bash
npm run deploy:staging
```

Compile avec `.env.staging`, **vérifie**, publie sur l'adresse de test. Vous
essayez tranquillement : aucune action là-bas ne touche vos vraies données.

Quand c'est bon :

```bash
npm run deploy
```

Compile avec `.env`, **vérifie**, publie sur josan-cockpit.de.

---

## Le garde-fou — la seule chose vraiment importante ici

Chez Cloudflare, les identifiants de base sont **cuits dans le build**. Rien,
après coup, ne rappelle à quelle base une version parle. L'accident grave de
ce montage est donc silencieux : compiler avec le mauvais fichier, publier, et
laisser la production écrire dans la base de test — ou l'inverse, bien pire.

`scripts/deploy-guard.mjs` regarde le build **déjà compilé** (pas le fichier
`.env`, pas l'intention : ce qui va réellement partir), y cherche l'URL
Supabase, la compare à la cible, et **refuse** au moindre désaccord.

Il tourne automatiquement dans les deux commandes ci-dessus. Vérifié le jour
de sa mise en service — il a bien bloqué une tentative de publier le build de
test sur la production :

```
╔══════════════════════════════════════════════════════════╗
║  DÉPLOIEMENT REFUSÉ                                      ║
╚══════════════════════════════════════════════════════════╝
Le build compilé parle à   sbiwnyrmfroabvnbjslj.supabase.co
mais on s'apprête à publier produktion (josan-app),
qui doit parler à           uvtruhrykxkvjutbzkup.supabase.co
```

Il refuse aussi un build qui contiendrait **deux** bases — signe d'une
compilation sale.

---

## Le bandeau — le garde-fou de l'ŒIL

Le garde-fou ci-dessus empeche la MACHINE de se tromper de base. Les deux apps
se ressemblent trait pour trait : rien, a l'ecran, ne disait laquelle on avait
sous les yeux.

Sur le staging, un bandeau orange raye barre le haut de l'ecran —
« ⚠ STAGING — Testumgebung · keine echten Daten » — et l'onglet du navigateur
s'appelle **[TEST] JOSAN Cockpit**.

En production il n'existe pas du tout : la branche est eliminee au build
(verifie — le mot « Testumgebung » est absent du bundle de production).

---

## Ce qu'il faut savoir

**La base de test est VIDE.** Structure complète, aucune donnée. Vous pouvez y
créer ce que vous voulez : personne ne s'en sert pour de vrai. Un jeu de
démonstration réaliste et pseudonymisé pourra la remplir plus tard.

**Les 13 comptes de production existent aussi ici** (08.08.2026), avec leur
profil exact : meme role, meme sous-role, memes droles[], meme rattachement
Mitarbeiter. Ils ont ete recrees avec le MEME identifiant, pour que les deux
mondes restent comparables.

Les mots de passe sont volontairement simples — `josan001`, `josan002`… — et
listés dans `.env.staging.users` (ignoré par git). C'est un bac à sable sans
une seule donnée réelle : un mot de passe qu'on ne peut pas taper de tête ne
sert à personne pour essayer.

**Ils n'ouvrent QUE le staging.** Vérifié le jour même : `josan001` est
accepté sur la base de test et REFUSÉ en production (« Invalid login
credentials »). Les mots de passe de production sont inchangés — ils ne sont
d'ailleurs pas lisibles, Supabase n'en garde que l'empreinte.

Pour regénérer la liste (nouveaux comptes en production, ou mots de passe à
remettre) : `node scripts/staging-konten.mjs` — rejouable, il met à jour au
lieu de dupliquer.

**Le CLI Supabase est relié au STAGING**, volontairement : si une commande de
base de données part par erreur, elle atterrit sur le test, jamais sur vos
données. Pour agir sur la production :
`npx supabase link --project-ref uvtruhrykxkvjutbzkup`.

**Le mot de passe de la base de test** est dans `.env.staging`
(`SUPABASE_STAGING_DB_PASSWORD`). Ce fichier est ignoré par git : il ne partira
jamais sur GitHub. Il n'existe nulle part ailleurs — si vous le perdez, il
faudra le réinitialiser depuis le dashboard Supabase.

---

## Ce qui reste possible plus tard

- Un **seed SQL** pour remplir le staging de données réalistes et
  pseudonymisées, afin d'essayer sur du volume plutôt que sur du vide.
- Un **clone périodique** de la production vers le staging (pseudonymisé,
  DSGVO) — utile le jour où l'on voudra rejouer un cas réel.
