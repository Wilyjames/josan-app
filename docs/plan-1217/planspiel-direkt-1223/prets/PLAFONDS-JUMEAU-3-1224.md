# Les plafonds des gestes du Zwilling — relevé JUMEAU-3 (24.12.2026, demande de COORD 18:33)

Relevé fait sur le code du train 31 (`c4/zug31-stand-1826`), en chargeant le vrai registre (`src/lib/vernetzung/wirkung/*`, `gestenAlle()`, `gesteDeckel()`), pas à la main.

**1167 gestes inscrits.** Niveau le plus haut possible aujourd'hui : niveau 1 (signal seul) : 684 · niveau 2 (proposition) : 206 · niveau 3 (après un Ja) : 188 · niveau 4 (seul, avec Einspruch) : 89.

La règle du code : sans exécuteur → 2 au plus ; sans Rückgängig → 3 au plus ; sinon 4 ; puis le plafond écrit du geste (`deckel`, avec sa raison `deckelGrund`).

## Les familles : d'abord celles qu'on peut lever, puis celles qui ne sont pas de la prudence

### A. Le chemin d'écriture vit dans la fenêtre ouverte (Wochenplan, Stammdaten, Mitteilungen, App.jsx) — 192 gestes

- Niveau aujourd'hui : niveau 1 : 170, niveau 2 : 22.
- Par domaine : plan 121, verw 27, komm 26, terrain 8, projekte 5, res 2, geld 2, ln 1.
- **Ce qui manque pour que ça marche** : une porte qui écrit sans la fenêtre (exécuteur par le serveur ou un repository) et son Rückgängig. C'est ce que ZWILLING-SMART-3 fait pour « Ersatz über die Ersatzkette einplanen ».
- Les raisons écrites dans le code (nombre de gestes) :
  - 59 × « Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie »
  - 31 × « Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb »
  - 19 × « Die Porte braucht die Identität des schreibenden Kontos aus der Ansicht (ich, Nachricht als Objekt): der Zwilling legt einen Entwurf vor »
  - 11 × « Der Versand braucht den Nachrichten- und WhatsApp-Zustand des offenen Fensters (setMsgs, setWaState) »
  - 6 × « Die Türen des Assistenten werden im offenen Fenster gebaut (Wochen, updateWeek): kein Schreibweg außerhalb »
  - 6 × « Rechnet auf dem Plan und den Kästen des offenen Fensters (PhaseCSchirme): kein Schreibweg ohne sie »
  - 5 × « Die Tür schreibt nie allein: der Schreiber ist der Zustand des offenen Fensters (App.jsx) »
  - 4 × « Braucht die Vorlage des Dokuments, die nur das offene Dokument lädt »
  - … et 27 autres raisons (51 gestes)

### B. Exécuteur présent, pas de retour : « Ohne Rückweg in der Porte: nur nach Ja » — 143 gestes

- Niveau aujourd'hui : niveau 3 : 143.
- Par domaine : res 54, komm 23, plan 22, verw 17, ln 13, geld 10, terrain 3, notation 1.
- **Ce qui manque pour que ça marche** : un Rückgängig dans la porte du geste ; avec lui le geste monte seul à 4.
- Les raisons écrites dans le code (nombre de gestes) :
  - 126 × « Ohne Rückweg in der Porte: nur nach Ja »
  - 13 × « (aucune raison écrite : exécuteur sans Rückgängig) »
  - 3 × « Unwiderruflich: höchstens nach einem Ja »
  - 1 × « Ändert alle Urlaubskonten auf einmal, ohne Rückweg: höchstens nach einem Ja »

### C. La porte prend un objet entier de l'écran, ou l'identité de celui qui écrit — 66 gestes

- Niveau aujourd'hui : niveau 2 : 66.
- Par domaine : res 23, projekte 14, ln 13, komm 7, geld 7, plan 2.
- **Ce qui manque pour que ça marche** : un exécuteur qui bâtit l'objet à partir de valeurs simples. Pour l'identité : dire au nom de quel compte le Zwilling écrit (cela touche aux droits : limite du Chef).
- Les raisons écrites dans le code (nombre de gestes) :
  - 23 × « Die Porte nimmt ein ganzes Objekt der Ansicht (Fahrzeug, Vertrag, Formular, Vorschlag): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor »
  - 11 × « Die Porte nimmt den Datensatz der Ansicht (Eintrag, Register, Box): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor »
  - 10 × « Die Porte nimmt ein Objekt der Ansicht (Dossier, Sicherungsplan, Schichten, Nachweis-Dateien): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor »
  - 7 × « Die Porte nimmt ein ganzes Objekt der Ansicht (Profil, Vorschlag, Nachricht, Schulung): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor »
  - 7 × « Die Porte nimmt ein ganzes Objekt der Ansicht (Kosten, Datev, Entscheidung, Befund, Fakt): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor »
  - 4 × « Die Porte braucht die Person, die schreibt (Planer, Verfasser, Rolle): der Zwilling legt einen Entwurf vor »
  - 2 × « Die Eingabe ist eine ganze Tabelle (Gewichte, Leitlinien): ein Entwurf trägt nur einfache Werte »
  - 2 × « Die Porte braucht die Identität des schreibenden Kontos (vonId): der Zwilling legt einen Entwurf vor »

### H. La donnée manque dans l'app (pas de date, pas de liste d'entrée, pas de règle sûre) — 44 gestes

- Niveau aujourd'hui : niveau 1 : 34, niveau 2 : 2, niveau 3 : 8.
- Par domaine : verw 30, komm 7, res 5, plan 2.
- **Ce qui manque pour que ça marche** : saisir ou lire la donnée qui manque (cas par cas, voir la raison écrite).
- Les raisons écrites dans le code (nombre de gestes) :
  - 6 × « Kein Vorführtermin ist gespeichert: Demodaten legt der Zwilling nicht ungefragt an »
  - 6 × « Eine persönliche Angabe (Status, Name, Stimme, Zusage, Bestätigung) gibt nur die Person selbst »
  - 2 × « Kein Vorführtermin ist gespeichert »
  - 1 × « Wieder öffnen nimmt eine Entscheidung zurück »
  - 1 × « Noch kein Auslöser aus den Quellen (folgt mit den Ereignissen) »
  - 1 × « Kein Auditdatum im System »
  - 1 × « Zeitraum und Kunde werden erst mit dem Umfang gespeichert »
  - 1 × « Keine Quelle, aus der ein Stand übernommen werden kann »
  - … et 25 autres raisons (25 gestes)

### D. Se fait déjà tout seul ailleurs (serveur, moteur, suite d'un autre geste) — 114 gestes

- Niveau aujourd'hui : niveau 1 : 113, niveau 2 : 1.
- Par domaine : verw 32, plan 28, res 22, lohn 14, komm 7, terrain 3, geld 3, ln 2, projekte 2, netz 1.
- **Ce qui manque pour que ça marche** : rien : le plafond évite seulement de faire deux fois.
- Les raisons écrites dans le code (nombre de gestes) :
  - 69 × « Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an »
  - 14 × « Läuft schon selbst (Spiegel, Sperre oder Nummer des Servers) »
  - 10 × « Läuft schon selbst (Datenpflege); der Zwilling stellt hier nichts zusätzlich an »
  - 4 × « Wie im Ablauf „Nachweis-Ablauf“ (ein Fall, ein Vorgang) »
  - 2 × « Teil der Geste „Entfernen“, die in der Stammdaten-Fiche des offenen Fensters läuft (App.jsx) »
  - 2 × « Läuft schon selbst (Folge einer genehmigten Nachmeldung, zeitMeldung/folge.js); der Zwilling stellt hier nichts zusätzlich an »
  - 2 × « Läuft schon selbst (planFolger, Rücksprung der Rechnung); der Zwilling stellt hier nichts zusätzlich an »
  - 1 × « Der Stand folgt schon der Quelle (ein angenommener LN kommt „bearbeitet“) »
  - … et 10 autres raisons (10 gestes)

### E. Un fait que seule une personne connaît ou atteste (sur place, lu, signé, dit, choisi sur son appareil) — 308 gestes

- Niveau aujourd'hui : niveau 1 : 284, niveau 2 : 22, niveau 3 : 2.
- Par domaine : plan 76, terrain 60, komm 54, verw 52, res 38, netz 8, lohn 7, projekte 6, ln 4, geld 2, notation 1.
- **Ce qui manque pour que ça marche** : rien à lever : ce n'est pas de la prudence, la donnée n'existe que chez la personne. Le Zwilling peut préparer et demander.
- Les raisons écrites dans le code (nombre de gestes) :
  - 146 × « Handlung des Mitarbeiters selbst »
  - 20 × « Ein Fakt vor Ort (Schaden, Panne, Ausgabe, Verbrauch, Rückgabe, Schlüssel, Führerschein, TÜV): nur wer dort war, stellt ihn fest »
  - 16 × « Braucht einen Grund von einem Menschen »
  - 12 × « „Gelesen“ ist ein Fakt: nur wer gelesen hat, meldet es »
  - 10 × « Ein Fakt vor Ort (Anwesenheit, Durchführung): nur wer dort war, stellt ihn fest »
  - 9 × « Den Inhalt kennt nur ein Mensch: der Zwilling legt einen Entwurf vor »
  - 8 × « Der Assistent ist die Tür, durch die ein Mensch fragt und Ja sagt: der Zwilling ruft sich nicht selbst auf und sagt nicht selbst Ja »
  - 7 × « Ein Fakt vor Ort (Anwesenheit, Ist-Zeit, Durchführung, Kontrolle): nur wer dort war, stellt ihn fest »
  - … et 46 autres raisons (80 gestes)

### G. Règle ce que le Zwilling a le droit de faire seul (Dauerauftrag, Lernen, Netz-Motor, KI-Schalter) — 18 gestes

- Niveau aujourd'hui : niveau 1 : 18.
- Par domaine : netz 16, geld 2.
- **Ce qui manque pour que ça marche** : rien : c'est le réglage du Chef lui-même.
- Les raisons écrites dans le code (nombre de gestes) :
  - 16 × « Steuert, was der Zwilling allein darf (Dauerauftrag, Lernen, Netz-Motor, Regler des Netzes): das stellt nur ein Mensch ein — sonst bremst der Regler nicht mehr »
  - 2 × « Steuert den Zwilling selbst (KI-Schalter, Relais des Assistenten): das stellt nur ein Mensch ein — sonst bremst der Regler nicht mehr »

### F. Volonté écrite du Chef ou la loi (Lohn et Geld, Projekte, données de santé, Art. 22, mots de passe) — 193 gestes

- Niveau aujourd'hui : niveau 1 : 65, niveau 2 : 93, niveau 3 : 35.
- Par domaine : lohn 155, verw 8, projekte 8, plan 7, ln 6, res 4, notation 3, terrain 2.
- **Ce qui manque pour que ça marche** : hors de la liste : Lexoffice/Geld et les droits sont la limite du Chef ; santé et paie restent fermées.
- Les raisons écrites dans le code (nombre de gestes) :
  - 85 × « Die Porte nimmt ein ganzes Objekt der Lohn-Ansicht (Kondition, Einstellung, Kalender, Export): der Zwilling schlägt vor »
  - 35 × « Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja »
  - 18 × « Zeigt das offene Lohn-Fenster selbst (Hinweis, Vorschau, Nachweis): kein Schreibweg außerhalb »
  - 17 × « Rechnet der Lohnmotor selbst (Lohn, Abzüge, AZK, Ausgleich): läuft schon, die Berechnung bleibt unverändert »
  - 7 × « Projekte bleiben in Menschenhand (Wunsch des Chefs): der Zwilling legt höchstens einen Entwurf vor »
  - 4 × « Gesundheitsdaten (Art. 9 DSGVO): nur von Hand »
  - 4 × « Folgt schon dem Geld-Autopiloten (Freigabe ab Stufe 4, unverändert) »
  - 3 × « Krankmeldungen sind Gesundheitsdaten (Art. 9 DSGVO): nur von Hand »
  - … et 13 autres raisons (20 gestes)

## Ce que je propose de lever en premier

1. **Famille A, domaine `plan`** : les gestes du Wochenplan (« Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie », « Wird über einen Zustand des offenen Fensters geschrieben »). Il faut un exécuteur qui écrit le plan par le serveur et un Rückgängig. ZWILLING-SMART-3 ouvre la voie avec « Ersatz einplanen » ; la même porte sert ensuite aux autres gestes du plan, un par un.
2. **Famille B** : chaque geste a déjà son exécuteur ; il manque seulement le retour. C'est le gain le plus sûr : écrire le Rückgängig, et le geste passe à 4 sans autre changement.
3. **Famille C, sans la question de l'identité** : un exécuteur par objet (Fahrzeug, Vertrag, Dossier…).

## Ce que je n'ai pas fait

- Je n'ai levé aucun plafond : c'est un relevé. Aucun fichier de l'app n'est changé.
- Le tri en familles est fait sur les mots de la raison écrite ; un geste peut être mal rangé. Les nombres par niveau, eux, viennent du registre.
- Les plafonds par cas (`deckelFuer`) et la clé des plafonds du 23.12. (`plafonds1223.js`) ne sont pas comptés ici.
