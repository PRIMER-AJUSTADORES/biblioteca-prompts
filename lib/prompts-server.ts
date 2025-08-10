import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export async function getAllPromptsServer() {
  const dir = path.join(process.cwd(), 'content', 'prompts');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
  const items = files.map((file) => {
    const full = fs.readFileSync(path.join(dir, file), 'utf8');
    const { data, content } = matter(full);
    return {
      id: data.id || file.replace(/\.md$/, ''),
      title: data.title || '',
      tags: data.tags || [],
      ramo: data.ramo || [],
      fase: data.fase || [],
      aseguradora: data.aseguradora || [],
      keywords: data.keywords || [],
      raw: content.trim(),
    };
  });
  return items.sort((a, b) => a.title.localeCompare(b.title));
}
