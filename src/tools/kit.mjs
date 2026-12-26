import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const need = p => { for (const b of [import.meta.url]) try { return createRequire(b)(p); } catch (e) { /* next */ } throw new Error('npm install ' + p); };
export const { createCanvas, Path2D, GlobalFonts } = need('@napi-rs/canvas'); export const src = path.dirname(new URL(import.meta.url).pathname) + '/../';
export const kit = (files, ret) => new Function('newCanvas', 'Path2D', ['a/01-art.js', 'a/03-lantern.js', ...files].map(f => fs.readFileSync(src + f, 'utf8')).join('\n') + `\nreturn {${ret}};`)((w, h) => createCanvas(w, h), Path2D);
export const list = d => fs.readdirSync(src + d).filter(f => f.endsWith('.js')).sort().map(f => d + '/' + f);
export const save = (c, f) => fs.writeFileSync(f, c.toBuffer('image/png'));
