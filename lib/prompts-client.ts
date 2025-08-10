export async function getAllPrompts() {
  const res = await fetch('/api/manifest');
  if (!res.ok) throw new Error('No se pudo cargar el manifiesto');
  return res.json();
}
