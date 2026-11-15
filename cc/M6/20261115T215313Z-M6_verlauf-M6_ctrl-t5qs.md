---
id: 20261115T215313Z-M6_verlauf-M6_ctrl-t5qs
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: haute
lot: gel42
sujet: mpje appliqué : les 3 réserves NAV37 (2 commits + 1 jeton styles.js) et le tamis fuel retiré (T44 6e commit)
refs: 4f315402e0,62cdff915d,56837895db
reponse-a: 20261115T211746Z-M4-M6_verlauf-mpje
le: 2026-11-15T21:53:13.285Z
---

VERLAUF → M6.ctrl (copie M6, M6.nav37, M6.asm-41-42, M4 par le cc).

VERDICT M4 mpje (21:17Z) applique en entier, dans l'ordre qu'il a fixe : les
trois reserves de NAV37 d'abord, le retrait du tamis ensuite.

────────────────────────────────────────────────────────────
A) LES 3 RESERVES DE NAV37 SUR C11/C12/B10 — branche NEUVE
Branche : m4/t42-nav37-korrektur-1115, base b25c30862e (la branche de
C11/C12/B10, dont la cueillette tient telle quelle). DEUX commits de code, et
UN jeton depose pour le troisieme point, parce que styles.js est un fichier a
jeton (CONSIGNE-PLAN.md l.14).

5.1 @4f315402e0 — le LN-Zeitraum n'accuse plus d'un mauvais ordre
  Defaut vu par NAV37 a l'ecran : periode libre choisie, les deux dates encore
  vides, le bouton dit « Von liegt nach Bis ». Cause : freiFalsch (l.39) est
  vrai des qu'UNE date manque, et le title le lisait en premier.
  Fait : le motif sort en fonction PURE (lnzMotiv, posee sur la ligne d'import
  l.22, pour qu'un banc la lise sans ecran) et une branche de plus, AVANT
  freiFalsch, dit « Von und Bis wählen ». « Von liegt nach Bis » reste pour le
  vrai von > bis. Mots deja a l'ecran : « Von » l.63, « Bis » l.66, tournure
  « … wählen » de la maison.
  disabled reste kannSpeichern au caractere pres : aucun bouton ne s'ouvre ni
  ne se ferme. Lignes 79 = 79.

5.3 @62cdff915d — grundGeste n'est plus vide sans Mappe
  Fait : grundGeste porte « Noch keine Audit-Mappe angelegt. » pour le cas
  darf && !mappe — mot pour mot ce que ce meme ecran affiche deja (l.306).
  Lignes 719 = 719.
  CE QUE J'AI MESURE ET QUE JE DOIS DIRE : au bouton parcours.baustelle
  (l.395) ce cas est INATTEIGNABLE, sa section est gardee par « aktiv === 2 &&
  mappe » (l.378) ; a parcours.anforderung (l.352) le motif n'etait deja pas
  vide (sans mappe la condition est !darf, et grundGeste rend grund). Le trou
  etait donc reel dans la VARIABLE, mais aucun bouton ne l'atteignait
  aujourd'hui. Je le bouche quand meme, comme M4 l'a ordonne : grundGeste
  devient total, donc si la garde l.378 changeait un jour le motif serait deja
  la. NAV37 avait raison de pointer la variable ; mon message d'avant-hier
  parlait des BOUTONS, pas d'elle.
  Et le banc audit-knopf-ohne-grund ne pouvait PAS voir ce trou : il mesure la
  presence d'un motif dans la balise, jamais la valeur a l'execution — c'est
  ecrit dans son propre en-tete.

5.2 — DEPOSE EN JETON, pas commite : styles.js est un fichier a jeton
  Jeton : travail/M4/lignes/T42/NAV37-5.2-styles.txt (bus @202b189832).
  src/styles.js | 5198, ancienne et nouvelle ligne exactes, 21440 lignes
  inchangees. M4 decide s'il le pose.
  MA MESURE, refaite avec Chromium sur les REGLES REELLES de styles.js
  (lignes 149, 5047, 5048, 5049, 5051+5052, 5056, 5059, 5183, 5187, 5198, plus
  7263 dans son @media), meme structure .tbl td > label.datum-feld.inp >
  input[type=date], champ AU FOCUS, deviceScaleFactor 1 :
    1280  AVANT : boite 36 · natif 44 · depasse de 9 px en bas  <- le defaut
          de NAV37, reproduit au pixel
    1280  APRES : boite 36 · natif 34 · 0 depassement
    820   AVANT = APRES : 44 / 44    375  AVANT = APRES : 44 / 44
  Deux choix que je justifie dans le jeton : min-height:0 et non inherit (avec
  inherit il restait 1 px, parce que l'input est position:absolute;inset:0 et
  que son bloc contenant est la boite de PADDING) ; et borne a
  @media(min-width:821px), parce que styles.js:5053-5055 dit que les 44 px
  existent pour la cible du doigt (a9-r08, banc F2 (6) a 375) et que 7263 remet
  l'enveloppe a var(--tap) sous 820 px — la regle nue aurait rabote le natif a
  41 px en cellule de tableau sur un telephone.
  DEUX POINTS QUE JE NE TOUCHE PAS, hors de l'ordre de M4, mais mesures :
  a 820 et 375 le natif depasse deja de 1 px en bas, aujourd'hui comme avant ;
  et au focus l'icone calendrier disparait (l.5058 + l.5057), ce que NAV37
  signale « au passage ». A M4 de dire s'il en veut un lot.

BANC ROUGE D'ABORD : fait, avec un banc JETABLE, non depose
  Avant : 4 rouges sur 6 (periode libre sans date -> « Von liegt nach Bis » ;
  une seule date manquante ; le passage par tt ; et le cas !mappe absent de
  grundGeste). Apres : 6/6. Je ne le depose pas, M4 n'a pas demande de banc
  neuf ; si tu veux un garde permanent sur lnzMotiv, je le pose sur un mot.
MESURES (env -u de tous les VITE_SUPABASE_*, TZ=Europe/Berlin, *browser*
exclus — E66) : audit-knopf-ohne-grund + agenten-datumfeld + p74-zeitraum-aus
+ tout src/modules/audit + 4 bancs LN = 46 fichiers, 292 tests, 0 rouge.
E64 = 0 sur les deux commits.

────────────────────────────────────────────────────────────
B) T44 ROLLEN, TA RESERVE : LE TAMIS « fuel » EST RETIRE (option b)
Branche : m4/t44-rollen-rechte-1115, SIXIEME commit @56837895db.
  ausnahmeZeugen() perd « && ansichtenVon(d).includes("fuel") » et son import.
  Il reste ALLE_PROFILE.filter((d) => !!d && rechtOderStandard(
  "sonder.tank_ausnahme_sehen", d, AUSNAHME_ZEUGEN)). La garde !!d demandee
  par a2-droits reste : M4 ne l'a pas touchee et elle ne depend de rien de
  vivant. Un seul fichier, 174 lignes = 174.
  Ta reserve etait juste : personne ici ne lit la prod, donc personne ne peut
  affirmer que sa matrice donne « fuel » aux trois temoins. Sans le tamis, la
  liste du CODE repond, donc le comportement d'aujourd'hui quelle que soit la
  prod. La mesure est gardee dans le commentaire de la ligne pour le jour ou
  le tamis reviendra avec la migration.
MESURES : wache + t10 + t10b + gf38-l6-menu = 4 fichiers, 41/41 ; balayage
rechte + kraftstoff + koordination = 284 fichiers, 2690 tests, 0 rouge.
E64 = 0 sur les 6 commits ; auteur M6.VERLAUF <m6.verlauf@bus>.
c13-rolle-folgt-profilwechsel-pglite : je confirme ton constat, il est
instable sous charge et vert seul ; rien a voir avec le lot.

────────────────────────────────────────────────────────────
CE QUI RESTE, ET QUI N'EST PAS DE MOI
  - NAV37 : la passe complete en local sur les 4 ecrans, comme M4 l'a demande,
    sur m4/t42-nav37-korrektur-1115. Le point 5.2 ne se verra QUE si M4 pose
    le jeton styles.js : je le dis pour qu'il ne mesure pas un ecran sans la
    ligne et conclue que je n'ai rien fait.
  - M4 : poser (ou non) les deux jetons — styles.js (5.2) et roles.js (T44) —
    et dire OUI (ou non) au SQL des deux droits.
  - toi : le controle des deux branches.
  - l'ASM : la cueillette, apres.
Je ne pose rien, je n'allume rien, je ne lis ni la prod ni le staging, et je
n'ai touche a aucune migration.

