# L13 — statistik-unterkunft

**Perimetre de fichiers (strict) :** src/modules/statistik/**, src/modules/unterkunft/**, src/modules/projekte/**, src/modules/notation/**

**62 bugs confirmes** — HIGH 2, MEDIUM 31, LOW 29 — sur 29 fichiers.

C-SUR = partie C du rapport (les plus sures, deja prouvees par un test node). HIGH / MEDIUM / LOW = partie D.
Les numeros de ligne sont ceux du commit 76b259d1c. Localise toujours par le TEXTE, jamais par le numero.

## Fichiers de ce lot, par nombre de bugs

- `src/modules/statistik/components/Wirtschaft.jsx` : 6
- `src/modules/statistik/components/WirtschaftCockpit.jsx` : 6
- `src/modules/statistik/entscheidungen.js` : 6
- `src/modules/unterkunft/logic.js` : 5
- `src/modules/unterkunft/pruefung.js` : 4
- `src/modules/projekte/components/AkteAnsicht.jsx` : 3
- `src/modules/projekte/repository.js` : 3
- `src/modules/projekte/components/KontrolleVorbereiten.jsx` : 3
- `src/modules/notation/repository.js` : 2
- `src/modules/projekte/logic.js` : 2
- `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx` : 2
- `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx` : 2
- `src/modules/unterkunft/tankgeld.js` : 2
- `src/modules/statistik/hooks.js` : 1
- `src/modules/statistik/wirtschaft.js` : 1
- `src/modules/unterkunft/entscheidung.js` : 1
- `src/modules/unterkunft/erfahrung.js` : 1
- `src/modules/notation/components/MaStellungnahme.jsx` : 1
- `src/modules/notation/components/StellungnahmeBereich.jsx` : 1
- `src/modules/projekte/nachtrag.js` : 1
- `src/modules/statistik/components/StatistikBereich.jsx` : 1
- `src/modules/statistik/logic.js` : 1
- `src/modules/statistik/lohnkosten.js` : 1
- `src/modules/statistik/repository.js` : 1
- `src/modules/statistik/sammler.js` : 1
- `src/modules/unterkunft/components/UnterkunftUebersicht.jsx` : 1
- `src/modules/unterkunft/neubewertung.js` : 1
- `src/modules/unterkunft/repository.js` : 1
- `src/modules/unterkunft/verbund.js` : 1

## HIGH

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| S189-4 | `src/modules/statistik/components/Wirtschaft.jsx` L621-622 | abschlussBild applies R2 (+x//0): both '1.150,50' and '1150,50' become 0. That counts as measurable, so nachher=0 is saved with no error. | Parse with a German number parser (remove dots, comma→dot) and reject NaN before calling befundAbschliessen. | test |
| S199-2 | `src/modules/unterkunft/pruefung.js` L259, 620-627 | tragfaehig only checks weeks and regeln (line 259). When mitarbeiter, addresses or distances failed to load, cases have no distance and are not selected, so lines 620-627 remove every automatic candidate as 'Nicht mehr im Plan'. | In kandidatenAuswahl, return entfernen=[] when !prem.vollstaendig (or add mitarbeiter, adr and distanz to tragfaehig). | lecture |

## MEDIUM

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| S179-6 | `src/modules/notation/repository.js` L231,805,957 | Only bewertungLoeschen calls abschlussRepository.istGeschlossen. schuldEntscheiden, stellungnahmeLoeschen and bewertungZuruecknehmen add or remove points in closed months without any check. This only happens on an unusual path (a change dated in a closed month). | Before writing, call the same istGeschlossen(bewertungMonat(e)) check on each affected event and throw if its month is closed. | lecture |
| S184-1 | `src/modules/projekte/components/AkteAnsicht.jsx` L286 | dokumente is null while dokQ is loading or has failed (data undefined). If abgleich is set, line 286 returns `out`, which is [] when the stand is OK, so the screen shows 'Nichts offen' without the documents ever being read. | return dokumente === null ? null : out; | lecture |
| S185-2 | `src/modules/projekte/logic.js` L204 | logic.js:204 uses `+m.menge // 1`, so a menge of 0 (or empty) is counted as 1 in the client PDF instead of 0. | const q = m.menge === '' // m.menge == null ? 1 : +m.menge; material[k] = R2((material[k]//0) + (q//0)); | lecture |
| S185-3 | `src/modules/projekte/logic.js` L313-315 | A Soll of "8,5" gives +s = NaN, so `h > NaN` is false. The else branch needs s to be empty, so neither branch runs and the overtime silently produces no candidate. | const sn = Number(String(s).replace(',', '.')); then compare h > sn and use sn in place of +s. | lecture |
| S185-7 | `src/modules/projekte/repository.js` L191-193 | A second project with the same titel, an empty pnr and the same kunde is treated as a double-click. anlegen returns the existing project with no message or Verlauf line, so the new project is never created. | Return { ...schon, schonVorhanden: true } and show a toast in the UI, or limit the dedupe to a short time window or require a pnr match. | lecture |
| S186-6 | `src/modules/projekte/repository.js` L~225 | The duplicate check is permanent, not limited to the write in progress. A new project with the same titel, pnr and Kunde (an empty pnr counts as equal) silently returns the old project. | Only treat it as a duplicate if it was created moments ago, e.g. Date.now()-Date.parse(p.angelegt) < 10000. Better: pass a client-side request id and dedupe on that. | lecture |
| S186-7 | `src/modules/projekte/repository.js` L~473 | While the first Nachtrag is still 'erfasst', a second one entered on purpose with the same betreff, betrag, menge and typ returns the first one. Only one claim is recorded. | Limit the match to a short window (Date.now()-Date.parse(x.ts) < 10000) or to a client-side request id. | lecture |
| S188-7 | `src/modules/statistik/components/Wirtschaft.jsx` L144-150 | sel is set once in the useState initializer. zeile falls back to zeilen[0], while doppelt, serie, the Befunde list and befundAnlegen keep using the old sel. | Use const selEff = zeile ? zeile.baustelle : '' everywhere instead of sel, or reset sel in a useEffect when it is no longer in zeilen. | lecture |
| S188-8 | `src/modules/statistik/components/Wirtschaft.jsx` L144-150,172,216,246,266 | Same as S188-7. When zeilen is empty at mount, sel stays '', and new Befunde get baustelle='' or a stale name. | Derive the effective Baustelle from zeile (zeile?.baustelle) for all filters and for befundAnlegen. | lecture |
| S189-1 | `src/modules/statistik/components/Wirtschaft.jsx` L188 | For nenner 'erloes' (per €100) or 'absolut', the deviation is still multiplied by tage, so the betrag is wrong. | Use nennerW = nennerWert(zeile, nenner) and divide by 100 for erloes; for absolut use the deviation as is (factor 1). | lecture |
| S189-2 | `src/modules/statistik/components/Wirtschaft.jsx` L217-218 | The series pushes f.offen as erloes_fakturiert, so a paid or partly paid invoice counts as 0 or only the remainder. | Use the invoice total (f.betrag/brutto) for erloes_fakturiert; add payments as erloes_eingegangen. | lecture |
| S189-3 | `src/modules/statistik/components/Wirtschaft.jsx` L268 | In the week view monat becomes '2026-W0'. monatsTor's regex then fails, so the closed-month lock is silently skipped and the Befund gets a bogus month. | Take monat from the period's start date (von.slice(0,7)), not from ankerKey. | test |
| S189-5 | `src/modules/statistik/components/WirtschaftCockpit.jsx` L108-109 | Rounding gives 0.23 for a week and 0.03 for a day (about 10% low on the day view). Any other period gets 1/30. | Don't round: woche 12/52, tag 1/30 unrounded, and compute other ranges from their day count/30. | lecture |
| S189-6 | `src/modules/statistik/components/WirtschaftCockpit.jsx` L108-109 | Duplicate of S189-5: the R2 rounding makes the day share 0.03 instead of 0.0333, so the je_monat Pauschale is too low. | Same as S189-5. | lecture |
| S190-2 | `src/modules/statistik/components/WirtschaftCockpit.jsx` L570-573 | zahlAus removes every '.', so '1.5' becomes 15 and '1500.50' becomes 150050, and that wrong value is stored as the measured result. | Treat '.' as a decimal point when there is no ',' and the dot is followed by 1-2 digits, e.g. if(!t.includes(',') && /\.\d{1,2}$/.test(t)) keep the dot. | lecture |
| S190-3 | `src/modules/statistik/components/WirtschaftCockpit.jsx` L570-573 | Duplicate of S190-2: a decimal written with a dot is read 10x or 100x too large. | Same as S190-2. | lecture |
| S190-4 | `src/modules/statistik/components/WirtschaftCockpit.jsx` L571 | Duplicate of S190-2: '1.5' is read as 15. | Same as S190-2. | lecture |
| S191-2 | `src/modules/statistik/entscheidungen.js` L196-213 | No status check, so an Abgelehnt or Vorgeschlagen decision gets status w.urteil. Also, only the total is checked for >=0; erreichtKosten and erreichtErloes are stored without a sign check. | if (!['Umgesetzt', ...measured statuses].includes(e.status)) throw; also reject erreichtKosten/erreichtErloes < 0. | lecture |
| S191-3 | `src/modules/statistik/entscheidungen.js` L196-213 | Same as S191-2: nothing checks the status, so a rejected or unreviewed proposal becomes 'Wirkung bestätigt'. | Throw unless e.status is Umgesetzt or an already measured status. | lecture |
| S191-5 | `src/modules/statistik/hooks.js` L83-84 | datum = v.bis, and the allocation step skips any position whose datum is outside the period (inPeriode). So the whole premium lands in the period that contains bis, even though von/bis are set. | Use datum: null, or filter by overlap with von..bis instead of by datum, for positions that have a von/bis range. | lecture |
| S192-5 | `src/modules/statistik/wirtschaft.js` L225 | by[k] is simply overwritten in the loop, so when two running projects match one Baustelle the last project in the list wins. The Prognose then depends on project order, with no warning. | Merge instead of overwrite, e.g. take the earliest von and latest bis (max gelaufen, max rest), or flag the case the way budgetAbweichung does. | lecture |
| S196-3 | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx` L168-173 | zahlOderNull only swaps the first ',' for '.'. So '1.200' becomes 1.2 with no error, and '1.200,50' becomes '1.200.50', which gives null. Any price typed with a German thousands separator comes out wrong. | const s = clean(v).replace(/\.(?=\d{3}(\D/$))/g, "").replace(",", "."); | lecture |
| S196-4 | `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx` L307,361,371,691,706 | When only a total price is entered, the card divides it by d.naechte.naechte (which includes the extra nights for arriving the evening before or leaving the day after). The dossier divides by tage.length−1, and its d.unterkunft.betrag is what gets saved as kostenEuro. So the saved cost differs from the one on the card. | In the dossier angebot, call preisJeNacht(ang, len, nacht, naechteRechnen(...).naechte) so it uses the same nights as the card, or compute the saved cost with ukNeu. | lecture |
| S197-6 | `src/modules/unterkunft/entscheidung.js` L1000-1002 | A per-week count from the form (f.fahrtenProWoche, e.g. 5) is used directly as the total number of trips for the whole mission. A multi-week mission undercounts travel cost and skews the lodging-vs-commute comparison. | fahrten = Math.round(Number(fahrtenProWoche) * folge.laenge / 7) (or multiply by the number of weeks). | lecture |
| S197-8 | `src/modules/unterkunft/erfahrung.js` L~139-141 | `Number('')` is 0 and finite, so istUnterkunftEuro '' counts as an actual cost of 0 (source 'ist') instead of falling back to kostenEuro. Actual savings are overstated. | Check `e.istUnterkunftEuro != null && e.istUnterkunftEuro !== ''` in both uIst and uQuelle. | lecture |
| S198-1 | `src/modules/unterkunft/logic.js` L1255-1259, 509-511 | sollKostenMonat only checks `${monat}-15` through vertragAktivAm. A contract starting on the 20th, or ending on the 10th, is skipped for that month and the code falls back to legacy kostenMonat or 0. | In sollKostenMonat, pick the contract that overlaps any day of the month (zeitraumUeberlappt(v.von,v.bis,monat+'-01',lastDay)), not only the 15th. | lecture |
| S198-4 | `src/modules/unterkunft/logic.js` L469-471 | When no contract covers the day, the fallback sorts by von descending, so it picks a future contract B over the expired A. vertragsHinweis then reports B's end and never says abgelaufen. | In the fallback, prefer the latest contract with von<=datum, and use the future one only if there is none. | lecture |
| S198-5 | `src/modules/unterkunft/logic.js` L664 | The key is b.maId // clean(b.name), so {maId:'m1'} and {name:'Max'} go into different groups and the double booking is missed. This only happens with mixed data. | Resolve name to maId before grouping, or group by normalised name when the name is present. | lecture |
| S199-1 | `src/modules/unterkunft/pruefung.js` L179 | bettFuerBaustelle is called only with tage[0]. A bed that starts later in the stay, or ends partway through, is judged for the whole stay by that first day. | Check the bed on every day in tage (or across the von..bis overlap) and use the bed that covers the stay. | lecture |
| S199-3 | `src/modules/unterkunft/pruefung.js` L406-408, 453-459, 609-614 | The key is name/site/first day. When the plan's first day moves, a human-removed candidate under the old key no longer matches, so a new automatic candidate is created and the human removal is lost. | Treat a removed candidate for the same name and site whose period overlaps the new one as a match before adding (anlegen). | lecture |
| S199-4 | `src/modules/unterkunft/pruefung.js` L503-507, 620-627 | The angaben_fehlen branch does continue without adding the key to durchRegel or gewaehlt. The existing automatic candidate is then removed as 'Einsatz ist weg' while the job is still planned, and it comes back when the data returns. | In the angaben_fehlen branch, add kandidatSchluessel(periodeVon(f)) to gewaehlt so the candidate is kept. | lecture |

## LOW

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| S179-1 | `src/modules/notation/components/MaStellungnahme.jsx` L85 | onClick calls onAntwort(s.id,text) and then setText('') right away. If the save fails, the parent shows an error toast but the employee's typed answer is already gone. | Make the handler async: await onAntwort(...) and return true on success, then call setText('') only when it returns true. | lecture |
| S179-3 | `src/modules/notation/components/StellungnahmeBereich.jsx` L381,383,411-412,487-488,570,573 | The answer, Begründung and grund forms are cleared or closed right after a save call that is not awaited. If the save fails, the typed text is lost; the toast still reports the error. | Await onEntscheiden/onAntwort/onLoeschen and reset the fields only after they succeed. | lecture |
| S179-8 | `src/modules/notation/repository.js` L485 | The rollback filters events by mitarbeiterId, quelle and refId instead of v.ereignisId, so other puenktlichkeit events with the same refId (for example legacy data) are deleted too. This only happens on unusual data. | Remove only the event this proposal created: filter on e.id === v.ereignisId instead of refId. | lecture |
| S184-2 | `src/modules/projekte/components/AkteAnsicht.jsx` L446 | Nothing resets `probe` when the queries change. paketVorbereiten reuses the old probe's befunde, but the user can re-run the probe. | Always compute a fresh auditProbe(...) in paketVorbereiten and setProbe it, or clear probe when the source data changes. | lecture |
| S184-5 | `src/modules/projekte/components/AkteAnsicht.jsx` L789 | styles.js defines .wchip.green but has no .wchip.gruen rule, so the 'vollständig' chip has no colour. DatencenterNachweisPaket.jsx:90 has the same bug. | Change "gruen" to "green". | lecture |
| S184-6 | `src/modules/projekte/components/KontrolleVorbereiten.jsx` L145-152 | nachgefuehrt.current is set before onVorbereiten runs and is not cleared in .catch, so a failed automatic update is never retried for the same content. The manual button still works. | In .catch (and on r.refus), reset nachgefuehrt.current = "". | lecture |
| S184-7 | `src/modules/projekte/components/KontrolleVorbereiten.jsx` L164 | In multi-day mode gewaehlt is kept sorted, so its last element is the latest weekday, not the day touched last as the comment says. | Keep the last touched day in a ref inside tagUmschalten and keep that day in umfangWaehlen. | lecture |
| S184-8 | `src/modules/projekte/components/KontrolleVorbereiten.jsx` L209-217 | freigabeTat has try/finally with no catch. If tat() throws, the rejection is unhandled and the user gets no error toast, unlike vorbereiten and herunterladen. | Add catch (e) { if (toast) toast(tt(e?.message // "Aktion fehlgeschlagen"), "err"); } | lecture |
| S185-5 | `src/modules/projekte/nachtrag.js` L747 | nachtrag.js:253 (not 747) derives the day from toISOString, which is UTC. Between 00:00 and 02:00 Berlin the date is one day behind, so the 14-day 'old Entwurf' age is off by one. Minor. | Use a Berlin local date: heute.toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}). | lecture |
| S188-6 | `src/modules/statistik/components/StatistikBereich.jsx` L430-441 | If kostenZuordnen throws partway through the loop, the outer catch shows only the error, without how many were already taken over. serverOffen only concerns Zurücksetzen, so ignoring it here is fine. | Catch errors per item (count them) and always show the toast with uebernommen. | lecture |
| S189-8 | `src/modules/statistik/components/WirtschaftCockpit.jsx` L443-461 | +'' gives 0, and nothing checks that orange < green, so bad thresholds are saved; but only privileged users can edit, it is their own choice, and it can be undone. | In regelnSpeichern, reject empty/NaN values and orange > green. | lecture |
| S190-7 | `src/modules/statistik/entscheidungen.js` L164-167 | In korrigieren, f.bereich='' passes the != null check and clean('') stores '', unlike vorschlagen, which falls back to 'sonstiges'. | Use patch.bereich = clean(f.bereich) // 'sonstiges', and the same with 'mittel' for vertrauen. | lecture |
| S190-8 | `src/modules/statistik/entscheidungen.js` L185-189 | melde only notifies dispo:statistiker. The responsible person routed to in vorschlagen is never told, even though the comment says they are. | Send to 'dispo:'+(f.verantwortlichDrole // BEREICH_DROLE[neu.bereich] // 'einsatzleiter'), the same routing as vorschlagen. | lecture |
| S191-1 | `src/modules/statistik/entscheidungen.js` L185-189 | melde() only notifies dispo:statistiker. The responsible person named in the comment, old or new, is never told. | Also call melde({an: neu.verantwortlich, ...}), plus e.verantwortlich if it changed. | lecture |
| S191-4 | `src/modules/statistik/entscheidungen.js` L214-219 | When e.erreicht != null, an empty notiz is accepted and the log entry gets grund null. Only the screen asks for a reason. | if (e.erreicht != null && !clean(notiz)) throw new Error('Korrektur braucht Grund'); | lecture |
| S191-6 | `src/modules/statistik/logic.js` L1179 | gleichPart is computed over rows = all bs values, which includes Baustellen that only exist because of direct or split costs and have no activity. These still get an equal share. | Divide the equal pool only over rows with tage>0 (or anzahl>0). | lecture |
| S192-1 | `src/modules/statistik/lohnkosten.js` L174-178 | mitLohnkosten recomputes kosten, gewinn, marge and defizit, but it copies erloesFehlt (erloes==0 && kosten>0) unchanged. A row that only gets costs through Lohn keeps erloesFehlt=false, and summe.erloesFehlt stays stale. | In the row update add erloesFehlt: (c.erloes//0)===0 && kostenCt>0, and recount it in summe. | lecture |
| S192-3 | `src/modules/statistik/repository.js` L796 | sSet is called without await, then invalidateQueries runs right away, so the refetch can read the old store. Errors are also lost. Demo data only. | Add await before sSet (the function is async). | lecture |
| S192-4 | `src/modules/statistik/sammler.js` L996-1005 | Returns are set against sorties in array order, not by ts, despite the comment 'les plus anciennes'. With unsorted bewegungen the cost lands on the wrong date or month. The totals stay correct. | Loop over [...bewegungen].sort((a,b)=>String(a.ts).localeCompare(String(b.ts))). | lecture |
| S197-1 | `src/modules/unterkunft/components/UnterkunftUebersicht.jsx` L298 | `+regeln.vertragWarnTage // 60` turns an explicit 0 into 60, so the user's 0-day setting is ignored and alerts show anyway. | const warnTage = regeln.vertragWarnTage == null // regeln.vertragWarnTage === '' ? 60 : +regeln.vertragWarnTage; | lecture |
| S197-3 | `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx` L220-226 | The geplant/tatsächlich inputs and the ⏹ beenden button at lines 220-226 are not wrapped in `darfIchSchreiben`; only the block at line 259 is. A read-only role can therefore press write actions, and the repository has no role check of its own. | Wrap the inputs and button in `darfIchSchreiben && (...)`, or render the inputs readOnly when the user lacks write rights. | lecture |
| S197-4 | `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx` L61 | Clearing the field gives `+'' = 0`, which differs from the stored value, so zahlSetzen saves 0 silently. | In onBlur, skip when e.target.value.trim() === '' (and reset to the stored value). | lecture |
| S198-2 | `src/modules/unterkunft/logic.js` L127 | bettKonflikte compares with clean(b.bett)===bett and is case-sensitive, while bettenNamen lowercases names, so 'B3' and 'b3' never conflict. | Compare clean(b.bett).toLowerCase()===bett.toLowerCase(). | lecture |
| S198-3 | `src/modules/unterkunft/logic.js` L1468; parameterFormular 463 | .replace(',', '.') turns '1.234,56' into '1.234.56', which gives NaN, so the amount is rejected. There is an error message, so no wrong value is saved. | Use roh.includes(',') ? roh.replace(/\./g,'').replace(',','.') : roh. | lecture |
| S198-7 | `src/modules/unterkunft/neubewertung.js` L223-231 | unterkunftStatus is evaluated only for 'heute', but the doc says 'pour la période'. A house that ends (verfuegbarBis) inside the stay still returns da:true. A full house is not a valid example: being full is excluded on purpose. | Also evaluate unterkunftStatus at the decision's bis (or every day of the period) and return da:false if it is Beendet or Nicht verfügbar. | lecture |
| S199-6 | `src/modules/unterkunft/repository.js` L254-258 | belegen only checks that von is set. A bis earlier than von is stored as given, which gives an empty or inverted stay. | if (bis && bis < von) throw new Error('Ende vor Beginn.'); | lecture |
| S199-8 | `src/modules/unterkunft/tankgeld.js` L265-266 | When proTag is 0 or negative but days exist, grund is 'keine_tage', which is a misleading label. The result is unknown either way, so only the reason shown is wrong. | grund: proTag==null//!(p>0) ? 'tank_unbekannt' : 'keine_tage' | lecture |
| S200-1 | `src/modules/unterkunft/tankgeld.js` L505-529 | When no plan block contains the day, plan.tage falls back to tank.tage (count of requested days in the week, maybe with gaps) and is shown as 'X Tage in Folge'. The plan path itself is consecutive. This only happens when no plan is loaded. | In the fallback use tageInFolge(tank.tageListe) and take the block containing tagIso for tage/von/bis. | lecture |
| S200-2 | `src/modules/unterkunft/verbund.js` L93-96,139 | verbundeBilden groups people by the exact clean() name, but verbundVon matches with gleicherName. The same man spelled with different case or accents on two cases gets no Verbund. | Group with a normalized key (the same normalization gleicherName uses), or look up an existing key with gleicherName before adding a new one. | lecture |


## Annexe : partie B du rapport (audit des registres et des gardes)

Ces constats viennent de la partie B, qui porte sur les portes, les registres et les bancs. Ils touchent des fichiers de TON perimetre, donc ils sont a toi.

| Gravite ou id | Id ou prio | Constat | Correction | Preuve |
|---|---|---|---|---|
| MEDIUM | R1-16 | unterkunft loeschen removes the house record. statistik kostenAusUnterkunft only loops over existing houses, so that house's past rent disappears from cost stats even though contracts and payments are kept. | Soft-delete houses, or compute costs from contracts. | lecture |
| LOW | R1-17 | The unterkunft loeschen cascade does not touch state:unterkunft_entscheidungen, which are left orphaned. | Remove or mark entries for the deleted house. | lecture |
| LOW | R1-20 | Statistik reads unterkunft, zuordnungen and vertraege only. It never reads unterkunft_zahlungen, so actual payments are ignored. Only dokumentation reads them. | Include zahlungen when computing actual costs. | lecture |
