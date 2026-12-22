# planspiel:krise_finanzende_1222 — Planspiel : la crise jusqu'au résultat financier (concept ch. 9 : Rechnung, Storno, Zahlung, Ergebnis)

**Clé** : `read_from["planspiel:krise_finanzende_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/kriseFinanzende1222.js` (`kriseFinanzendeAn`), dans `host/KonzeptKrise1221.jsx` (une ligne et le
composant `Finanzende`, qui charge `host/KriseFinanzende1222.jsx` seulement clé AN).

**Base** : prod h89 96f4924f755.

**Retour / Rückweg** : « aus » ou absente → « Krise durchspielen » sans partie 9, à l'octet (banc ②) ; rien n'est chargé ni lu.
Retrait complet : supprimer `host/kriseFinanzende1222.js`, `host/KriseFinanzende1222.jsx`, le banc, cette fiche, et dans
`host/KonzeptKrise1221.jsx` l'import, la ligne `{kriseFinanzendeAn() ? <Finanzende … /> : null}`, le composant `Finanzende` et
`useEffect` dans l'import de react.

**Pourquoi** : COORD2 (22.12, trou relevé par C2-PS-KONZEPT-T5) : le chapitre 09 « Une crise complète, du devis au résultat »
n'avait plus d'Ablauf pour la fin financière. La crise du Planspiel (`planspiel:konzept_krise_1221`) s'arrêtait à la
Belastungsprobe et au dossier ; les anciens Abläufe v1 `rechnung_verfolgung` et `storno_ausgangsrechnung` ont été retirés en K8
(`hotfix:alt_weg_1217`, verdict « aucun geste »). Concept : « Exécution constatée ── LN ── validation ── facture reliée ──
encaissement » ; « Les 480 € constituent une prévision révisée jusqu'au rapprochement des montants dus ».

## Ce que fait la clé AN

Planspiel › « Störungen » › « Krise durchspielen » : une partie **« 9 · Bis zum Ergebnis: Rechnung, Storno, Zahlung »**. Le geste
« Von allein abspielen » joue, pas à pas, l'Ablauf de la fin financière pour les Baustellen de la crise :

1. **Rechnung der Baustelle zuordnen** — catalogue `D2.ln.rechnungBestaetigen` / `ln.rechnungBestaetigenMitPlan` : plafond 4 →
   joué « Allein mit Einspruch » (Josan macht es selbst, du kannst widersprechen) ;
2. **Rechnung verfolgen: offen, überfällig** — `D1.app.manuelleRechnung` (signal « Rechnung überfällig » vers la GF) : plafond 1
   → joué « Signal », avec la raison du catalogue ;
3. **Storno** — aucun geste dans l'app (verdict K8) : l'état est **lu** dans le Rechnungsausgang, jamais joué ;
4. **Zahlungseingang erfassen** — `D2.ln.zahlungseingang` : plafond 1 → « Signal » ; raison du catalogue : « Ob Geld eingegangen
   ist, ist ein Fakt des Kontos: nur wer es sieht, trägt es ein: höchstens Stufe 1 » ;
5. **Ergebnis** — bezahlt / offen / überfällig / storniert ; tant que tout n'est pas bezahlt ou storniert : « bleibt das Ergebnis
   eine Prognose ».

À l'écran, aucun numéro de niveau ni raison technique : « Josan macht es selbst, du kannst widersprechen. » / « Josan meldet es; ein Mensch
trägt es ein. », puis la raison en mots simples ; la date de lecture en TT.MM.JJJJ, heure de Berlin.

Pour chaque pas : demandé Stufe 4, joué `min(4, plafond)` — plafonds et raisons **lus** dans `lesen/pupitre.gen.json` (aucun
niveau inventé). Les Rechnungen : le Rechnungsausgang déjà lu par le Planspiel (`state:rechnreg`,
`host/innenFinanzenLesen1220.js`, lecture seule), filtrées sur les Baustellen de la crise ; leur état par la règle du Planspiel
(`lesen/innen/finanzen.js` : colonne vide = « nicht gelesen », jamais 0). **Aucun montant affiché.** Registre absent : « nicht
gelesen ». Profil sans la sicht « Finanzen » : refus dit. **Rien n'est écrit** : « nichts wird gebucht, nichts gesendet ».

**Profil** : qui ouvre « Störungen » ; les Rechnungen seulement avec la sicht « Finanzen » (`lib/roles.js#ansichtenVon`).

**Dépend de** : `planspiel:konzept_krise_1221` (la crise) et `concept:v2_echte_daten_1217` (la semaine lue). Le registre est lu
directement par `JE_FINANZEN_1220` (la même lecture que les intérieurs « Finanzen ») : aucune autre clé n'est requise.

## Empfehlung

**Empfehlung: an** — c'est la fin du chapitre 09 qui manquait ; lecture seule, niveaux du catalogue réel.

## Bancs

`src/modules/planspiel1215/host/__tests__/krise-finanzende-1222.test.jsx` (UTC et Europe/Berlin).
