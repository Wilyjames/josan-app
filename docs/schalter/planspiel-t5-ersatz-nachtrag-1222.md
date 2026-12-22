# planspiel:t5_ersatz_nachtrag_1222 — Planspiel : un Ablauf remplaçant pour chaque Modell v1 orphelin, pour que ses faits aillent au bout (C2-PS-KONZEPT-T5, mission 4, 22.12.2026)

**Clé** : `read_from["planspiel:t5_ersatz_nachtrag_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/spielNachtrag1222.js` (`nachtragAn`, `nachtragAnlegen`), appelée par `host/spaet.js` ligne 6
(`const machbarkeitAnlegen = (a) => nachtragAnlegen(spielAnlegen(machbarkeit0(a)));`). Table générée :
`host/spielNachtrag1222.gen.json` (`node scripts/planspiel-t5-trous-1222/nachtrag-bauen.mjs`, `--pruefen`).
**Dépend de** `planspiel:t5_ablaeufe_spiel_1222` (mission 3) : sans elle, il n'y a pas de liste à compléter et rien n'est posé.

**Retour / Rückweg** : « aus » ou absente → `nachtragAnlegen` rend l'objet tel quel : `spielAblaeufe` / `spielAblauf` restent ceux de
la mission 3, à l'octet. Retrait complet : supprimer `spielNachtrag1222.js`, `spielNachtrag1222.gen.json`, `nachtrag-bauen.mjs`,
leur banc, et `nachtragAnlegen(` … `)` de la ligne 6 de `spaet.js`.

**Pourquoi** : COORD2 (22.12) : « Mission 4 : les 13 Modelle v1 sans remplaçant. Pour chacun, crée l'Ablauf remplaçant dans le
catalogue 1217, avec des sources lues ou « nicht gelesen », sans rien inventer, pour que ses faits aillent au bout. » Le catalogue
1217 (`docs/ablaeufe-1217/KATALOG.json`, `alt[]`) juge ces Modelle « veraltet », `durch: []`, parce que l'app n'a **aucun geste**
pour eux (pas d'écran, pas d'écriture) ; leurs 19 faits du Netz s'arrêtaient à « Der Zwilling erkennt es ».

## Ce que fait la clé AN

- Le lecteur d'histoires reçoit 13 Abläufe « T5N.<id> » (catalogue 1217, complément Planspiel) et leur alias sous l'id v1 :
  altfall_klaerung, auslagen, ausschreibung_angebot, eingangsrechnung, jahresabschluss, projekt_wochenstatus, prozess_verbesserung,
  qm_jahresbewertung, rechnung_verfolgung, steuer_finanzamt, storno_ausgangsrechnung, strafzettel, ust_bwa.
- **Sources, rien d'inventé** : chaque pas = le pas du Modell v1 tel que la ville l'a lu en prod (`docs/planspiel-1215/daten.json`,
  `listen.ablaeufe` : Funktion, profil, titre, Frist en Werktage, Teile) ; le nom = la fiche (`lesen/fiche.gen.json`, `abl.<id>`) ;
  le geste de l'app : **« nicht gelesen »** (le catalogue le dit : il n'y en a pas). Un pas de la Lohnbuchhaltung reste gris.
- Les protections ne changent pas : elles sont portées par les faits (Schutz : personne, argent…), pas par l'Ablauf ; un fait
  protégé attend toujours un humain.
- **Fin financière du chapitre 09** : `rechnung_verfolgung` et `storno_ausgangsrechnung` sont ici (COORD2, 22.12, 08:01Z). La partie 9
  du bloc crise de C2-KONZEPT (`planspiel:krise_finanzende_1222`) lit le registre des factures ; ce n'est pas un Ablauf jouable.
- Hors de cette clé : `inventur` (veraltet, sans remplaçant) n'a pas de
  Modell v1 lu : listé dans `fehlt`, non joué.

## Empfehlung

**Empfehlung: an** — avec `planspiel:t5_ablaeufe_spiel_1222` et `zwilling:autopilot_1214`. Le jour où le catalogue 1217 reçoit un
vrai Ablauf pour l'un d'eux, le générateur le retire du Nachtrag (il ne garde que les Modelle sans remplaçant présent).

## Bancs

`src/modules/planspiel1215/host/__tests__/spiel-nachtrag-1222.test.js` (UTC et Europe/Berlin) ; relevé Chromium :
`node scripts/planspiel-t5-trous-1222/releve.mjs --stufe=4 --an=planspiel:t5_ablaeufe_spiel_1222,planspiel:t5_ersatz_nachtrag_1222,zwilling:autopilot_1214`.
