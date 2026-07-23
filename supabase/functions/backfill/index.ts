// Edge Function "backfill" — remplit les TABLES v2 depuis le KV app_state.
// Phase 1 (bascule 23.07) : mitarbeiter + lien profiles.mitarbeiter_uuid +
//   baustellen + schichten + zuweisungen (avec statut Bestätigung depuis conf2).
// Phase 2 (bascule 24.07) : Fuhrpark (fahrzeuge, zuordnungen, ereignisse,
//   kfz-kosten) + Kraftstoff (anfragen, transaktionen, tankbelege, konto-
//   bewegungen). body {phase:1|2|"alle"} — défaut "alle".
//
// Sécurité : service_role côté serveur uniquement ; l'appelant doit être
// Disposition master/chefin (même patron que admin-accounts). IDEMPOTENT :
// upserts par source_key / client_request_id / colonnes uniques — relançable
// sans doublons (les tables sans clé naturelle sont dédupliquées à la main).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const clean = (s: unknown) => String(s ?? "").trim();
const slugKV = (s: string) => clean(s).toLowerCase();
const oderNull = (s: unknown) => clean(s) || null;
const zahlOderNull = (x: unknown) => (x == null || String(x) === "" || isNaN(+String(x)) ? null : +String(x));
/** Restreint une valeur à un enum Postgres (une valeur hors liste ferait
 *  échouer tout le lot d'upsert). */
const imEnum = (wert: unknown, erlaubt: string[], sonst: string) => {
  const w = clean(wert);
  return erlaubt.includes(w) ? w : sonst;
};

// Les semaines sont stockées COMPRESSÉES (packWeek, src/lib/woche.js :
// blocks = { a, rn, t(titles), d(days[10]), p(pers), m(mat) }). Réplique
// fidèle d'unpackWeek — tolérante à un éventuel format déjà déplié.
const unpackWeek = (x: any) => {
  if (!x || !Array.isArray(x.blocks)) return x;
  const packed = x.blocks.length > 0 && x.blocks[0] && ("d" in x.blocks[0] || "t" in x.blocks[0]) && !("days" in x.blocks[0]);
  if (!packed) return x;
  return {
    tag: x.tag, monday: x.monday,
    blocks: x.blocks.map((b: any) => ({
      addr: b.a || "",
      titles: b.t || Array(7).fill(""),
      days: (b.d || []).map((a: any[]) => ({
        uhrzeit: a?.[0] || "", kunde: a?.[1] || "", anr: a?.[2] || "",
        ln: a?.[3] || "", status: a?.[6] || "", kritisch: a?.[7] || "", tp: a?.[8] || "",
      })),
      pers: (b.p || []).map((r: any[]) => ({
        perDay: (r || []).map((y: any[]) => ({
          funktion: y?.[0] || "", gemeldet: y?.[1] || "", abgerechnet: y?.[2] || "", auto: y?.[3] || "",
        })),
      })),
    })),
  };
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST attendu" }, 405);
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

    // ---- Auth : master/chefin uniquement ----
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);
    const { data: prof } = await admin.from("profiles").select("role,drole,droles").eq("id", u.user.id).maybeSingle();
    const rollen = [prof?.drole, ...(Array.isArray(prof?.droles) ? prof.droles : [])];
    if (!(prof?.role === "disposition" && rollen.some((r) => r === "master" || r === "chefin")))
      return json({ error: "Keine Berechtigung" }, 403);

    let phase: string | number = "alle";
    try { phase = (await req.json())?.phase ?? "alle"; } catch { /* corps vide = alle */ }
    const p1 = phase === 1 || phase === "1" || phase === "alle";
    const p2 = phase === 2 || phase === "2" || phase === "alle";

    // ---- Lire le KV ----
    const kv = async (key: string) => {
      const { data } = await admin.from("app_state").select("value").eq("key", key).maybeSingle();
      try { return data?.value != null ? JSON.parse(data.value) : null; } catch { return null; }
    };
    const stamm = (await kv("app:stammdaten")) || {};
    const maListe = Array.isArray(stamm.mitarbeiter) ? stamm.mitarbeiter : [];
    const stats: Record<string, unknown> = { version: 4, phase };

    // ---- 1) mitarbeiter (source_key = id KV) — toujours exécuté : les deux
    //         phases ont besoin du mapping id KV → uuid. ----
    const maRows = maListe.filter((m: any) => m && m.id && clean(m.name)).map((m: any) => ({
      source_key: m.id, name: clean(m.name), tel: oderNull(m.tel), email: oderNull(m.email),
      start_adresse: oderNull(m.start || m.adresse),
      funktionen: [clean(m.funktion)].filter(Boolean),
      aktiv: m.aktiv !== false, quelle: "migration",
    }));
    stats.mitarbeiter = 0;
    for (let i = 0; i < maRows.length; i += 100) {
      const { error } = await admin.from("mitarbeiter").upsert(maRows.slice(i, i + 100), { onConflict: "source_key" });
      if (error) return json({ error: "mitarbeiter: " + error.message, stats }, 500);
      stats.mitarbeiter = (stats.mitarbeiter as number) + Math.min(100, maRows.length - i);
    }
    const { data: maDb } = await admin.from("mitarbeiter").select("id,source_key").not("source_key", "is", null);
    const maUuid = new Map((maDb || []).map((r: any) => [r.source_key, r.id]));
    const maUuidVonName = (name: string) => {
      const m = maListe.find((x: any) => clean(x.name).toLowerCase() === clean(name).toLowerCase());
      return m ? maUuid.get(m.id) || null : null;
    };

    // =========================================================================
    //  PHASE 1 — profiles-Link + baustellen + schichten + zuweisungen
    // =========================================================================
    if (p1) {
      const planIndex: string[] = (await kv("plan:index")) || [];
      const conf2 = (await kv("state:conf2")) || {};
      Object.assign(stats, { profileLinks: 0, baustellen: 0, schichten: 0, zuweisungen: 0,
        wochen: planIndex.length, wochenFehlt: 0, tageAktiv: 0 });

      const { data: profs } = await admin.from("profiles").select("id,mitarbeiter_id,mitarbeiter_uuid");
      for (const p of profs || []) {
        const ziel = p.mitarbeiter_id ? maUuid.get(p.mitarbeiter_id) : null;
        if (ziel && p.mitarbeiter_uuid !== ziel) {
          await admin.from("profiles").update({ mitarbeiter_uuid: ziel }).eq("id", p.id);
          stats.profileLinks = (stats.profileLinks as number) + 1;
        }
      }

      const bstUuid = new Map<string, string>();
      const holeBaustelle = async (name: string, addr: string | null) => {
        const key = "bst:" + slugKV(name);
        if (bstUuid.has(key)) return bstUuid.get(key)!;
        const { data, error } = await admin.from("baustellen")
          .upsert({ source_key: key, name, adresse: addr || null }, { onConflict: "source_key" })
          .select("id").single();
        if (error || !data) throw new Error("baustellen: " + (error?.message || "?"));
        bstUuid.set(key, data.id);
        stats.baustellen = (stats.baustellen as number) + 1;
        return data.id;
      };
      const zeit = (uhrzeit: string) => {
        const m = String(uhrzeit || "").match(/(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2})/);
        return m ? { von: `${m[1].padStart(2, "0")}:${m[2]}`, bis: `${m[3].padStart(2, "0")}:${m[4]}` } : { von: null, bis: null };
      };
      const schichtStatus = (s: string) =>
        s === "Storniert" ? "storniert" : String(s || "").startsWith("Ausfallschicht") ? "ausfall" : "geplant";

      for (const tag of planIndex) {
        const w = unpackWeek(await kv("plan:week:" + tag));
        if (!w || !Array.isArray(w.blocks) || !w.monday) { stats.wochenFehlt = (stats.wochenFehlt as number) + 1; continue; }
        const montag = new Date(w.monday);
        if (isNaN(montag.getTime())) { stats.wochenFehlt = (stats.wochenFehlt as number) + 1; continue; }
        for (let bi = 0; bi < w.blocks.length; bi++) {
          const b = w.blocks[bi];
          const titel = (b.titles || []).find(Boolean) || `Baustelle ${bi + 1}`;
          for (let d = 0; d < 7; d++) {
            const D = (b.days || [])[d];
            if (!D || !(D.uhrzeit || D.kunde || D.anr)) continue;
            stats.tageAktiv = (stats.tageAktiv as number) + 1;
            const datum = new Date(montag.getTime() + d * 86400000);
            const iso = `${datum.getFullYear()}-${String(datum.getMonth() + 1).padStart(2, "0")}-${String(datum.getDate()).padStart(2, "0")}`;
            const bId = await holeBaustelle(titel, clean(b.addr) || null);
            const { von, bis } = zeit(D.uhrzeit);
            const { data: sRow, error: sErr } = await admin.from("schichten")
              .upsert({ source_key: `${tag}_${bi}_${d}`, baustelle_id: bId, datum: iso, von, bis,
                status: schichtStatus(D.status), kritisch: clean(D.kritisch).toUpperCase() === "JA",
                notiz: oderNull(D.tp) }, { onConflict: "source_key" })
              .select("id").single();
            if (sErr || !sRow) return json({ error: "schichten: " + (sErr?.message || "?"), stats }, 500);
            stats.schichten = (stats.schichten as number) + 1;
            for (let pi = 0; pi < (b.pers || []).length; pi++) {
              const pd = (b.pers[pi].perDay || [])[d];
              const name = clean(pd?.abgerechnet) || clean(pd?.gemeldet);
              if (!name) continue;
              const ma = maListe.find((m: any) => clean(m.name).toLowerCase() === name.toLowerCase());
              const maId = ma ? maUuid.get(ma.id) : null;
              if (!maId) continue;
              const eintrag = (conf2[`${tag}_${ma.name}`] || {}).schichten?.[`b${bi}:t${d}:p${pi}`];
              const zStatus = eintrag?.st === "bestaetigt" ? "bestaetigt" : eintrag?.st === "abgelehnt" ? "abgelehnt" : "offen";
              const { error: zErr } = await admin.from("zuweisungen")
                .upsert({ schicht_id: sRow.id, mitarbeiter_id: maId, funktion: oderNull(pd?.funktion),
                  status: zStatus, bestaetigte_version: zStatus === "bestaetigt" ? 1 : null,
                  antwort_am: eintrag?.ts || null, mit_auto: clean(pd?.auto).toUpperCase() === "X",
                }, { onConflict: "schicht_id,mitarbeiter_id" });
              if (!zErr) stats.zuweisungen = (stats.zuweisungen as number) + 1;
            }
          }
        }
      }
    }

    // =========================================================================
    //  PHASE 2a — FUHRPARK : fahrzeuge (source_key = id KV, la Zuordnung
    //  ouverte passe par aktueller_mitarbeiter_id → le trigger serveur
    //  fahrzeug_zuordnung_sync crée l'historique ouvert, dont on recale le
    //  von), historique fermé inséré à la main (dédup fahrzeug|ma|von),
    //  ereignisse + kfz-kosten dédupliqués par clé naturelle.
    // =========================================================================
    if (p2) {
      const fp = (await kv("state:fuhrpark")) || {};
      const fpN = Array.isArray(fp) ? { fahrzeuge: fp } : fp; // compat seed P3 (tableau nu)
      const fahrzeuge: any[] = Array.isArray(fpN.fahrzeuge) ? fpN.fahrzeuge : [];
      const zuordnungen: any[] = Array.isArray(fpN.zuordnungen) ? fpN.zuordnungen : [];
      Object.assign(stats, { fahrzeuge: 0, fzZuordnungen: 0, fzEreignisse: 0, fzKosten: 0,
        fzOhneKennzeichen: 0, fzKostenOhneFahrzeug: 0 });

      const heute = new Date().toISOString().slice(0, 10);
      const zuOffen = (fzId: string) => zuordnungen.find((z) =>
        z && z.fahrzeugId === fzId && (!z.bis || String(z.bis).slice(0, 10) >= heute));
      const zuMaUuid = (z: any) => (z?.maId && maUuid.get(z.maId)) || (z?.maName ? maUuidVonName(z.maName) : null);

      for (const f of fahrzeuge) {
        if (!f || !f.id || !clean(f.kennzeichen)) { stats.fzOhneKennzeichen = (stats.fzOhneKennzeichen as number) + 1; continue; }
        const offen = zuOffen(f.id);
        const adac = f.adac ? ["ADAC", clean(f.adacNummer), f.adacBis ? "bis " + clean(f.adacBis) : ""].filter(Boolean).join(" ") : "";
        const { error } = await admin.from("fahrzeuge").upsert({
          source_key: f.id,
          kennzeichen: clean(f.kennzeichen),
          typ: imEnum(f.typ, ["auto", "bus"], "auto"),
          verbrauch_l_100km: zahlOderNull(f.verbrauch),
          tuev_bis: f.tuevBis || null,
          status: imEnum(f.status, ["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"], "verfuegbar"),
          aktueller_mitarbeiter_id: offen ? zuMaUuid(offen) : null,
          notiz: [clean(f.name), adac, clean(f.notiz)].filter(Boolean).join(" · ") || null,
        }, { onConflict: "source_key" });
        if (error) return json({ error: "fahrzeuge: " + error.message, stats }, 500);
        stats.fahrzeuge = (stats.fahrzeuge as number) + 1;
      }
      const { data: fzDb } = await admin.from("fahrzeuge").select("id,source_key").not("source_key", "is", null);
      const fzUuid = new Map((fzDb || []).map((r: any) => [r.source_key, r.id]));

      // Historique des Zuordnungen : recaler le von de la période OUVERTE créée
      // par le trigger, insérer les périodes FERMÉES manquantes (pas de clé
      // unique en table → dédup par fahrzeug|ma|jour de début).
      const fzIds = [...fzUuid.values()];
      const { data: zuDb } = fzIds.length
        ? await admin.from("fahrzeug_zuordnungen").select("id,fahrzeug_id,mitarbeiter_id,von,bis").in("fahrzeug_id", fzIds)
        : { data: [] as any[] };
      const zuKey = (fz: string, ma: string, von: unknown) => `${fz}|${ma}|${String(von || "").slice(0, 10)}`;
      const vorhanden = new Set((zuDb || []).map((z: any) => zuKey(z.fahrzeug_id, z.mitarbeiter_id, z.von)));
      for (const z of zuordnungen) {
        const fzId = z?.fahrzeugId && fzUuid.get(z.fahrzeugId);
        const maId = zuMaUuid(z);
        if (!fzId || !maId || !z.von) continue;
        const offen = !z.bis || String(z.bis).slice(0, 10) >= heute;
        if (offen) {
          // von réel sur la ligne ouverte que le trigger vient de créer.
          await admin.from("fahrzeug_zuordnungen").update({ von: z.von })
            .eq("fahrzeug_id", fzId).eq("mitarbeiter_id", maId).is("bis", null);
          stats.fzZuordnungen = (stats.fzZuordnungen as number) + 1;
          continue;
        }
        if (vorhanden.has(zuKey(fzId, maId, z.von))) continue;
        const { error } = await admin.from("fahrzeug_zuordnungen")
          .insert({ fahrzeug_id: fzId, mitarbeiter_id: maId, von: z.von, bis: z.bis });
        if (!error) { vorhanden.add(zuKey(fzId, maId, z.von)); stats.fzZuordnungen = (stats.fzZuordnungen as number) + 1; }
      }

      // Ereignisse (panne/unfall/wartung/tuev) — dédup par clé naturelle.
      const { data: erDb } = fzIds.length
        ? await admin.from("fahrzeug_ereignisse").select("fahrzeug_id,typ,datum,beschreibung").in("fahrzeug_id", fzIds)
        : { data: [] as any[] };
      const erKey = (r: any) => `${r.fahrzeug_id}|${r.typ}|${String(r.datum).slice(0, 10)}|${clean(r.beschreibung)}`;
      const erVorh = new Set((erDb || []).map(erKey));
      for (const e of Array.isArray(fpN.ereignisse) ? fpN.ereignisse : []) {
        const fzId = e?.fahrzeugId && fzUuid.get(e.fahrzeugId);
        if (!fzId) continue;
        const row = { fahrzeug_id: fzId, typ: imEnum(e.typ, ["panne", "unfall", "wartung", "tuev", "sonstiges"], "sonstiges"),
          beschreibung: oderNull(e.beschreibung), kosten: zahlOderNull(e.kosten),
          datum: (e.datum || String(e.createdAt || "").slice(0, 10) || heute) };
        if (erVorh.has(erKey(row))) continue;
        const { error } = await admin.from("fahrzeug_ereignisse").insert(row);
        if (!error) { erVorh.add(erKey(row)); stats.fzEreignisse = (stats.fzEreignisse as number) + 1; }
      }

      // Kfz-Kosten (Steuer/Versicherung/Leasing/Reparatur) — la table exige un
      // véhicule ; les positions KV sans fahrzeugId sont comptées à part.
      const { data: koDb } = fzIds.length
        ? await admin.from("fahrzeug_kosten").select("fahrzeug_id,typ,betrag,datum").in("fahrzeug_id", fzIds)
        : { data: [] as any[] };
      const koKey = (r: any) => `${r.fahrzeug_id}|${r.typ}|${(+r.betrag).toFixed(2)}|${String(r.datum).slice(0, 10)}`;
      const koVorh = new Set((koDb || []).map(koKey));
      for (const k of Array.isArray(fpN.kfzKosten) ? fpN.kfzKosten : []) {
        const fzId = k?.fahrzeugId && fzUuid.get(k.fahrzeugId);
        if (!fzId) { stats.fzKostenOhneFahrzeug = (stats.fzKostenOhneFahrzeug as number) + 1; continue; }
        if (zahlOderNull(k.betrag) == null) continue;
        const row = { fahrzeug_id: fzId,
          typ: imEnum(k.art, ["kfz_steuer", "versicherung", "leasing", "reparatur", "sonstiges"], "sonstiges"),
          betrag: +k.betrag, datum: k.datum || heute, notiz: oderNull(k.bezeichnung) };
        if (koVorh.has(koKey(row))) continue;
        const { error } = await admin.from("fahrzeug_kosten").insert(row);
        if (!error) { koVorh.add(koKey(row)); stats.fzKosten = (stats.fzKosten as number) + 1; }
      }

      // =======================================================================
      //  PHASE 2b — KRAFTSTOFF : anfragen (client_request_id = 'kv:'+id KV),
      //  transaktionen (unique anfrage_id), tankbelege (unique transaktion_id),
      //  ma_konto_bewegungen (immuables → dédup par marqueur [kv:<id>] en notiz).
      // =======================================================================
      const fr = (await kv("state:fuelreq")) || {};
      const anfragen: any[] = Array.isArray(fr.anfragen) ? fr.anfragen : [];
      const transaktionen: any[] = Array.isArray(fr.transaktionen) ? fr.transaktionen : [];
      const belege: any[] = Array.isArray(fr.belege) ? fr.belege : [];
      const bewegungen: any[] = Array.isArray(fr.bewegungen) ? fr.bewegungen : [];
      Object.assign(stats, { ksAnfragen: 0, ksTransaktionen: 0, ksBelege: 0, ksBewegungen: 0,
        ksOhneMa: 0, ksSchichtFehlt: 0, ksBelegeDirekt: 0 });

      // Mapping schicht KV `${tag}_${bi}_${d}_${pi}` → source_key sans le _pi.
      const schichtUuid = new Map<string, string>();
      const holeSchicht = async (kvSchichtId: string) => {
        const sKey = String(kvSchichtId || "").replace(/_\d+$/, "");
        if (!sKey) return null;
        if (schichtUuid.has(sKey)) return schichtUuid.get(sKey) || null;
        const { data } = await admin.from("schichten").select("id").eq("source_key", sKey).maybeSingle();
        schichtUuid.set(sKey, data?.id || null as any);
        return data?.id || null;
      };

      for (const a of anfragen) {
        if (!a || !a.id) continue;
        const maId = a.maId && maUuid.get(a.maId);
        if (!maId) { stats.ksOhneMa = (stats.ksOhneMa as number) + 1; continue; }
        const schichtId = a.schichtId ? await holeSchicht(a.schichtId) : null;
        if (a.schichtId && !schichtId) stats.ksSchichtFehlt = (stats.ksSchichtFehlt as number) + 1;
        const besonderheit = !schichtId; // contrainte : (schicht_id is null) = besonderheit
        const grund = clean(a.besonderheitGrund || a.grund)
          || (a.schichtId ? "Migration: Schicht nicht mehr im Plan" : "Migration: Besondere Fahrt");
        const { error } = await admin.from("kraftstoff_anfragen").upsert({
          client_request_id: "kv:" + a.id,
          mitarbeiter_id: maId, schicht_id: schichtId,
          besonderheit, besonderheit_grund: besonderheit ? grund : null,
          fahrzeug_typ: imEnum(a.fahrzeugTyp || a.typ, ["auto", "bus"], "auto"),
          start_adresse: oderNull(a.start), hin_rueck: a.hinRueck !== false,
          km_berechnet: zahlOderNull(a.km ?? a.kmBerechnet),
          betrag_vorschlag: zahlOderNull(a.betragVorschlag),
          betrag_freigegeben: zahlOderNull(a.betragFreigegeben),
          status: imEnum(a.status === "freigegeben" ? "angenommen" : a.status === "offen" ? "eingereicht" : a.status,
            ["eingereicht", "angenommen", "abgelehnt", "ausgezahlt", "beleg_erhalten", "abgeschlossen"], "eingereicht"),
          ablehnungsgrund: oderNull(a.ablehnungsgrund), bearbeitung_notiz: oderNull(a.notiz || a.bearbeitungNotiz),
        }, { onConflict: "client_request_id" });
        if (error) return json({ error: "kraftstoff_anfragen: " + error.message, stats }, 500);
        stats.ksAnfragen = (stats.ksAnfragen as number) + 1;
      }
      const { data: kaDb } = await admin.from("kraftstoff_anfragen").select("id,client_request_id").like("client_request_id", "kv:%");
      const anfrageUuid = new Map((kaDb || []).map((r: any) => [String(r.client_request_id).slice(3), r.id]));

      for (const t of transaktionen) {
        const aId = t?.anfrageId && anfrageUuid.get(t.anfrageId);
        if (!aId || zahlOderNull(t.betrag) == null) continue;
        const { error } = await admin.from("kraftstoff_transaktionen").upsert({
          anfrage_id: aId, betrag: +t.betrag,
          gesendet_am: t.gesendetAm || t.createdAt || new Date().toISOString(),
        }, { onConflict: "anfrage_id" });
        if (!error) stats.ksTransaktionen = (stats.ksTransaktionen as number) + 1;
      }
      const { data: txDb } = await admin.from("kraftstoff_transaktionen").select("id,anfrage_id");
      const txUuidVonAnfrage = new Map((txDb || []).map((r: any) => [r.anfrage_id, r.id]));
      const txUuidVonKv = new Map(transaktionen
        .filter((t: any) => t?.id && t?.anfrageId && anfrageUuid.get(t.anfrageId))
        .map((t: any) => [t.id, txUuidVonAnfrage.get(anfrageUuid.get(t.anfrageId)!)]));

      for (const b of belege) {
        if (b?.direkt || !b?.transaktionId) { if (b?.direkt) stats.ksBelegeDirekt = (stats.ksBelegeDirekt as number) + 1; continue; }
        const txId = txUuidVonKv.get(b.transaktionId);
        if (!txId || zahlOderNull(b.betragGesendet) == null) continue;
        const { error } = await admin.from("tankbelege").upsert({
          transaktion_id: txId,
          beleg_betrag: zahlOderNull(b.belegBetrag), betrag_gesendet: +b.betragGesendet,
          ocr_betrag: zahlOderNull(b.ocrBetrag),
          ocr_status: ["vorschlag", "uebernommen", "korrigiert"].includes(clean(b.ocrStatus)) ? clean(b.ocrStatus) : null,
          status: imEnum(b.status, ["fehlt", "eingereicht", "geprueft", "abgeschlossen"], "eingereicht"),
          verbucht_differenz: zahlOderNull(b.verbuchtDifferenz) ?? 0,
        }, { onConflict: "transaktion_id" });
        if (!error) stats.ksBelege = (stats.ksBelege as number) + 1;
      }

      // Konto-Bewegungen : immuables côté table (toute correction = nouvelle
      // ligne) → marqueur [kv:<id>] dans notiz comme clé d'idempotence.
      const { data: bwDb } = await admin.from("ma_konto_bewegungen").select("notiz").like("notiz", "%[kv:%");
      const bwVorh = new Set((bwDb || []).map((r: any) => (String(r.notiz).match(/\[kv:([^\]]+)\]/) || [])[1]).filter(Boolean));
      for (const bw of bewegungen) {
        if (!bw || !bw.id || bwVorh.has(bw.id)) continue;
        const maId = bw.maId && maUuid.get(bw.maId);
        if (!maId || !zahlOderNull(bw.betrag)) continue;
        const { error } = await admin.from("ma_konto_bewegungen").insert({
          mitarbeiter_id: maId, betrag: +bw.betrag,
          grund: imEnum(bw.grund, ["tankbeleg_differenz", "aufrechnung", "korrektur", "auszahlung"], "korrektur"),
          notiz: [clean(bw.notiz), `[kv:${bw.id}]`].filter(Boolean).join(" "),
        });
        if (!error) { bwVorh.add(bw.id); stats.ksBewegungen = (stats.ksBewegungen as number) + 1; }
      }
    }

    return json({ ok: true, stats });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
