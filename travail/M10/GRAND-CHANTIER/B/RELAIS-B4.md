# RELAIS B4 — lot personal-rechte (passation demandée par M10 le 04.12 ~13:09Z)

> **PÉRIMÉ (04.12 ~13:20Z)** : M10 a annulé la passation ; B4 a repris et continué. L'état à jour est dans `B/personal-rechte.md` (5 défauts corrigés, 3 transmis). Ce fichier reste comme trace.

Branche : `m10/b-personal-rechte-1204` = base prod `origin/m3/hotfix-pjband-1204` @ecb654f141, **aucun commit** (aucun fichier applicatif modifié, aucun banc écrit). Poussée telle quelle pour exister.
Lot (brief §5, ligne B4) : Personal, Rechte, Plansperre — lecture seule côté paie, AUCUNE donnée de paie lue, Plansperre et KW49 : rien ne change (la RÈGLE), droits non modifiés (`roles.js`, `AuthGate.jsx`, gardes serveur : un défaut de droit = décrit pour M3). Gel Istzeit (zeitbefund, Stunden, MaPlan Ist, zeitMeldung).
Rapport final attendu : `travail/M10/GRAND-CHANTIER/B/personal-rechte.md` (une ligne par défaut : circuit, fichier:ligne, scénario, gravité, preuve, corrigé @commit ou transmis à qui). PAS ENCORE ÉCRIT.

## (a) Sources lues
- Bus, EN ENTIER : `travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md` (70 lignes), `travail/M10/PROMPT-GRAND-CHANTIER-1204.md` (77 lignes), `travail/M10/ETAT.md` (734 lignes).
- `docs/ANFORDERUNGEN-WORTLAUT.md` (9 651 lignes) : titres listés ; lues : l.2399-2441 (« 08.08.2026 — Répartition des profils et des accès ») ; l.7710-7720 et 7878-7884 (clauses 390 et 409 : la Verwaltung invite les Mitarbeiter, `darfMitarbeiterEinladen`, `admin-accounts` EINLADE_ROLLEN ; setRole/setDroles/resetPassword/setActive/delete restent Master et Chefin). NON lues : les autres sections Personal/Abwesenheit (l.1412-1551 « Abwesenheiten : Übersicht, saisie bureau… » à lire EN ENTIER par le successeur ; grep « sperr »/« Nachweis »/« Personalakte » pas fait à fond).
- Code lu par moi (B4) : `src/modules/rechte/RechteJeKonto.jsx`, `ModuleJeProfil.jsx`, `RechteMatrix.jsx`, `zuruecksetzen.js`, `neuesPasswort.js`, `matrixSicher1122.js` (entiers) ; `src/lib/rechte.js` l.60-321 ; `src/lib/kontenCache.js` (entier) ; `src/modules/verwaltung/einladung.js` (entier) ; `src/modules/stammdaten/StammdatenSchirm.jsx` l.545-620 ; grep de `supabase/functions/admin-accounts/index.ts` (actions, gestion d'erreur).
- Audit Plansperre (sous-agent, lecture seule) : `plansperreLage.js`, `plansperreFunktion.js`, `components/PlansperreJeFunktion.jsx` (entiers) ; `VerwaltungBereich.jsx` l.120-160, 480-512, 550-592, 674-700, 980-1000, 1130-1225 ; `verwaltung/logic.js` l.24-35, 155-206, 266-360, 405-530 ; `verwaltung/repository.js` l.563-672, 2600-2650, 3430-3460, 3660-3845 ; `verwaltung/hooks.js` 1-140 ; `medizinUrteil.js` 55-281 ; `angefragteSperren.js`, `nachweisUebernahme.js` (entiers) ; `einsatzsteuerung/logic.js` 315-335, 448-600 ; `ma-profil/nachweisStand.js` (entier) ; `stammdaten/onboardingCheckliste.js` 60-140 ; `assistent/planBestaetigt.js` 55-110 ; `src/data/repositories/planung.js` 470-500, 1975-2035 ; migrations 20261111429900 (entière), 20261111429950 l.1-66, 20261110112000 (ma_voraussetzung_offen, dernière déf.), 20261110111100 (ma_gesperrte_funktionen, dernière déf.), 20261111400100 l.190-215 (dokument_typ_gedeckt, jour de Berlin), 20261109070100 (mitarbeiter_planbar_setzen, dernière déf.), 20261130030000 l.1-140 (dokumente_ablauf_pruefen) ; banc `src/__tests__/audit-plan-1111/plansperre-lage-ohne-funktion.rouge.test.js`.
- Audit Personal (sous-agent, lecture seule) : stammdaten/** (neueFiche, mitarbeiterAnlegen, kontoUmhaengen + edge admin-accounts l.1119-1162, eintritt, austrittDokumente), `VerwaltungBereich.jsx` (MaDokumente l.536, 1038-1142, 1375 ; Urlaub l.1747-1959), `verwaltung/repository.js` l.774-855 (dokumentSpeichern), l.2000 (urlaubSpeichern), `hooks.js` l.150, `urlaubSaisieFest.js` l.46-55, `abwesenheit/components/UrlaubAenderungen.jsx` l.25-48, abwesenheit (erfassen/entscheiden/zurueckziehen/aenderungSchreiben, rueckzugGlocke), `notifications/repository.js` 906+, `lib/stammdaten.js#mitarbeiterEntfernen`, `jahreswechsel.js` 110-112, `ablaufBestand.js` 47/124. Comparaison d'une seule ligne : `src/modules/lohn/bueroPersonal.js:327` (aucune donnée de paie lue).
- Complément audit Personal (plages approximatives, de mémoire de l'agent) : stammdaten entiers : eintritt.js, archivRueckgaengig.js, stammVorladen.js, kontoUmhaengen.js, ficheLuecken.js, OnboardingCheckliste.jsx, FicheLueckenHinweis.jsx, KontoUmhaengen.jsx ; onboardingCheckliste.js 60-121 ; StammdatenSchirm.jsx 318-382, 400-530 (Austritt), 1119-1148. verwaltung entiers : hooks.js, personalLeseReprise1122.js, neueFiche.js, mitarbeiterAnlegen.js, austrittDokumente.js, pruefungGlocke.js, nachweisUebernahme.js, anforderungGlocke.js, scheinNachzug.js, notfallkontakt.js, urlaubSaisieFest.js ; ablaufBestand.js 1-135 ; jahreswechsel.js 95-137 ; BefaehigungFelder.jsx 25-60 ; logic.js 24-60, 95-135, 673-688, 735-830, 1098-1125, 1232-1237 ; schulungPose.js 100-175 ; repository.js 50-75, 515-520, 770-870 (dokumentSpeichern), 1085-1200 (mitarbeiterEntfernt), 1262-1330 (dokumentPruefen), 2610-2740 (dokumentAblaufMelden) ; VerwaltungBereich.jsx 170-200, 236-300, 530-540, 956-1160, 1230-1240, 1300-1375, 1741-2040, 3047-3108. abwesenheit entiers : urlaubGenehmigung.js, rueckzugGlocke.js, zurueckziehenMaId.js, antragMaId.js, aenderung.js ; repository.js 55-270, 385-484 ; UrlaubAenderungen.jsx 1-90. ma-profil : nachweisEingangGlocke.js entier, ProfilMaquette.jsx 270-310. Autres : lib/dates.js (exports), lib/stammdaten.js 200-275, lib/funktionsliste.js 97-122, lib/befaehigungen.js 198-212, components/DatumFeld.jsx, notifications/repository.js 335-358, 898-917, 2040-2075, legacy/App.jsx l.3993, 6063, 19597, edge admin-accounts 1115-1185, migrations 20261027001100 et 20261027030100.
- NON lus (Personal) : StammdatenSchirm comptes 540-760 et Rechte ; BaustellenAdressenPanel, StammKopf, StammMaZeile, VerbundenTiroir, austrittLohnGlocke.js ; repository.js funktionenSetzen, schulungSpeichern, urlaubVerbuchen/urlaubStornieren, dokumentAnfordern ; schulungAvis, schulungDatumPflicht, schulungMonatZu, leseFehlerUrteil, sichereLesung ; MedizinischTab, SchulungenTab, FunktionsListe ; pflichten (grep seul) ; ma-profil ProfilTeamNachweise, meineDokumente, anforderungKarte ; migrations glocke_senden, glocke_zurueckziehen, trg_15v.
- Pistes NON vérifiées laissées par l'audit Personal : même famille que Q1 dans MedizinischTab, SchulungenTab, FunktionsListe ; Austritt `fi === -1` dans StammdatenSchirm (~l.455, fiche déjà disparue → Verlauf et cloche Lohn en double ? — cloche Lohn : prudence paie) ; `mitarbeiterEntfernt` écrit `state:verwaltung` hors file avec un état lu plus tôt (sSet) ; `dateiNachreichen` (ProfilMaquette.jsx:296-300) jette en silence le fichier choisi quand un envoi est déjà en vol.
- NON lus (Plansperre) : `papierkorb/logic.js` (seule l.129) ; `medizinOriginal.js` ; `pflichtAusnahme.js` ; corps de 20261111429950 l.68-280 (plan_sperre_zeile_pruefen, zuweisung_wache, greffe ③) ; contexte de la porte du Wochenplan dans `src/legacy/App.jsx` (fichier interdit en écriture) ; corps complets de `dokumentSpeichern`/`dokumentPruefen` (repository l.774, l.1276) pour le candidat P2.

## (b) Circuits
- Rechte : parcouru (écrans Rechte, lib/rechte.js chargement + temps réel + je_konto, kontenCache, invitations Stammdaten). **Aucun défaut prouvé.** Tout est gardé et documenté (paginé, numéros de lecture, relecture après écriture, toasts d'erreur). Edge `admin-accounts` = périmètre M12 (OF-2/OF-3, brief §2) : NE PAS TOUCHER, seulement décrire.
- Plansperre : parcouru par l'audit (voir candidats P1-P8). La RÈGLE ne change pas ; seuls les défauts de circuit autour (toast, cloche, recalcul) sont corrigeables.
- Personal : parcouru par l'audit (candidats Q1-Q7).
- Pas encore parcourus : Abwesenheit côté écran Lohn/Büro (hors gel ? à vérifier : NE PAS toucher Istzeit), Postfach/Glocke de bout en bout pour les cloches serveur (pglite), cron `dokumente_ablauf_pruefen` en pglite.

## (c) Défauts — AUCUN prouvé par banc à ce jour, AUCUN corrigé
Certitude donnée par les audits (lecture de code). Chaque ligne exige un banc rouge AVANT correction.

Plansperre :
- **P1 (certain, moyenne)** `src/modules/verwaltung/components/PlansperreJeFunktion.jsx:69` : toast « ✓ Plansperre gespeichert » sans condition après `await vw.dokumentTypSpeichern(...)`. Le même appel dans DokumentTypen (`VerwaltungBereich.jsx:678-681`) passe par `stempelNehmen()`/`ehrlichMelden()` (définis l.137-147) car `sSet` ne lève pas quand session morte / écriture retenue / hors ligne. Scénario : poste hors ligne, case 200 × Prüfungsschein → « streng » : « ✓ » affiché, rien parti. Attendu « ⚠ WARTET_TEXT » ou « ⛔ ». Aucun banc n'épingle ce texte. Preuve : banc jsdom, interrupteur `plansperre.je_funktion` = « ein », `navigator.onLine=false`, `vw.dokumentTypSpeichern` résout → on obtient « ✓ ». Correction probable : réutiliser stempelNehmen/ehrlichMelden (vérifier qu'ils sont exportables sans toucher VerwaltungBereich — sinon copier la logique dans le .jsx ; ne change pas la règle). Fichier à inscrire : PlansperreJeFunktion.jsx | B4.
- **P2 (certain selon l'audit, moyenne)** `src/modules/verwaltung/repository.js:3716` et `:3837` : `nichtPlanbarGlockenRaeumen` n'a qu'un appelant, `dokumentRegelSetzen`. La cloche MA `nicht-planbar:auch_fehlend:<ma>` reste quand le Nachweis arrive et est contrôlé (geprueft), jusqu'au prochain changement de régime. Le commentaire l.3660-3700 (§11.1) dit que l'émetteur retire sa cloche quand le fait est réglé. Preuve : sur le modèle de `src/modules/verwaltung/__tests__/agenten-be-sperrregel-die-glocke-nicht-planbar-kannte-keinen-rueckweg.test.js` : dokumentRegelSetzen → dokumentSpeichern → dokumentPruefen("geprueft") → `meldungenVomTyp(["nicht_planbar"])` contient encore la cloche. À CONFIRMER d'abord en lisant les corps complets de dokumentSpeichern (l.774) et dokumentPruefen (l.1276). Correction = appeler le ménage existant après dokumentPruefen geprueft (pas de changement de règle). repository.js : vérifier FICHIERS-PRIS (pas pris à 13:10Z).
- **P3 (certain au niveau code, faible-moyenne)** `PlansperreJeFunktion.jsx:45-47` : `useMemo` dépend de `[code, mitarbeiter, vw.maDokumente, typen, vw.maFunktionen, einstellungen]`, ni de `medizinStand()` ni du jour. Les écrans voisins incluent `medTakt` (`VerwaltungBereich.jsx:986`, `:995`). Prouvé en node (script med.mjs ci-dessous) : profil einsatzleiter, fonction 425, avant réponse serveur `{gesperrt:["Anna Fiktiv"]}`, après `medizinAbwarten()` `{gesperrt:[]}` → l'écran reste « 1 gesperrt ». Même défaut `MaDokUebersicht` (`VerwaltungBereich.jsx:589`). Preuve écran : banc jsdom sur `data-testid="plansperre-lage"`.
- **P4 (probable)** `PlansperreJeFunktion.jsx:55-59` + `medizinUrteil.js` (`maPlanbarVerdeckt`) : sous un profil sans droit médical, le dialogue « Sperre verschärfen? » est sauté pour une case medizinisch (cache serveur 60 s FRISCH_MS calculé avec l'ancienne liste ; cache non vidé après dokumentTypSpeichern). Non vérifié qu'un tel rôle existe. Touche de près la règle : prudence, sans doute à transmettre.
- **P5 (prouvé en node, À TRANSMETTRE à M3 : touche le jugement)** `src/modules/verwaltung/logic.js:27-34` `tageBis` = minuit LOCAL vs serveur `server_heute()` jour de Berlin. tz.mjs : jetzt 2026-12-03T23:30Z, ablaufAm 2026-12-03 → TZ=UTC tageBis 0 planbar true ; TZ=Europe/Berlin tageBis −1 planbar false. Précédent : `tageBisBerlin` (Fuhrpark). Pratiquement sans effet (postes en Allemagne).
- **P6 (probable, à transmettre M3 : serveur)** migration 20261109070100 `mitarbeiter_planbar_setzen` : texte de cloche toujours « Ein Voraussetzungs-Dokument ist abgelaufen » même si pièce ABSENTE ; au retour planbar aucune cloche retirée (seulement log_event). Preuve pglite proposée.
- **P7 (faible)** `plansperreFunktion.js:82` `stufeVon` ne lit pas l'interrupteur, alors que `:149`/`:156` (strengFuer/hinweisFuer) rendent [] sous AUS → l'écran sous AUS montre des niveaux non appliqués. Bandeau AUS atténue. Ne pas corriger (Plansperre).
- **P8 (connu, déclaré)** F-PLAN-01 : `verwaltung:plansperre_zelle_auf_stand_1119` AUS → deux cases du même type avant refresh : la seconde efface la première. Déjà sous clé ; rien à faire.
- Hors circuit (faible) : `onboardingCheckliste.js:66` : pièce remplacée jamais contrôlée → « Nachweise ✗ » alors que maPlanbar dit planbar.
- **F-PLAN-02 (.rouge.) FERMÉ** : son test passe (lageFuerFunktion applique mitStandardFunktion).

Personal :
- **Q1 (certitude haute, gravité HAUTE — priorité 1)** `src/modules/verwaltung/components/VerwaltungBereich.jsx:536` `{maId && <MaDokumente vw={vw} maId={maId} …/>}` sans `key={maId}` ; état `fnEdit`, `fnText`, `form` (l.1038-1040) jamais remis à zéro (aucun useEffect). ✎ (l.1375) fait `formSetzen({ ...d, pruefung: undefined })` (id de la pièce de A) ; Speichern (l.1142) envoie `{ ...form, mitarbeiterId: maId }` (maId COURANT) ; `speichernFn` (l.1084-1099) `vw.funktionenSetzen(maId, …fnText)`. On change de personne sans fermer le formulaire par le sélecteur l.524, les radars l.316/377/443/489, l'Übersicht l.627, la recherche l.283. `repository.js:774-855` dokumentSpeichern : `felder.mitarbeiterId = dok.mitarbeiterId`, aucune garde sur changement de porteur ; `pruefung` gardée si date et fichier inchangés. Scénario : A (ma-a) a d1 (Sicherungsposten-Schein, 2027-05-01, geprueft) ; ✎ d1 ; clic sur ma-b dans le radar ; Speichern → d1 devient à ma-b, geprueft : B planbar avec le Schein de A, A perd sa pièce. Même chose pour « Funktionen bearbeiten » (fonctions de A données à B) et « ＋ Dokument hinzufügen ». Correction minimale proposée : `key={maId}` sur `<MaDokumente …/>` l.536 (remonte le composant → formulaires fermés) ; c'est une ligne dans VerwaltungBereich.jsx (fichier partagé : vérifier FICHIERS-PRIS et `git merge-tree` contre M9/M11/M12/M13 ; il n'est pas dans leurs périmètres déclarés). Banc rouge : RTL, rendre MaDokumente via le parent (ou directement le composant si exporté — à vérifier) avec maId ma-a, ✎, re-rendre ma-b, Speichern → `dokumentSpeichern` appelé avec `{id:"d1", mitarbeiterId:"ma-b"}`. Après correction : formulaire fermé, aucun appel. Comportement visible changé = seulement le défaut (le formulaire se ferme au changement de personne) → nu comme hotfix, à argumenter dans le rapport.
- **Q2 (moyenne-haute, moyenne, seulement sous `verwaltung:urlaub_saisie_fest` = « ein »)** `src/modules/stammdaten/StammdatenSchirm.jsx:1148` `onCommit={(v)=>{upd(m.id,"urlaubTage",zahlWert(v)); urlaubAnspruchAusFiche(m.id,zahlWert(v)).catch(console.warn)}}` : upd non attendu ; sur refus de la fiche (l.328-330 toast err + return) le compte de congés est écrit quand même (anspruch 26 vs fiche 24) ; échec du compte avalé ; `urlaubSpeichern` (repository.js:2000) n'invalide pas `["verwaltung"]`. Le chemin voisin juste : `bueroPersonal.js:327` (await mutiere puis urlaubAnspruchAusFiche + urlaubKontoFehler). ATTENTION : congés = proche de la paie (Urlaubsanspruch). Le circuit n'est pas un calcul de paie, mais vérifier avant de toucher ; en cas de doute, TRANSMETTRE à M3 avec preuve.
- **Q3 (moyenne, faible-moyenne)** `src/modules/abwesenheit/components/UrlaubAenderungen.jsx:25-48` : garde double clic = état React (`laeuft`) au lieu d'un ref ; deux clics synchrones sur « ✓ Annehmen » → 2 appels `aenderungEntscheiden`, le second toast d'erreur « Keine offene Änderung mehr » (pas de double débit). La maison documente le piège (`VerwaltungBereich.jsx:1112-1114`, n°420 : « la garde est un ref »). Banc RTL : deux fireEvent.click synchrones → 2 appels. Correction : useRef.
- **Q4 (moyenne-faible)** `src/modules/verwaltung/hooks.js:150` : useMemo deps `[q.data, q.isLoading, fq.data, fq.isError]` sans `q.isError`/`q.error` alors que l'objet expose `lesefehler`, `fehler`, `leseOhneDaten` → après refetch en échec (donnée gardée), `vw.lesefehler` reste false. Consommateur : `StammdatenSchirm.jsx:1119` (checklist d'onboarding juge sur pièces périmées). Banc renderHook (queryFn réussit puis rejette, refetchQueries). Seulement sous `personal:lese_reprise_1122` AN.
- **Q5 (faible)** `VerwaltungBereich.jsx:1752-1758, 1858-1872, 1958-1959` : `faktenFehler` posé jamais lu → « … Jahreswechsel wird übernommen » sans fin si `app:stammdaten` illisible (clé LU_SCHALTER.JAHRESWECHSEL AN). Rare.
- **Q6 (faible, déclaré)** `verwaltung/logic.js:27-34` jour local (= P5) ; `jahreswechsel.js:110-112` `new Date(`${am}T00:00:00`)` local ; `uebertragVerfallWirkt` 2027-03-31T22:30Z → Berlin true / UTC false. Congés : à transmettre, ne pas toucher.
- **Q7 (faible)** `VerwaltungBereich.jsx:1747` `dossierMa` figé au premier rendu (liste vide au montage ou personne partie).

Rechte : aucun candidat (voir (b)).

## (d) En cours à l'arrêt
Rien de tapé. J'allais : 1) inscrire `src/modules/verwaltung/components/VerwaltungBereich.jsx` et `PlansperreJeFunktion.jsx` dans FICHIERS-PRIS ; 2) écrire le banc rouge Q1.

## (e) Suite pas à pas
1. `git fetch origin m10/b-personal-rechte-1204` ; worktree propre (le brief §1 : `git worktree add … ; ln -s /home/user/josan-app/node_modules …`).
2. Lire `docs/ANFORDERUNGEN-WORTLAUT.md` l.1412-1551 EN ENTIER + grep « Personalakte|Nachweis|Plansperre|nicht planbar » et lire chaque section trouvée.
3. Q1 : inscrire VerwaltungBereich.jsx | B4 (bus) ; vérifier `git merge-tree` contre les branches M9/M11/M12/M13 du §2 ; banc rouge `src/modules/verwaltung/__tests__/b4-madokumente-personwechsel.test.jsx` ; `key={maId}` ; vert UTC + Berlin ; commit `git -c user.name=M10-B4 -c user.email=m10@bus commit` (sans Co-Authored-By/Claude-Session/modèle).
4. P1 : banc rouge puis correction (toast honnête) — inscrire PlansperreJeFunktion.jsx.
5. Q3 : banc + useRef (inscrire UrlaubAenderungen.jsx).
6. P2 : lire dokumentSpeichern/dokumentPruefen complets, banc rouge (modèle agenten-be-sperrregel…), ménage de la cloche après geprueft.
7. P3 : banc + dépendance medizinStand dans le useMemo (même fichier que P1 : commit séparé).
8. Q4, Q2 (si sûr hors paie), Q5, Q7 selon temps ; P5, P6, Q6, P4 → transmis à M3 dans le rapport.
9. Rapport `B/personal-rechte.md` ; push branche ; bus.

## (f) Bancs
- Témoin : `TZ=UTC npx vitest run src/modules/rechte --maxWorkers=1` → 2 fichiers, 11/11 verts (Berlin non lancé).
- Audit Plansperre : le .rouge., `src/__tests__/zero-plansperre-1111`, `src/__tests__/fix-plansperre-client-1111`, `src/__tests__/m2-plansperre-client-2-1111`, `src/modules/verwaltung/__tests__/hotfix-plansperre-1111-je-funktion.test.js` → 9 fichiers, 88 tests verts (fuseau de la machine ; rejouer sous TZ=UTC et TZ=Europe/Berlin).
- Rouges connus : aucun dans le lot.
- Scripts de preuve (scratchpad, perdus avec la machine — texte intégral) :
  tz.mjs :
  ```
  const L = await import("/home/user/josan-app/src/modules/verwaltung/logic.js");
  const jetzt = new Date("2026-12-03T23:30:00Z"); // 00:30 Berlin le 04.12
  const typ = { id: "t1", name: "Schein X", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["200"] };
  const doc = { id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-12-03", pruefung: { status: "geprueft" }, pruefStatus: "geprueft" };
  console.log(process.env.TZ, "tageBis", L.tageBis("2026-12-03", jetzt), JSON.stringify(L.maPlanbar([doc], [typ], ["200"], jetzt, null, {}).planbar));
  ```
  med.mjs :
  ```
  const M = await import("/home/user/josan-app/src/modules/verwaltung/medizinUrteil.js");
  const { lageFuerFunktion } = await import("/home/user/josan-app/src/modules/verwaltung/plansperreLage.js");
  M.medizinProfilSetzen("einsatzleiter");
  M.medizinRpcSetzen(async (fragen) => fragen.map(() => ({ planbar: true, gruende: [] })));
  console.log("verdeckt", M.medizinVerdeckt());
  const typ = { id: "bae", name: "Bahnarzt", kategorie: "medizinisch", pflicht: true };
  const arg = { code: "425", mitarbeiter: [{ id: "m1", name: "Anna Fiktiv", funktionen: ["425"] }], maDokumente: [], dokumentTypen: [typ], maFunktionen: {}, einstellungen: null };
  console.log("1er rendu", JSON.stringify(lageFuerFunktion(arg)));
  await M.medizinAbwarten();
  console.log("après réponse", JSON.stringify(lageFuerFunktion(arg)), "stand", M.medizinStand());
  ```

## (g) Pièges et fausses pistes
- `src/modules/einsatzsteuerung/logic.js` est PRIS par B1 (maPlanbar/sperrGrundText côté plan) : un défaut là → `A-TRANSMETTRE.md`.
- `src/legacy/App.jsx`, `styles.js`, `roles.js`, `AuthGate.jsx`, CSS commune : interdits. `kontenCache` est partagé entre StammdatenSchirm et Mein Konto (App.jsx) — sain (chaque écriture relit).
- Edge `admin-accounts` : M12 (OF-2/OF-3). Ne pas toucher.
- Congés (Urlaubskonto, Jahreswechsel, Übertrag) touchent la paie : prudence, transmettre plutôt que corriger.
- Les sous-agents du modèle précédent sont tombés sur la limite d'usage (429) vers 12:58Z ; relancés en Opus, rendus complets ci-dessus.
- Fichier `A-TRANSMETTRE.md` n'existe pas encore sur le bus (le créer en ajout).

## (h) Questions ouvertes
- Q1 : la correction `key={maId}` ferme un formulaire en cours de saisie au changement de personne (perte de la saisie). Acceptable nu (hotfix) ou sous clé AUS ? Avis B4 : nu, c'est le défaut lui-même.
- Q2 : le circuit Urlaubsanspruch fiche ↔ compte relève-t-il de l'interdit « paie » ? À trancher par la propriétaire/M3.
- Existe-t-il un rôle qui écrit les Dokumenttypen sans droit médical (P3/P4) ?

## (i) Fichiers pris
Aucun fichier pris par B4 à l'arrêt (FICHIERS-PRIS.md non modifié par B4).
