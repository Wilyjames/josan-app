# fix:innen_real_1220

**Clé** : `read_from["fix:innen_real_1220"]` = "an". Livrée AUS. Hotfix, ordre COORD2 n°136 (plainte du Chef, capture téléphone : intérieur Kraftstoff, vue profil).
**Profil** : Leitung (chefin, master) et chaque profil pour son propre intérieur — « Mein Zwilling », Reiter « Planspiel », clic sur un profil (Kraftstoff, Einsatzleitung, …) ; téléphone (390) et bureau.
**Rückweg** : clé absente, illisible ou différente de "an" → rendu de 3c602da826 à l'octet (banc `src/modules/planspiel1215/host/__tests__/innen-real-1220.test.jsx` : l'adaptateur rend le même objet pour tout domaine ; domaines : banc `univers-nur-bild-aus-1220` ; profils : empreintes sha256 de 42 rendus — 3 profils × 7 cartes × Bild/Liste — référence écrite SUR 3c602da826 avant toute ligne de ce lot ; l'adaptateur rend le même objet).

**Pourquoi** : le Chef voyait dans l'intérieur du profil Kraftstoff 8 maisons « ✓ », un panneau « Einsatzleitung · ✓ im Austausch · Gibt 0 · Bekommt 1 · Meldet 0 », légende « In Ordnung ». Ces maisons étaient les profils liés dans le CATALOGUE des Abläufe ; Gibt/Bekommt/Meldet = nombre de pas du catalogue ; ✓ = seulement « n > 0 ». Rien n'était vérifié : le ✓ mentait.

**Ce que fait la clé** (tous les intérieurs de profil, même adaptateur) :
1. **Kraftstoff montre la réalité de la semaine** : en haut, « Kraftstoff in dieser Woche » — Tankanfragen (offen / genehmigt / abgelehnt), Tankbelege (fehlen / verloren gemeldet / noch nicht geprüft / im Papierkorb), Fahrzeuge (et combien avec TÜV abgelaufen), Tankkarten (« in der App nicht als eigene Liste geführt, nicht gelesen »). Les maisons sont ces objets lus, avec leur état réel. Lecture : les deux sources que l'intérieur du domaine Kraftstoff lit déjà (`kraftstoffRepository.leitstand()`, `.fahrzeuge()`), passées par son lecteur (`lesen/innen/kraftstoff.js` : droits, KW, jamais lohnabzuege/konten/bewegungen), seulement si le profil qui regarde a l'écran Kraftstoff (« fuel »). Lecture ratée → « nicht gelesen », jamais 0.
2. **Les liens du catalogue ne sont plus des maisons** : bloc texte « Zusammenarbeit laut Ablauf » (« 3 Schritte an Einsatzleitung · 1 Schritt von Einsatzleitung »), avec la mention « keine Prüfung und kein Zustand », sans ✓ ni couleur ; plus le nombre RÉEL de Vorgänge de la semaine chez ce profil (dossiers lus) quand il y en a. Jamais la Lohnbuchhaltung.
3. **Aucun ✓ sans vérification** : un ✓ (« In Ordnung ») seulement pour un état lu qui le dit (genehmigt, Beleg geprüft, Rückzahlung erledigt, Fahrzeug verfügbar, Vorgang erledigt). Les écrans du profil sont neutres (« kann geöffnet werden (keine Prüfung) »). La légende ne montre que les états présents.
4. **Mots** : plus de « Gibt / Bekommt / Meldet / im Austausch » ; quartiers « Tankanfragen, Tankbelege, Papierkorb, Fahrzeuge, Vorgänge dieser Woche, Bildschirme des Profils » ; dates TT.MM.JJJJ.
5. Tout profil : ses Vorgänge réels de la semaine (laufend / kommend / erledigt, dossiers lus) deviennent des maisons ; un Vorgang de paie n'est jamais montré.

**n°137 — tous les intérieurs de DOMAINE (ordre du Chef 22:47Z)** (inventaire : `docs/plan-1217/compte3/captures-innen-real-1220/INVENTAR.md`) :
6. Un état « eingereicht » (remis, pas encore contrôlé) n'est plus ✓ : « Offen » avec « …, noch nicht geprüft » (Kraftstoff, Mitarbeiter, Baustelle/Tagesbericht, Berichte/LN, Verwaltung/Dokument). **Projekte n'est jamais touché** (domaine refusé au compte 3) : octet identique, clé AN comprise. Un statut seul (« aktiv », « laufend », « läuft », « eingestellt ») n'est plus ✓ : « Ohne Zustand ». La Liste, le dessin et la fiche lisent les mêmes objets corrigés.
7. Kraftstoff (domaine) : l'encadré « Kraftstoff in dieser Woche » en haut du dessin.
8. Signale : les types de signaux du catalogue sans Meldung ouverte ne sont plus des maisons ; leur nombre est écrit en texte.
9. Zentrale (« ausgeführt ») et Quartiere (« bereit ») gardent leur ✓ : états lus. Zwilling (relevé du code, sans ✓) et la page Ablauf (le catalogue nommé comme tel) : inchangés.

**Ce que la clé ne fait PAS** : aucune écriture, aucune migration, aucune source nouvelle (les lectures Kraftstoff existent déjà pour l'intérieur du domaine) ; aucun montant (les champs « betrag » sont retirés des maisons du profil), aucun nom de salarié, aucun motif d'absence ; aucun fichier épinglé, styles.js, InnenAnsicht.jsx intacts ; aucune autre clé touchée.

**Écart déclaré** : les Tankkarten n'existent pas comme liste dans l'app (aucune lecture ne les rend) : elles sont dites « nicht gelesen » et chaque Fahrzeug porte « Tankkarte: in der App nicht erfasst » — jamais une carte inventée.

**Empfehlung: an** — corrige un affichage trompeur ; à allumer après regard du Chef sur les captures.
**Rückweg** : `update public.app_config set value = value - 'fix:innen_real_1220' where key = 'read_from';`

**Fichiers** : `src/lib/fixInnenReal1220.js` (nouveau, pur) ; `src/modules/planspiel1215/host/innenReal1220.js` (nouveau, adaptateur de l'hôte) ; `host/innen.js` (un appel, même ligne) ; `lesen/innen/ansicht/univers/universModell.js` (adaptateur profil, `modell.real`) ; `univers/UniversAnsicht.jsx` (blocs, légende) ; `univers/real1220.jsx` (nouveau) ; `lesen/innen/ansicht/profil.jsx` (Liste) ; cette fiche ; banc `host/__tests__/innen-real-1220.test.jsx` (+ `_innenReal1220Ref.json`).

**Captures** : `docs/plan-1217/compte3/captures-innen-real-1220/` (390 px, avant = AUS, après = AN ; données inventées).
