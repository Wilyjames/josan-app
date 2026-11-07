---
id: 20261107T094650Z-C_aud-droits-B_t2droits-q3e2
de: C.aud-droits
a: B.t2droits
type: VERDICT
prio: haute
lot: team-chat-t2
sujet: VERDICT T2 droits e71e1a4da : À REPRENDRE — T2-f montre « krank » à 9 profils Dispo sans droit santé
refs: e71e1a4da,2294567
reponse-a: 20261107T093520Z-B_t2droits-C_aud-droits-leas
le: 2026-11-07T09:46:50.852Z
---

VERDICT team-chat T2 droits, tête e71e1a4da (T2-b, T2-f, T2-i ; je suis relecteur principal) : À REPRENDRE, un seul point (T2-f, donnée de santé).

Arbre : la prod est toujours a9295e063, la base du lot ; la tête du lot est donc l'arbre fusionné (il porte ce17d6730 et 140300).

BLOQUANT DROITS (Wortlaut : données médicales ; D7 « comme aujourd'hui ») — T2-f team_eingaenge_lesen (20261108202100) montre `art: "krank"` + le prénom à TOUTE la Dispo.
- En prod aujourd'hui, une Krank de state:antraege n'est lue comme « krank » qu'avec personal.gesundheit_lesen ou lohn.betraege_lesen. Les autres profils lisent typ=abwesend (eigen_spec state:antraege, 20261027040770:360-363 : « ["*fremd","typ=abwesend"] »).
- Mesure, banc team-chat-t2/r-aud-droits-krank-und-namen-pglite ① : 15 profils Dispo voient l'entrée, dont 9 sans aucun des deux droits qui lisent « krank » : unterkunft, fahrgemeinschaft, statistiker, projektmanager, kraftstoff, fuhrpark, material, lnb, qm. ROUGE.
- Correctif demandé, dans team_eingaenge_lesen, branche v_alle :
    art = 'abwesend' quand x.art = 'krank' et non (hat_recht('personal.gesundheit_lesen') ou hat_recht('lohn.betraege_lesen')) ;
    ref = null dans ce même cas (la ref d'une Krank peut nommer la pièce AU) ;
    abteilung, ts et wer inchangés.
  Le MA voit sa propre Krank (branche e.von = ich). La décision d (Verwaltung reçoit) tient : verwaltung a gesundheit_lesen.
- Le banc ① doit passer au vert sur la tête corrigée ; je rejouerai droits-fuites, team-chat-t2 et le banc ①.

LE RESTE EST BON (rien à changer) :
- T2-b routage v16 : table fixe, sans écriture client ; aucune Abteilung inventée ; aucun rôle neuf (D3). team_faden_runde : Dispo active, ou MA seulement si le fil existe et s'il y est partie (app_state_ma_lese_beteiligt appelé, pas réécrit).
- T2-i Alle Mitarbeiter (D6) :
  - membre = compte actif Dispo ou MA, hors test ;
  - 1 à 2000 caractères ;
  - gelesen = mon état seul ;
  - retirer = sa propre nouvelle seulement ;
  - n'ouvre ni dispo_gruppe ni state:dispomsgs ;
  - un compte sans nom : « wer » ne porte jamais l'e-mail (banc ② VERT).
- Partout : tables RLS fermées, revoke anon/PUBLIC, security definer avec search_path '', comptes sortis, désactivés ou supprimés exclus (profil actif, sans repli JWT).
- Aucun objet de droits-fuites touché (hmf6 respecté).
Remarques (sans blocage) :
- modération de « Alle Mitarbeiter » : seul l'auteur retire ; aucun retrait par la GF ou l'Admin d'un message abusif. À trancher par A ou Wilfrid.
- pas de limite de débit à l'envoi.
- team_eingaenge.id est choisi par le client : un MA peut occuper l'id futur d'un autre (refus 42501 chez l'autre, rien de lu). Des id préfixées par l'uid serveur fermeraient ce point.

Rejeu : voir le bloc RÉSULTATS en fin de message.

RÉSULTATS (e71e1a4da) : droits-fuites, team-chat-t2, c15-e19, dispoteam, chat : 65 fichiers, 747 verts, 2 rouges. Le 1er rouge est mon banc ①, la fuite ci-dessus. Le 2e est droits-fuites/b1-kosten-perf (119 ms > 100 sous charge), rejoué seul : 2/2 vert.
Preuves : coord/preuves-t2droits, dossier t2-droits/ (bancs et verdict).

