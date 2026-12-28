// Usage: node make.js <lecon.js> <phase>   phase = steps | frames
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const lesson = require(path.resolve(process.argv[2]));
const phase = process.argv[3];
const out = process.env.BUILD_DIR || path.join(dir, 'build-' + lesson.num);
fs.mkdirSync(out, { recursive: true });

const flat = [];
lesson.scenes.forEach((sc) => sc.steps.forEach((st) => flat.push({ ...sc, ...st, steps: undefined })));

if (phase === 'steps') {
  fs.writeFileSync(path.join(out, 'steps.json'), JSON.stringify(flat.map((s) => s.say)));
  console.log('steps', flat.length, 'mots', flat.map((s) => s.say).join(' ').split(/\s+/).length);
} else if (phase === 'frames') {
  const { chromium } = require('playwright');
  const durs = JSON.parse(fs.readFileSync(path.join(out, 'audio', 'durations.json')));
  const total = durs.reduce((a, b) => a + b, 0);
  const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(dir, 'assets', 'logo-cours.svg')).toString('base64');
  (async () => {
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    await p.goto('file://' + path.join(dir, 'stage.html'));
    await p.evaluate(() => document.fonts.ready);
    let t = 0;
    const list = [];
    for (let i = 0; i < flat.length; i++) {
      const s = flat[i];
      await p.evaluate((st) => window.render(st), { ...s, num: lesson.num, lesson: lesson.title, progress: (t + durs[i]) / total, logo });
      await p.waitForTimeout(60);
      const f = path.join(out, `f${String(i).padStart(4, '0')}.png`);
      await p.screenshot({ path: f });
      list.push(`file '${f}'\nduration ${durs[i].toFixed(3)}`);
      t += durs[i];
    }
    list.push(`file '${path.join(out, `f${String(flat.length - 1).padStart(4, '0')}.png`)}'`);
    fs.writeFileSync(path.join(out, 'frames.txt'), list.join('\n') + '\n');
    fs.writeFileSync(path.join(out, 'audio.txt'), durs.map((_, i) => `file '${path.join(out, 'audio', String(i).padStart(4, '0') + '.wav')}'`).join('\n') + '\n');
    await b.close();
    console.log('frames', flat.length, (total / 60).toFixed(2), 'min');
  })();
}
