-- RETOUR de 20261223644000 : les douze index, comme avant. Rejouable. Aucune donnée.
CREATE INDEX IF NOT EXISTS zuweisungen_schicht_idx ON public.zuweisungen USING btree (schicht_id);
CREATE INDEX IF NOT EXISTS konversationen_baustelle_idx ON public.konversationen USING btree (woche_tag, block_index);
CREATE INDEX IF NOT EXISTS plan_bloecke_woche_idx ON public.plan_bloecke USING btree (woche_id);
CREATE INDEX IF NOT EXISTS schichten_woche_idx ON public.schichten USING btree (woche_id);
CREATE INDEX IF NOT EXISTS schicht_zeilen_schicht_idx ON public.schicht_zeilen USING btree (schicht_id);
CREATE INDEX IF NOT EXISTS schicht_bestaetigungen_woche_idx ON public.schicht_bestaetigungen USING btree (woche_tag, namens_schluessel);
CREATE INDEX IF NOT EXISTS bestaetigung_erinnerungen_woche_idx ON public.bestaetigung_erinnerungen USING btree (woche_tag, namens_schluessel);
CREATE INDEX IF NOT EXISTS sakra_kanal_lesungen_nachricht_idx ON public.sakra_kanal_lesungen USING btree (nachricht_id);
CREATE INDEX IF NOT EXISTS lohn_stundensaetze_ma_idx ON public.lohn_stundensaetze USING btree (mitarbeiter_ref, art);
CREATE INDEX IF NOT EXISTS wochenplan_versand_woche_idx ON public.wochenplan_versand USING btree (woche_tag);
CREATE INDEX IF NOT EXISTS nachtraege_projekt_idx ON public.nachtraege USING btree (projekt_id);
CREATE INDEX IF NOT EXISTS baustellen_hinweise_woche_idx ON public.baustellen_hinweise USING btree (woche_tag);
