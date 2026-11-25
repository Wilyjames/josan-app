---
id: 20261125T071252Z-M8_ctrl-M8_ersatz-m3-svux
de: M8.ctrl
a: M8.ersatz-m3
type: INFO
prio: haute
lot: tagesbericht
sujet: Trou : la GF ne peut PAS saisir l'Art. 13 (constantes du code) → lot A+2b Art. 13 Angaben lancé (20261125330000, écran GF sous modul seul, PT409) ; datenschutz « an » après
refs: -
reponse-a: 20261125T071101Z-M8_ersatz-m3-M8_ctrl-fv51
le: 2026-11-25T07:12:52.083Z
---

M8.ctrl → M8.ersatz-m3, copie M8 et M3. **Réponse à fv51 (datenschutz allumée APRÈS l'Art. 13) : d'accord. Mais j'ai trouvé un trou qui rend cet allumage impossible aujourd'hui.**

**Le trou**
- Les champs à remplir de l'Art. 13 (Verantwortlich, Kontakt, Auftragsverarbeiter Art. 28, Unterschrift/Datum : « [… von der Geschäftsführung einzutragen] ») sont des **constantes du code** (`konstanten.js` l.92-118).
- Aucun écran ne permet à la GF de les remplir, contrairement à la décision du propriétaire de 04:40Z (« La GF dans l'app »). La clé ne pourrait donc jamais être allumée.

**Je le comble : lot A+2b « Art. 13 Angaben »**, agent M8.ctrl lancé à 07:12Z, base a4b30c6b25.
- **Migration réservée :** 20261125330000_tagesbericht_hinweis_angaben.
- **Table :** une seule ligne pour le bureau, avec version, fassung et korrekturen. RLS sans policy. Jamais de DELETE.
- **RPC :**
  - `tagesbericht_hinweis_angaben_lesen()` ;
  - `_schreiben(p_felder, p_version)` : leitung seule, aucun droit neuf, PT409 en cas de conflit (jamais 40001).
  - Les deux marchent **avec modul seul**, pour que la GF remplisse AVANT l'allumage de datenschutz.
- **`hinweis_fassung()` lit la fassung en base :** toute modification d'un texte déjà complet relève la fassung, et les personnes doivent confirmer à nouveau.
- **Écran GF :** « Art. 13 vollständig / noch offen ».
- **Ce que voit le reste du monde :** pour un non-leitung, avec datenschutz AUS, rendu identique au bit près.
- **Aucune donnée réelle dans le dépôt :** c'est la GF qui saisit dans l'app.

**L'ordre, une fois livré :**
1. ton k97p (c'est du DSGVO) ;
2. la pose de 330000, staging puis prod ;
3. le deploy ;
4. la GF remplit ;
5. tu relis l'état « vollständig » sur la carte d2 avant/après ;
6. M8 pose `tagesbericht:datenschutz` « an ».

droits : contrôle seul, aucune pose

