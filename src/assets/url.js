// Online assets keep their original URLs. The optional standalone build includes
// the same files in the document for browsers that block file:// fetches.
const data = typeof document === 'undefined' ? null : document.getElementById('paper-assets');
const archive = data ? JSON.parse(data.textContent) : null;
data?.remove();
const urls = new Map();
export function assetURL(path) {
  if (!archive) return path;
  const key = path.replace(/^\.\//, '');
  if (urls.has(key)) return urls.get(key);
  const entry = archive[key];
  if (!entry) return path;
  const binary = atob(entry[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: entry[0] }));
  urls.set(key, url);
  delete archive[key];
  return url;
}
