// env-store.mjs — 往 .env 里写值的唯一入口(避免每个脚本各写一套)。
// 只更新已有的键,缺失的键追加到末尾;不碰其它行和注释。
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ENV_PATH = fileURLToPath(new URL('./.env', import.meta.url));

/**
 * 把若干键值写进 .env
 * @param {Object<string,string>} pairs 例如 { DOLI_KEY: '...' }
 */
export function setEnvVars(pairs) {
  let text = '';
  try { text = fs.readFileSync(ENV_PATH, 'utf8'); } catch { text = ''; }
  if (!text.trim()) {
    fs.writeFileSync(ENV_PATH, Object.entries(pairs).map(([k, v]) => `${k}=${v}`).join('\n') + '\n');
    return ENV_PATH;
  }
  const lines = text.split(/\r?\n/);
  const seen = new Set();
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (!m) continue;
    const k = m[1];
    if (!(k in pairs)) continue;
    lines[i] = `${k}=${pairs[k]}`;
    seen.add(k);
  }
  const missing = Object.keys(pairs).filter((k) => !seen.has(k));
  if (missing.length) {
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    lines.push('');
    for (const k of missing) lines.push(`${k}=${pairs[k]}`);
  }
  fs.writeFileSync(ENV_PATH, lines.join('\n'));
  return ENV_PATH;
}
