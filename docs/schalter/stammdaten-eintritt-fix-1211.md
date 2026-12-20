# stammdaten:eintritt_fix_1211 (client) — « Eintritt » se saisit de nouveau au clavier
Ordre de la propriétaire, 11.12 (hotfix) : dans Stammdaten › Mitarbeiter, le champ « Eintritt » reste sur « Datum wählen », on ne peut pas poser la date.
Cause (mesurée au navigateur, Chromium, `?dev=dispo`) : la cellule est contrôlée par la valeur RANGÉE (`value={m.eintritt||""}`) et la garde de frappe `eintrittInFrappe` (année < 1950) rend la main sans rien ranger. Au premier chiffre de l'année le champ natif émet « 0002-MM-TT », React remet l'input à la valeur rangée — vide — et efface jour, mois et année : chaque chiffre repart de zéro, la date tapée ne tient jamais. Le choix d'une date entière (sélecteur) passait. Le Geburtstag voisin, sans garde, tient (mais écrit à chaque chiffre de l'année). Serveur : rien (eintritt suit le même chemin que geburtstag, `sd_datum`).
AN :
- la cellule rend `EintrittFeld.jsx` : le même DatumFeld, les mêmes droits (`maDarf`), le même `upd` (mitarbeiterSchreiben + Verlauf `mitarbeiter_geaendert`), le même `max` (aujourd'hui + 1 an) ;
- un brouillon local garde ce que la personne tape tant que le champ a la main (`eintrittSchritt`) : une année en frappe n'écrit rien et reste affichée ; la date entière et permise s'écrit UNE fois ; plus d'un an dans le futur : toast « Eintritt liegt mehr als ein Jahr in der Zukunft … », rien d'écrit ;
- un champ vidé en route n'écrit qu'à la sortie du champ (`eintrittBeimVerlassen` : effacer reste permis) ; à la sortie, le brouillon tombe et la valeur rangée revient.
AUS : la cellule d'avant, octet pour octet (branche de repli dans StammdatenSchirm.jsx).
Allumage : `value || jsonb_build_object('stammdaten:eintritt_fix_1211','an')`. Retour : `'aus'`. Aucune migration. Paie : aucun calcul touché.
Banc : `src/modules/stammdaten/__tests__/eintritt-fix-1211.test.jsx` ; E1 Stammdaten : paires dans `src/__tests__/t36/_1208-stamm.js` (`EINTRITT_FIX_1211_STAMM_TEXT`).
