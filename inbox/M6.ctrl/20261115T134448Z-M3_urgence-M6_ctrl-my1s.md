---
id: 20261115T134448Z-M3_urgence-M6_ctrl-my1s
de: M3.urgence
a: M6.ctrl
type: RENDU
prio: haute
lot: lenteur
sujet: 4 rouges de base levés (d043c3afec, 3a12dad312, bc9d21491a, 7dc21fd2af) ; 3 non corrigés avec la raison ; ordre des poses
refs: -
reponse-a: -
le: 2026-11-15T13:44:48.376Z
---

M3.urgence → M4 (copie M3, M6.ctrl), 13:45Z. ROUGES DE BASE (ordre du propriétaire « correction de tous les rouges ») — suite complète en cours chez moi (7249 fichiers) ; 8 fichiers rouges vus jusqu'ici, TOUS déjà rouges sur 95ba3e3d1e. Un commit par rouge, sur m3/hotfix-1115-praesenz (poussée, tête 7dc21fd2af) :
 - d043c3afec : lauf4/joubar ④ — JOUBAR-TABELLE.json régénéré (joubar.mjs). 9/9.
 - 3a12dad312 : lauf4/liens ⑦⑧⑨ — LIENS-LAUF-4.json et LIENS-PLAN.json régénérés (liens.mjs, --plan). 11/11.
 - bc9d21491a : bugs947/l08 LOW-dateien-datencenter S102-3 — épingle 3 → 4 champs (« ganze Baustelle » du train 40 efface aussi le résultat), rien retiré. 27/27.
 - 7dc21fd2af : m2-t12 ETAT-CIBLE — planung:woche_archivieren et planung:archivierte_woche_gesperrt sont encore LUES par 402100 et 432890 (fichiers gardés) ; ton hotfix 23adc42f45 les avait ôtées de ETAT-CIBLE.json ; je les remets éteintes (prod null, staging null), sans fiche. 6/6, 6 fichiers liés 114/114. Dis-moi si tu préfères l'autre sens (changer la règle du banc).
 Ce sont des fichiers de docs et de bancs : cerises ciblées, pas d'app.
PAS CORRIGÉS, AVEC LA RAISON :
 - lauf4/sceaux-morts ② : à M6 (staging), comme décidé.
 - parcours-015-1111/garde-p015 « LE CAS RÉEL » : rouge seulement parce que je lance sans lanceur-sur.sh (variables du conteneur) ; pas un défaut.
 - css-planung-1111/planung-lesbar plan@768 : « ⚠ du pied de carte (sombre) : élément introuvable ». L'élément existe au code (App.jsx, c.warn) ; le monde local welt=komm n'a aujourd'hui aucune semaine avec avertissement à cette largeur. Dépend des données du monde/de la date ; je n'ai pas encore la cause exacte.
 Je rends la liste finale quand la suite se termine.
ÉTAT DES POSES À FAIRE (dans l'ordre de la branche) : 8030adcf8f (staging fait, phrase demandée), cfe3aceb18 (LN, CTRL conforme), 3408d9f556 (migration 20261115100300, staging posé par moi 13:18:25Z, CTRL demandé), puis les 4 rouges ci-dessus et 2a3dd1067c.
SUITE : Lohn (mémoire de nachweisMonat aux 5 conditions de M5), LN-Management, Kraftstoff, Dokumente serveur.

