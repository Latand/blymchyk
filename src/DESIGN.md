# «Блимчик»: design and contracts

A Ukrainian game with arithmetic examples for a child of 6 to 9. It is dusk. Блимчик, a small fluffy glowing creature, wants to light the lanterns. Each right answer: the paper lantern with that number lights up, flies into the scene, hangs on its pole, and warm light opens a piece of the dark landscape in full colour. After 8 lanterns the whole landscape glows and a friend who lives there wakes up and joins the collection. Examples, landscapes and friends are different every time.

Everything is on ONE canvas, plain JavaScript, no libraries, no network, no audio files. Runs on iPhone and iPad (Safari): no `ctx.filter`, no `shadowBlur`, nothing slow per frame.
Everything is original. Never resemble a known cartoon, film, game or toy character, brand mascot or app icon.


## The drawing kit
`a/01-art.js`: read it. S closed smooth curve through points (a point `[x,y,1]` is a sharp corner), L open line, G polygon, E ellipse, A arc, R rounded rectangle, M mirror about x=500, TF move/scale/turn; `ART(id, {name, parts, eyes})`; `drawPic(ctx, PICS[id])` + `drawEyes`. The kit has names of its own at the top level, so wrap every file in `{ ... }` and keep helpers inside. How to draw a creature well: `ART.md` (written for another game; here nothing is traced, so ignore `s`, `play`, `treat`, colouring and dark sheets, but keep every rule about beauty). 

## Files and ids
- `art/friends-*.js`: friends, `ART('f_ID', { name: 'їжачок', world: 'lis', parts, eyes })`. 1000 x 1000 sheet, the creature fills about 50..950, centred, feet near y=940. No ground. Ukrainian name, one word (two at most), lower case.
- `art/hero.js`: Блимчик, see the task.
- `art/digits.js`: digits that come alive, see the task.
- `world/ID.js`: landscapes, contract below.
- `a/02-math.js`: examples.

## Landscape contract
```js
WORLD({ id: 'lis', name: 'ліс', air: 'fireflies',          // air: fireflies | snow | bubbles | petals | sparks | stars (the engine draws it)
  night: '#2b2a72',                                        // the colour the unlit landscape is multiplied by: deep, but still shows the shapes
  glow: '#ffd27a',                                         // warm light of the lanterns
  paint(c, w, h, R) { ... return { posts, moon, secrets }; },   // painted ONCE into a bitmap, already at full colour, as if everything were lit
  live(c, w, h, t) { ... },                                // optional, every frame, at most about 25 simple shapes (waves, twinkles, smoke)
});
```
- Height `h` is always 1000 units. Width `w` depends on the screen: 590 (phone upright), 1460 (iPad), 2150 (phone on its side). It must look composed at 590, 750, 1460 and 2150. Never scale to w by stretching things: repeat, spread, add.
- `R()` gives a random number 0..1. Use it so that every visit looks different: places, sizes, kinds and colours of trees, houses, shells, clouds, the shape of the hills, 2 or 3 sky palettes. Use nothing else random. Same R, same picture.
- Zones by height. 0..330: calm sky (or water, or cave wall), a smooth gradient with only faint detail: large white numbers stand there. 330..560: distant layers. 520..740: the main stage, a path or slope with the lantern poles. 760..1000: near ground, calm and darker, the answers float over it (some grass, stones and flowers at the very edges are welcome).
- `posts`: exactly 8 places `[x, y, s]` where a lantern pole stands (foot of the pole on the ground; the pole is 150*s high and its lantern hangs to the right, about 60*s wide; s 0.7..1.15, smaller = farther). In order along a path. In the wide picture x runs from about 9% to 91% of w; y between 560 and 745; neighbours at least 60 apart at w=590 (zigzag, two rows) and never hiding one another. The place of each foot must be visible ground.
- `moon`: `[x, y, r]` where the engine draws the moon (keep x in the outer 25% on either side, y 90..200, r 45..70), or null. Don't draw a moon yourself.
- Paint in depth: 3 to 5 layers, farther = paler and bluer; clusters of detail with calm areas between; light from the upper left. Every world has 3 or 4 kinds of charming little things worth finding (mushrooms with doors, a tiny ladder, a boat, laundry on a line).
- Budget: under 2500 path fills and strokes in one paint. No text anywhere.
- `secrets`: 2 places `{ id: 'lis1', x, y, k, ms: 2600, idle(c, t), act(c, q) }`. A thing that quietly asks to be touched (a hollow in a tree, a chimney, a shell that is slightly open). The engine moves the origin to (x, y) and scales by k; draw it within a radius of about 100 units. `idle` is drawn every frame (t seconds; at most 12 shapes, tiny movement now and then); after a tap `act` is drawn instead, q runs 0..1 over ms and must begin and end as idle looks: a real little surprise (someone peeps out, looks round and hides; the chimney blows a heart; the shell sings). x within 5%..95% of w, y 380..740, not on a post (at least 90 away from every lantern).

## Looking at your work (run from `src/`)
- `node tools/pic.mjs OUT.png f_ID[,f_ID2] [size]`: pictures large on a dusk ground.
- `node tools/world.mjs ID OUT.png WIDTH LIT SEED [secret:q]`: landscape at that width (590, 1460, 2150) with LIT (0..8) lanterns burning. Look at LIT 0, 3, 8, at three widths and at least three seeds. `secret:q` e.g. `lis1:0.5` shows a secret in action.
Look at the PNG with Read every time, large, as a strict art director. At least three rounds: draw, look, fix.
