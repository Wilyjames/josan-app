# Mission QM1 — le profil Qualitätsmanagement entre dans l'app (concept Qualitätsmanager, sections 10 à 16 ; Wortlaut 270 ④ et 277)

## À NE LANCER QU'APRÈS LE OUI DE WILFRID

La création du profil est sa décision, écrite noir sur blanc dans la clause 277 et dans la section 16 du concept. Tant qu'il n'a pas répondu aux quatre questions de cette section (le profil existe ou non ; profil à part ou seconde fonction du Teamleiter ; la QM-Freigabe reste aux trois profils actuels ou passe à lui seul ; voit-il la paie), cette mission ne s'exécute pas, et `src/lib/roles.js` ne reçoit pas une ligne. Si la mission est lancée sans cette réponse, le premier geste est de la poser et d'attendre.

## Ce qui fait foi

`docs/KONZEPT-QUALITAETSMANAGER-2026-09-30.md` en entier : les sections 1 à 9 sont la version 1 qui fait foi (Wortlaut 274), les sections 10 à 16 en sont la suite écrite le 01.10 (Wortlaut 277) et portent la matrice, les vues, les cloches et les listes à toucher. Puis `docs/ANFORDERUNGEN-WORTLAUT.md` clauses 270 (les quatre décisions de la revue premium, dont ④ la QM-Freigabe donnée au Teamleiter, à la Geschäftsführung et à l'Administrator) et 277. Puis `docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md`, réformes R9, R11, R13, R14 et R16 (déclaration due le 13.10.2026) : ce profil est le titulaire que ces quatre réformes cherchent. Lis les trois en entier avant d'écrire.

## Le contexte de l'app (mesuré au 01.10.2026)

La matrice et les profils vivent dans `src/lib/roles.js` (1 360 lignes) : `DROLE_LABEL`, `DROLE_IC`, `DROLE_DESC`, `DROLE_ORDER` (treize profils plus l'Administrator), `DISPO_ALLOW` (la liste de vues de chaque profil, dont la première est l'écran d'atterrissage), `DROLE_START`, `ROLE_TOPICS`, `SCHREIB_BEREICHE` (quarante domaines, dont `qm_freigabe` depuis le 01.10), `DARF_RECHTE_AENDERN`.

La QM-Freigabe est déjà construite et en ligne : `src/modules/projekte/qmFreigabe.js` (magasin `state:qm_freigaben`, porte sérielle sous `torWache("qm_freigabe")`, libération d'UNE version, retrait avec motif obligatoire, Verlauf, cloches), `src/lib/kontrolle.js` (`versionsKonflikt`, le manque obligatoire levé par la libération), l'écran de la Kontrolle (`KontrolleVorbereiten.jsx`, `PhaseCSchirme.jsx`, les ancres de `anker.js`), et son banc `src/modules/projekte/__tests__/wortlaut-270-qm-freigabe.test.js`. Tu ne refais rien de cela : tu donnes au profil l'accès à ce qui existe.

Les notifications livrent déjà à un profil nommé (`an: "dispo:<profil>"`, `src/modules/notifications/logic.js`) : aucun registre de cibles à étendre.

Le registre des non-conformités et l'Audit-Probe sont la mission S5 (`mission-s5-audit-probe-nachweis-paket.md`) : si elle est fusionnée, tu lis son domaine et tu l'ouvres au profil ; si elle ne l'est pas, tu laisses sa place vide dans la matrice et tu le dis dans ton rapport. Tu ne construis pas son registre à sa place.

## Ce que tu livres

1. Le profil dans la matrice, et rien d'autre dans `src/lib/roles.js` : `qm` ajouté à `DROLE_LABEL` (« Qualitätsmanagement »), `DROLE_IC`, `DROLE_DESC`, `DROLE_ORDER` (à la place que Wilfrid a dite), `DISPO_ALLOW` avec la liste de la section 12 dans son ordre (`projekte` en premier, donc écran d'atterrissage), `DROLE_START`, `ROLE_TOPICS`, et le niveau de statistiques en lecture sans les montants de paie. Aucun autre profil ne perd une vue, un droit ou son écran d'atterrissage : un banc le prouve en comparant les listes avant et après.
2. Les trois écritures de la section 11, par la table des domaines et jamais par une liste de profils recopiée : `qm` ajouté au `standard` de `qm_freigabe` et de `akte`, et à celui des non-conformités si S5 est là. La règle de séparation de la section 11 (celui qui a libéré un modèle n'accepte pas la correction d'un écart portant sur ce même modèle) est une fonction pure, avec son banc et son témoin.
3. Les cloches de la section 13 : la liste de ce qui sonne chez lui, posée là où l'événement naît (la Kontrolle rendue, le Mangel déclaré corrigé, l'échéance dépassée, la version suivie qui change, la pièce échue sur une Schicht constatée, le LN accepté qui diverge), avec `an: "dispo:qm"`, un identifiant stable qui ne se répète pas, et aucun nom de personne dans le texte d'une cloche que son destinataire n'a pas le droit de lire.
4. La file de décision lue par son périmètre : le filtre qualité de l'écran `entscheidungen`, sans couper la file en deux ni créer une seconde file. Si la file ne porte pas encore de notion de périmètre, tu l'ajoutes comme une lecture, pas comme une copie.
5. Les six langues pour tout ce que tu ajoutes (libellés du profil, des cloches, du filtre), par `src/i18n.auto.js`, sans doublon.
6. Des bancs à deux étages, chacun avec son témoin : la matrice (le profil existe, ses vues sont exactement celles de la liste, son atterrissage est `projekte`, aucun autre profil n'a bougé) ; la porte (le QM libère et retire, un profil hors du domaine est refusé avant le magasin et le refus dit pourquoi, la règle des quatre yeux refuse l'auteur) ; les cloches (chaque événement sonne une fois, chez lui, et pas chez celui qui l'a produit) ; l'écran (les trois gestes sont lisibles par le QM et fermés aux autres, avec leur motif). Gate Sweep zéro rouge, registre des écrans inchangé à vingt-deux écrans, i18n coverage, doublons et logique verts.
7. La vérification au navigateur, à 375, 768 et 1280 px, avec un compte de démonstration portant ce profil : son écran d'atterrissage, sa file filtrée, le geste de libération, et le refus motivé chez un profil qui ne l'a pas. Un banc n'est pas un navigateur.

## Ce que tu ne fais pas

Tu ne touches pas `src/legacy/App.jsx` : les lignes à poser dans l'hôte vont dans ton rapport, mesurées, avant et après, et la fenêtre intégratrice les pose. Tu n'ouvres au profil ni la paie, ni les décisions d'affectation, ni les tarifs, ni le médical au-delà d'un statut, ni le Cockpit System-Health, ni les Stammdaten, ni le réglage des droits. Tu n'appliques aucune migration sur aucun monde. Tu ne crées aucun écran neuf.

## Règles

Arbre séparé, jamais `git push`, jamais `git add -A` (`git add` explicite), commits fréquents en français nommant leurs fichiers, WIP nommé si une limite approche. Aucune donnée personnelle dans le dépôt ni dans les bancs (noms inventés « … Muster », « … Beispiel », chantier « Musterstadt », A-Nummer « A-MUSTER-… »). Gardes jamais affaiblies, `x || {}` interdit, `null` différent de `[]`, S38, six langues. Bancs ciblés seulement (RAM 7,2 Go, rien sous 500 Mo libres). Dans tout document rédigé pour Wilfrid : phrases complètes, tableaux, ni tirets longs ni listes à puces.

## Rapport (structuré, en français)

branche, sha, fichiers, bancs, api, offen (ce qui reste à Wilfrid : la place du profil dans l'ordre d'affichage s'il ne l'a pas dite, le périmètre exact de sa lecture du médical, et qui porte le profil au premier jour), resume. Plus la liste des lignes à poser dans `src/legacy/App.jsx`, mesurées.
