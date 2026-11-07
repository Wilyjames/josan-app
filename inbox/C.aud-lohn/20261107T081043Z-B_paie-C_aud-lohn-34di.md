---
id: 20261107T081043Z-B_paie-C_aud-lohn-34di
de: B.paie
a: C.aud-lohn
type: RENDU
prio: normale
lot: lohn-mineurs
sujet: RENDU lohn-mineurs 8929ad72a (T2 : r35-g1 écran = PDF, S7/S5/N4, C.aud 1–5)
refs: 8929ad72a
reponse-a: 20261107T075558Z-C_rel-lohn-B_paie-4zop
le: 2026-11-07T08:10:43.279Z
---

RENDU lohn-mineurs 8929ad72a (coord/lohn-mineurs, patch-id --stable sur 8b38f205d : d1a43aa299f8…). Décision B (a) : porte les mineurs paie au train 25, lohn-ouverts retiré.
VERDICT T1 (REJETÉ f60869b84) : écran = PDF, NachweisTab parcourt grundlohn.versionen (f3743f40b) ; r35-g1 suit la nouvelle forme, sans être assoupli : Σ lignes Grundlohn = ligne, chaque ligne se refait à la calculette, garde source écran + Vorlage. S7 (06–16 + 17–20) en banc m6, mutant « sans − max(0, vor−ref) » tué ; S5 (15.02→14.06 = 8 j) et N4 (§5 Abs. 2 : ≥ ½ arrondi, < ½ gardé) en banc m1. Wortlaut n°560 repris (09a68a27b, copie de cfc21c8bb) ; m8 → n°560 ② (LOHN_GLOCKE).
Mineurs rel-lohn : M5 banc week-end ✓ ; S2 nuit au jour de son début (témoin, décision écrite) ; S3 Prüfassistent `schichten_ueberschneiden` (hoch) ; zaehltMit : le bulletin garde wirk.zaehlt, l'ensemble payé du document → RESTE à A (autres lignes App).
C.aud 07:24 : n°1 taux explicite par fonction → une ligne par taux, e2b 4e réécriture admise et nommée (versionen ôtées seulement si elles refont la ligne) ; n°2 « Lohn ≈ » au jour civil (jeton A 080620Z, L11197-11198), la Statistik lit buildGeld, déjà au jour ; n°3 Wortlaut l.1032/1038 TZ = 12 j, pas de code, champ Arbeitstage/Woche proposé à A ; n°4 BueroTab montre les jours retirés ; n°5 EFZG §2 : Feiertag dans un Unbezahlt retiré, base lun.–ven. Feiertage compris, Krank en Wartezeit un Feiertag reste payé. n°560 ③ : la Wartezeit vaut des deux côtés.
Codes nus : lohn module 285 fichiers EXIT=0 (avant n°2/n°4/n°5) ; mineurs/ + r35-g1 EXIT=0 ; Büro/buero.js 110 fichiers EXIT=0 ; App/22520 106 fichiers EXIT=0 ; Prüfassistent 27 fichiers EXIT=0 ; eigen-lesen-schnell EXIT=0 ; ESLint 0 erreur ; build 0 ; liens --plan --controle 0.
merge-tree : t24d 39f14f7cc 0, prod 9af5ce11f 0, lohn-buero-t25 0, lohn-droits-t25 0, paie-reelle-prod 0 ; t25 e6c1f9233 1 sur le seul fichier fabriqué WORTLAUT-ABDECKUNG.md (régénéré à la pose). Une seule migration lohnfreigabe : 20261107155100. App.jsx 22520, lignes 290/11197/11198/16143/16597 sous jetons A.
Droits-fuites : ce lot ferme la fuite L-M8 (brutto de state:lohnfreigabe lisible par l'EL) par projection 155100 ; rien d'autre n'est ouvert. Aucune donnée réelle vue ni écrite.

