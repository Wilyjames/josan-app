# L04 — lib-donnees-et-formats

**Perimetre de fichiers (strict) :** tous les autres src/lib/*.js a la racine (format, baustelleCascade, diagnose, excel, backup, dates, storage, roles, verlauf...)

**77 bugs confirmes** — C-SUR 6, MEDIUM 28, LOW 43 — sur 32 fichiers.

C-SUR = partie C du rapport (les plus sures, deja prouvees par un test node). HIGH / MEDIUM / LOW = partie D.
Les numeros de ligne sont ceux du commit 76b259d1c. Localise toujours par le TEXTE, jamais par le numero.

## Fichiers de ce lot, par nombre de bugs

- `src/lib/format.js` : 9
- `src/lib/baustelleCascade.js` : 8
- `src/lib/backup.js` : 6
- `src/lib/diagnose.js` : 6
- `src/lib/bedarfsprognose.js` : 5
- `src/lib/excel.js` : 5
- `src/lib/eingabeUrteil.js` : 2
- `src/lib/dispoImport.js` : 2
- `src/lib/kontakt.js` : 2
- `src/lib/stammdatenZeilen.js` : 2
- `src/lib/storage.js` : 2
- `src/lib/verlauf.js` : 2
- `src/lib/dates.js` : 2
- `src/lib/demoWeltRest.js` : 2
- `src/lib/eingabePorten.js` : 2
- `src/lib/roles.js` : 2
- `src/lib/schichtSpeicher.js` : 2
- `src/lib/sentinelle.js` : 2
- `lib/geld.js` : 1
- `lib/woche.js` : 1
- `src/lib/ui-schrift.js` : 1
- `src/lib/echtzeitAbgleich.js` : 1
- `src/lib/geduldigesFeld.js` : 1
- `src/lib/sakra-mappe.js` : 1
- `src/lib/sessionMeldungen.js` : 1
- `src/lib/tagDuplizieren.js` : 1
- `src/lib/aktionen.js` : 1
- `src/lib/atws.js` : 1
- `src/lib/kaskade-journal.js` : 1
- `src/lib/kollisionsText.js` : 1
- `src/lib/menue.js` : 1
- `src/lib/vorschauAblauf.js` : 1

## C-SUR

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| JOSAN-V2-F07 | `src/lib/eingabeUrteil.js` zahlUrteil/zahlWert L32,46 | German number parsing: only the first ',' becomes '.', and '.' is never treated as a thousands separator | Add one helper and use it in both zahlUrteil and zahlWert instead of `t.replace(",", ".")`. It treats '.' as a thousands separator only when it is followed by exactly 3 digits, and keeps a plain "37.5" working: const deZahl = (t) => /^[+-]?\d{1,3}(\. | test |
| JOSAN-V2-L02 | P1 | `lib/geld.js` buildGeld L217-219 | Bornes du registre de factures en UTC avec une tolérance d'un jour : le jour après `bis` (et la veille de `von`) reçoit une part du CA | Bornes au jour local (`tagStart`/`tagEnde`) |
| JOSAN-V2-L03 | P1 | `lib/woche.js` buildAbsences L1215 | Une absence qui couvre le passage à l'heure d'hiver perd son dernier jour : la personne malade est considérée présente | Parser `von`/`bis` en local (`+"T00:00"`) |
| JOSAN-V2-R11 | P2 | `src/lib/backup.js` adminProtokolleLoeschen L1302-1333 | The journal is partly wiped before the guard that is meant to refuse a partial wipe. state:eventlog and state:eventlog_archiv are emptied first; only afterwards do the 'abgeschnitten' checks throw. The throw also skips the audit entry and the Verlauf line. (demonstrated) | Move both reads and checks to before any wipe. Just after `const auditVorher = await dashboardResetAudit();`, add: `const archiv = await archivScheiben(); if (archiv.abgeschnitten) throw ...; const live = await liveScheiben(); if (live.abge |
| JOSAN-V2-R12 | P1 | `src/lib/dispoImport.js` zusatzFusionieren L1691-1715 | The reimport merge rebuilds z only from kontakte/hinweise/bemerkungen/eigentum/einweisung/artDerArbeit/betra/sipla/unterlagen. It drops z.lnw, the per-day document section that zusatzNormalisieren in woche.js keeps. That is the exact silent loss the woche.js c (demonstrated) | In zusatzFusionieren, before `return zusatzNormalisieren(out);`, add: `if (a && a.lnw) out.lnw = a.lnw;` (the import never produces lnw, so the existing one is kept). |
| JOSAN-V2-R18 | P3 | `src/lib/ui-schrift.js` lokaleAnzeigeLoeschen L~341-348 | This function rebuilds the josan:anzeige key from lokaleAnzeige(), which returns only the 5 UI fields, and writes that over the whole key. Every other field is lost, including the menu fold state stored under 'menue'. This is the same data-loss bug that the co (demonstrated) | In lokaleAnzeigeLoeschen, start from the raw stored object instead of lokaleAnzeige(): `let l = {}; try { const roh = globalThis.localStorage.getItem(UI_LOKAL_KEY); const v = roh ? JSON.parse(roh) : null; if (v && typeof v === "object") l = |

## MEDIUM

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| S041-8 | `src/lib/backup.js` L430-432 | The pieces are overwritten under fixed names before the index. If a later write fails, the old index still points at a mix of new and old pieces, and vorWiederherstellungVoll returns that mix as a valid snapshot. This contradicts the comment at l.419. | Delete or invalidate the old index first (sSet(VOR_WIEDERHERSTELLUNG_KEY,null)) before writing pieces, or use a per-snapshot generation prefix for piece keys. | lecture |
| S042-6 | `src/lib/baustelleCascade.js` L251-256 | When the only reference is value.key, remapPipeKey computes nk, but the returned spread writes back only baustelleKey or kastenKey. So key stays at the old index, which after the shift names a different Kasten. | Add ...(!value.baustelleKey && !value.kastenKey && value.key ? { key: nk } : {}) to the returned object. | lecture |
| S042-7 | `src/lib/baustelleCascade.js` L252,328 | The guard /^.+\/\d+$/ rejects 'KW12/3/2', even though remapPipeKey and its regex (.+?)\/(\d+)(\/.*)? handle the suffix. So a suffixed key is neither remapped nor deleted, in remapRefRecord and in refRecordVerschieben. | Change the guard to /^.+?\/\d+(\/.*)?$/ in both places. | lecture |
| S043-3 | `src/lib/baustelleCascade.js` L892 | Line 892 writes `b${indexMap.get(oldBi)}` with no null check, so a stale or out-of-range block index becomes 'bundefined:t..' and the confirmation is lost. The durchfuehrung block guards this case. | const nb=map.indexMap.get(oldBi); schichten[nb==null?sk:`b${nb}${m[2]}`]=sv; | lecture |
| S043-7 | `src/lib/baustelleCascade.js` Lchat branch | The chat:konv keys are nulled or moved directly, then zweigFertig('chat') runs, while the chatindex write goes through the later batch. If the batch fails, the index still points to the nulled ids, and a resume skips the chat branch because it is already marked done. | Mark the chat branch done only after the batch has written state:chatindex, or write the index before moving the conversations. | lecture |
| S044-1 | `src/lib/bedarfsprognose.js` L173-175, 302 | planLesen keys kws by isoWeek(d) only; line 302 sorts by a.kw - b.kw, so 2027 KW1/2 come before 2026 KW52 (and a window over 52 weeks would merge weeks). | Key and sort by `${isoYear}-${String(kw).padStart(2,'0')}` (or sort by the first tage iso). | lecture |
| S044-6 | `src/lib/bedarfsprognose.js` L302 | Same as S044-1: the Map key and sort use the bare week number, so the order is wrong across a year boundary. | Sort by z's first day iso instead of a.kw - b.kw; key the Map by ISO year+week. | lecture |
| S048-1 | `src/lib/diagnose.js` L112 | euro() (format.js:145) takes euros and shows 2 decimals; Math.round(summeCt/100) drops cents: 149 ct shows as 1,00 €. | euro(summeCt / 100) | lecture |
| S048-2 | `src/lib/diagnose.js` L135-143 | Array.isArray([]) is true, so the check runs. With ziele.size 0 it only tests for an empty string and shows 'alle ... Empfänger' for unknown targets. | Only run the check when d.gueltigeZiele.length > 0, otherwise report it as nicht geprüft. | lecture |
| S048-5 | `src/lib/diagnose.js` L297-305 | ueberschneidet doesn't handle bis<von. For 22-06 vs 23-02, a1(1320)<b2(120) is false, so no conflict is reported. | In min handling: if (a2<=a1) a2+=1440; if (b2<=b1) b2+=1440; (also compare b shifted by ±1440). | lecture |
| S048-6 | `src/lib/diagnose.js` L~120 | Same as S048-1: 40 ct shows as 0,00 € because of Math.round before euro(). | euro(summeCt / 100) | lecture |
| S048-7 | `src/lib/diagnose.js` L~300 | Same as S048-5: overnight shifts are never flagged as overlapping. | If bis<=von, add 1440 to bis before comparing. | lecture |
| S060-2 | `src/lib/echtzeitAbgleich.js` L71-91 | supabase.js:476 says the writing browser sets updated_at and there is no DB trigger. The cursor is the max updated_at seen and never moves back, so one client with a fast clock makes later polls skip correctly-timed writes until the 2-min full refresh. Needs a skewed clock. | In aufnehmen, cap the timestamp: curseur = Math.max(curseur ?? 0, Math.min(t, Date.now())). Better: set updated_at = now() with a DB trigger. | lecture |
| S062-2 | `src/lib/excel.js` L276-287 | excel.js:276-287 reads money with +g(...)//0. A text cell like "1.234,56" gives NaN, which becomes 0 with no message, and a row with no Baustelle is skipped. Number cells, the normal case, work. | Add a helper num(v): return v if it is a number, otherwise +String(v).replace(/\./g,'').replace(',','.'). Use it for netto, brutto, eingB and offen. | lecture |
| S062-3 | `src/lib/excel.js` L34 vs 195 | The import loop at line 34 stops at r<=220, but the export at line 195 writes row 4+i with no limit. Employees past row 220 are dropped without a warning; this only happens with more than 217 staff. | Loop to sheetMaxRow(sd) instead of 220. | lecture |
| S062-6 | `src/lib/excel.js` L~104 for r<=220 | Same as S062-3: the import stops at row 220 but the export has no limit, so a staff list over 217 loses employees on a round trip without a warning. | Loop to sheetMaxRow(sd) instead of 220. | lecture |
| S062-8 | `src/lib/excel.js` L~108 pin | excel.js:38 sets the PIN to the last 4 digits of the phone, or "0000" when there is no phone. The App.jsx:3296 login also falls back to "0000". This is an easily guessed default credential for the employee login. | Generate a random 4-digit PIN (crypto.getRandomValues) and require a change on first login. Remove the //"0000" fallback in the login check. | lecture |
| S064-7 | `src/lib/format.js` L218 | Stripping non-digits turns '+49 (0)170…' into '490170…'. The trunk zero is kept, so the tel/WhatsApp link is broken with no error. | After normalising: if (s.startsWith('490')) s = '49' + s.slice(3). | lecture |
| S065-4 | `src/lib/format.js` LfmtH | node: fmtH(-30) returns '-1:-30'. Math.floor goes down on negatives and % keeps the sign. Callers mostly pass non-negative net minutes, so this only shows on unusual input. | const s=min<0?'-':'',a=Math.abs(min//0); return `${s}${Math.floor(a/60)}:${String(a%60).padStart(2,'0')}`. | test |
| S065-5 | `src/lib/geduldigesFeld.js` L853/859 | The cited line 853/859 doesn't exist (the file has 104 lines), but the claim holds in feldSchritt/urteilen. node: typing 'Anna' with suggestion ['Anna'], then leaving the field, gives schreibungen ['Anna','Anna']. urteilen never sets extern, so the blur check text===extern fails and the value is written a second time. | In urteilen's success branch, return {...z,text,extern:text,refus:'',urteile,schreibungen:[...]}. | test |
| S068-4 | `src/lib/kontakt.js` L15 | /(?!^)\+/ strips the + when it isn't at index 0; ' +49 171 123' gives tel:49171123. | Use String(tel//'').trim() before the replaces. | lecture |
| S068-5 | `src/lib/kontakt.js` L~10 | Same as S068-4: leading whitespace makes the + get stripped. | Trim the input first. | lecture |
| S079-7 | `src/lib/sakra-mappe.js` L498 | Line 498 requires dok.baustelle to equal the Schicht's own weekTag/block. A grappe LN keyed to the first Kasten is therefore hidden for Schichten in the other Kästen, while einsaetzeDesDokuments (06.10 fix) does count them. | Replace the baustelle check with a membership test, as checklisteDerSchicht does: keep the doc only if (einsaetzeDesDokuments(data,dok)//[]).some(x=>x.weekTag===e.weekTag&&String(x.block)===String(e.block)&&x.tag===e.tag). | lecture |
| S081-3 | `src/lib/sessionMeldungen.js` L48-50 | The st===0 check runs first and wins for any error without a status, so 'rate limit' or 'not confirmed' messages show 'no connection'. Only happens on errors that have no status. | Check only the network regex first, and move the bare st===0 fallback after the 429, not-confirmed and 402 checks. | lecture |
| S085-3 | `src/lib/stammdatenZeilen.js` L742-757 | lohnUnterschied returns entfernt.saetze/zusaetze, but zeilenZuerstSchreiben never reads them. A removed Lohnsatz or Funktionszusatz stays in its DB table and does not appear in the report. Deleted mitarbeiter, by contrast, are reported in 'verschwunden'. | Under darfLohn, add lohn.entfernt.saetze/zusaetze to the report (e.g. bericht.verschwunden or a new field), or delete the rows through a schreiber method. | lecture |
| S085-4 | `src/lib/storage.js` L1343-1354 | After the awaited set, ausstandErledigt(key) deletes the queue entry without checking it is still the one that was sent. If schreibungVormerken or sSet queues a newer value for the same key while the replay is in flight, that newer value is dropped and never sent. Needs a timing race. | Remember the sent o[key].json, and in ausstandErledigt delete the entry only if its current json still equals it. | lecture |
| S086-1 | `src/lib/tagDuplizieren.js` L122-128 | Line 117 runs `Object.assign(Z, VERLEBT_TAG)` whenever the mode is ueberschreiben, whatever parts are selected. So a material-only overwrite wipes the target's status, kritisch, ln, lo and re. geplant and kopiertVon are also set even when nothing was copied. Only happens with a partial selection, which is uncommon. | Only reset when infos or team is selected: `if (ueber && (t.infos // t.team)) Object.assign(Z, VERLEBT_TAG);`. Only set geplant/kopiertVon when at least one part is selected. | lecture |
| S087-4 | `src/lib/verlauf.js` L312-367,551,562 | sSeriell only locks within one tab. The rotation and archive code reads a slice and then calls sSet with the merged array (as does the write to state:eventlog). With no version check, two devices writing at the same moment overwrite each other's entries. This only happens under concurrency. | Do the append on the server in one step (an RPC that appends to the jsonb array), or add a version column and retry when the write finds it changed. | lecture |

## LOW

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| S032-2 | `src/lib/aktionen.js` L174 | A Date 'heute' is turned into its UTC date with toISOString. From 00:00 to 01:00/02:00 Berlin time that is still yesterday, so the overdue/due-soon scoring is off by one day. It only affects priority ranking. | Take the Berlin day: heute.toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}) instead of toISOString(). | lecture |
| S039-2 | `src/lib/atws.js` L126-132 | boxenZahl('  ') returns 0, which is stored as a fact (the comment says null ≠ 0). boxenZahl('1.000') returns 1. | Use `if (v == null // String(v).trim() === '') return null;` | test |
| S041-2 | `src/lib/backup.js` L1026-1030 | tabellenFotografieren returns {fehler} instead of throwing, and dashboardsZuruecksetzen goes on with only the KV photo and records nothing. A later restore of that photo does set the divergence flag. | If tabellenFoto.fehler, store kvFoto.tabellenFehler = tabellenFoto.fehler and include it in the reset audit entry. | lecture |
| S041-4 | `src/lib/backup.js` L1242 | Line 1242 calls backupWiederherstellen(backup) without passing wer, so the restore log, the abort memory and the divergence entry get wer null or a fallback. | backupWiederherstellen(backup, { wer }) | lecture |
| S041-5 | `src/lib/backup.js` L1588, 1240-1242 | The pre-restore snapshot is a bare sammleBackup() with no tabellenSicherungId, so undoing a restore brings back the KV but not the tables. It is not silent: the divergence flag is set (l.1878ff). | Before vorWiederherstellungAblegen, call tabellenFotografieren({art:'vor_wiederherstellung',wer}) and attach its sicherungId to the snapshot. | lecture |
| S041-7 | `src/lib/backup.js` L1714-1718 | blobsDerFamilie skips any id found in soll, so foto:m1 uploaded after the photo survives even though the photo has no foto:m1 key. Only a profile picture is affected. | In the foto families, skip an id only if `k in keys`, i.e. drop the soll.has check for the foto: prefix. | lecture |
| S042-4 | `src/lib/baustelleCascade.js` L1823-1824 | The cleaner collects raw names in a Set with no waisenEindeutig/norm dedup, so case variants are processed and reported as separate names, while the finder shows one. Only the reported count is off; deleting both variants is harmless. | Use const namen = waisenEindeutig([...kandidaten]).sort(...), as verwaisteBaustellenFinden does. | lecture |
| S042-5 | `src/lib/baustelleCascade.js` L1830-1834 | writeWeek runs only after baustelleSidecarsLoeschen, so if that throws, the empty blocks stay in the plan. The weeks come from the caller and are written without CAS. This is a rare manual action, and the sidecar cleanup can be rerun. | Reload the weeks just before writing (or write through the CAS path), and write them in a finally block or before the sidecar step. | lecture |
| S043-6 | `src/lib/baustelleCascade.js` Lbaustellen_loeschlauf_schliessen rpc | The try only catches network errors. An {error} returned by the RPC is ignored, so the run stays open without anyone noticing. The deletions themselves already succeeded. | const {error:se}=await supabase.rpc(...); if(se) console.warn('[cascade] loeschlauf_schliessen',se); | lecture |
| S043-8 | `src/lib/baustelleCascade.js` Ltabellen branch / eintrag (~1560-1680) | vollstaendig is computed only from gescheitert (the failed batch writes). When the tables branch fails, tabellenZeilen=null and only the Verlauf action name changes; the audit still says vollstaendig:true and unvollstaendig:[]. The branch is journaled as failed, so a resume can still retry it. | vollstaendig: gescheitert.length===0 && tabellenZeilen!==null, and add 'tabellen' to unvollstaendig when tabellenZeilen===null. | lecture |
| S044-4 | `src/lib/bedarfsprognose.js` L263-265 | bisIso = von+7*wochen and the check `iso > bisIso` is inclusive, so the window has 7w+1 days. From a Monday, the next Monday falls in and gives a one-day extra KW row. | Use bis.setDate(+wochen*7-1), or test `iso >= bisIso`. | lecture |
| S044-5 | `src/lib/bedarfsprognose.js` L263-265,170 | Same off-by-one as S044-4: the inclusive end adds day 7w+1 as a stray KW row. | Make the end exclusive (iso >= bisIso). | lecture |
| S044-7 | `src/lib/bedarfsprognose.js` L319 | belegt is keyed by namensSchluessel(e.name) and looked up by ma.name, even though e.maId is stored. Two staff with the same name share one assignment state. Same names are rare. | Key belegt by e.maId when present (fall back to name), and look up by ma.id first. | lecture |
| S047-3 | `src/lib/dates.js` L257 | When the months span two years, only the last year is printed (l[1]), so the label reads 'Dez–Jan 2027'. Display only. | If f[1]!==l[1], print `${ml(f[0],f[1])} ${f[1]}–${ml(l[0],l[1])} ${l[1]}`. | lecture |
| S047-4 | `src/lib/dates.js` L316-317 | revDate returns the same Date object it was given, and a.setHours(0,0,0,0) then changes the caller's anker. Existing callers pass fresh Dates, so nothing breaks today. | Copy it first: const a0=revDate(anker); const a=a0?new Date(a0):null; | lecture |
| S047-5 | `src/lib/demoWeltRest.js` L148-153 | 'zahlungen' is added to the report even when no plan entry is found and nothing is paid. This only affects the status text of the demo seeding. | Move aus.push("zahlungen") inside the if (erste) block. | lecture |
| S047-6 | `src/lib/demoWeltRest.js` L49,159-172 | With a single week, w0 and w1 are the same week, so its current and future shifts get status durchgefuehrt. This needs unusual input in demo-only code. | In durchfuehrung, return "keine" when l.w0===l.w1 (or only set past days). | lecture |
| S048-3 | `src/lib/diagnose.js` L207-209,230 | With an empty prefix list or empty erlaubteRollen, everything passes and the screen shows 'alle Schlüssel folgen dem Schema' / 'Rollen stimmig' instead of nicht geprüft. | If !prefixe.length, push a nicht geprüft result instead of green; do the same for empty erlaubteRollen. | lecture |
| S050-2 | `src/lib/dispoImport.js` L1633-1634 | revDate('YYYY-MM-DD') is read as UTC midnight and isoDay then reads it locally, so the bound moves one day earlier in time zones west of UTC. Harmless in Berlin. | Parse the bounds with isoZuDatum(fenster.von/bis) instead of revDate. | lecture |
| S060-4 | `src/lib/eingabePorten.js` L197 | (opt && opt.tiefe) // 2 turns 0 into 2. This is only an audit helper option. | const tiefeMax = opt && opt.tiefe != null ? opt.tiefe : 2; | lecture |
| S060-6 | `src/lib/eingabePorten.js` L80-83,106-108 | I ran kommentareTilgen on copied code with "<p>l'Urlaub</p>\n// secret\nx". The output was unchanged, so the real // comment stayed, and later field verdicts can go wrong. This affects only the audit tool's report. | Treat ' as a string start only in code context (not inside JSX text), and skip regex literals; or parse with a real tokenizer such as acorn-jsx. | test |
| S061-2 | `src/lib/eingabeUrteil.js` L~17 and ~31 (Number(t.replace(",","."))) | The code calls Number(t.replace(',','.')), so '1.500' becomes 1.5 with no error. The only visible caller is the weekly-hours field (0-168), where a thousands separator is unlikely, so the impact is small. | Reject input that has a '.' followed by exactly 3 digits, or remove the dots before replacing ',' with '.'. | lecture |
| S062-4 | `src/lib/excel.js` L44 | Number("8,5") is NaN, so the value counts as not given and the old Verbrauch stays. The export writes S7 as a number, so this needs a cell typed in by hand as text. | Use Number(String(cellV(sd,'S7')).replace(',','.')), and the same for S8. | lecture |
| S064-3 | `src/lib/format.js` L140 | String() turns every object into '[object Object]', so on a key collision the first value is kept, not the 'most recent' the comment promises. The comment itself calls this case theoretical. | Compare JSON.stringify(v), or a timestamp field if one exists. | lecture |
| S064-4 | `src/lib/format.js` L145 | euro(1750) gives '1750,00 €', but the format comments say '1.750,00 €'. The amount is right; only the display differs. | Use Number(n//0).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'. | lecture |
| S064-5 | `src/lib/format.js` L214 | The regex takes any 1-2 digits and 2 digits, so '25:99' gives 1599 minutes instead of null. It only matters if the user types an impossible time. | Return null when hours > 24 or minutes > 59. | lecture |
| S064-6 | `src/lib/format.js` L216 | floor(-30/60) = -1 and -30 % 60 = -30, so the output is '-1:-30'. The callers I checked pass only values that are positive or sums of minutes, so this is rarely reached. | Format the sign separately: s = min<0 ? '-' : '', then format Math.abs(min). | lecture |
| S064-8 | `src/lib/format.js` L228 | The country code is guessed from length: any number longer than 10 digits gets a 2-digit code, so a US number shows as '+12 125…'. This affects only the screen; the stored value and links are unchanged. | Use a small table of country-code prefixes, or show '+'+d grouped without splitting off a country code. | lecture |
| S065-2 | `src/lib/format.js` L42 | node: rund2(1.005) returns 1, not 1.01. Float error breaks the promised half-up rounding, but only on values that sit exactly on a half cent. | Math.round((+x//0)*100+Number.EPSILON*100)/100, or round via toFixed on (x*100).toPrecision(15). | test |
| S065-3 | `src/lib/format.js` Leuro | euro(1750) returns '1750,00 €' because toFixed+replace adds no thousands separator. The comment at format.js:203 claims '1.750,00 €'. Display only. | Use n.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'. | test |
| S066-4 | `src/lib/kaskade-journal.js` L343-347 | beschneiden keeps zu.slice(-20) by array position, and absichtSchliessen replaces the entry in place, so an old intent that just closed can be pruned right away. Only the closed-entry archive is affected; open intents are kept. | Sort zu by beendetAm before slice(-KASKADE_JOURNAL_ARCHIV). | lecture |
| S067-1 | `src/lib/kollisionsText.js` L44-97 | saat.js writes state:personalakte, but FESTE_SCHLUESSEL has no entry for it, so a collision on that key gets no human name (the raw key or no name is shown). This only affects the label. | Add "state:personalakte": "Personalakte" to FESTE_SCHLUESSEL. | lecture |
| S075-2 | `src/lib/menue.js` L352 | new Map(alle.map(...)) keeps the last index for a repeated id, so when two views have the same usage count, a duplicated view sorts by its later position. This only matters if one view id appears in two groups. | Build rang so the first index wins: alle.forEach((it,i)=>{ if(!rang.has(it[0])) rang.set(it[0],i); }) | lecture |
| S078-6 | `src/lib/roles.js` L1784-1795 | schreibRollen only re-adds master. Old or hand-written overrides that skipped the validator can therefore remove chefin/teamleiter, even though unentziehbar promises they keep their right. | In schreibRollen, add the missing unentziehbar(bereich) roles to gueltig before returning. | lecture |
| S078-7 | `src/lib/roles.js` L1785,1834,1840 | SCHREIB_BEREICHE is a plain object literal, so ['constructor'] returns Object, which passes !def, and spreading def.standard (undefined) throws. Callers only pass internal constants for bereich, so this is hard to reach. | const def=Object.hasOwn(SCHREIB_BEREICHE,bereich)?SCHREIB_BEREICHE[bereich]:null; (same guard in unentziehbar and schreibRechteFehler). | lecture |
| S080-1 | `src/lib/schichtSpeicher.js` L240-248 | Lines 81-83 only rewrite schichtKey when it is 'verschoben'. When it is 'weg' the record is kept with the old key, which now names the row that moved up. Inputs like this (a whole-Schicht key whose value names a row) are unusual. | In the sv.schichtKey branch add: if (rv.art === 'weg') { zahl.entfernt++; anders = true; continue; } | lecture |
| S080-2 | `src/lib/schichtSpeicher.js` L~75-80 | Same defect as S080-1: when schichtKey points at the deleted row ('weg') it is ignored, so after the shift it names the next person. | Drop the record when rv.art === 'weg', the same way an outer key that is 'weg' is dropped. | lecture |
| S081-1 | `src/lib/sentinelle.js` L121 | tag = toISOString().slice(0,10) is the UTC date, so 00:00–02:00 Berlin falls on the previous day. It is only a dedup key for a witness entry. | Build tag with Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date()). | lecture |
| S081-2 | `src/lib/sentinelle.js` L51-61 | The marque is added before sSet. On failure the catch returns null, but the marque stays, so the finding is never retried this session. Diagnostic journal only. | Call dejaKonstatiert.delete(marque) in the catch, or add the marque only after sSet succeeds. | lecture |
| S085-2 | `src/lib/stammdatenZeilen.js` L580 | Ran it: maSchluessel(null) throws a TypeError (reads .ref of null), because && binds before ?:. Callers normally pass real row objects, so impact is low. | String(z && z.ref != null ? z.ref : "") | test |
| S085-5 | `src/lib/storage.js` L434 | The offline catch returns MEM[key] by reference, with no copy and no withFallback. A caller that mutates the result changes the in-memory store. Other paths return a fresh parse. | if(MEM[key]!=null)return withFallback(structuredClone(MEM[key]),fb); | lecture |
| S087-5 | `src/lib/verlauf.js` L624-631 | ZUGRIFF_GESEHEN.add(schluessel) runs before logEreignis is awaited. If logEreignis throws, the error is caught and the key stays cached, so the same refusal is skipped for the rest of that minute. | In the catch block, call ZUGRIFF_GESEHEN.delete(schluessel) (declare schluessel outside the try), or add the key only after logEreignis succeeds. | lecture |
| S088-2 | `src/lib/vorschauAblauf.js` L515-519 | An explicit horizontTage is only floored at MIN. MAX=365 is enforced for the stored setting but not here, so a caller can pass a huge window. | Math.min(VORSCHAU_HORIZONT_MAX, Math.max(VORSCHAU_HORIZONT_MIN, Math.trunc(Number(horizontTage)))) | lecture |


## Annexe : partie B du rapport (audit des registres et des gardes)

Ces constats viennent de la partie B, qui porte sur les portes, les registres et les bancs. Ils touchent des fichiers de TON perimetre, donc ils sont a toi.

| Gravite ou id | Id ou prio | Constat | Correction | Preuve |
|---|---|---|---|---|
| 008 | P3 | Auteur du journal = texte libre | verlauf.js:319 | code |
| 014 | P3 | wiederherstellungAbbruchQuittieren hors sweep, sans contrôle | backup.js:1929 | code |
| LOW | R1-13 | baustelleCascade.js:754 rewrites bewegungen, rueckgaben and audit but leaves material.verbrauch and nichtErhalten pointing at the deleted Baustelle. | Filter verbrauch and nichtErhalten by Baustelle in the cascade. | lecture |
| LOW | R1-15 | The cascade's LESE_KEYS (baustelleCascade.js:598) has no state:steuerfaelle or state:distanzmatrix. | Add both keys to the cascade. | lecture |
