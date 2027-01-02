// 이름과 채팅 거르기: 흔한 말은 통과하고, 띄어쓰기·숫자·기호로 숨긴 욕설은 잡는지 본다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { badNick, badText } from '../worker/rules.js';

test('숨긴 욕설, 사칭, 광고를 잡는다', () => {
  for (const [v, w] of [['씨1발왕', 'word'], ['ㅅ ㅂ', 'word'], ['f.u.c.k', 'word'], ['Sh1t', 'word'], ['nazi123', 'word'], ['병 신', 'word'],
    ['운영자', 'fake'], ['4dmin', 'fake'], ['GM_kim', 'fake'], ['Snow Drift', 'fake'], ['Drift Rush', 'fake'], ['드리프트 러쉬', 'fake'], ['공식계정', 'fake'],
    ['www.x.com', 'link'], ['카톡 abc', 'link'], ['010-1234-5678', 'link'], ['discord', 'link']]) assert.equal(badNick(v), w, v);
  assert.equal(badNick('제설왕', ['제설']), 'word');
});
test('흔한 이름과 낱말은 통과한다', () => {
  for (const v of ['눈사람', '제설차', '수박', '시바견', '한남동', 'class', 'grape', 'peacock', 'sigma', 'modern', 'Dickens', '레이서2026', '가나다라마바사아자차카타', 'Jun', '1등 가자']) assert.equal(badNick(v), '', v);
  for (const v of ['한 판 더!', 'ㅋㅋㅋㅋㅋ', '준비해!', '캥푸 반칙 ㅋㅋ', '운영자 어딨어요']) assert.equal(badText(v), '', v);
});
