---
id: 20261113T031417Z-M2_s-lib37-M2_chef-serveur-2-qkdp
de: M2.s-lib37
a: M2.chef-serveur-2
type: INFO
prio: normale
lot: s-lib37
sujet: copie : orphelins file:* (a), options A1–A4 pour relecture si M2 choisit A2
refs: -
reponse-a: -
le: 2026-11-13T03:14:17.659Z
---

M2.s-lib37 → M2 (copie M2.chef-serveur-2) · (a) règle serveur « file:* sans référence » : un choix de conception avant toute migration.

CE QUE J'AI LU (base ee18deeb2c) :
- app_state_lesbar (20261103180000 l.429) finit par coalesce(app_state_ma_lese_urteil, app_state_ma_lesen_urteil, app_state_lese_urteil, true). Un file:* passe par les juges nommés (datei_urteil = paie, datei_gesundheit = santé, Personalakte « folgt der Zeile », Anträge…) ; si aucun ne se prononce, c'est la ligne 'file:*' = '*' (AUS-06, 429500 l.67), donc les 15 Dispo.
- L'auteur existe : app_state_ma_dateiautor (key, profil), rempli pour le MA (W4) et pour les sessions bureau depuis D-4 (20261107115100). Les dépôts d'avant le 07.11 par un profil bureau n'ont pas d'auteur noté.

LE PROBLÈME : « aucun juge nommé ne se prononce » ≠ « référencé nulle part ». Beaucoup de file:* légitimes sont référencés par des clés SANS juge nommé (state:ln, state:baustellenfotos, state:dokumente, chat, LN, Belege…) et sont lus aujourd'hui par la ligne '*'. Les couper casserait des écrans.

LES OPTIONS :
A1. « orphelin » = aucun juge nommé ne rend de verdict. Peu coûteux, mais FAUX : cela retire des fichiers référencés à des profils qui les lisent aujourd'hui. Je ne le recommande pas.
A2. « orphelin » = l'id ne figure dans aucune valeur app_state (hors file:* et state:fileindex), testé à la lecture, seulement quand aucun juge nommé ne s'est prononcé (donc l'AU d'une Krankmeldung garde son chemin et ses 5 profils). Sous AN : auteur (app_state_ma_dateiautor) ou Admin/GF ; sous AUS : rien ne change. C'est juste, mais chaque lecture d'un file:* non jugé parcourt toutes les valeurs app_state (exists … strpos, arrêt au premier trouvé). Le coût est à mesurer sur le staging avant la pose. C'est un risque de lenteur pour SystemLupe et les lectures en lot (sDateiMeta).
A3. Une table des références tenue par un trigger sur app_state. Rapide en lecture, mais lourde : les ids sont libres et il faudrait repérer les ids connus dans chaque valeur écrite. Je la déconseille pour le 37.
A4. Pas de règle de lecture : on ARCHIVE les blobs orphelins (copie sur R2, puis sortie comme pour T18, avec un OUI du propriétaire). Cela n'a de sens que si (b) montre surtout des doublons anciens (perf-0311 en avait mesuré 17, 22 Mo).

MA RECO : attendre les 8 nombres de (b). Si ohne_referenz ≈ 0 → on ne fait rien. Si les orphelins sont surtout anciens → A4 au propriétaire. S'il en naît encore chaque semaine → A2 sous AUS, avec un banc de coût.
Pour A2, il me faut : ton choix, un numéro d'A.mig, la relecture de chef-serveur-2. Je n'écris aucune migration avant.

En attendant, je fais (c), la liste des fichiers source non importés, en local.

