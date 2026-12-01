import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server/src/app.ts';
import { prisma } from '../server/src/db/index.ts';

const checks = [];

function check(name, condition, detail = '') {
  checks.push({ name, ok: Boolean(condition), detail });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = createApp();
let child = null;

try {
  const health = await app.inject({ method: 'GET', url: '/api/health' });
  check('GET /api/health → 200', health.statusCode === 200, health.statusCode);
  check('GET /api/health → { ok: true }', health.json().ok === true, health.body);

  const validBody = {
    category: 'упаковка',
    region: 'Москва',
    filters: {},
  };
  const search = await app.inject({
    method: 'POST',
    url: '/api/search',
    payload: validBody,
  });
  check('POST /api/search → 200', search.statusCode === 200, search.statusCode);

  const payload = search.json();
  const suppliers = Array.isArray(payload.suppliers) ? payload.suppliers : [];
  check('POST /api/search → ≥ 5 карточек', suppliers.length >= 5, suppliers.length);

  const filtered = await app.inject({
    method: 'POST',
    url: '/api/search',
    payload: {
      category: 'упаковка',
      region: 'Москва',
      filters: { hasCertificates: true, deliveryOnly: true },
    },
  });
  const filteredPayload = filtered.json();
  const filteredSuppliers = Array.isArray(filteredPayload.suppliers) ? filteredPayload.suppliers : [];
  check(
    'фильтры сертификатов и доставки применяются',
    filtered.statusCode === 200 && filteredSuppliers.length > 0 && filteredSuppliers.length < suppliers.length,
    `${filteredSuppliers.length} из ${suppliers.length}`,
  );

  const scores = suppliers.map((item) => item.score);
  const sortedDesc = scores.every((score, i) => i === 0 || scores[i - 1] >= score);
  check('результаты отсортированы по score desc', sortedDesc, scores.join(','));

  const required = [
    'id',
    'name',
    'category',
    'region',
    'city',
    'website',
    'phone',
    'email',
    'telegram',
    'minOrder',
    'priceRange',
    'certificates',
    'delivery',
    'sourceUrl',
    'notes',
    'score',
    'scoreReason',
  ];
  const complete = suppliers.length > 0 && suppliers.every((item) =>
    required.every((field) => Object.prototype.hasOwnProperty.call(item, field)),
  );
  check('карточки содержат все поля ТЗ', complete);

  const invalid = await app.inject({
    method: 'POST',
    url: '/api/search',
    payload: { region: 'Москва' },
  });
  check('невалидное тело → 400', invalid.statusCode === 400, invalid.statusCode);
  check(
    'ошибка 400 без стека и внутренних данных',
    !/stack|prisma|node_modules|\s+at\s/i.test(invalid.body),
    invalid.body,
  );

  const missing = await app.inject({
    method: 'GET',
    url: '/api/suppliers/does-not-exist',
  });
  check('неизвестный id → 404', missing.statusCode === 404, missing.statusCode);

  const list = await app.inject({ method: 'GET', url: '/api/suppliers?category=упаковка' });
  check('GET /api/suppliers → 200', list.statusCode === 200, list.statusCode);
  check(
    'GET /api/suppliers → список из БД',
    Array.isArray(list.json().suppliers) && list.json().suppliers.length > 0,
    list.body.slice(0, 120),
  );

  // Живой старт entrypoint'а: inject не ловит ошибки регистрации плагинов и
  // повторный not-found handler, которые ломают `npm start` / `npm run dev`.
  const port = '4174';
  const base = `http://127.0.0.1:${port}`;
  child = spawn(process.execPath, ['--import', 'tsx', 'server/src/index.ts'], {
    cwd: projectRoot,
    env: { ...process.env, PORT: port },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let startupOutput = '';
  let exited = false;
  let exitCode = null;
  child.stdout.on('data', (chunk) => { startupOutput += chunk.toString(); });
  child.stderr.on('data', (chunk) => { startupOutput += chunk.toString(); });
  child.on('exit', (code) => { exited = true; exitCode = code; });

  let ready = false;
  for (let attempt = 0; attempt < 40 && !exited; attempt += 1) {
    try {
      const response = await fetch(`${base}/api/health`, {
        signal: AbortSignal.timeout(1000),
      });
      if (response.status === 200) {
        ready = true;
        break;
      }
    } catch {
      // Сервер ещё не слушает порт — ждём следующий опрос.
    }
    await delay(250);
  }

  check('живой старт: /api/health за ~10 c', ready, `exit=${exitCode} ${startupOutput.slice(-500)}`);

  if (ready) {
    const root = await fetch(`${base}/`, { signal: AbortSignal.timeout(2000) });
    const rootText = await root.text();
    check(
      'живой GET / → 200 text/html со SPA',
      root.status === 200 && root.headers.get('content-type')?.includes('text/html') && rootText.includes('<div id="app">'),
      `${root.status} ${root.headers.get('content-type')}`,
    );

    const spa = await fetch(`${base}/results`, { signal: AbortSignal.timeout(2000) });
    const spaText = await spa.text();
    check(
      'живой GET /results → 200 text/html (SPA fallback)',
      spa.status === 200 && spa.headers.get('content-type')?.includes('text/html') && spaText.includes('<div id="app">'),
      `${spa.status} ${spa.headers.get('content-type')}`,
    );

    const api = await fetch(`${base}/api/suppliers`, { signal: AbortSignal.timeout(2000) });
    const apiBody = await api.json();
    check(
      'живой GET /api/suppliers → 200 JSON',
      api.status === 200 && Array.isArray(apiBody.suppliers),
      `${api.status} ${api.headers.get('content-type')}`,
    );
  }
} finally {
  if (child) child.kill();
  await app.close();
  await prisma.$disconnect();
}

for (const { name, ok, detail } of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

const failed = checks.filter((item) => !item.ok).length;
console.log(`smoke: ${checks.length - failed}/${checks.length} checks passed`);
process.exit(failed === 0 ? 0 : 1);
