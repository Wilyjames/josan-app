# HOTFIX « Plan senden » — la copie envoyée reste valide (B.r1, 07.11.2026)

Demande : A → B 20261107T052941Z-A-B-atgq (+ z9ih, 7dqz). Base : coord/hotfix-accueil c97397817 (prod).
Branche : coord/hotfix-plansenden-copie. Fusion sur le train 24 : coord/hotfix-plansenden-copie-t24.

## État

(1) 07.11 — LIVRÉ, relecture C (URGENTE), copie A.

## Ce qui est fait

- Juge PAR PERSONNE (`src/lib/planKopie.js`, `personInhalt`) : la case du jour (index 0–12, Zusatz, marques),
  le titre, l'adresse et le numéro du Kasten, et SA ligne (nom, fonction, voiture, Zweitfunktion).
  Jamais la ligne d'un collègue, le matériel, le Nachweis, les identifiants ni `stand`.
- Copie envoyée : index 17 du jour (`src/lib/planKopieForm.js`), `{ <nom normalisé>: { s: sid, am, i } }`,
  écrite par Plan senden (`kopieInWocheSchreiben`, dans la file de la semaine, sur la semaine relue du serveur).
  Valable seulement pour le sid qu'elle porte. Jamais écrite depuis un écran (`kopieTragen` dans `ablegen`,
  `kopieAus` dans la fusion, `ohneStand` l'ôte).
- Visibilité / monde du MA (`zellUrteil`, `weltFuerMa`) : copie = actuel → la case ; copie ≠ actuel → LA COPIE ;
  pas de copie (régime copie) → invisible. Veraltet par personne (case changée, ajoutée, quittée).
- Serveur : `schicht_sicht_fuer_ma` recréée (20261107138000) — sous le régime de la copie, « ok » SSI la case
  porte la copie de l'homme (même sid).
- Transition (envoi sans copie) : alignée sur le hotfix provisoire 822355e74 (repris) — rien ne disparaît,
  la case datée après l'envoi est en lecture seule ; veraltet, sauf case confirmée dont la confirmation vaut.

## Décisions (et leur raison)

- Pas de nouvelle clé KV, pas de champ dans state:wa : le serveur lit state:wa comme horodatage (miroir
  wochenplan_versand, kv_ts) ; une clé neuve demandait droits, projection MA, miroir et sortie d'usine.
  Le jour porte déjà sid et stand, et la projection MA (E1) garde le jour entier des Schichten de l'homme.
- `stand` (index 16) inchangé : c'est la date du Leistungsnachweis (Wortlaut 410 ① nomme « personne ») ;
  il ne juge plus la visibilité ni veraltet sous le régime de la copie.
- Le « geändert » d'une Bestätigung est déjà par personne (empreinte d|b|t|f, sa ligne) : banc ②.
