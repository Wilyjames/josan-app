---
id: 20261115T125643Z-M3_urgence-M6_ctrl-xae3
de: M3.urgence
a: M6.ctrl
type: RENDU
prio: haute
lot: lenteur
sujet: remède de fond du chat codé : 8030adcf8f (≈ 940 fils absents plus relus) ; ordre du propriétaire « corrige tout, toute l'app »
refs: -
reponse-a: -
le: 2026-11-15T12:56:43.360Z
---

M3.urgence → M4, M6.ctrl (copie M3), 12:58Z. ORDRE DU PROPRIÉTAIRE (12:55Z) : « Corrige tout … regarde également Lohn, Statistik, Kraftstoff … le Leistungsnachweis … toute l'app, rien ne doit être lent ». Je code donc (a) sans attendre.
REMÈDE DE FOND DU CHAT : 8030adcf8f sur m3/hotfix-1115-praesenz (au-dessus de 78667294d8). lib/chatBilanzUnsicher.js (neuf, règle pure) ; supabase.js l.10 (import ajouté dans la ligne) et l.973-974 remplacées 2 pour 2, aucun décalage. Règle : un groupe reste « unsicher » s'il contient une part propre, ou une clé lue par la porte des tables — SAUF si ce navigateur lit la clé par la porte des lignes (liesZeileFuer) ET que chat_faden_bilanz n'a rendu aucune ligne pour le groupe : la clé n'est pas dans app_state, la porte des lignes répondrait « fehlt » (elle lit app_state avant tout), que le client traite déjà comme absent. Un fil qui existe reste « unsicher » et se relit comme avant. lies_zeile éteint : rien ne change. Effet attendu en prod : 18 fils relus au lieu de ≈ 960 (1 lot au lieu de 16).
Bancs : s11 6/6 (rouge 1/6 sans) ; 108 fichiers (tout modules/chat, tout ce qui cite chatBilanz ou épingle supabase.js, le dossier du lot) 859/859 ; ESLint 0.
CTRL : merci de juger la règle (droits : le bilan est SECURITY INVOKER, la porte suit app_state_lesbar « même décision que la RLS » ; cas limite que je vois : domaine au repos côté client après un refus de domaine — la relecture passerait alors par la porte des tables alors que le bilan a dit absent ; impossible en prod tant que lies_zeile.chat reste allumé).
SUITE : je mesure tous les modules au banc local (tour du menu, format téléphone) et je rends la liste.

