/* 언어: 게임 코드는 한국어 원문을 그대로 쓰고, 영어일 때 화면에 나타나는 글자(DOM 글자, 속성, 캔버스 글씨)를 바꾼다.
   기본값은 브라우저 언어(한국어면 ko, 아니면 en)이고, 메뉴의 언어 버튼으로 바꾸면 이 기기에 저장된다.
   새 문구를 넣으면 D에 영어를 더한다. npm test(test/i18n.test.mjs)가 빠진 문구를 찾아 준다. */
(() => {
  const KEY = 'winter-race-lang', HG = /[\u3131-\u318e\uac00-\ud7a3]/;
  let lang = '';
  try { lang = localStorage.getItem(KEY) || ''; } catch (e) { }
  if (lang !== 'ko' && lang !== 'en') lang = /^ko\b/i.test((typeof navigator !== 'undefined' && navigator.language) || '') ? 'ko' : 'en';

  // 한국어 원문 조각 → 영어. 원문 문자열과 글자 하나까지 같아야 한다 (앞뒤 공백 포함)
  const D = {
    // 코스와 구간 안내
    '무너진다!': 'Collapsing!', '벽을 타라!': 'Ride the wall!', '운석이 떨어진다!': 'Meteors incoming!', '번개 조심!': 'Watch the lightning!',
    '고래다!!': 'Whale!!', '캥펀치 골목!': 'Kang-punch Alley!', '쿵쿵이 조심!': 'Watch the stompers!', '천장에 구멍!': 'Hole in the ceiling!',
    '외줄 다리!': 'Tightrope bridge!', '살아서 나가라': 'Get out alive', '납작해질 시간': 'Time to get flattened', '정전': 'Blackout',
    '마지막 줄': 'Last stretch', '번개밭': 'Lightning field', '돌풍 다리': 'Gust bridge', '삼켜졌다!!': 'Swallowed!!', '벼락 소나기': 'Thunder shower',
    '피아노 위를 달려!': 'Drive over the piano!', '고양이가 깼다!!': 'The cat woke up!!', '도미노보다 빨리!': 'Beat the dominoes!',
    '로딩 중...': 'Loading...', '빨리 감기 ▶▶': 'Fast forward ▶▶',
    '중력 버그': 'Gravity bug', '가짜 창을 뚫어라!': 'Smash the fake windows!',
    '노을 눈길': 'Sunset Snow Road', '추월': 'Overtaking', '새벽 첫눈': 'Dawn First Snow', '갈림길': 'Forks', '한밤 빗길': 'Midnight Rain',
    '물웅덩이': 'Puddles', '오로라 섬': 'Aurora Island', '점프': 'Jumps', '솔숲 8자': 'Pine Figure-8', '입체교차': 'Overpass',
    '네온 부두': 'Neon Docks', '직각 골목': 'Hairpin Alleys', '눈사태 고개': 'Avalanche Pass', '내리막': 'Downhill', '얼음 탑': 'Ice Tower',
    '낙하 주의': 'Mind the drop', '불타는 협곡': 'Burning Canyon', '용암 분출': 'Lava bursts', '하늘고래': 'Sky Whale', '숨구멍 발사': 'Blowhole launch',
    '폭주 놀이공원': 'Runaway Theme Park', '발판 찾기': 'Find the platforms', '거인의 방': "Giant's Room", '지름길': 'Shortcut',
    '고장 난 게임 세상': 'Broken Game World', '빙하 나선': 'Glacier Spiral',
    '아름드리 숲': 'Greatwood Forest', '나무 타기': 'Tree climb', '나무 위로 올라가요!': 'Up the tree!', '나무 속으로!': 'Into the trunk!', '꼭대기다!': 'The treetop!', '잎사귀 점프!!!': 'Leaf launch!!!', '콩!!': 'Bonk!!', '내리막이다!': 'Downhill!', '회오리를 타라!': 'Ride the whirlwind!', '회오리!!!': 'Whirlwind!!!', '가지를 휘감아라!': 'Coil around the branch!', '마지막 줄기!': 'The last trunk!',
    // EXTREME
    '들어가지 마세요': 'Do not enter', '이 놀이공원은 이미 문을 닫았어요. 안에 불은 켜져 있는데, 켠 사람은 없어요.': "This park closed long ago. The lights are on inside, but nobody turned them on.",
    '시간 안에 못 나오면 캥푸가 데리러 가요.': "If you don't get out in time, Kangpu comes for you.",
    '잡혔다!': 'Caught!', '잡혔다…': 'Caught…', '캥푸': 'Kangpu',
    '입구에서 잡혔어요. 캥푸가 하품했어요.': 'Caught at the entrance. Kangpu yawned.', '첫 발판에서 캥푸가 기다리고 있었어요.': 'Kangpu was waiting at the first platform.',
    '절반도 못 왔는데, 캥푸는 땀도 안 났어요.': "Not even halfway, and Kangpu didn't break a sweat.", '불이 켜졌을 때는 이미 늦었어요.': 'By the time the lights came on, it was too late.',
    '거의 다 왔는데. 캥푸도 조금 놀랐어요.': 'So close. Even Kangpu was a little surprised.', '출구가 보였죠? 캥푸도 봤어요.': 'You saw the exit? So did Kangpu.',
    '고래를 깨우지 마세요': "Don't wake the whale", '하늘고래가 사흘째 아무것도 못 먹었어요. 어제는 구름도 뱉었대요.': "The Sky Whale hasn't eaten in three days. Yesterday it even spat out a cloud.",
    '시간 안에 못 나오면 저녁밥이 돼요.': "If you don't get out in time, you're dinner.", '꿀꺽!': 'Gulp!', '삼켜졌다…': 'Swallowed…', '고래': 'Whale',
    '한입 거리도 안 됐어요. 고래가 아직 배고프대요.': 'Not even a mouthful. The whale is still hungry.', '새끼 고래들이 엄마를 불렀어요.': 'The baby whales called their mom.',
    '뱃속에서 나왔는데 다시 들어갔어요.': 'You got out of the belly, then went right back in.', '번개는 봤는데 뒤는 못 봤네요.': "You saw the lightning, but not what was behind you.",
    '고래가 입맛을 다시고 있었어요.': 'The whale was licking its lips.', '꼬리까지 다 왔는데, 머리가 돌아봤어요.': 'You made it to the tail, then the head turned around.',
    ' 그래도 ': ' Still, ', '% 더 갔어요.': '% further than before.', '탈출 성공!': 'Escaped!', '탈출한 적 없음': 'Never escaped',
    ' 일반 맵에서 1등을 하면 열려요 (혼자 달리기)': ': win 1st on the normal map to unlock (solo)', '잠긴 문 두드리기': 'Knock on the locked door',
    '그래도 들어간다': 'Go in anyway', '돌아갈래요': 'Go back',
    // 색과 차
    '빨강': 'Red', '흰색': 'White', '파랑': 'Blue', '노랑': 'Yellow',
    '3D를 켤 수 없는 브라우저예요': "This browser can't run 3D",
    '루돌프': 'Rudolph', 'GT 쿠페': 'GT coupe', '모난 데 없는 균형형. 처음이라면 이 차예요.': 'Well balanced. The car to start with.',
    '눈토끼': 'Snow Bunny', '핫해치': 'Hot hatch', '작고 가벼워서 툭 치고 나가요. 몸싸움은 피하세요.': 'Small and light, it darts ahead. Avoid bumping.',
    '북극곰': 'Polar Bear', '픽업트럭': 'Pickup truck', '육중한 덩치. 부딪히면 상대가 밀려나요.': 'Heavy build. Rivals bounce off it.',
    '고드름': 'Icicle', '드리프트 쿠페': 'Drift coupe', '코너에서 태어난 차. 미끄러질수록 니트로가 쌓여요.': 'Born in the corners. The more it slides, the more nitro it builds.',
    '눈보라': 'Blizzard', '랠리카': 'Rally car', '한 경기에서 드리프트 부스터 8번': '8 drift boosts in one race',
    '눈길이 집인 랠리 머신. 코너 탈출이 빨라요.': 'A rally machine at home on snow. Fast out of corners.',
    '블랙아이스': 'Black Ice', '슈퍼카': 'Supercar', '서로 다른 코스 3곳에서 1위': 'Win 1st on 3 different courses', '직선에서는 아무도 못 따라와요.': 'Nobody keeps up on the straights.',
    '혜성': 'Comet', '포뮬러': 'Formula', '서로 다른 코스 8곳 완주': 'Finish 8 different courses', '종잇장처럼 가볍고 번개처럼 빨라요. 스치기만 해도 날아가요.': 'Light as paper, fast as lightning. One touch sends it flying.',
    '오로라': 'Aurora', '르망 프로토타입': 'Le Mans prototype', '★5 빙하 나선에서 1위': 'Win 1st on ★5 Glacier Spiral', '빙하를 정복한 사람만 타는 차.': 'Only for those who conquered the glacier.',
    '개사기차': 'Totally unfair car', '팀전 크레딧 3,000개 또는 비밀 코드': '3,000 team race credits or a secret code',
    '이건 반칙이에요. 니트로를 켜면 폴짝 뛰어서 앞차를 넘어가요.': 'This is cheating. Hit nitro and it hops right over the car ahead.',
    // 크레딧으로 사는 차: 운전사가 타는 차와 차 자체가 캐릭터인 카트
    ' · 운전사 ': ' · driver ', '특기: ': 'Perk: ',
    '썰매 택배': 'Sled Express', '배달 버기': 'Delivery buggy', '뽀득': 'Ppodeuk', '출발할 때 니트로가 절반 넘게 차 있어요': 'Starts with over half a tank of nitro',
    '펭귄 택배기사 뽀득의 차. 한 번도 늦은 적이 없대요.': "Courier penguin Ppodeuk's ride. Never late, or so they say.", '뽀득: 오늘도 제시간에 도착할게요!': 'Ppodeuk: On time, as always!',
    '덜컹이': 'Clunker', '몬스터 트럭': 'Monster truck', '땅콩': 'Ttangkong', '한 판에 한 번은 장애물에 맞아도 버텨요': 'Shrugs off one obstacle hit per race',
    '너구리 정비사 땅콩이 고철로 만든 차. 덜컹거려도 절대 안 멈춰요.': 'Raccoon mechanic Ttangkong built it from scrap. It rattles, but it never stops.', '땅콩: 덜컹덜컹, 그래도 간다!': 'Ttangkong: Rattle, rattle, still rolling!',
    '팥붕': 'Bean Bun', '붕어빵 카트': 'Fish-bread kart', '꼬리를 흔들며 헤엄치듯 드리프트해서, 드리프트 부스터가 빨리 모여요': 'Wiggles its tail and swims through drifts, so drift boosts charge faster',
    '갓 구운 붕어빵 카트. 속에 팥이 가득해서 부스터를 쓰면 따끈한 김이 모락모락 나요.': 'A freshly baked fish-bread kart, stuffed with red bean. Boost and it puffs warm steam.', '팥붕: 바삭하게 달려 볼까요? 팔딱!': 'Bean Bun: Ready for a crispy run? Flip flop!',
    '콸콸이': 'Gusher', '변기 카트': 'Toilet kart', '드리프트 특화 카트예요. 몸이 둥글어서 벽이나 장애물에 부딪혀도 미끄러지듯 튕겨 나가요': 'Built for drifting. Its round body slides off walls and obstacles instead of crashing',
    '늘 반짝반짝한 변기 카트. 부스터를 쓰면 뚜껑이 들썩이고 물을 콸콸 뿜으며 달려요.': 'A sparkling clean toilet kart. Boost and the lid rattles as it blasts water out the back.', '콸콸이: 준비 완료! 물 내려갑니다~': 'Gusher: All set! Flushing off~',
    '미끄덩!': 'Slip!',
    '캐릭터 카트: 팥붕과 콸콸이': 'Character karts: Bean Bun and Gusher',
    '갓 구운 붕어빵이 카트가 됐어요. 크레딧 1,200이에요.': 'A freshly baked fish-shaped bun, now a kart. 1,200 credits.',
    '꼬리를 흔들며 헤엄치듯 드리프트해서 드리프트 부스터가 빨리 모여요. 부스터를 쓰면 따끈한 김이 나요.': 'It wiggles its tail through drifts, so drift boosts charge faster. Boost and it puffs warm steam.',
    '반짝반짝한 변기 카트예요. 크레딧 2,400이에요.': 'A sparkling clean toilet kart. 2,400 credits.',
    '부스터를 쓰면 뚜껑이 들썩이고 물을 콸콸 뿜어요. 몸이 둥글어서 벽이나 장애물에 부딪혀도 미끄러지듯 튕겨 나가요.': 'Boost and the lid rattles as it blasts water. Its round body slides off walls and obstacles instead of crashing.',
    '크레딧 차 정리': 'Credit car lineup',
    '크레딧 차는 썰매 택배(500), 팥붕(1,200), 덜컹이(1,600), 콸콸이(2,400) 네 대예요.': 'The credit cars are Sled Express (500), Bean Bun (1,200), Clunker (1,600) and Gusher (2,400).',
    '물수제비, 여우불, 한밤 글라이더는 빠졌어요. 이미 산 분께는 산 값만큼 크레딧을 돌려드렸어요.': 'Skipper, Foxfire and Night Glider are gone. If you bought one, you got its price back in credits.',
    // 길 위의 글씨
    '26눈 1230': 'SNOW 1230', '눈꽃IC': 'Snowflake IC', '전망탑': 'Lookout Tower', '강변로': 'Riverside Rd', '나루터': 'Ferry Pier', '달빛대교': 'Moonlight Bridge',
    '소월길': 'Sowol-gil', '솔숲터널': 'Pine Tunnel', '남문': 'South Gate', '시청': 'City Hall', '결승선': 'Finish Line', '광장': 'Plaza',
    '출 발': 'START', '결 승': 'FINISH', '엄마 사랑해': 'Love you Mom', '캥푸 최고': 'Kangpu rules',
    '오류': 'Error', '도로를 찾을 수 없습니다.': 'Road not found.', '경고': 'Warning', '중력이 응답하지 않습니다.': 'Gravity is not responding.',
    '캥푸.exe': 'kangpu.exe', '종료하려면 앞질러 주세요.': 'Overtake to close.', '저장 실패': 'Save failed', '지난 바퀴를 잊어버렸습니다.': 'Forgot the last lap.',
    '알림': 'Notice', '당신은 지금 너무 빠릅니다.': 'You are going too fast.', '치명적 오류': 'Fatal error', '치명적이진 않아요. 그냥 가세요.': "It's not fatal. Just keep going.",
    '확인': 'OK', '내 차': 'My car', '나비 (화남)': 'Nabi (angry)', '맵 밖입니다': 'Out of bounds', '여기까지 만들었어요': "We only built this far", '개발자 드림': '— the developer',
    // 달리는 중
    '도미노보다 빨랐다!': 'Faster than the dominoes!', '도미노 승...': 'Dominoes win...', '버그 조각 ': 'Bug shard ', '통과!': 'Through!', '가짜 맞네!': 'Fake, as expected!',
    '벽이 없네?': 'No wall?', '위에서 다시 시작합니다': 'Restarting from above', '부스터!': 'Boost!', '슈퍼 부스터!': 'Super boost!', '울트라 부스터!': 'Ultra boost!',
    '버그 발생!': 'Bug triggered!', '완벽한 출발!': 'Perfect start!', '출발!': 'Go!', '발사!!!': 'Launch!!!', '화산 폭발!!!': 'Eruption!!!', '띵!!!': 'Ding!!!',
    '푸슈우우우!!!': 'Whooosh!!!', '외운 대로!': 'Just as memorized!', '더 빨라졌다!': 'Even faster!', '고래 등을 밟아라!': "Run on the whale's back!",
    '번개 칠 때 봐라!': 'Look when the lightning strikes!', '아무것도 믿지 마': 'Trust nothing', '초록도 믿지 마': "Don't trust green either", '하늘 계단!': 'Sky stairs!',
    '진짜 발판을 찾아라!': 'Find the real platforms!', '배신!': 'Betrayal!', '가짜였다!': 'It was fake!', '앗!': 'Oops!', '퍼펙트!': 'Perfect!',
    '완벽하게 건넜다!': 'Crossed perfectly!', '건넜다!': 'Crossed!', '퍼펙트 착륙!': 'Perfect landing!', '착륙!': 'Landed!', '착지 부스터!': 'Landing boost!',
    '추락!': 'Fell!', '쾅!': 'Bam!', '보호막!': 'Shield!', '퍽!': 'Thwack!', '쿵!': 'Thud!', '와장창!': 'Crash!', '콰앙!': 'Kaboom!', '찌릿!': 'Zap!',
    '캥펀치!!': 'Kang-punch!!', '철썩!': 'Splash!', '납작!!': 'Squash!!', '휙!!': 'Whoosh!!', '왼쪽': 'Left', '오른쪽': 'Right', ' 급커브': ' sharp turn', '왼쪽 급커브': 'Sharp left', '오른쪽 급커브': 'Sharp right',
    '밀어냈다!': 'Pushed!', '날려버렸다!': 'Sent flying!', '뛰어넘기!': 'Leapfrog!', '아슬아슬 +니트로': 'Close call +nitro', '추월!': 'Overtake!',
    '마지막 바퀴!': 'Final lap!', '<b>순서를 외워라</b><div>': '<b>Memorize the order</b><div>', '순서를 외워라': 'Memorize the order',
    '소리 켜기': 'Sound on', '소리 끄기': 'Sound off', '소리': 'Sound',
    // 결과
    '다시 도전': 'Try again', '달린 거리': 'Distance', '가장 멀리': 'Furthest', '번째 도전': 'Attempt', '다른 코스로': 'Another course', '다시 달리기': 'Race again',
    '새 차 잠금 해제: ': 'New car unlocked: ', '새 코스가 열렸어요: ': 'New course unlocked: ', '우승!': 'You won!',
    '캥푸 기록은 반칙이라 최고 기록과 랭킹에 넣지 않아요.': "Kangpu is cheating, so its times don't count for best times or rankings.",
    '이 코스의 첫 기록이에요.': 'Your first time on this course.', '기록': 'Time', '최고 km/h': 'Top km/h', '남긴 시간': 'Time left', '다음: ': 'Next: ',
    '다음 코스': 'Next course', '이전 코스': 'Previous course', '랭킹 보기': 'View rankings', '처음으로': 'Main menu',
    // 파츠
    '엔진': 'Engine', '타이어': 'Tires', '니트로': 'Nitro', '날개': 'Wing',
    '노을 점화기': 'Sunset Igniter', '아슬아슬 추월': 'Close overtakes',
    '첫눈 크랭크': 'First Snow Crank', '벽 충돌': 'Wall hits',
    '빗길 배수 타이어': 'Rain Drain Tires', '드리프트한 시간': 'Drift time', '드리프트가 더 크게 꺾이고 웅덩이에서 덜 미끄러져요': 'Drifts turn harder and slip less in puddles', '가속이 조금 느려져요': 'Acceleration drops a little',
    '오로라 날개': 'Aurora Wing', '하늘에 떠 있는 시간': 'Air time',
    '솔잎 타이어': 'Pine Needle Tires', '울트라 부스터': 'Ultra boosts',
    '네온 인버터': 'Neon Inverter', '드리프트 부스터': 'Drift boosts', '드리프트 부스터가 더 오래 가요': 'Drift boosts last longer',
    '눈사태 분사구': 'Avalanche Jet', '완주 시간': 'Finish time',
    '얼음 송곳 타이어': 'Ice Spike Tires', '벽 충돌과 추락': 'Wall hits and falls',
    '마그마 엔진': 'Magma Engine', '장애물에 맞은 횟수': 'Obstacle hits',
    '고래 숨구멍': 'Whale Blowhole', '하늘의 링': 'Sky rings', '니트로가 폭발하듯 밀어줘요': 'Nitro kicks in like an explosion',
    '바람개비': 'Pinwheel', '징검다리 완벽하게 건너기': 'Perfect stepping-stone crossings',
    '캥푸 스프링': 'Kangpu Spring', '탈출할 때까지 추락': 'Falls before escaping',
    '고래 꼬리': 'Whale Tail', '남기고 탈출한 시간': 'Time left at escape', '니트로가 오래 가요': 'Nitro lasts longer',
    '고양이 귀': 'Cat Ears',
    '버그 난 엔진': 'Buggy Engine', '버그 조각 줍기': 'Bug shards collected', '니트로가 조금 빨리 닳아요': 'Nitro drains a little faster',
    '드리프트로 니트로가 더 빨리 차고, 니트로가 세게 오래 밀어줘요': 'Drifting fills nitro faster, and nitro pushes harder for longer', '니트로 최고 속도가 아주 조금 내려가요': 'Nitro top speed drops very slightly',
    '가속이 크게 빨라져요': 'Much faster acceleration', '최고 속도가 아주 조금 내려가요': 'Top speed drops very slightly', '드리프트 부스터가 더 빨리 모이고 니트로도 더 차요': 'Drift boosts charge faster, and drifting fills more nitro',
    '드리프트가 아주 조금 덜 꺾여요': 'Drifts turn very slightly less', '드리프트 부스터가 더 오래 가요. 가속과 최고 속도도 올라가요': 'Drift boosts last longer. Acceleration and top speed go up too', '니트로 최고 속도와 미는 힘이 올라가요': 'Nitro gets faster and pushes harder',
    '급커브에서 속도를 덜 잃고 드리프트가 더 꺾여요': 'Lose less speed in sharp turns, and drifts turn harder', '최고 속도가 크게 올라가요': 'Much higher top speed', '니트로를 채운 채로 출발하고, 니트로가 더 세게 밀어줘요. 최고 속도도 조금 올라가요': 'Start with nitro filled, and nitro pushes harder. Top speed goes up a little too',
    '니트로가 아주 조금 천천히 차요': 'Nitro fills very slightly slower', '추락해도 훨씬 빨리 돌아와요. 최고 속도와 가속도 올라가요': 'Recover much faster after falling. Top speed and acceleration go up too',
    '조금 가벼워져서 몸싸움에 약해요': 'A little lighter, so weaker in bumps', '장애물을 막아 주는 보호막이 생겨요. 드리프트와 니트로 힘도 좋아져요': 'Get shields that block obstacles. Drifts and nitro push get better too',
    '달리다 보면 가끔 저절로 부스터가 터져요. 최고 속도와 가속도 올라가요': 'Sometimes boosts fire on their own. Top speed and acceleration go up too', '니트로가 아주 조금 빨리 닳아요': 'Nitro drains very slightly faster',
    '공중에서 방향을 훨씬 잘 바꿔요. 니트로도 오래 가요': 'Much better steering in the air. Nitro lasts longer too',
    '출발할 때 니트로 가득': 'Starts with full nitro', '웅덩이에 강함': 'Puddle grip',
    '일반 파츠가 훨씬 세졌어요': 'Regular parts are much stronger', '맵 도전으로 얻는 파츠 15개의 효과가 커지고 단점은 절반으로 줄었어요.': 'The 15 parts you earn from map challenges now do more, and their downsides are cut in half.', '★★★ 파츠를 네 개 끼우면 유니크 파츠 네 개의 절반쯤 세져요.': 'Four ★★★ parts give about half the boost of all four unique parts.', '이미 얻은 파츠와 별은 그대로예요.': 'Parts and stars you already earned stay as they are.',
    '보호막이나 출발 니트로처럼 막대에 안 나오는 효과는 능력치 아래에 글로 보여요.': 'Effects the bars cannot show, like shields or starting nitro, are now listed under the stats.',
    '도전 실패': 'Challenge failed', '달성!': 'Done!', '파츠 강화': 'Part upgraded', '새 파츠': 'New part', ' ★★★ 완성! ': ' ★★★ complete! ', '도전 ': 'Challenge ',
    '비어 있음': 'Empty', '미획득': 'Not earned', '</b> 혼자 완주: ': '</b> solo finish: ', ' 혼자 완주: ': ' solo finish: ', '빼기': 'Remove', '끼우기': 'Equip',
    '이 맵으로 가기': 'Go to this map', '도전하러 가기': 'Go take the challenge', '파츠': 'Parts', '순정': 'Stock', '저장': 'Save', '닫기': 'Close',
    // 랭킹
    '이름 없음': 'No name', '랭킹을 불러오는 중이에요.': 'Loading rankings.', '전체 랭킹은 아직 준비 중이에요. 기록은 이 기기에 저장돼요.': 'Global rankings are not ready yet. Times are saved on this device.',
    '레이서': 'Racer', '손님': 'Guest',
    '이 기기의 기록은 운영 정책에 따라 랭킹에 올릴 수 없어요.': "Times from this device can't be posted to the rankings under our rules.",
    '기록이 아주 빨라서 확인하고 있어요. 확인되면 랭킹에 올라가요.': "That time is unusually fast, so we're reviewing it. It goes on the rankings once checked.",
    '이 이름은 쓸 수 없어요. 다른 이름을 정해주세요.': "That name isn't allowed. Please pick another one.",
    '이 기기는 운영 정책에 따라 팀전에 들어갈 수 없어요.': "This device can't join team races under our rules.",
    '욕설이나 광고가 들어 있어 보내지 않았어요.': 'Not sent: it had swearing or an ad in it.',
    '이 이름은 쓸 수 없어서 손님으로 보여요. 다른 이름을 정해주세요.': "That name isn't allowed, so you show up as Guest. Please pick another one.",
    '랭킹 서버에 연결하지 못했어요. 잠시 뒤 다시 열어주세요.': "Couldn't reach the ranking server. Try again in a moment.",
    '여기서는 랭킹에 연결할 수 없어요. Claude에 로그인한 상태로 열면 보여요.': "Rankings aren't available here. Open it while signed in to Claude to see them.",
    '아직 기록이 없어요. 첫 기록의 주인공이 되어보세요.': 'No times yet. Be the first!', '내 순위 ': 'My rank ', '내 기록 ': 'My time ', ', 아직 랭킹에 없어요': ', not ranked yet',
    '이 코스를 완주하면 기록이 올라가요': 'Finish this course to post a time', '기록을 이 기기에 저장했어요.': 'Time saved on this device.',
    '랭킹에 연결되지 않아 이 기기에만 저장했어요.': "Couldn't reach rankings, so it's saved on this device only.", '랭킹에 연결하는 중이에요.': 'Connecting to rankings.',
    '보기 권한이라 랭킹에 올릴 수 없어요. 만든 사람에게 편집 권한을 받으면 올라가요.': "You have view access, so you can't post times. Ask the creator for edit access.",
    '전체 랭킹 ': 'Global rank ', '랭킹에 올리는 중이에요.': 'Posting your time.', '이름을 정하면 랭킹에 올라가요.': 'Pick a name to join the rankings.',
    '랭킹': 'Rankings', '올리기': 'Post', '랭킹에 표시할 이름': 'Name shown in rankings', '코스별 랭킹': 'Rankings by course',
    // 팀전
    '그런 방이 없어요. 코드를 다시 확인해 주세요.': "That room doesn't exist. Check the code.", '방이 꽉 찼어요. 최대 8명까지 들어갈 수 있어요.': 'The room is full. Up to 8 players.',
    '방장이 내보내서 이 방에는 다시 들어갈 수 없어요.': "The host removed you, so you can't rejoin this room.", '다른 창에서 같은 방에 들어가서 여기는 나왔어요.': 'You joined this room in another window, so you left here.',
    '두 팀에 한 명씩은 있어야 시작할 수 있어요.': 'Each team needs at least one player to start.', '두 명 이상 있어야 시작할 수 있어요.': 'You need at least two players to start.', '아직 준비하지 않은 사람이 있어요.': "Someone isn't ready yet.",
    '연결이 끊긴 사람이 있어요. 기다리거나 내보내 주세요.': 'Someone disconnected. Wait or remove them.', '연결이 끊겨서 방에서 나왔어요.': 'Disconnected, so you left the room.',
    '서버에 연결하지 못했어요. 잠시 뒤 다시 해주세요.': "Couldn't reach the server. Try again in a moment.", '다시 연결하는 중이에요.': 'Reconnecting.',
    'ㅋㅋㅋㅋㅋ': 'lol', '준비해!': 'Get ready!', '한 판 더!': 'One more!', '잘한다!': 'Nice!', '캥푸 반칙 ㅋㅋ': 'Kangpu is cheating lol', 'ㅠㅠㅠ': 'T_T',
    '다시 연결되면 보낼 수 있어요.': 'You can send once reconnected.', '방을 만드는 중이에요.': 'Creating the room.', '방에 들어가는 중이에요.': 'Joining the room.',
    '방 코드가 겹쳤어요. 한 번 더 눌러주세요.': 'That room code was taken. Tap once more.', '방에서 나왔어요.': 'You left the room.', '조금만 천천히 보내주세요.': 'Please send a little slower.',
    ' 1등 통과!': ' finished 1st!', '곧 출발해요': 'Starting soon', ' 팀!': ' team!', '마감!': 'Closed!', '연결 끊김': 'Disconnected', '방장': 'Host', '준비': 'Ready',
    '경기 중': 'Racing', '대기': 'Waiting', '내보내기': 'Remove', '정말요?': 'Sure?', ' 내보내기': ' remove', '완주!': 'Finished!', '친구와 대결': 'Race friends',
    '방 ': 'Room ', '팀전': 'Team race', '크레딧 ': 'Credits ', '팀전 서버를 준비하고 있어요. 조금만 기다려 주세요!': 'Getting the team race server ready. Hang on!',
    '내 이름': 'My name', '이름부터 정해주세요.': 'Pick a name first.', '방 코드 5자리': '5-letter room code', '방 코드': 'Room code', '들어가기': 'Enter',
    '코드는 영어와 숫자 5자리예요.': 'The code is 5 letters and numbers.', '새 방 만들기': 'Create new room', '방 만들기': 'Create room', '초대받은 방 들어가기': 'Join invited room',
    '2명부터 8명까지 실제 사람끼리 겨뤄요. 방장이 팀전과 개인전을 골라요. 끝까지 달리면 크레딧을 받아요.': '2 to 8 real players race. The host picks team or solo. Finish to earn credits.',
    '연결하는 중이에요.': 'Connecting.', ' 팀 ': ' team ', '아직 아무도 없어요': 'Nobody here yet', '초대하기': 'Invite',
    '님이 팀전에 초대했어요! 방 코드 ': ' invited you to a team race! Room code ', '님이 개인전에 초대했어요! 방 코드 ': ' invited you to a solo race! Room code ', '초대 링크를 복사했어요.': 'Invite link copied.', '이 코드를 알려주세요: ': 'Share this code: ',
    '파츠 ': 'Parts ', '파츠 켬': 'Parts on', '파츠 끔': 'Parts off', '차 바꾸기': 'Change car', '팀 바꾸기': 'Switch team', '경기 중이에요': 'Race in progress',
    '시작!': 'Start!', '친구를 초대하세요': 'Invite friends', '모두 준비하면 시작': 'Starts when all are ready', '준비 취소': 'Cancel ready', '준비!': 'Ready!',
    '다른 사람들이 들어오길 기다리는 중이에요.': 'Waiting for others to join.', '무승부': 'Draw', '우리 팀 승리!': 'Your team wins!', '아쉽게 졌어요': 'So close. You lost',
    ' 팀 승리!': ' team wins!', ' 팀': ' team', '팀원 점수의 평균으로 겨뤄요': "Teams are scored by their players' average", '개인전': 'Solo', '경기 방식': 'Race mode', '개인전 ': 'Solo ', '개인전! 1등을 노려요': 'Solo race! Go for 1st',
    '개인전은 순위대로 크레딧을 받아요': 'In solo races, credits go by finishing place', ' 1등!': ' wins!', '크레딧': 'Credits',
    '완주하면 크레딧을 받아요': 'Finish to earn credits', '차고에서 캥푸를 열 수 있어요!': 'You can unlock Kangpu in the garage!', '대기실로': 'Back to lobby', '미완주': 'DNF',
    '채팅': 'Chat', '나가기': 'Leave', '메시지 보내기': 'Send a message', '메시지': 'Message', '채팅 닫기': 'Close chat', '보내기': 'Send',
    // 소식
    '지름길이 생겼어요': 'Shortcuts are here', '거인의 방과 고장 난 게임 세상에 지름길이 두 개씩 생겼어요. 좁고 위험한 대신 훨씬 빨라요.': "Giant's Room and Broken Game World each got two shortcuts. Narrow and risky, but much faster.",
    '라이벌도 가끔 지름길로 가요. 방심하지 마세요.': "Rivals take shortcuts sometimes too. Stay alert.", '표지판이 없는 지름길도 하나 있어요. 수상한 벽을 잘 보세요.': "One shortcut has no sign. Watch for suspicious walls.",
    '고장 난 게임 세상 새 단장': 'Broken Game World makeover', '정신없던 배경과 장애물을 확 줄였어요. 이제 구간마다 볼거리가 하나씩이에요.': 'We cut back the busy background and obstacles. Now each section has one highlight.',
    '▶▶ 레인을 밟으면 빨라지고 ◀◀ 레인을 밟으면 느려져요.': '▶▶ lanes speed you up and ◀◀ lanes slow you down.', '거인의 방 새 단장': "Giant's Room makeover",
    '휴지심 터널과 자 다리가 지름길로 바뀌었어요.': 'The toilet-roll tunnel and ruler bridge became shortcuts.', '로봇 청소기가 퇴근하고 커다란 선풍기가 출근했어요.': 'The robot vacuum clocked out and a giant fan clocked in.',
    '고친 점': 'Fixes', '가로 화면에서 파츠 목록이 안 움직이고 아래 버튼이 잘리던 문제를 고쳤어요. 이제 엔진, 타이어, 니트로, 날개가 탭으로 나뉘어요.': "Fixed the parts list not scrolling and bottom buttons getting cut off in landscape. Engine, tires, nitro and wing now have their own tabs.",
    '목록을 민 다음 첫 터치가 안 먹던 문제와, 차고에서 닫기 버튼이 가려지던 문제도 고쳤어요.': 'Also fixed the first tap after scrolling being ignored, and the garage close button being hidden.',
    '두 맵은 길이 새로 바뀌어서 랭킹도 처음부터 다시 시작해요. 얻은 파츠는 그대로예요.': 'Both maps have new roads, so their rankings start over. Parts you earned stay.',
    '새 맵 두 개, 파츠, 내 차고': 'Two new maps, parts, my garage', "새 맵: 거인의 방": "New map: Giant's Room",
    '장난감만큼 작아져서 방 안을 달려요. 길이 넓어서 누구나 달릴 만해요.': 'Shrink to toy size and race around a room. The road is wide, so anyone can drive it.',
    '피아노 건반 위를 지나면 노래가 나오고, 토스터가 침대까지 쏘아 올려요.': 'Drive over the piano keys to play a tune, and the toaster launches you onto the bed.',
    '고양이는 웬만하면 깨우지 마세요.': 'Try not to wake the cat.', '새 맵: 고장 난 게임 세상': 'New map: Broken Game World',
    '길이 늦게 뜨고, 중력이 고장 났어요. 저희 잘못 아니에요.': "The road loads late and gravity is broken. Not our fault.", '맵 밖으로 떨어져도 당황하지 마세요.': "Don't panic if you fall off the map.",
    '맵마다 전용 파츠가 하나씩 생겼어요. 도전을 깨면 얻고, 더 어려운 도전을 깨면 ★★★까지 강해져요.': 'Each map now has its own part. Beat its challenge to earn it, and harder ones to upgrade it up to ★★★.',
    '엔진, 타이어, 니트로, 날개에 하나씩 끼워요. 장점과 단점이 있으니 맵에 맞게 골라보세요.': 'Equip one each for engine, tires, nitro and wing. Each has pros and cons, so pick for the map.',
    '끼운 파츠는 차 겉모습에도 보여요.': 'Equipped parts show on your car.', '랭킹과 팀전': 'Rankings and team races',
    '랭킹이 순정과 파츠로 나뉘었어요. 지금까지의 기록은 순정 랭킹에 그대로 있어요.': 'Rankings are now split into stock and parts. Your earlier times stay in the stock rankings.',
    '팀전은 방장이 파츠 성능을 켜고 끌 수 있어요. 꺼도 겉모습은 보여요.': 'In team races the host can turn part effects on or off. Their looks stay either way.',
    '내 차고': 'My garage', '진행 상황이 서버에 자동으로 저장돼요. 가입은 필요 없어요.': 'Progress saves to the server automatically. No sign-up needed.',
    '이어하기 코드를 만들면 다른 폰이나 PC에서도 내 차로 달릴 수 있어요.': 'Make a continue code to race your cars on another phone or PC.',
    '하늘고래 EXTREME이 열렸어요. 고래한테 먹히기 전에 탈출하세요.': 'Sky Whale EXTREME is open. Escape before the whale eats you.',
    '폭주 놀이공원과 하늘고래 EXTREME은 각자 일반 맵에서 1등을 하면 열려요.': 'Runaway Theme Park and Sky Whale EXTREME each unlock when you win 1st on the normal map.',
    '노을 눈길, 새벽 첫눈, 한밤 빗길에서 추월할 차들이 안 보이던 문제를 고쳤어요.': 'Fixed cars to overtake not showing on Sunset Snow Road, Dawn First Snow and Midnight Rain.',
    '화면이 번쩍이는 효과를 크게 줄였어요.': 'Greatly reduced screen flashing.', '드리프트 소리를 새로 만들었어요.': 'New drift sounds.',
    '팀전, 캥푸, 그리고 EXTREME': 'Team races, Kangpu and EXTREME', '방을 만들어 친구를 초대하고 두 팀으로 겨뤄요. 방 채팅도 돼요.': 'Create a room, invite friends and race in two teams. Room chat included.',
    '팀전을 끝까지 달리면 크레딧을 받아요.': 'Finish a team race to earn credits.', '주머니에 새끼를 태운 캥거루 차가 나왔어요. 크레딧 3,000으로 열 수 있어요.': 'A kangaroo car with a joey in its pouch is here. Unlock it for 3,000 credits.',
    '새 코스': 'New courses', '불타는 협곡, 하늘고래, 폭주 놀이공원이 열렸어요.': 'Burning Canyon, Sky Whale and Runaway Theme Park are open.',
    '폭주 놀이공원 EXTREME이 열렸어요. 시간 안에 못 나오면 캥푸가 데리러 가요.': "Runaway Theme Park EXTREME is open. If you don't get out in time, Kangpu comes for you.",
    '아름드리 숲이 끝없이 높아졌어요': 'Greatwood Forest now climbs forever', '나무줄기를 뱅글뱅글 감으며 구름 위까지 올라가요. 나무를 옮겨 탈 때마다 도는 방향이 바뀌어요.': 'Spiral up the trunks until you are above the clouds. The turning direction flips every time you switch trees.',
    '두 바퀴에서 한 바퀴로 바뀌고 길이는 10km로 길어졌어요. 출발은 숲 바닥, 결승은 꼭대기 꽃 옆이에요.': 'It is now a single 10 km run instead of two laps. You start on the forest floor and finish beside the flower at the very top.',
    '오를수록 길이 좁아져요. 꼭대기 근처는 처음의 절반도 안 돼요.': 'The higher you go, the narrower the road. Near the top it is less than half as wide as at the start.', '나무 속 S자 굴, 회오리, 가지를 휘감는 길이 새로 생겼어요.': 'New: an S-shaped tunnel inside a trunk, a whirlwind, and a road that coils around a branch.',
    '오르막과 내리막': 'Uphill and downhill', '이 맵에서는 오르막에서 조금 느려지고 내리막에서 빨라져요. 라이벌도 똑같아요.': 'On this map you slow down a little going uphill and speed up going downhill. So do your rivals.',
    '길이 완전히 바뀌어서 이 맵의 랭킹은 새로 시작해요.': 'The road is completely different, so the ranking for this map starts over.',
    '새 맵': 'New map', '새 맵: 아름드리 숲': 'New map: Greatwood Forest', '거대한 나무 세 그루를 빙글빙글 감고 꼭대기까지 올라가요. 나무 막대기 길, 굵은 가지, 커다란 잎사귀 위를 달려요.': 'Wind your way up three giant trees to the very top, over log paths, thick branches and huge leaves.',
    '길이 넓어졌다 좁아졌다 하고, 울타리는 하나도 없어요. 노란 표지판이 보이면 곧 길이 좁아져요.': 'The road keeps widening and narrowing, and there are no fences at all. A yellow sign means it is about to get narrow.',
    '꼭대기 잎사귀에서 튕겨 오르면 링을 지나며 땅까지 날아 내려가요.': 'Bounce off the top leaf and fly down through the rings to the ground.', '보라 별 다음 단계인 초록 별 맵이에요.': 'It is our first green-star map, one step beyond purple.',
    '오픈': 'Launch', 'Pocket Rush가 문을 열었어요': 'Pocket Rush is open', '새 이름 Pocket Rush': 'Our new name: Pocket Rush', '새 주소 pocketrush.app': 'New address: pocketrush.app', '예전 주소의 계정으로 바꿀까요? 기록은 합쳐지지만, 이 주소에서 새로 시작한 계정의 크레딧은 옮겨지지 않아요.': 'Switch to your account from the old address? Your records are merged, but credits from the new account you started here will not carry over.', '가져온 기록을 불러올 수 없었어요. 예전 주소의 복구 코드를 아래에 넣어 주세요.': 'We could not load the records you brought over. Please enter the recovery code from the old address below.', '서버에 연결하지 못해 예전 기록을 아직 못 불러왔어요. 인터넷을 확인하고 게임을 다시 열어 주세요.': 'We could not reach the server, so your old records are not loaded yet. Check your connection and open the game again.', '예전 주소의 복구 코드를 찾지 못했어요. 코드를 확인하고 불러오기를 눌러 주세요.': 'We could not find that recovery code from the old address. Check the code and tap Load.', '예전 기록을 불러오지 못했어요. 인터넷을 확인하고 아래 불러오기를 다시 눌러 주세요.': 'We could not load your old records. Check your connection and tap Load below again.', '주소': 'Address', '게임 주소가 pocketrush.app으로 바뀌었어요.': 'The game now lives at pocketrush.app.', '예전 주소로 들어와도 새 주소로 넘어가고, 크레딧과 차, 파츠, 기록도 함께 옮겨져요.': 'The old address sends you to the new one, and your credits, karts, parts and records come along.', '앱': 'App', '전에 홈 화면에 설치한 앱은 새 주소에서 다시 설치해 주세요. 예전 아이콘은 지워도 돼요.': 'If you installed the app on your home screen before, please install it again from the new address. You can remove the old icon.', '게임 주소가 바뀌었나요?': 'Did the game address change?', '네, 이제 pocketrush.app이에요. 예전 주소로 들어와도 새 주소로 넘어가고 크레딧과 차, 기록도 함께 옮겨져요. 전에 설치한 앱이 있으면 지우고 새 주소에서 다시 설치해 주세요.': 'Yes, it is now pocketrush.app. The old address sends you to the new one, and your credits, karts and records come along. If you installed the app before, remove it and install it again from the new address.', '게임 주소가 바뀌었어요. 기록을 가지고 새 주소로 옮기는 중이에요.': 'The game has a new address. Moving you there with your progress.', '예전 주소에 있던 크레딧과 차, 기록을 옮겨 왔어요. 전에 홈 화면에 설치한 앱은 지우고, 여기서 다시 설치해 주세요.': 'Your credits, karts and records from the old address are here. If you installed the app before, remove it and install it again from here.', '이름': 'Name', '게임 이름이 Pocket Rush로 바뀌었어요. 이제 눈길 말고도 여러 곳을 달리거든요.': 'The game is now called Pocket Rush, because the races now go far beyond snowy roads.', '크레딧, 차, 파츠, 기록, 복구 코드는 모두 그대로예요.': 'Your credits, karts, parts, records and recovery code all stay the same.', '이미 설치한 앱은 아이콘 이름이 조금 늦게 바뀔 수 있어요.': 'If you already installed the app, its icon name may take a little while to update.', '시작': 'Start', '코스 8곳, 라이벌 7대, 드리프트 부스터 3단계로 출발했어요.': 'Launched with 8 courses, 7 rivals and 3-stage drift boosts.',
    '전체 랭킹이 열렸어요. 이름을 정하면 기록이 올라가요.': 'Global rankings are open. Pick a name to post your times.', '업데이트': 'Updates', '업데이트 소식': 'Updates',
    '</time></summary><p class="gm"><i>GM</i>캥푸 운영자</p>': '</time></summary><p class="gm"><i>GM</i>Kangpu, operator</p>', '캥푸 운영자': 'Kangpu, operator',
    // 내 차고 저장
    '이름 없는 레이서': 'Nameless racer', '서버에 자동으로 저장되고 있어요.': 'Saving to the server automatically.', '서버에 연결하는 중이에요.': 'Connecting to the server.',
    '지금은 이 기기에만 저장돼요.': 'For now, saved on this device only.', '아직 만들지 않았어요': 'Not made yet', '코드 복사': 'Copy code', '복구 코드 만들기': 'Make recovery code', '만드는 중이에요': 'Making it',
    '만드는 중이에요.': 'Making it.', '코드를 만들었어요. 캡처하거나 적어두세요.': 'Code made. Screenshot it or write it down.', '만들지 못했어요. 잠시 뒤 다시 해주세요.': "Couldn't make it. Try again in a moment.",
    '복사했어요. 다른 기기에서 이 창을 열고 붙여넣으세요.': 'Copied. Open this window on another device and paste it.', '복사가 안 되면 화면을 캡처해 두세요.': "If copying doesn't work, take a screenshot.",
    '차고를 불러오는 중이에요.': 'Loading your garage.', '불러왔어요! 이 기기에 있던 기록도 합쳤어요.': 'Loaded! Times from this device were merged in.',
    '너무 자주 눌렀어요. 1분 뒤에 다시 해주세요.': 'Too many tries. Try again in a minute.', '그런 코드가 없어요. 12자리를 다시 확인해 주세요.': "That code doesn't exist. Check all 12 characters.",
    '불러오지 못했어요. 잠시 뒤 다시 해주세요.': "Couldn't load it. Try again in a moment.", '불러오기': 'Load', '새 코드로 바꾸기': 'Get a new code',
    '복구 코드': 'Recovery code', '브라우저 데이터를 지우거나 기기를 바꿔도, 이 코드를 넣으면 크레딧과 차, 파츠가 그대로 돌아와요.': 'If you clear your browser data or switch devices, enter this code to get your credits, cars and parts back.',
    '코드를 잃어버리면 되찾을 수 없어요. 꼭 적어 두거나 캡처해 두세요. 코드를 아는 사람은 누구나 열 수 있으니 남에게 보여주지 마세요.': "A lost code can't be recovered. Write it down or take a screenshot. Anyone with the code can open your garage, so don't show it to others.",
    '복구 코드 12자리': '12-character recovery code', '내 차고 저장과 복구 코드': 'My garage: save and recovery code',
    '여러 번 틀려서 잠시 막혔어요. 한 시간쯤 뒤에 다시 해 주세요.': 'Too many wrong codes. Try again in about an hour.',
    '예전 기록 중 믿기 어려운 크레딧과 파츠 일부는 옮기지 않았어요.': "Some older credits and parts that couldn't be verified were not carried over.",
    // 서버 크레딧
    '크레딧 (오늘 대결로 받을 수 있는 크레딧을 다 받았어요)': "credits (you've reached today's race credit limit)", '크레딧 (서버에 연결되지 않아 받지 못했어요)': "credits (not received: couldn't reach the server)",
    '받는 중이에요.': 'Claiming.', '이 기기는 운영 정책에 따라 크레딧을 받을 수 없어요.': "This device can't earn credits under our rules.", '서버에 연결되지 않아 받지 못했어요. 잠시 뒤 다시 눌러 주세요.': "Couldn't reach the server. Tap again in a moment.",
    '오늘 받을 수 있는 미션 크레딧은 이미 다 받았어요.': "You've already claimed today's mission credits.", '오늘 보너스는 받을 수 없어요. 내일 다시 모아 주세요.': "Today's bonus isn't available. Try again tomorrow.",
    // 혼자 달리기 보상, 환영 선물, 토요일 선물, 계정 번호
    '계정 지우기': 'Delete account', '내 차고, 랭킹 기록, 크레딧, 복구 코드를 서버와 이 기기에서 모두 지워요. 지우면 되돌릴 수 없어요.': 'Deletes your garage, leaderboard records, credits and recovery code from the server and this device. This cannot be undone.',
    '계정과 기록 지우기': 'Delete account and data', '정말 지울까요? 한 번 더 누르면 지워져요': 'Are you sure? Tap again to delete', '지우는 중이에요.': 'Deleting…',
    '지우지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요.': 'Could not delete. Check your connection and try again.', '개인정보처리방침': 'Privacy policy',
    '환영 선물': 'Welcome gift', '환영 선물: 첫 완주를 축하해요!': 'Welcome gift: congrats on your first finish!', '서버에 연결되지 않아 혼자 달리기 크레딧을 받지 못했어요': "Couldn't reach the server, so no solo credits this time",
    // 테스터 감사 선물
    '테스터 감사 선물': 'Tester thank-you gift', '14일 완주 선물': '14-day bonus', '14일을 모두 채웠어요. 함께해 주셔서 고마워요!': "All 14 days done. Thank you for testing with us!", '테스트 기간이 끝났어요. 함께해 주셔서 고마워요!': 'The test has ended. Thank you for testing with us!',
    '오늘 선물은 받았어요. 내일(한국 시간 자정부터) 또 한 판 달려 주세요.': "You've got today's gift. Come back for another race tomorrow (from midnight, Korea time).", '오늘 한 판 완주하면 크레딧 200을 드려요. 혼자 달려도, 친구와 달려도 돼요.': 'Finish one race today for 200 credits. Solo or with friends, both count.',
    '14일을 모두 채우면 크레딧 1,000을 더 드려요. 하루 빠져도 이어서 세요.': 'Complete all 14 days for 1,000 more credits. Miss a day and you still pick up where you left off.',
    '코드를 확인하는 중이에요.': 'Checking your code.', '테스터로 등록했어요! 하루에 한 판 완주하면 감사 선물이 들어와요. 메뉴의 선물 버튼에서 확인하세요.': "You're in as a tester! Finish one race a day for your gift. See the gift button in the menu.",
    '지금은 테스터를 더 받지 않아요.': "We aren't taking more testers right now.", '테스터 자리가 다 찼어요.': 'All tester spots are taken.', '그런 코드가 없어요. 코드를 다시 확인해 주세요.': 'No such code. Please check it again.', '확인하지 못했어요. 잠시 뒤 다시 해주세요.': "Couldn't check the code. Please try again shortly.",
    '오늘 혼자 달리기 크레딧은 다 받았어요': "You've earned all of today's solo credits", '혼자 달리기 오늘 ': 'Solo today ', ' 크레딧: 토요일 선물을 받았어요!': ' credits: your Saturday gift is here!',
    '선물': 'Gifts', '오늘은 토요일! 오늘 들어온 분께 크레딧 100을 드렸어요.': "It's Saturday! Everyone who visits today gets 100 credits.", '매주 토요일(한국 시간)에 들어오면 크레딧 100을 선물로 드려요.': 'Visit any Saturday (Korea time) and get 100 credits as a gift.',
    '혼자 달리기도 완주할 때마다 크레딧 10을 받아요. 하루 200까지예요. 첫 완주에는 환영 선물 300도 한 번 드려요.': 'Every solo finish earns 10 credits, up to 200 a day. Your first finish also brings a one-time 300 credit welcome gift.',
    '계정 번호': 'Account number', '운영자에게 문의할 때 알려 주는 번호예요. 이 번호로는 내 차고를 열 수 없어요.': 'Share this number when you contact us. It cannot be used to open your garage.', '서버에 연결되면 보여요': 'Shown once connected to the server', '번호 복사': 'Copy number', '복사했어요': 'Copied', '복사가 안 되면 계정 번호를 드래그하거나 길게 눌러 복사하세요.': "If copying doesn't work, drag or press and hold the account number to copy it.",
    '이벤트': 'Event', '혼자 달려도 크레딧, 환영 선물, 토요일 선물': 'Solo credits, a welcome gift and Saturday gifts', '혼자 달리기 크레딧': 'Solo race credits',
    '이제 혼자 달리기도 완주할 때마다 크레딧 10을 받아요. 하루 200까지예요.': 'Solo races now earn 10 credits per finish, up to 200 a day.', '혼자만 달려도 첫날 썰매 택배를 살 수 있어요.': 'Even racing solo, you can buy the Sled Express on day one.',
    '처음 완주하면 환영 선물로 크레딧 300을 드려요. 계정마다 딱 한 번이에요.': 'Finish your first race and get 300 credits as a welcome gift. Once per account.', '이미 달려 본 분도 다음 완주 때 한 번 받아요.': 'Already raced before? You get it once on your next finish.',
    '토요일 선물': 'Saturday gift', '매주 토요일(한국 시간)에 들어오면 크레딧 100을 드려요. 메뉴의 선물 버튼에 빨간 점이 뜨면 열어 보세요.': 'Visit any Saturday (Korea time) for 100 credits. Open the gift button in the menu when it shows a red dot.',
    '내 차고에 계정 번호가 생겼어요. 운영자에게 문의할 때 이 번호를 알려 주세요. 복구 코드는 누구에게도 알려 주지 마세요.': 'Your garage now shows an account number. Share it when you contact us, but never share your recovery code with anyone.',
    '혼자 달리기를 완주하면 한 판에 10씩, 하루 200까지 받아요. 친구와 팀전이나 개인전을 끝까지 달리면 더 많이 받아요. 팀전은 이기면 20, 지면 8이고, 개인전은 1등 20부터 꼴찌 8까지 순위대로 받아요. 오늘의 미션을 깨거나 친구를 초대해도 받아요.': 'Finish a solo race for 10 credits, up to 200 a day. Team and solo races with friends pay more: 20 for a team win and 8 for a loss, and 20 down to 8 by place in solo races. Daily missions and invites also earn credits.',
    '환영 선물과 토요일 선물은 뭐예요?': 'What are the welcome gift and Saturday gift?', '처음 완주하면 계정마다 딱 한 번 환영 선물로 크레딧 300을 드려요. 그리고 매주 토요일(한국 시간)에 게임에 들어오면 크레딧 100을 선물로 드려요. 선물은 메뉴의 선물 버튼에서 확인할 수 있어요.': 'Your first finish brings a one-time 300 credit welcome gift per account. And every Saturday (Korea time), visiting the game gets you 100 credits. Check them under the gift button in the menu.',
    '운영자에게 문의할 때 무엇을 알려 줘야 해요?': 'What should I share when I contact you?', '메뉴의 사람 모양 버튼(내 차고)에 있는 계정 번호 16자리를 알려 주세요. 복구 코드는 운영자에게도 알려 주지 마세요.': 'Share the 16-character account number in My Garage (the person button in the menu). Never share your recovery code, not even with us.',
    '크레딧이 모자라요.': 'Not enough credits.', '운영 정책에 따라 살 수 없어요.': "You can't buy this under our rules.", '서버에 연결되지 않아 사지 못했어요. 잠시 뒤 다시 해 주세요.': "Couldn't reach the server, so nothing was bought. Try again in a moment.",
    '내 차고가 서버에 저장돼요': 'Your garage is saved on the server', '처음 들어오면 복구 코드가 자동으로 만들어져요. 메뉴의 사람 모양 버튼에서 확인하고 적어 두세요.': 'A recovery code is made for you automatically. Find it under the person button on the menu and write it down.',
    '브라우저 데이터를 지우거나 기기를 바꿔도 복구 코드만 넣으면 크레딧과 차, 파츠가 돌아와요.': 'Clear your browser data or switch devices, and your recovery code brings back your credits, cars and parts.',
    '크레딧은 이제 서버가 계산해요. 팀전과 개인전 크레딧은 하루 600까지 받을 수 있어요.': 'Credits are now counted by the server. You can earn up to 600 credits a day from team and solo races.',
    'Pocket Rush에서 한 판 붙자!': "Let's race in Pocket Rush!",
    // 메뉴와 설정
    '그래픽 자동': 'Graphics: auto', '그래픽 높음': 'Graphics: high', '그래픽 절약': 'Graphics: low', '가로 화면': 'Landscape', '세로 화면': 'Portrait',
    '전체 화면 끄기': 'Exit full screen', '전체 화면': 'Full screen', '잠겨 있음': 'Locked', '최고 ': 'Best ', '바퀴': 'laps', '출발하기': 'Start race',
    ' 달리러 가기': ': go race', '최고 속도': 'Top speed', '가속': 'Acceleration', '드리프트': 'Drift', '무게': 'Weight', '차 바꾸기 (': 'Change car (',
    '잠김: ': 'Locked: ', '이 차로 결정': 'Choose this car', '아직 잠겨 있어요': 'Still locked', ' (잠김)': ' (locked)', '뒤로': 'Back', '경기, 미션, 초대로 모아요': 'earn in races, missions, invites', ' (팀전, 개인전, 미션, 친구 초대로 모아요)': ' (earn in team and solo races, missions and invites)',
    // 휴대폰 니트로 톡 누르기 (2027.01.02)
    '달라진 차': 'Cars', '달라진 맵': 'Maps', '커브 안내': 'Turn hints', '드리프트가 약하던 차를 손보고 방해물을 줄였어요': "Better drifting for weak cars, fewer obstacles", '루돌프, 눈토끼, 북극곰, 블랙아이스, 혜성, 썰매 택배, 덜컹이의 드리프트가 한 칸씩 올랐어요.': "Rudolph, Snow Bunny, Polar Bear, Black Ice, Comet, Sled Express and Clunker each gained one point of drift.", '그래도 드리프트가 가장 약한 북극곰은 최고 속도, 덜컹이는 니트로도 한 칸 올랐어요.': "Polar Bear and Clunker still drift the least, so they also gained a point of top speed and nitro.", '콸콸이는 드리프트 특화 카트가 됐어요. 드리프트가 6에서 9로 올랐어요.': "Gusher is now a drift specialist. Its drift went from 6 to 9.", '한밤 빗길에서 만나는 일반 차가 절반으로 줄었어요. 노을 눈길과 새벽 첫눈도 조금 한산해졌어요.': "You meet half as much traffic on Midnight Rain. Sunset Snow Road and Dawn First Snow are a little quieter too.", '캥펀치는 수가 줄고 길 가운데까지 뻗지 않아요. 때리기 전에 맞을 자리에 노란 빗금이 차올라요.': "There are fewer Kang-punches and they no longer reach the middle of the road. Yellow stripes fill the spot before each punch lands.", '통나무, 화물, 눈덩이, 얼음 망치, 운석, 번개, 고양이 발도 조금씩 줄었어요.': "There are also fewer logs, cargo crates, snowballs, ice hammers, meteors, lightning bolts and cat paws.", '노을 눈길의 아슬아슬 추월 목표는 5, 10, 17번으로 낮췄어요.': "The close-pass goals on Sunset Snow Road are now 5, 10 and 17.", '급커브 안내는 노을 눈길에서만 나와요.': "Sharp-turn hints now only show on Sunset Snow Road.",
    '휴대폰에서 니트로를 톡 눌러 켜요': 'Tap to turn on nitro on phones', '조작': 'Controls', '휴대폰에서 니트로를 톡 누르면 계속 켜져 있어요. 이제 니트로를 켠 채로 드리프트할 수 있어요.': 'On phones, one tap keeps nitro on, so you can now drift with nitro running.',
    '한 번 더 누르거나 니트로가 다 닳으면 꺼져요. 길게 누르면 예전처럼 누르는 동안만 켜져요.': 'It turns off when you tap again or run out. Press and hold works as before: on only while you hold.', 'PC에서는 그대로예요.': 'Nothing changes on PC.',
    '휴대폰에서는 어떻게 조작해요?': 'How do I play on a phone?', '화면 왼쪽 아래를 누른 채 좌우로 밀어 방향을 바꾸고, 오른쪽 버튼으로 드리프트와 니트로를 써요. 니트로는 톡 누르면 계속 켜져 있어서, 켠 채로 드리프트를 누를 수 있어요. 한 번 더 누르면 꺼지고, 길게 누르면 누르는 동안만 켜져요.': 'Hold the bottom-left of the screen and slide left or right to steer. Use the buttons on the right to drift and fire nitro. One tap keeps nitro on, so you can drift with it running. Tap again to turn it off, or press and hold to use it only while you hold.',
    // 드리프트·유니크 파츠·차고 능력치 (2027.01.02)
    '드리프트와 유니크 파츠가 좋아졌어요': 'Better drifts and unique parts', '모든 차의 드리프트가 더 잘 꺾여요. 니트로를 켠 채로 도는 코너에서 차이가 가장 커요.': 'Every car turns harder when drifting. You will feel it most in corners with nitro on.', '차마다의 드리프트 차이는 그대로예요.': 'The differences between cars stay the same.',
    '네 개를 모두 끼우면 보통 차도 캥푸와 엇비슷해져요.': 'With all four equipped, an ordinary car gets close to Kangpu.', '다이아 스파이크는 드리프트가 더 꺾이고, 혜성 분사구는 니트로가 오래가고, 눈의 여왕 왕관은 속도와 가속도 조금 올려 줘요.': 'Diamond Spikes drift harder, Comet Thruster makes nitro last longer, and Snow Queen\'s Crown adds a little speed and acceleration.',
    '파츠로 오른 능력치는 금색, 내려간 능력치는 빨간색으로 보여요.': 'Stats raised by parts show in gold, lowered ones in red.', '추락했다 돌아온 뒤 또 떨어지면 맵 밖을 계속 떠다니던 문제를 고쳤어요.': 'Fixed floating outside the track forever when you fell again after a fall.',
    '▲▼는 끼운 파츠 효과예요. 친구와 대결에서는 방장이 파츠를 켜야 붙어요.': '▲▼ show your parts. In friend races they only count when the host turns parts on.', '▲▼는 끼운 파츠 효과예요.': '▲▼ show your parts.', '이 방은 파츠가 꺼져 있어서 기본 능력치로 달려요.': 'Parts are off in this room, so you race with base stats.',
    "오로라 코어": "Aurora Core", "최고 속도와 가속이 함께 올라가요": "Raises top speed and acceleration", "단점이 없어요": "No downside", "다이아 스파이크": "Diamond Spikes", "드리프트가 잘 꺾이고 부스터가 빨리 모여요. 급커브와 웅덩이에서도 속도를 지켜요": "Drifts turn harder and boosts charge faster. You keep speed in hairpins and puddles", "혜성 분사구": "Comet Thruster", "니트로가 빨리 차고 오래가요. 니트로 최고 속도와 미는 힘도 올라가요": "Nitro fills faster and lasts longer. Nitro top speed and push go up too", "눈의 여왕 왕관": "Snow Queen's Crown", "최고 속도와 가속이 조금 오르고 추락해도 금방 돌아와요. 공중에서 잘 꺾이고 보호막 2개가 생겨요": "A little more top speed and acceleration, fast recovery from falls, better air steering, and 2 shields", "유니크 파츠": "Unique part", " 크레딧으로만 얻어요. 처음부터 ★★★이고 단점이 없어요.": " Only available for credits. Starts at ★★★ with no downside.", "개인전이 생겼어요": "Solo races are here", "주행": "Driving", "부스터 발판의 화살표가 거꾸로 그려져 있던 것을 달리는 방향으로 고쳤어요.": "The arrows on boost pads were drawn backwards. They now point the way you drive.", "모든 차의 드리프트가 조금 좋아졌어요. 차와 파츠마다의 차이는 그대로예요.": "Drifting is a little better on every car. The differences between cars and parts stay the same.", "친구와 대결 방에서 방장이 팀전과 개인전을 고를 수 있어요.": "In a Race friends room, the host can pick a team race or a solo race.", "개인전은 팀 없이 1등부터 꼴찌까지 순위를 가려요.": "Solo races have no teams. Everyone is ranked from 1st to last.", "순위대로 크레딧을 받아요. 1등은 20에 5를 더 받고, 꼴찌도 끝까지 달리면 8을 받아요. 사람이 많을수록 조금씩 더 받아요.": "Credits go by place. 1st gets 20 plus 5, and even last place gets 8 for finishing. Bigger rooms pay a little more.", "침대 이불 위가 울렁거려서 어지럽다는 이야기가 있어서 평평하게 폈어요.": "Some players said the wavy quilt on the bed made them dizzy, so we smoothed it flat.", "오늘의 미션, 친구 초대, 유니크 파츠": "Daily missions, friend invites, unique parts", "오늘의 미션": "Today's missions", "메뉴의 선물 버튼에 매일 미션 세 개가 생겨요. 깨고 받기를 누르면 크레딧을 받아요.": "The gift button on the menu has three new missions every day. Clear one and tap Claim to get credits.", "세 개를 모두 받으면 연속 기록이 늘고, 보너스가 7일째까지 커져요.": "Claim all three to grow your streak. The bonus keeps growing until day 7.", "친구 초대": "Invite friends", "선물 버튼 안의 초대 링크로 친구가 처음 들어와 한 판을 끝내면 나는 +150, 친구는 +100 크레딧을 받아요. 하루 5명까지예요.": "When a friend opens your invite link (inside the gift button) for the first time and finishes a race, you get +150 credits and they get +100. Up to 5 friends a day.", "크레딧을 많이 모아야 얻는 유니크 파츠 네 개가 생겼어요. 처음부터 ★★★이고 단점이 없어요.": "Four unique parts you can only get by saving up lots of credits. They start at ★★★ with no downside.", "가장 비싼 눈의 여왕 왕관은 크레딧 12,000이에요.": "The priciest, the Snow Queen's Crown, costs 12,000 credits.", "자주 묻는 질문": "FAQ", "메뉴의 물음표 버튼에서 저장, 크레딧, 파츠, 팀전에 대한 답을 볼 수 있어요.": "The question mark button on the menu answers questions about saving, credits, parts and team races.", "아무 코스나 3번 완주": "Finish any course 3 times", "드리프트 부스터 25번": "Get 25 drift boosts", "아슬아슬 추월 15번": "Make 15 near-miss passes", "혼자 달려서 1등 하기": "Win 1st in a solo race", "별 3개 이상 코스 완주": "Finish a 3-star or harder course", "팀전이나 개인전 한 판 완주": "Finish a team or solo race", " 크레딧: 초대한 친구가 첫 판을 끝냈어요!": " credits: a friend you invited finished their first race!", "초대 보너스 +100 크레딧을 받았어요!": "Invite bonus: you got +100 credits!", "미션 완료! 눌러서 크레딧을 받으세요": "Mission complete! Tap to claim your credits", "초대 링크를 복사했어요. 친구에게 보내 주세요.": "Invite link copied. Send it to a friend.", "연속 ": "Streak: ", "일째": " days", "받음": "Claimed", "받기": "Claim", "세 개 모두 받기": "Claim all three", "세 개를 모두 받으면 연속 기록이 하루씩 늘고, 보너스도 7일째까지 커져요. 미션은 매일 자정에 바뀌어요.": "Claim all three to add a day to your streak. The bonus grows until day 7. Missions change every midnight.", "친구가 내 초대 링크로 처음 들어와 한 판을 끝내면 나는 +150, 친구는 +100 크레딧을 받아요. 하루 5명까지예요.": "When a friend opens your invite link for the first time and finishes a race, you get +150 credits and they get +100. Up to 5 friends a day.", "여기서는 초대 보상이 꺼져 있어요. 링크 공유만 돼요.": "Invite rewards are off here. You can still share the link.", "초대한 친구를 불러오는 중이에요.": "Loading your invited friends.", "초대로 온 친구 ": "Friends who joined: ", "명 · 오늘 ": " · today ", "기록과 크레딧은 어디에 저장되나요?": "Where are my records and credits saved?", "가입 없이 처음 들어올 때 서버에 내 계정이 만들어지고, 크레딧과 산 차, 파츠가 서버에 저장돼요. 메뉴의 사람 모양 버튼(내 차고)에 있는 복구 코드를 적어 두면, 브라우저 데이터를 지워도 되찾을 수 있어요.": "An account is made on the server the first time you play, with no sign-up, and your credits, cars and parts are saved there. Write down the recovery code under the person button (My Garage) on the menu to get everything back even after clearing your browser data.", "다른 기기에서 이어서 하고 싶어요": "I want to continue on another device", "메뉴의 사람 모양 버튼(내 차고)에서 복구 코드를 복사하고, 다른 기기의 같은 창에 그 코드를 넣으세요. 두 기기의 기록은 좋은 쪽으로 합쳐져요.": "Copy your recovery code from the person button (My Garage) on the menu, then enter it in the same window on the other device. The better records from both devices are kept.",
    "복구 코드를 잃어버렸어요": "I lost my recovery code", "복구 코드는 서버도 알 수 없게 저장돼서 되찾아 드릴 수 없어요. 코드를 잃어버려도 지금 기기에서는 계속 이어서 할 수 있으니, 내 차고에서 새 코드로 바꾸고 다시 적어 두세요.": "Recovery codes are stored so that even the server can't read them, so we can't recover a lost one. You can keep playing on this device, so get a new code in My Garage and write it down again.", "크레딧은 어떻게 모아요?": "How do I earn credits?", "친구와 팀전이나 개인전을 끝까지 달리면 받아요. 팀전은 이기면 20, 지면 8이고, 개인전은 1등 20부터 꼴찌 8까지 순위대로 받아요. 1등은 5를 더 받고, 사람이 많을수록 조금씩 더 받아요. 오늘의 미션을 깨거나 친구를 초대해도 받아요.": "Finish a team or solo race with friends. Team races give 20 for a win and 8 for a loss. Solo races pay by place, from 20 for 1st down to 8 for last. 1st gets 5 extra, and bigger rooms pay a little more. Daily missions and friend invites give credits too.", "크레딧으로 무엇을 할 수 있나요?": "What can I do with credits?", "차고에서 크레딧 차 네 대(500~2,400)와 캥푸(3,000)를 열 수 있고, 크레딧으로만 얻는 유니크 파츠 네 개를 살 수 있어요.": "In the garage, unlock four credit cars (500 to 2,400) and Kangpu (3,000), and buy the four unique parts that are only sold for credits.", "친구 초대 보상은 언제 들어와요?": "When do invite rewards arrive?", "친구가 내 초대 링크로 처음 들어와 한 판을 끝내면 +150 크레딧이 쌓여요. 하루 5명까지이고, 같은 곳에서 여러 번 들어온 건 한 번만 쳐요. 미션 창을 열거나 게임을 다시 열면 들어와요. 친구도 +100 크레딧을 받아요.": "When a friend opens your invite link for the first time and finishes a race, you earn +150 credits. Up to 5 a day, and several visits from the same place count once. They arrive when you open Missions or reopen the game. Your friend gets +100 credits too.", "파츠는 어떻게 얻어요?": "How do I get parts?", "맵마다 전용 파츠가 있어요. 그 맵을 혼자 달려 도전을 깨면 얻고, 더 어려운 도전을 깨면 ★★★까지 강해져요. 유니크 파츠는 크레딧으로만 얻어요.": "Every map has its own part. Clear its challenge in a solo race to get it, and harder challenges upgrade it up to ★★★. Unique parts are only sold for credits.", "파츠를 끼우면 랭킹은 어떻게 돼요?": "What happens to rankings with parts?", "파츠를 끼운 기록은 파츠 랭킹에서 따로 겨뤄요. 순정 랭킹은 파츠 없이 달린 기록만 있어요.": "Records with parts compete on a separate parts ranking. The stock ranking only has records without parts.", "친구와 같이 하려면?": "How do I play with friends?", "메뉴의 친구와 대결에서 방을 만들고 초대 링크나 방 코드 5자리를 보내세요. 최대 8명까지 들어와요. 방장이 두 팀으로 겨루는 팀전과 1등부터 꼴찌까지 가리는 개인전 중에서 골라요.": "Open Race friends on the menu, create a room, and send the invite link or the 5-letter room code. Up to 8 players can join. The host picks a team race (two teams) or a solo race (everyone ranked from 1st to last).", "EXTREME 코스는 어떻게 열어요?": "How do I unlock EXTREME courses?", "같은 이름의 일반 코스에서 혼자 달려 1등을 하면 열려요.": "Win 1st in a solo race on the normal course with the same name.", "랭킹에 나오는 이름을 바꾸고 싶어요": "I want to change my ranking name", "랭킹 화면의 이름 칸에 새 이름을 적으세요. 12자까지예요.": "Type a new name in the name field on the ranking screen. Up to 12 characters.", "게임이 느리거나 끊겨요": "The game is slow or choppy", "메뉴의 그래픽 버튼을 눌러 그래픽을 낮춰 보세요. 다른 탭을 닫아도 도움이 돼요.": "Lower the graphics with the graphics button on the menu. Closing other tabs helps too.", "영어로 바꿀 수 있나요?": "Can I switch languages?", "메뉴 오른쪽 위의 EN 버튼을 누르면 영어로 바뀌어요. KO를 누르면 한국어로 돌아와요.": "Tap EN at the top right of the menu for English, and KO to go back to Korean.", "더 궁금한 게 있으면 게임 페이지의 댓글로 알려 주세요.": "Anything else? Leave a comment on the game page.", "초대 링크 보내기": "Send invite link", "문의하기": "Contact us", "오늘의 미션과 친구 초대": "Today's missions and invites",
    '크레딧이 모자라요': 'Not enough credits', '캥푸가 주머니를 열었어요! 이제 폴짝폴짝 달려보세요.': 'Kangpu opened its pouch! Now go hop along.', '그 코드는 아니에요.': "That's not the code.",
    '드리프트를 길게 끌었다 놓으면 부스터가 터져요. 점프대, 갈림길, 끊어진 다리를 조심하세요.': 'Hold a long drift, then release for a boost. Watch out for ramps, forks and broken bridges.',
    '브라우저로 열기': 'Open in browser', '코스를 만드는 중': 'Building the course', '입력': 'Enter', '비밀 코드': 'Secret code', '일시정지': 'Paused',
    '화면 왼쪽 아래를 누른 채 좌우로 밀면 방향이 바뀌어요. 니트로는 톡 누르면 켜지고, 한 번 더 누르면 꺼져요.': 'Hold the bottom-left of the screen and slide left or right to steer. Tap nitro to turn it on, tap again to turn it off.', '키보드는 ← → 또는 A D 조향, S 또는 Space 드리프트, Shift 또는 W 니트로, P 일시정지예요.': 'Keyboard: ← → or A D steer, S or Space drift, Shift or W nitro, P pause.',
    '키보드 조작': 'Keyboard controls', '조향': 'Steer', '멈춤': 'Pause',
    'PC에서는 어떻게 조작해요?': 'How do I play on a PC?', '← →(또는 A, D)로 방향을 바꾸고, S(또는 Space, ↓)로 드리프트, Shift(또는 W, ↑)로 니트로를 켜요. 속도는 저절로 붙고, P나 Esc를 누르면 멈춰요. 메뉴에서는 ← →로 코스를 골라요.': 'Steer with ← → (or A, D), drift with S (or Space, ↓), and fire nitro with Shift (or W, ↑). Speed builds up on its own. Press P or Esc to pause. In the menu, pick a course with ← →.',
    '계속 달리기': 'Resume', '화면을 눌러 시작하세요': 'Tap the screen to start', '레이싱 게임 화면': 'Racing game screen', '링크 공유': 'Share link',
    '소리 켜기 끄기': 'Sound on/off', '코스': 'Course', '차고': 'Garage', '이전 차': 'Previous car', '차 목록': 'Car list', '다음 차': 'Next car', '차 색상': 'Car color',
    '조향: 누른 채 좌우로 밀기': 'Steering: hold and slide left or right', '난이도 ': 'Difficulty ', '언어': 'Language',
    // 열린 방 목록, 공개/비공개 방
    '열린 방 ': 'Open rooms ', '빠른 참가': 'Quick join', '열린 방을 찾는 중이에요.': 'Looking for open rooms.', '방 목록을 불러오지 못했어요. 잠시 뒤 다시 찾아볼게요.': "Couldn't load the room list. I'll try again in a moment.",
    '지금 열린 방이 없어요. 방을 만들면 여기에 보여요.': 'No open rooms right now. Create one and it shows up here.', '꽉 찼어요': 'Full', '방 들어가기: ': 'Join room: ', '손님': 'Guest',
    '2명부터 8명까지 실제 사람끼리 겨뤄요. 방장이 팀전과 개인전을 고르고, 비공개로 바꾸면 초대받은 사람만 들어와요. 끝까지 달리면 크레딧을 받아요.': '2 to 8 real players race each other. The host picks team or solo race, and can make the room private so only invited players can join. Finish to earn credits.',
    '공개 방': 'Public', '비공개 방': 'Private', '누르면 비공개 방이 돼요': 'Tap to make the room private', '누르면 열린 방 목록에 보여요': 'Tap to show the room in the open room list',
    '열린 방 목록에 보이는 방이에요': 'This room is shown in the open room list', '초대받은 사람만 들어오는 방이에요': 'Only invited players can join this room',
    '이제 열린 방 목록에 보여요. 모르는 사람도 들어올 수 있어요.': 'The room is now in the open room list. Anyone can join.', '이제 초대받은 사람만 들어올 수 있어요.': 'Now only invited players can join.',
    // 앱 설치 (PWA)
    '앱 설치': 'Install app', '앱으로 설치': 'Install as an app', '게임 사이트 열기': 'Open the game site',
    '아이폰은 먼저 복구 코드를 적어 두세요': 'On iPhone, note your recovery code first',
    '홈 화면 앱은 사파리와 저장 공간을 따로 써요. 앱을 처음 열면 내 차고(사람 모양 버튼)에 아래 코드를 넣으세요. 크레딧과 차, 파츠가 그대로 와요.': 'Home Screen apps keep their data apart from Safari. When you first open the app, enter this code in My garage (the person button). Your credits, karts and parts come along.',
    '게임 사이트에서 설치해요': 'Install it from the game site', '이 창(itch.io 같은 사이트 안)에서는 앱으로 설치할 수 없어요.': "The game can't be installed from inside this window (a site like itch.io).",
    '아래 버튼으로 게임 사이트를 열고, 메뉴의 앱 설치를 누르세요.': 'Open the game site with the button below, then tap Install app in the menu.',
    '아이폰·아이패드': 'iPhone and iPad', '공유 버튼(네모에 위쪽 화살표)을 눌러요. 사파리는 화면 아래, 크롬은 주소창 오른쪽에 있어요.': 'Tap the Share button (a square with an up arrow). In Safari it is at the bottom, in Chrome to the right of the address bar.',
    '목록을 올려 홈 화면에 추가를 골라요.': 'Scroll the list and choose Add to Home Screen.', '오른쪽 위의 추가를 누르면 홈 화면에 Pocket Rush 아이콘이 생겨요.': 'Tap Add at the top right, and a Pocket Rush icon appears on your Home Screen.',
    '아이콘으로 열면 주소창 없이 전체 화면으로 달려요.': 'Open it from the icon to race full screen, with no address bar.',
    '크롬에서 열어야 설치할 수 있어요': 'Open it in Chrome to install', '사파리에서 열어야 설치할 수 있어요': 'Open it in Safari to install',
    '아래 버튼을 눌러요. 안 열리면 오른쪽 위 메뉴(⋮)에서 다른 브라우저로 열기를 골라요.': "Tap the button below. If nothing happens, open the menu (⋮) at the top right and choose Open in another browser.",
    '오른쪽 위 메뉴(⋮)에서 다른 브라우저로 열기를 골라요.': 'Open the menu (⋮) at the top right and choose Open in another browser.',
    '크롬에서 열리면 메뉴의 앱 설치를 다시 눌러요.': 'Once it opens in Chrome, tap Install app in the menu again.',
    '아래 사파리에서 열기를 눌러요.': 'Tap Open in Safari below.',
    '화면 아래나 위의 메뉴(⋯ 또는 공유 버튼)에서 Safari로 열기를 골라요. 없으면 아래 버튼으로 주소를 복사해 사파리에 붙여 넣어요.': "Open the menu (⋯ or the Share button) at the bottom or top and choose Open in Safari. If there isn't one, copy the address with the button below and paste it into Safari.",
    '사파리에서 열리면 메뉴의 앱 설치를 다시 눌러요.': 'Once it opens in Safari, tap Install app in the menu again.',
    '카카오톡 안의 브라우저에서는 홈 화면에 설치할 수 없어요. 여기서 모은 크레딧과 차는 내 차고(사람 모양 버튼)의 복구 코드로 옮길 수 있어요.': "KakaoTalk's built-in browser can't install apps to the home screen. Credits and cars you earned here move over with the recovery code in My garage (the person button).",
    '이 앱 안의 브라우저에서는 홈 화면에 설치할 수 없어요. 여기서 모은 크레딧과 차는 내 차고(사람 모양 버튼)의 복구 코드로 옮길 수 있어요.': "This app's built-in browser can't install apps to the home screen. Credits and cars you earned here move over with the recovery code in My garage (the person button).",
    '사파리에서 열기': 'Open in Safari', '크롬에서 열기': 'Open in Chrome', '브라우저에서 열기': 'Open in browser', '주소 복사': 'Copy address', '주소를 복사했어요': 'Address copied',
    '안드로이드': 'Android', '이 브라우저': 'This browser', '브라우저 메뉴(⋮ 또는 ≡)를 열어요.': 'Open the browser menu (⋮ or ≡).', '앱 설치 또는 홈 화면에 추가를 눌러요.': 'Tap Install app or Add to Home screen.',
    '홈 화면에 생긴 Pocket Rush 아이콘으로 열면 주소창 없이 전체 화면으로 달려요.': 'Open the new Pocket Rush icon on your home screen to race full screen, with no address bar.', '이미 설치했다면 홈 화면의 아이콘으로 여세요.': 'If you already installed it, open it from the icon on your home screen.',
    '폰에 앱으로 설치할 수 있나요?': 'Can I install it as an app on my phone?',
    '네, 앱스토어 없이 설치할 수 있어요. 메뉴의 앱 설치 버튼을 누르세요. 안드로이드 크롬은 설치 창이 뜨고, 아이폰은 공유 버튼에서 홈 화면에 추가를 고르면 돼요. 설치한 아이콘으로 열면 주소창 없이 전체 화면으로 열리고, 한 번 연 뒤에는 인터넷이 없어도 혼자 달리기를 할 수 있어요.': 'Yes, no app store needed. Tap Install app in the menu. Chrome on Android shows an install prompt, and on iPhone you choose Add to Home Screen from the Share button. The icon opens the game full screen with no address bar, and after the first visit you can race solo even offline.',
    '아이폰 앱에 크레딧이 없어요': "My credits aren't in the iPhone app",
    '아이폰은 홈 화면 앱이 사파리와 저장 공간을 따로 써요. 사파리에서 내 차고(사람 모양 버튼)의 복구 코드를 확인하고, 앱의 내 차고에 그 코드를 넣으면 크레딧과 차, 파츠가 그대로 와요.': 'On iPhone, Home Screen apps keep their data apart from Safari. Find the recovery code in My garage (the person button) in Safari, then enter it in My Garage in the app. Your credits, karts and parts come along.',
    'itch.io에서도 앱으로 설치할 수 있나요?': 'Can I install it from itch.io?',
    'itch.io 페이지 안에서는 설치할 수 없어요. 앱 설치 버튼을 누르면 게임 사이트로 가는 버튼이 나와요. 거기서 설치하고, 복구 코드를 넣으면 기록을 이어서 할 수 있어요.': "Not from inside the itch.io page. Tap Install app and you'll get a button to the game site. Install it there, and enter your recovery code to keep your progress.",
    '폰에 앱으로 설치하기': 'Install it as a phone app',
    '메뉴의 앱 설치 버튼으로 홈 화면에 Pocket Rush 아이콘을 만들 수 있어요. 앱스토어는 필요 없어요.': 'Tap Install app in the menu to put a Pocket Rush icon on your home screen. No app store needed.',
    '아이콘으로 열면 주소창 없이 전체 화면으로 달려요. 한 번 연 뒤에는 인터넷이 없어도 혼자 달리기를 할 수 있어요.': 'The icon opens the game full screen with no address bar. After the first visit you can race solo even offline.',
    '아이폰': 'iPhone', '공유 버튼에서 홈 화면에 추가를 고르세요. 아이폰 앱은 저장 공간이 따로라서, 앱에서 복구 코드를 한 번 넣어 주세요.': 'Choose Add to Home Screen from the Share button. The iPhone app keeps its own data, so enter your recovery code in the app once.'
  };
  // 숫자가 끼는 문장: 조각 바꾸기 전에 먼저 바꾼다 (순서대로)
  const N = '([\\d.,]+)', U = { '번': '', '개': '', '초': ' s', '': '' };
  const R = [
    [new RegExp(`내 순위 ${N}위 / ${N}명`), (m, a, b) => `My rank #${a} of ${b}`],
    [new RegExp(`전체 랭킹 ${N}위 / ${N}명`), (m, a, b) => `Global rank #${a} of ${b}`],
    [new RegExp(`^${N}위 완주$`), (m, a) => `Finished #${a}`],
    [new RegExp(`${N}번 만에 살아서 나왔어요\\. ?`), (m, a) => `Escaped on attempt ${a}. `],
    [new RegExp(`최고 기록을 ${N}초 줄였어요\\.`), (m, a) => `New best, ${a} s faster.`],
    [new RegExp(`최고 기록까지 ${N}초 남았어요\\.`), (m, a) => `${a} s off your best.`],
    [new RegExp(` 그래도 ${N}% 더 갔어요\\.`), (m, a) => ` Still, you got ${a}% further than before.`],
    [new RegExp(`파츠 ${N}개, 크레딧 ${N}, 1등 해 본 코스 ${N}곳`), (m, a, b, c) => `Parts ${a} · Credits ${b} · 1st places ${c}`],
    [new RegExp(`크레딧 ${N}으로 열기`), (m, a) => `Unlock for ${a} credits`],
    [new RegExp(`${N} 크레딧(?!:)`), (m, a) => `${a} credits`],
    [new RegExp(`캥푸까지 ${N}`), (m, a) => `${a} credits to Kangpu`],
    [new RegExp(`마감까지 ${N}초`), (m, a) => `Closing in ${a} s`],
    [new RegExp(`${N} / ${N} 바퀴`), (m, a, b) => `Lap ${a}/${b}`],
    [new RegExp(`^높이 ${N} m$`), (m, a) => `Height ${a} m`],
    [new RegExp(`${N}바퀴째`), (m, a) => `Lap ${a}`],
    [new RegExp(`${N}바퀴`), (m, a) => `${a} laps`],
    [new RegExp(`${N}m 벌었다!`), (m, a) => `Gained ${a} m!`],
    [new RegExp(`${N}m 뒤`), (m, a) => `${a} m behind`],
    [new RegExp(`${N}등 통과`), (m, a) => `finished #${a}`],
    [new RegExp(`^${N}등!$`), (m, a) => `#${a}!`],
    [new RegExp(`${N}번 남음`), (m, a) => `${a} left`],
    [new RegExp(`${N}연속!`), (m, a) => `${a} combo!`],
    [new RegExp(`^출발할 때 니트로 ${N}%$`), (m, a) => `Starts with ${a}% nitro`],
    [new RegExp(`^${N}초마다 저절로 부스터$`), (m, a) => `Free boost every ${a} s`],
    [new RegExp(`^드리프트 부스터 ${N}% 더 오래$`), (m, a) => `Drift boosts ${a}% longer`],
    [new RegExp(`^보호막 ${N}번$`), (m, a) => `${a} shield${a === '1' ? '' : 's'}`],
    [new RegExp(`^공중 조향 \\+${N}%$`), (m, a) => `Air steering +${a}%`],
    [new RegExp(`^추락 복귀 ${N}배 빠름$`), (m, a) => `${a}x fall recovery`],
    [new RegExp(`${N} 링!`), (m, a) => `${a} rings!`],
    [new RegExp(`난이도 (보라 |초록 )?별 ${N}개`), (m, p, a) => `Difficulty ${p ? (p === '초록 ' ? 'green ' : 'purple ') : ''}${a} stars`],
    [new RegExp(`${N}/${N} 모음, 별 ${N}/${N}`), (m, a, b, c, d) => `${a}/${b} collected, ${c}/${d} stars`],
    [new RegExp(`${N}/${N}일`), (m, a, b) => `${a}/${b} days`],
    [/^(.+) 달리러 가기$/, (m, a) => `Race ${a}`]
  ];
  // 단위가 붙은 숫자: 조각을 바꾼 뒤에 남은 것만 바꾼다 (원문 문장 안의 '8번' 같은 글자를 먼저 건드리지 않게)
  const R2 = [
    [new RegExp(`${N}(번|개|초)? ?이상 탈출`), (m, a, u) => `≥ ${a}${U[u || '']}`],
    [new RegExp(`${N}(번|개|초)? ?으로 탈출`), (m, a, u) => `${a}${U[u || '']} at escape`],
    [new RegExp(`${N}(번|개|초)? ?이하`), (m, a, u) => `≤ ${a}${U[u || '']}`],
    [new RegExp(`${N}(번|개|초)? ?이상`), (m, a, u) => `≥ ${a}${U[u || '']}`],
    [new RegExp(`${N}번 ?으로 완주`), (m, a) => `= ${a}`],
    [new RegExp(`${N}(번|개)(?![\\uac00-\\ud7a3])`, 'g'), (m, a) => a],
    [new RegExp(`${N}초(?![\\uac00-\\ud7a3])`, 'g'), (m, a) => `${a} s`]
  ];
  const keys = Object.keys(D).sort((a, b) => b.length - a.length);
  const big = new RegExp(keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  const exact = s => { const t = s.trim(); return t && D[t] !== undefined ? s.replace(t, D[t]) : s; };
  function tr(s) {
    if (lang !== 'en' || typeof s !== 'string' || !HG.test(s)) return s;
    const e = exact(s); if (e !== s) return e;
    let o = s; for (const [r, f] of R) o = o.replace(r, f);
    o = o.replace(big, m => D[m]); for (const [r, f] of R2) o = o.replace(r, f);
    return o.replace(/ {2,}/g, ' ');
  }

  const api = { lang, tr, exact, D, R, R2, set(l) { try { localStorage.setItem(KEY, l); } catch (e) { } location.reload(); } };
  if (typeof window === 'undefined') { globalThis.I18N = api; return; }
  window.I18N = api; window.L = tr;
  document.documentElement.lang = lang;
  // 메뉴의 언어 버튼: 지금이 한국어면 EN, 영어면 KO를 보이고, 누르면 바꿔서 다시 연다
  const btn = document.getElementById('langB');
  if (btn) { btn.textContent = lang === 'en' ? 'KO' : 'EN'; btn.setAttribute('aria-label', lang === 'en' ? 'Language: switch to Korean' : '언어: 영어로 바꾸기'); btn.onclick = () => api.set(lang === 'en' ? 'ko' : 'en'); }
  if (lang !== 'en') return;

  // 캔버스 글씨 (길 위 표지판, 오류 창)
  const C = CanvasRenderingContext2D.prototype;
  for (const f of ['fillText', 'strokeText', 'measureText']) { const o = C[f]; C[f] = function (t, ...a) { return o.call(this, typeof t === 'string' ? tr(t) : t, ...a); }; }

  // DOM: 처음 한 번 훑고, 이후 바뀌는 글자를 따라간다. 채팅 기록(사람이 쓴 글)은 문구 전체가 같을 때만 바꾼다
  const ATTR = ['placeholder', 'aria-label', 'title'];
  const raw = n => n.parentElement && n.parentElement.closest('#chL,[data-raw]');
  const text = n => { const v = n.nodeValue; if (HG.test(v)) { const t = raw(n) ? exact(v) : tr(v); if (t !== v) n.nodeValue = t; } };
  const attr = (e, a) => { const v = e.getAttribute(a); if (v && HG.test(v)) { const t = tr(v); if (t !== v) e.setAttribute(a, t); } };
  const walk = n => {
    if (n.nodeType === 3) return text(n);
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.tagName === 'INPUT' && n.type !== 'button') { if (n.nodeType === 1) ATTR.forEach(a => attr(n, a)); return; }
    ATTR.forEach(a => attr(n, a));
    for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
  };
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') attr(m.target, m.attributeName); else m.addedNodes.forEach(walk); } })
    .observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
  walk(document.documentElement);
})();
