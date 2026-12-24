import fs from 'node:fs';
import path from 'node:path';

const SEEDS_DIR = path.resolve('src/data/seeds');
const args = process.argv.slice(2);
const writeMode = args.includes('--write');
const fileArg = args.find((a) => !a.startsWith('--'));
const NOW = new Date().toISOString().slice(0, 10);

const files = fileArg
  ? [fileArg]
  : fs
      .readdirSync(SEEDS_DIR)
      .filter(
        (f) =>
          f.startsWith('batch-') &&
          f.endsWith('.json') &&
          f !== 'batch-01-skeleton.json'
      )
      .sort();

type CheckResult = { ok: boolean; status: number | null; note?: string };
const cache = new Map<string, CheckResult>();

async function checkUrl(url: string): Promise<CheckResult> {
  if (cache.has(url)) return cache.get(url)!;
  let result: CheckResult;
  try {
    const isYtVideo = /youtube\.com\/watch\?v=|youtu\.be\//.test(url);
    const target = isYtVideo
      ? `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
      : url;
    const headers = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    };

    let res = await fetch(target, {
      method: isYtVideo ? 'GET' : 'HEAD',
      redirect: 'follow',
      headers,
      signal: AbortSignal.timeout(10000),
    });
    if (!isYtVideo && (res.status === 405 || res.status === 403 || res.status === 400)) {
      res = await fetch(target, {
        method: 'GET',
        redirect: 'follow',
        headers,
        signal: AbortSignal.timeout(10000),
      });
    }
    if (res.status >= 200 && res.status < 400) {
      result = { ok: true, status: res.status };
    } else if (res.status === 401 || res.status === 403 || res.status === 429) {
      result = {
        ok: false,
        status: res.status,
        note: 'bot_blocked_or_embed_restricted_manual_check',
      };
    } else {
      result = { ok: false, status: res.status, note: 'broken_link' };
    }
  } catch (err: unknown) {
    const name = err instanceof Error ? err.name : '';
    result = {
      ok: false,
      status: null,
      note: name === 'TimeoutError' ? 'timeout' : 'network_error',
    };
  }
  cache.set(url, result);
  return result;
}

async function runPool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  const queue = [...items];
  const workers = Array.from({ length: Math.min(limit, queue.length) }, async () => {
    while (queue.length > 0) {
      const next = queue.shift();
      if (next !== undefined) await fn(next);
    }
  });
  await Promise.all(workers);
}

async function main() {
  let total = 0;
  let passed = 0;
  let blocked = 0;
  let broken = 0;

  for (const file of files) {
    const filePath = path.join(SEEDS_DIR, file);
    if (!fs.existsSync(filePath)) continue;
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const records = [
      ...(data.videos ?? []),
      ...(data.docs ?? []),
      ...(data.courses ?? []),
      ...(data.problems ?? []),
    ];
    const uniqueUrls = [
      ...new Set(
        records
          .map((r: { url?: string | null }) => r.url)
          .filter((u: unknown): u is string => typeof u === 'string' && u.startsWith('http'))
      ),
    ];

    await runPool(uniqueUrls, 6, async (u) => {
      await checkUrl(u);
    });

    for (const r of records) {
      if (!r.url || typeof r.url !== 'string' || !r.url.startsWith('http')) continue;
      total++;
      const res = cache.get(r.url)!;
      if (res.ok) {
        passed++;
        if (writeMode) {
          r.verification = { verified: true, lastCheckedAt: NOW, httpStatus: res.status };
        }
      } else if (res.note === 'bot_blocked_or_embed_restricted_manual_check') {
        blocked++;
        console.warn(`[WARN ${res.status}] ${file} -> ${r.id}: ${r.url} (${res.note})`);
        if (writeMode) {
          r.verification = {
            verified: false,
            lastCheckedAt: NOW,
            httpStatus: res.status,
            notes: res.note,
          };
          if ('isMandatory' in r) r.isMandatory = false;
        }
      } else {
        broken++;
        console.error(`[FAIL ${res.status ?? 'ERR'}] ${file} -> ${r.id}: ${r.url} (${res.note})`);
        if (writeMode) {
          r.verification = {
            verified: false,
            lastCheckedAt: NOW,
            httpStatus: res.status,
            notes: res.note,
          };
          if ('isMandatory' in r) r.isMandatory = false;
        }
      }
    }

    if (writeMode) {
      // Update each module's populationState based on whether it has >=1 verified external resource
      for (const m of data.modules ?? []) {
        const modRes = [
          ...(data.videos ?? []).filter((v: { moduleId: string }) => v.moduleId === m.id),
          ...(data.docs ?? []).filter((d: { moduleId: string }) => d.moduleId === m.id),
        ];
        const hasVerified = modRes.some((r: { verification?: { verified?: boolean } }) => r.verification?.verified === true);
        m.populationState = hasVerified ? 'populated_verified' : 'draft_unverified';
      }
      if (data.batchMeta) {
        data.batchMeta.lastCheckedAt = NOW;
      }
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n');
    }
  }

  console.log(
    `\nSummary: ${total} checked (${cache.size} unique URLs) | ${passed} passed | ${blocked} bot-blocked (set optional) | ${broken} broken`
  );
  process.exit(broken > 0 ? 1 : 0);
}

main();
