// env.mjs — 凭据加载的唯一入口。
//
// 规则:**代码里不写任何明文口令**。凭据只来自
//   1) 进程环境变量(优先级最高)
//   2) 同目录的 .env 文件(自动加载,见 .env.example)
// 复制 .env.example 成 .env 并填值即可。
import { fileURLToPath } from 'node:url';

const __dir = fileURLToPath(new URL('.', import.meta.url));

try {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(new URL('./.env', import.meta.url));
  }
} catch { /* 没有 .env —— 纯靠系统环境变量 */ }

export const ENV = {
  BASE: process.env.DOLI_BASE || 'http://127.0.0.1:30080',
  USER: process.env.DOLI_USER || '',
  PASS: process.env.DOLI_PASS || '',
  KEY: (process.env.DOLI_KEY || '').trim(),
  envPath: __dir + '.env',
  envExists: true,
};

/** 缺变量时给出可照抄的提示,而不是让调用方收到一个含糊的 401 */
export function requireEnv(names) {
  const missing = names.filter((n) => !process.env[n]);
  if (missing.length) {
    throw new Error(
      '缺少环境变量: ' + missing.join(', ') +
      '\n在本目录建 .env(照 .env.example 抄)或直接 export:' +
      '\n  DOLI_BASE=http://127.0.0.1:30080' +
      '\n  DOLI_USER=<登录名>' +
      '\n  DOLI_PASS=<密码>' +
      '\n  DOLI_KEY=<32 位 API Token>'
    );
  }
  return true;
}

/** 脱敏回显,便于排查"到底加载了哪份凭据" */
export function mask(v) {
  if (!v) return '(未设置)';
  return v.length <= 8 ? v[0] + '***' : v.slice(0, 4) + '…' + v.slice(-4);
}
