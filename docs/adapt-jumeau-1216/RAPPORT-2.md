# ADAPT-JUMEAU-2 (16.12.2026) — rapport

Branche `reprise/adapt-jumeau-2-1216`. Base : `origin/reprise/pose-1216-d` (dc0d65c4c8), fusionnée en avance rapide. Elle contient déjà
`reprise/adapt-jumeau-1216` (lots 1–3b). Choix : la consigne écrite disait `pose-1216-c`, puis @parent a précisé que `pose-1216-d` est la base
de la prochaine pose et que `pose-1216-c` est une ancienne branche de test. J'ai fusionné `pose-1216-d`.
Clé unique : **`concept:jumeau_ablaeufe_1216`, livrée AUS**. Les signaux SIGNALE restent sous `concept:signale_v2_1216`, et il faut les deux clés pour les voir.
Je n'ai lu aucun fichier de paie ni aucune donnée de paie. Je n'ai rien écrit en staging ni en prod.

## Lot 4 — « Das Netz »
- **Porte** (`katalogTor.js · jumeauNetzErgaenzen`). Clé AUS : les sources reçues, le même objet. Clé AN : les Abläufe du catalogue tiré du code s'ajoutent au réseau, dans la forme du serveur.
  Ils ne s'ajoutent que si la source `ablaeufe` a été lue : une source `null` reste « nicht gelesen ». Ils ne s'ajoutent que pour un id que le serveur ne sert pas.
  Aujourd'hui, l'ancien et le nouveau catalogue n'ont aucun id en commun.
- **Porteur = profil** : `funktion_id` vaut « profil:<profil> ». On n'invente ni fonction ni personne. Les pas de paie n'entrent pas dans le réseau.
  Un pas sans Frist compte 0 jour dans la simulation, et `frist_gemessen: false` le signale : un écran doit écrire « nicht gemessen », jamais 0.
- **AN + SIGNALE** : chaque signal donne une règle, portée par le 1er profil adressé, Lohn exclu. Un signal adressé au pas 1 d'un Ablauf donne en plus le lien
  « startet » vers cet Ablauf. P5 est inchangé : le lien propose l'Ablauf, il ne le démarre pas.
- **Branchement** : `ablaufNetz.js · netzBauen` enveloppe le noyau. Choix : le noyau `netzBasis.js` reste sans import, comme l'exige le banc du noyau (`netz-lauf` ⑥),
  et le moteur `verdrahtungKern.js`, côté serveur, garde le réseau d'hier.
  Tous les lecteurs de l'app passent par `ablaufNetz.js` : Was wäre, Was wäre komplett, Funktion einstellen, Verteilung übernehmen. Ils suivent donc la clé.
- `netzPruefen` : un porteur « profil: » n'est pas une fonction inconnue. Une règle SIGNALE n'est pas « ohne Aufgabe », puisque son pas est sa tâche. Ces gardes ne jouent que sur des entrées « profil: », qui n'existent que clé AN.
- **Banc ⑨–⑫** (`src/lib/zwilling/__tests__/jumeau-netz-1216.test.js`). Monde de test : les 48 modèles serveur générés. Le banc vérifie :
  - AUS : même objet, `netzBauen` identique à l'octet ;
  - ancien id ⇒ même Ablauf, mêmes befunde, même simulation de chaque signal (avec et sans panne), même `ausfallWirkung` pour chaque fonction, même chaîne exécutante. Vérifié en AN et en AN+SIGNALE ;
  - AN : les nouveaux Abläufe entrent, portés par des profils, sans paie ;
  - AN+SIGNALE : un nouveau signal démarre son Ablauf.
- Bancs voisins (86 fichiers qui touchent le Netz, Was wäre, la Verteilung ou la porte) : 1071 tests verts en TZ=UTC et en Europe/Berlin.
  5 rouges sont **préexistants** : ils sont aussi rouges sur la base sans mes changements (worktree). Ce sont `diagnose-register-projektion-lecteurs` ②, `zwilling-funktion-regler-1204-aus` ×2 et `zwilling-was-waere-komplett-1204-aus` ×2 (empreintes md5).
