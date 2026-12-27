cd /home/claude/bank; cat core.js p1.js p2.js p3.js p4.js p5.js map.js > /tmp/nn/bank.mjs
ES=/root/.cache/exam-video/hyperframes/node_modules/.bin/esbuild
[ -x $ES ] || ES=$(ls /home/claude/aplus/app/node_modules/.bin/esbuild)
mkdir -p /home/claude/jomath/src-tools/bank; cp core.js p1.js p2.js p3.js p4.js p5.js map.js t.mjs eq.mjs cov.mjs build.sh /home/claude/jomath/src-tools/bank/
$ES /tmp/nn/bank.mjs --minify --charset=utf8 --outfile=/home/claude/jomath/bank.js
cp /tmp/nn/bank.mjs /home/claude/aplus/app/src/data/bank.js
ls -la /home/claude/jomath/bank.js; gzip -c /home/claude/jomath/bank.js | wc -c
