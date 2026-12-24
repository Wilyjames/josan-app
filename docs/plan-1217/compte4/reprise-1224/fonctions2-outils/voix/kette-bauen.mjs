import { createRequire } from "node:module"; const r=createRequire("/home/user/josan-app/package.json"); const { build }=await import(r.resolve("vite"));
await build({ root: process.argv[2], configFile:false, publicDir:false, logLevel:"error", build:{ ssr:process.argv[3], outDir:process.argv[4], emptyOutDir:false, minify:false, rollupOptions:{output:{entryFileNames:"kette.mjs"}} }});
