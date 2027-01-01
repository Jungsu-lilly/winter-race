-- 크레딧 지갑: 크레딧이 생기거나 쓰일 때마다 한 줄. 그 사람의 크레딧은 amount를 모두 더한 값이다. 기존 표는 건드리지 않는다.
-- kind: start(기기에 있던 크레딧을 처음 옮김), race(팀전·개인전 완주), ms(미션 하나), msa(미션 세 개 모두), inv(초대한 친구), invd(초대받아 옴),
--       buy(크레딧으로 산 것, ref는 물건 이름, amount는 음수. 처음 옮길 때 남긴 물건은 0), adm(운영자가 고침)
-- 같은 (사람, kind, ref)는 한 번만 들어가서, 같은 보상이나 같은 물건을 두 번 받거나 살 수 없다.
-- day: 한국 시간 날짜 번호 (하루 한도를 셀 때 쓴다)
CREATE TABLE wallet (
  player_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  ref TEXT NOT NULL,
  amount INTEGER NOT NULL,
  day INTEGER NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (player_id, kind, ref)
);
CREATE INDEX wallet_day ON wallet (player_id, kind, day);
-- 복구 코드를 틀린 횟수. k는 '접속 주소'의 해시라 원래 주소는 알 수 없다. 한 시간 안에 너무 많이 틀리면 잠시 막는다
CREATE TABLE tries (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  at INTEGER NOT NULL
);
