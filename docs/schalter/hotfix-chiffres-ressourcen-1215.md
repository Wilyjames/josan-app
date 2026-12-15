# hotfix:chiffres_ressourcen_1215 — les chiffres « ressources » du jumeau (REPRISE, 15.12.2026)

**Clé** : `read_from["hotfix:chiffres_ressourcen_1215"] = "an"` — AUS par défaut. Clé client, **sans migration**.
Module pur : `src/lib/hotfixChiffresRessourcen1215.js` (`RESSOURCEN_SCHALTER`, `ressourcenAn`, une fonction par correction,
chacune sous `try` : ne lève jamais, rend la valeur d'aujourd'hui en cas de doute).

**Rückweg** : clé absente ou ≠ "an" → chaque fonction rend son entrée telle quelle : l'app d'aujourd'hui, à l'octet
(bancs AUS dans `src/__tests__/chiffres-ressourcen-1215/`).

Origine : audit des chiffres du jumeau sur les données de prod du 15.12.2026 (lecture seule), zone « Ressourcen »
(Kraftstoff, Unterkunft, Material, Fuhrpark, Wirtschaft/Defizit, Projekte, Machbarkeit, Leistungsnachweis). Paie exclue.

## Ce que fait la clé

1. **R1 — Vorausblick › Kraftstoff je KW** (`q3/vorausO2.js`) : aucune Fahrt avec montant → « nicht erfasst · 0 von N
   Fahrten mit Betrag » au lieu de « teilweise erfasst … 0 km · 0 l » (0 km et 0 l n'étaient pas mesurés).
2. **R2 — Vorausblick › Deckung je KW** (`premium/VorausblickPremium.jsx`) : le déficit se dit « Posten ohne sichere
   Person · Bedarf N Posten · fonctions », comme la Machbarkeit de la même carte ; « Posten fehlen » contredisait
   « 0 fehlen » (le déficit vient de Schein/Nachweis offen, pas de postes vides).
3. **R3 — Zwilling · Kraftstoff** (`verhalten/kraftstoffZwilling.js`, `KraftstoffZwilling.jsx`, `KraftstoffLeitstand.jsx`) :
   les Tankbelege déjà geprüft/abgeschlossen ne sont plus comptés « über der Auszahlung » ; les tuiles non mesurables
   (aucune Anfrage offene comparable au plan, aucun Fahrzeug mesuré de plein à plein) disent « – … nicht gemessen » au
   lieu de 0 ; le bouton Lexoffice dit le nombre du Reiter Lexoffice (« N Belege warten im Lexoffice-Reiter »).
4. **R4 — Zwilling · Unterkunft** : sans aucune nuit réservée, la ligne calme dit « Keine Buchung in den nächsten 14
   Tagen — N Unterkünfte erfasst, nichts zu prüfen ».
5. **R5 — Zwilling · Material** : la ligne calme dit « geprüft: X von Y Artikeln; Z ohne Mindestbestand nicht gemessen ».
6. **R6 — Zwilling · Fuhrpark** : le titre compte des Fahrer (« N Fahrer braucht … (T Fahrtage) ») ; la vue TÜV calme
   dit les véhicules au TÜV échu sans Fahrt prévue et ceux sans date TÜV (« nicht gemessen »).
7. **R7 — Zwilling · Projekte** : la tuile « 0 Hülle reicht nicht » ajoute « Prognose für N Projekte noch nicht gemessen ».
   Panneau calme : « Alle Projekte bleiben bis zum Ende in ihrer LV-Hülle » devient « Keine geplante Funktion außerhalb
   des LV — LV-Hülle bis zum Ende: Prognose für N Projekte noch nicht gemessen ».
8. **R8 — Zwilling · LN** : une ligne dont le LN est déjà akzeptiert/unterschrieben (ou needsLn false) n'est plus comptée
   « überfällig ».
9. **R9 — Zwilling · Wirtschaft / Defizit** (`verhalten/geldZwilling.js`) : sans aucun Erlös, « 0 € Gewinn », « 0 im
   Minus », « 0 € Verlust » deviennent « – … nicht gemessen ».
10. **R10 — Zwilling · LN-Postfach / LN-Management** (`verhalten/lnZwilling.js`) : « Kein erwarteter LN offen » (ou « Alle LN
   geprüft und im Zeitplan ») au-dessus de lignes « ohne Gewohnheit » devient « N LN noch nicht da — Rücklauf nicht
   gemessen (weniger als 3 frühere Rückläufe) ». Les autres titres, les tuiles et les lignes ne changent pas.

Fichiers existants : lignes COMPLÉTÉES, aucune ajoutée. Aucune mise en page ne change ; seuls des textes et des nombres.
