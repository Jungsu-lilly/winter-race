-- 열린 방 목록: 방장이 공개로 둔 방만 한 줄씩 남는다. 방(Durable Object)이 바뀔 때와 1분마다 at을 새로 적고,
-- 사람이 모두 나가거나 비공개로 바꾸면 지운다. 목록은 at이 최근인 줄만 보여 줘서, 지우지 못한 줄도 곧 안 보인다.
CREATE TABLE rooms (
  code TEXT PRIMARY KEY,
  host TEXT NOT NULL,
  n INTEGER NOT NULL,
  course INTEGER NOT NULL,
  solo INTEGER NOT NULL DEFAULT 0,
  parts INTEGER NOT NULL DEFAULT 0,
  race INTEGER NOT NULL DEFAULT 0,
  at INTEGER NOT NULL
);
CREATE INDEX rooms_at ON rooms (at);
