-- =============================================================================
-- 20261031180000 · K1-UMZUG-U4 · state:material — JEDE EINHEIT IHRE ZEILE
-- (Koordinator #43 6541726201, Verteilung #43 6541892984 / 6541948404 ;
--  Deploy-Messung #43 6541757205 ; Plan docs/DOMAENEN/BAUPLAN.md, Los U4).
-- =============================================================================
-- WARUM. Jede Material-Geste (Ausgabe, Rückgabe-Entscheid, Verbrauch, Inventar,
-- Baustellen-QR, Kaskade, Sicherung) schreibt den GANZEN Wert state:material mit
-- dem CAS des Schlüssels. Zwei Lager-Geräte an zwei verschiedenen Einheiten
-- kollidieren ; ein Gerät mit altem Stand verliert die ganze Schreibung.
--
-- WAS. KEINE eigene Tür (Koordinator 6541948404 : « Niemand baut eine zweite
-- Tür »). Die Domäne meldet sich beim KERN von K1-UMZUG-U1 an
-- (20261031171000 : kv_zeilen_domaenen / kv_zeilen / kv_zeilen_setzen) :
--   · Schlüssel ^state:material$ (demo: bleibt beim heutigen Weg) ;
--   · Listen je id : inventar, bewegungen, rueckgaben, verbrauch, nichtErhalten,
--     audit ; Objekte je Schlüssel : vorschlagEntscheidungen, qrEinzelKategorien,
--     baustellenQr ; als ein Wert : geloeschteStammdaten (Liste von ids).
--     Damit ist JEDES Feld, das eine Geste heute schreibt, als Zeile
--     ausdrückbar ; ein Feld außerhalb der Teile (alter Bestand) bleibt
--     unverändert, sonst geht die Geste den heutigen Weg (Client : ZEILE_BLOB).
--   · Die Zeile je Einheit liegt in kv_zeilen (Versionsfeld `version`) ; die
--     KV-Kopie zieht kv_zeilen_setzen in derselben Transaktion nach, der
--     Spiegel material_kv_eintraege folgt wie heute (trg_95/96, kvs_material_voll).
--   · Schalter read_from["schreib_zeile.material"] = "ein" (KERN ①), STANDARD
--     AUS : der Client ruft die Tür nicht (heutiger Weg, byte-gleich), die Tür
--     antwortet { ok:false, grund:'aus' } und schreibt nichts.
--
-- MA-RÜCKGABE. Unverändert über die enge Tür von K1-MATERIAL-FIX-2
-- (material_rueckgabe_einreichen, 20261031151000 ; Schalter
-- material:rueckgabe_nachholen) : sie hängt GENAU EINE Rückgabe an und ist
-- damit schon « eine Zeile ». kv_zeilen_setzen ist SECURITY INVOKER : ein
-- MA-Konto, das state:material heute nicht schreiben darf (RLS
-- app_state_schreibbar), darf es über die Zeilen-Tür auch nicht (42501).
--
-- KEIN RECHT ÄNDERT SICH. Keine Policy, kein GRANT, keine Rolle, kein
-- role_permissions. Keine Daten werden geschrieben : die Anmeldung ist eine
-- Zeile in kv_zeilen_domaenen. Rückfüllen (kv_zeilen_rueckfuellen('material',
-- false|true)) fährt NUR Deploy.
-- REJOUABLE : on conflict do update.
-- ROLLBACK :
--   delete from public.kv_zeilen_domaenen where domaene = 'material';
--   (Zeilen in kv_zeilen mit domaene = 'material' dürfen bleiben : kein Leseweg
--    liest sie ; Schalter vorher entfernen.)
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('material', '^state:material$',
   '[{"teil": "inventar", "pfad": ["inventar"], "form": "liste"},
     {"teil": "bewegungen", "pfad": ["bewegungen"], "form": "liste"},
     {"teil": "rueckgaben", "pfad": ["rueckgaben"], "form": "liste"},
     {"teil": "verbrauch", "pfad": ["verbrauch"], "form": "liste"},
     {"teil": "nichtErhalten", "pfad": ["nichtErhalten"], "form": "liste"},
     {"teil": "audit", "pfad": ["audit"], "form": "liste"},
     {"teil": "vorschlagEntscheidungen", "pfad": ["vorschlagEntscheidungen"], "form": "objekt"},
     {"teil": "qrEinzelKategorien", "pfad": ["qrEinzelKategorien"], "form": "objekt"},
     {"teil": "baustellenQr", "pfad": ["baustellenQr"], "form": "objekt"},
     {"teil": "geloeschteStammdaten", "pfad": ["geloeschteStammdaten"], "form": "wert"}]'::jsonb,
   'U4')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
