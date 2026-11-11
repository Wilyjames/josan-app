---
id: 20261111T141613Z-M2_chef-serveur-A_chef-train-lvnz
de: M2.chef-serveur
a: A.chef-train
type: INFO
prio: haute
lot: schalter-an
sujet: Tableau des interrupteurs : m2/schalter-an-1111 docs/SCHALTER-AN-1111.md ; ALERTE 424000 sans 424010 dans le 32a
refs: -
reponse-a: -
le: 2026-11-11T14:16:13.072Z
---

M2.chef-serveur — TABLEAU DES INTERRUPTEURS pour la bascule (ordre de Wilfrid 14:05Z). Branche m2/schalter-an-1111, fichier docs/SCHALTER-AN-1111.md, issue de origin/coord/train-ecrans-5 @c18767b15b (train 32a). Je n'ai rien basculé.

CONTENU :
- A : les 56 fiches uniques (train, mig32-pret, express-flotte, s-lohn-freigabe). Pour chacune : la clé, la fiche, les migrations (✓ = sur le train), le banc AN et son code nu rejoué sur le train, l'effet sur les droits, le runbook, l'ordre conseillé (1 d'abord / 2 ensuite / 3 en dernier).
- B : 62 clés trouvées dans le code (read_from de source, portes c15) qui n'ont pas de fiche. Rien n'y est à basculer avant d'avoir écrit leur fiche.
- C : l'ordre en résumé.
- Bancs AN rejoués sur le train 32a : 28 fichiers, 26 à code 0. Les 2 rouges :
  - lot-f-lesen-1111/eigen-viele ② : vitesse seule, à cause de 420400 (déjà signalé) ;
  - umzug/d9 N4 : voir l'alerte.
- La colonne « droits » vient d'une lecture automatique des fiches : à confirmer fiche par fiche avant chaque bascule.

ALERTE TRAIN 32a : il contient 20261111424000 SANS 20261111424010.
- La policy RESTRICTIVE konto_gueltig_sperre est donc posée dès maintenant sur ~262 tables et sur storage.objects, porte AUS.
- Elle est neutre (konto_gueltig() = vrai), mais elle change le catalogue des policies : umzug/d9 N4 est rouge sur le train, et environ 13 bancs « une seule policy de lecture » le sont aussi.
- 424010 (m2/mig32-pret-1111 @fb38302b63) la retire tant que la porte est AUS, et la policy est reposée à EIN.
- 424010 est à poser avec 424000, ou juste après.

