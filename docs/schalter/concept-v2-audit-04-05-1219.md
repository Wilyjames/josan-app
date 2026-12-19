# concept:v2_audit_04_05_1219 — V2 · écarts corrigés de l'audit des chapitres 04 et 05 (compte 2, C2-AUDIT-04-05)

**Clé** : `read_from["concept:v2_audit_04_05_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/ansicht/arbeitsstand.js` (`v2Audit0405An`).
**Empfehlung: an** — un mot de plus à côté du bandeau existant, deux moteurs purs ; ni écriture, ni réseau, ni réglage à faire.

**Profil** : wie die Hosts — Lage (Geschäftsführung, Administrator), Wochenplan (Profile mit der Ansicht „plan“), Dossier, Vergleich und Krise (Zwilling-Steuerung), Planspiel-Stadt. Kein eigenes Recht, keine Namen, keine Beträge.

**Rückweg** : clé absente ou ≠ "an" → `ArbeitsstandMarke` rend `null` ; `tauschVerlauf` et `belegStand` ne sont importés par aucun fichier de l'app → app identique à l'octet (banc `src/modules/v2/ansicht/__tests__/audit-04-05-1219.test.jsx`). `Teile.jsx` n'est pas touché.
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

## Ce que la clé ouvre
- **Concept 5.5 · `ansicht/arbeitsstand.js` + `ansicht/ArbeitsstandMarke.jsx`** : chaque écran V2 affiche en permanence son état de travail, avec les trois mots du contrat `zeit/vertraege.js` ARBEITSSTAENDE : « Arbeitsstand: Real festgestellt » · « Arbeitsstand: Annahme auf Kopie » · « Arbeitsstand: Entscheidung zur Anwendung ». Monté à côté de `<KopieBand />` dans V2Dossier, V2Vergleich, V2Krise, V2LageKopf, V2WochenplanBand, lage/V2LageVoll, stadt/V2StadtSchicht (lignes existantes complétées, aucune ligne ajoutée).
- **Concept 4.1 « Planning » · `ausfuehrung/tauschVerlauf.js`** : accord → inscription au plan → confirmation aux Mitarbeiter → résultat ; aucune étape sautée ; ajout à côté de `wirkung.js` tauschStand (aktiviert, inchangé).
- **Concept 4.2 N28 · `dossier/belegStand.js`** : pièce reçue → association à un engagement CONFIRMÉE → contrôle → acceptation ; une association proposée ou ambiguë reste « nicht zugeordnet » avec ses candidats.

## Valeurs par défaut posées (sources)
- État d'un écran : « kopie » pour Dossier, Vergleich, Krise, Stadt (Planspiel) et la Lage sur copie (ces écrans calculent toujours sur une copie, concept 5.5 « Hypothèse sur copie ») ; « auto » pour Lage-Kopf et Wochenplan = « Real festgestellt » quand `concept:v2_echte_daten_1217` est an, sinon « Annahme auf Kopie ».
- Mots : `zeit/vertraege.js` ARBEITSSTAENDE (aktiviert, lu seulement).
- Échange : la règle « plan changé après l'accord → nouvelle vérification » est celle de `wirkung.js` tauschStand.
- Pièce : un contrôle négatif arrête la chaîne (« Bei der Prüfung abgelehnt ») ; jamais d'association choisie à la place du bureau (concept 5.4).
- Aucun signal créé : rien à relier dans `signale1216/signalPlan.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — aucun élément de cette clé ne lit ni ne déclenche rien sur la paie ou les projets.
