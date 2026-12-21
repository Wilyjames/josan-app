# fix:planspiel_innen_handeln_1221

**Clé** : `read_from["fix:planspiel_innen_handeln_1221"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : tout profil qui ouvre un intérieur dessiné (concept:planspiel_innen_univers_1220 AN) de Kraftstoff, Fuhrpark, Material ou Unterkunft (paquet 1, W2) ; paquets 2 à 4 (21.12, C2-INNEN2) : Baustelle, Wochenplan, Berichte (W1), Anträge, Finanzen, Kommunikation, Verwaltung (W3), QM, Signale, Zwilling, Profile (W4), Fahrgemeinschaft, Mitarbeiter, Projekte. Baustelle : l'id de la maison est ramené à celui des Abläufe (`baustelleAblaufId`).
**Rückweg** : clé absente, illisible ou ≠ "an" → `Handeln` rend null : la fiche d'hier à l'octet (banc `lesen/innen/ansicht/univers/__tests__/handeln-1221.test.jsx`, toEqual sur le HTML des 18 intérieurs). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_handeln_1221' where key = 'read_from';`

**Pourquoi** : plainte du Chef (21.12) « Pourquoi les intérieurs ne sont pas faits ? Pourquoi le concept est bâclé ? ». Relevé `docs/plan-1217/compte2/INTERIEURS-ETAT-1221.md` (bus) : en mode « nur Bild », la fiche d'une maison n'offrait AUCUN geste ; les gestes du concept n'étaient que dans l'ancienne Liste, plus affichée.

**Ce que la clé fait** : sous la fiche d'un objet LU, « In der App erledigen » : les gestes du concept (catalogue des Abläufe du domaine) dont l'Ablauf contient CET objet — le lecteur du domaine l'y met d'après l'état lu (ex. Tankbeleg « eingereicht » → Ablauf « Tankbeleg prüfen (Leitstand) » → « Beleg prüfen », « Doppelbeleg freigeben ») — chacun un lien vers le VRAI écran de l'app (sa porte, ses droits, sa confirmation) ; puis « Läuft in » : ses Abläufe, chacun ouvre son intérieur (« Ablauf öffnen »).
**Rien d'inventé** : objet dans aucun Ablauf → « Für diesen Eintrag ist gerade kein Schritt offen. » ; gestes ou Abläufe non lus → « nicht gelesen ». Aucune lecture, aucune écriture, aucune minuterie : le module est pur (`src/lib/fixPlanspielInnenHandeln1221.js`).

**Fichiers** : `src/lib/fixPlanspielInnenHandeln1221.js` (neuf), `src/modules/planspiel1215/lesen/innen/ansicht/univers/handeln1221.jsx` (neuf), `univers/UniversAnsicht.jsx` (une ligne dans la fiche + import).
**Bancs** : `univers/__tests__/handeln-1221.test.jsx` (UTC et Europe/Berlin).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an.**
