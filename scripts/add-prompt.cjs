#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

function slugify(s) {
  return s.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

(async function main(){
  const title = process.argv[2] || (await ask('Título del prompt: '));
  const id = slugify(title);
  const tags = (await ask('Tags (coma): '));
  const ramo = (await ask('Ramo (coma): '));
  const fase = (await ask('Fase (coma): '));
  const aseguradora = (await ask('Aseguradora (coma): '));
  console.log('\nPega ahora el contenido del prompt. Finaliza con una línea que contenga solo: EOF');
  const raw = await readUntilEOF();
  const front = [
    '---',
    `id: ${id}`,
    `title: ${JSON.stringify(title)}`,
    `tags: [${tags.split(',').map(s=>s.trim()).filter(Boolean).map(s=>JSON.stringify(s)).join(', ')}]`,
    `ramo: [${ramo.split(',').map(s=>s.trim()).filter(Boolean).map(s=>JSON.stringify(s)).join(', ')}]`,
    `fase: [${fase.split(',').map(s=>s.trim()).filter(Boolean).map(s=>JSON.stringify(s)).join(', ')}]`,
    `aseguradora: [${aseguradora.split(',').map(s=>s.trim()).filter(Boolean).map(s=>JSON.stringify(s)).join(', ')}]`,
    '---',
    '',
  ].join('\n');
  const outDir = path.join(process.cwd(), 'content', 'prompts');
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, `${id}.md`);
  fs.writeFileSync(out, front + raw, 'utf8');
  console.log('\\nCreado:', out);
})().catch(err=>{ console.error(err); process.exit(1); });

function ask(q){
  return new Promise(resolve=>{
    process.stdout.write(q);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');
    process.stdin.once('data', d=> resolve(String(d).trim()));
  });
}

function readUntilEOF(){
  return new Promise(resolve=>{
    let buf = '';
    process.stdin.on('data', d=>{
      const s = String(d);
      if (s.trim() === 'EOF') {
        process.stdin.pause();
        resolve(buf);
      } else {
        buf += s;
      }
    });
  });
}
