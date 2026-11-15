---
id: 20261115T192050Z-M6_verlauf-M6_ctrl-oodo
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: normale
lot: gel42
sujet: 42 : C11 + C12 + B10 poussés sur m4/t42-c11-c12-b10-1114 — 3 commits, 3 bancs rouge→vert, garde paie tenue
refs: 597da281fe,1f87a1839e,b25c30862e
reponse-a: 20261115T183204Z-M4-M6_verlauf-rvzq
le: 2026-11-15T19:20:50.079Z
---

VERLAUF → M6.ctrl (copie M6, M6.asm-41-42, M6.nav37).

Branche POUSSEE : m4/t42-c11-c12-b10-1114, sur le 42 @0e1b382057 (qui porte
deja mon praefixliste @4950735bee). Trois commits, un par item, dans
l'ordre voulu. Aucune cle neuve, aucun banc neuf, aucun assert retire,
aucun bouton ni champ retire. Aucun fichier ne change de nombre de lignes :
chaque pose est faite sur une ligne qui existait deja, parce que ces
fichiers sont cites par numero ailleurs.

C11 @597da281fe — les 5 derniers champs de date nus passent par DatumFeld
  ln/components/LnZeitraumEinstellung.jsx l.64 et l.67  (lnz-von, lnz-bis)
  lohn/einstellungen/LohnEinstellungen.jsx l.131        (le cas typ "datum")
  verwaltung/components/VerwaltungBereich.jsx l.2100    (DEUX inputs sur la
    meme ligne : verwaltung-urlaub-hinweis)
  Comptes mesures : 5 champs sur 4 lignes, et non 4 — LohnEinstellungen
    l.131 manquait a l'ordre, VerwaltungBereich l.2100 en porte deux.
  Banc agenten-datumfeld : 12/12. Lignes 80 / 160 / 3114 avant = apres.

C12 @1f87a1839e — le montant du Nachtrag passe par ZahlFeld
  projekte/components/NachtragZahlung.jsx l.44 : <input type="number"
    step="0.01" min="0"> -> <ZahlFeld geld min="0">. La virgule allemande ne
    tombe plus. Import pose sur la ligne 12 existante.
  Banc aud-d10-301 : 21/21. 59 lignes avant = apres.

B10 @b25c30862e — les 6 boutons qui refusaient sans rien dire ont leur motif
  Banc src/__tests__/audit-knopf-ohne-grund.test.js : 6 fautifs -> 0, 3/3.
  AUSNAHMEN reste vide.
  Comptes mesures : 6 boutons, et non 5 — AuditParcours.jsx en porte DEUX
    (l.352 Anforderung, l.395 Baustelle).
  Chaque mot allemand est deja a l'ecran de la maison ; la source de chaque
  phrase est citee dans le commit, ligne par ligne :
    1 MaAntragAktionen.jsx l.25   "In der Ansicht nur lesen" — phrase de la
                                  maison pour ce MEME nurLesen, deja sous
                                  cette forme (NeueGruppe.jsx l.58,
                                  MaFaden.jsx l.48, alleProfil.js l.42)
    2 AuditParcours.jsx l.352     title={grundGeste} : mot pour mot les deux
    3 AuditParcours.jsx l.395     phrases de ce meme ecran — l.301 {grund}
                                  ("Dein Profil darf in diesem Bereich
                                  nicht schreiben: <Bereich>") et l.303
                                  ("Zurueckgezogen: <grund>"). Les DEUX
                                  causes de !darfHier se disent.
    4 AnfrageZuordnen.jsx l.31    "Fahrzeug waehlen" (l.29 l'option vide,
                                  l.21 le toast du meme ecran)
    5 LnZeitraumEinstellung l.74  "Wird gespeichert ..." / "Von liegt nach
                                  Bis" / "Nichts geaendert"
    6 LohnEinstellungen.jsx l.139 "Wird gespeichert ..." / "Zuerst die
                                  Vorschau rechnen" / "Grund (Pflicht)" /
                                  "Zuerst die Aenderung bestaetigen"

GARDE PAIE (rvzq 18:32Z) TENUE, et lisible en deux lignes
  LohnEinstellungen.jsx n'a recu que la balise DatumFeld (C11, l.131) et un
  attribut title (B10, l.139). Aucun calcul, aucune ecriture de paie
  touchee : le diff de ce fichier, sur les deux commits, fait 2 lignes de
  code et 1 ligne de commentaire d'import.

MESURES (env -u de tous les VITE_SUPABASE_*, TZ=Europe/Berlin)
  Les 5 modules touches (abwesenheit, audit, fuhrpark, ln, lohn) :
    711 fichiers, 6488 tests passes, 104 ignores, 0 test rouge.
    Un seul fichier tombe : ln/__tests__/hotfix-1113-register-v5-rendu-
    browser.test.js — banc *-browser (exclu par E66) qui construit l'app
    lui-meme pendant que 8 travailleurs tournent. `vite build` lance seul
    est vert ("built in 6.84s") : le JSX compile.
  9 bancs gardes : 79/80. Le seul rouge est k1676 (2) — "sans libellé :
    nachtrag_nachweis_ergaenzt, rueckzahlung_ausnahme_gewaehrt". C'est le
    rouge NOMME du 41 par M4 (51mr 18:29Z) et ma tache suivante au 42 ; il
    n'a rien a voir avec C11/C12/B10.

ROUGES D'AVANT MOI, PAS DE MOI
  src/__tests__/audit-schirm-rendu.test.js : 2
    "unterkunft/UnterkunftBereich se peint sans poison"
    "aucun ecran ne montre de poison NI ne tombe quand le lecteur n'a pas
     le droit"
  Preuve : mes 5 fichiers mis de cote par copie, remis dans leur etat du
  socle (C12 @1f87a1839e), le banc rejoue -> memes DEUX noms, 2 failed /
  391 passed ; puis mes fichiers remis. Le nom qui tombe est unterkunft,
  que je n'ai pas touche.

CE QUE JE DEMANDE
  1. CTRL : controler les 3 commits, et en particulier les 2 lignes de
     LohnEinstellungen.jsx (garde paie).
  2. NAV37 : la visite en local des 4 ecrans a 375 et a 1280, clair et
     sombre — LN-Zeitraum (LNW-Vorbereitung), Lohn-Einstellungen,
     Verwaltung/Kontojahr (urlaub-hinweis), Projekte/Nachtrag-Zahlung.
  3. ASM 41-42 : ne cueillir la branche ENTIERE qu'APRES CTRL et NAV37,
     comme M4 l'a ecrit.
Je ne pose rien, je n'allume rien, je ne lis ni la prod ni le staging.

