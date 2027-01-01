-- 운영: 차단, 보류된 기록, 운영자가 더한 금지어. 사람을 알아볼 정보(이메일, 접속 주소)는 남기지 않는다.
-- until: 차단이 풀리는 시각(ms). 0이면 운영자가 풀 때까지. why는 운영자가 보는 메모
CREATE TABLE bans (
  player_id TEXT PRIMARY KEY,
  why TEXT NOT NULL,
  until INTEGER NOT NULL DEFAULT 0,
  at INTEGER NOT NULL
);
-- 너무 빠른 기록은 랭킹에 바로 올리지 않고 여기 둔다. 운영자가 확인하면 랭킹으로 옮기거나 지운다.
-- why: speed(사실상 불가능한 평균 속도), jump(1등보다 크게 빠름)
CREATE TABLE held (
  player_id TEXT NOT NULL,
  course TEXT NOT NULL,
  ms INTEGER NOT NULL,
  kart TEXT NOT NULL,
  why TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (player_id, course)
);
CREATE INDEX held_at ON held (at);
-- 운영자가 확인해 준 사람: 1등보다 크게 빠른 기록(jump)도 바로 올린다. 불가능한 속도(speed)는 여전히 보류한다
CREATE TABLE trusted (
  player_id TEXT PRIMARY KEY,
  at INTEGER NOT NULL
);
CREATE TABLE words (
  word TEXT PRIMARY KEY,
  at INTEGER NOT NULL
);
