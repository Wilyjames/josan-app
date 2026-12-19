# `fix:ma_nur_id_1219` — le Mitarbeiter ne se voit attribuer une case ou une donnée que par son id, jamais par son nom seul

**Clé** : `read_from["fix:ma_nur_id_1219"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/lib/maNurId1219.js` (`MA_NUR_ID_SCHALTER`, `maNurIdAn`, `nurMitId`, `nurMeine`).

**Profil** : nur das Mitarbeiter-Konto (Assistent: drole leer; Heute, Mein Plan, Deine Lage, Dein Stand, Mein Zwilling).
Büro-Profile (Geschäftsführung, Einsatzleitung/Disposition, Teamleiter …) sehen alles wie bisher.

**Empfehlung: an** — règle du Chef (« un Mitarbeiter ne voit que lui-même »). Mesuré par le banc
`src/__tests__/c2-ma-nur-id-1219/ma-nur-id-1219.test.js` : deux fiches « Anna Selbst » (ma-selbst-11, ma-homonym-33), la case de
l'homonyme SANS maId (une case relue peut l'omettre, planWirkung.js l. 53). Clé AUS : le Mitarbeiter lit la Schicht de l'homonyme
(« Gleis Zweitanna ») comme la sienne, et son Antrag.

**Rückweg** : clé absente ou ≠ "an" → App identique, à l'octet : chaque lecteur reprend son test d'hier (le nom décide quand la case
n'a pas de maId). Prouvé : la partie AUS du banc passe telle quelle sur la base f083af401d (avant le correctif). Rien n'est écrit,
aucune migration : rien ne reste en base.

**Ce que fait la clé AN** (compte Mitarbeiter seulement) :
- assistant `meine_schicht` et `meine_antraege` (`src/lib/assistent/wissen/gruppe-betrieb.js`) : seules les cases / Anträge dont le
  maId est celui de la session ; session sans maId → « Ich weiß nicht, welche Mitarbeiter-Akte zu dir gehört. » (rien au nom) ;
- Heute (`src/modules/maHeute/logic.js` `meineSchicht`, `ohneHomonymSchichten`) : idem, sans dépendre des clés
  `maheute:homonym_maid_1121` et `mae:client` ;
- Deine Lage / ICS (`src/lib/homonymRestMaId.js` `naechsteSchichtenVon`), Dein Stand (`maHeute/components/DeinStand.jsx`),
  Mein Zwilling MA (`zwillingRegler/raccord7/MaZwilling.jsx`), Mein Plan (`src/modules/ma/MaPlan.jsx`, la semaine et
  « nächste Schicht ») : idem.
- bande Zwilling MA (raccord7, AN en prod) et « Mein Zwilling » MA : `src/modules/zwillingMa/quellen.js` (`ichVon`, vue MA) —
  Schichten bestätigt, Zeiten ohne Ist, Anträge, Material-Verluste : le maId seul (plus le repli au nom d'`istPerson`, kette.js).
  Le tiroir aussi : les listes « zu bestätigen / geändert / abgelehnt » de useBestaetigung passent par le même filtre.
- Dein Stand (retour I156) : la Fahrgemeinschaft (`maHeute/logic.js` `fgDerSchicht`), l'Unterkunft et le véhicule par le maId
  seul (belegungen et procès-verbaux sans maId écartés, aucun repli au nom).
- Zones interdites, en patch (`docs/plan-1217/compte2/besoins/I157/`, LISEZ-MOI) : `einsatzsteuerung/meineSchicht.js`
  (`istMeineSchicht`) et `bestaetigung/logic.js` (`alleSchichtenVon`, la confirmation « Ganze Woche »).

**Valeurs par défaut** : aucune valeur à poser — la clé est un interrupteur (`schalterAn(MA_NUR_ID_SCHALTER) === true`).

**Limite** : sous AN, une case du Mitarbeiter lui-même qui a perdu son maId disparaît de son écran (elle n'est plus prouvable) :
le remède est de poser maId dans la case (le plan le fait à l'écriture), pas de revenir au nom.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune paie n'est lue ni affichée ; aucun fichier de paie n'est touché.

**Banc** : `src/__tests__/c2-ma-nur-id-1219/ma-nur-id-1219.test.js` (UTC et Europe/Berlin).
