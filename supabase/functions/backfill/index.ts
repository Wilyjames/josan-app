// Edge Function "backfill" — remplit les TABLES v2 depuis le KV app_state.
// Phase 1 (bascule 23.07) : mitarbeiter + lien profiles.mitarbeiter_uuid +
// baustellen + schichten + zuweisungen (avec statut Bestätigung depuis conf2).
//
// Sécurité : service_role côté serveur uniquement ; l'appelant doit être
// Disposition master/chefin (même patron que admin-accounts). IDEMPOTENT :
// upserts par source_key — relançable sans doublons.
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

    // ---- Lire le KV ----
    const kv = async (key: string) => {
      const { data } = await admin.from("app_state").select("value").eq("key", key).maybeSingle();
      try { return data?.value != null ? JSON.parse(data.value) : null; } catch { return null; }
    };
    const stamm = (await kv("app:stammdaten")) || {};
    const planIndex: string[] = (await kv("plan:index")) || [];
    const conf2 = (await kv("state:conf2")) || {};

    const stats: Record<string, unknown> = { version: 3, mitarbeiter: 0, profileLinks: 0, baustellen: 0, schichten: 0, zuweisungen: 0, wochen: planIndex.length,
      wochenFehlt: 0, wochenOhneMonday: 0, tageAktiv: 0, probe: null };

    // ---- 1) mitarbeiter (source_key = id KV) ----
    const maListe = Array.isArray(stamm.mitarbeiter) ? stamm.mitarbeiter : [];
    const maRows = maListe.filter((m: any) => m && m.id && clean(m.name)).map((m: any) => ({
      source_key: m.id, name: clean(m.name), tel: clean(m.tel) || null, email: clean(m.email) || null,
      start_adresse: clean(m.start || m.adresse) || null,
      funktionen: [clean(m.funktion)].filter(Boolean),
      aktiv: m.aktiv !== false, quelle: "migration",
    }));
    for (let i = 0; i < maRows.length; i += 100) {
      const { error } = await admin.from("mitarbeiter").upsert(maRows.slice(i, i + 100), { onConflict: "source_key" });
      if (error) return json({ error: "mitarbeiter: " + error.message, stats }, 500);
      stats.mitarbeiter = (stats.mitarbeiter as number) + Math.min(100, maRows.length - i);
    }
    const { data: maDb } = await admin.from("mitarbeiter").select("id,source_key").not("source_key", "is", null);
    const maUuid = new Map((maDb || []).map((r: any) => [r.source_key, r.id]));

    // ---- 2) profiles.mitarbeiter_uuid (lien par l'ancien id KV) ----
    const { data: profs } = await admin.from("profiles").select("id,mitarbeiter_id,mitarbeiter_uuid");
    for (const p of profs || []) {
      const ziel = p.mitarbeiter_id ? maUuid.get(p.mitarbeiter_id) : null;
      if (ziel && p.mitarbeiter_uuid !== ziel) {
        await admin.from("profiles").update({ mitarbeiter_uuid: ziel }).eq("id", p.id);
        stats.profileLinks = (stats.profileLinks as number) + 1;
      }
    }

    // ---- 3) baustellen + schichten + zuweisungen depuis les semaines ----
    const bstKey = (name: string) => "bst:" + slugKV(name);
    const bstUuid = new Map<string, string>();
    const holeBaustelle = async (name: string, addr: string | null) => {
      const key = bstKey(name);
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

    let ersteProbe = true;
    for (const tag of planIndex) {
      const roh = await kv("plan:week:" + tag);
      const w = unpackWeek(roh);
      if (ersteProbe) { ersteProbe = false;
        const b0 = roh && Array.isArray(roh.blocks) ? roh.blocks[0] : null;
        stats.probe = { tag, hatRoh: !!roh, monday: (roh && roh.monday) || null,
          blocks: roh && Array.isArray(roh.blocks) ? roh.blocks.length : -1,
          b0Felder: b0 ? Object.keys(b0).join(",") : null,
          entpackt: !!(w && Array.isArray(w.blocks) && w.blocks[0] && "days" in w.blocks[0]) }; }
      if (!w || !Array.isArray(w.blocks)) { stats.wochenFehlt = (stats.wochenFehlt as number) + 1; continue; }
      if (!w.monday) { stats.wochenOhneMonday = (stats.wochenOhneMonday as number) + 1; continue; }
      const montag = new Date(w.monday);
      if (isNaN(montag.getTime())) { stats.wochenOhneMonday = (stats.wochenOhneMonday as number) + 1; continue; }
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
          const sKey = `${tag}_${bi}_${d}`;
          const { data: sRow, error: sErr } = await admin.from("schichten")
            .upsert({ source_key: sKey, baustelle_id: bId, datum: iso, von, bis,
              status: schichtStatus(D.status), kritisch: clean(D.kritisch).toUpperCase() === "JA",
              notiz: clean(D.tp) || null }, { onConflict: "source_key" })
            .select("id").single();
          if (sErr || !sRow) return json({ error: "schichten: " + (sErr?.message || "?"), stats }, 500);
          stats.schichten = (stats.schichten as number) + 1;
          // Zuweisungen du jour (statut Bestätigung depuis conf2 : clé `${tag}_${Name}` → schichten[b{bi}:t{d}:p{pi}])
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
              .upsert({ schicht_id: sRow.id, mitarbeiter_id: maId, funktion: clean(pd?.funktion) || null,
                status: zStatus, bestaetigte_version: zStatus === "bestaetigt" ? 1 : null,
                antwort_am: eintrag?.ts || null, mit_auto: clean(pd?.auto).toUpperCase() === "X",
              }, { onConflict: "schicht_id,mitarbeiter_id" });
            if (!zErr) stats.zuweisungen = (stats.zuweisungen as number) + 1;
          }
        }
      }
    }
    return json({ ok: true, stats });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
