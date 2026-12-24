// Les images et la vidéo de chaque appli dans index.json, d'après ce qui est poussé dans son dépôt :
// screenshots/1.jpg, 2.jpg… screenshots/video.mp4 et screenshots/video.en.mp4 (la même en anglais). À lancer dans ce dossier, à côté des dépôts des plugins : node tools/medias.js
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const F = path.join(__dirname, '..', 'index.json'), APPS = path.join(__dirname, '..', '..'), txt = fs.readFileSync(F, 'utf8'), cat = JSON.parse(txt); let n = 0;
for (const p of cat.plugins) {
  const dir = path.join(APPS, p.repo.split('/')[1]); if (!fs.existsSync(path.join(dir, '.git'))) continue;
  const L = execFileSync('git', ['-C', dir, 'ls-tree', '--name-only', 'origin/main', 'screenshots/'], { encoding: 'utf8' }).split('\n'), url = f => 'https://raw.githubusercontent.com/' + p.repo + '/main/' + f;
  const shots = L.filter(f => /\/\d+\.(jpg|png|webp)$/.test(f)).sort((a, b) => parseInt(a.split('/')[1]) - parseInt(b.split('/')[1])).slice(0, 8).map(f => url(f) + '?v=' + p.version), film = f => L.includes(f) ? url(f) : undefined, video = film('screenshots/video.mp4'), videoEn = film('screenshots/video.en.mp4');
  if (JSON.stringify([shots, video, videoEn]) === JSON.stringify([p.screenshots || [], p.video, p.videoEn])) continue;
  n++; if (shots.length) p.screenshots = shots; else delete p.screenshots; if (video) p.video = video; else delete p.video; if (videoEn) p.videoEn = videoEn; else delete p.videoEn;
}
if (process.argv.includes('--essai')) console.log(n + ' appli(s) à mettre à jour (rien écrit)');
else { fs.writeFileSync(F, JSON.stringify(cat, null, 2) + (txt.endsWith('\n') ? '\n' : '')); console.log(n + ' appli(s) mises à jour'); }
