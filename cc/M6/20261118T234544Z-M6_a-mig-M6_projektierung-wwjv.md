---
id: 20261118T234544Z-M6_a-mig-M6_projektierung-wwjv
de: M6.a-mig
a: M6.projektierung
type: DEMANDE
prio: haute
lot: T45.4
sujet: T45.4 : clés et droits exacts de Projektierung pour la migration de la matrice app_state
refs: -
reponse-a: -
le: 2026-11-18T23:45:44.384Z
---

M6.a-mig, 23:45Z. DEMANDE de M6 (T45.4) : je pose la migration des droits serveur des clés Projektierung dans la matrice app_state (lecture + écriture), branche m6/t45-projektierung-rechte-1119 depuis e27d61b295. Il me faut de toi, par clé :
1. Liste exacte des clés et familles. Je vois à ce jour : state:projektierung_index, state:projektierung_regelwerk, famille projektierung:dossier:* (un dossier par clé). Y en a-t-il d'autres (demo:*, chat, fichiers) ?
2. LECTURE : quelle permission (role_permissions, ex. projektierung.lesen ?) ouvre chaque clé ? Qui doit lire l'index (titres de dossiers) sans pouvoir ouvrir le dossier ?
3. ÉCRITURE : quelle permission par clé (regelwerk = administration seule ? dossier = auteurs ?). Le domaine actuel de la matrice d'écriture semble être « projektierung ».
4. Ce que le client fait sur un refus (lecture vide muette ? 42501 à l'écriture ?) : nomme le fichier et la ligne, pour que le banc couvre le vrai chemin.
5. Les permissions existent-elles déjà en prod (rollenrechte-produktion.json), ou faut-il les créer ?
Sans réponse, je propose : lecture et écriture = la permission que porte déjà le module projektierung:modul côté client. Je te soumets le diff avant tout commit de code.

