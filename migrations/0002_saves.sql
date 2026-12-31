-- 내 차고: 진행 상황(파츠, 해금, 크레딧)을 서버에 보관한다. 이메일이나 비밀번호는 받지 않는다.
CREATE TABLE saves (
  player_id TEXT PRIMARY KEY,
  key_hash TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
-- 이어하기 코드. 코드는 해시만 남기고, blob은 그 코드로만 풀리는 암호문이라 서버도 내용을 볼 수 없다.
CREATE TABLE links (
  code_hash TEXT PRIMARY KEY,
  player_id TEXT NOT NULL UNIQUE,
  blob TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
