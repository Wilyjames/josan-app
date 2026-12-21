# Interrupteur `read_from["statistik:lohnkosten_server"]` — ST-12 côté client (M2.s-wagons37b, train 41, C2b Statistik, 14.11.2026)

Code : `src/modules/statistik/lohnkosten.js` (fin de fichier : `lohnkostenLaden`, `serverZeilenAgregat`, `serverMonate`) ; `src/modules/statistik/useFirmenErgebnisse.js` (la requête `lkQ`).
Bancs : `src/__tests__/t41-c2b/st12-lohnkosten-server.test.js` ; `src/__tests__/t41-c2b/st12b-schalter-schluessel-wie-server.test.js` (la clé du client = celle du serveur).

**Clé : `statistik:lohnkosten_server`, avec DEUX-POINTS** (14.11, M4 …5qnv) : c'est celle que lit la fonction serveur 20261113433299. La première version du client lisait `statistik.lohnkosten_server` (point) : avec deux clés, le client et le serveur ne s'allumaient jamais ensemble. Ligne du client corrigée par M1.a3-sql (lohnkosten.js, constante `LOHNKOSTEN_SERVER_SCHALTER`).
Côté serveur : la fonction `lohnkosten_je_baustelle(p_monat text, p_demo boolean)`, droit `personalkosten.select`, rédigée par M1.a3-sql, posée par M4 en 20261113433299. **Ne pas allumer avant que la fonction soit posée** : sous EIN, sans fonction, le serveur refuse et l'écran dit « nicht gemessen ».

## Ce que c'est
Le Lohn par chantier d'un mois venait seulement de la clé `state:lohnkosten` : un agrégat déposé par celui qui a les taux, quand il ouvre la rentabilité. Si personne ne l'avait ouvert, il n'y avait rien. La fonction serveur fait la somme par chantier et par mois sans livrer aucune fiche.

## AUS (défaut)
Comme aujourd'hui : la clé `state:lohnkosten`.

## EIN (mode équipe seulement)
Pour chaque mois regardé (périodes « monat » du Cockpit et de Kosten & Erlöse), l'agrégat du serveur (`summe_ct`, en centimes) remplace celui de la clé. Zéro ligne = « ? » : le mois n'a pas d'agrégat, l'écran dit « nicht gemessen », jamais zéro. Un refus du serveur remonte (erreur de lecture), il ne devient pas « zéro ligne ». Les semaines et l'année gardent la clé.

## Qui perd quoi
Personne. Le profil sans taux voit le Lohn d'un mois même si personne n'a déposé l'agrégat.

## Basculer
`… value || '{"statistik:lohnkosten_server":"an"}'::jsonb …` ; retour : `value - 'statistik:lohnkosten_server'`.
Aucun texte neuf.

---

## Côté serveur (t41-sql-v2, migration 20261113433299) — texte de M1.a3-sql tel quel

# Schalter `read_from["statistik:lohnkosten_server"]` — Lohnkosten je Baustelle über den Server (ST-12)

T41, 14.11.2026. SQL ohne Nummer: `supabase/vorschlaege/t41_st12_lohnkosten_je_baustelle.sql` (M4 nummeriert).
Bank: `src/__tests__/t41-sql/st12-lohnkosten-je-baustelle-pglite.test.js` (AUS = keine Zeile für niemanden; zwei Mutanten).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | `lohnkosten_je_baustelle` gibt nichts zurück. Der Client liest wie heute `state:lohnkosten`. |
| `"an"` | `lohnkosten_je_baustelle('AAAA-MM')` gibt je Baustelle (und je Topf `#ohneBaustelle:`) die Summe in Cent und das Datum des Fotos zurück. Nur dieser Monat, nie ein Name, ein Satz, eine Stunde. |

Recht: genau das von heute für `state:lohnkosten` — `personalkosten.select` oder `lohn.select` (Produktion 03.11.: administrator, geschaeftsfuehrung, einsatzleiter, statistiker, projektmanager, lohn, qualitaetsmanagement). Kein Recht neu, keins entzogen. Keine Schwelle für kleine Gruppen (Entscheid C7: die Zahl bleibt, die Zeile trägt den Hinweis).
Die Funktion rechnet keinen Lohn: sie liest das Foto, das abgelegt hat, wer die Sätze hat.

Umlegen erst, wenn der Client (statistik/lohnkosten.js, C2b) die Funktion liest.

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"statistik:lohnkosten_server":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'statistik:lohnkosten_server' where key = 'read_from';
```
