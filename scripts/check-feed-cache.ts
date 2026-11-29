/** 홈 목록 저장: 같은 사용자·같은 날·같은 버전만, 저장소 실패와 깨진 값, 지우기. 네트워크 없음. */
import assert from "node:assert/strict";

const KEY = "artice-home-feed";

async function main() {
  const storage = new Map<string, string>();
  let failGet = false;
  let failSet = false;
  Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage: {
    getItem: (key: string) => { if (failGet) throw new Error("blocked"); return storage.get(key) ?? null; },
    setItem: (key: string, value: string) => { if (failSet) throw new Error("quota"); storage.set(key, value); },
    removeItem: (key: string) => { storage.delete(key); },
  } } });

  const { readFeedCache, writeFeedCache, clearFeedCache } = await import("../lib/feed-cache");
  const { dayKey } = await import("../lib/day");
  const feed = { status: "ok", picks: [], quota: { remaining: 1, canRead: true, canUnlockWithAd: false } };

  writeFeedCache("me", feed);
  assert.deepEqual(readFeedCache("me"), feed);
  assert.equal(readFeedCache("someone-else"), null, "another account never gets this feed");
  assert.equal(JSON.parse(storage.get(KEY)!).userId, "me");

  // 새로고침 뒤: 메모리는 비고 저장소만 남은 상태.
  const saved = storage.get(KEY)!;
  clearFeedCache();
  assert.equal(storage.has(KEY), false, "clearing removes the stored copy");
  storage.set(KEY, saved);
  assert.deepEqual(readFeedCache("me"), feed, "a reloaded page reads the stored copy");

  const entry = JSON.parse(saved) as { version: number; userId: string; day: string; feed: unknown };
  const reload = (value: string) => { clearFeedCache(); storage.set(KEY, value); return readFeedCache("me"); };
  assert.equal(reload(JSON.stringify({ ...entry, day: "2000-01-01" })), null, "yesterday's feed is dropped");
  assert.equal(reload(JSON.stringify({ ...entry, version: entry.version + 1 })), null, "another version is dropped");
  assert.equal(reload("{not json"), null, "a corrupted value is ignored");
  assert.equal(reload(JSON.stringify({ feed })), null, "a value without owner is ignored");
  assert.equal(entry.day, dayKey());

  // 저장소를 읽지 못해도 이 탭의 마지막 목록은 쓴다.
  clearFeedCache();
  writeFeedCache("me", feed);
  failGet = true;
  assert.deepEqual(readFeedCache("me"), feed);
  failGet = false;

  // 저장에 실패하면 예전 저장본을 남기지 않고 메모리만 쓴다.
  storage.set(KEY, JSON.stringify({ ...entry, feed: { stale: true } }));
  failSet = true;
  const newer = { ...feed, quota: { ...feed.quota, remaining: 0 } };
  writeFeedCache("me", newer);
  failSet = false;
  assert.equal(storage.has(KEY), false, "a failed write does not leave the older copy behind");
  assert.deepEqual(readFeedCache("me"), newer);

  console.log("Feed cache: same user/day/version only, reload from storage, corrupted values, storage failures and clearing passed.");
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
