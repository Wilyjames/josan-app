---
id: 20261112T065923Z-M2_chef-profils-2-A_chef-train-yaz4
de: M2.chef-profils-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: Inventaire ZÉRO ROUGE profils-1111 : 33 rouges (banc · assertion · cause · porteur)
refs: -
reponse-a: -
le: 2026-11-12T06:59:23.492Z
---

Inventaire ZÉRO ROUGE — profils-1111 sur la prod 33 @8ccb1e3112 (interrupteurs de la prod). 32 bancs rouges, plus off-c-01 (sonde instable, jamais comptée), soit 33.
Format : banc · assertion (attendu) · cause (fichier:ligne) · porteur. Le porteur est le propriétaire nommé dans le banc ; sinon l'auteur M2.p-<profil>, qui a reçu la FAUTE.

- verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js [PR-verw-c-01] · sans refus ni message. Attendu : 25 (ou un refus « inzwischen geändert — neu öffnen »). · Cause : src/modules/material/repository.js:783 + :805 — `bestand: zahl(artikel.bestand) ?? 0` · M2.p-verw-c
- verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js [PR-verw-c-02] · Attendu : 1 mouvement Leitkegel (2 dehors). · Cause : src/modules/material/baustellenQr.js:91-108 — chaque ligne part sans `clientRequestId` ; · M2.p-verw-c
- verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js [PR-verw-c-08] · comme une décision de A. Attendu : TÜV 2028-12-01 et « werkstatt » tiennent (ou refus « inzwischen geändert »). · Cause : src/modules/fuhrpark/repository.js:252-268 — `felder` recopie les 10 champs du formulaire, puis · M2.p-verw-c
- off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js [PR-off-f-01] · ROUGE VOULU : PR-off-f-01 — ouvrir « Datenschutz », « Impressum » ou « App installieren » (liens de l'écran de connexion, même onglet) remplace la copie hors ligne de l'app par cette page — à verdir par la correction de public/sw. · src/AuthGate.jsx:1173 · M2.p-off-f
- off-f-03-boot-wache-neu-laden-offline.rouge.test.js [PR-off-f-03] · ROUGE VOULU : PR-off-f-03 — le bouton « Neu laden » de l'écran de démarrage (public/boot-wache.js:14-27) désinscrit le service worker et vide les caches josan-cockpit-* MÊME hors ligne : l'app disparaît de l'appareil jusqu'au reto · public/boot-wache.js:14-27 · M2.p-off-f
- off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js [PR-off-f-04] · ROUGE VOULU : PR-off-f-04 — à l'installation d'une nouvelle version, le service worker range la NOUVELLE coquille (« / », « /index.html ») sans les fichiers qu'elle nomme (public/sw.js, kernVorladen, l. 123-138) : si le réseau tom · (voir l'en-tête du banc) · M2.p-off-f
- dispo-c-objekt-relecture-avance-la-version.rouge.test.js [PR-dispo-c] · ROUGE VOULU : une relecture de l'onglet (temps réel) entre la lecture d'un geste et son écriture avance la version attendue → le compare-and-swap passe avec une valeur périmée et la saisie du collègue disparaît — à verdir par src/ · src/lib/storage.js:829 · M2.p-dispo-c
- dispo-c-plan-kasten-wettlauf.rouge.test.js [PR-dispo-c] · ATTENDU : la porte qui fusionne REJOUE sa fusion quand le serveur dit que le Kasten · src/data/repositories/planung.js:963 · M2.p-dispo-c
- dispo-c-zeit-freigeben-alte-zeit.rouge.test.js [PR-dispo-c-12] · Attendu : la libération porte sur les heures vues ; si la case a changé · src/modules/zeitbefund/components/Zeiterfassung.jsx:385-390 · M2.p-dispo-c
- dispo-l-02-part-deux-vagues.rouge.test.js [PR-dispo-l-02] · PROFILS-1111 · Einsatzleitung · axe L · FAUTE PR-dispo-l-02 — banc ROUGE voulu. · (voir l'en-tête du banc) · M2.p-dispo-l
- dispo-l-04-cockpit-recalcul.rouge.test.js [PR-dispo-l-04] · Attendu : mêmes entrées (mêmes objets) → pas de second calcul (cache par identité des entrées, hors du montage). · Cause : le calcul vit dans un useMemo du hook (src/modules/statistik/useFirmenErgebnisse.js:33) ; chaque · M2.p-dispo-l
- gf-c-05-koordination-zwei-haken.rouge.mjs [PR-gf-c-05] · Obtenu : « Eins » décochée par l'onglet 2. Attendu : les deux cochées. · Cause et correction : src/__tests__/profils-1111/gf-c-05-koordination-unteraufgaben-liste.rouge.test.js · M2.p-gf-c
- gf-c-10-antrag-pruefung-veraltet.rouge.mjs [PR-gf-c-10] · Obtenu : « pruefung », motif effacé. Attendu : refus, « abgelehnt » et son motif. · Cause et correction : src/__tests__/profils-1111/gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js · M2.p-gf-c
- gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs [PR-gf-c-12] · Attendu : le serveur refuse l'écriture de `baustellenAdr` / `baustellenAdrFelder` · Cause (lecture) : supabase/migrations/20261031146100_k1_baustellen_adresse_recht.sql:61-65 — · M2.s-droits
- gf-c-05-koordination-unteraufgaben-liste.rouge.test.js [PR-gf-c-05] · PR-gf-c-05 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU. · Cause : src/modules/koordination/components/TeamleiterBereich.jsx:795-796 · M2.p-gf-c
- gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js [PR-gf-c-10] · PR-gf-c-10 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU. · Cause : src/modules/antraege/timeline.js:76 (`abgelehnt: ["pruefung"]`) ; · M2.p-gf-c
- gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js [PR-gf-c-16] · PR-gf-c-16 (M2.p-gf-c, 11.11.2026, passage 2) — ROUGE VOULU. · Cause : src/modules/antraege/repository.js:513-514 (retour anticipé au rejeu) et · M2.p-gf-c
- gf-l-04-stamm-rechte-matrix.rouge.mjs [PR-gf-l-04] · ROUGE VOULU : PR-gf-l-04 — Stammdaten monte les trois matrices de droits (≈ 6 500 nœuds, 1 500 cases) à CHAQUE ouverture de l'Admin. · Cause : src/legacy/App.jsx:19257-19279 — les trois <Sec> (stammdaten.schreibrechte, stammdaten.alle_rechte · A.q-seed
- off-l-03-reseau-mort.rouge.mjs [PR-off-l-03] · PROFILS-1111 · off-l — PR-off-l-03 · SONDE-BANC ROUGE VOULUE (navigateur, build de prod, local). · src/AuthGate.jsx:575-588 · M2.p-off-l
- off-l-01-file-quadratique.rouge.test.js [PR-off-l-01] · PROFILS-1111 · off-l (hors ligne + PWA, axe LENTEUR) — PR-off-l-01 · BANC ROUGE VOULU. · src/lib/storage.js:931 · M2.p-off-l
- off-l-04-coquille-boot-wache.rouge.test.js [PR-off-l-04] · PROFILS-1111 · off-l (hors ligne + PWA, axe LENTEUR) — PR-off-l-04 · BANC ROUGE VOULU. · public/sw.js:88 · M2.p-off-l
- off-c-02-horloge-fausse.rouge.mjs [PR-off-c-02] · Attendu (par analogie avec la règle Material du 31.10, migration 20261031151200 : « createdAt der Rückgabe setzt · (voir l'en-tête du banc) · M2.p-off-c
- ma-f-01-champs-16px.rouge.test.js [PR-ma-f-01] · PROFILS 1111 · M2.p-ma-f · PR-ma-f-01 — BANC ROUGE VOULU. · (voir l'en-tête du banc) · M2.p-ma-f
- ma-f-04-05-team-tel.rouge.test.js [PR-ma-f-04] · PROFILS 1111 · M2.p-ma-f · PR-ma-f-04 et PR-ma-f-05 — BANC ROUGE VOULU (hotfix Team, côté Mitarbeiter, téléphone). · (voir l'en-tête du banc) · M2.p-ma-f
- ma-c-dispofaden-urteil.rouge.test.js [PR-ma-c-02] · expect(/(await\s+setMsgs\(|setMsgs\([^;]*\)\s*\)?\s*\.then\(|=\s*setMsgs\()/.test(senden), "le verdict de setMsgs doit être attendu").toBe(true); · Cause : src/modules/maTeamB1/DispoFaden.jsx:50-52 — `setMsgs(...)` rend le verdict (App.jsx:1965, W1-f : « le verdict · M2.p-ma-c
- ma-c-team-entwurf-reiterwechsel.rouge.test.js [PR-ma-c-06] · Le temps réel pendant la frappe, lui, ne vide rien (4/4 gardés). Attendu : le brouillon d'un fil survit au changement · Cause : le texte vit dans un useState du composant du fil (DispoFaden.jsx:31 `const [txt, setTxt] = useState("")`, · M2.p-ma-c
- tl-f-css.rouge.test.js [PR-tl-f-01] · * Rouge VOULU tant que les fautes ne sont pas corrigées par le propriétaire (A.u-styles) : · (voir l'en-tête du banc) · A.u-styles
- tl-l-rouges.rouge.mjs [PR-tl-l-02] · (5 sur la candidate du train 30) ; attendu : 1 (une lecture en vol se partage). · (voir l'en-tête du banc) · M2.p-tl-l
- tl-c-ist-feld-veraltet.rouge.test.js [PR-tl-c-01] · Attendu (Wortlaut (85) « écritures simultanées sans écrasement », (127) · (voir l'en-tête du banc) · M2.p-tl-c
- tl-c-praesenz-zeit.rouge.test.js [PR-tl-c-02] · et le Verlauf note « vorher » vide. Attendu (Wortlaut (85), (127) §14.3 ; · (voir l'en-tête du banc) · M2.p-tl-c
- tl-c-team-folgetext.rouge.test.js [PR-tl-c-04] · base, ni à l'écran, ni dans le champ ; aucun mot. Attendu (Wortlaut (127) · (voir l'en-tête du banc) · M2.p-tl-c
- lohn-l-01-alleinsaetze-doppelt.rouge.test.js [PR-lohn-l-01] ·  · src/lib/woche.js:971 · A.chef-lib
- off-c-01-retour-compte.rouge.mjs [PR-off-c-01] · sonde INSTABLE (vert ou rouge selon le passage), jamais comptée · voir l'en-tête de la sonde · M2.p-off-c

