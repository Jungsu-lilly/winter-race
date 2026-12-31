-- 친구 초대: 초대받은 사람마다 한 줄. 누가 초대했는지와, 초대한 사람이 보상을 받는 줄인지(ok)만 남긴다.
-- ip는 '접속 주소 + 초대한 사람'의 해시라서 원래 주소는 알 수 없다. 같은 곳에서 여러 번 들어와도 보상은 한 번만 준다.
CREATE TABLE invites (
  invitee TEXT PRIMARY KEY,
  inviter TEXT NOT NULL,
  ip TEXT NOT NULL,
  day INTEGER NOT NULL,
  ok INTEGER NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX invites_by ON invites (inviter, day);
