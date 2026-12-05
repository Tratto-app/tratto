import { cp, mkdir, rm } from "node:fs/promises";

const destino = new URL("../dist/", import.meta.url);
await rm(destino, {recursive: true, force: true});
await mkdir(destino);
for (const nombre of ["index.html", "panel.html", "panel.css", "panel.js", "img"]) {
  await cp(new URL(`../${nombre}`, import.meta.url), new URL(nombre, destino), {recursive: true});
}
