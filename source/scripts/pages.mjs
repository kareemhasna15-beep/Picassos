// Builds the site for GitHub Pages and puts the result in the top folder of the
// repository, which is the folder GitHub Pages publishes.
import { execSync } from "node:child_process";
import { cpSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const source = join(dirname(fileURLToPath(import.meta.url)), "..");
const top = join(source, "..");
const built = join(source, "dist", "client");

rmSync(join(source, "dist"), { recursive: true, force: true });
execSync("npx vite build", { cwd: source, stdio: "inherit", env: { ...process.env, BASE_PATH: "/Picassos/" } });
for (const name of ["index.html", "order.html", "assets", "img", "fonts", "robots.txt"]) {
  rmSync(join(top, name), { recursive: true, force: true });
}
for (const name of readdirSync(built)) cpSync(join(built, name), join(top, name), { recursive: true });
writeFileSync(join(top, ".nojekyll"), "");
console.log("Done. Commit and push, and GitHub Pages updates by itself.");
