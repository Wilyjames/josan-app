// Montage : la scène (stage.html) est rendue image par image (30 i/s), encodée en H.264, puis voix (synthèse locale) + fond sonore.
import { createRequire } from "node:module"; import fs from "node:fs"; import { spawn, execFileSync } from "node:child_process"; import crypto from "node:crypto";
const require = createRequire("/home/user/josan-app/"); const { chromium } = require("playwright");
const S = "/tmp/claude-0/-home-user-josan-app/ea299af2-fbf9-58ad-a2b4-98bbed64ffc7/scratchpad/";
const AUSSPRACHE = [[/\*/g, ""], [/[„“”"«»]/g, ""], [/\s&\s/g, " und "], [/km-Stand/g, "Kilometerstand"], [/\s[—–]\s/g, ", "], [/✕/g, "Kreuz"], [/\bAU\b/g, "A U"], [/\bLN\b/g, "Leistungsnachweis"], [/\bPSA\b/g, "P S A"], [/\bQR-Code/g, "Q R Code"], [/\.ics/g, ""], [/\//g, " oder "], [/·/g, ","]];
export const sprechtext = (t) => { let s = String(t || ""); for (const [a, b] of AUSSPRACHE) s = s.replace(a, b); return s.replace(/\s+/g, " ").trim(); };
export function tts(text) { const s = sprechtext(text); if (!s) return null; fs.mkdirSync(S + "tts/cache", { recursive: true });
  const f = S + "tts/cache/" + crypto.createHash("sha1").update("v1|" + s).digest("hex").slice(0, 16) + ".wav";
  if (!fs.existsSync(f)) execFileSync("python3", ["-m", "piper", "-m", S + "tts/de_DE-thorsten-high.onnx", "-f", f, "--length-scale", "0.97", "--sentence-silence", "0.25"], { input: s + "\n", stdio: ["pipe", "ignore", "ignore"] });
  const d = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim(); return { f, d, s }; }
export async function render(cfg, out, { fps = 30, von = 0, bis = null, crf = 21, stimme = true, musik = true } = {}) {
  const tT = stimme && cfg.titel ? tts(cfg.titel.sprich || (cfg.titel.h + ". " + (cfg.titel.p || ""))) : null; const tE = stimme && cfg.ende ? tts(cfg.ende.h + " " + cfg.ende.p) : null;
  const cfg2 = { ...cfg, tTitel: tT ? Math.max(2.7, tT.d + 1.15) : undefined, tEnde: tE ? Math.max(3.4, tE.d + 1.3) : undefined,
    segmente: cfg.segmente.map((s) => ({ ...s, tl: JSON.parse(fs.readFileSync(S + "cap/" + s.cap + "/timeline.json", "utf8")), basis: "file://" + S + "cap/" + s.cap + "/" })) };
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto("file://" + S + "stage.html"); await p.evaluate(() => document.fonts.ready);
  const info = await p.evaluate((c) => window.setup(c), cfg2); const total = info.total; const ende = bis == null ? total : Math.min(bis, total);
  const roh = out.replace(/\.mp4$/, ".roh.mp4");
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.2",
    "-vf", "scale=in_range=pc:out_range=tv,format=yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-r", String(fps), roh], { stdio: ["pipe", "inherit", "inherit"] });
  const cdp = await p.context().newCDPSession(p); const st = Date.now(); let n = 0;
  for (let i = Math.round(von * fps); i / fps < ende; i++) { await p.evaluate((t) => window.setTime(t), i / fps);
    const r = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 96 }); if (!ff.stdin.write(Buffer.from(r.data, "base64"))) await new Promise((r2) => ff.stdin.once("drain", r2)); n++; }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r)); await b.close();
  const dauer = n / fps; let spaet = 0; const hinweise = [];
  if (!stimme && !musik) { fs.renameSync(roh, out); }
  else { // piste son
    const clips = []; if (tT) clips.push({ t: 0.45, ...tT }); if (stimme) for (const sg of info.seg) for (const c of sg.says) { const k = tts(c.text); if (k) clips.push({ t: c.t + 0.12, ...k }); } if (tE) clips.push({ t: total - info.tEnde + 0.25, ...tE });
    let frei = 0; for (const c of clips) { const soll = c.t; c.t = Math.max(c.t, frei + 0.14); frei = c.t + c.d; if (c.t - soll > 0.5) hinweise.push(`+${(c.t - soll).toFixed(1)} s « ${c.s.slice(0, 40)} »`); spaet = Math.max(spaet, c.t - soll); }
    const kl = clips.filter((c) => c.t - von >= 0 && c.t - von < dauer); const args = ["-y", "-loglevel", "error", "-i", roh]; const fl = []; const mix = [];
    kl.forEach((c, i) => { args.push("-i", c.f); fl.push(`[${i + 1}:a]aresample=48000,volume=1.7,adelay=${Math.round((c.t - von) * 1000)}:all=1[v${i}]`); mix.push(`[v${i}]`); });
    if (musik) { args.push("-stream_loop", "-1", "-i", S + "tts/musik.wav"); fl.push(`[${kl.length + 1}:a]aresample=48000,volume=${stimme ? 0.055 : 0.11},atrim=0:${dauer.toFixed(2)},afade=t=in:d=1.2,afade=t=out:st=${(dauer - 2).toFixed(2)}:d=2[m]`); mix.push("[m]"); }
    fl.push(`${mix.join("")}amix=inputs=${mix.length}:normalize=0:duration=longest,apad,atrim=0:${dauer.toFixed(2)},alimiter=limit=0.95[a]`);
    args.push("-filter_complex", fl.join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-movflags", "+faststart", "-shortest", out); execFileSync("ffmpeg", args, { stdio: ["ignore", "inherit", "inherit"] }); fs.rmSync(roh); }
  console.log(`[render] ${out.split("/").pop()} · ${dauer.toFixed(1)} s · ${(fs.statSync(out).size / 1e6).toFixed(1)} Mo · ${((Date.now() - st) / 1000).toFixed(0)} s de rendu${hinweise.length ? "\n  voix en retard : " + hinweise.join(" | ") : ""}`); return { dauer, spaet };
}
