// node tools/icon.mjs [DIR] : icon-180.png and icon-512.png, Блимчик over a dusk sky
import { createCanvas, kit, list, save, src } from './kit.mjs'; import path from 'path';
const d = path.resolve(process.argv[2] || src + '../pages'), K = kit(list('art').filter(f => f.includes('hero')), 'PICS,drawPic,drawEyes');
for (const z of [180, 512]) {
  const c = createCanvas(z, z), x = c.getContext('2d'); x.scale(z / 512, z / 512); const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#2b2280'); g.addColorStop(.62, '#7a4fc4'); g.addColorStop(1, '#ff9ec2'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.fillStyle = '#fff3c4'; for (const [a, b, r] of [[60, 80, 5], [120, 40, 3], [440, 70, 5], [400, 150, 3], [70, 210, 3], [460, 240, 4], [250, 28, 3]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
  const q = x.createRadialGradient(256, 290, 20, 256, 290, 260); q.addColorStop(0, 'rgba(255,232,150,.95)'); q.addColorStop(.45, 'rgba(255,205,120,.45)'); q.addColorStop(1, 'rgba(255,190,120,0)'); x.fillStyle = q; x.fillRect(0, 0, 512, 512);
  x.translate(256, 262); x.scale(.5, .5); x.translate(-500, -500); for (const id of ['hero_wl', 'hero_wr', 'hero']) if (K.PICS[id]) K.drawPic(x, K.PICS[id]); K.drawEyes(x, K.PICS.hero); save(c, `${d}/icon-${z}.png`);
}
console.log('icons ok');
