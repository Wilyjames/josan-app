// =============================================================================
//  scripts/stimme-assets.mjs — die Spracherkennung AUF DEM GERÄT, von UNSERER Seite (24.12.2026)
// =============================================================================
//
//  WARUM. Befehl des Chefs vom 24.12., 13:19 : « la reconnaissance meme de la voix n est tjrs pas
//  effective ». `src/modules/assistent/stimme.js` hängt an `SpeechRecognition` des Browsers : nichts auf
//  dem installierten iPhone, nichts in Brave oder Firefox, « network » anderswo. Hier kommt ein Motor IN
//  die App : Vosk (Kaldi in WebAssembly), kleines deutsches Modell. Entscheidung 56 bleibt wahr : kein Ton
//  verlässt das Gerät, kein fremder Dienst, kein fremder Host.
//
//  WAS DIESES SKRIPT TUT. Wie `ocr-assets.mjs` für den OCR-Motor :
//   1. Es holt den Worker aus dem Paket `vosk-browser` (dort als Base64 in `dist/vosk.js`) und legt ihn als
//      EIGENE Datei nach `dist/stimme/vosk-worker.js`. Das Paket baut seinen Worker aus einem Blob und ruft
//      darin `new Function(...)` (embind) : unter unserer CSP (`script-src 'self' 'wasm-unsafe-eval'`, kein
//      `unsafe-eval`) startet er nicht — gemessen am 24.12. in Chromium mit den Kopfzeilen der Produktion.
//      Die drei Stellen werden durch die Fassung OHNE eval ersetzt (dieselbe, die emscripten mit
//      DYNAMIC_EXECUTION=0 schreibt). Findet das Skript eine Stelle nicht mehr genau einmal, bricht es ab :
//      ein Paket, das sich geändert hat, darf nicht still falsch geflickt werden.
//   2. Das Modell lädt der Worker in TEILEN (`…/modell.tar.gz#3` = `.00`, `.01`, `.02`), weil Cloudflare
//      keine Datei über 25 MB nimmt. Die Teile liegen im Depot (`stimme-modell/de/`), aus demselben Grund
//      wie `deu.traineddata` : ein Bau darf nicht davon abhängen, was auf einer Maschine herumliegt oder ob
//      ein fremder Host gerade antwortet.
//
//  AUFRUF. `node scripts/stimme-assets.mjs [--dist <Ordner>]` (Vorgabe `dist`). Teil von `npm run build`.
// =============================================================================
import { readFile, writeFile, mkdir, copyFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const RACINE = process.cwd();
const i = process.argv.indexOf("--dist");
const DIST = path.resolve(i >= 0 ? process.argv[i + 1] : "dist");
const ZIEL = path.join(DIST, "stimme");
const PAKET = path.join(RACINE, "node_modules", "vosk-browser", "dist", "vosk.js");
/** Ordner im Depot → Ordner unter dist/stimme. Der Name trägt die Fassung des Modells : ein neues Modell
 *  bekommt einen neuen Pfad, das Gerät lädt es dann neu statt ein altes weiterzubenutzen. */
export const MODELLE = Object.freeze([{ von: path.join("stimme-modell", "de"), nach: "de-015" }]);
const HOECHSTENS = 25 * 1024 * 1024;

/** Ersetzt GENAU EINE Stelle zwischen `von` und `bis` (beide eingeschlossen) ; sonst Abbruch. */
function ersetze(text, name, von, bis, neu) {
  const a = text.indexOf(von);
  if (a < 0) throw new Error(`stimme-assets : « ${name} » nicht gefunden (Paket geändert ?)`);
  if (text.indexOf(von, a + 1) >= 0) throw new Error(`stimme-assets : « ${name} » steht mehrfach da`);
  const e = text.indexOf(bis, a);
  if (e < 0) throw new Error(`stimme-assets : Ende von « ${name} » nicht gefunden`);
  return text.slice(0, a) + neu + text.slice(e + bis.length);
}

/** Der Worker des Pakets, ohne eval, mit Modell in Teilen. Rein : Text des Pakets hinein, Text heraus. */
export function workerFlicken(paketText) {
  const m = paketText.match(/createBase64WorkerFactory\('([A-Za-z0-9+/=]+)'/);
  if (!m) throw new Error("stimme-assets : Worker in vosk.js nicht gefunden (Paket geändert ?)");
  let w = Buffer.from(m[1], "base64").toString("utf8");

  // ① embind, benannte Funktion : der Name diente nur der Fehlersuche.
  w = ersetze(w, "createNamedFunction", "function createNamedFunction(name,body){", "(body)}",
    'function createNamedFunction(name,body){return function(){"use strict";return body.apply(this,arguments)}}');

  // ② embind, Aufruf einer C++-Funktion : dieselben Schritte wie der erzeugte Text, als gewöhnliche Funktion.
  w = ersetze(w, "craftInvokerFunction", 'var returns=argTypes[0].name!=="void";var argsList="";', "return invokerFunction}",
    'var returns=argTypes[0].name!=="void";var expectedArgCount=argCount-2;return function(){'
    + 'if(arguments.length!==expectedArgCount){throwBindingError("function "+humanName+" called with "+arguments.length+" arguments, expected "+expectedArgCount+" args!")}'
    + "var destructors=needsDestructorStack?[]:null;var thisWired;var argsWired=new Array(expectedArgCount);var invokerFuncArgs=[cppTargetFunc];"
    + "if(isClassMethodFunc){thisWired=argTypes[1].toWireType(destructors,this);invokerFuncArgs.push(thisWired)}"
    + "for(var i=0;i<expectedArgCount;++i){argsWired[i]=argTypes[i+2].toWireType(destructors,arguments[i]);invokerFuncArgs.push(argsWired[i])}"
    + "var rv=cppInvokerFunc.apply(null,invokerFuncArgs);"
    + "if(needsDestructorStack){runDestructors(destructors)}else{for(var j=isClassMethodFunc?1:2;j<argTypes.length;j++){var param=j===1?thisWired:argsWired[j-2];if(argTypes[j].destructorFunction!==null){argTypes[j].destructorFunction(param)}}}"
    + "if(returns){return argTypes[0].fromWireType(rv)}}}");

  // ③ emval, Aufruf einer JS-Methode aus C++ (die Rückrufe « onsuccess / onerror » beim Entpacken).
  w = ersetze(w, "__emval_get_method_caller", 'var params=["retType"];var args=[retType];var argsList="";', "return __emval_addMethodCaller(invokerFunction)}",
    "var invokerFunction=function(handle,name,destructors,args){var offset=0;var argv=new Array(argCount-1);"
    + 'for(var i=0;i<argCount-1;++i){argv[i]=types[i+1].readValueFromPointer(args+offset);offset+=types[i+1]["argPackAdvance"]}'
    + "var rv=handle[name].apply(handle,argv);"
    + 'for(var k=0;k<argCount-1;++k){if(types[k+1]["deleteObject"]){types[k+1].deleteObject(argv[k])}}'
    + "if(!retType.isVoid){return retType.toWireType(destructors,rv)}};return __emval_addMethodCaller(invokerFunction)}");

  // ④ Modell in Teilen : « …/modell.tar.gz#3 » = .00, .01, .02 hintereinander in EINE Datei ; jeder Teil wird gemeldet.
  w = ersetze(w, "download", "let response=yield fetch(url);", "finally{FS.close(file);}",
    'const teile=Number(String(url).split("#")[1]||"1");const basis=String(url).split("#")[0];'
    + 'const lastSlashIdx=path.lastIndexOf("/");const dir=path.substring(0,lastSlashIdx);if(dir!==""){FS.mkdirTree(dir);}'
    + 'const file=FS.open(path,"w");try{for(let t=0;t<teile;t++){'
    + 'let response=yield fetch(teile>1?basis+"."+String(t).padStart(2,"0"):basis);'
    + "if(!response.ok){throw new Error(`HTTP error! status: ${response.status}`)}"
    + "yield writeStreamToFile(response.body.getReader(),file,undefined);"
    + 'self.postMessage({event:"ladeteil",teil:t+1,teile:teile});}}finally{FS.close(file);}');

  if (/new Function|new_\(Function/.test(w)) throw new Error("stimme-assets : im Worker steht noch ein eval");
  return "/* vosk-browser 0.0.8 (Apache-2.0, Alpha Cephei / ccoreilly). Worker von scripts/stimme-assets.mjs als eigene Datei gelegt : ohne eval, Modell in Teilen. */\n" + w + "\n";
}

async function gibtEs(p) { try { await stat(p); return true; } catch { return false; } }

async function lauf() {
  if (!(await gibtEs(PAKET))) { console.error(`  x FEHLT : ${PAKET} (npm install)`); process.exit(1); }
  await mkdir(ZIEL, { recursive: true });
  const worker = workerFlicken(await readFile(PAKET, "utf8"));
  await writeFile(path.join(ZIEL, "vosk-worker.js"), worker);
  let gelegt = 1, bytes = Buffer.byteLength(worker);
  for (const { von, nach } of MODELLE) {
    const quelle = path.join(RACINE, von);
    const teile = (await gibtEs(quelle)) ? (await readdir(quelle)).filter((f) => /^modell\.tar\.gz\.\d\d$/.test(f)).sort() : [];
    if (!teile.length) { console.error(`  x KEIN MODELL in ${von}`); process.exit(1); }
    await mkdir(path.join(ZIEL, nach), { recursive: true });
    for (const f of teile) {
      const g = (await stat(path.join(quelle, f))).size;
      if (g > HOECHSTENS) { console.error(`  x ${f} hat ${g} Bytes : über 25 MB nimmt Cloudflare nicht`); process.exit(1); }
      await copyFile(path.join(quelle, f), path.join(ZIEL, nach, f));
      gelegt++; bytes += g;
    }
  }
  console.log(`  stimme-assets : ${gelegt} Dateien nach ${path.relative(RACINE, ZIEL) || ZIEL} (${(bytes / 1048576).toFixed(1)} MB)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) await lauf();
