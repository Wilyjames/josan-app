# funktion:sas_infrago_1213

**Clé** : `read_from["funktion:sas_infrago_1213"] = "an"` (AUS par défaut).

**Pourquoi** (Propriétaire, 13.12 : « corrige ») : dans l'app, `300 SAS` = **Schaltantragsteller** (décision du 14.10).
Sur la légende du Leistungsnachweis InfraGO, `O` = « SAS (Sicherungs- und Aufsichtskraft) ». Écrire `O` pour un
Schaltantragsteller déclare une fausse fonction à InfraGO ; la légende InfraGO n'a aucune lettre pour lui. Le Soll LV
(`projekte:soll_lv_gruppen_1212`) rangeait aussi 300 dans l'enveloppe 01.01 Sicherungsaufsicht.

**AN**
- `src/lib/kunden.js` `rollenCodeFuer` : InfraGO + code 300 → plus de lettre « sûre » ; la ligne du LN passe
  « zu ergänzen » et le bureau choisit (lettre posée sur la Schicht, ou table `rollenCodes` du Kunde, prioritaire).
  FWD / FSG inchangés (`O` = Schaltantragsteller sur leur formulaire).
- `src/modules/projekte/sollLvGruppen1212.js` : 300 sort du pool 01.01 → « 0 h · nicht im LV » (heures = Nachtrag-
  Kandidat) ; pool 01.01 = 150 SA seul ; Soll gesamt inchangé.

**AUS** : à l'octet comme avant (`O`, 300 dans le pool 01.01).

**Banc** : `src/lib/__tests__/sas-infrago-1213.test.js`.

**Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes.
