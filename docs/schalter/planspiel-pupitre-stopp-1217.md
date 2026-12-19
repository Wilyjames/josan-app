# planspiel:pupitre_stopp_1217

**Clé** : `read_from["planspiel:pupitre_stopp_1217"]` = "an". AUS par défaut. Clé **client ET serveur** (lue aussi par la migration `20261218450000_bereich_stopp.sql`, `public.zwilling_bereich_stopp_an()`).
Retour : clé absente ou différente de "an" → le Steuerpult tel quel, à l'octet (rendu) ; au serveur, `vernetzung_stufe` rend exactement ce qu'elle rendait (même si une ligne de Stopp existe) et les gestes refusent (55000).
Côté écran, n'agit que là où `planspiel:pupitre_1217` est « an ».

**Profil** : Stopp und „Wieder starten“ je Bereich nur Geschäftsführung (`chefin`); andere Büro-Profile mit Steuerpult sehen den Zustand ohne Knopf. Neue Gesten nur für die Geschäftsführung, sonst Rechte unverändert.

**Pourquoi** : manque relevé par la fenêtre B (aucun Stopp par Bereich dans le pupitre) ; maquette V2 « Selbstständigkeit » (« ein Stopp je Bereich ») ; décisions de la Chefin relayées par la coordination : le Stopp par domaine = Geschäftsführung seule ; « un Stopp doit tout arrêter » ; « Wieder starten » rend exactement l'état d'avant, gardé côté serveur.

**Ce que fait la clé** (lots P4 puis P5, Stopp DUR) :
- Serveur (`20261218450000_bereich_stopp.sql`, inverse `supabase/rollback/20261218450000_bereich_stopp_inverse.sql`) : table `zwilling_bereich_stopp` (une ligne = un Bereich stoppé). Le corps d'avant de `vernetzung_stufe` est renommé `vernetzung_stufe_basis` (inchangé) ; la nouvelle `vernetzung_stufe`, clé AN et Bereich stoppé (paramètre `p_domaene`, sinon `zwilling_ablauf_domaene`), rend `{ stufe 0, quelle « stopp », wirksam 0 }` — ligne propre, ligne Netz d'un pas, Katalogzeile, chaîne et Selbstständigkeit du Bereich comprises. Aucune ligne de réglage n'est touchée : lever le Stopp rend exactement l'état d'avant. Gestes : `zwilling_bereich_stopp_setzen`, `zwilling_bereich_stopp_aufheben` (Geschäftsführung seule 42501, Lohn jamais 0A000, Bereich inconnu 22023, Grund facultatif ≤ 300, Verlauf `stopp:<Bereich>`), `zwilling_bereich_stopp_lesen` (bureau).
- Écran : au-dessus des onglets des Bereiche, « Stopp je Bereich » : une case par Bereich (10) « läuft » / « gestoppt · seit … » ; Lohn « kein Stopp nötig ». « Stopp » → « Ja, stoppen » ; « Wieder starten » → « Ja, wieder starten ». Les autres profils voient l'état, sans bouton.

**Limite** : le moteur Netz v1 (`netz_motor_stufe`) lit ses propres lignes et travaille sur des Abläufe v1 hors `zwilling_ablauf_domaene` (effacés par K8) ; il n'est pas recouvert par ce Stopp. L'affichage des Stufen dans la liste du Steuerpult (lecteur client `src/lib/vernetzung/stufe.js`) ne connaît pas le Stopp : la case du Bereich dit « gestoppt ».

**Pose** : jouer la migration (staging puis prod), PUIS allumer la clé quand le Stopp doit pouvoir servir. Clé AUS : rien ne change.

**Ce que la clé ne fait PAS** : aucune autre clé du moteur, aucune écriture directe, jamais la paie.

**Fichiers** : `supabase/migrations/20261218450000_bereich_stopp.sql`, `supabase/rollback/20261218450000_bereich_stopp_inverse.sql`, `src/modules/planspiel1215/host/pupitre/{stopp.js, StoppLeiste.jsx}`, `src/modules/zwillingRegler/vernetzung/pultPorten.js`, `host/schalter.js` (`pupitreStoppAn`), `docs/schalter/ETAT-CIBLE.json`.

**Bancs** : `src/lib/vernetzung/__tests__/bereich-stopp-pglite.test.js` (serveur), `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-stopp-1217.test.jsx` (écran), `vertretung-pglite` (NACH), `m2-t12`, vernetzung, gardes Planspiel, `planspiel-1215-sicherheit`, en `TZ=UTC` et `TZ=Europe/Berlin`.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — un Stopp par Bereich, Geschäftsführung seule ; « Wieder starten » rend exactement l'état d'avant. Lohn : « kein Stopp nötig » ; rien d'inventé, hors R3. La migration `20261218450000_bereich_stopp.sql` est antérieure à 540100, donc déjà en prod.
**À allumer avec** : `planspiel:pupitre_1217` (écran) et `planspiel:pupitre_probe_1218`.
**Rückweg** : `update public.app_config set value = value - 'planspiel:pupitre_stopp_1217' where key = 'read_from';` → `vernetzung_stufe` rend ce qu'elle rendait, même si une ligne de Stopp existe.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Le Stopp abaisse seulement, il n'écrit aucune paie.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
