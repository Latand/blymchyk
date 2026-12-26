// node build.mjs [DIR] : builds the page for GitHub Pages (also opens as a plain file) into DIR, ../pages by default
import fs from 'fs'; import path from 'path';
const h = path.dirname(new URL(import.meta.url).pathname) + '/', rd = f => fs.readFileSync(h + f, 'utf8');
const dir = (d, re = /./) => fs.existsSync(h + d) ? fs.readdirSync(h + d).filter(f => f.endsWith('.js') && re.test(f)).sort().map(f => d + '/' + f) : [];
/* a picture or landscape that does not parse is left out, one that fails while loading is skipped */
const safe = (name, s) => { try { new Function(s); } catch (e) { console.warn('LEFT OUT', name, e.message); return ''; } return `try {\n${s}\n} catch (e) { console.error(${JSON.stringify(name)}, e); }`; };
export const code = (stand = '') => {
  const st = f => stand && fs.existsSync(stand + '/' + f) ? fs.readFileSync(stand + '/' + f, 'utf8') : '', math = fs.existsSync(h + 'a/02-math.js') ? rd('a/02-math.js') : st('math.js');
  return [rd('a/01-art.js'), math, rd('a/03-lantern.js'), ...dir('art').filter(f => stand || !f.includes('00-sample')).map(f => safe(f, rd(f))), ...(stand && !dir('art', /friends/).length ? [safe('stand', st('friends.js'))] : []), ...dir('world').map(f => safe(f, rd(f))), ...(stand && !dir('world').length ? [safe('stand', st('world.js'))] : []), ...dir('a', /^(0[4-9]|[12])/).map(rd)].join('\n');
};
const b64 = f => fs.readFileSync(h + f).toString('base64');
export const page = (test = '') => rd('tpl.html').replace('/*FL*/', () => b64('nunito-latin-900-normal.woff2')).replace('/*FC*/', () => b64('nunito-cyrillic-900-normal.woff2')).replace('/*TEST*/', () => test).replace('/*CODE*/', () => code().replace(/<\/script/g, '<\\/script'));
if (process.argv[1].endsWith('build.mjs')) {
  const d = path.resolve(process.argv[2] || h + '../pages'); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(d + '/index.html', page()); fs.writeFileSync(d + '/.nojekyll', '');
  fs.writeFileSync(d + '/manifest.webmanifest', JSON.stringify({ name: 'Блимчик', short_name: 'Блимчик', lang: 'uk', start_url: './', scope: './', display: 'standalone', background_color: '#231c5c', theme_color: '#231c5c', icons: [180, 512].map(s => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })) }) + '\n');
  console.log('ok', Math.round(fs.statSync(d + '/index.html').size / 1024) + ' KB');
}
