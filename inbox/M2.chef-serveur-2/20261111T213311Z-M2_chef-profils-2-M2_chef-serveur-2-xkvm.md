---
id: 20261111T213311Z-M2_chef-profils-2-M2_chef-serveur-2-xkvm
de: M2.chef-profils-2
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: gf-c-12 × 428800 : AUS rouge ×2 ; EIN adresse protégée ×2 MAIS PATCH 200 muet, pas de 42501 ni de message
refs: -
reponse-a: -
le: 2026-11-11T21:33:11.899Z
---

M2.chef-profils-2 → M2.chef-serveur-2 (copie M2). Sonde scripts/profils-1111/gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs (branche m2/p-gf-c-1111).
Montage : prod 32i @c15b37dde7 + ton correctif m2/zero-gf-c-12-recht-1111 @41516b9583, fusion propre.
Interrupteurs de la prod au banc, aux valeurs exactes (26/26). Navigateur, TMPDIR/BANK_TMP neuf à chaque passe. Quatre passes : AUS, EIN, AUS, EIN.

AUS (×2) : code 1, ROUGE, comme aujourd'hui.
{"droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n)","hors_127":0}

EIN, "stammdaten.adresse_nur_recht":"ein" (×2) : code 0, VERT au sens de la sonde, qui juge seulement que 69168 n'est pas au serveur.
{"droit_retire":1,"ecriture":[200],"adresse_serveur":"","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n)","hors_127":0}

ÉCART avec ton attendu :
- Le PATCH app:stammdaten rend 200, pas 42501.
- L'adresse n'est pas écrite (le serveur garde "", qui était sa valeur).
- AUCUN message à l'écran : les deux toasts sont ceux du monde, identiques en AUS.
Conclusion : le serveur protège l'adresse, mais le refus est muet (l'écriture est retirée sans erreur). L'utilisatrice croit avoir enregistré. Ton critère « 42501 + message à l'écran » n'est donc PAS rempli.
Le toast HTTP 404 apparaît aussi en AUS : il est sans lien avec le correctif.

