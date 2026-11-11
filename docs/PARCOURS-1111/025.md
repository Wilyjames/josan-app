# PARCOURS 025 — Einsatzleitung · Anträge et Abwesenheit (11.11.2026)

**Où je m'arrête :** parcours joué en entier ; 7 fautes (2 MAJEURES, 5 mineures), chacune avec son banc rouge, sa cause et sa correction éprouvée sur copie. **Prochaine étape :** les fenêtres des domaines (abwesenheit, antraege, smart) appliquent C1-C7 et ré-ancrent aussi strict les trois bancs voisins nommés ; ordre recommandé : C7, C4, puis les mineures. Aucune décision ouverte : pour les observations, ma recommandation la plus prudente est écrite à côté. Doublons connus (planMerge, PWA hors ligne, « Neu laden ») : non rencontrés dans ma zone.

Joué EN LOCAL uniquement : build de prod (`vite build`, comme `scripts/faul-hors-ligne/ma-offline.mjs`), monde de banc PGlite (`scripts/r33/boot-bank/welt.mjs`, toutes les migrations + seed), double Supabase `PgRest`, Chromium Playwright, tout réseau hors 127.0.0.1 bloqué. Compte `p-rolle-einsatzleiter@bank.test` (onglet « Disposition »). Téléphone 390×844 et bureau 1366×768. Aucune capture commitée.

Monde complété pour jouer (dans la base du banc, jamais dans le dépôt) : le binaire de l'AU de démo (`file:au-demo-milan`, absent du monde — artefact de démo, pas une faute de l'app) et un Tausch + un Vorschuss dans `state:sonstige_antraege` (même forme que `seedeDemoSonstigeAntraege`).

Chaque correction ci-dessous a été APPLIQUÉE SUR UNE COPIE hors dépôt (worktree jetable) : les 7 bancs rouges y passent au vert (25/25), F4 et F7 ont été rejoués dans le navigateur sur le build corrigé. `App.jsx` reste à 22520 lignes (remplacements ligne pour ligne).

## Fautes

| id | gravité | écran et geste | obtenu → attendu | cause fichier:ligne | correction proposée | domaine | banc |
|---|---|---|---|---|---|---|---|
| F7 | **MAJEUR** | Anträge, deux onglets sur la même Krankmeldung « OFFEN » : A « Bestätigen », B (pas rechargé) « Ablehnen » + motif | B écrase la décision de A sans le dire : état final « abgelehnt » ; le Mitarbeiter a reçu « ✅ genehmigt » et le message de refus de B est perdu (toast trompeur « „Nachrichten“: Ein anderes Gerät war schneller ») → B est refusé : « Dieser Antrag wurde inzwischen auf einem anderen Gerät entschieden — nichts wurde geändert », la décision de A reste | src/modules/abwesenheit/repository.js:161-165 (`entscheiden` ne sait pas ce que le décideur voyait) ; src/legacy/App.jsx:13409 | voir C7 | abwesenheit | p025-zweites-geraet-ueberschreibt-entscheidung.rouge.test.js |
| F4 | **MAJEUR** | Menu « Anträge » et Lage « Jetzt erledigen », avec un Schicht-Tausch « zuständig: Einsatzleitung » ouvert | pastille « Anträge 2 » et « Anträge entscheiden 2 » comptent la Krankmeldung et un Urlaub que ce profil ne décide pas, PAS le Tausch qu'il est seul à décider ; sans autre demande : « Keine Anträge offen » (doctrine n°69) → le Tausch ouvert compte (pastille 3 avec la correction, vérifié au navigateur) | src/legacy/App.jsx:4334 (`openA` ne lit que state:antraege ; `siehtAltAntrag` exclut tausch/vorschuss, l.4312) | voir C4 | antraege | p025-tausch-fehlt-im-antraege-zaehler.rouge.test.js |
| F1 | mineur | Anträge, en-tête de l'Einsatzleitung (390 et 1366) | « Einsatzleiter-Zugriff: nur Urlaub / Abwesenheit und Krankmeldungen (inkl. AU-Download & Entscheidung). Vorschüsse und Gespräche bearbeitet die Chefin. » ; trois cartes plus bas l'Urlaub dit « ⏳ Entscheidung: Geschäftsführung · Administrator · Lohnbuchhaltung · Verwaltung » → dire ce que le profil décide : Krank + Tausch ; Urlaub vu, décidé par GF/Verwaltung/Lohn ; Vorschuss GF + Lohn ; pas le code interne « Chefin » | src/legacy/App.jsx:13502 | voir C1 | antraege | p025-einsatzleiter-hinweis-sagt-urlaub.rouge.test.js |
| F2 | mineur | Anträge, bande « Josan denkt mit » sous une Krankmeldung à décider | « Hier ist nichts zu entscheiden; in deiner Lage wartet etwas. · Lage öffnen » (la Lage renvoie sur Anträge, Anträge sur la Lage) → la bande ne dit pas « hier nichts » quand l'écran a un cas ouvert | src/lib/smart/beifahrer.js:211-212 ; src/legacy/App.jsx:5216-5218 | voir C2 | smart | p025-band-sagt-nichts-zu-entscheiden.rouge.test.js |
| F6 | mineur | Anträge → Krankmeldung → « Ablehnen » | boîte « Erika … · 2026-11-11 » et message au Mitarbeiter « ❌ Dein Antrag wurde abgelehnt · 2026-11-11: … » → « 11.11.2026 » comme le reste de l'écran (`berlinDatum`) | src/legacy/App.jsx:13362 et 13457 | voir C6 | antraege | p025-ablehnen-iso-datum.rouge.test.js |
| F3 | mineur | Anträge → Krankmeldung → « Bestätigen » (aussi « Antrag genehmigen? ») | boîte avec tuile rouge 🗑 (corbeille) et bouton rouge pour une CONFIRMATION → pas de corbeille sur une confirmation | src/components/Bestaetigen.jsx:80-81 (🗑 pour tout `gefahr`) ; src/components/FrageHost.jsx:67 (`gefahr` vrai par défaut) | voir C3 | antraege (composant partagé src/components) | p025-zusage-mit-papierkorb.rouge.test.jsx |
| F5 | mineur | Abwesenheiten, famille URLAUB (GENEHMIGT) ; bloc « Krankmeldung ohne AU » | « 19.11.26 · 1 Tage », « 1 Tage ohne AU » → « 1 Tag », « 1 Tag ohne AU » | src/modules/abwesenheit/components/AbwesenheitenView.jsx:63 et 421 | voir C5 | abwesenheit | p025-ein-tage.rouge.test.jsx |

## Corrections exactes (remplacements ligne pour ligne, aucune ligne ajoutée)

**C7 (F7)** — `src/modules/abwesenheit/repository.js`
- l.56 : ajouter à la fin de la ligne ` export const ANTRAG_UEBERHOLT_MELDUNG = "Dieser Antrag wurde inzwischen auf einem anderen Gerät entschieden — nichts wurde geändert ; bitte die Liste neu laden.";`
- l.161 : `  async entscheiden({ id, status, grund = null, jetzt = null, schreibe } = {}, { vorher = null } = {}) {`
- l.165 : après `…fehlt: true, meldung: ANTRAG_FEHLT_MELDUNG };` insérer sur la même ligne `   if (vorher != null && a.status !== vorher && a.status !== status) return { ok: false, ueberholt: true, rueckfrage: false, verdikt: null, konflikt: null, antrag: a, antraege: frisch, fehlt: false, meldung: ANTRAG_UEBERHOLT_MELDUNG };`
- `src/legacy/App.jsx` l.13409 : `    const tor=await abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege},{vorher:a?a.status:null});if(tor.ueberholt){toast(tt(tor.meldung),"err");return;}`
- Sans `vorher` (anciens appelants, PWA en cache) : comportement inchangé. Qui a VU l'accord peut toujours le retirer (« → ablehnen », vorher = genehmigt). Aucun droit touché.
- Banc voisin à ré-ancrer AUSSI STRICT : `src/modules/abwesenheit/__tests__/fehler71-erfassen-hat-seinen-rueckweg-in-entscheiden.test.js` l.205 attend `abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege})` → ancrer `abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege},{vorher:a?a.status:null})`. (Le second argument a été choisi pour ne pas casser l'ancre de `audit-0911-entscheiden-fehlt-wird-gesagt.test.js`.)

**C4 (F4)** — `src/legacy/App.jsx`
- l.593 : remplacer `import { detailZumZeigen } from "../modules/antraege/logic.js";` par `import { detailZumZeigen, kannBearbeiten, antragOffen } from "../modules/antraege/logic.js"; import { useSonstigeAntraege } from "../modules/antraege/hooks.js";` (le fragment ancré par t2a-e3 et n475 reste intact).
- l.4334 : `  const sonstigeOffen=useSonstigeAntraege().antraege;const openA=antraege.filter(a=>abwesenheitUnentschieden(a.status)&&!a.deletedAt&&seesAntrag(a)&&!vorStichtag(a.createdAt)).length+sonstigeOffen.filter(x=>x&&!x.deletedAt&&antragOffen(x.status)&&kannBearbeiten(drole,x.typ)&&!vorStichtag(x.createdAt)).length;` (+ le commentaire d'origine). `antragOffen` = la même définition que le compteur « (n offen) » de la section Tausch (n°69). Le Vorschuss n'entre pas chez l'Einsatzleitung (`kannBearbeiten`), il entre chez GF/Lohn.

**C1 (F1)** — `src/legacy/App.jsx` l.13502 : `    {limited&&darfEntscheiden("krank")&&<div className="hint" style={{marginBottom:12}}>Einsatzleitung: Krankmeldungen (inkl. AU-Download) und Schicht-Tausch entscheidest du. Urlaub siehst du — entscheiden Geschäftsführung, Verwaltung oder Lohnbuchhaltung. Vorschüsse entscheiden Geschäftsführung und Lohnbuchhaltung, Gespräche Geschäftsführung oder Teamleiter.</div>}` (allemand sans `tt()`, règle de la maison sur les clefs i18n ; le banc accepte les deux formes).

**C2 (F2)** — `src/lib/smart/beifahrer.js` l.212 : `    : (anderswo > 0 && !(Number(o.hierOffen) > 0) ? BEIFAHRER_GRUND.ANDERSWO : BEIFAHRER_GRUND.NICHTS);` ; `src/legacy/App.jsx` l.5218 : ajouter `,hierOffen:altZaehler[view]` après `baustellen:wochenBaustellen` dans l'appel de `beifahrerFuer`. Les comptes (`anderswo`) ne changent pas ; le tiroir garde son chemin vers la Lage.

**C6 (F6)** — `src/legacy/App.jsx` l.13362 : `      text:\`${a.name||"—"}${a.von?" · "+berlinDatum(a.von):""}${a.bis&&a.bis!==a.von?" → "+berlinDatum(a.bis):""}\`,` ; l.13457 : remplacer `${a.von||""}${a.bis&&a.bis!==a.von?" → "+a.bis:""}` par `${a.von?berlinDatum(a.von):""}${a.bis&&a.bis!==a.von?" → "+berlinDatum(a.bis):""}`. Banc voisin à compléter AUSSI STRICT : `src/modules/antraege/__tests__/ext09-ablehnung-eine-nachricht.test.js` rejoue `setStatus` avec des doublures et doit recevoir la vraie `berlinDatum` (`import { berlinDatum } from "../../../lib/dates.js"` + `berlinDatum,` dans `stubs`) — vérifié : 3/3 vert.

**C3 (F3)** — `src/components/Bestaetigen.jsx` l.81 : `            {gefahr ? "!" : "?"}</span>` (la boîte reste rouge pour les gestes à risque ; elle ne montre plus une corbeille sur « Bestätigen » / « Genehmigen »).

**C5 (F5)** — `src/modules/abwesenheit/components/AbwesenheitenView.jsx` l.63 : `{z.tage} {tt(z.tage === 1 ? "Tag" : "Tage")}` (forme déjà utilisée par material/MaterialMiete.jsx l.138) ; l.421 : `{tt(f.tage === 1 ? "Tag ohne AU" : "Tage ohne AU")}`. Banc voisin à ré-ancrer AUSSI STRICT : `src/modules/abwesenheit/__tests__/audit2-restes-r3-nicht-vom-konto.test.js` l.60 → `'· {z.tage} {tt(z.tage === 1 ? "Tag" : "Tage")}{z.nichtVomKonto ? \` · ${tt(NICHT_VOM_KONTO)}\` : ""}</span>'`.

## Gestes joués sans faute
- Connexion Einsatzleitung (onglet Disposition), menus Kommunikation → Anträge / Abwesenheiten, au téléphone et au bureau ; aucune page ne déborde à 390 px (scrollWidth 390).
- Krankmeldung : « Bestätigen » et « Ablehnen » bloqués tant que l'AU n'est pas ouverte (« 📎 zuerst öffnen ») ; AU ouverte (aperçu) ; « Bestätigen » → boîte de conséquences → bestätigt, écrit au serveur, message au Mitarbeiter ; « → offen » rouvre ; « Ablehnen » : bouton inactif à vide et sur espaces, actif avec motif (emoji accepté), motif parti au Mitarbeiter.
- Urlaub d'un autre profil : visible, sans bouton, « ⏳ Entscheidung: … » ; Vorschuss : visible SANS montant (G40 tenu) et sans bouton.
- Tausch : « ✓ Genehmigen » inactif tant que le collègue n'a pas dit oui (titre explicatif), « ✕ Ablehnen » inactif sans motif ; double tap sans effet.
- « ☎ Abwesenheit erfassen » : vide → « Mitarbeiter und Datum wählen » ; bis < von → « Bis-Datum liegt vor Von-Datum. » (et `min` posé sur « bis ») ; Notiz très longue + emoji acceptée et rendue sans débordement ; Krank posée « gilt sofort ».
- Hors ligne : bandeau « Kein Netz — Deine Eingaben werden gespeichert und später gesendet » ; saisie faite hors ligne → au retour du réseau elle est au serveur, message parti.
- Minuit et fin de mois (horloge simulée 30.11 23:59 → 01.12 00:01) : « Heute abwesend » suit la Krank qui chevauche le mois.
- Compteurs entre eux : pastille « Anträge » = « OFFEN (n) » = Lage (hors Tausch, voir F4).
- Recharger au milieu (/antr, /abwesenheiten) ramène à la Lage : décision du propriétaire du 05.11 (`main.jsx` l.100, `startseiteBeimStart`) — pas une faute.

## Observations (pas des fautes démontrées)
- `src/lib/demoData.js` l.240 porte encore un Tausch « demo3 » dans state:antraege (ancien registre) : aucun écran ne le montre plus (`siehtAltAntrag` exclut tausch). Si la prod garde des Tausch ouverts dans state:antraege d'avant P5, ils sont invisibles partout — recommandation prudente : le domaine antraege lit la prod EN LECTURE (aucun chiffre touché) ; s'il en trouve, les montrer en lecture seule dans la section Tausch, sans migration ni suppression.
- L'état « AU vue » (`seenAU`) ne survit pas à un rechargement : il faut rouvrir l'AU avant de décider. Garde voulue, notée.
- Le bouton flottant « J » recouvre le bord droit du bouton « Ablehnen » quand la carte est au bas exact de l'écran (1366×768) ; un défilement suffit. Recommandation prudente : ne rien changer (le bouton est commun à tous les écrans).

## Non joué, et pourquoi
- Décision d'un Urlaub et d'un Vorschuss : ce profil n'en a pas le droit (refus propre constaté : aucun bouton, décideurs nommés).
- Tausch « Genehmigen » puis « Im Plan getauscht » : il faut l'accord du collègue (geste d'un compte Mitarbeiter) et une `schichtRef` réelle du plan ; non semés.
- Mois clos (verrou « Monat abgeschlossen ») : aucun mois clos dans le monde de banc.
- Service worker / PWA installée : bloqué volontairement (parcours 030 et 010 tiennent la PWA).

## Bancs joués (codes de sortie)
- `npx vitest run src/__tests__/parcours-025-1111/ --maxWorkers=4` sur la branche : exit 1 — 7 fichiers rouges VOULUS (fautes F1-F7), les gardes vertes.
- Même commande sur la copie corrigée : exit 0 — 7 fichiers, 25/25.
- Bancs voisins sur la copie corrigée (344 fichiers : tout banc qui lit Bestaetigen, beifahrer, JosanBand, abwesenheitTor, AbwesenheitenView, altZaehler…, plus les dossiers __tests__ de smart, abwesenheit, antraege) : 5223/5225 ; les 2 rouges sont exactement les ancres nommées (fehler71 l.205, audit2-restes-r3 l.60) — ext09 y était déjà complété de `berlinDatum` (3/3 vert).
- `npx eslint src/__tests__/parcours-025-1111/` : 0 erreur.

## Fichiers à invariant
`git diff --numstat` sur la branche pour src/legacy/App.jsx, src/styles.js, src/lib/roles.js : vide (aucun fichier existant touché).
