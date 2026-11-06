import react from "@vitejs/plugin-react"; import path from "node:path";
export default { plugins: [react()], publicDir: path.resolve("public"), cacheDir: "/dev/shm/rv8min-" + path.basename(process.cwd()),
  build: { rollupOptions: { input: { zz: path.resolve("zz-harness.html") } } } };
