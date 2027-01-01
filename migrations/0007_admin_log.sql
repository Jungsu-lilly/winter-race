-- 운영자 기록: 관리자 페이지나 scripts/admin.mjs로 바꾼 것(크레딧 충전·차감, 차단, 기록 확인, 금지어)을 한 줄씩 남긴다. 기존 표는 건드리지 않는다.
-- ip는 접속 주소의 해시 앞 12자리(원래 주소는 알 수 없다). why는 운영자가 적은 이유.
CREATE TABLE admin_log (
  at INTEGER NOT NULL,
  op TEXT NOT NULL,
  player_id TEXT NOT NULL DEFAULT '',
  amount INTEGER NOT NULL DEFAULT 0,
  why TEXT NOT NULL DEFAULT '',
  ip TEXT NOT NULL DEFAULT ''
);
CREATE INDEX admin_log_at ON admin_log (at);
