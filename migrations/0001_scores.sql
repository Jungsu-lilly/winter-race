-- 이름과 코스별 최고 기록만 저장한다. 비밀 키는 해시로만 남긴다.
CREATE TABLE players (
  id TEXT PRIMARY KEY,
  key_hash TEXT NOT NULL,
  nick TEXT NOT NULL,
  car INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
CREATE TABLE scores (
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  course TEXT NOT NULL,
  ms INTEGER NOT NULL,
  kart TEXT NOT NULL DEFAULT 'rudolph',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (player_id, course)
);
CREATE INDEX scores_rank ON scores (course, ms, updated_at);
