-- Play 비공개 테스트 참가자에게 주는 감사 크레딧. 기존 표는 건드리지 않는다. 받은 날은 wallet 표에 'tst'(하루치), 'tsa'(14일 완주) 줄로 남는다.
-- testers: 운영자가 준 테스터 코드를 넣었거나(code) 운영자가 직접 넣은(admin) 계정. 계정을 지우면 같이 지워진다.
CREATE TABLE testers (
  player_id TEXT PRIMARY KEY,
  via TEXT NOT NULL,
  at INTEGER NOT NULL
);
-- 설정은 한 줄만 둔다. code: 지금 쓰는 테스터 코드, open: 코드로 새 테스터를 받는지, pay: 감사 크레딧을 주는지, cap: 코드로 들어올 수 있는 인원
CREATE TABLE tester_set (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  code TEXT NOT NULL,
  open INTEGER NOT NULL DEFAULT 1,
  pay INTEGER NOT NULL DEFAULT 1,
  cap INTEGER NOT NULL,
  at INTEGER NOT NULL
);
