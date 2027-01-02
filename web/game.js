/* Pocket Rush: 트랙, 그래픽, 게임 진행. index.html이 이 파일을 불러온다. */
{
/* 트랙 조각: ['s',길이,옵션] 직선, ['l'|'r',각도,반지름,옵션] 코너.
   옵션: dy 높이 변화, w 반폭, el 고가, adj 닫힐 때 길이를 맞추는 직선, F 장치(위치는 조각 안의 비율)
   장치: hop 징검다리, maze 구멍 뚫린 길, pad 부스터, ramp 점프대, gap 끊긴 길, fork 갈림길, slick 미끄러운 곳, haz 움직이는 장애물, open 난간 없음, wind 돌풍 */
const PATHS={
 // 섬 한 바퀴: 바다를 오른쪽에 두고 도는 넓은 스위퍼, 끊어진 다리, 등대 갈림길
 aurora:[['s',150,{w:11}],['l',60,110,{w:11,dy:5}],['s',110,{F:[['pad',.2,-4],['pad',.2,4],['ramp',.62,-4,4,9]]}],['r',45,120,{dy:6}],['s',60],
  ['l',105,72,{w:10,F:[['open',.1,.95,1],['wind',.1,.95,7]]}],['s',190,{adj:1,w:10,dy:-3,F:[['pad',.3,0]]}],['l',70,90,{dy:-4}],
  ['s',150,{w:13,F:[['fork',.12,.88,-3.5,1.5],['pad',.3,-7.4],['pad',.62,-7.4],['haz',.55,'ball',3.4,3.2,0,6.6]]}],['r',50,85,{w:10,dy:4}],['l',130,62,{w:10,F:[['open',.15,.9,1]]}],
  ['s',150,{adj:1,el:1,dy:-4,w:9.5,F:[['pad',.08,0],['ramp',.42,-10,10,10.5],['gap',.425,.7]]}],['r',45,100,{dy:-4}],['s',70],['l',135,74,{w:11}]],
 // 8자 숲길: 위아래로 교차하는 오버패스, 굴러오는 통나무, 통나무 점프대
 forest:[['s',210,{adj:1,w:8.5,F:[['pad',.55,0]]}],['r',90,58,{w:8}],['s',90,{dy:3,F:[['ramp',.5,-8,8,8.5],['haz',.9,'log',5,3.6,0]]}],['l',45,60],['r',105,44,{w:8.5,dy:2}],
  ['s',80,{F:[['fork',.05,.95,-1.6,1.6],['pad',.4,-5]]}],['r',120,48,{dy:4,w:9}],['s',230,{adj:1,el:1,dy:1,w:8,F:[['pad',.12,-3],['pad',.12,3],['ramp',.72,-3.5,3.5,10]]}],
  ['l',80,52,{dy:-3,w:8.5}],['s',70,{F:[['haz',.55,'log',5,3,1]]}],['l',110,42,{dy:-2}],['r',55,55,{dy:-2}],['s',60,{F:[['pad',.4,0]]}],['l',135,46,{dy:-3,w:9}]],
 // 직각 부두: 컨테이너 골목, 흔들리는 화물, 배 위로 올라갔다 뛰어내리기
 port:[['s',215,{w:9,F:[['pad',.6,-3],['pad',.6,3]]}],['r',90,34,{w:9}],['s',80,{w:7.5,F:[['haz',.5,'cargo',4.6,3.4,0]]}],['l',90,32],['s',110,{w:12,F:[['fork',.12,.88,-2.6,2.6],['pad',.3,-7],['haz',.55,'cargo',2.4,2.6,1,7.4]]}],['r',90,34,{w:9}],
  ['s',170,{adj:1,F:[['slick',.2,.36,-8,1],['slick',.5,.66,-1,8],['pad',.85,0]]}],['r',90,36,{w:9}],['s',95,{el:1,dy:9,w:8.5}],['s',120,{el:1,w:8.5,F:[['haz',.25,'cargo',4.8,3,2],['pad',.55,0],['ramp',.9,-9,9,10],['gap',.905,1]]}],['s',75,{dy:-9,w:9.5,F:[['gap',0,.36]]}],['r',90,36],
  ['s',95,{w:7.5,F:[['haz',.55,'cargo',4.4,2.8,0]]}],['l',90,32,{w:8.5}],['s',150,{adj:1,F:[['pad',.3,-3],['ramp',.6,-3.6,3.6,9]]}],['r',90,34],['s',70],['r',90,38,{w:9}]],
 // 산꼭대기에서 아래로: 헤어핀 계단, 절벽 점프, 굴러내리는 눈덩이
 blizz:Object.assign([['s',190,{dy:-6,w:9,F:[['pad',.55,0]]}],['r',75,60,{dy:-6}],['s',120,{dy:-9,F:[['haz',.35,'ball',5,3.4,0],['haz',.75,'ball',5,3.4,1.8]]}],['l',150,40,{dy:-6,w:9.5,F:[['open',.15,.85,1]]}],['s',170,{dy:-14,F:[['pad',.25,-3],['ramp',.55,-4.5,4.5,9]]}],['r',155,40,{dy:-6,w:9.5,F:[['open',.15,.85,-1]]}],
  ['s',150,{dy:-12,F:[['haz',.3,'ball',5,3,0],['haz',.75,'ball',5,3,2]]}],['l',80,60,{dy:-6}],['s',210,{dy:-22,w:10,F:[['pad',.12,0],['ramp',.4,-10,10,10],['gap',.405,.56]]}],['r',60,80,{dy:-5}],['s',110,{w:12,dy:-4,F:[['fork',.1,.9,-2,2.4],['pad',.35,-7],['wind',0,1,-6]]}],
  ['l',145,42,{dy:-6,w:9.5,F:[['open',.15,.85,1]]}],['s',160,{dy:-11,F:[['slick',.2,.45,-9,0],['slick',.55,.8,0,9]]}],['r',150,40,{dy:-6,F:[['open',.15,.85,-1]]}],['s',140,{dy:-9,F:[['haz',.5,'ball',5,2.8,0]]}],['l',70,70,{dy:-4}],['s',120,{dy:-6,F:[['pad',.3,-3],['pad',.3,3]]}],['r',50,90,{dy:-3}],
  ['s',240,{dy:-24,w:11,F:[['pad',.1,0],['ramp',.36,-11,11,11.5],['gap',.365,.56]]}],['l',95,55,{dy:-3}],['s',90],['r',100,50],['s',420,{F:[['pad',.15,-3],['ramp',.4,-4,4,8.5],['pad',.62,3]]}]],{open:1}),
 // 얼음 탑: 두 바퀴 감아 올라 꼭대기에서 날아 내린다. 난간 없는 빙판과 얼음 망치
 ice:[['s',150,{w:9,F:[['pad',.6,0]]}],['r',60,70,{w:8.5}],['s',70,{F:[['haz',.5,'hammer',5,2.8,0]]}],
  ['l',360,64,{dy:24,el:1,w:8,F:[['open',.08,.96,1],['pad',.25,2],['haz',.5,'hammer',4.6,2.8,0],['pad',.75,2]]}],['l',360,58,{dy:22,el:1,w:7.6,F:[['open',.02,.97,1],['pad',.5,2],['haz',.72,'hammer',4.6,2.6,1]]}],
  ['s',90,{el:1,F:[['pad',.25,0],['ramp',.95,-8,8,9],['gap',.955,1]]}],['s',190,{dy:-40,F:[['gap',0,.5]],w:11}],['r',100,56,{dy:-3}],['s',130,{adj:1,F:[['slick',.15,.4,-9,1],['slick',.55,.8,-1,9]]}],['l',40,70],['r',130,46,{dy:-2,F:[['open',.2,.85,-1]]}],
  ['s',150,{w:12,F:[['fork',.12,.88,-2,2],['pad',.35,-7],['haz',.6,'hammer',2.6,2.4,0,7]]}],['l',50,62,{w:9}],['r',95,58],['l',45,62],['s',150,{adj:1,F:[['pad',.3,-3],['pad',.3,3]]}],['r',110,50,{w:9,dy:-1}]],
 // 불타는 협곡: 흙길을 튀어 오르고, 무너지는 다리를 건너, 분화구 벽을 타고 올라 화산 폭발에 실려 용암 호수를 넘는다
 volcano:[['s',204,{w:9,F:[['pad',0.55,-3],['pad',0.55,3]]}],['s',253,{wh:[1.5,5],w:9.5}],['l',58.8,62,{bk:24,dy:4}],['s',190,{adj:1,el:1,w:6.6,F:[['say',0,'무너진다!'],['crum',0.03,0.97],['open',0.05,0.95],['pad',0.3,0],['haz',0.72,'met',3.6,3.4,0.3]]}],
  ['l',47.9,54,{bk:30,w:9,dy:5}],['s',80,{w:10,dy:6,F:[['haz',0.55,'ball',5.4,3.2,0]]}],['r',250,74,{el:1,bk:58,dy:26,w:10,F:[['say',0.12,'벽을 타라!'],['pad',0.3,-4],['pad',0.6,-4],['pad',0.85,-4],['open',0.36,0.55,-1],['open',0.66,0.8,-1]]}],['s',221,{el:1,dy:2,w:10,F:[['pad',0.3,0],['pad',0.6,0]]}],
  ['s',330,{el:1,dy:-30,w:12,F:[['can',0,1,82,46,'erupt',[[0.18,0],[0.3,-4],[0.42,0],[0.54,4],[0.66,0],[0.78,-3]]]]}],['s',80,{dy:-6,w:12,F:[['pad',0.6,0]]}],['l',59.7,60,{bk:34,dy:-4,w:10}],['s',220,{adj:1,w:11,F:[['say',0,'운석이 떨어진다!'],['haz',0.16,'met',6,3,0],['haz',0.4,'met',6,3,0.35],['haz',0.64,'met',6,3,0.7],['haz',0.88,'met',6,3,0.1]]}],
  ['r',136.9,46,{bk:42,w:9,dy:-3}],['s',214,{dy:-3,w:9,F:[['tube',0.05,1,'cave'],['pad',0.2,0],['haz',0.62,'ball',4.8,2.8,0.5]]}],['r',70.4,60,{w:9,F:[['tube',0,0.8,'cave']]}],['s',80,{wh:[1.6,2],w:10,F:[['pad',0.1,-3],['pad',0.1,3]]}],
  ['r',69.1,60,{bk:26,ady:1,w:9,dy:3}]],
 // 하늘고래: 구름 위 부서진 유적을 건너뛰고, 고래 등에 올라타 숨구멍으로 솟구친다
 whale:[['s',141,{w:9,F:[['pad',0.5,-3],['pad',0.5,3]]}],['r',95,80,{bk:20,dy:6}],['s',244,{w:10,dy:-4,F:[['pad',0.08,0],['ramp',0.4,-10,10,10.5],['gap',0.41,0.62]]}],['r',114.2,58,{bk:26,dy:8,w:8.5,F:[['open',0.18,0.85,-1],['wind',0.1,0.9,-5]]}],
  ['roll',130,{n:1,rr:9,w:8.5}],['l',50.8,60,{bk:32,dy:-6}],['s',150,{w:8,adj:1,F:[['say',0,'번개 조심!'],['open',0.08,0.94],['haz',0.32,'bolt',4.6,2.6,0],['haz',0.7,'bolt',4.6,2.6,0.4]]}],['r',105.3,64,{bk:30,dy:10}],
  ['s',70,{dy:4,w:9}],['s',170,{w:9.5,F:[['say',0,'고래다!!'],['pad',0.25,0],['pad',0.6,0]]}],['s',350,{dy:-46,w:13,F:[['can',0,1,86,62,'spout',[[0.14,0],[0.25,4],[0.36,0],[0.47,-4],[0.58,0],[0.69,4],[0.8,0]]]]}],['s',80,{w:12,F:[['pad',0.6,0]]}],
  ['r',121.5,70,{bk:28,w:9,dy:6,F:[['open',0.2,0.85,-1],['wind',0.1,0.9,-6]]}],['s',128,{w:10,dy:-2,F:[['ramp',0.3,-10,10,9.5],['gap',0.3,0.46],['ramp',0.72,-10,10,9.5],['gap',0.72,0.88]]}],['l',63.6,60,{bk:28}],['loop',19,{sh:21,w:8.5}],
  ['s',99,{w:9,F:[['pad',0.3,0]]}],['r',145.8,52,{bk:52,dy:14,w:9}],['s',190,{adj:1,w:9,F:[['pad',0.15,0],['haz',0.5,'bolt',5,2.4,0.2],['haz',0.8,'bolt',5,2.4,0.6]]}],['l',107.4,60,{bk:34,ady:1,w:9,dy:7}]],
 // 폭주 놀이공원: 곤두박질과 루프, 캥펀치 골목, 대포로 날아가 허공 징검다리, 풍차와 쿵쿵이, 구멍 뚫린 천장, 하늘 계단, 외줄 다리
 carnival:[['s',128,{w:8.5,F:[['pad',0.6,-3],['pad',0.6,3]]}],['s',126,{dy:46,st:1,w:8,F:[['pad',0.1,0],['pad',0.4,0],['pad',0.7,0]]}],['l',79.6,44,{bk:18,st:1,dy:2,w:8}],['dive',150,{a:72,w:8}],
  ['s',50,{w:8.5,st:1}],['loop',21,{sh:20,w:8.5}],['s',40,{w:8.5,st:1}],['r',101.5,56,{bk:56,w:8.5}],
  ['s',224,{w:9,F:[['say',0,'캥펀치 골목!'],['haz',0.17,'glove',6.2,2.8,0,-1],['haz',0.41,'glove',6.2,2.8,0.5,1],['haz',0.65,'glove',6.2,2.8,0.15,-1],['haz',0.89,'glove',6.2,2.8,0.65,1]]}],['r',51.8,60,{bk:30,w:9,F:[['open',0.15,0.85,-1]]}],['s',60,{F:[['pad',0.3,0],['pad',0.8,0]],w:9}],['s',197,{w:13,dy:42,F:[['can',0,1,88,44,'cannon',[[0.12,0],[0.24,-4],[0.36,0],[0.5,0],[0.64,0],[0.76,4],[0.88,0]]]]}],
  ['s',378,{w:13,el:1,F:[['hop',0,1,60,7.5,1.55,0]]}],['s',60,{w:12,F:[['pad',0.5,0]]}],['r',148.9,52,{bk:50,w:9,dy:-42,el:1}],['s',230,{adj:1,w:9,F:[['say',0,'쿵쿵이 조심!'],['haz',0.16,'crush',0,2.4,0,-5.6],['haz',0.16,'crush',0,2.4,0.33,0],['haz',0.16,'crush',0,2.4,0.66,5.6],['haz',0.47,'mill',0,3.1,0,-4.6],['haz',0.47,'mill',0,3.1,0.5,4.6],['haz',0.78,'crush',0,2.4,0.5,-5.6],['haz',0.78,'crush',0,2.4,0,0],['haz',0.78,'crush',0,2.4,0.5,5.6]]}],
  ['l',93.7,60,{bk:36}],['s',30],['roll',100,{n:0.5,rr:9,w:8.5}],['s',193,{st:1,w:9,F:[['say',0,'천장에 구멍!'],['maze',0,1],['tube',0,1,'neon']]}],
  ['roll',100,{n:0.5,rr:9,w:8.5}],['r',103.2,58,{bk:46,w:9}],['s',440,{ady:1,el:1,w:13,F:[['hop',0,1,62,7.5,1.22,2.4]],dy:52}],['s',50,{w:11,F:[['pad',0.5,0]]}],
  ['r',62.8,70,{bk:20,w:8.5}],['loop',17,{sh:-19,w:8.5}],['s',50,{st:1,w:8}],['s',160,{adj:1,w:4.3,F:[['say',0,'외줄 다리!'],['open',0.06,0.94],['haz',0.35,'ship',6.5,3.2,0],['haz',0.72,'ship',6.5,3.2,1.7]]}],
  ['r',65.1,60,{bk:26,w:8.5}]],
 // EXTREME: 제한 시간 안에 빠져나가기. hop의 뒤쪽 값은 [배신할 확률, 외우기], cp는 [시간 추가], dark는 정전, show는 외울 순서 보여주기
 carnivalX:[['s',150,{w:8.5,F:[['pad',0.5,-3],['pad',0.5,3]]}],['s',103,{dy:46,st:1,w:8,F:[['pad',0.1,0],['pad',0.5,0],['haz',0.36,'glove',6.0,2.3,0,-1],['haz',0.72,'glove',6.0,2.3,0.5,1]]}],['r',79.1,46,{bk:22,st:1,dy:2,w:8}],['dive',165,{a:80,w:8}],
  ['s',45,{w:8.5,st:1}],['loop',21,{sh:20,w:8.5,F:[['haz',0.3,'glove',6.2,2.2,0.1,-1],['haz',0.68,'glove',6.2,2.2,0.6,1]]}],['s',40,{w:8.5,st:1}],['l',95.2,58,{bk:60,w:8.5}],
  ['s',200,{w:9,F:[['cp',0.02],['say',0.03,'살아서 나가라'],['haz',0.16,'glove',6.6,2.2,0,-1],['haz',0.16,'glove',6.6,2.2,0.5,1],['haz',0.38,'glove',6.6,2.2,0.1,1],['haz',0.6,'glove',6.6,2.2,0.45,-1],['haz',0.84,'glove',6.6,2.2,0.6,1],['haz',0.84,'glove',6.6,2.2,0.1,-1]]}],['r',131.9,60,{bk:34,w:8.5,F:[['open',0.12,0.88,-1]]}],['s',60,{F:[['pad',0.2,0],['pad',0.75,0]],w:9}],['s',235,{w:13,dy:42,F:[['can',0,1,104,44,'cannon',[[0.14,0],[0.28,-5],[0.42,5],[0.56,-5],[0.7,5],[0.86,0]]]]}],
  ['s',560,{w:13,el:1,F:[['hop',0,1,74,8,1.3,1.6,0.4,0]]}],['s',60,{w:12,F:[['cp',0.3],['pad',0.6,0]]}],['r',192.5,54,{bk:58,w:8.5,dy:-42,el:1}],['s',300,{adj:1,w:9,F:[['say',0,'납작해질 시간'],['haz',0.12,'crush',0,1.7,0,-5.6],['haz',0.12,'crush',0,1.7,0.33,0],['haz',0.12,'crush',0,1.7,0.66,5.6],['haz',0.36,'mill',0,2,0,-4.6],['haz',0.36,'mill',0,2,0.5,4.6],['haz',0.6,'crush',0,1.5,0,-5.6],['haz',0.6,'crush',0,1.5,0.5,0],['haz',0.6,'crush',0,1.5,0,5.6],['haz',0.84,'mill',0,1.7,0.2,-4.6],['haz',0.84,'mill',0,1.7,0.7,4.6]]}],
  ['l',80.7,60,{bk:40}],['s',40,{F:[['cp',0.3]]}],['roll',100,{n:0.5,rr:9,w:8.5}],['s',340,{st:1,w:9,F:[['dark',0,1],['say',0,'정전'],['maze',0,1,48],['tube',0,1,'neon']]}],
  ['roll',100,{n:0.5,rr:9,w:8.5}],['l',40.9,58,{bk:50,w:9}],['s',250,{adj:1,w:9,F:[['cp',0.03],['show',0.06,1],['pad',0.5,-3],['pad',0.5,3]]}],['s',392,{w:13,el:1,F:[['hop',0,1,70,8,0,0,0,1]]}],
  ['s',60,{w:12,F:[['cp',0.3],['pad',0.6,0]]}],['r',134.5,64,{bk:30,w:9}],['s',560,{ady:1,el:1,w:13,F:[['dark',0.3,0.8],['hop',0,1,76,8,1.15,2.8,0.55,0]],dy:67.84}],['s',60,{w:11,F:[['cp',0.3],['pad',0.6,0]]}],
  ['r',108.6,70,{bk:24,w:8.5}],['loop',17,{sh:-19,w:8.5,F:[['haz',0.28,'glove',6.2,2.1,0.2,1],['haz',0.7,'glove',6.2,2.1,0.7,-1]]}],['s',50,{st:1,w:8}],['s',89,{w:4,F:[['say',0,'마지막 줄'],['open',0.03,0.97],['haz',0.22,'ship',6.5,2.5,0],['haz',0.48,'ship',6.5,2.5,2],['haz',0.74,'ship',6.5,2.3,4]]}],
  ['l',69.8,60,{bk:30,w:8.5}]],
 // 하늘고래 EXTREME. hop 뒤쪽 값: [배신, 외우기, 혼자 움직이는 발판의 폭, 번개 칠 때만 보임], tube belly는 고래 뱃속
 whaleX:[['s',135,{w:9,F:[['pad',0.45,-3],['pad',0.45,3]]}],['s',169,{w:10,dy:2,F:[['ramp',0.3,-10,10,10.5],['gap',0.31,0.6],['pad',0.8,0]]}],['l',100.8,62,{bk:32,dy:6,w:8.5,F:[['open',0.15,0.88,1],['wind',0.1,0.9,-9]]}],['roll',130,{n:1,rr:9,w:8.5}],
  ['s',240,{w:8.5,adj:1,F:[['cp',0.02],['say',0.03,'번개밭'],['open',0.08,0.95],['haz',0.2,'bolt',1.6,1.7,0,-4],['haz',0.2,'bolt',1.6,1.7,0.45,3.4],['haz',0.42,'bolt',1.6,1.6,0.2,0],['haz',0.42,'bolt',1.6,1.6,0.7,5.6],['haz',0.64,'bolt',1.6,1.5,0.5,-5],['haz',0.64,'bolt',1.6,1.5,0,1.6],['haz',0.85,'bolt',1.6,1.4,0.1,-4],['haz',0.85,'bolt',1.6,1.4,0.6,3.4]]}],['l',113.6,58,{bk:44,w:8.5,dy:8}],['s',60,{w:11,F:[['pad',0.3,0]]}],['s',560,{w:13,el:1,F:[['hop',0,1,76,8,0,0,0,0,7.6,0]]}],
  ['s',60,{w:12,F:[['cp',0.3],['pad',0.6,0]]}],['r',114.7,56,{bk:50,w:8.5}],['s',300,{w:4.8,F:[['say',0,'돌풍 다리'],['open',0.04,0.97],['wind',0.06,0.34,12],['wind',0.34,0.64,-14],['wind',0.64,0.94,15]]}],['l',126.2,60,{bk:36,w:8.5}],
  ['loop',19,{sh:21,w:8.5}],['s',50,{st:1,w:9,F:[['cp',0.4]]}],['s',244,{st:1,w:9,F:[['say',0,'삼켜졌다!!'],['dark',0.05,1],['maze',0.1,1,48],['tube',0,1,'belly']]}],['s',320,{w:13,dy:-30,F:[['can',0,1,106,64,'spout',[[0.2,0],[0.34,5],[0.48,-5],[0.62,5],[0.76,-5],[0.88,0]]]]}],
  ['s',60,{w:12,F:[['cp',0.3],['pad',0.6,0]]}],['l',216.7,60,{bk:44,w:8.5}],['s',50,{w:10,F:[['pad',0.3,0]]}],['s',560,{w:13,el:1,F:[['hop',0,1,74,8,0,0,0,0,0,1.5]]}],
  ['s',60,{w:12,F:[['cp',0.3],['pad',0.6,0]]}],['r',47.7,56,{bk:52,w:8.5}],['s',240,{adj:1,w:8.5,F:[['say',0,'벼락 소나기'],['open',0.05,0.95],['wind',0.1,0.9,-8],['haz',0.18,'bolt',1.6,1.4,0,-4],['haz',0.18,'bolt',1.6,1.4,0.5,3],['haz',0.4,'bolt',1.6,1.3,0.3,5],['haz',0.4,'bolt',1.6,1.3,0.8,-1.5],['haz',0.62,'bolt',1.6,1.3,0.6,-5],['haz',0.62,'bolt',1.6,1.3,0.1,1.5],['haz',0.83,'bolt',1.6,1.2,0.2,-4.4],['haz',0.83,'bolt',1.6,1.2,0.7,2.4]]}],['roll',120,{n:1,rr:9,w:8.5}],
  ['r',83.6,58,{bk:44,w:8.5}],['s',60,{w:11,F:[['cp',0.1],['pad',0.4,0]]}],['s',616,{w:13,el:1,ady:1,F:[['dark',0.25,0.85],['hop',0,1,78,8,0,0,0,0,8.4,0]],dy:14}],['s',60,{w:11,F:[['cp',0.3],['pad',0.6,0]]}],
  ['r',63.9,62,{bk:34,w:8.5}],['loop',17,{sh:-19,w:8.5}],['l',112.6,60,{bk:30,w:8.5}]],
 // 거인의 방: 장난감 크기가 되어 피아노 건반, 책 계단, 책상, 토스터, 침대, 고양이 앞을 지난다. 지름길은 휴지심 터널과 자 다리
 giant:[['s',168,{w:12,m:'toy',F:[['pad',0.4,-4],['pad',0.4,4]]}],['r',80.2,80,{bk:22,w:12,m:'toy'}],['s',260,{w:12,m:'key',F:[['say',0,'피아노 위를 달려!'],['piano',0,1],['pad',0.03,0]]}],['r',46.7,74,{bk:26,w:12,m:'toy',dy:4}],
  ['s',186,{w:12,m:'book',dy:26,el:1,F:[['ramp',0.26,-12,12,8.5],['ramp',0.52,-12,12,8.5],['ramp',0.78,-12,12,8.5]]}],['r',106,70,{bk:34,w:12,m:'toy',dy:16,el:1}],['s',238,{w:13,m:'rule',el:1,F:[['desk',0,1],['haz',0.2,'pen',7.5,3.4,0],['haz',0.45,'pen',7.5,3.4,1.6],['haz',0.7,'marb',8,3.2,0.6],['pad',0.92,0]]}],['s',320,{w:14,m:'rule',dy:-14,el:1,F:[['can',0,1,84,48,'toast',[[0.14,0],[0.26,-4],[0.38,0],[0.5,4],[0.62,0],[0.74,-4],[0.86,0]]]]}],
  ['s',172,{w:14,m:'quilt',el:1,F:[['bed',-0.12,1],['pad',0.12,-5],['pad',0.62,5]]}],['l',49.5,70,{bk:36,w:12,m:'toy',dy:-20,el:1}],['loop',19,{sh:26,w:11,m:'toy'}],['s',50,{st:1,w:11,m:'toy'}],
  ['s',130,{adj:1,w:12,m:'toy',F:[['cutA',0.45,0,{w:4.6,m:'card',tube:1,haz:[[0.5,'marb',2.2,2.6]],pads:[0.12]}]]}],['r',75,58,{fx:1,w:11,m:'toy'}],['l',150,56,{fx:1,w:11,m:'toy'}],['r',75,58,{fx:1,w:11,m:'toy'}],
  ['s',90,{w:12,m:'toy',F:[['cutB',0.75,0]]}],['r',117.8,72,{bk:30,w:12,m:'toy'}],['s',220,{adj:1,w:13,m:'book',F:[['say',0,'고양이가 깼다!!'],['cat',0.45],['haz',0.3,'paw',0,2.6,0,-6.5],['haz',0.3,'paw',0,2.6,0.5,3],['haz',0.72,'paw',0,2.5,0.3,6.5],['haz',0.72,'paw',0,2.5,0.8,-3]]}],['r',75,76,{bk:28,w:12,m:'toy'}],
  ['s',251,{w:13,m:'blk',F:[['say',0,'도미노보다 빨리!'],['domi',0.06,0.94],['pad',0.02,0]]}],['s',90,{w:12,m:'toy',F:[['cutA',0.3,1,{w:4.4,m:'rule',open:1,up:5,gap:[0.42,0.56],vy:10}]]}],['r',75,58,{fx:2,w:11,m:'toy'}],['l',150,56,{fx:2,w:11,m:'toy'}],
  ['r',75,58,{fx:2,w:11,m:'toy'}],['s',90,{w:12,m:'toy',F:[['cutB',0.75,1]]}],['r',51.6,74,{bk:26,w:12,m:'toy'}],['s',154,{w:13,m:'blk',F:[['fan',0.05,0.95,20]]}],
  ['l',67.8,80,{bk:24,w:12,m:'toy',ady:1,dy:-12}]],
 // 아름드리 숲: 거대한 나무 세 그루를 번갈아 감고 꼭대기까지 한 번에 오른다. 나무를 옮길 때마다 도는 방향이 바뀌고, 오를수록 길이 좁아진다
 // 나무 속에서는 S자로 돌아 반대쪽으로 나온다. 결승선은 꼭대기 잎 고리 위이고, 지나면 고리(마지막 조각)를 계속 돈다
 tree:Object.assign([['s',221.9,{m:'moss',w:8,F:[['say',.15,'나무 위로 올라가요!'],['pad',.4,-3],['pad',.4,3]],dy:10.3}],['l',408.11,96,{bk:30,ez:38,m:'stick',el:1,tr:0,w:6.96,w2:6.09,F:[['open',0,1,1],['wid',0,.07,8.4],['pad',.3,2],['pad',.66,2]],dy:65}],['s',206.2,{m:'bark',el:1,w:5.22,F:[['open',0,1],['wid',0,.16,6.7],['nsign',.1],['pad',.5,0]],dy:-6.2}],
  ['r',666.53,74,{bk:30,ez:38,m:'stick',el:1,tr:1,w:6.09,w2:5.57,F:[['open',0,1,-1],['wid',0,.07,7.5],['pad',.5,-2]],dy:85.4}],['s',132.6,{m:'leaf',el:1,w:7.5,F:[['open',0,1],['pad',.1,0],['ramp',1,-7.5,7.5,9.5]],dy:6.6}],['s',132.6,{m:'leaf',el:1,w:7.5,F:[['open',0,1],['gap',0,.34]],dy:2.7}],
  ['l',94.98,62,{bk:30,ez:30,m:'stick',el:1,w:5.92,w2:5.86,F:[['open',0,1,1],['wid',.15,.6,7.6]],dy:12.6}],['s',23.8,{m:'stick',el:1,w:5.86,w2:5.83,F:[['open',0,1]],dy:2.3}],['l',89.95,62,{bk:30,ez:30,m:'stick',el:1,w:5.83,w2:5.77,F:[['open',0,1,1],['wid',.15,.6,7.5]],dy:12.1}],
  ['s',23.7,{m:'stick',el:1,w:5.77,w2:5.74,F:[['open',0,1]],dy:2.3}],['l',89.91,62,{bk:30,ez:30,m:'stick',el:1,w:5.74,w2:5.68,F:[['open',0,1,1],['wid',.15,.6,7.4]],dy:12.1}],['s',23.7,{m:'stick',el:1,w:5.68,w2:5.66,F:[['open',0,1],['pad',.3,0]],dy:2.3}],
  ['l',90,62,{bk:30,ez:30,m:'stick',el:1,w:5.66,w2:5.59,F:[['open',0,1,1],['wid',.15,.6,7.3]],dy:12.1}],['s',23.7,{m:'stick',el:1,w:5.59,w2:5.57,F:[['open',0,1]],dy:2.3}],['l',90,62,{bk:30,ez:30,m:'stick',el:1,w:5.57,w2:5.51,F:[['open',0,1,1],['wid',.15,.6,7.3]],dy:12.1}],
  ['s',23.7,{m:'stick',el:1,w:5.51,w2:5.48,F:[['open',0,1],['pad',.3,0]],dy:2.3}],['l',94.58,62,{bk:30,ez:30,m:'stick',el:1,w:5.48,w2:5.42,F:[['open',0,1,1],['wid',.15,.6,7.2]],dy:12.6}],['s',246.4,{m:'bark',el:1,w:4.7,F:[['open',0,1],['wid',0,.16,6.2],['nsign',.1],['say',0,'내리막이다!'],['pad',.34,0]],dy:-34.5}],
  ['r',67.24,92,{bk:30,ez:38,m:'stick',el:1,w:5.57,w2:5.22,F:[['open',0,1,-1]],dy:14.6}],['r',169.67,44,{bk:34,m:'bark',el:1,w:6.6,F:[['say',0,'나무 속으로!'],['tube',.12,1,'hollow'],['pad',.5,-2]],dy:11.5}],['s',40.8,{m:'bark',el:1,w:6.6,F:[['tube',0,1,'hollow']],dy:2.4}],
  ['l',169.53,44,{bk:34,m:'bark',el:1,w:6.6,F:[['tube',0,.88,'hollow'],['pad',.5,2]],dy:11.5}],['l',182.08,92,{bk:30,ez:38,m:'stick',el:1,w:6.4,F:[['open',0,1,1],['say',.2,'회오리를 타라!'],['can',.42,.96,84,16,'twist',[[.1,0],[.22,2],[.34,0],[.46,-2],[.58,0],[.7,2],[.82,0]]]],dy:39.6}],
  ['s',226.9,{m:'bark',el:1,w:5.57,w2:5.05,F:[['open',0,1],['pad',.3,0]],dy:6.8}],['r',658.72,68,{bk:30,ez:38,m:'stick',el:1,tr:1,w:5.22,w2:4.7,F:[['open',0,1,-1],['wid',0,.07,6.7],['pad',.45,-1.5]],dy:77.9}],['s',246.2,{m:'bark',el:1,w:4.18,F:[['open',0,1],['wid',0,.16,5.5],['nsign',.1],['pad',.34,0]],dy:-27.1}],
  ['l',533.44,66,{bk:30,ez:38,m:'stick',el:1,tr:2,w:5.05,w2:4.52,F:[['open',0,1,1],['wid',0,.07,6.5],['pad',.5,1.5]],dy:62}],['s',36,{m:'bark',el:1,w:5.05,F:[['open',0,1]]}],['roll',150,{n:1,rr:8.5,w:4.87,m:'bark',F:[['say',0,'가지를 휘감아라!']]}],['s',93.9,{m:'bark',el:1,w:5.05,w2:4.7,F:[['open',0,1]],dy:2.8}],
  ['r',135.61,50,{bk:30,ez:30,m:'stick',el:1,w:4.7,w2:4.64,F:[['open',0,1,-1],['wid',.15,.6,6]],dy:14.1}],['s',36.1,{m:'stick',el:1,w:4.64,w2:4.61,F:[['open',0,1]],dy:3.4}],['r',133.35,50,{bk:30,ez:30,m:'stick',el:1,w:4.61,w2:4.55,F:[['open',0,1,-1],['wid',.15,.6,5.9]],dy:13.9}],
  ['s',36.1,{m:'stick',el:1,w:4.55,w2:4.52,F:[['open',0,1]],dy:3.4}],['r',133.35,50,{bk:30,ez:30,m:'stick',el:1,w:4.52,w2:4.46,F:[['open',0,1,-1],['wid',.15,.6,5.8]],dy:13.9}],['s',36.1,{m:'stick',el:1,w:4.46,w2:4.44,F:[['open',0,1]],dy:3.4}],
  ['r',133.33,50,{bk:30,ez:30,m:'stick',el:1,w:4.44,w2:4.38,F:[['open',0,1,-1],['wid',.15,.6,5.7]],dy:13.9}],['s',36.1,{m:'stick',el:1,w:4.38,w2:4.35,F:[['open',0,1],['pad',.3,0]],dy:3.4}],['r',118.06,50,{bk:30,ez:30,m:'stick',el:1,w:4.35,w2:4.29,F:[['open',0,1,-1],['wid',.15,.6,5.6]],dy:12.6}],
  ['s',261.5,{m:'bark',el:1,w:3.83,F:[['open',0,1],['wid',0,.16,5.2],['nsign',.1],['pad',.34,0]],dy:-15.7}],['l',887.45,58,{bk:30,ez:38,m:'stick',el:1,tr:1,w:4.52,w2:4,F:[['open',0,1,1],['wid',0,.07,6],['pad',.5,1.2]],dy:84.3}],['s',254.6,{m:'bark',el:1,w:3.48,F:[['open',0,1],['wid',0,.16,4.8],['nsign',.1],['pad',.34,0]],dy:5.1}],
  ['r',1002.23,56,{bk:30,ez:38,m:'stick',el:1,tr:2,w:4.18,w2:3.04,F:[['open',0,1,-1],['wid',0,.07,5.6],['say',.02,'마지막 줄기!']],dy:91.6}],['s',70,{m:'bark',el:1,w:3.13,F:[['open',0,1],['pad',.3,0]],dy:3.5}],['s',30,{m:'leaf',el:1,w:6,F:[['open',0,1]],dy:3}],
  ['s',157.7,{m:'leaf',el:1,w:8.5,F:[['open',0,1],['can',0,1,86,24,'leaf',[[.14,0],[.28,-3],[.42,0],[.56,3],[.7,0],[.84,-2]]]],dy:3.2}],['l',1500,66,{tr:0,m:'leaf',el:1,w:8.5,dy:0,bk:14,F:[['say',.015,'꼭대기다!'],['fin',.08]]}]],{open:1,lin:1,pre:[['s',120,{m:'moss',w:8}]],post:[]}),
 // 고장 난 게임 세상: 만들다 만 회색 상자 세계. 구간마다 볼거리는 하나씩만
 glitch:[['s',140,{w:12,m:'chk',F:[['pad',0.45,-4],['pad',0.45,4]]}],['l',91.7,80,{bk:20,w:12,m:'chk'}],['s',232,{w:12,m:'load',F:[['say',0,'로딩 중...'],['zone',0,1,'load'],['bugs',0.3,0.8,2]]}],['l',44.9,72,{w:12.5,bk:14,m:'load',F:[['zone',0,1,'load']]}],
  ['s',100,{w:12,m:'chk',F:[['cutA',0.4,0,{w:4.6,fake:1,bugs:[[0.3,0],[0.5,0],[0.7,0]],pads:[0.1]}]]}],['r',75,58,{fx:1,w:11,m:'chk'}],['l',150,56,{fx:1,w:11,m:'chk'}],['r',75,58,{fx:1,w:11,m:'chk'}],
  ['s',90,{w:12,m:'chk',F:[['cutB',0.75,0]]}],['l',38.7,72,{bk:30,w:12,m:'chk',dy:10,el:1}],['s',240,{adj:1,w:13,m:'chk',el:1,F:[['say',0,'빨리 감기 ▶▶'],['belt',0.04,0.98,4]]}],['l',42.3,74,{bk:28,w:12,m:'chk',el:1}],
  ['s',97,{w:13,m:'chk',el:1,F:[['pad',0.3,0]]}],['s',260,{w:14,m:'chk',el:1,F:[['can',0,1,80,150,'fall',[]]]}],['s',228,{w:13,m:'pix',F:[['zone',0,1,'pix'],['pad',0.5,0]]}],['l',145.8,70,{bk:32,w:12,m:'chk',dy:-6}],
  ['roll',150,{n:1,rr:10,w:11.5,m:'wire',F:[['say',0,'중력 버그'],['zone',0,1,'wire']]}],['s',50,{st:1,w:12,m:'wire',F:[['zone',0,1,'wire']]}],['s',205,{w:12.5,m:'wire',F:[['zone',0,1,'wire'],['zone',0,1,'mir'],['bugs',0.15,0.9,3],['pad',0.4,0]]}],['r',77,74,{bk:28,w:12,m:'chk'}],
  ['s',90,{w:12,m:'chk',F:[['cutA',0.3,1,{w:4.6,gap:[0.4,0.55],up:4,vy:10,bugs:[[0.48,0]]}]]}],['l',75,58,{fx:2,w:11,m:'chk'}],['r',150,56,{fx:2,w:11,m:'chk'}],['l',75,58,{fx:2,w:11,m:'chk'}],
  ['s',90,{w:12,m:'chk',F:[['cutB',0.75,1]]}],['l',148.2,74,{bk:26,w:12,m:'chk'}],['s',190,{adj:1,w:12.5,m:'chk',F:[['say',0,'가짜 창을 뚫어라!'],['wall',0.4],['wall',0.85]]}],['r',74.6,78,{bk:22,w:12,m:'chk',ady:1,dy:-4}]]
};
/* 조각을 이어 중심선을 만든다. 닫힌 길이면 adj 직선 두 개의 길이를 풀어 끝을 처음에 맞춘다 */
// 극한 코스 전용 조각: ['loop',반지름,{sh 옆으로 비키는 거리}] 수직 루프, ['dive',길이,{a 각도}] 곤두박질, ['roll',길이,{n 바퀴 수,rr 축 높이}] 비틀기
// 옵션 bk 기울기(도), st 도로에 붙어 달림, wh [높이,개수] 울퉁불퉁, ady 전체 높이를 맞추는 조각
function layout(P,w0){
  const S=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},open=P.open,TP=Math.PI*2,bump=(u,e)=>S(u/e)*S((1-u)/e),src=open?[...P.pre||[['s',300]],...P,...P.post||[['s',900]]]:P;
  const seg=src.map(([t,a,b,c])=>{if(t==='loop'||t==='dive'||t==='roll'){const o=b||{},L=t==='loop'?TP*a:a,g={th:0,R:0,e:0,L,o,t,up:0,adv:L};if(t!=='roll'){const A=(o.a||0)*Math.PI/180,N=240,f=[0],y=[0];g.pit=t==='loop'?u=>TP*u-.45*Math.sin(TP*u):u=>-A*bump(u,.34);
      for(let i=0;i<N;i++){const p=g.pit((i+.5)/N);f.push(f[i]+Math.cos(p)*L/N);y.push(y[i]+Math.sin(p)*L/N)}g.tab=[f,y,N];g.adv=f[N];g.up=y[N]}return g}
    const s=t==='s',o=(s?b:c)||{},th=s?0:a*Math.PI/180*(t==='l'?-1:1),R=s?0:b,e=s?0:Math.min(o.ez||14,Math.abs(th)*R*.35);return{th,R,e,L:s?a:Math.abs(th)*R+e,o}});
  const kAt=(g,q)=>g.R?Math.sign(g.th)/g.R*Math.max(0,Math.min(1,q/g.e,(g.L-q)/g.e)):0;
  const end=()=>{let x=0,z=0,h=0;for(const g of seg){if(g.t){const r=g.o.sh||0;x+=Math.sin(h)*g.adv+Math.cos(h)*r;z+=Math.cos(h)*g.adv-Math.sin(h)*r;continue}const n=Math.ceil(g.L/1),d=g.L/n;for(let i=0;i<n;i++){const k=kAt(g,(i+.5)*d),m=h+k*d/2;x+=Math.sin(m)*d;z+=Math.cos(m)*d;h+=k*d}}return[x,z]};
  if(!open){const A=[];let h=0;for(const g of seg){if(g.o.adj)A.push([g,h]);h+=g.th}const [x,z]=end(),[[g1,p],[g2,q]]=A,a=Math.sin(p),b=Math.sin(q),c=Math.cos(p),d=Math.cos(q),D=a*d-b*c;g1.L+=(-x*d+z*b)/D;g2.L+=(-z*a+x*c)/D}
  // 비틀기를 지나면 뒤집힌 상태(ph)가 이어진다
  let ph=0,uo=0;for(const g of seg){g.ph=ph;g.uo=uo;if(g.t==='roll'){const p1=ph+TP*(g.o.n||1),rr=g.o.rr||7;g.up=rr*(Math.cos(ph)-Math.cos(p1));ph=p1}uo+=g.up||0}
  for(const g of seg)if(g.o.ady)g.o.dy=-uo-seg.reduce((a,q)=>a+(q===g?0:q.o.dy||0),0);
  let s=0,y=0;for(const g of seg){g.s=s;g.y=y;s+=g.L;y+=g.o.dy||0}const L=s,s0=open?-(P.pre?seg[P.pre.length].s:300):0;let fin=null;
  const F=[];for(const g of seg)for(const f of g.o.F||[]){const at=u=>g.s+u*g.L+s0,[t]=f;F.push(t==='pad'||t==='haz'||t==='ramp'||t==='say'||t==='cp'||t==='show'||t==='cat'||t==='wall'||t==='cutA'||t==='cutB'||t==='nsign'||t==='fin'?[t,at(f[1]),...f.slice(2)]:[t,at(f[1]),at(f[2]),...f.slice(3)]);if(t==='fin')fin=at(f[1])}
  // 조각 안의 위치: [앞, 옆, 위], 피치, 롤
  const loc=(g,q)=>{const u=Math.max(0,Math.min(1,q/g.L));if(g.tab){const [f,y,N]=g.tab,i=Math.min(N-1,u*N|0),t=u*N-i;return{f:f[i]+(f[i+1]-f[i])*t,r:(g.o.sh||0)*S(u),u:y[i]+(y[i+1]-y[i])*t,p:g.pit(u),b:0}}
    if(g.t==='roll'){const p=g.ph+TP*(g.o.n||1)*S(u),rr=g.o.rr||7;return{f:q,r:rr*(Math.sin(p)-Math.sin(g.ph)),u:rr*(Math.cos(g.ph)-Math.cos(p)),p:0,b:p}}
    const e=Math.min(.45,38/g.L),bk=(g.o.bk||0)*Math.PI/180*bump(u,e),w=g.o.w||w0,wh=g.o.wh?g.o.wh[0]*(1-Math.cos(TP*g.o.wh[1]*u))/2:0;return{f:0,r:0,u:wh+w*.95*Math.abs(Math.sin(bk)),p:0,b:g.ph-Math.sign(g.th||1)*bk,bk}};
  // lin: 경사가 조각마다 끊기지 않고 고르게 이어진다. yp는 조각 안의 높이 꺾임 [[위치 0~1, 높이]...], w2는 조각 끝에서의 폭
  const rise=(g,u)=>{const d=g.o.dy||0;if(!P.lin)return d*S(u);let a=[0,0];for(const b of[...g.o.yp||[],[1,d]]){if(u<=b[0])return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]||1);a=b}return d};
  return{seg,L,s0,F,open,fin,lin:P.lin,end:P.end?seg[P.pre.length+P.length+P.end].s+s0:0,kAt,loc,yAt:(g,q)=>g.y+rise(g,q/g.L),w:(g,u=0)=>{const a=g.o.w||w0;return g.o.w2?a+(g.o.w2-a)*u:a}}}

const $=i=>document.getElementById(i),T=window.THREE;
// 막대와 차 색은 배경색 대신 캔버스로 칠한다. 강제 다크 모드는 배경색을 어둡게 바꾸지만 캔버스는 그대로 둔다 (삼성 인터넷은 어두운 화면이라는 선언도 무시한다).
// inkH(색)는 넣을 HTML이고, 화면에 넣은 뒤 inkOn(상자)이 칠한다. 색이 둘이면 왼쪽에서 오른쪽으로 이어지고, x가 dg면 빗금
const BAR='#3f8cff|#8fe9ff',TRK='rgba(255,255,255,.18)',inkH=(c,x='')=>`<canvas class="ink ${x}" data-c="${c}"></canvas>`;
const inkOn=e=>{for(const k of e.querySelectorAll('.ink')){const [a,b]=k.dataset.c.split('|'),dg=k.classList.contains('dg'),w=k.width=dg?640:b?256:1,h=k.height=dg?24:1,x=k.getContext('2d');x.fillStyle=a;
  if(b&&!dg){const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g}x.fillRect(0,0,w,h);
  if(dg){x.fillStyle=b;for(let q=8;q<50*16;q+=16){const l=q*Math.SQRT2,r=(q+8)*Math.SQRT2;x.beginPath();x.moveTo(l,0);x.lineTo(r,0);x.lineTo(r-h,h);x.lineTo(l-h,h);x.fill()}}}};
inkOn(document);
// 밝은 칸과 버튼도 같은 까닭으로 ink.js의 그림으로 칠한다. 어두운 모드가 아니거나 그림을 못 쓰는 브라우저는 원래 배경색 그대로다
if(window.CSS&&CSS.paintWorklet&&(matchMedia('(prefers-color-scheme:dark)').matches||/SamsungBrowser/.test(navigator.userAgent)))CSS.paintWorklet.addModule('ink.js').then(()=>document.documentElement.classList.add('pw'),()=>{});
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- 코스 ---------- */
// star: 난이도, path: 조각으로 짠 서킷(00_paths), laps: 바퀴 수, grip: 접지력, tag: 이 코스의 특징
// cars: 길 위의 일반 차 수, tg: 지나친 차가 앞에 다시 나올 때의 간격 배수(클수록 한산하다)
// pace: 라이벌 속도(m/s), tun/bri: 터널과 다리 구간(m), grade: 색보정 [그림자, 하이라이트, 채도, 대비, 노출]
const NO=[1e9,1e9+1];
const COURSES=[
 {id:'dusk2',name:'노을 눈길',tag:'추월',star:1,city:1,len:4400,seed:11,tun:[1750,2200],bri:[3100,3760],pace:[61,70.5],cars:10,tg:1.2,snow:.95,wet:1,fall:1,lit:.34,grip:1,
  css:'linear-gradient(#3b1d78,#c0398f 55%,#ff8a7a)',zen:'#24135c',mid:'#8a2d9c',hor:'#ff5c8c',sun:'#ffb27a',fog:'#7d3f8c',fogSun:'#ff7d9c',fd:.0031,amb:'#a884c4',key:'#ff9db0',ground:'#b7a2d6',wall:'#a78fb8',road:'#43364f',star0:.25,cloud:'#ff86a8',el:.1,disc:1,god:.75,bloom:.5,grade:[[.02,0,.05],[1.05,.98,1],1.08,.16,1]},
 {id:'dawn2',name:'새벽 첫눈',tag:'갈림길',star:2,city:1,len:4900,seed:47,tun:[1500,1900],bri:[3000,3660],pace:[62.5,71.5],cars:10,tg:1.3,snow:1.15,wet:.8,fall:1.4,lit:.16,grip:1,
  css:'linear-gradient(#3f74bd,#9dc0e4 55%,#ffd2b0)',zen:'#2f63b0',mid:'#86b2de',hor:'#f2bf9c',sun:'#c89a62',fog:'#a3bdd9',fogSun:'#f0c9ae',fd:.0036,amb:'#aebfda',key:'#ffdcb8',ground:'#d5e0ee',wall:'#b4bfcf',road:'#565f6d',star0:0,cloud:'#ffe9dc',el:.16,disc:1,god:.5,bloom:.22,grade:[[0,.01,.03],[1.04,1,.96],1.1,.2,.94]},
 {id:'rain2',name:'한밤 빗길',tag:'물웅덩이',star:2,city:1,len:4800,seed:29,tun:[3300,3760],bri:[1500,2160],pace:[64,73.5],cars:6,tg:2,snow:0,wet:1.3,rain:1,fall:1,lit:.6,grip:1,
  css:'linear-gradient(#060b20,#12386b 60%,#2f86a8)',zen:'#050a1d',mid:'#0d2450',hor:'#23608f',sun:'#3f9fb4',fog:'#0f2a4d',fogSun:'#2c7398',fd:.0036,amb:'#51699a',key:'#7ab8e8',ground:'#1a2b45',wall:'#4a5f86',road:'#232e40',star0:0,cloud:'#2b5a86',el:.12,disc:0,god:.35,bloom:.62,grade:[[0,.01,.04],[.97,1.02,1.06],1.12,.18,1.08]},
 {id:'aurora2',name:'오로라 섬',tag:'점프',star:3,theme:'coast',path:'aurora',laps:3,seed:83,w:10,pace:[62,71.5],cars:0,snow:.7,wet:1,fall:.5,lit:.5,grip:1,
  css:'linear-gradient(#071030,#0d5a63 45%,#3fe0a0 62%,#16324f)',zen:'#050b22',mid:'#0a2648',hor:'#1f5f70',sun:'#bfe8e0',fog:'#0f2d44',fogSun:'#2b7078',fd:.0024,amb:'#5f82b4',key:'#a8ded8',ground:'#a9bfe0',wall:'#5f7494',road:'#2a3342',star0:1,cloud:'#24566a',el:.36,disc:.3,god:.2,bloom:.42,aur:.9,rock:'#39455c',grade:[[0,.015,.03],[.96,1.05,1.03],1.15,.18,1.1]},
 {id:'forest2',name:'솔숲 8자',tag:'입체교차',star:3,theme:'forest',path:'forest',laps:3,seed:21,w:8.5,pace:[60,69.5],cars:0,snow:.85,wet:.75,fall:.6,lit:.3,grip:1,
  css:'linear-gradient(#4a7ab4,#c9b9a8 50%,#ffc27a 62%,#4d6350)',zen:'#3767a8',mid:'#8fb0d6',hor:'#ffc489',sun:'#ffab58',fog:'#c4aca6',fogSun:'#ffbd78',fd:.0036,amb:'#8c9cc6',key:'#ffb865',ground:'#f2f3f8',wall:'#a8a3a0',road:'#4c4c54',star0:0,cloud:'#ffcf9c',el:.2,disc:.7,god:.75,bloom:.34,rock:'#6d625c',grade:[[.03,.01,.05],[1.1,1,.88],1.22,.2,1.08]},
 {id:'port2',name:'네온 부두',tag:'직각 골목',star:4,theme:'port',path:'port',laps:3,seed:64,w:8.5,pace:[57,66.5],cars:0,snow:0,wet:1.35,rain:1,fall:.6,lit:.6,grip:1,
  css:'linear-gradient(#0d0722,#5a1468 50%,#ff4f9a 64%,#12cfd6)',zen:'#090616',mid:'#260e42',hor:'#7a1f6e',sun:'#ff5fa8',fog:'#241238',fogSun:'#8a2c70',fd:.0036,amb:'#7a6cb4',key:'#ff7ac0',ground:'#2c2740',wall:'#55497c',road:'#262338',star0:.3,cloud:'#8a2a78',el:.1,disc:.35,god:.4,bloom:.72,rock:'#2a2438',grade:[[.01,0,.05],[1.03,.97,1.08],1.2,.22,1.12]},
 {id:'blizz2',name:'눈사태 고개',tag:'내리막',star:4,theme:'pass',path:'blizz',laps:1,seed:35,w:9,pace:[63,73],cars:0,snow:1.3,wet:.6,fall:3,lit:.3,grip:.85,
  css:'linear-gradient(#54647f,#93a3ba 55%,#dbe3ec)',zen:'#4c5c78',mid:'#7888a2',hor:'#a5b2c4',sun:'#c9d2de',fog:'#8c9bb0',fogSun:'#b3bdcb',fd:.0092,amb:'#8fa0bb',key:'#d8dfe8',ground:'#d3dcea',wall:'#8a93a4',road:'#4d5563',star0:0,cloud:'#c2ccd8',el:.3,disc:0,god:.25,bloom:.35,rock:'#565c68',grade:[[0,.012,.035],[.98,1,1.04],.94,.2,.98]},
 {id:'ice2',name:'얼음 탑',tag:'낙하 주의',star:5,theme:'ice',path:'ice',laps:2,seed:52,w:8,pace:[62,72.5],cars:0,snow:.35,wet:1.3,fall:.7,lit:.3,grip:.7,
  css:'linear-gradient(#12297a,#3f86dd 50%,#ffb9a8 66%,#bfe9ff)',zen:'#0c1f5e',mid:'#2f60ba',hor:'#ffaf9c',sun:'#ffc79a',fog:'#5d86c4',fogSun:'#ffb3a2',fd:.0036,amb:'#7fa4e0',key:'#ffcab0',ground:'#c4dcf8',wall:'#7fb2de',road:'#4f86b4',star0:.5,cloud:'#ff9fa8',el:.12,disc:1,god:.85,bloom:.45,aur:.45,ice:1,rock:'#4c86bd',grade:[[0,.01,.05],[1.02,1,1.04],1.12,.18,1]},
 {id:'volcano',name:'불타는 협곡',tag:'용암 분출',star:3,x:1,theme:'volcano',path:'volcano',laps:2,seed:71,w:9,pace:[65,78],cars:0,snow:0,wet:0,fall:.4,lit:.2,grip:.92,slab:'#4a3f4c',leg:'#3a3242',gl:'#ff5a1a',puff:[.85,.62,.46],vdir:.6,ember:1,
  css:'radial-gradient(120% 90% at 70% 0,#ffb23c,#e23a12 38%,#5c1218 68%,#1c0a14)',zen:'#120c26',mid:'#3c1c48',hor:'#e8581e',sun:'#ff9a4c',fog:'#432444',fogSun:'#d8541e',fd:.0022,amb:'#8a80b8',key:'#ffb27a',ground:'#322c3e',wall:'#5a4a58',road:'#b08a66',star0:.25,cloud:'#a83c3a',el:.14,disc:.6,god:.5,bloom:.6,rock:'#5c5068',grade:[[.01,0,.03],[1.05,1,.96],1.14,.2,1.14]},
 {id:'whale',name:'하늘고래',tag:'숨구멍 발사',star:4,x:1,air:1,theme:'whale',path:'whale',laps:2,seed:93,w:9,pace:[65,77.5],cars:0,snow:0,wet:0,fall:.0,lit:.2,grip:.95,slab:'#a8928c',leg:'#b8a49c',gl:'#ffb0c8',puff:[1.05,1,1.08],
  css:'linear-gradient(#2a5fd0,#6fb4f2 40%,#ffd0dc 66%,#ffeecb)',zen:'#1f56c4',mid:'#5fa6ee',hor:'#ffc6cc',sun:'#e8a878',fog:'#b4c4ec',fogSun:'#f6c4c4',fd:.001,amb:'#a8bce6',key:'#ffe2bc',ground:'#8fbf6a',wall:'#d8cfe0',road:'#c8c0c4',star0:0,cloud:'#fff3f0',el:.34,disc:.45,god:.28,bloom:.3,rock:'#9a8078',grade:[[.01,.01,.04],[1.03,1,1.02],1.24,.24,.9]},
 {id:'carnival2',name:'폭주 놀이공원',tag:'발판 찾기',star:5,x:1,theme:'carnival',path:'carnival',laps:2,seed:19,w:8.5,pace:[67.5,82],cars:0,snow:0,wet:0,fall:0,lit:.7,grip:1,slab:'#4b2f8a',leg:'#e4e0f4',gl:'#ff4fb0',puff:[.9,.8,1.1],
  css:'conic-gradient(from 210deg at 50% 120%,#ff3b8a,#ffb52e,#3be0c8,#4b6bff,#b04bff,#ff3b8a)',zen:'#0a0824',mid:'#1f1250',hor:'#7a2a86',sun:'#ff7ac8',fog:'#2a1650',fogSun:'#8a3290',fd:.0021,amb:'#8a78c8',key:'#ffc0e4',ground:'#2c2348',wall:'#6a5aa0',road:'#2b2546',star0:.8,cloud:'#6a2a80',el:.2,disc:.3,god:.2,bloom:.74,rock:'#3a2e5c',grade:[[.01,0,.05],[1.04,.98,1.06],1.2,.2,1.12]},
 // EXTREME(ex): 잠긴 코스. lim은 [처음 시간, 갈림점마다 더해 주는 시간...], need는 1등을 해야 하는 일반 코스, ask는 들어가기 전 경고
 {id:'carnivalx',name:'폭주 놀이공원',tag:'EXTREME',star:5,x:1,ex:1,need:'carnival',theme:'carnival',path:'carnivalX',laps:1,seed:19,w:8.5,pace:[76,92],cars:0,snow:0,wet:0,fall:0,lit:.7,grip:1.15,slab:'#2a1018',leg:'#5a4650',gl:'#ff1a2a',puff:[.9,.5,.5],lim:[15,14,7,8,8,11,6],
  ask:['들어가지 마세요','이 놀이공원은 이미 문을 닫았어요. 안에 불은 켜져 있는데, 켠 사람은 없어요.','시간 안에 못 나오면 캥푸가 데리러 가요.'],
  css:'radial-gradient(130% 100% at 75% 0,#ff2a2a,#8a0612 32%,#22030a 66%,#050103)',zen:'#070106',mid:'#260510',hor:'#a01018',sun:'#ff4a3a',fog:'#1c050c',fogSun:'#7a0c14',fd:.0024,amb:'#7a4a62',key:'#ff8a7a',ground:'#1c1018',wall:'#4a2a3a',road:'#241a22',star0:.2,cloud:'#5a0a14',el:.2,disc:1.4,god:.3,bloom:.8,rock:'#2c1820',grade:[[.03,0,.01],[1.1,.92,.92],1.08,.26,1.08],
  cg:['잡혔다!','잡혔다…','캥푸'],taunt:[[23,'입구에서 잡혔어요. 캥푸가 하품했어요.'],[40,'첫 발판에서 캥푸가 기다리고 있었어요.'],[55,'절반도 못 왔는데, 캥푸는 땀도 안 났어요.'],[75,'불이 켜졌을 때는 이미 늦었어요.'],[92,'거의 다 왔는데. 캥푸도 조금 놀랐어요.'],[101,'출구가 보였죠? 캥푸도 봤어요.']]},
 {id:'whalex',name:'하늘고래',tag:'EXTREME',star:5,x:1,ex:1,need:'whale',air:1,theme:'whale',path:'whaleX',laps:1,seed:93,w:8.5,pace:[76,92],cars:0,snow:0,wet:0,fall:0,lit:.4,grip:1.1,slab:'#3c4454',leg:'#4a5468',gl:'#38d0ff',puff:[.62,.72,.9],lim:[11,12,8,6,12,5,8,2],
  ask:['고래를 깨우지 마세요','하늘고래가 사흘째 아무것도 못 먹었어요. 어제는 구름도 뱉었대요.','시간 안에 못 나오면 저녁밥이 돼요.'],
  cg:['꿀꺽!','삼켜졌다…','고래'],taunt:[[25,'한입 거리도 안 됐어요. 고래가 아직 배고프대요.'],[42,'새끼 고래들이 엄마를 불렀어요.'],[62,'뱃속에서 나왔는데 다시 들어갔어요.'],[80,'번개는 봤는데 뒤는 못 봤네요.'],[93,'고래가 입맛을 다시고 있었어요.'],[101,'꼬리까지 다 왔는데, 머리가 돌아봤어요.']],
  css:'radial-gradient(120% 90% at 30% 0,#4fd0e8,#14506a 26%,#0a1a34 60%,#03060f)',zen:'#04070f',mid:'#0c1c30',hor:'#2a7486',sun:'#9fe8ff',fog:'#12283a',fogSun:'#2f7a8c',fd:.0016,amb:'#5f7ea0',key:'#a8dcf0',ground:'#2c4434',wall:'#4a5a70',road:'#5a6474',star0:.15,cloud:'#2c4258',el:.3,disc:.8,god:.2,bloom:.45,rock:'#3a4254',grade:[[0,.012,.035],[.92,1.02,1.08],1.08,.24,1.22]},
 {id:'giant2',name:'거인의 방',tag:'지름길',star:3,x:1,theme:'giant',path:'giant',laps:2,seed:37,w:12,pace:[65.5,78],cars:0,snow:0,wet:0,fall:0,lit:.1,grip:1,slab:'#e8d9b8',leg:'#ef4f5a',gl:'#ffd24a',puff:[1.1,1,.88],
  css:'linear-gradient(#8fc7d6,#ffe9b8 52%,#ffb45a 60%,#b9743c)',zen:'#a8cfe0',mid:'#e8dcc4',hor:'#ffe6b4',sun:'#ffd08a',fog:'#e6d2b2',fogSun:'#ffe0a8',fd:.00075,amb:'#b9b4c4',key:'#ffe0a6',ground:'#c98a4e',wall:'#e8d9b8',road:'#c98a4e',star0:0,cloud:'#fff6e4',el:.5,disc:0,god:0,bloom:.3,rock:'#b98a5a',grade:[[.015,.005,.02],[1.03,1,.96],1.16,.16,.96]},
 {id:'glitch2',name:'고장 난 게임 세상',tag:'지름길',star:4,x:1,air:1,theme:'glitch',path:'glitch',laps:2,seed:58,w:12,pace:[69,82.5],cars:0,snow:0,wet:0,fall:0,lit:.15,grip:1,slab:'#8a93a8',leg:'#8a93a8',gl:'#ff8a2a',puff:[1,1.02,1.1],
  css:'linear-gradient(#5f86c8,#a9c3ea 55%,#eef2fa 56%,#cfd8e8)',zen:'#4a74bc',mid:'#8fb0e0',hor:'#dbe6f6',sun:'#fff0d8',fog:'#b8cbe8',fogSun:'#e4ecf8',fd:.0009,amb:'#a8b4cc',key:'#fff0dc',ground:'#b4c0d6',wall:'#cfd8e8',road:'#2a3044',star0:0,cloud:'#ffffff',el:.6,disc:.2,god:.1,bloom:.26,rock:'#8a93a8',grade:[[0,.005,.02],[1.02,1,1],1.12,.16,.98]},
 // 초록 별(tier:'gn'): 보라 별 다음 단계. tier를 지우면 보라 별로 돌아간다 (TIER)
 {id:'tree2',name:'아름드리 숲',tag:'나무 타기',star:4,x:1,tier:'gn',theme:'tree',path:'tree',laps:1,seed:77,w:7,hill:.13,pace:[68,83],cars:0,snow:0,wet:0,fall:.35,fc:[.9,1.15,.35],lit:.2,grip:1,slab:'#6b4426',leg:'#5a7a34',gl:'#6fae3a',puff:[.95,1.05,.8],
  css:'linear-gradient(#0f4a34,#2f9150 46%,#a9d35a 72%,#7a5228 73%,#3a2612)',zen:'#3f9f86',mid:'#9ad8a0',hor:'#eef6b4',sun:'#fff0a8',fog:'#a4d8a0',fogSun:'#eaf4b0',fd:.0019,amb:'#8fbf9a',key:'#fff0b8',ground:'#4f8a34',wall:'#7a5a34',road:'#8a6a3c',star0:0,cloud:'#f4fbd0',el:.62,disc:.4,god:.35,bloom:.34,rock:'#5a4a30',grade:[[.01,.02,0],[1.03,1.02,.94],1.16,.18,1.02]}];
// 별 색 단계: [글자 색 클래스, 카드 테두리 클래스, 읽어 주는 이름]. 색은 index.html의 .st.pu / .st.gn
const TIER=c=>c.tier==='gn'?['gn','gx','초록 ']:c.x?['pu','px','보라 ']:['','',''];
// 도심 코스의 장치. 위치는 출발선에서 잰 거리(m)
const F1={dusk2:[['pad',420,-1.8],['ramp',760,0,7.2,8.8],['pad',1120,5.4],['pad',1290,-5.4],['ramp',1560,-7.2,0,8.8],['pad',2320,-1.8],['pad',2420,1.8],['ramp',2680,-3.6,3.6,9.4],['pad',3300,1.8],['ramp',3560,-7.4,7.4,10],['pad',3980,-1.8],['pad',4060,1.8]],
 dawn2:[['pad',380,1.8],['fork',560,760,-1.4,1.4],['pad',620,-5.4],['ramp',1000,-3.6,3.6,9],['fork',1180,1400,1.8,3.6],['pad',1240,6],['pad',1330,6],['fork',2060,2280,-3.6,-1.8],['pad',2130,-6],['pad',2200,-6],['ramp',2520,-7.4,7.4,9.6],['fork',3140,3480,-1.2,1.2],['pad',3220,5.4],['pad',3320,-5.4],['pad',3420,5.4],['ramp',3900,0,7.2,9],['fork',4180,4420,-1.4,1.4],['pad',4260,-5],['pad',4340,5]],
 rain2:[['slick',420,500,-7.6,-1],['slick',620,700,1,7.6],['pad',860,0],['slick',1020,1120,-3.6,3.6],['ramp',1330,-3.6,3.6,9],['slick',1700,1780,-7.6,0],['slick',1850,1930,0,7.6],['pad',2080,0],['slick',2360,2460,-7.6,1],['pad',2620,5.4],['ramp',2820,-7.4,7.4,9.6],['slick',3060,3140,-1,7.6],['pad',3420,-5.4],['pad',3560,5.4],['slick',4000,4090,-7.6,-.5],['slick',4170,4260,.5,7.6],['pad',4460,0]]};
const base=id=>id.replace(/2$/,''); // 지난 시즌 코스 이름
COURSES.forEach(c=>{c.old=base(c.id);c.laps=c.laps||1;c.w=c.w||8.4;if(c.path){c.lay=layout(PATHS[c.path],c.w);c.len=c.lay.fin||(c.lay.open?c.lay.L-1000:c.lay.L*c.laps)}c.tun=c.tun||NO;c.bri=c.bri||NO;c.rain=c.rain||0;c.aur=c.aur||0;c.ice=c.ice||0;c.rock=c.rock||'#666'});
const PAINT=[['빨강','#d40f28'],['흰색','#e6e9f0'],['파랑','#1048dc'],['노랑','#ffb400']];

/* ---------- 저장 (이전 판의 기록은 코스 이름으로 옮긴다) ---------- */
let save={course:0,color:0,mute:false,best:{},nick:'',gfx:'auto',pid:'',kart:'rudolph',win:{},mis:{},by:{},view:'land',turbo:0,ex:{},exp:{},ext:{},pt:{},eq:{},gp:{},kb:{},rfk:{},nw:''};
// 영어 화면일 때 글자를 바꾼다 (i18n.js). 공유 문구와 줄바꿈해서 그리는 글씨처럼 DOM 밖에서 쓰는 글자에만 직접 쓴다
const T_=s=>window.L?window.L(s):s;
// itch.io처럼 iframe 안에서 돌 때 공유할 주소. 비어 있으면 지금 주소를 쓴다 (방 링크 대신 게임 페이지 + 방 코드)
const SHARE=((document.querySelector('meta[name=race-share]')||{}).content||'').replace(/^%.*%$/,'');
// 예전 주소에서 넘어올 때 주소 뒤(#move=)에 붙여 온 복구 코드. 읽자마자 주소에서 지운다
const MOVE=(()=>{const m=/^#move=([A-Za-z0-9-]{12,20})$/.exec(location.hash);if(m)try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}return m?m[1]:''})();
// 예전 주소에서 기기에 있던 기록을 통째로 들고 올 때(#take=, base64url JSON). 서버 주소를 못 쓰는 옛 페이지(github.io)가 쓴다. 읽자마자 주소에서 지운다
const TAKE=(()=>{const m=/^#take=([A-Za-z0-9_-]{8,30000})$/.exec(location.hash);if(!m)return null;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  try{const j=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));return j&&typeof j==='object'&&!Array.isArray(j)?j:null}catch(e){return null}})();
// 홈 화면에 설치한 앱으로 열렸는지 (안드로이드: fullscreen/standalone, 아이폰: navigator.standalone). iframe(itch.io) 안인지
// Play 스토어 앱(TWA)은 처음 열 때 referrer가 android-app:// 이다. 새로 고침해도 알 수 있게 세션에 적어 둔다
const TWA=(()=>{try{if(/^android-app:\/\//.test(document.referrer))sessionStorage.setItem('twa','1');return sessionStorage.getItem('twa')==='1'}catch(e){return /^android-app:\/\//.test(document.referrer)}})();
const APP=TWA||matchMedia('(display-mode: fullscreen), (display-mode: standalone), (display-mode: minimal-ui)').matches||navigator.standalone===true;
const TOPW=(()=>{try{return window.top===window}catch(e){return false}})();
try{Object.assign(save,JSON.parse(localStorage.getItem('winter-race')||'{}'))}catch(e){}
for(const [k,id] of[['0','dusk'],['1','rain'],['2','dawn']])if(save.best[k]){save.best[id]=save.best[id]||save.best[k];delete save.best[k]}
for(const k of['ex','exp','ext','pt','eq','gp','kb','rfk'])if(!save[k]||typeof save[k]!=='object')save[k]={};// 일반 코스에서 1등을 하면 EXTREME이 열린다. 예전 방식(코드, 크레딧 등)으로 이미 연 사람은 그대로 열어 둔다
const exOpen=c=>!c.ex||Object.keys(save.win).some(k=>base(k)===c.need)||!!save.ext[c.id]||c.need==='carnival'&&!!(save.ex.all||save.ex[c.id]),full=c=>c.name+(c.ex?' EXTREME':'');
if(!COURSES[save.course])save.course=0;if(!PAINT[save.color])save.color=0;
let onStore=null;const store=()=>{try{localStorage.setItem('winter-race',JSON.stringify(save))}catch(e){}if(onStore)onStore()};if(!(save.ce>=0)){save.ce=save.cr|0;save.cs=0}
// 2027.01.01에 잠깐 팔았다가 뺀 차: 산 사람에게 산 값을 크레딧으로 돌려준다. rfk에 적어 두어 기기를 합쳐도 한 번만 준다
const GONE={skipper:800,foxfire:1200,glider:2200};
// 서버가 있으면 크레딧은 서버가 정하므로 ce에만 적는다 (서버로 처음 옮길 때 이 값이 들어간다)
const WAL0=(m=>!!m&&m!=='off')((document.querySelector('meta[name=race-api]')||{}).content||'');
function kbGone(kb){let n=0;for(const id in GONE){if(kb&&kb[id]===1&&!save.rfk[id]){save.rfk[id]=1;save.ce=(save.ce|0)+GONE[id];n+=GONE[id]}delete save.kb[id]}if(n&&!WAL0)save.cr=Math.max(0,save.ce-(save.cs|0));return n}
if(kbGone(save.kb))store();
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+String(Math.floor(t*100%100)).padStart(2,'0');

/* ---------- 렌더러 ---------- */
let R;
try{if(!T)throw 0;R=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});if(!R.capabilities.isWebGL2)throw 0}
catch(e){R=null;if($('tap'))$('tap').hidden=true;$('start').textContent='3D를 켤 수 없는 브라우저예요'}
if(R){
const HDR=!!(R.extensions.get('EXT_color_buffer_float')||R.extensions.get('EXT_color_buffer_half_float'));
const FT=HDR?T.HalfFloatType:T.UnsignedByteType;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.3,2600);
const V3=T.Vector3,C=h=>new T.Color(h);
const LS=1,LR=2; // 그림자용, 반사용 레이어
const tag=(o,...l)=>{o.traverse(x=>l.forEach(k=>x.layers.enable(k)));return o};

/* ---------- 절차적 노이즈와 구운 텍스처 ---------- */
const NN=256,F=(()=>{const n=NN,r=rng(5),f=new Float32Array(n*n);
  let amp=.5;for(let p=4;p<=128;p*=2){const g=Float32Array.from({length:p*p},r);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*p,v=y/n*p,i=u|0,j=v|0;let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
      const i1=(i+1)%p,j1=(j+1)%p;f[y*n+x]+=amp*lerp(lerp(g[j*p+i],g[j*p+i1],a),lerp(g[j1*p+i],g[j1*p+i1],a),b)}amp*=.55}
  let lo=9,hi=0;for(const v of f){lo=Math.min(lo,v);hi=Math.max(hi,v)}return f.map(v=>(v-lo)/(hi-lo))})();
const fb=(x,y)=>{x=((x%1)+1)%1*NN;y=((y%1)+1)%1*NN;const i=x|0,j=y|0,a=x-i,b=y-j,i1=(i+1)&255,j1=(j+1)&255;return lerp(lerp(F[j*NN+i],F[j*NN+i1],a),lerp(F[j1*NN+i],F[j1*NN+i1],a),b)};
const dataTex=(d,n)=>{const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t};
const noiseTex=(()=>{const d=new Uint8Array(NN*NN*4);F.forEach((v,i)=>{d[i*4]=v*255;d[i*4+1]=F[(i*7+91)%F.length]*255;d[i*4+2]=v*255;d[i*4+3]=255});return dataTex(d,NN)})();
// 높이 함수 하나로 노멀(RG), 높이(B), 보조값(A)을 굽는다
function bake(n,str,fn){const h=new Float32Array(n*n),a=new Float32Array(n*n),d=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=fn(x/n,y/n,x,y);h[y*n+x]=r[0];a[y*n+x]=r[1]}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*str,dy=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*str,l=1/Math.hypot(dx,dy,1);
    d[i*4]=(-dx*l*.5+.5)*255;d[i*4+1]=(-dy*l*.5+.5)*255;d[i*4+2]=cl(h[i],0,1)*255;d[i*4+3]=cl(a[i],0,1)*255}return dataTex(d,n)}
const cells=(n,r)=>{const p=[];for(let i=0;i<n*n;i++)p.push([r(),r()]);return(u,v)=>{u*=n;v*=n;const i=u|0,j=v|0;let a=9,b=9;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const q=p[((j+y+n)%n)*n+(i+x+n)%n],dx=i+x+q[0]-u,dy=j+y+q[1]-v,d=dx*dx+dy*dy;if(d<a){b=a;a=d}else if(d<b)b=d}return[Math.sqrt(a),Math.sqrt(b)]}};
const stone=cells(72,rng(8)),plate=cells(7,rng(4)),shard=cells(5,rng(14));
const texRoad=bake(512,2.6,(u,v)=>{const g=stone(u,v),c=plate(u+fb(u*2,v*2)*.08,v+fb(v*2+.3,u*2)*.08),cr=ss(.035,.0,c[1]-c[0])*ss(.45,.62,fb(u+.2,v+.6));return[cl(.75-g[0]*.75+(fb(u*4,v*4)-.5)*.3-cr*.6,0,1),cr]});
const texSnow=bake(256,3.4,(u,v)=>{const h=fb(u,v)*.6+fb(u*3,v*3)*.3+fb(u*8,v*8)*.1;return[h,fb(u*16+.3,v*16)]});
const texRock=bake(256,4,(u,v)=>{const a=Math.abs(fb(u,v)-.5)*2,b=Math.abs(fb(u*3+.4,v*3)-.5)*2;return[1-(a*.65+b*.35),fb(u*6,v*6)]});
const texIce=bake(512,2,(u,v)=>{const w=fb(u*2,v*2)*.12,a=shard(u+w,v+w),b=plate(u*2%1,v*2%1),c=ss(.045,0,a[1]-a[0]),d=ss(.03,0,b[1]-b[0])*.55;return[.6+(fb(u*3,v*3)-.5)*.35-Math.max(c,d)*.35,Math.max(c,d)]});

const val=v=>({value:v});
const U={uFog:val(C('#000')),uFogSun:val(C('#000')),uSun:val(new V3(0,0,-1)),uSunD:val(new V3(0,.1,-1)),uL:val(new V3(0,1,0)),uCam:val(new V3),uFogD:val(.003),uTime:val(0),uNoise:val(noiseTex),
 uRoadT:val(texRoad),uSnowT:val(texSnow),uRockT:val(texRock),uIceT:val(texIce),uEnv:val(null),uAz:val(0),uRef:val(null),uRM:val(new T.Matrix4),uPP:val(new V3),uPN:val(new V3(0,1,0)),uPl:val(0),uShT:val(null),uShM:val(new T.Matrix4),uShK:val(0),
 uZen:val(C('#000')),uMid:val(C('#000')),uHor:val(C('#000')),uSunC:val(C('#000')),uCloud:val(C('#000')),uAmb:val(C('#000')),uKey:val(C('#000')),uWall:val(C('#000')),uGround:val(C('#000')),uRoad:val(C('#000')),uRock:val(C('#000')),
 uStar:val(0),uDisc:val(0),uAur:val(0),uIce:val(0),uCity:val(1),uSnow:val(0),uWet:val(0),uRain:val(0),uLit:val(.4),uTun:val(new T.Vector2),uCarP:val(new V3),uCarD:val(new V3(0,0,-1))};
const COMMON=`
uniform vec3 uFog,uFogSun,uSun,uSunD,uL,uCam,uZen,uMid,uHor,uSunC,uCloud,uAmb,uKey,uWall,uGround,uRoad,uRock,uCarP,uCarD,uPP,uPN;
uniform float uFogD,uTime,uStar,uDisc,uAur,uIce,uCity,uSnow,uWet,uRain,uLit,uAz,uPl,uShK;uniform vec2 uTun;uniform mat4 uRM,uShM;
uniform sampler2D uNoise,uRoadT,uSnowT,uRockT,uIceT,uEnv,uRef;uniform highp sampler2D uShT;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec3 fogc(vec3 d){float a=max(dot(normalize(vec3(d.x,1e-4,d.z)),uSun),0.);return mix(uFog,uFogSun,pow(a,5.));}
vec3 fog(vec3 c,vec3 w){vec3 d=w-uCam;return mix(c,fogc(d),1.-exp(-pow(length(d)*uFogD,1.6)));}
// HDR 환경맵을 거칠기에 맞는 밉 단계로 읽는다
vec3 envL(vec3 d,float ro){float s=sin(uAz),c=cos(uAz);d=vec3(d.x*c+d.z*s,d.y,-d.x*s+d.z*c);return textureLod(uEnv,vec2(atan(d.x,-d.z)*.15915+.5,asin(clamp(d.y,-1.,1.))*.31831+.5),ro*6.).rgb;}
// 가려진 거리에 따라 번지는 부드러운 그림자
float shadow(vec3 P){if(uShK<=0.)return 1.;vec3 q=(uShM*vec4(P,1.)).xyz;vec2 e=abs(q.xy-.5);if(max(e.x,e.y)>.49||q.z>1.)return 1.;
 float a=h21(gl_FragCoord.xy)*6.283,b=0.,n=0.;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*.012,t=float(i)*2.4+a;float z=textureLod(uShT,q.xy+vec2(cos(t),sin(t))*r,0.).r;if(z<q.z-.004){b+=z;n+=1.;}}
 if(n<.5)return 1.;float w=clamp((q.z-b/n)*.11,.0009,.012),o=0.;for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*w,t=float(i)*2.4+a;o+=step(textureLod(uShT,q.xy+vec2(cos(t),sin(t))*r,0.).r,q.z-.004);}
 return 1.-uShK*o/12.*smoothstep(.49,.4,max(e.x,e.y));}
// 쿡 토런스 PBR (GGX)
vec3 pbr(vec3 al,vec3 N,vec3 V,float ro,float f0,float sh){vec3 H=normalize(uL+V);float nl=max(dot(N,uL),0.),nv=max(dot(N,V),.02),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
 float a=ro*ro,a2=a*a,d=nh*nh*(a2-1.)+1.;float D=a2/(3.1416*d*d+1e-5),k=(ro+1.)*(ro+1.)*.125,G=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));float f=f0+(1.-f0)*pow(1.-vh,5.);
 return al*(uAmb*(.66+.34*N.y)+uKey*nl*sh*.62)+uKey*min(D*G*f,6.)*nl*sh;}
// 눈과 얼음 속으로 스며든 빛
vec3 sss(vec3 al,vec3 N,vec3 V,float thick,float sh){float w=max((dot(N,uL)+.55)/1.55,0.);float t=pow(max(dot(V,-normalize(uL+N*.35)),0.),3.)*thick;
 vec3 sc=mix(uKey,vec3(.55,.75,1.),.35);return al*(sc*w*w*.34*(.45+.55*sh)+uKey*t*.75*(.35+.65*sh)+uZen*.12);}
`;
const SKYF=`
vec3 skyf(vec3 d){float e=d.y,s=max(dot(normalize(vec3(d.x,1e-4,d.z)),uSun),0.);
vec3 c=mix(uHor,uMid,smoothstep(.02,.3,e));c=mix(c,uZen,smoothstep(.22,.75,e));float az=atan(d.x,-d.z);
vec2 g=vec2(az*60.,e*70.);float st=step(.982,h21(floor(g)))*smoothstep(.4,.0,length(fract(g)-.5));c+=st*uStar*smoothstep(.15,.5,e)*(.6+.8*h21(floor(g)+3.));
if(uAur>0.){for(int i=0;i<3;i++){float fi=float(i),w=texture2D(uNoise,vec2(az*.16+fi*.31,uTime*.006+fi*.2)).r;float e0=.12+.34*w+fi*.07;float ray=texture2D(uNoise,vec2(az*1.7+fi*.4+w*.5,uTime*.011)).r;
 float b=smoothstep(e0-.025,e0+.015,e)*exp(-max(e-e0,0.)*(5.+4.*ray))*smoothstep(.25,.75,ray)*smoothstep(.03,.12,e);c+=mix(vec3(.15,1.25,.62),vec3(.62,.25,1.15),smoothstep(0.,.32,e-e0))*b*uAur*1.15;}}
vec2 q=vec2(az*.477465,1./(e+.16)*.16);float n=texture2D(uNoise,q*vec2(1.,2.2)+uTime*.0012).r*.6+texture2D(uNoise,q*vec2(2.66667,6.)-uTime*.001).r*.28+texture2D(uNoise,q*vec2(7.,15.)).r*.12;
float n2=texture2D(uNoise,q*vec2(1.,2.2)+uTime*.0012+uSun.xz*.03+vec2(0.,.02)).r;float cl=smoothstep(.45,.7,n)*smoothstep(.0,.1,e)*(1.-smoothstep(.5,.95,e));
float rim=clamp((n-n2)*3.+.5,0.,1.);vec3 cc=mix(uZen*.9+uMid*.15,uCloud*1.15,rim*smoothstep(.78,.5,n)*(.4+.75*s)*(1.-smoothstep(.12,.65,e)));cc+=uSunC*pow(s,24.)*.5*(1.-smoothstep(.0,.3,e));
c=mix(c,cc,cl*.82);c+=uSunC*pow(s,10.)*exp(-max(e,0.)*9.)*.5;
float dd=max(dot(d,uSunD),0.);c+=uSunC*uDisc*(smoothstep(.99935,.9997,dd)*7.*(1.-cl*.7)+pow(dd,220.)*.9+pow(dd,28.)*.22);
return mix(c,fogc(d),smoothstep(.05,-.02,e));}
`;
const mat=(vs,fs,o={})=>new T.ShaderMaterial(Object.assign({uniforms:Object.assign({},U,o.u||{}),vertexShader:'precision highp float;\n'+vs,fragmentShader:'precision highp float;\n'+COMMON+fs},(delete o.u,o)));
// 가산 합성이면서 알파(모션 블러 마스크)는 건드리지 않는다
const ADD={blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false};
const OVER={blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,transparent:true};

/* HDR 하늘 */
const sky=new T.Mesh(new T.SphereGeometry(2000,40,24),mat(`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}`,SKYF+`
varying vec3 vD;void main(){gl_FragColor=vec4(skyf(normalize(vD))+(h21(gl_FragCoord.xy)-.5)/220.,1.);}`,{side:T.BackSide,depthWrite:false}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(tag(sky,LR));

/* 소품용 재질: 정점색, 발광, 눈의 투과광 */
const solid=mat(`attribute vec3 color;attribute float aE;varying vec3 vC,vN,vW;varying float vE;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
p=modelMatrix*p;vW=p.xyz;vN=normalize(mat3(modelMatrix)*n);vC=color;vE=aE;gl_Position=projectionMatrix*viewMatrix*p;}`,`
varying vec3 vC,vN,vW;varying float vE;void main(){vec3 V=normalize(uCam-vW),n=normalize(vN);if(dot(n,V)<0.&&vE>=0.)n=-n;float wh=smoothstep(.55,.9,min(vC.r,min(vC.g,vC.b)));
vec3 c=pbr(vC,n,V,mix(.55,.8,wh),.04,1.)+sss(vC,n,V,.8,1.)*wh;gl_FragColor=vec4(fog(mix(c,vC*(1.+vE*.9),clamp(vE,0.,1.)),vW),1.);}`,{side:T.DoubleSide});
function merge(parts){ // {g,c,e,p,r,s}
  const P=[],N=[],K=[],E=[],m=new T.Matrix4,nm=new T.Matrix3,v=new V3,q=new T.Quaternion,e=new T.Euler;
  for(const a of parts){let g=a.g.index?a.g.toNonIndexed():a.g;const c=C(a.c||'#fff');
    m.compose(new V3(...(a.p||[0,0,0])),q.setFromEuler(e.set(...(a.r||[0,0,0]))),new V3(...(a.s||[1,1,1])));nm.getNormalMatrix(m);
    const p=g.attributes.position,n=g.attributes.normal;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);K.push(c.r,c.g,c.b);E.push(a.e||0)}}
  const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(K,3));o.setAttribute('aE',new T.Float32BufferAttribute(E,1));return o}
const box=(w,h,d,x,y,z,c,e,r)=>({g:new T.BoxGeometry(w,h,d),p:[x,y,z],c,e,r});

/* ---------- 자동차 ---------- */
// 단면을 앞뒤로 이어 붙인 차체. st: [z, 반폭, 바닥, 어깨, 지붕]
function loft(st,sharp=.8){
  const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  const S=[];for(let i=0;i<st.length-1;i++)for(let k=0;k<5;k++){const t=k/5,g=j=>st[cl(j,0,st.length-1)];S.push(st[0].map((_,q)=>q?cr(g(i-1)[q],g(i)[q],g(i+1)[q],g(i+2)[q],t):lerp(g(i)[0],g(i+1)[0],t)))}
  S.push(st[st.length-1]);
  const ring=([z,w,b,s,t])=>{const h=[[0,b],[w*.8,b],[w*.95,b+(s-b)*.12],[w,b+(s-b)*.45],[w*.985,b+(s-b)*.8],[w*.93,s],[w*sharp,s+(t-s)*.55],[w*.5,s+(t-s)*.92],[0,t]];
    return h.concat(h.slice(1,-1).reverse().map(p=>[-p[0],p[1]])).map(p=>[p[0],p[1],z])};
  const P=[],I=[],n=16;S.forEach(s=>ring(s).forEach(p=>P.push(...p)));
  for(let i=0;i<S.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;I.push(a,a+n,b,b,a+n,b+n)}
  for(const [r,f] of[[0,0],[S.length-1,1]]){const s=S[r],k=P.length/3;P.push(0,(s[2]+s[4])/2,s[0]);for(let j=0;j<n;j++){const a=r*n+j,b=r*n+(j+1)%n;f?I.push(k,b,a):I.push(k,a,b)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  // 바깥 방향 확인
  const p=g.attributes.position,m=g.attributes.normal,mid=(S.length>>1)*n+3;if(p.getX(mid)*m.getX(mid)<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(I);g.computeVertexNormals()}
  return g}
const cyl=(r,w,seg=20)=>{const g=new T.CylinderGeometry(r,r,w,seg);g.rotateZ(Math.PI/2);return g};
const WP=[];const wheelParts=(x,y,z,r)=>{WP.push([x,y,z,r]);const s=Math.sign(x)||1,o=[{g:cyl(r,.27),p:[x,y,z],c:'#191820'},{g:cyl(r*.68,.03),p:[x+s*.135,y,z],c:'#c9cfda'},{g:cyl(r*.6,.03),p:[x+s*.139,y,z],c:'#1a1c24'}];
  for(let i=0;i<5;i++)o.push({g:new T.BoxGeometry(.03,r*1.24,.05),p:[x+s*.148,y,z],r:[i*Math.PI/5,0,0],c:'#dfe4ee'});return o};
// 차는 PBR(클리어코트)이고, 알파 0으로 모션 블러에서 빠진다
const noBlur=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=0.;')};return m};
const std=o=>noBlur(new T.MeshPhysicalMaterial(o));
const darkM=std({vertexColors:true,roughness:.22,metalness:.35}),glowM=noBlur(new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.7,1.7,1.7)})),bodyM=std({vertexColors:true,roughness:.34,metalness:.25});
/* 고를 수 있는 차. st: [최고 속도, 가속, 드리프트, 무게, 니트로] 1~10
   모양은 칠하는 몸통(body), 유리와 부품(dark), 발광부(light)로 나눠 만든다 */
const arch=(z,r,x,y=.36)=>[-1,1].map(s=>({g:cyl(r,.05,24),p:[s*x,y,z],c:'#07070b'}));
const pair=(f)=>[-1,1].flatMap(f);
const pipe=(x,y,z,r=.066)=>pair(s=>[{g:cyl(r,.16),p:[s*x,y,z-.03],r:[0,Math.PI/2,0],c:'#6d7080'},{g:cyl(r*.76,.17),p:[s*x,y,z-.028],r:[0,Math.PI/2,0],c:'#08080c'}]);
const lampF=(x,y,z,w=.34,a=.4)=>pair(s=>[box(w,.05,.05,s*x,y,z,'#dff4ff',1,[0,-s*a,0])]);
const round=(x,y,z,r,c)=>({g:(()=>{const g=new T.CylinderGeometry(r,r,.05,18);g.rotateX(Math.PI/2);return g})(),p:[x,y,z],c,e:1});
const wing=(w,y,z,d,c='#0c0c14',e=.14)=>[box(w,.05,d,0,y,z,c),...pair(s=>[box(.05,e,d+.06,s*w/2,y,z,c)])];
const four=(x1,z1,r1,x2,z2,r2)=>pair(s=>[...wheelParts(s*x1,r1,z1,r1),...wheelParts(s*x2,r2,z2,r2)]);
// 새 차 운전사용: 타원 공, 눈(흰자와 눈동자)
const egg=(rx,ry,rz,x,y,z,c,r)=>({g:new T.SphereGeometry(1,12,9).scale(rx,ry,rz),p:[x,y,z],c,r});
const eyes=(y,z,dx,r=.075)=>pair(s=>[egg(r,r*1.15,r*.6,s*dx,y,z,'#ffffff'),egg(r*.5,r*.6,r*.35,s*dx,y,z-r*.45,'#0c0a0a')]);
const KARTS=[
 {id:'rudolph',name:'루돌프',type:'GT 쿠페',st:[5,5,6,5,5],say:'모난 데 없는 균형형. 처음이라면 이 차예요.',w:1.95,l:4.4,tail:[.66,.74,2.25],ex:[.6,.41,2.26],plate:[.53,2.185],make:()=>({
  body:[{g:loft([[-2.24,.6,.3,.42,.47],[-2.12,.8,.21,.52,.58],[-1.8,.9,.17,.64,.7],[-1.35,.985,.17,.77,.79],[-.8,.92,.17,.77,.87],[0,.9,.17,.79,.91],[.7,.95,.17,.85,.94],[1.3,1.03,.18,.93,.97],[1.75,1.02,.22,.94,.98],[2.05,.97,.4,.91,.96],[2.17,.9,.46,.86,.92]])},
   {g:loft([[-.12,.5,1.17,1.21,1.235],[.1,.57,1.16,1.235,1.285],[.5,.57,1.16,1.24,1.29],[.85,.5,1.14,1.18,1.22]])},box(.16,.09,.2,-1.05,.93,-.42),box(.16,.09,.2,1.05,.93,-.42)],
  dark:[{g:loft([[-1,.58,.78,.83,.85],[-.5,.7,.78,1.03,1.1],[0,.7,.78,1.17,1.255],[.5,.69,.78,1.17,1.26],[1.05,.63,.78,1.05,1.12],[1.62,.52,.78,.93,.97]]),c:'#0a0a14'},
   box(1.66,.25,.06,0,.725,2.155,'#0b0a12'),box(1.26,.24,.3,0,.36,2.02,'#101018'),...[-.36,-.12,.12,.36].map(x=>box(.03,.2,.2,x,.31,2.12,'#22222c')),
   ...wing(1.9,1.2,1.98,.3),...pair(s=>[box(.05,.26,.14,s*.6,1.07,1.95,'#15151d')]),...pipe(.6,.4,2.18),box(1.86,.07,3,0,.17,0,'#0c0c12'),...arch(-1.35,.4,.995),...arch(1.32,.415,1.03),...four(.895,-1.35,.34,.93,1.32,.35)],
  light:[...pair(s=>[0,1,2].map(i=>box(.3-.03*i,.035,.03,s*(.64+.03*i),.79-.065*i,2.185,'#ff2438',1,[0,0,s*.16]))),box(1,.014,.03,0,.79,2.185,'#ff4a5a',1),...lampF(.64,.56,-2.08)]})},
 {id:'bunny',name:'눈토끼',type:'핫해치',st:[3,8,7,2,6],say:'작고 가벼워서 툭 치고 나가요. 몸싸움은 피하세요.',w:1.75,l:3.75,tail:[.6,.82,1.88],ex:[.42,.36,1.9],plate:[.56,1.845],make:()=>({
  body:[{g:loft([[-1.86,.58,.32,.58,.64],[-1.74,.75,.24,.69,.77],[-1.3,.87,.2,.81,.88],[-.7,.85,.2,.84,.93],[.5,.86,.2,.88,.97],[1.2,.91,.2,.92,1],[1.62,.87,.3,.92,1],[1.82,.79,.42,.88,.95]])},
   {g:loft([[-.42,.54,1.3,1.35,1.38],[-.1,.63,1.34,1.41,1.47],[.8,.63,1.34,1.42,1.485],[1.42,.58,1.32,1.38,1.43]])},box(1.3,.05,.34,0,1.42,1.55),...pair(s=>[box(.15,.1,.18,s*.93,1,-.5),box(.09,.5,.13,s*.6,1.17,1.55,0,0,[-.62,0,0])])],
  dark:[{g:loft([[-1,.56,.85,.9,.93],[-.45,.67,.85,1.24,1.34],[.3,.7,.85,1.35,1.44],[1.1,.68,.85,1.34,1.43],[1.58,.62,.85,1.1,1.15],[1.72,.57,.85,.98,1]]),c:'#0b0b15'},
   ...pair(s=>[box(.17,.012,1.5,s*.17,1.487,.45,'#f4f6fb'),box(.17,.012,.7,s*.17,.915,-1.05,'#f4f6fb',0,[-.1,0,0])]),box(1.1,.2,.2,0,.36,1.74,'#101018'),box(1.1,.16,.1,0,.42,-1.8,'#101018'),...pipe(.42,.36,1.84,.055),box(1.6,.06,2.5,0,.2,0,'#0c0c12'),...arch(-1.12,.36,.87,.32),...arch(1.12,.36,.905,.32),...four(.77,-1.12,.31,.8,1.12,.31)],
  light:[...pair(s=>[round(s*.6,.82,1.83,.12,'#ff2438'),round(s*.6,.82,1.836,.05,'#ffd9c0'),round(s*.56,.66,-1.78,.12,'#eaf6ff')])]})},
 {id:'bear',name:'북극곰',type:'픽업트럭',st:[6,3,4,9,5],say:'육중한 덩치. 부딪히면 상대가 밀려나요.',w:2.25,l:4.95,tail:[.92,1.02,2.48],ex:[.7,.5,2.5],plate:[.72,2.425],cam:.35,make:()=>({
  body:[{g:loft([[-2.42,.84,.6,1,1.06],[-2.28,1,.52,1.1,1.16],[-1.6,1.05,.46,1.17,1.23],[-.8,1.02,.46,1.19,1.25],[.8,1.02,.46,1.2,1.25],[1.7,1.05,.46,1.2,1.25],[2.28,1.01,.56,1.18,1.23],[2.4,.95,.62,1.14,1.19]],.92)},
   {g:loft([[-.42,.74,1.72,1.78,1.8],[-.1,.84,1.76,1.85,1.9],[.55,.84,1.76,1.86,1.91],[.92,.78,1.72,1.77,1.8]],.92)},...pair(s=>[box(.2,.18,.2,s*1.14,1.36,-.62),box(.1,.09,1.02,s*1.06,1,-1.5),box(.1,.09,1.02,s*1.06,1,1.48),box(.09,.62,.12,s*.84,1.5,.9)])],
  dark:[{g:loft([[-1,.8,1.15,1.21,1.24],[-.5,.89,1.15,1.7,1.78],[.45,.89,1.15,1.78,1.86],[.9,.87,1.15,1.7,1.77],[1.06,.84,1.15,1.21,1.24]],.92),c:'#0b0b15'},box(1.72,.1,1.18,0,1.245,1.72,'#0a0a10'),
   ...pair(s=>[box(.09,.55,.09,s*.78,1.5,1.22,'#c9cfda',0,[-.25,0,0]),box(.08,.5,.08,s*.42,.92,-2.5,'#c9cfda'),box(.5,.06,.05,s*.3,1.86,-.42,'#15151d')]),box(1.64,.09,.09,0,1.77,1.15,'#c9cfda'),box(1.3,.08,.08,0,1.14,-2.5,'#c9cfda'),box(2,.24,.2,0,.56,-2.42,'#15151d'),box(2,.22,.18,0,.56,2.4,'#15151d'),box(1.5,.3,.05,0,.86,-2.4,'#0d0d14'),
   ...pipe(.7,.46,2.42,.075),box(1.9,.1,3.4,0,.42,0,'#0c0c12'),...arch(-1.5,.56,1.045,.5),...arch(1.48,.56,1.045,.5),...four(.95,-1.5,.48,.95,1.48,.48)],
  light:[...pair(s=>[box(.14,.34,.04,s*.86,.98,2.41,'#ff2438',1),box(.34,.15,.05,s*.72,.98,-2.36,'#eaf6ff',1,[0,-s*.25,0]),...[.2,.55].map(x=>box(.24,.1,.06,s*x,1.96,-.42,'#fff0c8',1))])]})},
 {id:'icicle',name:'고드름',type:'드리프트 쿠페',st:[4,5,9,4,5],say:'코너에서 태어난 차. 미끄러질수록 니트로가 쌓여요.',w:1.95,l:4.5,tail:[.6,.78,2.26],ex:[.5,.36,2.3],plate:[.57,2.225],make:()=>({
  body:[{g:loft([[-2.26,.74,.28,.48,.54],[-2.14,.87,.2,.58,.63],[-1.35,.97,.15,.73,.78],[-.7,.9,.15,.77,.83],[.7,.9,.15,.83,.88],[1.35,1,.16,.88,.93],[2,.94,.3,.9,.95],[2.2,.88,.42,.87,.92]],.93)},
   {g:loft([[-.18,.54,1.16,1.2,1.225],[.05,.6,1.17,1.235,1.275],[.55,.6,1.17,1.24,1.285],[.82,.55,1.14,1.19,1.225]],.93)},box(1.72,.06,.26,0,.965,2.1,0,0,[.22,0,0]),...pair(s=>[box(.16,.09,.18,s*1.02,.92,-.5),box(.07,.62,.1,s*.59,1.045,1.13,0,0,[-1.16,0,0])])],
  dark:[{g:loft([[-.98,.6,.76,.8,.83],[-.3,.67,.76,1.12,1.2],[.5,.67,.76,1.18,1.26],[.95,.63,.76,1.1,1.16],[1.5,.56,.76,.9,.93]],.93),c:'#0b0b15'},
   box(1.62,.24,.05,0,.76,2.19,'#0b0a12'),box(1.4,.2,.2,0,.38,2.08,'#101018'),box(1.3,.16,.1,0,.36,-2.2,'#101018'),box(1.9,.04,.3,0,.16,-2.18,'#0c0c14'),box(.62,.05,.5,0,.8,-1.35,'#0c0c14'),
   ...wing(1.62,1.3,1.86,.26),...pair(s=>[box(.04,.36,.1,s*.46,1.12,1.88,'#c9cfda'),box(.02,.13,2.1,s*.955,.52,0,'#f4f6fb'),box(.02,.05,2.1,s*.956,.4,0,'#8fe9ff')]),...pipe(.5,.35,2.22,.085),box(1.84,.07,3,0,.15,0,'#0c0c12'),...arch(-1.38,.395,.975),...arch(1.34,.405,1.005),...four(.88,-1.38,.34,.91,1.34,.345)],
  light:[...pair(s=>[round(s*.48,.77,2.205,.085,'#ff2438'),round(s*.7,.77,2.205,.085,'#ff2438'),box(.3,.09,.05,s*.62,.56,-2.17,'#eaf6ff',1,[0,-s*.25,0])])]})},
 {id:'blizzard',name:'눈보라',type:'랠리카',st:[5,8,9,6,5],lock:['drift',8,'한 경기에서 드리프트 부스터 8번'],say:'눈길이 집인 랠리 머신. 코너 탈출이 빨라요.',w:2,l:4.25,tail:[.68,.92,2.12],ex:[.3,.42,2.16],plate:[.66,2.075],cam:.12,make:()=>({
  body:[{g:loft([[-2.1,.64,.36,.6,.66],[-1.98,.84,.3,.72,.79],[-1.4,.98,.26,.86,.92],[-.75,.92,.26,.88,.97],[.6,.92,.26,.93,1.01],[1.3,1.01,.26,.98,1.04],[1.85,.96,.36,.98,1.04],[2.05,.88,.48,.94,1]])},
   {g:loft([[-.42,.55,1.36,1.41,1.44],[-.1,.64,1.4,1.47,1.53],[.75,.64,1.4,1.48,1.54],[1.3,.58,1.36,1.42,1.47]])},box(.42,.13,.42,0,1.56,.1),...pair(s=>[box(.17,.11,.2,s*1.02,1.06,-.5),box(.1,.07,.76,s*.985,.8,-1.32),box(.1,.07,.76,s*1.01,.81,1.3)])],
  dark:[{g:loft([[-1.02,.58,.9,.95,.98],[-.46,.69,.9,1.3,1.4],[.3,.71,.9,1.41,1.5],[1,.69,.9,1.4,1.49],[1.55,.62,.9,1.12,1.17],[1.72,.57,.9,1.02,1.05]]),c:'#0b0b15'},box(.34,.08,.03,0,1.56,-.12,'#050508'),
   ...wing(1.84,1.66,1.86,.36,'#f2f4fa',.3),...wing(1.7,1.46,1.8,.2,'#f2f4fa',.05),...pair(s=>[box(.05,.6,.16,s*.55,1.34,1.72,'#15151d',0,[.3,0,0]),box(.24,.3,.03,s*.86,.3,2.02,'#d3122a'),box(.24,.3,.03,s*.86,.3,-.78,'#d3122a'),box(.02,.34,1.1,s*.955,.68,0,'#f4f6fb')]),...pair(s=>[box(.17,.012,1.5,s*.2,1.556,.55,'#f4f6fb')]),
   box(1.3,.22,.2,0,.46,1.98,'#101018'),box(1.2,.2,.1,0,.44,-2.04,'#101018'),...pipe(.3,.42,2.08,.07),box(1.8,.08,2.9,0,.27,0,'#0c0c12'),...arch(-1.32,.44,.985,.4),...arch(1.3,.44,1.015,.4),...four(.89,-1.32,.38,.92,1.3,.38)],
  light:[...pair(s=>[box(.16,.26,.04,s*.74,.9,2.06,'#ff2438',1),box(.32,.1,.05,s*.62,.7,-1.99,'#eaf6ff',1,[0,-s*.35,0]),round(s*.18,.76,-2.09,.1,'#fff0c8'),round(s*.42,.76,-2.07,.1,'#fff0c8')])]})},
 {id:'blackice',name:'블랙아이스',type:'슈퍼카',st:[9,6,6,5,7],lock:['win',3,'서로 다른 코스 3곳에서 1위'],say:'직선에서는 아무도 못 따라와요.',w:2.05,l:4.65,tail:[.7,.72,2.28],ex:[.18,.5,2.3],plate:[.36,2.2],make:()=>({
  body:[{g:loft([[-2.38,.66,.2,.28,.32],[-2.18,.9,.14,.38,.43],[-1.4,1.01,.12,.62,.66],[-.75,.94,.12,.66,.74],[.35,.97,.12,.78,.85],[1.3,1.07,.13,.87,.92],[1.9,1.04,.26,.87,.92],[2.2,.95,.46,.82,.87]],.93)},
   {g:loft([[-.42,.46,.97,1,1.02],[-.1,.52,1,1.05,1.085],[.35,.51,1,1.05,1.09],[.75,.44,.95,1,1.03]],.93)},...pair(s=>[box(.18,.06,.16,s*1.05,.88,-.55),box(.1,.16,1.1,s*.42,.95,1.35,0,0,[.1,0,0])])],
  dark:[{g:loft([[-1.42,.46,.6,.66,.68],[-.6,.63,.62,.92,1],[.05,.64,.66,1.01,1.075],[.75,.57,.66,.95,1.01],[1.7,.44,.66,.86,.9]],.93),c:'#07070f'},
   box(1.78,.2,.05,0,.72,2.19,'#08080e'),box(1.6,.26,.3,0,.32,2.04,'#0d0d14'),...[-.6,-.36,.36,.6].map(x=>box(.03,.26,.34,x,.28,2.1,'#24242e')),...pair(s=>[box(.05,.3,.62,s*.985,.58,.62,'#07070b',0,[0,s*.08,0]),box(.5,.14,.1,s*.55,.27,-2.22,'#07070b',0,[0,-s*.25,0])]),
   ...[0,1,2,3].map(i=>box(.7,.02,.12,0,.93-.02*i,1.2+i*.2,'#15151d')),box(1.76,.045,.26,0,1.03,2.06,'#0c0c14'),...pair(s=>[box(.04,.18,.14,s*.6,.95,2.04,'#15151d')]),box(1.96,.04,.3,0,.12,-2.2,'#0c0c14'),...pipe(.18,.5,2.21,.075),box(1.9,.06,3.2,0,.13,0,'#0c0c12'),...arch(-1.42,.395,1.005),...arch(1.36,.42,1.075),...four(.9,-1.42,.34,.96,1.36,.36)],
  light:[...pair(s=>[box(.5,.03,.03,s*.62,.765,2.22,'#ff2438',1),box(.26,.03,.03,s*.8,.7,2.22,'#ff2438',1,[0,0,s*.75]),box(.26,.03,.03,s*.56,.7,2.22,'#ff2438',1,[0,0,-s*.75]),box(.42,.035,.05,s*.66,.42,-2.16,'#dff4ff',1,[0,-s*.45,s*.2])])]})},
 {id:'comet',name:'혜성',type:'포뮬러',st:[8,9,7,1,9],lock:['finish',8,'서로 다른 코스 8곳 완주'],say:'종잇장처럼 가볍고 번개처럼 빨라요. 스치기만 해도 날아가요.',w:2,l:5,tail:[.03,.52,2.42],ex:[.1,.6,2.2],make:()=>({
  body:[{g:loft([[-2.52,.12,.2,.3,.34],[-1.7,.2,.2,.44,.49],[-.9,.3,.18,.56,.62],[-.2,.36,.16,.6,.66],[.3,.36,.16,.62,.7],[.9,.33,.16,.7,.94],[1.5,.24,.2,.6,.8],[2.15,.13,.32,.5,.58]])},...pair(s=>[{g:loft([[-.25,.16,.2,.46,.5],[.1,.27,.16,.52,.57],[.8,.25,.16,.48,.53],[1.6,.1,.18,.32,.36]]),p:[s*.5,0,0]}]),{g:loft([[.35,.12,.8,1,1.04],[.55,.14,.8,1.04,1.1],[1.1,.08,.75,.9,.95]])}],
  dark:[{g:new T.SphereGeometry(.17,14,10),p:[0,.84,.12],c:'#f4f6fb'},box(.26,.06,.06,0,.86,-.05,'#0a0a12'),{g:loft([[-.45,.2,.55,.62,.64],[.05,.25,.55,.68,.71],[.4,.22,.55,.7,.74]]),c:'#07070b'},
   {g:(()=>{const g=new T.TorusGeometry(.33,.028,8,22,Math.PI);g.rotateX(Math.PI/2);g.scale(.8,1,1.2);return g})(),p:[0,.93,.1],r:[0,0,0],c:'#1a1a24'},box(.035,.3,.035,0,.8,-.32,'#1a1a24',0,[.3,0,0]),
   box(1.84,.03,.42,0,.14,-2.42,'#0c0c14'),box(1.8,.03,.18,0,.2,-2.24,'#f4f6fb'),...pair(s=>[box(.03,.2,.52,s*.92,.2,-2.38,'#0c0c14')]),...wing(1.36,.98,2.24,.3,'#0c0c14',.42),box(1.34,.03,.2,0,1.09,2.34,'#f4f6fb',0,[-.4,0,0]),box(.05,.5,.2,0,.74,2.2,'#15151d'),
   box(1.3,.05,3,0,.12,.3,'#0c0c12'),box(1,.16,.3,0,.2,2.2,'#101018'),...pair(s=>[-1.62,1.6].flatMap(z=>[box(.62,.035,.05,s*.5,.42,z-.16,'#1a1a24',0,[0,s*.2,s*.05]),box(.62,.035,.05,s*.5,.3,z+.16,'#1a1a24',0,[0,-s*.2,0])])),...pipe(.1,.6,2.12,.05),
   ...pair(s=>[...[.0,.13].flatMap(o=>[...wheelParts(s*(.78+o),.35,-1.62,.35),...wheelParts(s*(.76+o),.37,1.6,.37)])])],
  light:[box(.09,.16,.04,0,.52,2.42,'#ff2438',1),...pair(s=>[box(.03,.12,.04,s*.67,.98,2.41,'#ff2438',1),box(.5,.02,.03,s*.62,.225,-2.62,'#dff4ff',1)])]})},
 {id:'aurora',name:'오로라',type:'르망 프로토타입',st:[9,8,8,6,8],lock:['ice',1,'★5 빙하 나선에서 1위'],say:'빙하를 정복한 사람만 타는 차.',w:2.05,l:4.8,tail:[.82,.6,2.42],ex:[.24,.34,2.42],flame:[.2,1.15,.7],make:()=>({
  body:[{g:loft([[-2.42,.84,.14,.27,.31],[-2.15,.99,.1,.46,.52],[-1.45,1.03,.1,.69,.74],[-.85,.96,.1,.52,.6],[.25,.95,.1,.56,.64],[1.25,1.03,.1,.74,.79],[1.95,1.02,.2,.7,.75],[2.36,.98,.36,.62,.66]])},{g:loft([[-.32,.3,.9,.95,.98],[0,.35,.94,1,1.04],[.5,.31,.94,.99,1.03],[1.2,.2,.8,.88,.92]])},{g:new T.BoxGeometry(.035,.42,1.35),p:[0,.95,1.62]}],
  dark:[{g:loft([[-1.05,.32,.5,.6,.64],[-.45,.44,.5,.9,.99],[.15,.45,.5,.96,1.045],[1,.34,.5,.82,.9],[2.05,.1,.5,.66,.7]]),c:'#07070f'},...pair(s=>[box(.46,.22,.9,s*.62,.6,-.35,'#08080e',0,[0,0,s*.12]),box(.04,.34,1.7,s*.955,.33,-.15,'#0c0c14')]),
   ...wing(1.96,1.14,2.3,.34,'#0c0c14',.34),...pair(s=>[box(.04,.5,.16,s*.5,.9,2.2,'#15151d')]),box(1.8,.24,.06,0,.5,2.37,'#08080e'),box(1.7,.22,.3,0,.26,2.24,'#0d0d14'),...[-.7,-.42,.42,.7].map(x=>box(.03,.24,.34,x,.24,2.3,'#24242e')),box(2,.04,.26,0,.1,-2.36,'#0c0c14'),...pipe(.24,.34,2.36,.07),
   box(1.9,.06,3.5,0,.11,0,'#0c0c12'),...arch(-1.45,.39,1.025),...arch(1.4,.41,1.03),...four(.92,-1.45,.34,.92,1.4,.355)],
  light:[...pair(s=>[box(.03,.05,2.1,s*.985,.5,-.1,'#38ffb0',1),box(.03,.025,2.1,s*.985,.44,-.1,'#a060ff',1),box(.04,.24,.04,s*.84,.55,2.4,'#ff2438',1),box(.2,.03,.04,s*.74,.66,2.4,'#ff2438',1),...[0,1,2].map(i=>box(.24-.04*i,.03,.05,s*(.74+.03*i),.44+.06*i,-2.17+.06*i,'#dff4ff',1,[0,-s*.4,0]))]),box(.05,.035,1.3,0,1.17,1.62,'#38ffb0',1),box(1.9,.02,.03,0,1.17,2.47,'#a060ff',1)]})},
 // 크레딧으로 사는 차(buy). 차마다 운전사(who)와 특기(perk: 파츠와 같은 효과 이름)가 있다. 운전사는 앞(-z)을 본다
 {id:'sled',name:'썰매 택배',type:'배달 버기',who:'뽀득',st:[5,7,6,6,6],buy:500,perk:{st:.35},pk:'출발할 때 니트로가 절반 넘게 차 있어요',say:'펭귄 택배기사 뽀득의 차. 한 번도 늦은 적이 없대요.',hi:'뽀득: 오늘도 제시간에 도착할게요!',w:1.9,l:3.95,tail:[.62,1.32,1.7],ex:[.36,.38,1.96],plate:[.62,1.965],cam:.2,make:()=>{const B='#1d2030',Wh='#f4f4f8',O='#ff9a2a',R='#e8303c';return{
  body:[{g:loft([[-1.95,.56,.3,.55,.62],[-1.75,.8,.24,.66,.74],[-1.2,.9,.22,.78,.84],[-.4,.9,.22,.8,.86],[.5,.92,.22,.82,.88],[1.5,.92,.24,.82,.88],[1.95,.86,.32,.8,.86]])},box(1.6,.72,1.1,0,1.22,1.18),...pair(s=>[box(.16,.09,.2,s*.92,.9,-1.2)])],
  dark:[box(1.64,.06,1.14,0,1.6,1.18,'#f4f6fb'),...pair(s=>[box(.02,.12,1.12,s*.81,1.02,1.18,'#f4f6fb'),box(.02,.28,.28,s*.81,1.3,1.18,'#ffd23c')]),
   box(.56,.34,.46,-.34,1.8,1.05,'#c8955a'),box(.46,.3,.4,.3,1.78,1.28,'#b9844c'),box(.58,.05,.1,-.34,1.98,1.05,'#e9d3a6'),box(.48,.05,.09,.3,1.94,1.28,'#e9d3a6'),box(.36,.24,.3,.02,2.06,1.15,'#d9a870'),
   box(1.28,.3,.04,0,1.06,-.78,'#0b0b15',0,[-.4,0,0]),box(1.5,.06,.06,0,1.22,-.84,'#c9cfda'),box(1.7,.24,.2,0,.4,-1.9,'#15151d'),box(1.4,.2,.12,0,.42,1.95,'#15151d'),
   // 운전사 뽀득: 펭귄 택배기사
   {g:new T.TorusGeometry(.2,.035,8,20),p:[0,1.14,-.5],r:[-.7,0,0],c:'#15151d'},box(.05,.05,.32,0,1.02,-.38,'#15151d',0,[-.7,0,0]),
   egg(.36,.42,.33,0,1.15,-.02,B),egg(.26,.32,.18,0,1.12,-.2,Wh),egg(.3,.28,.28,0,1.62,-.06,B),egg(.2,.17,.12,0,1.6,-.27,Wh),{g:new T.ConeGeometry(.075,.22,8).rotateX(-Math.PI/2),p:[0,1.53,-.42],c:O},
   ...eyes(1.67,-.3,.1,.055),egg(.28,.1,.28,0,1.84,-.05,R),box(.3,.03,.2,0,1.8,-.32,R),{g:new T.TorusGeometry(.25,.065,8,20),p:[0,1.39,-.04],r:[Math.PI/2,0,0],c:R},
   box(.12,.08,.36,.12,1.36,.22,R,0,[.5,0,0]),...pair(s=>[egg(.09,.26,.13,s*.38,1.18,-.22,B,[.8,0,s*.55])]),
   ...pipe(.36,.38,1.95),box(1.78,.07,2.9,0,.17,0,'#0c0c12'),...arch(-1.2,.4,.91),...arch(1.15,.41,.93),...four(.83,-1.2,.33,.85,1.15,.34)],
  light:[...pair(s=>[round(s*.56,.62,-1.955,.11,'#fff2c8'),box(.16,.22,.04,s*.62,1.32,1.74,'#ff2438',1)]),box(.5,.06,.04,0,1.55,1.74,'#ffb14a',1)]}}},
 // 차 자체가 캐릭터인 카트. rig는 따로 움직이는 부품(축 at을 기준으로 돈다), fx는 부스터 연출, round는 둥근 몸(벽·장애물에 미끄러져 튕긴다)
 {id:'bungeo',name:'팥붕',type:'붕어빵 카트',st:[6,7,9,3,6],buy:1200,perk:{dq:.3},fx:'steam',pk:'꼬리를 흔들며 헤엄치듯 드리프트해서, 드리프트 부스터가 빨리 모여요',say:'갓 구운 붕어빵 카트. 속에 팥이 가득해서 부스터를 쓰면 따끈한 김이 모락모락 나요.',hi:'팥붕: 바삭하게 달려 볼까요? 팔딱!',w:1.95,l:4.1,tail:[.3,.78,1.3],ex:[.2,.66,1.45],flame:[1.6,.9,.35],cam:.2,
  rig:{kind:'tail',at:[0,.8,1.22],make:()=>{const G='#d9923a',E='#a8601f';return{body:[],dark:[egg(.09,.22,.24,0,0,.1,G),egg(.05,.34,.46,0,.24,.42,G,[-.55,0,0]),egg(.05,.34,.46,0,-.16,.42,G,[.55,0,0]),
   ...[-.2,-.07,.07,.2].map((y,i)=>box(.11,.025,.5,0,y*1.6+.05,.44,E,0,[(i-1.5)*-.32,0,0]))]}}},make:()=>{const G='#d9923a',E='#b06a26',D='#8a4a18',P='#5e1f1c',
  st=[[-2.2,.28,.55,.74,.86],[-2,.6,.4,.82,1.06],[-1.6,.84,.32,.88,1.26],[-1,.96,.3,.92,1.36],[-.3,.97,.3,.92,1.33],[.4,.89,.32,.9,1.23],[1,.66,.38,.86,1.06],[1.35,.42,.48,.8,.93]],
  hw=z=>{for(let i=0;i<st.length-1;i++)if(z<=st[i+1][0]){const t=(z-st[i][0])/(st[i+1][0]-st[i][0]);return lerp(st[i][1],st[i+1][1],t)}return st.at(-1)[1]};return{
  // 종이 봉투를 허리에 두른다: 고른 색이 칠해지는 곳
  body:[{g:loft([[-.75,1,.28,.93,1.38],[-.1,1.01,.29,.93,1.37]],.75)}],
  dark:[{g:loft(st,.75),c:G},{g:loft(st.map(([z,w])=>[z,w+.09,.8,.81,.83]),.98),c:E},
   // 비늘: 양옆에 붕어빵 틀 자국
   ...pair(s=>[[-.35,1.08],[.05,1.05],[.45,1.0],[-.15,.9],[.25,.88],[.65,.86],[.05,.72],[.45,.7]].filter(([z])=>z<-.75||z>-.1).map(([z,y])=>egg(.025,.11,.13,s*(hw(z)*.955),y,z,E))),
   ...pair(s=>[[.2,1.12],[.55,1.0],[.85,.9]].map(([z,y])=>egg(.025,.1,.12,s*(hw(z)*.955),y,z,E))),
   // 얼굴: 옆눈, 볼, 웃는 입
   ...pair(s=>[egg(.05,.17,.17,s*.86,1.06,-1.42,'#ffffff'),egg(.04,.1,.1,s*.9,1.05,-1.47,'#1a1210'),egg(.02,.035,.035,s*.93,1.1,-1.51,'#ffffff'),egg(.025,.06,.11,s*.9,.78,-1.62,'#ff8a8a'),
    egg(.05,.16,.32,s*.95,.62,-.95,G,[0,0,s*.7]),box(.02,.03,.28,s*1.0,.6,-.95,E,0,[0,0,s*.7])]),
   {g:new T.TorusGeometry(.2,.035,6,16,Math.PI),p:[0,.7,-2.08],r:[0,0,Math.PI],c:D},egg(.06,.05,.03,0,.92,-2.12,D),
   // 등지느러미와 베어 문 자리의 팥
   egg(.045,.3,.62,0,1.42,-.55,G),...[-.85,-.55,-.25].map(z=>box(.05,.22,.025,0,1.5,z,E,0,[.2,0,0])),
   egg(.3,.12,.24,.42,1.1,.72,P),egg(.08,.06,.07,.55,1.2,.62,'#7a2a26'),egg(.07,.05,.06,.3,1.19,.82,'#7a2a26'),egg(.32,.08,.27,.42,1.05,.72,'#f0c68a'),
   box(1.72,.07,3,0,.2,-.4,'#0c0c12'),...pipe(.2,.62,1.38,.06),...four(.82,-1.3,.33,.8,.92,.32)],
  light:[...pair(s=>[round(s*.3,.52,-2.03,.07,'#fff2c8'),round(s*.24,.78,1.33,.06,'#ff2438')])]}}},
 {id:'clunker',name:'덜컹이',type:'몬스터 트럭',who:'땅콩',st:[5,4,5,10,7],buy:1600,perk:{sh:1},pk:'한 판에 한 번은 장애물에 맞아도 버텨요',say:'너구리 정비사 땅콩이 고철로 만든 차. 덜컹거려도 절대 안 멈춰요.',hi:'땅콩: 덜컹덜컹, 그래도 간다!',w:2.35,l:4.45,tail:[.8,1.2,2.16],ex:[.78,2.05,1.55],flame:[1.2,.6,.2],plate:[.98,2.19],cam:.45,make:()=>{const G='#8c8c94',M='#2a2a32',Wt='#f0eee8',Cg='#3a3d48';return{
  body:[{g:loft([[-2.15,.88,.8,1.08,1.14],[-1.95,.98,.74,1.18,1.24],[-1.2,1.02,.72,1.24,1.3],[0,1.03,.72,1.26,1.32],[1.2,1.03,.72,1.26,1.32],[1.95,1,.76,1.24,1.3],[2.15,.94,.82,1.2,1.26]],.94)},...pair(s=>[box(.32,.12,1.1,s*1.08,1.3,-1.35),box(.32,.12,1.1,s*1.08,1.3,1.35)])],
  dark:[box(.6,.03,.5,.4,1.335,-1.45,'#a0603a'),box(.5,.42,.03,-.55,.98,2.17,'#8a9098'),...pair(s=>[box(.03,.34,.5,s*1.035,1.0,s*.5,s>0?'#a0603a':'#6a8a5a')]),
   box(2.1,.3,.3,0,.82,-2.24,'#2a2c34'),...[-.7,-.35,0,.35,.7].map(x=>box(.05,.32,.05,x,.82,-2.4,'#8a8d98')),box(1.7,.28,.2,0,.9,2.22,'#2a2c34'),
   ...pair(s=>[box(.07,.9,.07,s*.82,1.75,-.55,Cg),box(.07,.9,.07,s*.82,1.75,.75,Cg),box(.07,.07,1.3,s*.82,2.2,.1,Cg),{g:new T.CylinderGeometry(.07,.09,1.1,10),p:[s*.78,1.55,1.55],c:'#8a8d98'}]),box(1.7,.07,.07,0,2.2,-.55,Cg),box(1.7,.07,.07,0,2.2,.75,Cg),
   {g:new T.CylinderGeometry(.28,.28,.55,14),p:[.45,1.6,1.5],c:'#4a8a4a'},{g:new T.CylinderGeometry(.29,.29,.04,14),p:[.45,1.62,1.5],c:'#d9d9d9'},{g:cyl(.38,.22,18).rotateZ(Math.PI/2).rotateX(Math.PI/2),p:[-.35,1.45,1.78],c:'#191820'},
   box(.62,.06,.14,-.35,1.78,1.55,'#c9cfda',0,[0,.6,0]),
   // 운전사 땅콩: 너구리 정비사
   {g:new T.TorusGeometry(.2,.035,8,20),p:[0,1.62,-.35],r:[-.7,0,0],c:'#15151d'},
   egg(.36,.4,.32,0,1.62,.1,G),egg(.24,.28,.15,0,1.6,-.08,Wt),egg(.3,.27,.28,0,2.08,.06,G),box(.52,.1,.1,0,2.11,-.17,M),egg(.15,.11,.13,0,2.0,-.17,Wt),egg(.05,.04,.04,0,2.02,-.3,'#1c1210'),
   ...eyes(2.12,-.21,.11,.05),...pair(s=>[egg(.1,.1,.06,s*.22,2.32,.1,G),egg(.06,.06,.04,s*.22,2.32,.065,M),egg(.09,.22,.1,s*.36,1.66,-.12,G,[.9,0,s*.5])]),
   box(.4,.07,.3,0,2.32,.05,'#e8303c',0,[-.15,0,0]),box(.32,.03,.2,0,2.29,.3,'#e8303c'),
   ...[...Array(7)].map((_,i)=>egg(.12,.12,.15,-.6-i*.04,1.5-i*.05,.5+i*.17,i%2?M:G)),
   box(2,.1,3.2,0,.62,0,'#0c0c12'),...pair(s=>[-1.35,1.35].flatMap(z=>[box(.5,.08,.08,s*.7,.6,z,'#8a8d98',0,[0,0,s*.35])])),...four(1.06,-1.35,.55,1.06,1.35,.55)],
  light:[...pair(s=>[round(s*.55,2.28,-.58,.11,'#fff2c8'),round(s*.62,.88,-2.4,.09,'#fff2c8'),box(.16,.22,.04,s*.8,1.2,2.2,'#ff2438',1),{g:new T.CylinderGeometry(.075,.075,.03,10),p:[s*.78,2.11,1.55],c:'#ffb14a'}])]}}},
 {id:'flush',name:'콸콸이',type:'변기 카트',st:[7,6,9,5,7],buy:2400,round:1,fx:'water',pk:'드리프트 특화 카트예요. 몸이 둥글어서 벽이나 장애물에 부딪혀도 미끄러지듯 튕겨 나가요',say:'늘 반짝반짝한 변기 카트. 부스터를 쓰면 뚜껑이 들썩이고 물을 콸콸 뿜으며 달려요.',hi:'콸콸이: 준비 완료! 물 내려갑니다~',w:1.95,l:4,tail:[.5,1.3,1.57],ex:[.42,.5,1.86],flame:[.35,.95,2.4],cam:.3,
  rig:{kind:'lid',at:[0,1.1,.3],make:()=>({body:[{g:new T.CylinderGeometry(.7,.7,.08,28),p:[0,.04,-.92],s:[1,1,1.32]},box(.3,.05,.12,0,.02,-1.86)],dark:[{g:new T.CylinderGeometry(.5,.5,.02,24),p:[0,.09,-.92],s:[1,1,1.3],c:'#ffffff'},...pair(s=>[{g:cyl(.06,.2,10),p:[s*.35,0,0],c:'#c9cfda'}])]})},
  make:()=>{const W='#f4f6fa',Ch='#c9cfda',R='#2a2c38';return{
  // 고른 색은 변기 시트와 물탱크 뚜껑에 칠한다. 도자기는 늘 흰색
  body:[{g:new T.TorusGeometry(.62,.1,10,32).rotateX(Math.PI/2),p:[0,1.04,-.62],s:[1.08,1,1.42]},box(1.62,.12,.86,0,2,1.16)],
  dark:[{g:loft([[-1.92,.42,.32,.82,.98],[-1.72,.72,.26,.9,1.03],[-1.2,.9,.24,.96,1.05],[-.5,.94,.24,.98,1.06],[.2,.9,.26,.96,1.05],[.7,.8,.3,.92,1.02],[1.1,.66,.34,.88,.98]],.97),c:W},
   {g:new T.CylinderGeometry(.56,.42,.3,24),p:[0,.9,-.62],s:[1,1,1.4],c:'#d7e3ee'},{g:new T.CylinderGeometry(.5,.5,.02,24),p:[0,1.0,-.62],s:[1,1,1.38],c:'#5ab8f0'},
   {g:loft([[.62,.66,.95,1.86,1.95],[.8,.77,.92,1.9,1.98],[1.4,.77,.92,1.9,1.98],[1.56,.66,.95,1.86,1.95]],.96),c:W},
   box(.26,.06,.06,-.86,1.78,.82,Ch),egg(.07,.07,.07,-.99,1.78,.82,Ch),
   // 휴지 스포일러와 뚫어뻥 안테나
   {g:cyl(.21,.9,20),p:[0,2.3,1.22],c:'#ffffff'},...pair(s=>[{g:cyl(.08,.02,12),p:[s*.455,2.3,1.22],c:'#b98a5a'},box(.05,.2,.05,s*.38,2.12,1.22,Ch)]),box(.5,.012,.62,0,2.2,1.6,'#ffffff',0,[-.55,0,0]),
   {g:new T.CylinderGeometry(.025,.025,.7,8),p:[.55,2.4,1.42],c:'#8a5a34'},{g:new T.SphereGeometry(.15,14,10,0,Math.PI*2,0,Math.PI/2),p:[.55,2.72,1.42],r:[Math.PI,0,0],c:'#e8303c'},
   // 얼굴: 변기 앞쪽이 얼굴이다
   ...pair(s=>[egg(.16,.2,.06,s*.19,.74,-1.93,'#ffffff'),egg(.08,.11,.04,s*.17,.72,-1.98,'#1a1c28'),egg(.03,.035,.02,s*.14,.78,-2.01,'#ffffff'),egg(.08,.05,.04,s*.36,.5,-1.86,'#ff9aa8'),box(.2,.04,.04,s*.2,.99,-1.9,'#1a1c28',0,[0,0,s*-.22])]),
   {g:new T.TorusGeometry(.13,.028,6,16,Math.PI),p:[0,.48,-1.95],r:[0,0,Math.PI],c:'#1a1c28'},
   // 범퍼카처럼 몸을 두른 고무 띠, 물 분사구
   {g:new T.TorusGeometry(1,.11,8,44).rotateX(Math.PI/2),p:[0,.42,-.2],s:[.94,1,1.82],c:R},...pair(s=>[{g:new T.CylinderGeometry(.11,.14,.3,14).rotateX(Math.PI/2),p:[s*.42,.5,1.72],c:Ch},{g:new T.CylinderGeometry(.08,.08,.02,14).rotateX(Math.PI/2),p:[s*.42,.5,1.875],c:'#0a0a10'}]),
   box(1.5,.08,3,0,.2,-.2,'#0c0c12'),...four(.78,-1.2,.32,.8,1.12,.34)],
  light:[...pair(s=>[round(s*.55,.42,-1.98,.08,'#fff2c8'),round(s*.5,1.3,1.59,.08,'#ff2438')]),{g:new T.CylinderGeometry(.07,.07,.02,14).rotateX(Math.PI/2),p:[0,1.6,1.59],c:'#5ab8f0'}]}}},
 // 단체전 크레딧이나 코드로만 여는 차. 몸은 털색 그대로, 고른 색은 권투 장갑과 조끼에 칠한다
 {id:'kangpu',name:'캥푸',type:'개사기차',st:[13,13,10,9,13],lock:['kp',1,'팀전 크레딧 3,000개 또는 비밀 코드'],say:'이건 반칙이에요. 니트로를 켜면 폴짝 뛰어서 앞차를 넘어가요.',w:2,l:4.5,tail:[.7,.78,2.02],ex:[.42,.42,2.1],cam:.45,hop:1,flame:[1.3,.55,.12],make:()=>{const F='#b8743a',L='#f0cf9d',D='#7d4a22',ball=(rx,ry,rz,x,y,z,c,r)=>({g:new T.SphereGeometry(1,18,13).scale(rx,ry,rz),p:[x,y,z],c,r});return{
  body:[...pair(s=>[ball(.33,.31,.36,s*.72,.98,-2.2),ball(.13,.15,.17,s*.47,1.08,-2.24),{g:cyl(.24,.16,16).rotateY(Math.PI/2),p:[s*.72,.96,-1.86]}]),{g:loft([[-1.42,.4,.62,1,1.2],[-1.1,.76,.5,1.12,1.42],[-.6,.92,.44,1.14,1.36],[-.1,.955,.42,1.08,1.28],[.16,.93,.44,1.04,1.22]],.9)},box(.6,.05,.5,0,1.36,1.02,0,0,[.35,0,0])],
  dark:[{g:loft([[-1.95,.46,.36,.72,.86],[-1.6,.8,.26,.9,1.05],[-1,.88,.22,1,1.2],[-.2,.9,.2,1.02,1.2],[.5,.96,.2,1.12,1.4],[1.1,1,.24,1.14,1.42],[1.65,.9,.32,1,1.2],[2.02,.6,.44,.8,.92]]),c:F},
   {g:loft([[-1.98,.34,.34,.6,.7],[-1.7,.6,.25,.78,.92],[-1.3,.66,.24,.84,.98]]),p:[0,-.02,-.06],c:L},
   // 목과 머리
   ball(.36,.62,.4,0,1.5,-1.12,F,[-.35,0,0]),ball(.4,.4,.48,0,2.08,-1.34,F),ball(.25,.23,.4,0,1.95,-1.76,L),ball(.12,.09,.09,0,2.03,-2.13,'#1c1210'),
   ...pair(s=>[ball(.1,.12,.07,s*.24,2.2,-1.68,'#ffffff'),ball(.055,.07,.05,s*.235,2.19,-1.735,'#0c0a0a'),ball(.13,.5,.1,s*.27,2.72,-1.12,F,[.16,0,-s*.24]),ball(.075,.37,.06,s*.272,2.72,-1.2,'#f0a9a0',[.16,0,-s*.24]),
    // 큰 허벅지와 발
    ball(.36,.56,.68,s*.94,.9,1.02,F),ball(.2,.13,.62,s*1.04,.36,.62,L),
    {g:cyl(.105,.82,10),p:[s*.72,1.16,-1.62],r:[0,Math.PI/2,.42],c:F}]),
   // 꼬리: 뒤로 뻗어 올라간다
   ...[...Array(24)].map((_,i)=>{const t=i/23,r=.35-.25*t;return ball(r,r,r*1.1,0,1.02+1.02*t**2.3,1.62+1.3*Math.sin(t*1.45),t>.8?D:F)}),
   // 주머니 속 새끼
   {g:loft([[-.02,.4,1.12,1.5,1.62],[.3,.46,1.1,1.56,1.7],[.7,.42,1.1,1.46,1.56]]),c:L},ball(.25,.25,.27,0,1.86,.3,'#d49355'),ball(.13,.11,.17,0,1.8,.06,L),...pair(s=>[ball(.07,.24,.055,s*.15,2.16,.38,'#d49355',[.1,0,-s*.25]),ball(.035,.045,.03,s*.1,1.92,.07,'#0c0a0a')]),
   box(1.1,.22,.05,0,.72,2.03,'#5a3417'),...pipe(.42,.42,2.02,.1),box(1.7,.07,3,0,.18,0,'#0c0c12'),...arch(-1.28,.4,.93),...arch(1.3,.42,1.05),...four(.86,-1.28,.35,.96,1.3,.37)],
  light:[...pair(s=>[round(s*.7,.78,1.98,.13,'#ff2438'),round(s*.62,.62,-1.86,.12,'#eaf6ff')])]}}}];
// 드리프트(c): 모든 차에 똑같이 얹는 기본값(21, .317 같은 앞 숫자)만 바꾸고, 차마다의 차이(c-5 항)는 그대로 둔다
// 2027.01.02: 꺾임 21→21.8, 바깥으로 밀림 .317→.31. 시속 223km(DV)를 넘으면 밀리는 힘이 반도 안 늘어서(dh) 니트로 중에도 꺾인다
KARTS.forEach(k=>{const [a,b,c,d,e]=k.st;k.v=66.5+a*.7;k.vn=k.v+22*(.85+.03*e);k.acc=22*(.7+.06*b);k.bacc=30*(.8+.04*e);k.drain=.36*(1.2-.04*e);k.dl=21.8*(1+(c-5)*.04);k.dp=.31*(1-(c-5)*.05);k.dh=.45;k.fill=.21*(1+(c-5)*.16);k.scrub=.209*(1-(c-5)*.15);k.m=.4+.12*d});
// 새 차의 특기는 파츠 효과와 같은 이름(p_*)으로 차에 붙는다. 파츠를 끼우면 그 위에 더해진다
KARTS.forEach(k=>{for(const f in k.perk||{})if(f==='dq')k.dq=1+k.perk.dq;else k['p_'+f]=k.perk[f];if(k.round)k.scrub*=.8});
const kartGeo=k=>k.geo||(k.geo=(()=>{WP.length=0;const m=k.make(),wh=WP.slice();return{wh,body:merge(m.body),dark:merge(m.dark),light:merge(m.light)}})());
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t};
const KR='"IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif';
const plateM=noBlur(new T.MeshBasicMaterial({map:canvasTex(256,56,(x,w,h)=>{x.fillStyle='#e8ecf4';x.fillRect(0,0,w,h);x.fillStyle='#1c3f9e';x.fillRect(0,0,24,h);x.fillStyle='#15151c';x.font='700 44px '+KR;x.textAlign='center';x.textBaseline='middle';x.fillText('26눈 1230',w/2+12,h/2+3)}),color:'#c9c4dc'}));
const plateG=new T.PlaneGeometry(.52,.115);
function raceCar(hex,ki=0){const k=KARTS[ki],G=kartGeo(k),o=new T.Group,p=std({color:C(hex),roughness:.36,metalness:.55,clearcoat:1,clearcoatRoughness:.05});
  o.add(new T.Mesh(G.body,p),new T.Mesh(G.dark,darkM),new T.Mesh(G.light,glowM));if(k.plate){const pl=new T.Mesh(plateG,plateM);pl.position.set(0,k.plate[0],k.plate[1]);o.add(pl)}
  let rig=null;if(k.rig){const g=k.rigGeo||(k.rigGeo=(()=>{const m=k.rig.make();return{body:merge(m.body||[]),dark:merge(m.dark||[])}})());rig=new T.Group;rig.position.set(...k.rig.at);rig.add(new T.Mesh(g.body,p),new T.Mesh(g.dark,darkM));o.add(rig)}
  tag(o,LS,LR);o.userData={p,ki,kind:'race',w:k.w,l:k.l,tail:k.tail,ex:k.ex,m:k.m,hop:k.hop,rig,rk:k.rig&&k.rig.kind};return o}
// 움직이는 부품: 붕어빵 꼬리는 늘 살랑이고 드리프트하면 크게 흔든다. 변기 뚜껑은 부스터를 쓰면 들썩인다
function rigTick(u,dr,bo,dt){const r=u.userData.rig;if(!r)return;if(u.userData.rk==='tail')r.rotation.y=Math.sin(time*(dr?15:6))*(dr?.55:.2);else{const a=bo?.55+.5*Math.abs(Math.sin(time*16)):0;r.rotation.x=damp(r.rotation.x,a,bo?30:8,dt||.016)}}
// 일반 차량
const sedan=(c,extra=[])=>({m:1.05,w:1.9,l:4.6,tail:[.72,.82,2.32],body:merge([{g:loft([[-2.3,.66,.32,.6,.66],[-2.1,.84,.24,.72,.78],[-1.4,.92,.2,.86,.92],[-.7,.92,.2,.9,.97],[.8,.92,.2,.93,.99],[1.7,.92,.22,.95,1.02],[2.15,.88,.3,.93,1],[2.3,.8,.4,.86,.93]]),c},
  {g:loft([[-1.05,.6,.9,.95,.97],[-.4,.72,.9,1.32,1.41],[.3,.73,.9,1.4,1.48],[.9,.72,.9,1.36,1.44],[1.7,.6,.9,1.02,1.05]]),c:'#11131f'},{g:loft([[-.35,.6,1.36,1.4,1.43],[0,.66,1.38,1.44,1.5],[.7,.66,1.38,1.44,1.5],[1,.6,1.34,1.38,1.41]]),c},
  box(1.5,.2,.05,0,.45,2.27,'#16161f'),box(.5,.12,.03,0,.66,2.31,'#dfe3ec'),...[-1,1].flatMap(s=>[...wheelParts(s*.82,.33,-1.4,.33),...wheelParts(s*.82,.33,1.42,.33)]),...extra]),
  light:merge([box(.42,.13,.05,-.62,.8,2.27,'#ff2a36',1),box(.42,.13,.05,.62,.8,2.27,'#ff2a36',1),box(.36,.12,.05,-.62,.68,-2.18,'#fff3d8',1),box(.36,.12,.05,.62,.68,-2.18,'#fff3d8',1),...extra.filter(e=>e.e)])});
const bus=c=>({m:3.2,w:2.6,l:11,tail:[1.05,1,5.55],body:merge([{g:loft([[-5.5,1.18,.4,2.9,3.05],[-5.3,1.26,.35,3.05,3.2],[5.3,1.26,.35,3.05,3.2],[5.5,1.2,.4,2.95,3.1]],.94),c},
  box(2.56,.95,10.2,0,2.1,0,'#12141f'),box(2.1,.95,.06,0,2.2,5.52,'#10121c'),box(2.2,1.2,.06,0,2,-5.52,'#10121c'),box(1.5,.7,.05,0,1.1,5.52,'#20232f'),box(2.3,.12,10.4,0,3.22,0,'#f3eefc'),...[-1,1].flatMap(s=>[...wheelParts(s*1.15,.48,-3.4,.48),...wheelParts(s*1.15,.48,3.2,.48)])]),
  light:merge([box(.24,.5,.05,-1.05,1.05,5.53,'#ff2a36',1),box(.24,.5,.05,1.05,1.05,5.53,'#ff2a36',1),box(1.3,.28,.05,0,2.86,5.53,'#ffb347',1),box(.4,.2,.05,-.9,.8,-5.53,'#fff3d8',1),box(.4,.2,.05,.9,.8,-5.53,'#fff3d8',1)])});
const truck=c=>({m:2.2,w:2.05,l:6,tail:[.85,.75,3.05],body:merge([{g:loft([[-3,.8,.4,1.2,1.3],[-2.8,.9,.35,1.7,1.8],[-2.3,.92,.35,1.95,2.05],[-1.5,.92,.35,1.95,2.05]],.92),c},box(1.7,.6,.3,0,1.6,-2.72,'#12141f'),
  box(2.05,2.1,4.3,0,1.85,.85,'#e9e6f2'),box(2.09,.3,4.34,0,1.4,.85,c),box(.03,1.9,.04,0,1.85,3.02,'#8a8798'),box(2,.1,4.3,0,2.95,.85,'#ffffff'),box(1.7,.25,.1,0,.6,2.98,'#22222c'),...[-1,1].flatMap(s=>[...wheelParts(s*.8,.36,-2.2,.36),...wheelParts(s*.8,.36,1.7,.36)])]),
  light:merge([box(.3,.14,.05,-.82,.72,3.04,'#ff2a36',1),box(.3,.14,.05,.82,.72,3.04,'#ff2a36',1),box(.3,.15,.05,-.65,.85,-3.02,'#fff3d8',1),box(.3,.15,.05,.65,.85,-3.02,'#fff3d8',1)])});
const lamp=[box(.5,.14,.2,0,1.56,.2,'#ffe9a8',1)];
const TYPES=[sedan('#e8842a',lamp),sedan('#d9dde6'),bus('#1f6fd0'),sedan('#2a2d3a'),truck('#2f62c9'),bus('#2f9a52'),sedan('#7e8798'),sedan('#e8842a',lamp),truck('#e4a020')];
function traffic(i){const t=TYPES[i%TYPES.length],o=new T.Group;o.add(new T.Mesh(t.body,bodyM),new T.Mesh(t.light,glowM));tag(o,LS,LR);o.userData=t;return o}

/* ---------- 조명과 환경맵 ---------- */
const hemi=new T.HemisphereLight('#fff','#222',.5),sunL=new T.DirectionalLight('#fff',.7),fill=new T.DirectionalLight('#fff',.5);
[hemi,sunL,fill].forEach(l=>{l.layers.enable(LS);l.layers.enable(LR)});scene.add(hemi,sunL,sunL.target,fill,fill.target);
const pm=new T.PMREMGenerator(R);let envRT;
const oc=new T.OrthographicCamera(-1,1,1,-1,0,1),qs=new T.Scene,quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
const pass=(m,t)=>{quad.material=m;R.setRenderTarget(t);R.render(qs,oc)};
const PV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const envEq=new T.WebGLRenderTarget(512,256,{type:FT,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,wrapS:T.RepeatWrapping,depthBuffer:false});
const envM=mat(PV,SKYF+`varying vec2 v;void main(){float a=(v.x-.5)*6.28318,e=(v.y-.5)*3.14159;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));vec3 c=skyf(normalize(vec3(d.x,abs(d.y)+.001,d.z)));gl_FragColor=vec4(d.y<0.?c*.35:c,1.);}`,{depthTest:false,depthWrite:false});
const carEnv=new T.Scene;carEnv.add(new T.Mesh(sky.geometry,mat(`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,SKYF+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=skyf(vec3(d.x,max(d.y,.01),d.z));
float b=step(d.y,.12+.12*step(.5,fract(atan(d.x,d.z)*3.)))*step(.3,abs(d.x));c=mix(c,uWall*.35+uAmb*.15,b*.8);c+=vec3(1.6,1.5,1.4)*smoothstep(.96,.985,d.y)+uKey*1.3*smoothstep(.1,.0,abs(d.y-.55))*step(.4,abs(d.x))+uHor*.7*smoothstep(.05,.0,abs(d.y-.32))*step(.2,d.z);c=mix(uRoad*uAmb*.6,c,smoothstep(-.03,.01,d.y));gl_FragColor=vec4(c,1.);}`,{side:T.BackSide})));
function sunDir(az){const e=course.el,a=az-(course.city?.17:.05);U.uSun.value.set(Math.sin(a),0,-Math.cos(a));U.uSunD.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));
  const s=.42;U.uL.value.set(Math.sin(a+s),.62+course.el*.6,-Math.cos(a+s)).normalize()}

/* ---------- 지형과 도로 재질 ---------- */
const HW=8.4;
const RV=`varying vec2 vU;varying vec3 vW,vN;void main(){vU=uv;vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,RF='varying vec2 vU;varying vec3 vW,vN;\n';
const roadM=mat(`attribute vec2 z;varying vec2 vU;varying vec3 vW,vN;varying vec2 vZ;void main(){vU=uv;vZ=z;vec4 p=vec4(position,1.);vW=p.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*p;}`,RF+`varying vec2 vZ;void main(){float x=vU.x,s=vU.y,hw=vZ.y;vec3 V=uCam-vW;float D=length(V);V/=D;
vec4 t1=texture2D(uRoadT,vec2(x,s)*.21),t2=texture2D(uRoadT,vec2(x,s)*.047+.37),ts=texture2D(uSnowT,vec2(x,s)*.16),ti=texture2D(uIceT,vec2(x,s)*.055);
float n1=texture2D(uNoise,vec2(x,s*.55)*.021).r,n2=texture2D(uNoise,vec2(x*.9,s*.12)*.13).r,n3=texture2D(uNoise,vec2(x,s*.5)*.31).r;
float tn=smoothstep(uTun.x-4.,uTun.x+4.,s)*(1.-smoothstep(uTun.y-4.,uTun.y+4.,s));
float patch1=step(.62,texture2D(uNoise,floor(vec2(x*.28,s*.05))*.137).r);
vec3 al=uRoad*(.5+.75*t1.b)*(.86+.28*n3)*(1.-.16*patch1)*(1.-.55*t2.a);
float lc=mod(x+7.2,3.6)-1.8,tr=smoothstep(.62,.28,abs(abs(lc)-.82));al*=1.-.2*tr;
al=mix(al,mix(vec3(.10,.25,.40),vec3(.34,.58,.76),ti.b*.8+.2*n1)+vec3(.45,.55,.6)*ti.a*.7,uIce);
float edge=smoothstep(hw-1.6,hw-.1,abs(x));
float cv=uSnow*(n1*.62+n2*.42+(1.-tr)*.12+edge*.5+(uSnow-.75)*.25);
float sn=clamp(smoothstep(.40,.60,cv-.3*uSnow+.16*ts.b*uSnow)*min(uSnow*1.1,1.)*(1.-.74*tr*(1.-edge)),0.,1.)*(1.-tn);
float ld=abs(mod(x+9.,3.6)-1.8),aa=fwidth(x)*.8+.01;float dash=max(step(fract(s/14.),.45),step(6.9,abs(x)));
float ln=smoothstep(.09+aa,.09-aa,ld)*dash*step(abs(x),7.6)*min(1.,.16/aa)*(.6+.55*t1.b)*(1.-.6*uIce);if(uCity<.5){float e=smoothstep(.1+aa,.1-aa,abs(abs(x)-hw+1.05)),m=smoothstep(.07+aa,.07-aa,abs(x))*step(fract(s/9.),.4);ln=max(e,m*.55)*(.6+.55*t1.b)*(1.-.5*uIce);}al=mix(al,uCity>.5&&x<-6.9?vec3(1.,.66,.14):vec3(.95),ln);
// 급커브 구간: 연석과 노면 화살표
float zf=smoothstep(.05,.3,abs(vZ.x));float cb=zf*smoothstep(hw-.85-aa,hw-.85+aa,abs(x));al=mix(al,mix(vec3(.95,.08,.08),vec3(.95),step(.5,fract(s/3.))),cb*.95);

float pud=smoothstep(.52,.7,n1+.12*tr)*uWet*(1.-sn);
vec2 nm=((t1.rg-.5)*1.5*(1.-pud*.92)*(1.-uIce)+(ti.rg-.5)*.7*uIce)*(1.-sn)+(ts.rg-.5)*2.2*sn;
if(uRain>0.){vec2 g=vW.xz*2.2,id=floor(g);float t=fract(uTime*1.4+h21(id));vec2 f=fract(g)-.5;float r=length(f);nm+=normalize(f+1e-4)*sin((r-t*.5)*38.)*smoothstep(.09,.0,abs(r-t*.5))*(1.-t)*.5*smoothstep(26.,6.,D);}
vec3 up=vN*sign(vN.y);vec3 N=normalize(up+vec3(nm.x,0.,nm.y)*exp(-D*.035));
float ro=mix(mix(.62,.3,clamp(uWet*.6*(.5+n1),0.,1.)),.05,pud);ro=mix(ro,.09+.3*ti.a,uIce);ro=mix(ro,.85,sn);
vec3 snA=uGround*(.86+.2*ts.b);al=mix(al,snA,sn);
float sh=mix(shadow(vW+up*.02),1.,tn);
vec3 c=pbr(al,N,V,ro,.04,sh)*(1.-.1*sn)+sss(snA,N,V,.7,sh)*sn;
float gl=smoothstep(.9,1.,texture2D(uSnowT,vW.xz*1.7+V.xz*.5).a);c+=uKey*gl*sn*.8*smoothstep(24.,4.,D)*sh;
c=mix(c,al*vec3(.95,.66,.4)*1.05,tn);
// 반사: 평면 반사(거울 렌더) + 환경맵 + 프레넬
vec3 rd=reflect(-V,N);rd.y=abs(rd.y);float ct=pow(max(dot(normalize(vec3(-V.x,0.,-V.z)),uSun),0.),10.);
vec3 rf=envL(rd,ro)*mix(1.,.34+.72*ct,uCity);
float bars=smoothstep(.55,1.,sin(s*.5236)*.5+.5)*smoothstep(2.4,.6,abs(abs(x)-5.4));rf=mix(rf,vec3(.24,.13,.08)+vec3(1.,.62,.28)*bars*.75,tn);
float pd=dot(vW-uPP,uPN),pk=uPl*exp(-pd*pd*.55)*smoothstep(150.,60.,D);
if(pk>.01){vec4 r=uRM*vec4(vW,1.);vec2 ru=r.xy/r.w+nm*vec2(.035,.10)/(1.+D*.05);float bl=.004+ro*.05;vec3 a=vec3(0.);float j=h21(gl_FragCoord.xy)-.5;
 for(int i=0;i<6;i++){float o=(float(i)-2.5+j)/3.;a+=min(texture2D(uRef,clamp(ru+vec2(o*bl*.25,o*bl),.002,.998)).rgb,vec3(3.));}rf=mix(rf,a/6.,pk);}
float ndv=max(dot(N,V),0.);float f=.03+.97*pow(1.-ndv,3.1);float gls=clamp(uWet*(.3+.75*n1+.3*pud+.2*tr)+uIce*.35,0.,1.15)*(1.-sn*.88);
c=mix(c,rf,clamp(f*gls*.9,0.,.93));
vec3 q=vW-uCarP;float a=dot(q,uCarD),b=length(q-uCarD*a);float hl=smoothstep(1.,9.,a)*smoothstep(58.,8.,a)*smoothstep(1.4+a*.2,.2+a*.05,b);c+=vec3(1.,.92,.78)*hl*(.09+.3*al)*(1.-.3*pud);
c*=1.-.62*smoothstep(1.45,.5,length(vec2(b*1.15,max(abs(a)-1.6,0.))));
gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
// 땅: 경사에 따라 바위와 눈을 섞고, 눈에는 투과광과 반짝임을 준다
const groundM=mat(RV,RF+`void main(){vec3 V=uCam-vW;float D=length(V);V/=D;vec3 N0=normalize(vN);N0*=sign(N0.y+1e-4);
vec4 s1=texture2D(uSnowT,vW.xz*.035),s2=texture2D(uSnowT,vW.xz*.21),r1=texture2D(uRockT,vec2(vW.x+vW.z,vW.y*1.6)*.03),r2=texture2D(uRockT,vec2(vW.x-vW.z,vW.y*1.5)*.11);
float n=texture2D(uNoise,vW.xz*.013).r;float rk=smoothstep(.86,.70,N0.y+(s1.b-.5)*.28+(uSnow-.9)*.1);if(uSnow<.05)rk=max(rk,.55*n);
vec3 Ns=normalize(N0+vec3((s1.r-.5)*1.2+(s2.r-.5)*.9,0.,(s1.g-.5)*1.2+(s2.g-.5)*.9)*exp(-D*.01)),Nr=normalize(N0+vec3((r1.r-.5)*2.+(r2.r-.5)*1.4,(r1.g-.5)*1.5,(r2.g-.5)*2.));
float sh=shadow(vW);vec3 sa=uGround*(.74+.36*n)*(.9+.2*s2.b),ra=uRock*(.45+.8*r1.b)*(.7+.5*r2.b);
vec3 cs=pbr(sa,Ns,V,.85,.04,sh)+sss(sa,Ns,V,.9,sh)*min(uSnow+uIce,1.);float gl=smoothstep(.9,1.,texture2D(uSnowT,vW.xz*1.3+V.xz*.5).a);cs+=uKey*gl*.7*smoothstep(40.,6.,D)*sh*min(uSnow,1.);
vec3 cr=pbr(ra,Nr,V,mix(.7,.25,uIce),.04,sh);cr=mix(cr,envL(reflect(-V,Nr),.35),uIce*(.12+.5*pow(1.-max(dot(Nr,V),0.),3.)))+sss(ra,Nr,V,1.2,sh)*uIce;
gl_FragColor=vec4(fog(mix(cs,cr,rk),vW),1.);}`,{side:T.DoubleSide});
// 방음벽: u는 벽을 따라 올라가는 높이(m)
const wallM=mat(RV,RF+`void main(){float y=vU.x,s=vU.y;vec3 V=normalize(uCam-vW);float n=texture2D(uNoise,vec2(s*.05,y*.2)).r;vec4 t=texture2D(uRockT,vec2(s,y)*.3);
vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;N=normalize(N+vec3((t.r-.5)*.7,(t.g-.5)*.7,0.));float aa=fwidth(s)*.7,sh=shadow(vW);
vec3 al=uWall*(.42+.3*n+.3*t.b);vec3 c=pbr(al,N,V,.7,.04,sh)+al*uKey*.1;
float px=abs(fract(s/4.)-.5)*4.,post=smoothstep(1.86-aa,1.92+aa,px),pan=step(1.05,y)*step(y,3.45);
vec3 gl=mix(envL(reflect(-V,normalize(vN*sign(dot(vN,V)))),.12),mix(uHor,uMid,.45),.45)*(.62+.22*n)+uAmb*.06;gl=mix(gl,gl*.74,step(.5,fract(y*.55)));c=mix(c,mix(gl,al*.5*uAmb,post),pan);
c=mix(c,c*.45,smoothstep(.07,.03,abs(y-1.05)));float red=smoothstep(.14,.1,abs(y-.62));c=mix(c,mix(vec3(.95,.42,.16),vec3(.9),step(.5,fract(s/3.)))*(uAmb*.6+.2),red*.8);
float cap=clamp((step(3.45,y)+smoothstep(.5,.0,y+n*.35)*.9)*min(uSnow*1.4,1.),0.,1.);vec3 sa=uGround*(.8+.25*t.b);c=mix(c,pbr(sa,N,V,.85,.04,sh)+sss(sa,N,V,1.,sh),cap);
gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
const medM=mat(RV,RF+`void main(){float y=vU.x,s=vU.y;vec3 V=normalize(uCam-vW);float n=texture2D(uNoise,vec2(s*.06,y)).r;vec4 t=texture2D(uRockT,vec2(s,y)*.35);vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;N=normalize(N+vec3(t.r-.5,t.g-.5,0.)*.8);
vec3 al=uWall*(.4+.28*n+.3*t.b);float st=smoothstep(.3,.36,y)*smoothstep(.62,.56,y)*step(.5,fract(s/6.));al=mix(al,vec3(1.,.7,.14),st);float sh=shadow(vW);vec3 c=pbr(al,N,V,.65,.04,sh)+al*uKey*.08+al*st*.2;
vec3 sa=uGround*(.8+.25*t.b);c=mix(c,pbr(sa,N,V,.85,.04,sh)+sss(sa,N,V,1.,sh),clamp((step(.86,y)+smoothstep(.3,.0,y+n*.2))*min(uSnow*1.4,1.),0.,1.));gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
// 가드레일: 빔과 기둥만 남기고 버린다
const railM=mat(RV,RF+`void main(){float y=vU.x,s=vU.y;float bm=step(.42,y)*step(y,.86),ps=step(.93,abs(fract(s/4.)-.5)*2.)*step(y,.86),sb=step(y,.34+.2*texture2D(uNoise,vec2(s*.03,.3)).r)*step(.05,uSnow);
if(bm+ps+sb<.5)discard;vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;N=normalize(N+vec3(0.,cos((y-.42)*28.)*.9*bm,0.));float sh=shadow(vW);
vec3 al=vec3(.62,.65,.7);vec3 c=pbr(al,N,V,.35,.5,sh)+envL(reflect(-V,N),.4)*.3;float rf=smoothstep(.1,.06,length(vec2((fract(s/8.)-.5)*8.,y-.64)));c=mix(c,vec3(2.2,.75,.12),rf);
vec4 t=texture2D(uSnowT,vec2(s,y)*.3);vec3 sa=uGround*(.8+.25*t.b);c=mix(c,pbr(sa,N,V,.85,.04,sh)+sss(sa,N,V,1.,sh),max(sb*(1.-bm),step(.8,y)*min(uSnow,1.)));gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
const tunM=mat(RV,RF+`void main(){float u=vU.x,s=vU.y;float n=texture2D(uNoise,vec2(s*.03,u*.1)).r;vec4 t=texture2D(uRockT,vec2(s,u)*.2);
float tile=.9+.1*step(.04,fract(s/2.4))*step(.05,fract(u/1.1));float l=.5+.5*sin(s*.5236);float st=min(u,23.-u);
vec3 c=mix(vec3(.62,.5,.42),vec3(.26,.2,.2)*(.6+.8*t.b),smoothstep(3.2,4.6,st))*tile*(.62+.25*n);c*=mix(vec3(.95,.62,.38),vec3(1.25,.86,.5),l);c+=vec3(1.,.66,.34)*pow(l,6.)*smoothstep(3.4,1.,st)*.16;
c=mix(c,vec3(.95,.5,.18),smoothstep(.12,.06,abs(st-1.5))*.8);float lamp=smoothstep(.55,.4,abs(st-7.6))*step(.5,fract(s/12.+.25));c=mix(c,vec3(3.4,2.5,1.4),lamp);
gl_FragColor=vec4(mix(c,vec3(.5,.3,.2),1.-exp(-length(vW-uCam)*.0028)),1.);}`,{side:T.DoubleSide});
const waterM=mat(RV,RF+`void main(){vec3 V=normalize(uCam-vW);float D=length(uCam-vW);vec2 a=texture2D(uSnowT,vW.xz*.022+uTime*vec2(.012,.007)).rg+texture2D(uSnowT,vW.xz*.061-uTime*vec2(.017,.02)).rg-1.;
vec3 N=normalize(vec3(a.x*.55,1.,a.y*.55));vec3 rd=reflect(-V,N);rd.y=abs(rd.y);float f=.04+.96*pow(1.-max(dot(N,V),0.),4.);vec3 c=mix(uZen*.45+vec3(0.,.02,.03),envL(rd,.12),f*.92);
c+=uSunC*pow(max(dot(rd,uSunD),0.),90.)*2.2*uDisc+pow(max(dot(rd,uL),0.),160.)*uKey*1.5;float fm=smoothstep(.70,.8,texture2D(uSnowT,vW.xz*.03+uTime*.01).b+a.x*.4);c+=uAmb*fm*.16;gl_FragColor=vec4(fog(c,vW),1.);}`);

/* 건물: 상자 하나에 창문을 셰이더로. 유리는 환경맵을 비추고 창틀은 노멀로 파인다 */
const BV=`attribute vec4 a,b;attribute vec2 c;varying vec2 vU;varying vec3 vN,vW;varying vec4 vI;varying vec2 vS;
void main(){vec3 l=position*b.xyz;float s=sin(c.x),k=cos(c.x);mat3 m=mat3(k,0.,-s,0.,1.,0.,s,0.,k);vec3 w=m*l+a.xyz;vW=w;vN=m*normal;
vU=abs(normal.x)>.5?vec2(l.z,l.y):vec2(l.x,l.y);vS=vec2(abs(normal.x)>.5?b.z:b.x,b.y);vI=vec4(a.w,c.y,abs(normal.x),normal.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const bldM=mat(BV,`
varying vec2 vU,vS;varying vec3 vN,vW;varying vec4 vI;void main(){float sd=floor(vI.x*64.+.5)/64.,ty=vI.y;vec3 n=normalize(vN),V=normalize(uCam-vW);
vec3 L=uAmb*(.72+.1*n.y)+uKey*max(dot(n,normalize(uSun+vec3(0.,.4,0.))),0.)*.6+uKey*max(-dot(n,uSun),0.)*.16;vec4 t=texture2D(uRockT,vU*.07+sd);
vec3 base=mix(uWall,vec3(1.),.12+.2*fract(sd*7.3))*(.86+.2*t.b);vec3 c=base*L*(.66+.22*smoothstep(0.,60.,vU.y));c*=.75+.25*smoothstep(-2.,10.,vU.y);
vec2 cs=ty>.5?vec2(2.2,3.6):vec2(3.4,3.);vec2 g=vec2(vU.x+vS.x*.5,vU.y)/cs;vec2 id=floor(g),f=fract(g);vec2 w=fwidth(g);float lod=clamp(max(w.x,w.y)*1.8-.35,0.,1.);
float win=ty>.5?1.:step(.5,vI.z);float ed=step(.8,g.x)*step(g.x,vS.x/cs.x-.8)*step(1.6,g.y)*step(g.y,vS.y/cs.y-.7);
vec2 q=ty>.5?smoothstep(vec2(.06)-w,vec2(.06)+w,f)*smoothstep(vec2(.94,.8)+w,vec2(.94,.8)-w,f):smoothstep(vec2(.13,.24)-w,vec2(.13,.24)+w,f)*smoothstep(vec2(.87,.8)+w,vec2(.87,.8)-w,f);
float m=mix(q.x*q.y,.42,lod)*win*ed;float h=h21(id+sd*91.7),h2=h21(id*1.7+sd*13.1);
vec3 nr=normalize(n+vec3(h-.5,h2-.5,h2-h)*.05);float fr=.12+.88*pow(1.-max(dot(nr,V),0.),4.);vec3 gls=mix(uHor,uMid,.5+.3*h)*(ty>.5?.3:.2)+envL(reflect(-V,nr),.15)*fr*(ty>.5?.75:.5);
vec3 on=(h2>.86?vec3(.62,.85,1.):h2>.55?vec3(1.,.9,.7):vec3(1.,.7,.32))*(.7+.55*h2)*(1.+.25*smoothstep(.7,.3,f.y));on*=.8+.2*step(.12,abs(fract(f.x*2.)-.5));
float lit=mix(step(1.-uLit,h),uLit*.55,lod);if(ty>.5)lit*=.75;c*=1.-.35*(1.-lod)*win*ed*(1.-q.x*q.y)*smoothstep(.76,.9,f.y);
c=mix(c,mix(gls,on,lit),m);
if(ty<.5){float sl=smoothstep(.9-w.y,.95+w.y,f.y)*(1.-lod);c=mix(c,base*L*.95,sl*win);
 float st=smoothstep(.7,.72,vU.y/vS.y)*step(vU.y/vS.y,.985);c=mix(c,c*mix(vec3(1.,.72,.6),vec3(.6,.75,1.1),step(.5,fract(sd*3.7))),st*(1.-win)*.8);}
if(ty>.5)c+=uHor*smoothstep(vS.y-1.6,vS.y-.4,vU.y)*1.3;
if(vI.w>.5)c=mix(base*L*.6,uGround*.7+uAmb*.25,min(uSnow*1.5,1.));
gl_FragColor=vec4(fog(c,vW),1.);}`);
// 컨테이너: 골판 노멀, 녹, 네온 띠
const conM=mat(BV,`varying vec2 vU,vS;varying vec3 vN,vW;varying vec4 vI;void main(){float sd=floor(vI.x*64.+.5)/64.;vec3 N=normalize(vN),V=normalize(uCam-vW);float yy=vU.y/2.6,lv=floor(yy),fy=fract(yy);float h=h21(vec2(lv,sd*57.));
vec3 al=h<.2?vec3(.72,.12,.14):h<.4?vec3(.08,.3,.62):h<.55?vec3(.86,.42,.08):h<.7?vec3(.1,.45,.4):h<.85?vec3(.55,.56,.62):vec3(.42,.12,.45);vec4 t=texture2D(uRockT,vU*.12+sd);
float w=fwidth(vU.x)*3.,cr=cos(vU.x*21.)*clamp(1.-w*3.,0.,1.);vec3 T1=normalize(cross(vec3(0.,1.,0.),N)+1e-4);N=normalize(N+T1*cr*.65*step(abs(vN.y),.5));al*=.62+.5*t.b;al=mix(al,vec3(.25,.1,.05),smoothstep(.62,.8,t.a*t.b+.1)*.6);
float ed=max(step(fy,.05),step(.95,fy));al*=1.-.55*ed*step(abs(vN.y),.5);vec3 c=pbr(al,N,V,.42,.05,shadow(vW));c+=envL(reflect(-V,N),.45)*(.05+.3*pow(1.-max(dot(N,V),0.),4.));
float neon=step(.8,h21(vec2(sd*31.,lv+4.)))*smoothstep(.07,.03,abs(fy-.88))*step(abs(vN.y),.5);c+=mix(vec3(.1,1.4,1.6),vec3(1.8,.25,1.),step(.5,h))*neon*1.6;gl_FragColor=vec4(fog(c,vW),1.);}`);
// 빙하 기둥: 두께에 따라 푸르게 비치는 투과광
const iceM=mat(`varying vec3 vN,vW,vO;void main(){vec4 p=vec4(position,1.);vO=position;vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vW=p.xyz;vN=normalize(n);gl_Position=projectionMatrix*viewMatrix*p;}`,`varying vec3 vN,vW,vO;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec4 t=texture2D(uIceT,vec2(vW.x+vW.z,vW.y)*.06);N=normalize(N+vec3(t.r-.5,t.g-.5,t.r-.5)*.9);
float nv=max(dot(N,V),0.);vec3 al=mix(vec3(.02,.22,.52),vec3(.32,.78,.98),t.b*.4+.6*vO.y);vec3 c=pbr(al,N,V,.18,.05,shadow(vW))*.8+sss(vec3(.2,.72,1.),N,V,2.4,1.)*(.4+.9*vO.y)+vec3(.0,.16,.3)*(.35+.65*(1.-nv));
c=mix(c,envL(reflect(-V,N),.1),.04+.6*pow(1.-nv,4.));c+=vec3(.5,.8,.95)*t.a*.3;c=mix(c,uGround*(uAmb*.7+uKey*.35),smoothstep(.16,.04,vO.y+(t.b-.5)*.1)*.8);gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
const canvasTex2=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t};
const dongT=canvasTex2(1024,512,(x,w,h)=>{x.fillStyle='#fff';x.font='700 104px "IBM Plex Sans KR","Noto Sans CJK KR",sans-serif';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<16;i++)x.fillText(101+i,(i%4+.5)*256,(Math.floor(i/4)+.5)*128)});
const dongM=mat(`attribute vec4 a;attribute float r;varying vec2 vU;varying vec3 vW;void main(){float i=floor(a.w);vU=vec2((uv.x+mod(i,4.))/4.,1.-(1.-uv.y+floor(i/4.))/4.);float s=sin(r),k=cos(r);vec3 l=vec3(position.x*k,position.y,-position.x*s);vW=l+a.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
`uniform sampler2D m;varying vec2 vU;varying vec3 vW;void main(){float k=texture2D(m,vU).a;if(k<.3)discard;gl_FragColor=vec4(fog(mix(uZen,uMid,.35)*.8,vW),1.);}`,{u:{m:val(dongT)},side:T.DoubleSide});
const signM=t=>mat(RV,`uniform sampler2D m;`+RF+`void main(){vec3 c=texture2D(m,vU).rgb;gl_FragColor=vec4(fog(c*(uAmb*.5+.6),vW),1.);}`,{u:{m:val(t)},side:T.DoubleSide});
// 급커브 갈매기 표지
const chevT=canvasTex2(128,128,(x)=>{x.fillStyle='#d3122a';x.fillRect(0,0,128,128);x.fillStyle='#fff';for(const o of[8,60]){x.beginPath();x.moveTo(o,14);x.lineTo(o+26,14);x.lineTo(o+60,64);x.lineTo(o+26,114);x.lineTo(o,114);x.lineTo(o+34,64);x.fill()}});
const chevM=mat(`attribute float d;varying vec2 vU;varying vec3 vW;varying float vS;void main(){vU=vec2(d>0.?uv.x:1.-uv.x,uv.y);vec4 p=instanceMatrix*vec4(position,1.);vW=p.xyz;vS=instanceMatrix[3].x+instanceMatrix[3].z;gl_Position=projectionMatrix*viewMatrix*p;}`,
`uniform sampler2D m;varying vec2 vU;varying vec3 vW;varying float vS;void main(){vec3 c=texture2D(m,vU).rgb;float p=.75+.6*smoothstep(.55,1.,sin(uTime*3.5-vS*.18));gl_FragColor=vec4(fog(c*p*1.05,vW),1.);}`,{u:{m:val(chevT)},side:T.DoubleSide});
/* ---------- 원경 ---------- */
const land=new T.Group,peaks=new T.Group;{
  const g=new T.PlaneGeometry(1500,190,90,16),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),v=(p.getY(i)+95)/190;const H=165*Math.exp(-(x*x)/(2*210*210))+58*Math.exp(-((x-420)**2)/(2*150*150))+50*Math.exp(-((x+430)**2)/(2*170*170))+7*Math.sin(x*.05)+4*Math.sin(x*.17);p.setXYZ(i,x,v*H-20,(1-v)*170)}
  g.computeVertexNormals();
  const h=new T.Mesh(g,mat(RV,RF+`void main(){float n=texture2D(uNoise,vU*vec2(9.,3.)).r,m=texture2D(uNoise,vU*vec2(30.,11.)).r;vec3 c=mix(uZen*.55,uMid*.42,n*.6);c+=uGround*uAmb*smoothstep(.55,.8,m)*.2*min(uSnow+.15,1.);
  float w=step(.985,h21(floor(vU*vec2(300.,60.))))*step(vU.y,.35);c+=vec3(1.,.75,.4)*w*uLit*1.5;gl_FragColor=vec4(mix(c,fogc(vW-uCam),.3+.45*(1.-vU.y)),1.);}`,{side:T.DoubleSide}));
  const lat=(pts,c,e)=>({g:new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),20),c,e});
  const t=new T.Mesh(merge([lat([[7,0],[4.6,20],[3.9,70]],'#6f7fd8',.55),lat([[3.9,68],[9,73],[10.5,77],[10.5,84],[8,88],[3,89]],'#cfd4f2',.35),lat([[10.6,78],[10.8,79],[10.8,82],[10.6,83]],'#ffe2a0',1.6),lat([[3,89],[7,92],[7,96],[2.4,98]],'#aab2e6',.35),lat([[2,98],[1.6,122],[.8,124],[.5,158],[0,160]],'#ff6f7e',.7)]),
    mat(`attribute vec3 color;attribute float aE;varying vec3 vC,vN,vW;varying float vE;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vE=aE;gl_Position=projectionMatrix*viewMatrix*p;}`,`varying vec3 vC,vN,vW;varying float vE;void main(){vec3 c=vC*mix(uAmb*(.5+.5*vN.x),vec3(1.),vE);gl_FragColor=vec4(mix(c,fogc(vW-uCam),.22),1.);}`,{side:T.DoubleSide}));
  t.position.set(0,136,40);t.scale.setScalar(1.25);land.add(h,t);h.renderOrder=-9;t.renderOrder=-8;
  // 설산 능선: 두 겹
  const rg=(rad,hi,seed)=>{const n=220,m=14,P=[],Q=[],I=[];for(let i=0;i<=n;i++){const a=i/n*6.28318,u=i/n;const r=1-Math.abs(fb(u*2+seed,seed)-.5)*2,H=hi*(.35+.65*fb(u+seed*2,.3+seed))*(.35+.85*r*r);
    for(let j=0;j<=m;j++){const v=j/m,k=rad+(1-v)*-210+(fb(u*9+seed,v*.8)-.5)*130*(1-v),y=H*Math.pow(v,1.25)+(fb(u*16,v+seed)-.5)*70*v*(1-v)*2-40*(1-v);P.push(Math.sin(a)*k,y,-Math.cos(a)*k);Q.push(u,v)}}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.setIndex(I);g.computeVertexNormals();return g};
  const pk=k=>mat(`uniform float sea;`+RV.replace('vec4(position,1.)','vec4(position.x,sea>.5?mix(-90.,position.y,smoothstep(-.05,.6,-sin(uv.x*6.28318))):position.y,position.z,1.)'),`uniform float haze,sea;`+RF+`void main(){vec3 N=normalize(vN);if(N.y<0.)N=-N;vec4 r=texture2D(uRockT,vU*vec2(26.,3.)),q=texture2D(uRockT,vU*vec2(70.,9.));N=normalize(N+vec3(r.r-.5,(r.g-.5)*.6,r.g-.5)*1.5+vec3(q.r-.5,0.,q.g-.5)*.7);
   float sn=smoothstep(.42,.6,N.y+(vU.y-.4)*.45+(q.b-.5)*.3);vec3 V=normalize(uCam-vW);vec3 al=mix(uRock*(.4+.7*r.b),uGround,sn);vec3 c=al*(uAmb*.7+uKey*max(dot(N,uL),0.)*.95)+sss(al,N,V,.5,1.)*sn*.6;gl_FragColor=vec4(mix(c,fogc(vW-uCam),clamp(haze+(1.-vU.y)*.5+uFogD*30.,0.,.96)),1.);}`,{u:{haze:val(k),sea:val(0)},side:T.DoubleSide});
  const a=new T.Mesh(rg(1650,520,.13),pk(.42)),b=new T.Mesh(rg(1150,270,.57),pk(.2));a.renderOrder=-9;b.renderOrder=-8;peaks.add(a,b);
  for(const o of[land,peaks]){o.traverse(x=>x.frustumCulled=false);scene.add(tag(o,LR))}}

/* ---------- 트랙 ---------- */
let DS=2.5,S0=-300,LAP=0;let trk,world,course,lampS=[],chunks=[],zones=[],turns=[],minY=0,beam=null,feat=null;
const smp={x:0,y:0,z:0,h:0,k:0,g:0,w:8.4};
// 닫힌 서킷이면 s는 바퀴를 넘어 계속 늘어나고, 읽을 때만 한 바퀴 안으로 접는다
const lapS=s=>LAP?((s%LAP)+LAP)%LAP:s;
// X3: 도로가 뒤집히는 코스. 표본마다 진행(t), 위(n), 오른쪽(r) 방향을 따로 갖는다
let X3=false;const K0=['x','y','z','h','k','g','w'],K3=[...K0,'tx','ty','tz','nx','ny','nz','rx','ry','rz','st'];
let BR=null;
function sample(s,o=smp){if(BR){const l=lapS(s);if(l>BR.a&&l<BR.b){const f=(l-BR.a)/BR.ds,i=Math.min(BR.n-1,f|0),t=f-i;for(const k of K3)o[k]=lerp(BR.T[k][i],BR.T[k][i+1],t);return o}}const f=cl((lapS(s)-S0)/DS,0,trk.n-1.001),i=f|0,t=f-i;for(const k of X3?K3:K0)o[k]=lerp(trk[k][i],trk[k][i+1],t);return o}
function at(s,lat,up,v){const o=sample(s);if(X3)return v.set(o.x+o.rx*lat+o.nx*up,o.y+o.ry*lat+o.ny*up,o.z+o.rz*lat+o.nz*up);return v.set(o.x+Math.cos(o.h)*lat,o.y+up,o.z+Math.sin(o.h)*lat)}
const inZ=(z,s,p=0)=>s>z[0]-p&&s<z[1]+p,HWs=s=>sample(s).w;
const alloc=n=>{trk={n};for(const k of X3?[...K3,'zn','el']:[...K0,'zn','el'])trk[k]=new Float32Array(n);minY=1e9};
function makeTrack(c){X3=!!c.x;if(X3)twistTrack(c);else if(c.path)pathTrack(c);else cityTrack(c);
  // 조각 안에서 길 폭이 서서히 바뀌는 곳: ['wid',a,b,폭]. 앞뒤 26m에 걸쳐 좁아지거나 넓어진다
  if(c.path)for(const [t,a,b,w] of c.lay.F)if(t==='wid')for(let i=0;i<trk.n;i++){const s=S0+i*DS;trk.w[i]=lerp(trk.w[i],w,ss(a-26,a,s)*(1-ss(b,b+26,s)))}
  // 급커브 구간: 표지판과 연석에 쓴다
  zones=[];let z=null;for(let i=0;i<trk.n;i++){const k=trk.k[i],s=S0+i*DS,on=!c.city&&!X3&&Math.abs(k)>.0085;if(on&&z&&z.dir===Math.sign(k)&&s-z.b<12)z.b=s;else if(on){z={a:s,b:s,dir:Math.sign(k)};zones.push(z)}}zones=zones.filter(z=>z.b-z.a>12&&z.b<S0+trk.n*DS-(LAP?0:700));
  // 급커브 안내 문구는 첫 코스(노을 눈길)에서만 보여 준다. 도심이라 커브가 완만해서 기준을 따로 둔다
  turns=[];if(c.id==='dusk2'){let z=null;for(let i=0;i<trk.n;i++){const k=trk.k[i],s=S0+i*DS;if(s<0||s>c.len||Math.abs(k)<.0045)continue;if(z&&z.dir===Math.sign(k)&&s-z.b<12)z.b=s;else turns.push(z={a:s,b:s,dir:Math.sign(k)})}}
  for(const q of zones)for(let s=q.a-10;s<q.b+6;s+=DS){const j=Math.round((s-S0)/DS);if(j>=0&&j<trk.n)trk.zn[j]=q.dir}
  // 장치
  feat={pads:[],ramps:[],gaps:[],forks:[],slicks:[],haz:[],opens:[],winds:[],cans:[],rings:[],crums:[],tubes:[],says:[],hops:[],mazes:[],cps:[],shows:[],darks:[],zones:[],pianos:[],domis:[],desks:[],beds:[],cats:[],walls:[],bugs:[],brs:[],belts:[],fans:[],nsigns:[]};for(const f of c.path?c.lay.F:F1[c.id]||[]){const [t,a]=f;
    if(t==='pad')feat.pads.push({a,b:a+9,x:f[2]});if(t==='ramp'){const vy=f[4],L=vy>=10?19:15;feat.ramps.push({a:a-L,b:a,l0:f[2],l1:f[3],h:vy>=10?2.5:1.7,vy})}
    if(t==='gap')feat.gaps.push({a,b:f[2]});if(t==='fork')feat.forks.push({a,b:f[2],l:f[3],r:f[4]});if(t==='slick')feat.slicks.push({a,b:f[2],l:f[3],r:f[4]});
    if(t==='haz')feat.haz.push({s:a,kind:f[2],amp:f[3],per:f[4],ph:f[5]||0,x0:f[6]||0,x:0,h:0});if(t==='open')feat.opens.push({a,b:f[2],sd:f[3]});if(t==='wind')feat.winds.push({a,b:f[2],f:f[3]});
    // 발사대: a에서 b까지 길 없이 날아간다. v 속도, H 꼭대기 높이. 하늘에는 링이 놓인다
    if(t==='can'){const q={a,b:f[2],v:f[3],H:f[4],kind:f[5]};feat.cans.push(q);feat.gaps.push({a:a+1,b:f[2]-1,can:1});(f[6]||[]).forEach(([u,x])=>feat.rings.push({s:lerp(a,f[2],u),x,h:4*f[4]*u*(1-u)+.4,lap:-1,t:0}))}
    // 허공 징검다리: v 속도, H 뛰는 높이, rev 몇 칸 앞에서 정답이 보이나, mv 발판이 좌우로 움직이는 폭
    if(t==='hop'){const b=f[2],n=Math.round((b-a)/54);feat.hops.push({a,b,n,L:(b-a)/n,v:f[3],H:f[4],rev:f[5],mv:f[6],id:feat.hops.length,lie:f[7]||0,mem:f[8]||0,solo:f[9]||0,zap:f[10]||0,c:{},hit:{},bad:{}});feat.gaps.push({a:a+1,b:b-1,can:1,hop:1})}
    if(t==='maze'){const b=f[2],n=Math.round((b-a)/(f[3]||34));feat.mazes.push({a,b,n,L:(b-a)/n,id:feat.mazes.length,c:{}});feat.gaps.push({a:a+1,b:b-1,can:1,maze:1})}
    if(t==='zone')feat.zones.push({a,b:f[2],k:f[3]});for(const [k,q] of[['piano','pianos'],['domi','domis'],['desk','desks'],['bed','beds']])if(t===k)feat[q].push({a,b:f[2]});if(t==='cat')feat.cats.push({s:a,sd:f[2]||1});
    if(t==='bugs')for(let i=0;i<f[3];i++)feat.bugs.push({s:lerp(a,f[2],f[3]>1?i/(f[3]-1):0),lap:-1});if(t==='wall'){const w={s:a,row:feat.walls.length,lap:-1};feat.walls.push(w);for(let l=0;l<3;l++)feat.haz.push({s:a,kind:'err',amp:0,per:9,ph:0,x0:0,x:0,h:0,lane:l,row:w.row})}
    if(t==='nsign')feat.nsigns.push(a);if(t==='cutA')feat.brs.push({a,id:f[2],o:f[3]});if(t==='cutB'){const q=feat.brs.find(q=>q.id===f[2]);if(q)q.b=a}if(t==='belt')feat.belts.push({a,b:f[2],n:f[3]});if(t==='fan'){feat.winds.push({a,b:f[2],f:f[3]});feat.fans.push({a,b:f[2],f:f[3]})}
    if(t==='cp')feat.cps.push({s:a,i:feat.cps.length+1,on:0});if(t==='show')feat.shows.push({s:a,on:0});if(t==='dark')feat.darks.push({a,b:f[2]});if(t==='crum')feat.crums.push({a,b:f[2]});if(t==='tube')feat.tubes.push({a,b:f[2],kind:f[3]});if(t==='say')feat.says.push({s:a,t:f[2],lap:-1})}
  // 끊긴 길은 양쪽 끝이 붙어 있으면 하나로
  feat.gaps.sort((a,b)=>a.a-b.a);feat.gaps=feat.gaps.reduce((r,g)=>{const p=r[r.length-1];if(p&&!g.can&&!p.can&&g.a-p.b<3)p.b=g.b;else r.push(g);return r},[]);if(X3)makeCuts()}
function pathTrack(c){const P=c.lay,n=Math.round(P.L/2.5);DS=P.L/n;S0=P.s0;LAP=P.open?0:P.L;alloc(n+1);let x=0,z=0,h=0,gi=0;
  for(let i=0;i<=n;i++){const s=i*DS;while(gi<P.seg.length-1&&s>=P.seg[gi].s+P.seg[gi].L-1e-6)gi++;const g=P.seg[gi],q=s-g.s;trk.x[i]=x;trk.z[i]=-z;trk.h[i]=h;trk.y[i]=P.yAt(g,q);trk.k[i]=P.kAt(g,q);trk.w[i]=P.w(g);trk.el[i]=g.o.el?1:0;
    for(let j=0;j<5;j++){const d=DS/5,ss0=s+(j+.5)*d;let u=gi;while(u<P.seg.length-1&&ss0>=P.seg[u].s+P.seg[u].L)u++;const k=P.kAt(P.seg[u],ss0-P.seg[u].s),m=h+k*d/2;x+=Math.sin(m)*d;z+=Math.cos(m)*d;h+=k*d}}
  if(LAP){const ex=trk.x[n]-trk.x[0],ez=trk.z[n]-trk.z[0];for(let i=0;i<=n;i++){trk.x[i]-=ex*i/n;trk.z[i]-=ez*i/n}}
  const id=i=>LAP?(i+n)%n:cl(i,0,n),smooth=(a,r,t)=>{for(let q=0;q<t;q++){const b=a.slice();for(let i=0;i<=n;i++){let u=0;for(let j=-r;j<=r;j++)u+=b[id(i+j)];a[i]=u/(2*r+1)}}};
  smooth(trk.w,6,2);smooth(trk.y,4,2);for(let i=0;i<=n;i++){trk.g[i]=(trk.y[id(i+1)]-trk.y[id(i-1)])/(2*DS);minY=Math.min(minY,trk.y[i])}}
function twistTrack(c){const P=c.lay,n=Math.round(P.L/2);DS=P.L/n;S0=P.s0;LAP=P.open?0:P.L;alloc(n+1);let x=0,z=0,h=0,cur=0;const S=P.seg,sg=s=>{let u=cur;while(u<S.length-1&&s>=S[u].s+S[u].L-1e-6)u++;return u};
  const yb=new Float32Array(n+1),yo=new Float32Array(n+1),RN=[];
  for(let i=0;i<=n;i++){const s=i*DS,enter=u=>{if(u===cur)return;for(let j=cur;j<u;j++)if(S[j].t){const g=S[j],r=g.o.sh||0;x+=Math.sin(h)*g.adv+Math.cos(h)*r;z+=Math.cos(h)*g.adv-Math.sin(h)*r}cur=u};
    enter(sg(s));const g=S[cur],q=s-g.s,l=P.loc(g,q),sh=Math.sin(h),ch=Math.cos(h);
    trk.x[i]=x+sh*l.f+ch*l.r;trk.z[i]=-(z+ch*l.f-sh*l.r);trk.h[i]=h;yb[i]=g.t?g.y:P.yAt(g,q);yo[i]=g.uo+l.u;trk.w[i]=P.w(g,q/g.L);trk.el[i]=g.o.el||g.t||c.air?1:0;trk.k[i]=P.kAt(g,q)*Math.cos(l.b);
    trk.st[i]=g.t||g.o.st||Math.abs(Math.sin(l.b))>.12||Math.cos(l.b)<0?1:0;
    const cp=Math.cos(l.p),sp=Math.sin(l.p),cb=Math.cos(l.b),sb=Math.sin(l.b);RN.push([-sp*sh-ch*sb*cp,cp*cb,sp*ch-sh*sb*cp]);
    for(let j=0;j<5;j++){const d=DS/5,u=sg(s+(j+.5)*d);enter(u);if(S[u].t)continue;const k=P.kAt(S[u],s+(j+.5)*d-S[u].s),m=h+k*d/2;x+=Math.sin(m)*d;z+=Math.cos(m)*d;h+=k*d}}
  if(LAP){const ex=trk.x[n]-trk.x[0],ez=trk.z[n]-trk.z[0];for(let i=0;i<=n;i++){trk.x[i]-=ex*i/n;trk.z[i]-=ez*i/n}}
  const Y=yb[n]-yb[0],sm=(a,r,t,J)=>{for(let q=0;q<t;q++){const b=a.slice();for(let i=0;i<=n;i++){let u=0;for(let j=-r;j<=r;j++){if(!LAP){u+=b[cl(i+j,0,n)];continue}const e=i+j,m=((e%n)+n)%n;u+=b[m]+J*Math.floor(e/n)}a[i]=u/(2*r+1)}}};
  sm(trk.w,6,2,0);sm(yb,P.lin?9:5,3,Y);sm(yo,1,1,yo[n]-yo[0]);for(let i=0;i<=n;i++){trk.y[i]=yb[i]+yo[i];minY=Math.min(minY,trk.y[i])}
  const id=i=>LAP?(i+n)%n:cl(i,0,n);for(let i=0;i<=n;i++){const a=id(i-1),b=id(i+1);let tx=trk.x[b]-trk.x[a],ty=trk.y[b]-trk.y[a],tz=trk.z[b]-trk.z[a],l=Math.hypot(tx,ty,tz);tx/=l;ty/=l;tz/=l;
    let [nx,ny,nz]=RN[LAP&&i===n?0:i];const d=nx*tx+ny*ty+nz*tz;nx-=tx*d;ny-=ty*d;nz-=tz*d;l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;
    Object.entries({tx,ty,tz,nx,ny,nz,rx:ty*nz-tz*ny,ry:tz*nx-tx*nz,rz:tx*ny-ty*nx,g:ty}).forEach(([k,v])=>trk[k][i]=v)}}
function cityTrack(c){DS=2.5;S0=-300;LAP=0;
  const n=Math.ceil((c.len+1500-S0)/DS),r=rng(c.seed),p=[r()*6,r()*6,r()*6,r()*6];alloc(n);let x=0,y=0,z=0,h=0;
  for(let i=0;i<n;i++){const s=S0+i*DS,st=ss(60,260,s),br=1-.9*ss(c.bri[0]-80,c.bri[0]+20,s)*(1-ss(c.bri[1]-20,c.bri[1]+80,s));
    const k=st*br*(.0032*Math.sin(s*.0068+p[0])+.0030*Math.sin(s*.0149+p[1]))-h*.0011,flat=st*(1-ss(c.bri[0]-160,c.bri[0]-20,s)*(1-ss(c.bri[1]+20,c.bri[1]+160,s)));
    const g=flat*(.05*Math.sin(s*.0096+p[2])+.034*Math.sin(s*.021+p[3]))-(flat>.1?y*.0006:0);
    trk.x[i]=x;trk.y[i]=y;trk.z[i]=z;trk.h[i]=h;trk.k[i]=k;trk.g[i]=g;trk.w[i]=8.4;minY=Math.min(minY,y);x+=Math.sin(h)*DS;z-=Math.cos(h)*DS;y+=g*DS;h+=k*DS}}
// 도로를 따라가는 띠. prof(s) => [[옆, 높이, u], ...]. step을 주면 끝점까지 정확히 나눈다
function ribbon(a,b,prof,zone,step){const P=[],Q=[],I=[],Z=[],v=new V3;let m=0;const N=Math.max(1,Math.round((b-a)/(step||DS))),d=(b-a)/N;
  for(let i=0;i<=N;i++){const s=a+i*d,pr=prof(s,i/N);m=pr.length;for(const [l,y,u] of pr){at(LAP&&i===N&&Math.abs(b-a-LAP)<.1?a:s,l,y,v);P.push(v.x,v.y,v.z);Q.push(u===undefined?l:u,s);if(zone){const o=sample(s);Z.push(trk.zn[cl(Math.round((lapS(s)-S0)/DS),0,trk.n-1)],o.w)}}}
  for(let i=0;i<N;i++)for(let j=0;j<m-1;j++){const q=i*m+j;I.push(q,q+1,q+m,q+1,q+m+1,q+m)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));if(zone)g.setAttribute('z',new T.Float32BufferAttribute(Z,2));g.setIndex(I);g.computeVertexNormals();return g}
// [A,E]에서 구멍들을 뺀 나머지 구간
const cuts=(A,E,H)=>{const r=[];let s=A;for(const h of H.slice().sort((a,b)=>a.a-b.a)){if(h.b<=A||h.a>=E)continue;if(h.a-s>.5)r.push([s,h.a]);s=Math.max(s,h.b)}if(E-s>.5)r.push([s,E]);return r};

/* 지형: 도로에서 멀어질수록 노이즈로 솟는 격자. 고가는 땅을 끌어올리지 않는다 */
let terr=null;
function terrain(c){const G=8,Rr=170,th=c.theme;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const st=3;
  for(let i=0;i<trk.n;i+=st){x0=Math.min(x0,trk.x[i]);x1=Math.max(x1,trk.x[i]);z0=Math.min(z0,trk.z[i]);z1=Math.max(z1,trk.z[i])}
  const M=th==='coast'?230:210;x0-=M;z0-=M;const nx=Math.ceil((x1+M-x0)/G)+1,nz=Math.ceil((z1+M-z0)/G)+1,N=nx*nz,W=new Float32Array(N),Y=new Float32Array(N),D=new Float32Array(N).fill(Rr*Rr),SD=new Float32Array(N),V=new Float32Array(N),LO=new Float32Array(N).fill(1e9),k=Math.ceil(Rr/G);let my=0,mc=0;
  for(let i=0;i<trk.n;i+=st){const x=trk.x[i],z=trk.z[i],y=trk.y[i],s=S0+i*DS,ch=Math.cos(trk.h[i]),sh=Math.sin(trk.h[i]),ci=Math.round((x-x0)/G),cj=Math.round((z-z0)/G),el=trk.el[i],gp=feat.gaps.some(g=>s>g.a+2&&s<g.b-2);if(!el){my+=y;mc++}
    for(let j=Math.max(0,cj-k);j<=Math.min(nz-1,cj+k);j++)for(let u=Math.max(0,ci-k);u<=Math.min(nx-1,ci+k);u++){const dx=x0+u*G-x,dz=z0+j*G-z,d=dx*dx+dz*dz;if(d>Rr*Rr)continue;const q=j*nx+u;
      if(!el){const w=1/(d*d+30);W[q]+=w;Y[q]+=w*y}else if(d<700)LO[q]=Math.min(LO[q],y-3.5);if(gp&&d<1400)V[q]=Math.max(V[q],1-Math.sqrt(d)/37);if(d<D[q]){D[q]=d;SD[q]=dx*ch+dz*sh}}}
  my/=mc;const P=new Float32Array(N*3),I=[];
  for(let q=0;q<N;q++){const x=x0+(q%nx)*G,z=z0+Math.floor(q/nx)*G,d=Math.sqrt(D[q]),n=fb(x*.0021,z*.0021)*.65+fb(x*.0075+.3,z*.0075)*.35,rd=1-Math.abs(fb(x*.0032+.7,z*.0032)-.5)*2;let y=(W[q]?Y[q]/W[q]:my)-.55;
    if(th==='volcano')y+=ss(15,60,d)*(rd*rd*62+n*22-46);else if(th==='forest')y+=ss(13,90,d)*(n*50-7);else if(th==='pass')y+=ss(13,95,d)*(n*62+rd*30-20);else if(th==='ice')y+=ss(12,85,d)*(rd*rd*48+n*18-14);
    else if(th==='coast')y+=SD[q]>0?-ss(11,46,d)*(26+n*14)-ss(60,160,d)*14:ss(12,95,d)*(8+n*46+rd*18);else y-=.1;
    if(V[q])y-=ss(0,.62,V[q])*(th==='port'?13:th==='volcano'?34:22);y=Math.min(y,LO[q]);P[q*3]=x;P[q*3+1]=y;P[q*3+2]=z}
  for(let j=0;j<nz-1;j++)for(let u=0;u<nx-1;u++){const q=j*nx+u;I.push(q,q+nx,q+1,q+1,q+nx,q+nx+1)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(N*2),2));g.setIndex(I);g.computeVertexNormals();
  const cell=(x,z)=>cl(Math.round((z-z0)/G),0,nz-1)*nx+cl(Math.round((x-x0)/G),0,nx-1);
  terr={x0,x1:x0+(nx-1)*G,z0,z1:z0+(nz-1)*G,dist:(x,z)=>Math.sqrt(D[cell(x,z)]),side:(x,z)=>SD[cell(x,z)],y:(x,z)=>{const fx=cl((x-x0)/G,0,nx-1.01),fz=cl((z-z0)/G,0,nz-1.01),i=fx|0,j=fz|0,a=fx-i,b=fz-j,h=q=>P[q*3+1];return lerp(lerp(h(j*nx+i),h(j*nx+i+1),a),lerp(h((j+1)*nx+i),h((j+1)*nx+i+1),a),b)}};return g}

/* ---------- 코스 짓기 ---------- */
// list: [x, y, z, 회전, 크기, s]. s 구간별로 나눠 가까운 것만 그린다
function inst(geo,mtl,list,layers=[LS,LR],extra){const by={};list.forEach(l=>{const k=Math.floor(l[0]/150)+','+Math.floor(l[2]/150);(by[k]=by[k]||[]).push(l)});const q=new T.Object3D;
  for(const k in by){const L=by[k];let g=geo;if(extra){g=geo.clone();g.setAttribute(extra,new T.InstancedBufferAttribute(new Float32Array(L.map(l=>l[6])),1))}
    const m=new T.InstancedMesh(g,mtl,L.length);let cx=0,cz=0;L.forEach((l,i)=>{q.position.set(l[0],l[1],l[2]);q.rotation.set(l[8]||0,l[3]||0,l[9]||0);const s=l[4]||1;q.scale.set(s,s*(l[7]||1),s);q.updateMatrix();m.setMatrixAt(i,q.matrix);cx+=l[0];cz+=l[2]});m.frustumCulled=false;world.add(tag(m,...layers));chunks.push({m,x:cx/L.length,z:cz/L.length})}}
function boxes(a,b,d,mtl){const g=new T.InstancedBufferGeometry,bx=new T.BoxGeometry(1,1,1);bx.translate(0,.5,0);g.index=bx.index;g.attributes.position=bx.attributes.position;g.attributes.normal=bx.attributes.normal;
  g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(a),4));g.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(b),4));g.setAttribute('c',new T.InstancedBufferAttribute(new Float32Array(d),2));g.instanceCount=a.length/4;const m=new T.Mesh(g,mtl);m.frustumCulled=false;world.add(tag(m,LR));return m}
function pineGeo(c1,c2,c3){const r=rng(9),P=[{g:new T.CylinderGeometry(.13,.2,1.4,5),p:[0,.7,0],c:'#3a2a2c'}];
  for(let i=0;i<5;i++){const R0=2.1-i*.38,H=1.9-i*.1,y=1.7+i*1.02;for(const [k,o,c] of[[1,0,[c1,c1,c2,c2,c2][i]],[.86,.16,c3]]){const g=new T.ConeGeometry(R0*k,H,9,1,true),p=g.attributes.position;for(let j=0;j<p.count;j++){const v=p.getY(j)<0;if(v){const a=Math.atan2(p.getZ(j),p.getX(j)),w=1+.2*Math.cos(a*4.5+i*2)+.08*Math.sin(a*9);p.setX(j,p.getX(j)*w);p.setZ(j,p.getZ(j)*w);p.setY(j,p.getY(j)-.16*Math.cos(a*4.5+i*2)-(o?-.12:0))}}g.computeVertexNormals();P.push({g,p:[0,y+o,0],c})}}return merge(P)}
function build(ci){
  const c=course=COURSES[ci];
  BR=null;mapOff();if(world){scene.remove(world);world.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})}
  world=new T.Group;scene.add(world);chunks=[];terr=null;beam=null;
  for(const [u,k] of[['uZen','zen'],['uMid','mid'],['uHor','hor'],['uSunC','sun'],['uCloud','cloud'],['uFog','fog'],['uFogSun','fogSun'],['uAmb','amb'],['uKey','key'],['uWall','wall'],['uGround','ground'],['uRoad','road'],['uRock','rock']])U[u].value.set(c[k]);
  U.uFogD.value=c.fd;U.uStar.value=c.star0;U.uDisc.value=c.disc;U.uAur.value=c.aur;U.uIce.value=c.ice;U.uCity.value=c.city?1:0;U.uSnow.value=c.snow;U.uWet.value=c.wet;U.uRain.value=c.rain;U.uLit.value=c.lit;U.uTun.value.set(...c.tun);
  scene.fog=new T.FogExp2(C(c.fog),c.fd*.8);land.visible=!!c.city;peaks.visible=!c.city&&c.theme!=='port'&&(!c.x||c.theme==='volcano');peaks.children.forEach(m=>m.material.uniforms.sea.value=c.theme==='coast'?1:0);
  makeTrack(c);
  const r=rng(c.seed*7),A=LAP?0:c.city?S0+20:S0+5,E=LAP||(c.city?c.len+1100:S0+(trk.n-2)*DS),v=new V3;
  const add=(g,m,o,...l)=>{const x=new T.Mesh(g,m);x.frustumCulled=false;if(o)x.renderOrder=o;world.add(x);if(l.length)tag(x,...l);return x};
  if(!c.x)for(const [p,q] of cuts(A,E,feat.gaps))add(ribbon(p,q,s=>{const w=HWs(s)+.6;return[[-w,0],[-w*.5,0],[0,0],[w*.5,0],[w,0]]},1),roadM,-5);
  lampS=[];const lp=[],tr=[],OC=-18.2;const a=[],b=[],d=[];
  const put=(s,lat,w,h,l,ty,y=-2,rot=0)=>{at(s,lat,y,v);const hd=sample(s).h;a.push(v.x,v.y,v.z,r());b.push(w,h,l,0);d.push(-hd+rot,ty);return hd};
  if(c.city)city();else if(c.x)extreme(c,add);else wild();
  // 가로등 빛 원뿔
  if(lampS.length){const cg=new T.CylinderGeometry(.25,3.6,9,20,1,true);cg.translate(0,-4.5,0);const L=[];for(const q of lampS)for(const x of q.x){at(q.s,x,q.y,v);L.push([v.x,v.y,v.z,0,q.y/9.6,q.s])}inst(cg,coneM,L,[])}
  lampS.forEach(q=>{const p=at(q.s,0,0,new V3);q.px=p.x;q.pz=p.z});
  // 급커브 표지
  if(zones.length){const L=[];for(const z of zones)for(let s=z.a-6;s<z.b+8;s+=8.5){at(s,-z.dir*(HWs(s)+1.6),1.55,v);L.push([v.x,v.y,v.z,-sample(s).h-z.dir*.28,1,s,z.dir])}inst(new T.PlaneGeometry(1.5,1.5),chevM,L,[LR],'d');
    inst(merge([box(.1,1.9,.1,0,-.8,-.06,'#8d93a0'),box(1.6,1.6,.05,0,0,-.05,'#d9dce4')]),solid,L,[LS,LR])}
  // 표지판과 출발선
  const gan=(s,t,w=11,h=3.4)=>{const o=Object.assign({},sample(s)),HW=o.w,g=merge([box(.4,8,.4,HW+.9,4,0,'#8f88a6'),box(.4,8,.4,-HW-.75,4,0,'#8f88a6'),box(2*HW+1.8,.35,.35,.1,7.9,0,'#8f88a6'),box(2*HW+1.8,.35,.35,.1,6.7,0,'#8f88a6'),box(w+.3,h+.3,.12,0,7.2,.22,'#f4f2fb',.3)]);
    const m=add(g,solid,0,LS,LR);m.position.set(o.x,o.y,o.z);m.rotation.y=-o.h;const p=new T.Mesh(new T.PlaneGeometry(w,h),signM(t));p.position.set(0,7.2,.3);m.add(tag(p,LR));p.frustumCulled=false};
  const guide=(l,m,rr,km)=>canvasTex2(1024,316,(x,w,h)=>{x.fillStyle='#0b6b4a';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=7;x.strokeRect(12,12,w-24,h-24);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
    [l,m,rr].forEach((t,i)=>{const cx=w*(i+.5)/3;x.font='700 74px '+KR;x.fillText(t,cx,112,300);x.font='700 48px '+KR;x.fillText(i==1?km:'',cx,190);x.beginPath();x.lineWidth=14;x.moveTo(cx+(i-1)*-24,278);x.lineTo(cx+(i-1)*24,226);x.stroke();x.beginPath();const ax=cx+(i-1)*24;x.moveTo(ax-24,240);x.lineTo(ax,214);x.lineTo(ax+24,240);x.stroke()})});
  if(c.city){gan(620,guide('눈꽃IC','전망탑','강변로',(c.len/1000-.6).toFixed(1)+'km'));gan(c.bri[0]-130,guide('나루터','달빛대교','강변로','100m'));gan(c.tun[0]-170,guide('소월길','솔숲터널','남문','170m'))}
  if(c.city)gan(c.len-1000,guide('시청','결승선','광장','1km'));
  const flag=t=>canvasTex2(1024,256,(x,w,h)=>{x.fillStyle='#15102a';x.fillRect(0,0,w,h);x.fillStyle='#fff';for(let i=0;i<32;i++)for(let j=0;j<2;j++)if((i+j)%2){x.fillRect(i*32,j*24,32,24);x.fillRect(i*32,h-48+j*24,32,24)}x.fillStyle='#ff3b4e';x.fillRect(0,48,w,h-96);x.fillStyle='#fff';x.font='700 118px '+KR;x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+6)});
  if(LAP)gan(0,flag(c.name),14,3.5);else{gan(14,flag('출 발'),14,3.5);gan(c.len,flag('결 승'),14,3.5)}
  gadgets(c,add);mapDraw(c);
  // HDR 환경맵
  azL=0;sunDir(0);U.uAz.value=0;U.uTime.value=time;R.setRenderTarget(null);pass(envM,envEq);U.uEnv.value=envEq.texture;
  if(envRT)envRT.dispose();envRT=pm.fromScene(carEnv,.012,.1,3000);scene.environment=envRT.texture;R.setRenderTarget(null);
  hemi.color.set(c.amb);hemi.groundColor.set(c.gl||c.road);sunL.color.set(c.key);

  function city(){
    add(ribbon(A,E,()=>[[OC-8.4,0,-8.4],[OC,0,0],[OC+8.4,0,8.4]],1),roadM,-5);
    const seg=(z,pad)=>[[A,z[0]-pad],[z[1]+pad,E]],k=x=>Math.floor(x/DS)*DS;
    for(const [p,q] of seg(c.bri,0)){add(ribbon(k(p),k(q),()=>[[-170,2],[-60,-.3],[-27,-.06]]),groundM,-6);add(ribbon(k(p),k(q),()=>[[9,-.06],[40,-.3],[170,2]]),groundM,-6)}
    const wh=s=>lerp(3.75,1.15,ss(c.bri[0]-30,c.bri[0],s)*(1-ss(c.bri[1],c.bri[1]+30,s)));
    for(const sd of[1,-1]){const x0=sd>0?HW+.55:OC-8.9;for(const [p,q] of seg(c.tun,0))add(ribbon(Math.ceil(p/DS)*DS,k(q),s=>{const h=wh(s);return[[x0-sd*.5,0,0],[x0,.35,.35],[x0,1.05,1.05],[x0,Math.max(1.06,h-.3),Math.max(1.06,h-.3)],[x0-sd*.12,h-.29,h>2?3.46:1],[x0+sd*.35,h,h>2?3.75:1]]}),wallM,0,LR)}
    add(ribbon(A,E,()=>[[-HW-.1,0,0],[-HW-.35,.3,.3],[-HW-.5,.86,.86],[-HW-.75,.95,.95],[-HW-1,.86,.86],[-HW-1.15,.3,.3],[-HW-1.4,0,0]]),medM,0,LR);
    // 터널
    {const [a,b]=c.tun,pr=[];for(let i=0;i<=16;i++){const t=i/16*Math.PI;pr.push([-Math.cos(t)*9.6,Math.sin(t)*3.4+4.2,1])}
     const prof=[[-9.6,0],...pr.map(p=>[p[0],p[1]]),[9.6,0]];let L=0;const us=prof.map((p,i)=>{if(i)L+=Math.hypot(p[0]-prof[i-1][0],p[1]-prof[i-1][1]);return L}),kk=23/L;
     add(ribbon(a,b,()=>prof.map((p,i)=>[p[0],p[1],us[i]*kk])),tunM,0,LR);add(ribbon(a,b,()=>prof.map((p,i)=>[p[0]+OC-1,p[1],us[i]*kk])),tunM);
     const face=s=>{const sh=new T.Shape([[-52,-3],[40,-3],[30,17],[14,21],[-24,21],[-42,17]].map(p=>new T.Vector2(...p)));
       for(const x of[0,OC-1]){const h=new T.Path;h.moveTo(x-9.4,-3);pr.forEach(p=>h.lineTo(p[0]*.98+x,p[1]*.985));h.lineTo(x+9.4,-3);sh.holes.push(h)}
       const g=merge([{g:new T.ShapeGeometry(sh),c:'#a99ab6'},...[0,OC-1].flatMap(x=>pr.slice(0,-1).map((p,i)=>{const q=pr[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return{g:new T.BoxGeometry(l+.1,.55,.6),p:[(p[0]+q[0])/2+x,(p[1]+q[1])/2+.2,.1],r:[0,0,Math.atan2(q[1]-p[1],q[0]-p[0])],c:'#ffce8a',e:.8}})),box(38,1,3,-5,21.2,-1,'#fff')]);
       const m=add(g,solid,0,LR),o=sample(s);m.position.set(o.x,o.y,o.z);m.rotation.y=-o.h};
     face(a-.2);add(ribbon(Math.ceil(a/DS)*DS,k(b),s=>{const u=ss(a-20,a+60,s)*(1-ss(b-60,b+20,s));return[[-90,-3],[-52,8+u*8],[-24,20+u*12],[-5,20.5+u*17],[14,20+u*12],[40,8+u*8],[78,-3]]}),groundM)}
    // 강과 아치교
    {const m=(c.bri[0]+c.bri[1])/2,o=Object.assign({},sample(m)),oy=o.y,W=c.bri[1]-c.bri[0];const w=add(new T.PlaneGeometry(2600,W+60).rotateX(-Math.PI/2),waterM,-7);w.position.set(o.x,oy-13,o.z);w.rotation.y=-o.h;
     const P=[],col=c.rain?'#7fd8ff':ci?'#f4f6fb':'#ff7a5c',N=12,half=120;
     for(const cs of[m-half-10,m+half+10])for(const x of[HW+1.1,OC-9.4]){let pv=null;for(let i=0;i<=N;i++){const t=i/N*2-1,s=cs+t*half,h=30*(1-t*t);const p=at(s,x,h,new V3);
        if(pv){const l=p.distanceTo(pv);const q=new T.Object3D;q.position.copy(p).add(pv).multiplyScalar(.5);q.lookAt(p);P.push({g:new T.BoxGeometry(1.1,1.5,l+.4),p:q.position.toArray(),r:[q.rotation.x,q.rotation.y,q.rotation.z],c:col,e:.12})}
        if(h>1.5)P.push({g:new T.BoxGeometry(.18,h,.18),p:[p.x,p.y-h/2,p.z],c:col,e:.1});pv=p}
        if(x>0)for(let i=4;i<=N-4;i++){const t=i/N*2-1,s=cs+t*half,p=at(s,(HW+1.1+OC-9.4)/2,30*(1-t*t),new V3);P.push({g:new T.BoxGeometry(HW+10.5-OC,.7,.7),p:p.toArray(),r:[0,-sample(s).h,0],c:col,e:.12})}}
     add(merge(P),solid,0,LR);const Q=[];for(let s=c.bri[0];s<=c.bri[1];s+=60){const p=at(s,OC/2,-7.2,new V3);Q.push({g:new T.BoxGeometry(40,12,4),p:p.toArray(),r:[0,-sample(s).h,0],c:'#8a7c9c'})}add(merge(Q),solid);
     add(ribbon(k(c.bri[0]-10),k(c.bri[1]+10),()=>[[HW+.9,.1,0],[HW+.9,-1.6,0],[OC-9.3,-1.6,0],[OC-9.3,.1,0]]),medM)}
    // 건물
    const da=[],dr=[];let dong=0;
    for(const sd of[1,-1])for(let s=A+40;s<E;){const L=34+r()*26,sm=s+L/2;s+=L+9+r()*16;if(inZ(c.tun,sm,34)||inZ(c.bri,sm,L/2+12))continue;
      const far=sd>0?0:18.6,blk=Math.floor(sm/520+sd)%3;
      if(blk===1)put(sm,sd*(30+r()*8+far),24,60+r()*75,Math.min(L,32),1);
      else{const h=48+Math.floor(r()*9)*3,lat=sd*(22+far+r()*3),hd=put(sm,lat,13,h,L,0);at(sm-(L/2+.12),lat,h-11,v);da.push(v.x,v.y,v.z,dong++%16);dr.push(-hd)}
      if(r()<.85)put(sm+10,sd*(58+far+r()*16),16,60+r()*60,L*.8,r()<.35?1:0);if(r()<.7)put(sm-8,sd*(98+far+r()*50),26,70+r()*90,30,1)}
    for(const sd of[1,-1])for(let i=0;i<34;i++)put(lerp(c.bri[0]-120,c.bri[1]+260,i/33),sd*(330+r()*260),24+r()*20,40+r()*110,26,r()<.5?1:0,-14);
    boxes(a,b,d,bldM);const q=new T.InstancedBufferGeometry,pl=new T.PlaneGeometry(9.5,5.6);q.index=pl.index;q.attributes.position=pl.attributes.position;q.attributes.uv=pl.attributes.uv;q.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(da),4));q.setAttribute('r',new T.InstancedBufferAttribute(new Float32Array(dr),1));q.instanceCount=dr.length;add(q,dongM);
    for(let s=A+20;s<E;s+=42){if(inZ(c.tun,s,6))continue;const o=sample(s);at(s,-HW-.75,.8,v);lp.push([v.x,v.y,v.z,-o.h,1,s]);lampS.push({s,y:9.9,x:[-HW+2.35,-HW-3.85]})}
    inst(merge([{g:new T.CylinderGeometry(.09,.14,9.4,6),p:[0,4.7,0],c:'#6d6486'},box(6.4,.12,.14,0,9.3,0,'#6d6486'),box(1.1,.12,.34,3.1,9.22,0,'#fff1cf',1.6),box(1.1,.12,.34,-3.1,9.22,0,'#fff1cf',1.6)]),solid,lp);
    for(let s=A+30;s<E;s+=9){if(inZ(c.tun,s,30)||inZ(c.bri,s,14))continue;for(const sd of[1,-1]){if(r()<.35)continue;at(s+r()*5,sd>0?HW+3+r()*2.6:OC-12-r()*2.6,-.4,v);tr.push([v.x,v.y,v.z,r()*6,.8+r()*.75,s])}}
    const tc=c.rain?['#16334a','#1d4258','#244e66']:c.id==='dawn'?['#4b6a78','#7a97a8','#f4f8ff']:['#3c3a66','#5d5688','#e6e2f6'];inst(pineGeo(...tc),solid,tr)}

  function wild(){
    const th=c.theme;add(terrain(c),groundM,-6);const H=feat.gaps;
    // 난간: 끊긴 길과 '난간 없음' 구간은 비운다
    for(const sd of[1,-1])for(const [p,q] of cuts(A,E,H.concat(feat.opens.filter(o=>!o.sd||o.sd===sd))))add(ribbon(p,q,s=>{const w=HWs(s),x=sd*(w+.75);return[[sd*(w+.55),-.5,0],[x,.3,.32],[x,.43,.43],[x,.64,.64],[x,.86,.86]]}),railM,0,LR);
    // 난간이 없는 쪽은 낭떠러지 경계만 빨갛게 표시
    for(const o of feat.opens)for(const sd of o.sd?[o.sd]:[1,-1])for(const [p,q] of cuts(o.a,o.b,H))add(ribbon(p,q,s=>{const w=HWs(s);return[[sd*(w+.1),.03,0],[sd*(w+.6),.03,.4]]}),edgeM,1);
    const el=s=>trk.el[cl(Math.round((lapS(s)-S0)/DS),0,trk.n-1)]>.5;
    const nel=[],es=[];{let p=A,on=el(A);for(let s=A;s<=E;s+=DS){const e=el(s);if(e!==on||s+DS>E){(on?es:nel).push([p,Math.min(s,E)]);p=s;on=e}}}
    for(const [a0,b0] of nel)for(const [p,q] of cuts(a0,b0,H))for(const sd of[1,-1])add(ribbon(p,q,s=>{const w=HWs(s),t=[[w+4,-.75,0],[w+.55,-.02,.2],[w+.5,-.04,.2]].map(u=>[sd*u[0],u[1],u[2]]);return sd>0?t.reverse():t}),groundM,-6);
    // 고가: 상판 두께와 기둥
    const P=[];for(const [a0,b0] of es)for(const [p,q] of cuts(a0,b0,H)){add(ribbon(p,q,s=>{const w=HWs(s)+.95;return[[w,.05,.95],[w,-1.5,.3],[-w,-1.5,.3],[-w,.05,.95]]}),medM,0,LR);
      for(let s=p+12;s<q;s+=26){const o=Object.assign({},sample(s)),gy=terr.y(o.x,o.z),h=o.y-1.4-gy;let hit=0;for(let i=0;i<trk.n;i+=2)if(trk.y[i]<o.y-3&&Math.hypot(trk.x[i]-o.x,trk.z[i]-o.z)<trk.w[i]+3)hit=1;if(h>1&&!hit)P.push({g:new T.BoxGeometry(o.w*1.1,h+2,1.8),p:[o.x,gy+h/2-1,o.z],r:[0,-o.h,0],c:th==='ice'?'#8fc4ea':'#8a8496'})}}
    if(P.length)add(merge(P),solid,0,LS,LR);
    for(const g of H)for(const s of[g.a,g.b]){const o=sample(s),w=o.w+.95;const m=add(merge([box(w*2,1.55,.5,0,-.78,0,'#77718a'),...[-1,0,1].map(i=>box(w*.5,.24,.06,i*w*.62,-.45,(s===g.a?-1:1)*.27,'#ffb020',.7))]),solid,0,LR);const u=Object.assign({},sample(s));m.position.set(u.x,u.y,u.z);m.rotation.y=-u.h}
    const step=th==='port'?30:th==='coast'?46:52,col=th==='ice'?'#9fdcff':'#ffe0a8';let li=0;
    for(let s=A+20;s<E-10;s+=step){const o=Object.assign({},sample(s)),sd=o.k>.002?-1:o.k<-.002?1:(li++%2?1:-1);if(H.some(g=>s>g.a-4&&s<g.b+4))continue;at(s,sd*(o.w+1.4),-.6,v);lp.push([v.x,v.y,v.z,-o.h+(sd>0?Math.PI:0),1,s]);lampS.push({s,y:7.7,x:[sd*(o.w-1.3)]})}
    inst(merge([{g:new T.CylinderGeometry(.08,.13,8.2,6),p:[0,4.1,0],c:'#5d6478'},box(2.9,.11,.12,1.4,8.2,0,'#5d6478'),box(1,.12,.32,2.6,8.13,0,col,1.6)]),solid,lp);
    // 흩뿌리기: 트랙 둘레의 땅에서 고른다
    const strew=(n,lo,hi,f)=>{for(let i=0;i<n;i++){const x=lerp(terr.x0+10,terr.x1-10,r()),z=lerp(terr.z0+10,terr.z1-10,r()),d=terr.dist(x,z);if(d<lo||d>hi||r()>1-.75*ss(lo,hi,d))continue;const y=terr.y(x,z);f(x,y,z,d)}};
    const area=(terr.x1-terr.x0)*(terr.z1-terr.z0),pine=(per,hi,sc,ok)=>strew(area/per|0,14.5,hi,(x,y,z)=>{if(!ok||ok(x,y,z))tr.push([x,y-.3,z,r()*6,sc*(.7+r()*.8),0])});
    if(th==='forest'){pine(135,120,1.6);inst(pineGeo('#24463a','#325a45','#f2f6ff'),solid,tr);const hs=[];strew(60,26,60,(x,y,z)=>hs.length<9&&hs.push([x,y-1,z,r()*6,1.3,0]));
      inst(merge([box(7,3.6,5.4,0,1.8,0,'#7a4a30'),{g:new T.CylinderGeometry(4.4,4.4,8,3).rotateZ(Math.PI/2).rotateX(Math.PI/2*3),p:[0,4.4,0],s:[1,.75,1],c:'#f4f7ff'},...[-2,0,2].flatMap(x=>[box(1.1,1.2,.1,x,2,2.75,'#ffc56a',1.5),box(1.1,1.2,.1,x,2,-2.75,'#ffc56a',1.5)]),box(.9,2.6,.9,2,6.4,0,'#6a5a58')]),solid,hs)}
    if(th==='pass'){pine(330,110,1.4);inst(pineGeo('#4d6270','#6d8494','#ffffff'),solid,tr);const rk=[],g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=.75+.5*fb(p.getX(i)*.4+.3,p.getY(i)*.4+p.getZ(i)*.3);p.setXYZ(i,p.getX(i)*q,p.getY(i)*q,p.getZ(i)*q)}g.computeVertexNormals();
      strew(area/2600|0,15.5,70,(x,y,z)=>rk.push([x,y,z,r()*6,1.6+r()*3.6,0]));inst(merge([{g,c:'#6a6f7c'},{g,p:[0,.14,0],s:[.95,.95,.95],c:'#eef3fb'}]),solid,rk)}
    if(th==='coast'||th==='port'){const w=add(new T.PlaneGeometry(5200,5200).rotateX(-Math.PI/2),waterM,-7);w.position.y=th==='port'?-6.5:minY-13;w.userData.sea=1;world.userData.sea=w}
    if(th==='coast'){const wy=minY-12;pine(170,110,1.4,(x,y,z)=>y>wy+5);inst(pineGeo('#1c3b48','#28505c','#dfeaff'),solid,tr);
      const zf=feat.opens[0],s=(zf.a+zf.b)/2;at(s,58,0,v);const ly=minY-13,lh=new T.Group;lh.position.set(v.x,ly,v.z);const lm=new T.Mesh(merge([{g:new T.DodecahedronGeometry(13,1),s:[1,.55,1],c:'#4a5468'},{g:new T.CylinderGeometry(2.1,3.4,26,18),p:[0,18,0],c:'#f3f4fa',e:.12},...[10,18,26].map(y=>({g:new T.CylinderGeometry(3.05-y*.03,3.2-y*.03,3.4,18),p:[0,y,0],c:'#e0243a',e:.15})),{g:new T.CylinderGeometry(3.1,3.1,.6,18),p:[0,31.2,0],c:'#333a4a'},{g:new T.CylinderGeometry(1.5,1.5,3,12),p:[0,33,0],c:'#fff3c8',e:2},{g:new T.ConeGeometry(2.3,2.2,14),p:[0,35.6,0],c:'#c01c30',e:.1}]),solid);lh.add(lm);
      const bg=new T.CylinderGeometry(.8,13,170,16,1,true);bg.translate(0,-85,0);bg.rotateZ(Math.PI/2);beam=new T.Mesh(bg,beamM);beam.position.y=33;const b2=beam.clone();b2.rotation.y=Math.PI;beam.add(b2);b2.position.set(0,0,0);lh.add(beam);lh.traverse(o=>o.frustumCulled=false);world.add(tag(lh,LR));world.userData.lh=lh}
    if(th==='ice'){const cr=(R1,H,tip)=>{const a=new T.CylinderGeometry(R1*.82,R1,H,6,1,true),b=new T.ConeGeometry(R1*.82,tip,6,1,true);a.translate(0,H/2,0);b.translate(0,H+tip/2,0);return[a,b]};const ng=merge([[.5,.62,.38,0,0,0],[.34,.38,.3,.42,.1,-.42],[.3,.3,.26,-.4,-.12,.45],[.24,.2,.22,.05,.42,.1]].flatMap(([a,h,t,x,z,l],i)=>cr(a,h,t).map(g=>{const n=g.toNonIndexed();n.computeVertexNormals();return{g:n,p:[x,0,z],r:[z*.8,i,l]}})));
      const L=[];strew(area/300|0,13.5,95,(x,y,z,d)=>{const s=1.4+r()*2.6+Math.min(6,(d-12)*.1);L.push([x,y-.8,z,r()*6,s*1.5,0,0,1.5+r()*1.7,(r()-.5)*.22,(r()-.5)*.22])});inst(ng,iceM,L);
      // 나선 한가운데의 얼음 기둥
      let x=0,z=0,n=0,top=-1e9;for(let i=0;i<trk.n;i++)if(trk.el[i]&&Math.abs(trk.k[i])>.01){x+=trk.x[i];z+=trk.z[i];n++;top=Math.max(top,trk.y[i])}x/=n;z/=n;const gy=terr.y(x,z)-4,H1=top-gy+34,pg=new T.CylinderGeometry(15,30,H1,11,9),p=pg.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i),q=.82+.4*fb(a*.16+.5,y*.006+.2)+.1*Math.sin(a*5+y*.09);p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}const pn=pg.toNonIndexed();pn.computeVertexNormals();
      const m=add(pn,iceTM,0,LR);m.position.set(x,gy+H1/2,z);const tip=add((()=>{const g=new T.ConeGeometry(16,46,7,2).toNonIndexed();g.computeVertexNormals();return g})(),iceTM,0,LR);tip.position.set(x,gy+H1+20,z)}
    if(th==='port'){const a=[],b=[],d=[],put=(x,z,w,h,l,ty,y,rot)=>{a.push(x,y,z,r());b.push(w,h,l,0);d.push(rot,ty)};
      for(let s=A;s<E;s+=13.2)for(const sd of[1,-1])for(const [lo,q] of[[5.4,.8],[12,.7]]){if(r()>q)continue;const o=Object.assign({},sample(s)),l=sd*(o.w+lo);at(s,l,0,v);if(terr.dist(v.x,v.z)<o.w+lo-1.4||feat.gaps.some(g=>s>g.a-14&&s<g.b+14))continue;const gy=terr.y(v.x,v.z);if(gy<-5)continue;put(v.x,v.z,2.6,2.6*(1+Math.floor(r()*3.4)),12.2,0,gy-.1,-o.h)}
      strew(area/900|0,27,120,(x,y,z)=>{if(y>-5)put(x,z,5.2,2.6*(1+Math.floor(r()*6)),12.4,0,y-.1,Math.round(r()*2)*Math.PI/2)});boxes(a,b,d,conM);
      const a2=[a.length=0];a.length=b.length=d.length=0;const W=(terr.x1-terr.x0)/2+140,Z=(terr.z1-terr.z0)/2+140,mx=(terr.x0+terr.x1)/2,mz=(terr.z0+terr.z1)/2;for(let i=0;i<64;i++){const t=i/64*6.283+r()*.05,q=1+r()*.35;put(mx+Math.cos(t)*W*q,mz+Math.sin(t)*Z*q,30+r()*18,40+r()*110,30,r()<.7?1:0,-8,r()*3)}boxes(a,b,d,bldM);
      const cr=[],Y='#ff5a2c';strew(200,34,90,(x,y,z)=>{if(cr.length<7&&y>-5&&!cr.some(q=>Math.hypot(q[0]-x,q[2]-z)<120))cr.push([x,y-.4,z,Math.round(r()*3)*Math.PI/2,1,0])});
      inst(merge([...[-9,9].flatMap(x=>[-7,7].map(z=>box(1.3,46,1.3,x,23,z,Y,.12))),box(20,1.4,1.4,0,30,7,Y,.12),box(20,1.4,1.4,0,30,-7,Y,.12),box(76,2.2,2,-14,47,-5,Y,.12),box(76,2.2,2,-14,47,5,Y,.12),box(1.2,20,1.2,4,57,-5,Y,.12),box(1.2,20,1.2,4,57,5,Y,.12),box(1,1,12,4,67,0,Y,.12),{g:new T.BoxGeometry(48,.5,.5),p:[-20,57,0],r:[0,0,.42],c:Y,e:.12},box(5,3,6,-26,43.5,0,'#dfe4f2',.4),box(.8,.8,.8,4,68.4,0,'#ff2030',2.4),...[-40,-28,-16,-4,8,20].map(x=>box(1,.25,11,x,45.7,0,'#d8f6ff',1.8))]),solid,cr,[LR])}
  }
}
/* ---------- 지름길: 본선에서 갈라졌다가 다시 만나는 진짜 길 ----------
   길 위의 위치는 언제나 본선 거리 s로 센다. 지름길 안에서는 같은 s 구간을 더 짧은 길이로 지나므로 앞서게 된다.
   BR에 지름길을 넣어 두면 sample, at, ribbon이 모두 그 길을 기준으로 답한다. */
const inBR=(b,f)=>{const o=BR;BR=b||null;try{return f()}finally{BR=o}},same=f=>(f.br||null)===BR;
// 지름길 안에서 s가 1m 늘 때 실제로 달리는 거리
const brR=s=>{if(!BR)return 1;const l=lapS(s);if(l<=BR.a||l>=BR.b)return 1;return BR.R[Math.min(BR.n,Math.round((l-BR.a)/BR.ds))]};
function makeCut(q){const {a,b,o}=q,w=o.w||4.4,A=Object.assign({},sample(a)),B=Object.assign({},sample(b)),sd=q.side,P0=new V3,P1=new V3,la=A.w-w,lb=B.w-w;at(a,sd*la,0,P0);at(b,sd*lb,0,P1);
  const D=P0.distanceTo(P1),H=D*(o.hd||.33),N=600,P=[],L=[0];const c1=new V3(A.tx,0,A.tz).normalize().multiplyScalar(H).add(P0),c2=new V3(B.tx,0,B.tz).normalize().multiplyScalar(-H).add(P1);
  for(let i=0;i<=N;i++){const t=i/N,u=1-t;P.push([u*u*u*P0.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*P1.x,u*u*u*P0.z+3*u*u*t*c1.z+3*u*t*t*c2.z+t*t*t*P1.z]);if(i)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))}
  // 갈라지는 곳과 만나는 곳: 두 길의 가장자리가 떨어지는 지점
  const pr=(i,s)=>{let lat=0;for(let k=0;k<6;k++){const m=sample(s),dx=P[i][0]-m.x,dz=P[i][1]-m.z;s+=dx*m.tx+dz*m.tz;lat=dx*m.rx+dz*m.rz}return[s,lat]};
  const E0=[],E1=[];let i0=0,i1=N,s=a;for(let i=0;i<=N/2;i++){const r=pr(i,s);s=r[0];E0.push(r);if(r[1]*sd-w>=sample(s).w+.4){i0=i;break}}const sA=s;s=b;for(let i=N;i>=N/2;i--){const r=pr(i,s);s=r[0];E1.push(r);if(r[1]*sd-w>=sample(s).w+.4){i1=i;break}}const sB=s;
  const key=[];E0.forEach((r,i)=>{if(i%6===0||i===i0)key.push([r[0],L[i]])});E1.reverse().forEach((r,i)=>{const j=i1+i;if(i%6===0||j===N)key.push([r[0],L[j]])});key[0][0]=a;key[key.length-1][0]=b;for(let i=1;i<key.length;i++)if(key[i][0]<=key[i-1][0])key[i][0]=key[i-1][0]+.01;
  const n=Math.round((b-a)/2),ds=(b-a)/n,T0={},R=[];for(const k of K3)T0[k]=new Float32Array(n+1);const LL=[];let j=0,m=0;
  for(let i=0;i<=n;i++){const s=a+i*ds;while(j<key.length-2&&s>key[j+1][0])j++;LL.push(lerp(key[j][1],key[j+1][1],cl((s-key[j][0])/(key[j+1][0]-key[j][0]),0,1)))}
  for(let k=0;k<4;k++){const q=LL.slice();for(let i=2;i<n-1;i++)LL[i]=(q[i-2]+q[i-1]+q[i]+q[i+1]+q[i+2])/5}
  const yA=sample(sA).y,yB=sample(sB).y;for(let i=0;i<=n;i++){const s=a+i*ds;while(m<N-1&&L[m+1]<LL[i])m++;const t=cl((LL[i]-L[m])/(L[m+1]-L[m]||1),0,1);T0.x[i]=lerp(P[m][0],P[m+1][0],t);T0.z[i]=lerp(P[m][1],P[m+1][1],t);T0.y[i]=(s<=sA||s>=sB?sample(s).y:lerp(yA,yB,ss(sA,sB,s))+(o.up||0)*ss(sA,sA+45,s)*(1-ss(sB-45,sB,s)))+.035;T0.w[i]=w;R.push((LL[Math.min(n,i+1)]-LL[Math.max(0,i-1)])/(ds*(i&&i<n?2:1)))}
  for(let i=0;i<=n;i++){const p=Math.max(0,i-1),e=Math.min(n,i+1);let tx=T0.x[e]-T0.x[p],ty=T0.y[e]-T0.y[p],tz=T0.z[e]-T0.z[p],l=Math.hypot(tx,ty,tz);tx/=l;ty/=l;tz/=l;const hl=Math.hypot(tx,tz),rx=-tz/hl,rz=tx/hl;T0.tx[i]=tx;T0.ty[i]=ty;T0.tz[i]=tz;T0.rx[i]=rx;T0.ry[i]=0;T0.rz[i]=rz;T0.nx[i]=-ty*tx/hl;T0.ny[i]=hl;T0.nz[i]=-ty*tz/hl;T0.g[i]=ty;T0.h[i]=Math.atan2(tx,-tz);T0.st[i]=0}
  for(let i=1;i<=n;i++){while(T0.h[i]-T0.h[i-1]>Math.PI)T0.h[i]-=Math.PI*2;while(T0.h[i]-T0.h[i-1]<-Math.PI)T0.h[i]+=Math.PI*2}const h0=A.h-T0.h[0],tr=Math.round(h0/6.28318)*6.28318;for(let i=0;i<=n;i++)T0.h[i]+=tr;for(let i=0;i<=n;i++){const p=Math.max(0,i-1),e=Math.min(n,i+1);T0.k[i]=(T0.h[e]-T0.h[p])/Math.max(.1,LL[e]-LL[p])}
  Object.assign(q,{w,T:T0,R,n,ds,sA,sB,len:L[N],save:(sB-sA)-(L[i1]-L[i0]),fa:u=>lerp(sA,sB,u)});
  // 만나는 곳에서 본선이 넓어지는 만큼
  q.ex=s=>{const l=lapS(s);if(l<sB||l>b)return 0;return inBR(q,()=>{const o=sample(l),x=o.x+o.rx*sd*w,z=o.z+o.rz*sd*w;BR=null;const m=sample(l);return Math.max(0,((x-m.x)*m.rx+(z-m.z)*m.rz)*sd-m.w)})};
  const F=(L0,f)=>L0.push(Object.assign(f,{br:q}));if(o.gap)F(feat.gaps,{a:q.fa(o.gap[0]),b:q.fa(o.gap[1])});if(o.gap){const r=q.fa(o.gap[0]);F(feat.ramps,{a:r-17,b:r,l0:-w,l1:w,h:2.1,vy:o.vy||9.5})}
  for(const u of o.pads||[])F(feat.pads,{a:q.fa(u),b:q.fa(u)+9,x:0});for(const [u,k,am,pe,ph] of o.haz||[])F(feat.haz,{s:q.fa(u),kind:k,amp:am,per:pe,ph:ph||0,x0:0,x:0,h:0});for(const [u,x] of o.bugs||[])F(feat.bugs,{s:q.fa(u),lap:-1,x0:x,w});if(o.open)F(feat.opens,{a:q.sA+4,b:q.sB-4})}
function makeCuts(){BR=null;for(const q of feat.brs){if(!q.b)continue;q.side=sample(q.a+(q.b-q.a)*.2).k<0?1:-1;makeCut(q)}}
// 한 길에서 다른 길로 옮겨 탄다. 화면 속 위치와 방향은 그대로 둔다
const camJ={f:0,t:0,p:new V3,l:new V3,P:new V3,L:new V3};
function hopRoad(q,to){const v=new V3,h=inBR(q.br,()=>{at(q.s,q.x,0,v);return sample(q.s).h}),x=q.x;inBR(to,()=>{let s=q.s,o;for(let k=0;k<6;k++){o=sample(s);s+=((v.x-o.x)*o.tx+(v.z-o.z)*o.tz)/brR(s)}o=sample(s);q.s=s;q.x=(v.x-o.x)*o.rx+(v.z-o.z)*o.rz;let d=h-o.h;d=Math.atan2(Math.sin(d),Math.cos(d));q.yaw=(q.yaw||0)+d;if(q===me){me.vx=cl(me.vx+me.v*Math.sin(d)*.6,-13,13);camX+=q.x-x;camJ.f=1}});q.br=to;if(q===me)BR=to}
function brStep(q){if(!feat.brs.length)return;const l=lapS(q.s),b=q.br,mi=q===me;if(b){if(l>=b.b-.6||l<b.a||(l<b.sA||l>b.sB)&&q.x*b.side<-b.w+(mi?0:-1)){hopRoad(q,null);if(mi&&l>b.sB){const g=Math.round(b.save);pop(g+'m 벌었다!','b2');if(on()){tone('triangle',600,1500,.22,.3)}}}return}
  for(const c of feat.brs)if(l>c.a+2&&l<c.sA&&q.x*c.side>HWs(q.s)-(mi?.4:2.6)&&(mi||q.cut)){hopRoad(q,c);if(mi)run.cut=(run.cut|0)+1;return}}
const cutLim=(s,sg)=>{if(BR){const l=lapS(s);return sg===-BR.side&&(l<BR.sA||l>BR.sB)?99:0}for(const c of feat.brs)if(c.side===sg){const l=lapS(s);if(l>c.sB&&l<c.b)return c.ex(s);if(l>c.a+2&&l<c.sA)return 99}return 0};
// 컴퓨터 차도 가끔 지름길로 간다
function cutAi(q){for(const c of feat.brs){const l=lapS(q.s);if(!q.br&&l>c.a-70&&l<c.sA){const id=c.id+'/'+lapOf(q.s);if(q.cid!==id){q.cid=id;q.cut=Math.random()<.4}if(q.cut)q.tx=c.side*(HWs(q.s)-1.4)}}}
// 길, 두께, 난간
function cutMesh(add,road,slab,rail,edge,LR_){for(const q of feat.brs)inBR(q,()=>{const G=feat.gaps.filter(same),w=q.w,mk=(p,e)=>ribbon(p,e,()=>[[-w,0],[-w*.5,0],[0,0],[w*.5,0],[w,0]],1);
  for(const [p,e] of cuts(q.a,q.b,G)){add(mk(p,e),road(q.o.m),-4,LR);add(ribbon(p,e,()=>[[w,-.05],[w,-.95],[-w,-.95],[-w,-.05]]),slab,0,LS)}
  if(!q.o.open){for(const [p,e] of cuts(q.a,q.b,G))add(rail(p,e,q.side),rail.m,0,LS);for(const [p,e] of cuts(q.sA,q.sB,G))add(rail(p,e,-q.side),rail.m,0,LS)}else for(const sd of[1,-1])for(const [p,e] of cuts(q.sA,q.sB,G))add(ribbon(p,e,()=>[[sd*(w-.25),.03,0],[sd*w,.03,.4]]),edge,1);if(q.o.open)for(const [p,e] of[[q.a,q.sA],[q.sB,q.b]])add(rail(p,e,q.side),rail.m,0,LS)})}

/* 빨리 감기 / 되감기 레인 */
const BLT=[[1,-1,0],[0,1,-1],[-1,0,1],[1,0,-1],[0,-1,1],[-1,1,0]],beltDir=(k,i,l)=>BLT[Math.floor(h1(k.a*.13+i*7.7)*5.999)][l];
const beltM=d=>mat(RV,RF+`void main(){float x=vU.x,s=vU.y;float a=fract(s/9.-uTime*(${d>0?'2.6':'-1.6'})),y=abs(x);float c=${d>0?'a+y*.55':'1.-a+y*.55'};float t=step(.12,fract(c))*step(fract(c),.42)*step(y,.8);vec3 k=${d>0?'vec3(.05,.95,.75)':'vec3(1.,.28,.12)'};vec3 v=k*(.16+t*1.05)+k*.9*smoothstep(.93,.97,y);gl_FragColor=vec4(fog(v,vW),1.);}`,Object.assign({},DEC));
let beltMs=null;function beltMesh(add){beltMs=beltMs||{1:beltM(1),'-1':beltM(-1)};for(const k of feat.belts){const n=k.n;for(let i=0;i<n;i++)for(let l=0;l<3;l++){const d=beltDir(k,i,l);if(!d)continue;const L=(k.b-k.a)/n,a=k.a+i*L+5,b=a+L-10;add(ribbon(a,b,s=>{const W3=HWs(s)*2/3,x=(l-1)*W3;return[[x-W3*.44,.045,-1],[x,.045,0],[x+W3*.44,.045,1]]}),beltMs[d],2)}}}
function beltStep(dt){if(BR)return;me.bl=0;if(me.air)return;const s=lapS(me.s);for(const k of feat.belts)if(s>k.a&&s<k.b){const L=(k.b-k.a)/k.n,i=Math.floor((s-k.a)/L),u=(s-k.a)-i*L;if(u<5||u>L-5)return;const W3=HWs(me.s)*2/3,l=cl(Math.floor((me.x+W3*1.5)/W3),0,2),d=beltDir(k,i,l);me.bl=d;if(d>0){me.v=Math.min(Math.max(me.v,me.k.vn+3),me.v+34*dt);me.pb=Math.max(me.pb,.25)}else if(d<0)me.v=Math.max(38,me.v-52*dt);if(d!==me.b0){me.b0=d;if(d&&on())d>0?tone('square',500,1500,.18,.1):tone('square',900,220,.3,.1);if(d)pop(d>0?'▶▶':'◀◀',d>0?'sm b1':'bad')}return}me.b0=0}

/* ---------- 극한 코스(보라 별): 재질, 장치, 풍경 ---------- */
// 도로의 방향(진행, 위, 오른쪽)을 쿼터니언으로
const fM=new T.Matrix4,fA=new V3,fB=new V3,fC=new V3;
const frameQ=(o,q)=>q.setFromRotationMatrix(fM.makeBasis(fA.set(o.rx,o.ry,o.rz),fB.set(o.nx,o.ny,o.nz),fC.set(-o.tx,-o.ty,-o.tz)));
const hue=(h,s=1,l=.5)=>'#'+new T.Color().setHSL(((h%1)+1)%1,s,l).getHexString();
const HUE='vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);}\n';
const XV=`attribute vec2 z;varying vec2 vU,vZ;varying vec3 vW,vN;void main(){vU=uv;vZ=z;vW=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
// 뒤집힌 면에서도 맞는 노멀: 화면 미분으로 접선을 구한다
const XN=HUE+`vec3 nmap(vec3 N,vec2 t){vec3 a=dFdx(vW),b=dFdy(vW);vec2 u=dFdx(vU),v=dFdy(vU);float d=u.x*v.y-u.y*v.x;vec3 X=(a*v.y-b*u.y)*sign(d),Y=(b*u.x-a*v.x)*sign(d);return normalize(N+X/(length(X)+1e-6)*t.x+Y/(length(Y)+1e-6)*t.y);}\n`;
const xroad=(body,o={})=>mat(XV,`varying vec2 vU,vZ;varying vec3 vW,vN;\n`+XN+`void main(){float x=vU.x,s=vU.y,hw=vZ.y;vec3 V=uCam-vW;float D=length(V);V/=D;float fd=exp(-D*.02);vec3 al=vec3(.3),em=vec3(0.);vec2 nm=vec2(0.);float ro=.8;
`+body+`
vec3 N=nmap(normalize(vN)*(gl_FrontFacing?1.:-1.),nm*fd);float sh=shadow(vW+N*.03);vec3 c=pbr(al,N,V,ro,.04,sh)+em;
vec3 q=vW-uCarP;float a=dot(q,uCarD),b=length(q-uCarD*a);float hl=smoothstep(1.,9.,a)*smoothstep(58.,8.,a)*smoothstep(1.4+a*.2,.2+a*.05,b);c+=vec3(1.,.92,.78)*hl*(.06+.35*al);
c*=1.-.6*smoothstep(1.45,.5,length(vec2(b*1.15,max(abs(a)-1.6,0.))));gl_FragColor=vec4(fog(c,vW),1.);}`,Object.assign({side:T.DoubleSide},o));
const dirtM=xroad(`vec4 t1=texture2D(uRockT,vec2(x,s)*.12),t2=texture2D(uRoadT,vec2(x,s)*.17),t3=texture2D(uSnowT,vec2(x,s)*.05),ti=texture2D(uIceT,vec2(x,s)*.036);float n=texture2D(uNoise,vec2(x,s*.4)*.03).r,wb=(texture2D(uNoise,vec2(s*.006,.3)).r-.5)*5.;
float ru=smoothstep(1.1,.2,abs(abs(x-wb)-1.7)),e=smoothstep(hw-2.4,hw,abs(x)+n*1.6-.8);
al=uRoad*(.5+.75*t1.b)*(.7+.55*n)*(1.-.42*ru)+vec3(.05,.035,.02)*t2.b;al=mix(al,uRock*(.5+.8*t1.b),max(e*.8,smoothstep(.62,.8,t2.b)*.5));
nm=(t1.rg-.5)*2.+(t2.rg-.5)*1.6+vec2(sign(x-wb)*ru*.25,0.);ro=.92-.25*ru;
float ck=smoothstep(.35,.85,ti.a)*smoothstep(.42,.62,n+.35*e);em=mix(vec3(2.6,.42,.04),vec3(3.2,1.5,.3),ck)*ck*(.65+.35*sin(uTime*2.+s*.07+n*9.));al*=1.-.8*ck;`);
const plankM=xroad(`float p=floor(s/1.25),f=fract(s/1.25),r=h21(vec2(p,3.1));vec4 t=texture2D(uRockT,vec2(x*.05+r*7.,s*.35));float g=smoothstep(.0,.05,f)*smoothstep(1.,.95,f);float ax=abs(x);
al=mix(vec3(.34,.13,.09),vec3(.62,.3,.16),r)*(.55+.7*t.b)*(.35+.65*g);nm=vec2((t.r-.5)*.8,(t.g-.5)*.5+(smoothstep(.12,.0,f)-smoothstep(.88,1.,f))*.9);ro=.45+.3*t.b;
float st=step(.5,fract((s-ax*1.2)/8.-uTime*1.3)),ch=smoothstep(.55,.35,abs(fract((s+ax*1.15)/7.-uTime*1.6)-.5)*2.)*smoothstep(2.1,1.9,ax);vec3 h=hue(s*.004+uTime*.06);
al=mix(al,vec3(.06,.05,.1),smoothstep(2.25,2.15,ax)*.75);em+=h*ch*.95*(.35+.65*fd);
float ed=smoothstep(.16,.1,abs(ax-hw+.5));em+=mix(h,vec3(1.),.25)*ed*1.5;float bl=smoothstep(.16,.08,length(vec2(fract(s/1.6)*1.6-.8,ax-hw+1.15)));em+=vec3(1.7,1.25,.55)*bl*(.35+.65*step(.5,fract(floor(s/1.6)*.25-uTime*2.)));`);
const marbM=xroad(`vec2 g=vec2(x/3.1+.5*mod(floor(s/4.4),2.),s/4.4),f=fract(g),id=floor(g);vec4 t=texture2D(uRockT,vec2(x,s)*.07),ti=texture2D(uIceT,vec2(x,s)*.05),t2=texture2D(uSnowT,vec2(x,s)*.11);float r=h21(id),n=texture2D(uNoise,vec2(x,s)*.03).r;
float gr=min(min(f.x,1.-f.x)*3.1,min(f.y,1.-f.y)*4.4),j=smoothstep(.12,.03,gr),ax=abs(x);al=mix(vec3(.78,.74,.72),vec3(.93,.9,.86),r)*(.72+.35*t.b);al=mix(al,vec3(.5,.46,.52),smoothstep(.45,.9,ti.a)*.7);
al=mix(al,vec3(.32,.5,.24)*(.6+.8*t2.b),smoothstep(.62,.8,n+.3*j+.2*smoothstep(hw-3.,hw,ax)));al*=1.-.55*j;nm=(t.rg-.5)*.9+(t2.rg-.5)*.5+vec2((r-.5)*.16,(h21(id+7.)-.5)*.16);ro=.42+.3*t.b;
float au=smoothstep(.14,.08,abs(ax-hw+1.1))+smoothstep(.07,.03,abs(ax-hw+1.5));al=mix(al,vec3(1.,.72,.25),au);ro=mix(ro,.22,au);em+=vec3(1.1,.7,.2)*au*.28;float ch=smoothstep(.5,.3,abs(fract((s+ax*1.1)/24.-uTime*.35)-.5)*2.)*smoothstep(1.7,1.5,ax);em+=vec3(.25,.75,1.15)*ch*.38;`);
// 옆면: 흙 둔덕, 네온 레일, 부서진 난간
const bermM=mat(XV,`varying vec2 vU,vZ;varying vec3 vW,vN;\n`+XN+`void main(){vec3 V=uCam-vW;float D=length(V);V/=D;vec4 a=texture2D(uRockT,vU*vec2(.16,.11)),b=texture2D(uRockT,vU*vec2(.5,.4));vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;N=nmap(N,((a.rg-.5)*2.2+(b.rg-.5)*1.4)*exp(-D*.015));vec3 al=uRock*(.4+.75*a.b)*(.7+.5*b.b);
float e=smoothstep(.75,.2,vU.x+(a.b-.5)*.6);vec3 c=pbr(al,N,V,.9,.04,shadow(vW))+uKey*al*.05;c+=vec3(1.6,.32,.05)*smoothstep(.6,.95,texture2D(uIceT,vU*vec2(.09,.07)).a)*e*.8;gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
const neonM=mat(RV,HUE+RF+`void main(){float y=vU.x,s=vU.y,bm=step(.55,y),ps=step(.9,abs(fract(s/4.)-.5)*2.);if(bm+ps<.5)discard;vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 c=pbr(vec3(.75,.78,.85),N,V,.3,.5,1.);vec3 h=hue(s*.004+uTime*.06);
c=mix(c,mix(h,vec3(1.),.3)*(1.35+.45*smoothstep(.4,1.,sin(s*.12-uTime*3.5))),bm);gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
const balM=mat(RV,RF+`void main(){float y=vU.x,s=vU.y,k=h21(vec2(floor(s/14.),2.)),br=step(.28,k);float p=abs(fract(s/1.4)-.5)*2.,ba=step(p,.42+.2*cos(y*9.))*step(y,.8),tp=step(.8,y),pt=step(.93,abs(fract(s/14.)-.5)*2.);if(max(max(ba,tp)*br,pt)<.5||y<.03)discard;vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;
vec4 t=texture2D(uRockT,vec2(s,y)*.3);vec3 al=mix(vec3(.86,.82,.8)*(.7+.4*t.b),vec3(1.,.72,.25),tp*.85);vec3 c=pbr(al,N,V,.4,.05,shadow(vW));gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
// 상판 아래와 옆
const slabM=mat(RV,`uniform vec3 uC;uniform float uB;`+HUE+RF+`void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec4 t=texture2D(uRockT,vU*.09);vec3 al=uC*(.45+.8*t.b);N=normalize(N+(t.rgb-.5)*.9);vec3 c=pbr(al,N,V,.7,.04,1.)+al*uAmb*.25;
if(uB>.5){float x=vU.x,s=vU.y,xx=min(abs(fract((s+x)/9.)-.5),abs(fract((s-x)/9.)-.5));c=mix(c*.35,vec3(.9,.86,.95)*(uAmb*.8+.12),smoothstep(.07,.05,xx));float bl=smoothstep(.3,.12,length(vec2(fract(s/3.)*3.-1.5,abs(x)-7.6)));c+=mix(vec3(1.9,1.3,.5),hue(s*.02)*1.7,.5)*bl*(.4+.6*step(.5,fract(floor(s/3.)*.25+uTime*1.7)));}
gl_FragColor=vec4(fog(c,vW),1.);}`,{u:{uC:val(C('#444')),uB:val(0)},side:T.DoubleSide});
const lavaM=mat(RV,`uniform float uF;`+RF+`void main(){vec2 p=mix(vW.xz*.02,vec2(vU.x*.08,vU.y*.05),uF);float t=uTime*mix(.012,.16,uF);vec2 w=texture2D(uNoise,p*.5+t*.3).rg*.35;float a=texture2D(uNoise,p+w-vec2(0.,t)).r,b=texture2D(uNoise,p*2.7-w+vec2(t*.6,-t*1.4)).r,k=texture2D(uIceT,p*.7+w*.6-vec2(0.,t*.7)).a;
float h=clamp(a*.75+b*.45-.22,0.,1.);vec3 c=mix(vec3(.09,.02,.015),vec3(1.5,.2,.02),smoothstep(.25,.52,h));c=mix(c,vec3(3.2,1.25,.16),smoothstep(.5,.72,h));c+=vec3(2.6,.9,.12)*smoothstep(.3,.9,k)*.9;vec3 d=vW-uCam;gl_FragColor=vec4(mix(c,uFogSun*1.1,1.-exp(-pow(length(d)*uFogD*.55,1.5))),1.);}`,{u:{uF:val(0)},side:T.DoubleSide});
const lavaF=lavaM.clone();lavaF.uniforms=Object.assign({},U,{uF:val(1)});
const caveM=mat(RV,RF+`void main(){vec3 V=normalize(uCam-vW);float D=length(uCam-vW);vec4 a=texture2D(uRockT,vU*vec2(.07,.05)),b=texture2D(uRockT,vU*vec2(.24,.2)),i=texture2D(uIceT,vU*vec2(.045,.03));vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;N=normalize(N+(a.rgb-.5)*1.8+(b.rgb-.5));float pl=.5+.5*sin(uTime*1.7+vU.y*.05);
vec3 al=uRock*(.35+.8*a.b);vec3 c=al*(vec3(1.3,.42,.14)*(.35+.5*max(-N.y,0.)+.25*pl)+.06);float ck=smoothstep(.3,.8,i.a)*smoothstep(.4,.6,a.b+.15);c+=mix(vec3(2.4,.34,.03),vec3(3.,1.3,.25),ck)*ck*(.6+.5*pl);gl_FragColor=vec4(mix(c,vec3(.5,.1,.03),1.-exp(-D*.0045)),1.);}`,{side:T.DoubleSide});
const kalM=mat(RV,HUE+RF+`void main(){float u=vU.x,s=vU.y,a=fract(u*12.)-.5,D=length(uCam-vW);float r=smoothstep(.12,.02,abs(fract(s/11.)-.5)-.36),l=smoothstep(.07,.02,abs(a)),z=smoothstep(.1,.02,abs(fract(s/22.+abs(a)*1.6-uTime*.8)-.5));vec3 h=hue(s*.003+u*.5+uTime*.12);
float nr=smoothstep(3.,26.,D);vec3 c=mix(uZen*.25,h*.12,.5)+h*l*(.25+.6*nr)+hue(s*.003+uTime*.12+.45)*z*(.35+.95*nr);float rg=smoothstep(.06,.03,abs(fract(s/33.)-.5));c+=mix(vec3(1.),h,.5)*rg*(.5+1.5*nr);gl_FragColor=vec4(mix(c,hue(uTime*.12)*.35,1.-exp(-D*.005)),1.);}`,{side:T.DoubleSide});
// 징검다리 발판: 다가가면 물음표가 정답(초록)과 가짜(빨강)로 바뀐다
const podT=canvasTex2(768,256,(x,w,h)=>{x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.strokeStyle='#fff';x.lineCap='round';x.font='700 210px '+KR;x.fillText('?',128,140);x.lineWidth=30;x.beginPath();x.arc(384,128,82,0,7);x.stroke();x.beginPath();x.arc(384,128,26,0,7);x.fill();x.lineWidth=36;x.beginPath();x.moveTo(572,60);x.lineTo(708,196);x.moveTo(708,60);x.lineTo(572,196);x.stroke()});
const podM=mat(`attribute vec4 a;varying vec3 vO,vN,vW;varying vec4 vA;void main(){vA=a;vO=position;vec4 p=instanceMatrix*vec4(position,1.);vW=p.xyz;vN=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
`uniform sampler2D m;varying vec3 vO,vN,vW;varying vec4 vA;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);float s=vA.x,r=length(vO.xz)/4.,pu=.6+.4*sin(uTime*(s>1.5?7.:5.)+vA.z);vec3 hc=s<.5?vec3(2.6,1.7,.3):s<1.5?vec3(.25,3.,1.2):vec3(3.2,.22,.3);vec3 c;
if(vO.y>-.02){float t=texture2D(m,vec2((s+clamp(vO.x/6.2+.5,0.,1.))/3.,clamp(.5-vO.z/6.2,0.,1.))).a*step(max(abs(vO.x),abs(vO.z)),3.1);vec3 b=s<.5?vec3(.42,.2,.75):s<1.5?vec3(.03,.6,.3):vec3(.62,.03,.1);c=b*(.8+.4*(1.-r))+hc*(smoothstep(.8,.88,r)*smoothstep(1.,.95,r)*1.4*pu+t*(s<.5?.95:1.25)+vA.y*1.6);}
else{float k=step(.5,fract(atan(vO.z,vO.x)*2.5465));c=mix(vec3(.95,.92,.98),s<.5?vec3(.55,.2,.95):s<1.5?vec3(.05,.75,.4):vec3(.9,.08,.15),k)*(.3+.5*max(dot(N,uL),0.)+.25);c+=hc*smoothstep(.5,.05,-vO.y)*1.1;}
gl_FragColor=vec4(fog(c,vW),1.);}`,{u:{m:val(podT)}});
const tileM=mat(`varying vec3 vO,vN,vW;varying vec2 vS;void main(){vS=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));vO=position*vec3(vS.x,1.,vS.y);vec4 p=instanceMatrix*vec4(position,1.);vW=p.xyz;vN=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
HUE+`varying vec3 vO,vN,vW;varying vec2 vS;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);vec2 e=vS*.5-abs(vO.xz);float d=min(e.x,e.y);vec4 t=texture2D(uRockT,vO.xz*.12);vec3 h=hue(vW.x*.002+uTime*.08);vec3 c=mix(vec3(.16,.09,.3),vec3(.3,.18,.5),t.b)*(.5+.4*step(.08,abs(fract(vO.z/2.)-.5)*.5));float ch=smoothstep(.5,.35,abs(fract((-vO.z-abs(vO.x)*1.1)/8.-uTime*1.2)-.5)*2.)*step(abs(vO.x),1.3);c+=vec3(.2,1.1,.9)*ch*.45+mix(h,vec3(1.),.35)*smoothstep(.42,.2,d)*(.55+1.3*smoothstep(6.,30.,length(uCam-vW)));gl_FragColor=vec4(fog(c,vW),1.);}`);
// 바닥 경고 원 (r: 0~1 진행)
const warnM=mat(RV,`uniform vec3 uC;uniform float uP;`+RF+`void main(){vec2 p=vU*2.-1.;float r=length(p),a=atan(p.y,p.x);float k=smoothstep(.06,.02,abs(r-.92))+smoothstep(.05,.0,abs(r-mix(.9,.05,uP)))*.8+step(r,.9)*(.12+.2*uP)*(.6+.4*sin(uTime*6.))+smoothstep(.05,.02,abs(r-.72))*step(.5,fract(a*1.27+uTime));gl_FragColor=vec4(uC*k,min(k,1.));}`,Object.assign({u:{uC:val(C('#f00')),uP:val(0)}},DEC0(),ADD));
function DEC0(){return{polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,side:T.DoubleSide,transparent:true}}
const cloudM=mat(RV,`uniform float uH;`+RF+`void main(){vec3 d=uCam-vW;float D=length(d);vec2 p=vW.xz*.0016;float t=uTime*.004;float n=texture2D(uNoise,p+t).r*.55+texture2D(uNoise,p*3.1-t*1.6).r*.3+texture2D(uNoise,p*9.+t*2.).r*.15,m=texture2D(uNoise,p+t+uL.xz*.012).r*.55+texture2D(uNoise,p*3.1-t*1.6+uL.xz*.03).r*.3;float l=clamp((n-m-.1)*3.2+.5,0.,1.);
vec3 c=mix(uMid*.75+uAmb*.2,uCloud,l)+uKey*l*l*.35;float s=max(dot(normalize(-d*vec3(1.,0.,1.)),uSun),0.);c+=uSunC*pow(s,8.)*.35;c=mix(uZen*.5+uMid*.3,c,smoothstep(.25,.55,n));gl_FragColor=vec4(mix(c,fogc(-d),1.-exp(-pow(D*.00065,1.7))),1.);}`,{u:{uH:val(0)},side:T.DoubleSide});
const puffM=mat(`varying vec3 vN,vW;varying float vR;void main(){vec4 p=instanceMatrix*vec4(position,1.);vW=p.xyz;vN=normalize(mat3(instanceMatrix)*normal);vR=instanceMatrix[3].x*.013;gl_Position=projectionMatrix*viewMatrix*p;}`,`varying vec3 vN,vW;varying float vR;void main(){vec3 d=uCam-vW;float D=length(d);vec3 V=d/D,N=normalize(vN);float f=abs(dot(N,V)),n=texture2D(uNoise,vec2(vW.x+vW.z,vW.y*1.4)*.011+vR+uTime*.003).r;float a=smoothstep(.25,.95,f+(n-.5)*.9)*smoothstep(12.,60.,D)*.85;vec3 c=mix(uMid*.8+uAmb*.3,uCloud*1.05,clamp(N.y*.5+.5+(n-.5),0.,1.))+uKey*max(dot(N,uL),0.)*.3;gl_FragColor=vec4(mix(c,fogc(-d),1.-exp(-pow(D*.0011,1.7))),a);}`,OVER);
const whaleM=mat(`attribute vec3 color;varying vec3 vN,vW,vC,vO;void main(){vO=position;vC=color;vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,`varying vec3 vN,vW,vC,vO;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float n=texture2D(uNoise,vO.xz*.014).r,g=smoothstep(.55,.45,abs(fract(vO.x*.42)-.5))*step(vC.b,2.)*step(.8,vC.r);vec3 al=vC*(.8+.35*n)*(1.-.28*g);vec3 c=pbr(al,N,V,.45,.05,1.)+al*(uMid*.35+uCloud*.12)*(1.-.5*N.y)+uKey*pow(1.-max(dot(N,V),0.),3.)*.35;
float bk=step(vC.r,.6)*smoothstep(-.1,.5,N.y);c*=1.-.45*bk*smoothstep(.42,.62,texture2D(uNoise,vO.xz*.021+.3).r);
for(int i=0;i<2;i++){float g2=i<1?.21:.47;vec2 q=vO.xz*g2+vec2(.5*mod(floor(vO.z*g2),2.),0.),id=floor(q),f=fract(q)-.5-(vec2(h21(id),h21(id+5.))-.5)*.4;float h=h21(id+float(i)*31.),r=(.1+.17*h)*step(i<1?.25:.55,h),st=smoothstep(r,r*.55,length(f))*step(.01,r)*bk;c=mix(c,mix(vec3(.62,.82,1.),vec3(.35,1.1,1.5),step(.8,h))*(.85+.5*step(.8,h)*sin(uTime*2.5+h*60.)),st*.85);}gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
const parkM=mat(RV,HUE+RF+`void main(){vec3 d=uCam-vW;float D=length(d);vec2 g=vW.xz/26.;vec3 c=uRoad*(.5+.4*texture2D(uNoise,vW.xz*.01).r)*(uAmb*.7+.08);for(int i=0;i<4;i++){vec2 o=vec2(float(i-2*(i/2)),float(i/2)),id=floor(g-.5+o),q=(id+.5+(vec2(h21(id),h21(id+9.))-.5)*.8-g)*26.;float r=length(q),h=h21(id+3.);c+=hue(h)*exp(-r*r*.012)*.42*step(.25,h21(id+5.))*(.75+.25*sin(uTime*(1.+h*3.)+h*20.));}
vec2 k=abs(fract(vW.xz/52.)-.5);float w=smoothstep(.46,.47,max(k.x,k.y));c=mix(c,c*1.25+vec3(.035,.03,.045),w);gl_FragColor=vec4(fog(c,vW),1.);}`);
const plumeM=mat(RV,RF+`void main(){float x=vU.x*2.-1.,y=vU.y;float w=.16+.8*y;vec2 p=vec2(x*.35/(.4+y),y*.8-uTime*.03);float n=texture2D(uNoise,p).r*.6+texture2D(uNoise,p*2.6-vec2(0.,uTime*.05)).r*.4,m=texture2D(uNoise,p+vec2(.03,.05)).r*.6+texture2D(uNoise,p*2.6-vec2(-.03,uTime*.05)).r*.4;float a=smoothstep(w,w*.35,abs(x)+(n-.5)*.7)*smoothstep(1.,.55,y);vec3 c=mix(vec3(.06,.045,.06),uMid*.9+.1,clamp((n-m)*3.+.45,0.,1.));c=mix(c,vec3(2.2,.5,.08),pow(1.-y,5.)*.85*n);gl_FragColor=vec4(c,a*.93);}`,Object.assign({side:T.DoubleSide},OVER));
const volcM=mat(RV,RF+`void main(){vec3 d=uCam-vW;float D=length(d);vec4 r=texture2D(uRockT,vU*vec2(18.,5.)),q=texture2D(uRockT,vU*vec2(60.,16.));vec3 N=normalize(vN);if(N.y<0.)N=-N;N=normalize(N+(r.rgb-.5)*1.4+(q.rgb-.5)*.6);vec3 c=uRock*(.35+.75*r.b)*(uAmb*.8+uKey*max(dot(N,uL),0.));float u=vU.x*22.+(texture2D(uNoise,vec2(vU.x*3.,vU.y*1.2)).r-.5)*7.,f=abs(fract(u)-.5),id=h21(vec2(floor(u),4.));
float w=.03+.12*vU.y*vU.y,s=smoothstep(w,w*.3,f)*step(.45,id)*smoothstep(.05,.3,vU.y);float n=texture2D(uNoise,vec2(u*.4,vU.y*5.+uTime*.05)).r;c=mix(c,mix(vec3(1.6,.22,.02),vec3(3.2,1.3,.2),n),s);c+=vec3(1.8,.35,.05)*smoothstep(.86,1.,vU.y)*.7;gl_FragColor=vec4(mix(c,fogc(-d),1.-exp(-pow(D*uFogD*.45,1.6))),1.);}`,{side:T.DoubleSide});
const spoutM=mat(RV,`uniform vec3 uC;`+RF+`void main(){float a=texture2D(uNoise,vec2(vU.x*2.,vU.y*.7-uTime*1.1)).r,b=texture2D(uNoise,vec2(vU.x*5.,vU.y*1.8-uTime*1.9)).r;float k=smoothstep(.35,.8,a*.6+b*.5+.15*(1.-vU.y))*(1.-pow(vU.y,2.))*smoothstep(0.,.05,vU.y)*smoothstep(14.,75.,length(uCam-vW));gl_FragColor=vec4(uC*k,k*.9);}`,Object.assign({u:{uC:val(C('#fff'))},side:T.DoubleSide,transparent:true},ADD));
const goldM=mat(`varying vec3 vN,vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,HUE+`uniform float uK;varying vec3 vN,vW;void main(){vec3 V=normalize(uCam-vW);float f=pow(1.-abs(dot(normalize(vN),V)),1.5);gl_FragColor=vec4((mix(vec3(1.5,.95,.25),hue(uTime*.3+uK)*1.6,.35)*(1.1+f*1.4)),1.);}`,{u:{uK:val(0)}});
const trailM=mat(RV,RF+`void main(){float k=smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x)*(.35+.65*smoothstep(.3,1.,sin(vU.y*.35-uTime*3.5)));gl_FragColor=vec4(vec3(.35,1.25,1.7)*k,k);}`,Object.assign(DEC0(),ADD));
// 가장자리부터 떨어져 나가는 판자: 내 차가 다가오면 무너진다
const crumU={uMe:val(-1e4)};
const crumM=mat(`attribute vec3 color;attribute vec4 a;uniform float uMe;uniform float uTime;varying vec3 vC,vN,vW;void main(){float k=clamp((uMe+95.-a.x-a.y*46.)/70.,0.,1.);float c=k*2.6,sn=sin(k*a.z*7.),cs=cos(k*a.z*7.);vec3 p=position;p.xy=mat2(cs,sn,-sn,cs)*p.xy;p.y+=sin(uTime*40.+a.y*9.)*.05*step(.001,k)*step(k,.12);vec4 q=instanceMatrix*vec4(p,1.);q.y-=30.*c*c*step(.12,k)*(k-.12);vW=q.xyz;vN=mat3(instanceMatrix)*normal;vC=color;gl_Position=projectionMatrix*viewMatrix*q;}`,`varying vec3 vC,vN,vW;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;gl_FragColor=vec4(fog(pbr(vC,N,V,.8,.04,shadow(vW)),vW),1.);}`,{u:crumU,side:T.DoubleSide});
// 새끼 고래 (머리는 -z)
const calfG=()=>merge([{g:new T.SphereGeometry(1,20,14),p:[0,-3.4,.6],s:[4.3,2.9,7.6],c:'#3f6aa8'},{g:new T.SphereGeometry(1,18,10),p:[0,-4.3,-.2],s:[3.7,2.4,6.6],c:'#e6ecf6'},{g:new T.ConeGeometry(1.7,6,10).rotateX(Math.PI/2),p:[0,-2.8,8.8],c:'#3f6aa8'},...[-1,1].flatMap(s=>[{g:new T.SphereGeometry(1,10,6),p:[s*2.5,-2.3,12],s:[2.5,.28,1.3],r:[0,s*-.5,0],c:'#35598f'},{g:new T.SphereGeometry(1,10,6),p:[s*5.4,-4,-.6],s:[2.9,.3,1.2],r:[0,s*-.5,s*-.35],c:'#35598f'},{g:new T.SphereGeometry(.42,8,6),p:[s*3.5,-3.3,-4],c:'#0b0f1c'},{g:new T.SphereGeometry(.14,6,4),p:[s*3.8,-3.1,-4.2],c:'#ffffff',e:1}])]);
// 고래 뱃속: 갈비뼈가 숨 쉬듯 천천히 밝아진다
const bellyM=mat(RV,RF+`void main(){vec3 V=normalize(uCam-vW);float D=length(uCam-vW),u=vU.x,s=vU.y;vec4 a=texture2D(uRockT,vec2(u*2.,s*.03)),i=texture2D(uIceT,vec2(u*1.3,s*.02));vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;N=normalize(N+(a.rgb-.5)*.9);float br=.5+.5*sin(uTime*1.6-s*.05),rb=smoothstep(.32,.5,abs(fract(s/13.)-.5)),w=pow(max(dot(reflect(-V,N),vec3(0.,1.,0.)),0.),12.);
vec3 c=mix(vec3(.3,.035,.07),vec3(.5,.09,.12),a.b)*(.5+.35*br);c=mix(c,vec3(1.05,.55,.42)*(.4+.35*br),rb*.8);c+=vec3(.75,.1,.3)*smoothstep(.45,.95,i.a)*(.3+.35*br)+vec3(.35,.2,.2)*w;gl_FragColor=vec4(mix(c,vec3(.2,.02,.05),1.-exp(-D*.006)),1.);}`,{side:T.DoubleSide});
const HK=()=>KARTS[KARTS.length-1]; // 캥푸
function extreme(c,add){const r=rng(c.seed*13),E=LAP||S0+(trk.n-1)*DS,v=new V3,Q=new T.Quaternion,th=c.theme,H=feat.gaps.filter(g=>!g.br),el=s=>trk.el[cl(Math.round((lapS(s)-S0)/DS),0,trk.n-1)]>.5,o3=s=>Object.assign({},sample(s));
  const L0=[],put=(g,m,s,x,y,...l)=>{const o=o3(s),q=new T.Mesh(g,m);at(s,x,y,q.position);frameQ(o,q.quaternion);q.frustumCulled=false;world.add(tag(q,...l));return q};
  const ticks=[];world.userData.tick=(t,dt)=>{for(const f of ticks)f(t,dt)};crumU.uMe.value=-1e4;
  const base=c.air?-1e3:minY-(th==='carnival'?5:th==='giant'?1.1:0),gy=(x,z)=>terr?terr.y(x,z):base;
  // 트랙에서 얼마나 떨어졌는지 (y보다 낮은 길만 보거나 전부)
  const far=(x,z,y=1e9)=>{let d=1e9;for(let i=0;i<trk.n;i+=3){if(trk.y[i]-3>y+1e8)continue;const e=Math.hypot(trk.x[i]-x,trk.z[i]-z)-trk.w[i];if(e<d)d=e}for(const q of feat.brs)for(let i=0;i<=q.n;i+=3){const e=Math.hypot(q.T.x[i]-x,q.T.z[i]-z)-q.w;if(e<d)d=e}return d};
  let bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;for(let i=0;i<trk.n;i++){bx0=Math.min(bx0,trk.x[i]);bx1=Math.max(bx1,trk.x[i]);bz0=Math.min(bz0,trk.z[i]);bz1=Math.max(bz1,trk.z[i])}const mx=(bx0+bx1)/2,mz=(bz0+bz1)/2;
  const skin=th==='whale'&&!c.ex?{a:feat.cans[0].a-150,b:feat.cans[0].a+2,skin:1}:null,HX=skin?H.concat([skin]):H.concat(feat.zones.filter(z=>z.k==='load'));
  const road=th==='volcano'?dirtM:th==='whale'?marbM:plankM,GI=th==='giant',GL=th==='glitch',TR=th==='tree',MT=GI?GM:GL?ZM:TR?WM:null;
  if(TR);else if(MT){const S=[];for(const g of c.lay.seg){const l=S[S.length-1];l&&l.m===g.o.m?l.b=g.s+g.L:S.push({a:g.s,b:g.s+g.L,m:g.o.m})}for(const k of S)if(MT[k.m])for(const [p,q] of cuts(k.a,Math.min(k.b,E),HX.concat(k.m==='quilt'?feat.beds:[])))add(ribbon(p,q,s=>{const w=HWs(s)+.6;return[[-w,0],[-w*.5,0],[0,0],[w*.5,0],[w,0]]},1),MT[k.m],-5,LR)}
  else for(const [p,q] of cuts(0,E,HX))add(ribbon(p,q,s=>{const w=HWs(s)+.6;return[[-w,0],[-w*.5,0],[0,0],[w*.5,0],[w,0]]},1),road,-5);
  // 상판 두께
  const sl=slabM.clone();sl.uniforms=Object.assign({},U,{uC:val(C(c.slab)),uB:val(th==='carnival'?1:0)});const tk=GI?.9:GL?1.4:th==='carnival'?1.1:th==='whale'?2.4:1.7;
  if(!TR)for(const [p,q] of cuts(0,E,GI?HX.concat(feat.beds):HX))add(ribbon(p,q,s=>{const w=HWs(s)+.62;return th==='whale'?[[w,0],[w*.8,-tk],[0,-tk*1.5],[-w*.8,-tk],[-w,0]]:[[w,0],[w,-tk],[-w,-tk],[-w,0]]}),sl,0,LS);
  // 난간
  if(!TR)for(const sd of[1,-1])for(const [p,q] of cuts(0,E,HX.concat(GI?feat.beds:[],feat.opens.filter(o=>!o.br&&(!o.sd||o.sd===sd)),feat.brs.filter(b=>b.side===sd).flatMap(b=>[{a:b.a,b:b.sA+1},{a:b.sB-1,b:b.b}]))))
    if(GI)add(ribbon(p,q,s=>{const w=HWs(s);return[[sd*(w+.62),0],[sd*(w+.62),1.15],[sd*(w+1.15),1.15],[sd*(w+1.15),-.9]]}),gRailM,0,LS,LR);else if(GL)add(ribbon(p,q,s=>{const w=HWs(s);return[[sd*(w+.62),0],[sd*(w+.62),1],[sd*(w+1),1],[sd*(w+1),-1.2]]}),railGM,0,LS);else add(th==='volcano'?ribbon(p,q,(s,u)=>{const w=HWs(s),n=fb(s*.013+sd*.2,.4),m=fb(s*.05,.7+sd*.1),e=el(s),k=Math.min(1,Math.min(s-p,q-s)/8+.2);return[[sd*(w+.35),-.2,0],[sd*(w+.8),(.5+m*.5)*k,.6],[sd*(w+1.5+m),(1+n*1.4)*k,1.4],[sd*(w+3+n*2),(.9+m*1.5)*k,2.6],[sd*(w+(e?3.6:6)),e?-1.7:-1.2,4.5]]},1):th==='whale'?ribbon(p,q,s=>{const w=HWs(s);return[[sd*(w+.6),0,0],[sd*(w+.6),.8,.8],[sd*(w+.75),.95,.95]]}):ribbon(p,q,s=>{const w=HWs(s);return[[sd*(w+.7),0,0],[sd*(w+.7),.55,.55],[sd*(w+.8),.8,.8]]}),th==='volcano'?bermM:th==='whale'?balM:neonM,0,LS);
  if(!TR)for(const o of feat.opens.filter(o=>!o.br))for(const sd of o.sd?[o.sd]:[1,-1])for(const [p,q] of cuts(o.a,o.b,H))add(ribbon(p,q,s=>{const w=HWs(s);return[[sd*(w+.1),.03,0],[sd*(w+.6),.03,.4]]}),edgeM,1);
  // 끊긴 단면
  if(!TR){const P=[];for(const g of H)for(const s of g.can&&skin?[g.b+.1]:[g.a-.1,g.b+.1]){const o=o3(s);P.push([s,o])}for(const [s,o] of P){const w=o.w+.62,m=put(merge([box(w*2,tk,.4,0,-tk/2,0,c.slab),...[-1,0,1].map(i=>box(w*.5,.22,.7,i*w*.62,-.35,0,'#ffb020',.9))]),solid,s,0,0)}}
  // 받침대
  if(!c.air&&!GI&&!TR){const P=[],col=c.leg;for(let s=8;s<E;s+=th==='carnival'?15:24){const o=o3(s);if(!el(s)||H.some(g=>s>g.a-2&&s<g.b+2)||Math.abs(o.ty)>.75)continue;const flat=o.ny>.5;for(const sd of flat?[1,-1]:[1,-1]){at(s,sd*(o.w+(flat?-1:3.4)),flat?-tk-.2:-1,v);const x=v.x,y=v.y,z=v.z;let hit=0;for(let i=0;i<trk.n&&!hit;i+=2)if(trk.y[i]<y-1&&Math.hypot(trk.x[i]-x,trk.z[i]-z)<trk.w[i]+2.4&&Math.abs(lapS(s)-i*DS)>5)hit=1;const g0=gy(x,z),h=y-g0;if(hit||h<1)continue;
      P.push({g:new T.CylinderGeometry(th==='carnival'?.28:1.1,th==='carnival'?.42:2,h+2,th==='carnival'?6:7),p:[x,g0+h/2-1,z],c:col});if(th==='carnival'&&sd>0&&flat&&h>9){for(let k=0;k<Math.floor(h/9);k++){const Y=y-4-k*9;P.push({g:new T.BoxGeometry(o.w*2-2,.22,.22),p:[x-o.rx*(o.w-1),Y,z-o.rz*(o.w-1)],r:[0,-o.h,k%2?.45:-.45],c:col});if(k%2===0)P.push({g:new T.SphereGeometry(.4,6,5),p:[x,Y,z],c:hue(s*.013+k*.1),e:1.7})}}}}
    for(let i=0;i<P.length;i+=60)add(merge(P.slice(i,i+60)),solid,0,LS)}
  // 터널
  for(const t of feat.tubes){const cave=t.kind==='cave',be=t.kind==='belly',n=cave?18:be?34:t.kind==='card'?26:20;add(ribbon(t.a,t.b,(s,u)=>{const w=HWs(s)+(cave?4.4:3.2),e=cave?1+.22*Math.min(1,Math.min(u,1-u)*12):1;return Array.from({length:n+1},(_,i)=>{const a=be?-1.5708+i/n*6.28319:-.5+i/n*(Math.PI+1),k=cave?1+.28*(fb(i*.13+.2,s*.009)-.5):1;return[Math.cos(a)*w*k*e,Math.sin(a)*w*(cave?.92:1)*k*e+1,cave?i*1.6:i/n]})}),cave?caveM:t.kind==='hollow'?hollowM:t.kind==='belly'?bellyM:t.kind==='card'?cardM:kalM,0,LS)}
  // 판자가 떨어지는 다리
  for(const k of feat.crums){const g=merge([box(2.5,.35,1.7,0,-.2,0,'#6d4a36'),box(2.3,.12,.25,0,.05,.4,'#4d3226')]),L=[],A=[],q=new T.Object3D;for(let s=k.a;s<k.b;s+=1.9)for(const sd of[1,-1]){const o=o3(s);at(s,sd*(o.w+1.95+r()*.4),-.05-r()*.15,v);L.push([v.x,v.y,v.z,-o.h+(r()-.5)*.16]);A.push(s,r(),(r()-.5)*2,0)}
    const m=new T.InstancedMesh(g,crumM,L.length);L.forEach((l,i)=>{q.position.set(l[0],l[1],l[2]);q.rotation.set(0,l[3],0);q.updateMatrix();m.setMatrixAt(i,q.matrix)});g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(A),4));m.frustumCulled=false;world.add(m);ticks.push(()=>crumU.uMe.value=lapS(me.s))}
  // 링
  const rg=new T.TorusGeometry(3.1,.3,8,28);for(const q of feat.rings){const m=put(rg,goldM.clone(),q.s,q.x,q.h);m.material.uniforms=Object.assign({},U,{uK:val(q.s*.01)});const cn=canAt(q.s);if(cn){const u=(q.s-cn.a)/(cn.b-cn.a);m.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(Math.atan(4*cn.H*(1-2*u)/(cn.b-cn.a)),0,0)))}q.m=m}
  ticks.push((t,dt)=>{for(const q of feat.rings){const hit=q.lap===me.lap&&mode==='race';q.t=hit?q.t+dt:0;const k=hit?1+q.t*7:1+.05*Math.sin(t*4+q.s);q.m.scale.setScalar(k);q.m.visible=!hit||q.t<.35;q.m.rotateZ(dt*1.5)}});
  // 허공 징검다리
  for(const h of feat.hops){const g=new T.CylinderGeometry(4,3.4,1.5,28).translate(0,-.75,0),n=h.n*3,A=new Float32Array(n*4),aa=new T.InstancedBufferAttribute(A,4);aa.setUsage(T.DynamicDrawUsage);g.setAttribute('a',aa);const m=new T.InstancedMesh(g,podM,n),q=new T.Object3D;m.frustumCulled=false;m.renderOrder=1;world.add(tag(m,LS));const cf=th==='whale'?new T.InstancedMesh(calfG(),solid,n):0;if(cf){cf.frustumCulled=false;world.add(tag(cf,LS))}
    ticks.push(t=>{const S0=lapS(me.s);for(let i=0;i<h.n;i++){const s=h.a+i*h.L;let d=s-S0;if(d<-LAP/2)d+=LAP;if(d>LAP/2)d-=LAP;const lp=lapOf(me.s+d),see=mode!=='race'||h.mem||h.solo||h.zap||d<h.rev*h.L*(lp?.9:1),real=chain(h,lp,1)[i],o=o3(s);for(let l=0;l<3;l++){const k=i*3+l,x=hopX(h,i,lp,l),big=i===0;let y=.0,z=1,sv=big?1:mode!=='race'?(l===real?1:2):podSee(h,i,lp,l,d),st=sv===3?(d<(FLIP+.16)*h.L&&Math.sin(t*24)>.2?0:1):sv,hot=0;
        if(big&&l!==1||h.solo&&l!==real||d<-130||d>460)z=0;else if(l===real){const e=t-(h.hit[i]??-9);if(e<.6){y=-1.3*Math.exp(-e*7)*Math.cos(e*22);hot=Math.exp(-e*6)}}else{const e=t-(h.hit['x'+i]??-9);if(e<2.4){y=-22*e*e;q.userData.f=e}if(st===2)y+=Math.sin(t*43+l*2+i)*.05}
        at(s,x,y,q.position);frameQ(o,q.quaternion);q.scale.setScalar(z*(big?1.9:1));q.updateMatrix();m.setMatrixAt(k,q.matrix);if(cf)cf.setMatrixAt(k,q.matrix);A[k*4]=st;A[k*4+1]=hot;A[k*4+2]=i+l*2;
        if(z&&st===1&&!big&&d>4&&d<260&&mode==='race'){for(let j=0;j<5;j++)addG(q.position.x,q.position.y+1+j*1.9,q.position.z,0,.12*(5-j)*.35,1.1*(5-j)*.2,.5*(5-j)*.2,1.7,1.7,0)}}}m.instanceMatrix.needsUpdate=true;if(cf)cf.instanceMatrix.needsUpdate=true;aa.needsUpdate=true})}
  // 구멍 뚫린 길
  for(const h of feat.mazes){const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),tileM,h.n*3),q=new T.Object3D;m.frustumCulled=false;world.add(tag(m,LS));let key='';
    ticks.push(()=>{let d=h.a-lapS(me.s);if(d<-LAP/2)d+=LAP;const lp=lapOf(me.s+d+h.L),k=xSeed+'/'+lp;if(k===key)return;key=k;for(let i=0;i<h.n;i++){const s=h.a+(i+.5)*h.L,o=o3(s),W3=o.w*2/3;for(let l=0;l<3;l++){at(s,(l-1)*W3,-.5,q.position);frameQ(o,q.quaternion);mazeOn(h,i,l,lp)?q.scale.set(W3-.3,1,h.L-.5):q.scale.setScalar(0);q.updateMatrix();m.setMatrixAt(i*3+l,q.matrix)}}m.instanceMatrix.needsUpdate=true})}
  const X={c,add,r,o3,put,ticks,base,gy,far,bx0,bx1,bz0,bz1,mx,mz,v};X.sl=sl;if(GI)giantW(X);if(GL)glitchW(X);if(TR&&!window.__flat)treeW(X);beltMesh(add);
  if(th==='volcano')volcanoW();if(th==='whale')skyW();if(th==='carnival')parkW();

  function launcher(cn){return{a:Math.atan(4*cn.H/(cn.b-cn.a)),o:o3(cn.a)}}
  function volcanoW(){add(terrain(c),groundM,-6);const ly=minY-4.5,lava=add(new T.PlaneGeometry(5200,5200).rotateX(-Math.PI/2),lavaM,-7);lava.position.set(mx,ly,mz);
    // 화산
    const a=c.vdir||0,R1=Math.hypot(bx1-bx0,bz1-bz0)/2+430,vx=mx+Math.sin(a)*R1,vz=mz-Math.cos(a)*R1,n=72,m=22,P=[],U2=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n*6.28318,q=j/m,ru=1+.16*(fb(i/n*3,.2+q*.3)-.5)*2*(1-q),R0=(420*Math.pow(1-q,1.5)+62)*ru;P.push(Math.cos(t)*R0,q*330-20+(fb(i/n*5,.7)-.5)*36*q,Math.sin(t)*R0);U2.push(i/n,q)}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=i*(m+1)+j;I.push(q,q+1,q+m+1,q+1,q+m+2,q+m+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U2,2));g.setIndex(I);g.computeVertexNormals();const vo=add(g,volcM,-7);vo.position.set(vx,ly,vz);
    const pl=add(new T.PlaneGeometry(900,900),plumeM,3);pl.position.set(vx,ly+330+430,vz);ticks.push(()=>{pl.rotation.y=Math.atan2(cam.position.x-vx,cam.position.z-vz)});
    ticks.push(t=>{const tp=ly+318;for(let i=0;i<64;i++){const p=(t*.21+h1(i))%1,s=p*7.5,an=h1(i*3.1)*6.283,sp=8+30*h1(i*7.7),up=70+62*h1(i*1.9),y=up*s-17*s*s;if(y<-40)continue;const f=1-p*.6,z=15+16*h1(i*5.3);addG(vx+Math.cos(an)*(20+sp*s),tp+y,vz+Math.sin(an)*(20+sp*s),0,3.4*f,1.05*f,.14*f,z,z,0)}addG(vx,tp+30,vz,0,2.4,.6,.1,210,150,0)});
    // 바위 기둥과 용암 폭포
    const rk=[],gR=new T.IcosahedronGeometry(1,1),p=gR.attributes.position;for(let i=0;i<p.count;i++){const q=.72+.56*fb(p.getX(i)*.4+.3,p.getY(i)*.4+p.getZ(i)*.3);p.setXYZ(i,p.getX(i)*q,p.getY(i)*q,p.getZ(i)*q)}gR.computeVertexNormals();
    for(let i=0;i<900;i++){const x=lerp(terr.x0+10,terr.x1-10,r()),z=lerp(terr.z0+10,terr.z1-10,r()),d=terr.dist(x,z);if(d<17||d>130)continue;const y=terr.y(x,z);if(y<ly-2)continue;const big=d>34&&r()<.3;rk.push([x,y,z,r()*6,big?7+r()*11:1.4+r()*3.4,0,0,big?1.6+r()*2.4:.8+r()*.8,(r()-.5)*.3,(r()-.5)*.3])}
    inst(merge([{g:gR,c:'#4a4258'},{g:gR,p:[.05,-.12,.04],s:[1.015,.55,1.015],c:'#2a2434'}]),solid,rk,[LS]);
    const tr=[];for(let i=0;i<500&&tr.length<90;i++){const x=lerp(terr.x0+10,terr.x1-10,r()),z=lerp(terr.z0+10,terr.z1-10,r()),d=terr.dist(x,z);if(d<15||d>60)continue;const y=terr.y(x,z);if(y>ly+1)tr.push([x,y-.3,z,r()*6,1+r()*.9,0])}
    inst(merge([{g:new T.CylinderGeometry(.12,.34,6,5),p:[0,3,0],c:'#1c1214'},...[[1.4,4.6,.9],[-1.1,3.9,-.8],[.7,5.4,-.7],[-.6,5,.8]].map(([x,y,b])=>({g:new T.CylinderGeometry(.03,.12,2.6,4),p:[x*.55,y,b*.4],r:[b*.5,0,-x*.75],c:'#1c1214'})),{g:new T.OctahedronGeometry(.16),p:[1.5,5.4,.4],c:'#ff7a20',e:2},{g:new T.OctahedronGeometry(.13),p:[-1.2,4.7,-.4],c:'#ff5a10',e:2}]),solid,tr,[LS]);
    // 분출구: 발사 지점 아래에서 용암이 솟는다
    for(const cn of feat.cans){const o=o3(cn.a+6),gz=ly-2;at(cn.a+13,0,0,v);const x=v.x,y=v.y,z=v.z,h=y-gz,q=add(new T.CylinderGeometry(6.5,11,h+4,18,8,true),lavaF,0);q.position.set(x,gz+h/2-3,z);const sp=add(new T.CylinderGeometry(17,6,60,18,1,true),spoutM.clone(),4);sp.material.uniforms=Object.assign({},U,{uC:val(new T.Color(3,.75,.1))});sp.position.set(x,y+24,z);
      ticks.push(t=>{for(let i=0;i<34;i++){const p=(t*.75+h1(i+50))%1,s=p*2.6,an=h1(i*2.3)*6.283,sp=3+9*h1(i*4.1),yy=(30+22*h1(i*1.3))*s-13*s*s;addG(x+Math.cos(an)*sp*s,y-4+yy,z+Math.sin(an)*sp*s,0,2.8*(1-p*.6),.8*(1-p),.1,2.6,2.6,0)}addG(x,y+4,z,0,1.6,.4,.06,24,20,0)})}
    const lk=[];for(let s=30;s<E;s+=70){const o=o3(s);if(el(s)||H.some(g=>s>g.a-9&&s<g.b+9)||feat.tubes.some(t=>s>t.a-8&&s<t.b+8))continue;const sd=lk.length%2?1:-1;at(s,sd*(o.w+2.4),0,v);lk.push([v.x,v.y,v.z,-o.h,1,s])}
    inst(merge([{g:new T.CylinderGeometry(.13,.2,4.6,6),p:[0,2.3,0],c:'#3a2620'},{g:new T.CylinderGeometry(.5,.3,.6,8),p:[0,4.7,0],c:'#1a1212'}]),solid,lk,[LS]);
    ticks.push(t=>{for(const l of lk){if(Math.abs(l[0]-cam.position.x)+Math.abs(l[2]-cam.position.z)>330)continue;for(let i=0;i<3;i++){const p=(t*1.7+h1(l[5]+i))%1;addG(l[0]+Math.sin(t*9+i+l[5])*.12,l[1]+5+p*1.5,l[2],0,2.2*(1-p),.85*(1-p),.12,1.1-p*.7,1.1-p*.6,0)}}})}

  function skyW(){const cy=minY-95,sea=add(new T.PlaneGeometry(9000,9000,1,1).rotateX(-Math.PI/2),cloudM,-7);sea.position.set(mx,cy,mz);
    // 뜬 섬
    const prof=(n,f)=>{const g=new T.CylinderGeometry(1,.06,1,n,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),u=.5-y,q=(Math.abs(y)===.5&&p.getX(i)===0)?0:Math.pow(1-u,.7)*(.8+.5*fb(a*.16+.5,u*.4+f)),l=Math.hypot(p.getX(i),p.getZ(i))||1;p.setX(i,p.getX(i)/l*q);p.setZ(i,p.getZ(i)/l*q);p.setY(i,y-.5-(u>.6?fb(a*.3+.5,f)*.3:0))}g.computeVertexNormals();return g};
    const top=(()=>{const g=new T.CylinderGeometry(1.02,.96,.1,16,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),q=.8+.5*fb(a*.16+.5,.1);if(Math.hypot(p.getX(i),p.getZ(i))>.1){p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}}g.computeVertexNormals();return g})();
    const islG=merge([{g:prof(16,.1),c:'#a58a84'},{g:top,p:[0,.01,0],c:'#6fae5a'}]),isl=[],col=[],tre=[],wf=[];
    for(let i=0;i<900&&isl.length<74;i++){const x=lerp(bx0-330,bx1+330,r()),z=lerp(bz0-330,bz1+330,r()),d=far(x,z),R0=12+r()*r()*62;if(d<R0*1.35+12||isl.some(q=>Math.hypot(q[0]-x,q[2]-z)<(q[4]+R0)*1.3))continue;const y=lerp(minY-46,minY+70,r());isl.push([x,y,z,r()*6,R0,0,0,.9+r()*.9]);
      const k=2+r()*R0*.24|0;for(let j=0;j<k;j++){const t=r()*6.283,q=R0*.62*Math.sqrt(r());tre.push([x+Math.cos(t)*q,y+R0*.05,z+Math.sin(t)*q,r()*6,1.5+r()*1.5,0])}if(R0>22&&r()<.75){const t0=r()*6.283,m=5+r()*5|0;for(let j=0;j<m;j++){const t=t0+j/m*4.4;col.push([x+Math.cos(t)*R0*.5,y+R0*.05,z+Math.sin(t)*R0*.5,0,1.2+R0*.02,0,0,.45+r()*.8])}}if(R0>30&&wf.length<7)wf.push([x,y,z,R0])}
    inst(islG,solid,isl,[]);const bl=(c1,c2)=>merge([{g:new T.CylinderGeometry(.16,.3,2.6,6),p:[0,1.3,0],c:'#5a3a3c'},...[[0,3.6,0,1.7],[1.1,3,.5,1.15],[-1,3.1,-.5,1.2],[.2,3,-1.1,1.05],[-.2,4.5,.4,1.1]].map(([x,y,z,q],i)=>({g:new T.IcosahedronGeometry(q,1),p:[x,y,z],s:[1,.78,1],c:i%2?c1:c2}))]);
    inst(bl('#ff9fc0','#ffc4d6'),solid,tre,[]);inst(merge([{g:new T.CylinderGeometry(.62,.72,9,12),p:[0,4.5,0],c:'#e9dfd8'},box(2,.6,2,0,.3,0,'#d8ccc6'),box(1.9,.5,1.9,0,9,0,'#f0c46a',.15)]),solid,col,[]);
    for(const [x,y,z,q] of wf){const t=r()*6.283,m=new T.Mesh(new T.PlaneGeometry(q*.34,150,1,1),spoutM.clone());m.material.uniforms=Object.assign({},U,{uC:val(new T.Color(.8,1,1.25))});m.geometry.rotateX(0);m.position.set(x+Math.cos(t)*q*.98,y-74,z+Math.sin(t)*q*.98);m.rotation.y=Math.PI/2-t;m.frustumCulled=false;m.renderOrder=3;world.add(m)}
    const pf=[];for(let i=0;i<700&&pf.length<80;i++){const x=lerp(bx0-420,bx1+420,r()),z=lerp(bz0-420,bz1+420,r()),y=lerp(minY-60,minY+30,r());if(far(x,z)<44)continue;for(let k=0;k<3;k++)pf.push([x+(r()-.5)*50,y+(r()-.5)*12,z+(r()-.5)*50,r()*6,18+r()*26,0,0,.42+r()*.2])}
    inst(new T.IcosahedronGeometry(1,2),puffM,pf,[]);
    // 고래
    const mkW=()=>{const G=new T.Group,D=c.ex?'#18223a':'#2f4f86',D2=c.ex?'#22304c':'#3b62a0',B=c.ex?'#7c8698':'#e8ecf4',b=loft([[-104,3,-9,-3,1],[-98,14,-20,-6,-1],[-84,22,-29,-8,-.8],[-55,27,-35,-9,-.6],[-15,28,-36,-9,-.6],[25,25,-32,-9,-.6],[52,21,-28,-9,-1.2],[78,14,-23,-12,-5],[104,7.5,-20,-14,-10],[128,3,-17,-13.5,-12]],.93),y=loft([[-105,2.4,-12,-8,-6],[-97,13.4,-22,-14,-10],[-80,20,-32,-18,-12],[-45,23,-38,-20,-12],[-10,21,-39,-22,-14],[25,14,-34,-24,-18],[52,6,-25,-20,-16]],.95);
      const m=new T.Mesh(merge([{g:b,c:D},{g:y,c:B},...pair(s=>[{g:new T.SphereGeometry(1.9,14,10),p:[s*22.6,-13.5,-76],c:'#0c0f1c'},{g:new T.SphereGeometry(.55,8,6),p:[s*24.1,-12.6,-77],c:'#ffffff'},{g:new T.TorusGeometry(2.6,.5,6,16),p:[s*22.4,-13.4,-76],r:[0,Math.PI/2,0],c:D2}])]),whaleM);G.add(m);
      const fin=(a,b)=>{const g=new T.BufferGeometry,P=[],I=[];const n=10;for(let i=0;i<=n;i++){const u=i/n,x=a*u,w=b*(1-u*u*.72)*(.6+.4*Math.sin(u*2.4)),z=u*u*a*.55;P.push(x,-u*a*.12+.9*(1-u),z-w*.5,x,-u*a*.12-.9*(1-u),z+w*.5)}for(let i=0;i<n;i++){const q=i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
      const F=[];for(const s of[1,-1]){const f=new T.Mesh(merge([{g:fin(52,17),c:D2}]),whaleM);f.position.set(s*23,-9,-34);if(s<0)f.scale.x=-1;G.add(f);F.push([f,s])}const tl=new T.Group;tl.position.set(0,-14,121);for(const s of[1,-1]){const f=new T.Mesh(merge([{g:fin(34,17),c:D}]),whaleM);if(s<0)f.scale.x=-1;tl.add(f)}G.add(tl);G.traverse(x=>x.frustumCulled=false);
      G.userData.t=(t,k=1)=>{for(const [f,s] of F)f.rotation.z=s*(.3+.36*Math.sin(t*1.3*k));tl.rotation.x=.34*Math.sin(t*1.1*k+1)};return G};
    // 화난 고래의 눈: 붉은 빛이 천천히 일렁인다
    const eyes=(w,k)=>{for(const s of[1,-1]){tv.set(s*24,-12.8,-77);w.localToWorld(tv);addG(tv.x,tv.y,tv.z,0,1.5*k,.16*k,.1*k,9*w.scale.x,6*w.scale.x,0)}};
    // 입을 벌린 고래: 길이 입으로 들어가 숨구멍으로 나온다
    for(const b of c.ex?feat.tubes.filter(q=>q.kind==='belly'):[]){const o=o3(b.a),w=mkW(),K=1.5;w.scale.setScalar(K);const q=o3(b.a+150);w.position.set(q.x,q.y+33,q.z);w.rotation.y=-o.h+Math.PI;const cm=whaleM.clone();cm.uniforms=Object.assign({},U);cm.fragmentShader=whaleM.fragmentShader.replace('void main(){','void main(){if(length(vec2(vO.x,vO.y+21.3))<9.3)discard;');w.children[0].material=cm;world.add(w);w.updateMatrixWorld();ticks.push(t=>{w.userData.t(t,.8);if(Math.abs(lapS(me.s)-b.a)<700)eyes(w,1)});
      const M=[],R0=HWs(b.a)+3.4;M.push({g:new T.TorusGeometry(R0+.6,1.5,10,40),p:[0,1,0],c:'#5a1626'},{g:new T.TorusGeometry(R0+2.6,1.8,10,40),p:[0,1,.8],c:'#18223a'},{g:new T.RingGeometry(R0+2,R0+15,40).rotateY(Math.PI),p:[0,1,1.4],c:'#18223a'});for(let i=0;i<26;i++){const a=i/26*6.2832,x=Math.cos(a)*(R0-.4),y=Math.sin(a)*(R0-.4)+1;if(y<-1.2&&Math.abs(x)<HWs(b.a)+.5)continue;M.push({g:new T.ConeGeometry(.95,3.9,8),p:[x-Math.cos(a)*1.4,y-Math.sin(a)*1.4,-.6],r:[0,0,a+Math.PI/2],c:'#f4f0e4',e:.18})}put(merge(M),solid,b.a,0,0,LS)}
    // 쫓아오는 고래: 시간이 줄수록 옆으로 다가오고, 끝나면 앞에서 덮친다
    if(c.ex){const w=mkW(),P=new V3;let was=0;world.add(w);ticks.push((t,dt)=>{w.visible=exs&&mode==='race';if(!w.visible){was=0;return}const u=cl(1-tl/12,0,1),e=u*u*(3-2*u),k=caught>0?cl((2.1-caught)/1.15,0,1):-1,ds=k<0?lerp(-210,-6,e):lerp(250,46,k),sx=k<0?lerp(95,46,e):lerp(26,0,k),dy=k<0?lerp(-75,2,e):lerp(-95,18,k),o=o3(me.s+ds),y0=k<0?lerp(sample(me.s).y,o.y,.5):me.car.position.y;
      P.set(o.x+Math.cos(o.h)*sx,y0+dy+8*Math.sin(t*1.1),o.z+Math.sin(o.h)*sx);if(!was||k>=0&&was<2){w.position.copy(P);was=k>=0?2:1}else w.position.lerp(P,1-Math.exp(-(k<0?2.4:9)*dt));w.rotation.set(k<0?.12*Math.sin(t*.8):.55*(1-k),-o.h+(k<0?0:Math.PI),0,'YXZ');w.updateMatrixWorld();w.userData.t(t,1.6);eyes(w,k<0?.5+e*.6:1.2)})}
    if(c.ex)for(const cn of feat.cans){at(cn.a+5,0,0,v);const x=v.x,y=v.y,z=v.z,sp=add(new T.CylinderGeometry(15,4.5,62,18,1,true),spoutM.clone(),4);sp.material.uniforms=Object.assign({},U,{uC:val(new T.Color(.45,.8,1.1))});sp.position.set(x,y+34,z)}
    else for(const cn of feat.cans){const s=cn.a-88,o=o3(s),W1=mkW();W1.scale.setScalar(1.5);at(s,0,.72,W1.position);W1.rotation.y=-o.h;world.add(W1);for(const sd of[1,-1])add(ribbon(skin.a,skin.b,q=>{const w=HWs(q);return[[sd*(w+.1),.06,0],[sd*(w+.75),.06,1]]}),trailM,2);add(ribbon(skin.a,skin.b,()=>[[-2,.08,0],[2,.08,1]]),trailM,2);ticks.push(t=>W1.userData.t(t));at(cn.a+5,0,0,v);const x=v.x,y=v.y,z=v.z,sp=add(new T.CylinderGeometry(15,4.5,62,18,1,true),spoutM.clone(),4);sp.material.uniforms=Object.assign({},U,{uC:val(new T.Color(.9,1.25,1.6))});sp.position.set(x,y+28,z);
      ticks.push(t=>{for(let i=0;i<40;i++){const p=(t*.8+h1(i+9))%1,q=p*2.6,an=h1(i*2.3)*6.283,k=3+8*h1(i*4.1),yy=(34+20*h1(i*1.3))*q-14*q*q;addG(x+Math.cos(an)*k*q,y+yy,z+Math.sin(an)*k*q,0,.55*(1-p),.8*(1-p),1.05*(1-p),2.1,2.1,0)}})}
    const w2=mkW();w2.scale.setScalar(1.05);world.add(w2);const w3=mkW();w3.scale.setScalar(.5);world.add(w3);const R2=Math.max(bx1-bx0,bz1-bz0)/2+235;
    ticks.push(t0=>{const t=mode==='race'?raceT:t0;for(const [w,q,k,h] of[[w2,R2,.03,40],[w3,R2-60,.03,24]]){const a=t*k-1.95+(w===w3?-.17:0);w.position.set(mx+Math.cos(a)*q,minY+h+14*Math.sin(t*.35+q),mz+Math.sin(a)*q);w.rotation.set(.1*Math.cos(t*.35+q),-a-Math.PI,0,'YXZ');w.userData.t(t,w===w3?1.6:1.1)}});
    // 빛나는 꽃잎
    ticks.push(t=>{for(let i=0;i<36;i++){const a=h1(i)*60,b=h1(i+70)*60,x=((a+t*3-cam.position.x)%60+60)%60-30+cam.position.x,z=((b+t*1.4-cam.position.z)%60+60)%60-30+cam.position.z,y=cam.position.y-6+((h1(i+7)*16-t*1.1)%16+16)%16;c.ex?addG(x,y,z,0,.2,.42,.6,.14,.5,0):addG(x,y,z,0,.75,.38,.5,.2,.2,0)}})}

  function parkW(){const fl=add(new T.PlaneGeometry(3600,3600).rotateX(-Math.PI/2),parkM,-7);fl.position.set(mx,base,mz);
    const spot=(R0,tries=60)=>{for(let i=0;i<tries;i++){const x=lerp(bx0-150,bx1+150,r()),z=lerp(bz0-150,bz1+150,r());if(far(x,z)>R0+7&&!occ.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+R0)){occ.push([x,z,R0]);return[x,z]}}return null},occ=[];
    // 허브 없는 대관람차: 대포로 날아가며 한가운데를 뚫는다
    const wheel=(x,y,z,ry,R0,hub,sp)=>{const G=new T.Group;G.position.set(x,y,z);G.rotation.y=ry;const S1=new T.Group,n=18,P=[];for(const q of[-2.4,2.4])for(let i=0;i<48;i++){const a=(i+.5)/48*6.28318;P.push({g:new T.BoxGeometry(R0*6.28318/48+.3,.7,.7),p:[Math.cos(a)*R0,Math.sin(a)*R0,q],r:[0,0,a+Math.PI/2],c:hue(i/48),e:1.5})}
      for(let i=0;i<n;i++){const a=i/n*6.28318;P.push(box(.4,.4,5.4,Math.cos(a)*R0,Math.sin(a)*R0,0,'#e8e4f4'));if(hub)P.push({g:new T.BoxGeometry(R0,.35,.35),p:[Math.cos(a)*R0/2,Math.sin(a)*R0/2,-2.4],r:[0,0,a],c:hue(i/n+.3),e:.9},{g:new T.BoxGeometry(R0,.35,.35),p:[Math.cos(a)*R0/2,Math.sin(a)*R0/2,2.4],r:[0,0,a],c:hue(i/n+.3),e:.9})}S1.add(new T.Mesh(merge(P),solid));
      const cg=merge([{g:new T.CylinderGeometry(1.7,1.4,2.4,10),p:[0,-2.8,0],c:'#f4f0fa'},{g:new T.ConeGeometry(2,1.3,10),p:[0,-.7,0],c:'#ff4f8a',e:.4},{g:new T.CylinderGeometry(1.72,1.72,.8,10),p:[0,-2.4,0],c:'#ffd98a',e:1.5}]),cab=new T.InstancedMesh(cg,solid,n);cab.frustumCulled=false;G.add(S1,cab);const B=[],h=y-base;for(const q of[-6,6])for(const s of[-1,1]){const l=Math.hypot(h,R0*.75);B.push({g:new T.CylinderGeometry(.9,1.4,l,8),p:[s*(hub?R0*.375:R0*.94),-h/2-(hub?0:0),q],r:[0,0,s*(hub?Math.atan2(R0*.75,h):.06)],c:'#cfc9e6'})}if(hub)B.push({g:new T.CylinderGeometry(3,3,14,16).rotateX(Math.PI/2),p:[0,0,0],c:'#ffcf4a',e:.9});G.add(new T.Mesh(merge(B),solid));
      G.traverse(q=>q.frustumCulled=false);world.add(G);const q=new T.Object3D;ticks.push(t=>{S1.rotation.z=t*sp;for(let i=0;i<n;i++){const a=i/n*6.28318+t*sp;q.position.set(Math.cos(a)*R0,Math.sin(a)*R0,0);q.updateMatrix();cab.setMatrixAt(i,q.matrix)}cab.instanceMatrix.needsUpdate=true})};
    for(const cn of feat.cans){const {a,o}=launcher(cn),m=(cn.a+cn.b)/2,u=o3(m);at(m,0,cn.H,v);wheel(v.x,v.y,v.z,-u.h,30,false,.16);occ.push([v.x,v.z,36]);
      // 대포
      const st=canvasTex2(512,64,x=>{x.fillStyle='#d3122a';x.fillRect(0,0,512,64);x.fillStyle='#ffd23c';for(let i=0;i<8;i++){x.save();x.translate(32+i*64,32);x.beginPath();for(let k=0;k<10;k++){const q=k%2?9:22,t=k*.628-1.57;x.lineTo(Math.cos(t)*q,Math.sin(t)*q)}x.fill();x.restore()}});const G=new T.Group;at(cn.a,0,1.2,G.position);frameQ(o,G.quaternion);const br=new T.Group;br.rotation.x=a;const R0=o.w+2.4;
      const tube=new T.Mesh(new T.CylinderGeometry(R0,R0*1.06,26,28,1,true).rotateX(-Math.PI/2),solidC('#c21030',.12));tube.position.z=-13;const bands=new T.Mesh(merge([[-26,1.14],[-19,1.05],[-9,1.07],[-.5,1.12]].map(([z,k],i)=>({g:new T.TorusGeometry(R0*k,.75,8,32),p:[0,0,z],c:'#ffc93c',e:i?.35:1.5}))),solid);br.add(tube,bands);G.add(br);for(const s of[1,-1]){const w=new T.Mesh(merge([{g:new T.TorusGeometry(6,.9,8,26),r:[0,Math.PI/2,0],p:[0,0,0],c:'#ffc93c',e:.25},...[0,1,2,3].map(i=>({g:new T.BoxGeometry(.7,12,.9),r:[i*Math.PI/4,0,0],p:[0,0,0],c:'#8a1020'}))]),solid);w.position.set(s*(R0+1.6),-1,-9);G.add(w)}
      G.traverse(q=>{q.frustumCulled=false});world.add(tag(G,LS))}
    for(let i=0;i<3;i++){const p=spot(44,200);if(p)wheel(p[0],base+44,p[1],r()*6,36,true,(i%2?-1:1)*.2)}
    // 거대한 캥푸 풍선
    {const g=feat.haz.filter(h=>h.kind==='glove')[1],k=HK(),G0=kartGeo(k);if(g){const o=o3(g.s);for(const [sd,q] of[[1,0],[-1,1]]){for(let d=34;d<90;d+=8){at(g.s+70+q*20,sd*(o.w+d),0,v);if(far(v.x,v.z)>19)break}const m=new T.Group,p=new T.MeshPhysicalMaterial({color:C(q?'#1048dc':'#e0142c'),roughness:.3,clearcoat:1});m.add(new T.Mesh(G0.body.clone(),p),new T.Mesh(G0.dark.clone(),darkM),new T.Mesh(G0.light.clone(),glowM));m.scale.setScalar(11.5);m.position.set(v.x,base+2,v.z);m.rotation.y=-o.h+(sd>0?-.9:.9)+Math.PI;m.traverse(x=>x.frustumCulled=false);world.add(m);occ.push([v.x,v.z,26]);const y0=base+2;ticks.push(t=>{const h=Math.abs(Math.sin(t*1.7+q*1.5));m.position.y=y0+h*5;m.scale.set(11.5*(1.05-.07*h),11.5*(.93+.1*h),11.5*(1.05-.07*h))})}}}
    // 천막, 회전목마, 부스, 나무, 열기구
    const ten=[],boo=[],tr=[];for(let i=0;i<46;i++){const p=spot(10,30);if(p)ten.push([p[0],base,p[1],r()*6,.8+r()*.8,0])}for(let i=0;i<120;i++){const p=spot(4,14);if(p)boo.push([p[0],base,p[1],Math.round(r()*4)*1.57,1+r()*.5,0])}for(let i=0;i<240;i++){const p=spot(2.6,8);if(p)tr.push([p[0],base,p[1],r()*6,1+r()*.8,0])}
    const cone=(R0,h,n,a,b)=>[...Array(n)].map((_,i)=>({g:new T.CylinderGeometry(.05,R0,h,3,1,true,i/n*6.28318,6.28318/n),c:i%2?a:b,e:.42}));
    const tg=(a,b)=>merge([...cone(9.5,6,16,a,b).map(q=>({...q,p:[0,9,0]})),...[...Array(16)].map((_,i)=>({g:new T.CylinderGeometry(8.6,8.6,6,3,1,true,i/16*6.28318,6.28318/16),p:[0,3,0],c:i%2?a:b,e:.28})),{g:new T.SphereGeometry(.7,8,6),p:[0,12.4,0],c:'#ffe27a',e:2},...[...Array(16)].map((_,i)=>({g:new T.SphereGeometry(.3,5,4),p:[Math.cos(i*.3927)*9.4,6,Math.sin(i*.3927)*9.4],c:'#fff0b0',e:2}))]);
    [['#ff3b5c','#fff4e6'],['#3b7bff','#fff4e6'],['#ffb020','#ff5a7a'],['#9a4bff','#ffe9ff']].forEach(([a,b],k)=>inst(tg(a,b),solid,ten.filter((_,i)=>i%4===k),[]));
    inst(merge([box(5,2.6,3.6,0,1.3,0,'#3a2a5c'),box(5.6,.3,4.4,0,3.1,0,'#ff5a9a',.6),box(4.4,1.1,.1,0,1.9,1.86,'#ffe6a0',1.9),box(5.4,.2,.2,0,3.4,2.2,'#7affea',2)]),solid,boo,[]);inst(merge([{g:new T.CylinderGeometry(.2,.32,3,6),p:[0,1.5,0],c:'#3a2434'},{g:new T.IcosahedronGeometry(2.2,1),p:[0,4.2,0],c:'#1f5a4a'},...[...Array(11)].map((_,i)=>({g:new T.OctahedronGeometry(.17),p:[Math.sin(i*2.4)*2.2,4.2+Math.cos(i*1.9)*1.8,Math.cos(i*2.4)*2.2],c:hue(i*.17),e:2.2}))]),solid,tr,[]);
    const bg=k=>merge([...[...Array(12)].map((_,i)=>({g:new T.SphereGeometry(8,4,12,i/12*6.28318,6.28318/12),p:[0,12,0],s:[1,1.12,1],c:i%2?hue(k):hue(k+.12,.9,.62),e:.5})),box(2.4,1.8,2.4,0,0,0,'#7a4a2c'),...[-1,1].flatMap(x=>[-1,1].map(z=>({g:new T.CylinderGeometry(.05,.05,5,4),p:[x*1.4,3,z*1.4],r:[z*.12,0,-x*.12],c:'#cfc9e6'}))),{g:new T.SphereGeometry(.7,8,6),p:[0,2.6,0],c:'#ffb040',e:2.4}]);
    const ba=[];for(let i=0;i<9;i++){const g=new T.Mesh(bg(i*.13),solid),x=lerp(bx0-60,bx1+60,r()),z=lerp(bz0-60,bz1+60,r()),y=base+95+r()*50;g.position.set(x,y,z);g.scale.setScalar(1.3+r()*.8);g.frustumCulled=false;world.add(g);ba.push([g,y,r()*6])}ticks.push(t=>{for(const [g,y,p] of ba)g.position.y=y+4*Math.sin(t*.5+p)});
    // 탐조등
    const sg=new T.CylinderGeometry(11,1,170,14,1,true);sg.translate(0,85,0);sg.rotateZ(-Math.PI/2);for(let i=0;i<5;i++){const p=spot(5,40);if(!p)continue;const m=new T.Mesh(sg,beamM);m.position.set(p[0],base+1,p[1]);m.frustumCulled=false;m.renderOrder=5;world.add(m);ticks.push(t=>{m.rotation.set(0,t*.3+i*1.9,1.05+.25*Math.sin(t*.5+i*2),'YXZ')})}
    // 도시 불빛
    {const a=[],b=[],d=[],W2=(bx1-bx0)/2+520,Z2=(bz1-bz0)/2+520;for(let i=0;i<90;i++){const t=i/90*6.283+r()*.05,q=1+r()*.4;a.push(mx+Math.cos(t)*W2*q,base-2,mz+Math.sin(t)*Z2*q,r());b.push(30+r()*22,50+r()*130,30,0);d.push(r()*3,r()<.75?1:0)}boxes(a,b,d,bldM)}
    // 불꽃놀이
    ticks.push(t=>{for(let k=0;k<3;k++){const per=2.3+k*.5,c1=t/per+k*.37,n=Math.floor(c1),p=(c1-n)*per,sd=h1(n*3.7+k*19),an=sd*6.283,q=130+190*h1(n+k*7),x=mx+Math.cos(an)*q*1.3,z=mz+Math.sin(an)*q*1.3,y1=base+125+70*h1(n*1.3+k),col=new T.Color().setHSL(h1(n*5.1+k),.9,.6);if(p<.7){const u=p/.7;addG(x,lerp(base,y1,1-(1-u)**2),z,0,2.4,1.6,.7,2.2,4,0)}else{const u=(p-.7)/1.6;if(u>1)continue;const f=(1-u)**1.5*2.6,R0=46*(1-(1-u)**3);if(u<.12)addG(x,y1,z,0,3,2.6,2,40,40,0);for(let i=0;i<44;i++){const ph=Math.acos(1-2*(i+.5)/44),tt=i*2.39996;addG(x+Math.sin(ph)*Math.cos(tt)*R0,y1+Math.cos(ph)*R0-12*u*u,z+Math.sin(ph)*Math.sin(tt)*R0,0,col.r*f,col.g*f,col.b*f,2.6,2.6,0)}}}})}
}
const h1=n=>{const x=Math.sin(n*127.1+3.3)*43758.5453;return x-Math.floor(x)};
const solidC=(c,e)=>{const m=mat(RV,`uniform vec3 uC;uniform float uE;`+RF+`void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 al=uC*(gl_FrontFacing?1.:.5);vec3 c=pbr(al,N,V,.35,.06,1.)+al*uE+envL(reflect(-V,N),.3)*.1;gl_FragColor=vec4(fog(c,vW),1.);}`,{u:{uC:val(C(c)),uE:val(e)},side:T.DoubleSide});return m};
/* ---------- 새 맵 두 개: 거인의 방, 고장 난 게임 세상 ---------- */
const GU={uWire:val(0),uMeS:val(0),uKeys:val([...Array(6)].map(()=>new T.Vector2(-99,-99)))};
// 길 재질을 짧게 만든다. head: 추가 유니폼과 함수, body: al(색) em(빛) nm(요철) ro(거칠기)
const road2=(head,body,u={})=>{const m=xroad('{'+body+'}',{u:Object.assign({},GU,u)});m.fragmentShader=m.fragmentShader.replace('void main(){',head+'\nvoid main(){');return m};
const digT=canvasTex2(1024,128,x=>{x.fillStyle='#fff';x.font='800 118px "IBM Plex Sans KR",sans-serif';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<10;i++)x.fillText(i,(i+.5)*102.4,68)});
const doodT=canvasTex2(512,1024,x=>{x.clearRect(0,0,512,1024);x.lineWidth=9;x.lineCap='round';x.lineJoin='round';const p=(c,f)=>{x.strokeStyle=c;x.beginPath();f();x.stroke()};
  p('#e2483c',()=>{x.arc(120,170,58,0,7);for(let i=0;i<9;i++){const a=i*.698;x.moveTo(120+Math.cos(a)*76,170+Math.sin(a)*76);x.lineTo(120+Math.cos(a)*108,170+Math.sin(a)*108)}});
  p('#2f6fd6',()=>{x.moveTo(300,330);x.lineTo(300,230);x.lineTo(375,160);x.lineTo(450,230);x.lineTo(450,330);x.closePath();x.moveTo(355,330);x.lineTo(355,275);x.lineTo(395,275);x.lineTo(395,330)});
  p('#2fa35a',()=>{x.moveTo(70,560);x.lineTo(190,560);x.moveTo(130,560);x.lineTo(130,470);x.arc(130,430,46,1.57,7.8)});
  p('#8a4bd0',()=>{x.moveTo(280,600);x.bezierCurveTo(260,480,420,470,440,560);x.bezierCurveTo(480,560,480,610,440,610);x.lineTo(300,610);x.moveTo(350,618);x.arc(332,618,18,0,7);x.moveTo(438,618);x.arc(420,618,18,0,7)});
  p('#e58a1c',()=>{for(let i=0;i<11;i++){const a=i*1.2566-1.57,r=i%2?0:0;x[i?'lineTo':'moveTo'](130+Math.cos(a*2)*70,790+Math.sin(a*2)*70)}});
  x.fillStyle='#3a3f58';x.font='700 58px "IBM Plex Sans KR",sans-serif';x.fillText('엄마 사랑해',250,820,240);x.fillText('캥푸 최고',250,920,230)});
/* 거인의 방 길 재질 */
const GM={
 toy:road2('',`float p=floor(s/22.),f=fract(s/22.)*22.,ax=abs(x);vec3 k=mod(p,4.)<1.?vec3(.95,.12,.1):mod(p,4.)<2.?vec3(1.,.62,.04):mod(p,4.)<3.?vec3(.06,.42,.95):vec3(.08,.68,.32);al=k*(.82+.18*texture2D(uNoise,vec2(x,s)*.05).r);
float j=smoothstep(.35,.1,min(f,22.-f)),g=smoothstep(.22,.1,abs(ax-3.4));al*=1.-.6*j-.35*g;nm=vec2((x>0.?1.:-1.)*g*.7,(f<11.?1.:-1.)*j*.8);ro=.24;float t=smoothstep(1.3,1.2,ax)*step(f,2.6)*step(.5,mod(p,2.));al=mix(al,k*.55,t*.5);al=mix(al,vec3(1.),smoothstep(.16,.1,abs(ax-hw+1.3))*.85);`),
 key:road2('uniform vec2 uKeys[6];float bk(float i){float m=mod(i,7.);return step(.5,m)*step(m,2.5)+step(3.5,m)*step(m,6.5);}',`float kw=10.,i=floor(s/kw),f=fract(s/kw)*kw,e=min(f,kw-f);al=vec3(.93,.91,.86)*(.95+.05*texture2D(uNoise,vec2(x*.02,s*.2)).r);float g=smoothstep(.16,.05,e);al*=1.-.85*g;nm=vec2(0.,(f<kw*.5?-1.:1.)*smoothstep(.5,.1,e)*.7);ro=.16;
float b0=bk(i)*step(f,1.9),b1=bk(i+1.)*step(kw-1.9,f),b=max(b0,b1)*step(x,-hw*.3);al=mix(al,vec3(.025,.025,.04),b);ro=mix(ro,.12,b);nm=mix(nm,vec2(smoothstep(-hw*.3-.5,-hw*.3,x)*.8,0.),b);
for(int q=0;q<6;q++){float a=uTime-uKeys[q].y;if(abs(uKeys[q].x-i)<.5&&a<1.2){float k=exp(-a*3.2);em+=hue(i*.09)*k*(1.-b)*.95;al*=1.-.25*k;}}`),
 book:road2('uniform sampler2D dd;',`float ax=abs(x);vec4 t=texture2D(uSnowT,vec2(x,s)*.06);al=vec3(.95,.92,.83)*(.9+.12*t.b);float l=smoothstep(.09,.03,abs(fract(s/2.2)-.5)*2.2);al=mix(al,vec3(.45,.62,.9),l*.6);float r=smoothstep(.16,.08,abs(x+hw*.62));al=mix(al,vec3(.95,.3,.34),r*.8);
float pg=floor(s/52.);vec2 q=vec2((x+hw*.5)/(hw*1.4),fract(s/52.));vec4 d=texture2D(dd,q);al=mix(al,d.rgb,d.a*step(0.,q.x)*step(q.x,1.)*.9);float f=fract(s/52.)*52.;al*=1.-.5*smoothstep(.5,.0,min(f,52.-f));nm=(t.rg-.5)*.4+vec2(0.,(f<26.?1.:-1.)*smoothstep(1.6,0.,min(f,52.-f)));ro=.9;`,{dd:val(doodT)}),
 rule:road2('uniform sampler2D dg;',`float ax=abs(x);vec4 t=texture2D(uRockT,vec2(x*.3,s*.012));al=mix(vec3(.86,.6,.28),vec3(.98,.78,.42),t.b)*(.9+.12*texture2D(uNoise,vec2(x*.4,s*.01)).r);float d=hw-ax,u=fract(s+.5)-.5,n=floor(s+.5),L=mod(n,10.)<.5?3.2:mod(n,5.)<.5?2.3:1.4;float k=smoothstep(.13,.07,abs(u))*step(d,L)*step(.25,d);al=mix(al,vec3(.12,.07,.04),k*.92);
float c=floor(s/10.+.5),v=(s/10.+.5-c)*10.-5.;vec2 q=vec2((d-3.6)/2.6,.5-v/3.2*1.);float nD=c>=100.?3.:c>=10.?2.:1.;vec2 z=vec2(x>0.?(5.+v*0.+(-(d-6.)))*1.:(d-6.),0.);
float gx=(x>0.?-(d-5.6):(d-5.6))/1.7+nD*.5,gy=v/2.6+.5;if(gx>0.&&gx<nD&&gy>0.&&gy<1.){float id=floor(gx),pw=nD-1.-id,dv=mod(floor(c/pow(10.,pw)+.001),10.);float a=texture2D(dg,vec2((dv+.12+.76*fract(gx))/10.,gy)).a;al=mix(al,vec3(.12,.07,.04),a);}
nm=vec2((t.r-.5)*.3,0.);ro=.34;al=mix(al,vec3(.8,.1,.1),smoothstep(.12,.06,abs(ax-1.6))*step(.4,fract(s/9.)));`,{dg:val(digT)}),
 quilt:road2('',`vec2 g=vec2(x,s)/6.,f=fract(g)-.5,id=floor(g);float r=h21(id),r2=h21(id+4.);vec3 k=r<.2?vec3(.95,.42,.5):r<.4?vec3(.98,.78,.45):r<.6?vec3(.42,.68,.9):r<.8?vec3(.55,.82,.62):vec3(.72,.58,.92);vec4 t=texture2D(uSnowT,vec2(x,s)*.3);al=k*(.75+.4*t.b);float pt=r2<.33?step(length(fract(vec2(x,s)/1.5)-.5),.26):r2<.66?step(.5,fract((x+s)/2.)):0.;al=mix(al,vec3(.98,.95,.9)*(.8+.3*t.b),pt*.75);
float e=max(abs(f.x),abs(f.y)),st=smoothstep(.035,.015,abs(e-.44))*step(.4,fract((abs(f.x)>abs(f.y)?s:x)*1.6));al=mix(al,vec3(1.),st*.9);nm=-sign(f)*smoothstep(.3,.5,abs(f))*.9+(t.rg-.5)*.8;ro=.98;`),
 card:road2('',`vec4 t=texture2D(uSnowT,vec2(x,s)*.09);float r=sin(s*3.6);al=mix(vec3(.5,.34,.19),vec3(.66,.47,.28),t.b)*(.9+.1*r);nm=vec2(0.,cos(s*3.6)*.35)+(t.rg-.5)*.4;ro=.95;float tp=smoothstep(1.15,1.05,abs(x))*step(.3,h21(vec2(floor(s/34.),1.)));al=mix(al,vec3(.86,.74,.5)*(.9+.2*t.b),tp*.7);ro=mix(ro,.3,tp);al*=1.-.3*smoothstep(.12,.0,abs(fract(s/17.)-.5)*17.-.1);`),
 blk:road2('',`vec2 bg=vec2(x/8.,s/16.+.5*floor(x/8.)),id=floor(bg),bf=fract(bg);float r=h21(id);vec3 k=r<.22?vec3(.9,.1,.09):r<.44?vec3(1.,.72,.05):r<.62?vec3(.07,.36,.85):r<.8?vec3(.1,.6,.25):vec3(.94,.94,.92);al=k;vec2 q=fract(vec2(x,s)/2.)*2.-1.;float l=length(q),st=smoothstep(.66,.6,l),rg=smoothstep(.1,.0,abs(l-.63));nm=q/max(l,.1)*rg*1.3;al*=1.-.18*rg*fd-.06*(1.-st);vec2 e=min(bf,1.-bf)*vec2(8.,16.);al*=1.-.6*smoothstep(.14,.05,min(e.x,e.y));ro=.2;`)};
const gRailM=mat(RV,HUE+RF+`void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float p=floor(vU.y/22.);vec3 k=mod(p,4.)<1.?vec3(1.,.62,.04):mod(p,4.)<2.?vec3(.06,.42,.95):mod(p,4.)<3.?vec3(.08,.68,.32):vec3(.95,.12,.1);vec3 c=pbr(k,N,V,.26,.05,shadow(vW));gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
// 방: 바닥(창문으로 들어온 햇빛 자국), 벽지, 창밖
const roomU={uWz:val(0),uWx:val(0),uB:val(0),uRg:val(new T.Vector3)};
const floorM=mat(RV,`uniform float uWz,uWx,uB;uniform vec3 uRg;`+RF+`void main(){vec3 d=uCam-vW;float D=length(d);vec3 V=d/D;vec2 p=vW.xz;float ro0=floor(p.x/14.),f=fract(p.x/14.),j=p.y/110.+h21(vec2(ro0,2.)),r=h21(vec2(ro0,floor(j)));vec4 t=texture2D(uRockT,vec2(p.x*.06+r*3.,p.y*.004));float fd=exp(-D*.006);vec3 al=mix(vec3(.42,.22,.1),vec3(.66,.4,.2),r)*(.7+.5*t.b);float g=min(min(f,1.-f)*14.,min(fract(j),1.-fract(j))*110.);al*=1.-.65*smoothstep(.5,.1,g)*fd;float ro=.4;vec3 N=vec3(0.,1.,0.);
float q=length(p-uRg.xy)/uRg.z,w=step(q,1.);if(w>.5){float b=floor(q*9.);vec3 k=mod(b,4.)<1.?vec3(.86,.32,.3):mod(b,4.)<2.?vec3(.95,.86,.7):mod(b,4.)<3.?vec3(.25,.55,.62):vec3(.95,.68,.32);float s=texture2D(uSnowT,p*.12).b,z=sin(atan(p.y-uRg.y,p.x-uRg.x)*160.);al=k*(.55+.6*s)*(1.+.08*z);ro=1.;N=normalize(vec3((s-.5)*.6,1.,(s-.5)*.5));al*=1.-.4*smoothstep(.985,1.,q);}
vec3 L=uL;float k=(p.y-uWz)/-L.z;vec2 h=vec2(p.x+L.x*k-uWx,L.y*k);vec2 a=vec2(abs(h.x),abs(h.y-172.));float win=smoothstep(4.,0.,a.x-150.)*smoothstep(4.,0.,a.y-88.);win*=smoothstep(3.,6.,abs(h.x))*smoothstep(3.,6.,abs(a.x-75.))*smoothstep(3.,6.,a.y);float sh=shadow(vW);
vec3 c=al*(uAmb*.62+uKey*max(dot(N,L),0.)*(.12+1.25*win)*sh);vec3 R=reflect(-V,N);c+=pow(max(dot(R,L),0.),mix(60.,4.,ro))*uKey*win*.6*(1.-w)+(1.-w)*uMid*.12*pow(1.-max(V.y,0.),3.);gl_FragColor=vec4(fog(c,vW),1.);}`,{u:roomU});
const wallpM=mat(RV,`uniform float uB;`+RF+`void main(){vec3 d=uCam-vW,N=normalize(vN);if(dot(N,d)<0.)N=-N;float y=vW.y-uB,x=abs(N.x)>.5?vW.z:vW.x;float s=step(.5,fract(x/44.));vec3 al=mix(vec3(.5,.7,.78),vec3(.56,.76,.83),s);vec2 g=vec2(x/44.,y/38.+.5*floor(x/44.)),id=floor(g),f=(fract(g)-.5)*vec2(44.,38.);float a=atan(f.y,f.x),r=length(f)*(1.+.38*cos(a*5.-1.57)),h=h21(id);
al=mix(al,vec3(1.,.86,.45),smoothstep(7.,6.4,r)*step(.55,h));float m=smoothstep(7.4,6.8,length(f))*smoothstep(6.2,6.8,length(f-vec2(3.4,1.6)));al=mix(al,vec3(.98,.95,.86),m*step(h,.3));al=mix(al,vec3(.95,.93,.88),step(y,17.));al*=1.-.5*smoothstep(1.,.2,abs(y-17.));al=mix(al,vec3(.95,.93,.88),step(abs(y-112.),3.));al=y<112.&&y>17.?mix(al,vec3(.93,.9,.82)*(1.-.18*smoothstep(1.4,.6,abs(fract(x/16.)-.5)*16.)),.82):al;
float ao=.55+.45*smoothstep(0.,70.,y);vec3 c=al*(uAmb*.85*ao+uKey*(.12+.3*max(dot(N,vec3(0.,.2,1.)),0.)*0.+.16));gl_FragColor=vec4(fog(c,vW),1.);}`,{u:roomU,side:T.DoubleSide});
const paneM=mat(RV,RF+`void main(){vec2 p=vU;vec3 c=mix(vec3(1.,.82,.6),vec3(.45,.72,1.),smoothstep(.1,.9,p.y));float n=texture2D(uNoise,p*vec2(.7,.5)+uTime*.002).r;c=mix(c,vec3(1.,.98,.95),smoothstep(.5,.72,n));float h=.2+.09*sin(p.x*9.)+.05*sin(p.x*23.);c=mix(c,vec3(.35,.55,.32),smoothstep(h,h-.02,p.y));gl_FragColor=vec4(c*1.5,1.);}`,{side:T.DoubleSide});
const woodM=mat(`varying vec3 vO,vN,vW;void main(){vO=position;vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,`uniform vec3 uC;varying vec3 vO,vN,vW;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec4 t=texture2D(uRockT,vec2(vO.x*.045,(vO.z+vO.y)*.004));vec3 al=uC*(.72+.5*t.b);vec3 c=pbr(al,N,V,.38,.04,shadow(vW));gl_FragColor=vec4(fog(c,vW),1.);}`,{u:{uC:val(C('#c98a4e'))},side:T.DoubleSide});
const woodC=c=>{const m=woodM.clone();m.uniforms=Object.assign({},U,{uC:val(C(c))});return m};
const marbGM=mat(`varying vec3 vO,vN,vW;void main(){vO=position;vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,HUE+`uniform float uK;varying vec3 vO,vN,vW;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);float a=atan(vO.z,vO.x)+vO.y*1.3;float s=smoothstep(.2,.7,sin(a*3.)),f=pow(1.-max(dot(N,V),0.),2.5);vec3 c=mix(hue(uK)*.25+.05,mix(hue(uK+.08),vec3(1.),.35),s)*(uAmb*.6+.6*max(dot(N,uL),0.)+.3);c+=envL(reflect(-V,N),.05)*(.12+f)+pow(max(dot(reflect(-V,N),uL),0.),140.)*uKey*3.+hue(uK)*pow(max(dot(-N,uL),0.),2.)*.5;gl_FragColor=vec4(fog(c,vW),1.);}`,{u:{uK:val(0)}});
const cardM=mat(RV,RF+`void main(){vec3 V=normalize(uCam-vW);vec4 t=texture2D(uSnowT,vec2(vU.x*4.,vU.y*.06));float sp=fract(vU.y/38.+vU.x*.8),e=smoothstep(.03,.0,min(sp,1.-sp));vec3 al=mix(vec3(.52,.37,.22),vec3(.7,.52,.33),t.b)*(1.-.45*e);vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;float hs=0.;vec2 g=vec2(vU.x*14.,vU.y/6.),id=floor(g);if(h21(id)>.9){vec2 f=fract(g)-.5;hs=smoothstep(.3,.24,length(f*vec2(1.,1.)));}vec3 c=al*(uAmb*.5+.1+uKey*.18);c=mix(c,uKey*1.9,hs);gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});

/* 고장 난 게임 세상 재질 */
const missF=`vec3 miss(vec2 p){return mod(floor(p.x)+floor(p.y),2.)<.5?vec3(.95,.0,.85):vec3(.02,.0,.03);}\n`;
const ZM={
 chk:road2('',`float ax=abs(x);al=vec3(.115,.13,.19);float g=smoothstep(.09,.03,min(abs(fract(s/8.)-.5)*8.,1.))*0.+smoothstep(.1,.04,abs(fract(s/8.+.5)-.5)*8.);al*=1.+.35*g*fd;ro=.5;al=mix(al,vec3(.95),smoothstep(.16,.1,abs(ax-hw+1.)));float d=smoothstep(.16,.1,ax)*step(.5,fract(s/8.));al=mix(al,vec3(1.,.5,.08),d);`),
 pix:road2('',`float ax=abs(x),b=step(.5,fract(s/16.));al=mix(vec3(.36,.36,.42),vec3(.42,.42,.49),b);float e=smoothstep(hw-1.7,hw-1.6,ax);al=mix(al,mix(vec3(.95,.08,.12),vec3(.98),step(.5,fract(s/8.))),e);al=mix(al,vec3(1.),step(ax,.35)*step(.5,fract(s/12.)));em+=al*.22;ro=1.;`),
 wire:road2('',`float ax=abs(x);float w=.03+.0016*D;float g=max(smoothstep(w,0.,abs(fract(x/3.+.5)-.5)*3.),smoothstep(w,0.,abs(fract(s/6.+.5)-.5)*6.)),dg=smoothstep(w,0.,abs(fract((x*2.+s)/6.+.5)-.5)*2.7)*.5;al=vec3(.004,.012,.01);em=vec3(.1,1.5,.62)*max(g,dg)*(.3+.7*exp(-D*.012))+vec3(.02,.35,.16)*smoothstep(.3,.1,abs(ax-hw+.4))*3.;ro=.6;`)};
const railGM=mat(RV,RF+`void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 k=mix(vec3(.82,.86,.92),vec3(1.,.42,.06),step(.5,fract(vU.y/12.)));gl_FragColor=vec4(fog(pbr(k,N,V,.5,.04,shadow(vW)),vW),1.);}`,{side:T.DoubleSide});
const fakeM=mat(RV,missF+`uniform float uT;`+RF+`void main(){float q=floor(vU.y*7.),j=step(.93,h21(vec2(q,floor(uTime*7.))));vec2 u=vU*vec2(8.,5.);u.x+=j*.5;vec3 c=miss(u)*.8;float a=1.-uT;gl_FragColor=vec4(fog(c,vW),a);}`,Object.assign({u:{uT:val(0)},side:T.DoubleSide},OVER));
const loadTM=mat(`attribute vec4 a;uniform float uMeS;varying vec3 vO,vN,vW;varying float vK;void main(){float d=a.x-uMeS;d=d<-uLap*.5?d+uLap:d;float k=clamp((118.+a.y*26.-d)/34.,0.,1.);vK=k;float e=1.-pow(1.-k,3.);vec3 p=position*mix(.05,1.,e);vO=position*vec3(a.w,1.,6.);float q=(1.-e);float sn=sin(q*a.z*4.),cs=cos(q*a.z*4.);p.xz=mat2(cs,sn,-sn,cs)*p.xz;vec4 w=instanceMatrix*vec4(p,1.);w.y+=q*(26.+30.*a.y)*(a.z>0.?1.:-1.);w.x+=q*a.z*16.;vW=w.xyz;vN=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`.replace('uniform float uMeS;','uniform float uMeS,uLap;'),
 `varying vec3 vO,vN,vW;varying float vK;void main(){if(vK<=0.)discard;vec3 V=normalize(uCam-vW),N=normalize(vN);vec2 h=vec2(.5,3.)*0.+abs(vO.xz);float e=0.;vec3 al=vec3(.125,.14,.21);vec3 c=pbr(al,N,V,.5,.04,shadow(vW));float n=1.-smoothstep(.75,1.,vK);c=mix(c,vec3(.3,2.,1.7),n*.85);c+=vec3(.15,1.1,1.)*smoothstep(2.75,2.95,abs(vO.z))*.55;gl_FragColor=vec4(fog(c,vW),1.);}`,{u:Object.assign({uLap:val(1)},GU)});
const dotM=mat(RV,RF+`void main(){float k=step(.45,fract(vU.y/4.-uTime*1.2));gl_FragColor=vec4(vec3(.15,1.1,1.)*k*exp(-length(uCam-vW)*.012)*.8,k);}`,Object.assign(DEC0(),ADD));
const voxM=mat(`attribute vec3 cl;uniform float uWire;varying vec3 vO,vS,vN,vW,vC;void main(){vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vO=position*vS;vC=cl;vec4 p=instanceMatrix*vec4(position,1.);vW=p.xyz;vN=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
 missF+`uniform float uWire;varying vec3 vO,vS,vN,vW,vC;void main(){vec3 d=uCam-vW;float D=length(d);vec3 V=d/D,N=normalize(vN);vec3 a=abs(vO)/vS;vec2 u=a.x>.499?vO.zy:a.y>.499?vO.xz:vO.xy;vec2 S=a.x>.499?vS.zy:a.y>.499?vS.xz:vS.xy;vec3 al=vC;{vec2 g=abs(fract(u/4.+.5)-.5)*4.;al*=1.-.16*smoothstep(.12,.04,min(g.x,g.y))*exp(-D*.012);}if(vC.r<-.5)al=miss(u/max(S.x*.125,2.));vec3 c=al*(uAmb*.75+uKey*max(dot(N,uL),0.)*.9)+al*.12;if(vC.r<-.5)c=al*.8;
if(uWire>.01){vec2 e=S*.5-abs(u);float w=.12+.0022*D,l=smoothstep(w,0.,min(e.x,e.y));vec2 q=(u/S+.5);l=max(l,smoothstep(w*1.2,0.,abs(q.x-q.y)*min(S.x,S.y))*.6);c=mix(c,vec3(.0,.02,.012)+vec3(.08,1.2,.5)*l,uWire);}gl_FragColor=vec4(mix(c,fogc(-d),1.-exp(-pow(D*uFogD*.6,1.5))),1.);}`,{u:GU});
const underM=mat(RV,missF+`uniform float uWire;`+RF+`void main(){vec3 d=uCam-vW;float D=length(d);vec2 p=vW.xz;vec3 c=uGround*(uAmb*.8+.3*uKey);vec2 e=abs(fract(p/16.)-.5)*16.,e2=abs(fract(p/128.)-.5)*128.;float l=smoothstep(.12+.002*D,0.,8.-max(e.x,e.y))*exp(-D*.006)*.5+smoothstep(.4+.003*D,0.,64.-max(e2.x,e2.y));c=mix(c,vec3(0.,.015,.01),uWire);c=mix(c,mix(uMid*1.1,vec3(.06,.8,.35),uWire),l*.55);gl_FragColor=vec4(mix(c,fogc(-d),1.-exp(-pow(D*.0011,1.5))),1.);}`,{u:GU});
// 오류 창: 가짜는 살짝 떨리고 비친다
const winT=[['오류','도로를 찾을 수 없습니다.'],['경고','중력이 응답하지 않습니다.'],['캥푸.exe','종료하려면 앞질러 주세요.'],['저장 실패','지난 바퀴를 잊어버렸습니다.'],['알림','당신은 지금 너무 빠릅니다.'],['치명적 오류','치명적이진 않아요. 그냥 가세요.']].map(([a,b],i)=>canvasTex2(512,384,(x,w,h)=>{const c=['#1f49c8','#c82f6a','#138a7a'][i%3];x.fillStyle='#dfe4ee';x.fillRect(0,0,w,h);x.fillStyle=c;x.fillRect(8,8,w-16,64);x.fillStyle='#fff';x.font='700 38px "IBM Plex Sans KR",sans-serif';x.textBaseline='middle';x.fillText(a,28,42);x.fillStyle='#e8404a';x.fillRect(w-66,16,48,48);x.strokeStyle='#fff';x.lineWidth=7;x.beginPath();x.moveTo(w-54,28);x.lineTo(w-30,52);x.moveTo(w-30,28);x.lineTo(w-54,52);x.stroke();
  x.fillStyle='#e8404a';x.beginPath();x.arc(92,190,52,0,7);x.fill();x.fillStyle='#fff';x.font='800 72px sans-serif';x.textAlign='center';x.fillText('!',92,194);x.textAlign='left';x.fillStyle='#1b2030';x.font='600 34px "IBM Plex Sans KR",sans-serif';const m=T_(b).split(' ');let l='',y=162;for(const q of m){if(x.measureText(l+q).width>300){x.fillText(l,168,y);y+=46;l=''}l+=q+' '}x.fillText(l,168,y);x.fillStyle='#b9c2d4';x.fillRect(150,296,212,60);x.strokeStyle='#5a6480';x.lineWidth=4;x.strokeRect(150,296,212,60);x.fillStyle='#1b2030';x.textAlign='center';x.fillText('확인',256,328)}));
const winM=t=>mat(`uniform float uF;`+RV.replace('vec4 p=modelMatrix*vec4(position,1.);','vec3 q=position;q.x+=uF*sin(uTime*31.+floor(uv.y*9.)*4.)*.28*step(.5,fract(uTime*1.3+floor(uv.y*9.)*.37));vec4 p=modelMatrix*vec4(q,1.);').replace('void main','uniform float uTime;void main'),`uniform sampler2D m;uniform float uF;`+RF+`void main(){vec4 t=texture2D(m,vU);float D=length(uCam-vW);vec3 c=t.rgb*.92;float a=1.;if(uF>.5){a=.62-.12*sin(vU.y*150.+uTime*9.);c=mix(c,vec3(.2,1.1,1.),.28);}gl_FragColor=vec4(fog(c,vW),a);}`,Object.assign({u:{m:val(t),uF:val(0)},side:T.DoubleSide},OVER));
const cursG=()=>{const s=new T.Shape([[0,0],[0,-8.4],[1.9,-6.7],[3.2,-9.6],[4.7,-8.9],[3.4,-6.1],[6,-6]].map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(s,{depth:.9,bevelEnabled:false}),g2=new T.ExtrudeGeometry(s,{depth:.6,bevelEnabled:false});return merge([{g,c:'#ffffff',e:.55},{g:g2,p:[-.42,.75,.15],s:[1.16,1.13,1],c:'#0b0d16'}])};

/* 장애물 모양 */
const mapHz={
 marb(h,g){const m=marbGM.clone();m.uniforms=Object.assign({},U,{uK:val(h1(h.s))});return new T.Mesh(new T.SphereGeometry(2.1,28,20),m)},
 pen(h){const c=['#ffc21a','#2f8df0','#ef4358'][Math.round(h.s)%3];return new T.Mesh(merge([{g:new T.CylinderGeometry(.95,.95,13,6).rotateX(Math.PI/2),p:[0,0,.6],c},{g:new T.CylinderGeometry(.98,.98,1.1,14).rotateX(Math.PI/2),p:[0,0,7.6],c:'#c9ced8'},{g:new T.CylinderGeometry(.92,.92,1.7,14).rotateX(Math.PI/2),p:[0,0,8.9],c:'#ff8fa6'},{g:new T.CylinderGeometry(.95,.32,2.2,12).rotateX(Math.PI/2),p:[0,0,-7],c:'#f0cf9a'},{g:new T.ConeGeometry(.33,.9,10).rotateX(-Math.PI/2),p:[0,0,-8.5],c:'#2a2a33'}]),solid)},
 robo(h){return new T.Mesh(merge([{g:new T.CylinderGeometry(3.4,3.5,1.5,36),p:[0,1.05,0],c:'#f1f3f7'},{g:new T.CylinderGeometry(3.15,3.4,.3,36),p:[0,1.95,0],c:'#dfe4ec'},{g:new T.CylinderGeometry(3.55,3.55,.5,36),p:[0,.95,0],c:'#2c3240'},{g:new T.CylinderGeometry(1.1,1.2,.7,24),p:[0,2.35,.9],c:'#2c3240'},{g:new T.TorusGeometry(1.25,.12,8,28).rotateX(Math.PI/2),p:[0,2.15,.9],c:'#37e6ff',e:2},...[-1,1].flatMap(s=>[{g:new T.SphereGeometry(.62,14,10),p:[s*.95,2.55,-1.9],c:'#ffffff',e:.3},{g:new T.SphereGeometry(.32,10,8),p:[s*.9,2.68,-2.38],c:'#10131c'},{g:new T.CylinderGeometry(.7,.7,.1,8),p:[s*2.6,.2,-2.6],c:'#ffb020'}])]),solid)},
 paw(h,g,sd){const f='#f2a14e',w='#fff6ea',P=[{g:new T.SphereGeometry(1,20,14),p:[0,2.2,.4],s:[3.3,2.1,3.6],c:w},...[-1.5,-.5,.5,1.5].flatMap(i=>[{g:new T.SphereGeometry(1,12,10),p:[i*1.42,1.5,-2.7+Math.abs(i)*.45],s:[.95,1.2,1.2],c:w},{g:new T.ConeGeometry(.22,.9,6).rotateX(-1.9),p:[i*1.42,1,-4+Math.abs(i)*.45],c:'#d9cdbd'},{g:new T.SphereGeometry(1,10,8),p:[i*1.42,.45,-2.7+Math.abs(i)*.45],s:[.6,.3,.7],c:'#ff8fa0'}]),{g:new T.SphereGeometry(1,12,8),p:[0,.4,.4],s:[1.6,.4,1.4],c:'#ff8fa0'}];
   const cv=new T.QuadraticBezierCurve3(new V3(0,3,.8),new V3(sd*16,5,2),new V3(sd*40,24,5)),n=12;for(let i=0;i<n;i++){const a=cv.getPoint(i/n),b=cv.getPoint((i+1)/n),d=b.clone().sub(a),l=d.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()));P.push({g:new T.CylinderGeometry(2.6+(i+1)/n*2.4,2.6+i/n*2.4,l*1.12,18,1,true),p:a.add(b).multiplyScalar(.5).toArray(),r:[e.x,e.y,e.z],c:i%4===2?'#d97f2c':f})}return new T.Mesh(merge(P),solid)},
 curs(){const m=new T.Mesh(cursG(),solid);m.position.set(-1.4,9.4,0);const g=new T.Group;g.add(m);return g}};
const mapMove={marb(h,mv){mv.position.set(h.x,2.1,0);mv.rotation.set(0,.6,-h.x/2.1)},pen(h,mv){mv.position.set(h.x,.95,0);mv.rotation.set(0,0,-h.x/.95)},robo(h,mv,t){mv.position.set(h.x,0,0);mv.rotation.y=Math.sin(t*.9+h.ph)*.6},curs(h,mv,t){mv.position.set(h.x,.4+Math.abs(Math.sin(t*2.6+h.ph))*.7,0);mv.rotation.z=-(h.vx||0)*.012},acorn(h,mv){mv.position.x=h.x0;mv.rotation.z=Math.asin(cl((h.x-h.x0)/11,-.95,.95))},err(){}};
const wallFake=h=>Math.floor(h1(xSeed*.731+h.row*17.3)*2.999);

/* ---------- 거인의 방: 1m가 1cm인 진짜 방 ---------- */
// 조각이 적은 물건은 한 번에 그린다
const inst1=(g,m,L)=>{if(!L.length)return;const M=new T.InstancedMesh(g,m,L.length),q=new T.Object3D;L.forEach((l,i)=>{q.position.set(l[0],l[1],l[2]);q.rotation.set(0,l[3],0);q.scale.setScalar(l[4]);q.updateMatrix();M.setMatrixAt(i,q.matrix)});M.frustumCulled=false;world.add(tag(M,LS))};
function giantW(X){const {c,add,r,o3,at:_,ticks,base,gy,far,bx0,bx1,bz0,bz1,mx,mz,v}=X,R0=bx0-170,R1=bx1+170,Z0=bz0-210,Z1=bz1+170,HT=340,occ=[];
  const G=(g,m=solid,...l)=>add(g,m,0,...(l.length?l:[LS]));
  roomU.uB.value=base;roomU.uWz.value=Z0;roomU.uWx.value=mx;roomU.uRg.value.set(mx,mz,Math.min(bx1-bx0,bz1-bz0)*.36);
  const fl=add(new T.PlaneGeometry(R1-R0,Z1-Z0).rotateX(-Math.PI/2),floorM,-7);fl.position.set((R0+R1)/2,base,(Z0+Z1)/2);
  for(const [w,x,z,ry] of[[R1-R0,(R0+R1)/2,Z0,0],[R1-R0,(R0+R1)/2,Z1,Math.PI],[Z1-Z0,R0,(Z0+Z1)/2,Math.PI/2],[Z1-Z0,R1,(Z0+Z1)/2,-Math.PI/2]]){const m=add(new T.PlaneGeometry(w,HT),wallpM,-7);m.position.set(x,base+HT/2,z);m.rotation.y=ry}
  {const m=add(new T.PlaneGeometry(R1-R0,Z1-Z0).rotateX(Math.PI/2),solidC('#f4efe4',.12),-7);m.position.set((R0+R1)/2,base+HT,(Z0+Z1)/2)}
  // 창문과 커튼
  const pn=add(new T.PlaneGeometry(300,176),paneM,-6);pn.position.set(mx,base+172,Z0+1.5);
  {const P=[],w='#fbf7ee';for(const x of[-153,-75,0,75,153])P.push(box(x%153?5:9,190,6,x,172,3,w));for(const y of[80,172,264])P.push(box(312,y===172?5:9,6,0,y,3,w));P.push(box(334,6,20,0,74,9,w),box(390,5,5,0,284,14,'#a8713c'));for(const s of[-1,1])for(let i=0;i<9;i++)P.push({g:new T.CylinderGeometry(6.4,7.6,226,10),p:[s*(158+i*8.6),168,13+(i%2)*4],c:i%2?'#f08a7a':'#f6a090'});const m=G(merge(P));m.position.set(mx,base,Z0)}
  const free=(a,b,sd)=>{let f=66;for(let s=a;s<=b;s+=8){const o=o3(s);for(let i=0;i<trk.n;i+=2){let d=Math.abs(i*DS-s);d=Math.min(d,LAP-d);if(d<b-a+30&&i*DS>a-46&&i*DS<b+46)continue;const dy=trk.y[i]-o.y;if(dy<-13||dy>40)continue;const x=trk.x[i]-o.x,z=trk.z[i]-o.z,l=(x*o.rx+z*o.rz)*sd,q=Math.abs(x*o.tx+z*o.tz);if(l>0&&q<14)f=Math.min(f,l-trk.w[i]-7)}}return Math.max(f,o3((a+b)/2).w+1.4)};
  const frame=(s)=>{const o=o3(s),g=new T.Group;g.position.set(o.x,o.y,o.z);g.rotation.y=-o.h;world.add(g);return g};
  const leg=(g,x,z,y0,w,m)=>{g.updateMatrixWorld();const p=new V3(x,0,z).applyMatrix4(g.matrixWorld);for(let i=0;i<trk.n;i++)if(trk.y[i]<y0&&Math.hypot(trk.x[i]-p.x,trk.z[i]-p.z)<trk.w[i]+w+2)return;const h=y0-base,q=new T.Mesh(new T.BoxGeometry(w,h,w),m);q.position.set(x,y0-h/2-g.position.y,z);q.frustumCulled=false;g.add(tag(q,LS));occ.push([p.x,p.z,w])};
  // 책상
  for(const k of feat.desks||[]){const L=k.b-k.a,m=(k.a+k.b)/2,l=free(k.a,k.b,-1),q=free(k.a,k.b,1),g=frame(m),W2=l+q,wd=woodC('#b9743c'),t=new T.Mesh(new T.BoxGeometry(W2,4.4,L+8),wd);t.position.set((q-l)/2,-3.5,0);t.frustumCulled=false;g.add(tag(t,LS,LR));const y=g.position.y-5.5;for(const x of[-l+4,q-4])for(const z of[-L/2,L/2])leg(g,x,z,y,6,wd);
    const P=[],B=(a,x,z,ry=0)=>a.map(e=>{const p=e.p||[0,0,0],cs=Math.cos(ry),sn=Math.sin(ry);return{...e,p:[x+p[0]*cs+p[2]*sn,p[1]-1.3,z-p[0]*sn+p[2]*cs],r:[(e.r||[0,0,0])[0],(e.r||[0,0,0])[1]+ry,(e.r||[0,0,0])[2]]}});
    const cup=[{g:new T.CylinderGeometry(6,5.4,15,20,1,true),p:[0,7.5,0],c:'#f25c7a'},{g:new T.CylinderGeometry(5.6,5,14.6,20,1,true).scale(-1,1,1),p:[0,7.5,0],c:'#a83650'},...[0,1,2,3,4].flatMap(i=>{const a=i*1.26,c=['#ffc21a','#2f8df0','#35b56a','#ef4358','#8b5cf0'][i];return[{g:new T.CylinderGeometry(.9,.9,24,6),p:[Math.cos(a)*3,15,Math.sin(a)*3],r:[Math.sin(a)*.2,0,-Math.cos(a)*.2],c},{g:new T.ConeGeometry(.9,2.6,6),p:[Math.cos(a)*5.6,28,Math.sin(a)*5.6],r:[Math.sin(a)*.2,0,-Math.cos(a)*.2],c:'#f0cf9a'}]})];
    const mug=[{g:new T.CylinderGeometry(6.4,5.6,13,24,1,true),p:[0,6.5,0],c:'#fdfcf8'},{g:new T.CylinderGeometry(6.1,6.1,.4,24),p:[0,11,0],c:'#6b3f1f'},{g:new T.TorusGeometry(3.6,.9,8,18),p:[7.6,6.6,0],c:'#fdfcf8'},{g:new T.TorusGeometry(6.3,.35,6,28).rotateX(Math.PI/2),p:[0,13,0],c:'#fdfcf8'},{g:new T.CylinderGeometry(6.2,6,2.2,24,1,true),p:[0,5,0],c:'#3b8ae0'}];
    const bk=(n)=>[...Array(n)].flatMap((_,i)=>{const c=['#d8434e','#2f6fd6','#f2b233','#35a06a','#8b5cc8'][(i*3+n)%5],w=20+h1(i+n)*5,d=28+h1(i*2+n)*5,h=3.6+h1(i*3)*1.6,y=i*4.6+2.3,ry=(h1(i*5+n)-.5)*.4;return[{g:new T.BoxGeometry(w,h+.5,d),p:[0,y,0],r:[0,ry,0],c},{g:new T.BoxGeometry(w-.2,h-.7,d+.12),p:[.6,y,0],r:[0,ry,0],c:'#f7f1e0'}]});
    const lamp=[{g:new T.CylinderGeometry(9,10,2,28),p:[0,1,0],c:'#1f9a8a'},{g:new T.CylinderGeometry(.9,.9,46,8),p:[-6,23,0],r:[0,0,.28],c:'#d9dde6'},{g:new T.CylinderGeometry(.9,.9,34,8),p:[2,53,0],r:[0,0,-1],c:'#d9dde6'},{g:new T.ConeGeometry(12,14,24,1,true),p:[18,60,0],r:[0,0,.35],c:'#1f9a8a'},{g:new T.SphereGeometry(4.4,14,10),p:[16.6,55,0],c:'#ffe7a8',e:2.6}];
    const clip=[...Array(14)].map((_,i)=>({g:new T.TorusGeometry(1.2+h1(i),.18,5,14,4.9).rotateX(1.57),p:[(h1(i*3)-.5)*16,.3,(h1(i*7)-.5)*22],r:[0,h1(i)*6,0],c:hue(h1(i*9),.7,.55)}));
    const its=[cup,mug,bk(4),lamp,bk(3),clip,mug,cup];let i=0;for(const [sd,f] of[[-1,l],[1,q]])for(let z=-L/2+24;z<L/2-18;z+=44){const w=o3(m).w+13;if(f<w+13){if(f>w-4)P.push(...B(clip,sd*(f-7),z,1));continue}P.push(...B(its[i++%its.length],sd*lerp(w,f-13,r()),z,r()*6))}
    if(P.length){const e=new T.Mesh(merge(P),solid);e.frustumCulled=false;g.add(tag(e,LS,LR))}}
  // 침대: 평평한 이불 위를 달린다 (출렁임은 어지러워서 뺐다)
  for(const k of feat.beds||[]){const l=free(k.a,k.b,-1),q=free(k.a,k.b,1),W=o3((k.a+k.b)/2).w,m=GM.quilt;add(ribbon(k.a,k.b,s=>[[-l,-13],[-l+2,-3.4],[-l+6,-1.4],[-W-6,-.7],[-W,-.35],[0,-.35],[W,-.35],[W+6,-.7],[q-6,-1.4],[q-2,-3.4],[q,-13]].map(([x,y])=>[x,y]),1,2.5),m,-6,LR);
    const g=frame((k.a+k.b)/2),L=k.b-k.a,P=[];P.push(box(l+q,13,L-3,(q-l)/2,-9.5,0,'#fbf7ee'),box(l+q+6,8,L+8,(q-l)/2,-19,0,'#b9743c'));for(const s of[-1,1]){const f=s<0?l:q;if(f>W+24)for(let z=-L/2+26;z<L/2-20;z+=52)P.push({g:new T.SphereGeometry(1,20,12),p:[s*(f-13),4.5,z],s:[12,6.4,24],c:'#ffffff'},{g:new T.SphereGeometry(1,20,12),p:[s*(f-9),12,z+4],r:[0,0,s*.7],s:[11,5,22],c:'#ffd9df'})}const e=new T.Mesh(merge(P),solid);e.frustumCulled=false;g.add(tag(e,LS));const wd=woodC('#a5642f');for(const x of[-l+4,q-4])for(const z of[-L/2+4,L/2-4])leg(g,x,z,g.position.y-22,7,wd)}
  // 토스터: 양옆 벽 사이로 들어가면 식빵과 함께 튀어 오른다
  for(const cn of feat.cans){const g=new T.Group;at(cn.a-13,0,0,g.position);const o=o3(cn.a-13),w=o.w+4.6;g.rotation.y=-o.h;const P=[];for(const s of[-1,1]){P.push({g:new T.BoxGeometry(6.4,24,34),p:[s*w,11,0],c:'#e94f5f'},{g:new T.CylinderGeometry(3.2,3.2,34,16).rotateX(Math.PI/2),p:[s*w,23,0],c:'#e94f5f'},box(.5,14,30,s*(w-3.4),9,0,'#2a2024'),box(6.8,2.2,34.6,s*w,.6,0,'#d7dce6'));for(let i=0;i<5;i++)P.push(box(.4,.7,29,s*(w-3.8),4+i*2.6,0,'#ff6a1a',2.6))}P.push(box(2.4,2.2,5,w+4.4,17,-6,'#22252e'),{g:new T.CylinderGeometry(2,2,1.2,18).rotateZ(1.57),p:[w+3.6,7,9],c:'#f5f2ea'});const m=new T.Mesh(merge(P),solid);m.frustumCulled=false;g.add(tag(m,LS,LR));
    const br=(()=>{const s=new T.Shape;s.moveTo(-6,0);s.lineTo(6,0);s.lineTo(6,9);s.bezierCurveTo(9,11,8,15,4,15);s.lineTo(-4,15);s.bezierCurveTo(-8,15,-9,11,-6,9);const g0=new T.ExtrudeGeometry(s,{depth:2.2,bevelEnabled:false}),g1=new T.ExtrudeGeometry(s,{depth:2.4,bevelEnabled:false});return merge([{g:g0,p:[0,0,-1.1],c:'#9a5a24'},{g:g1,p:[0,.9,-1.2],s:[.86,.88,1],c:'#f2cf92'}])})();
    const bs=[-1,1].map(s=>{const b=new T.Mesh(br,solid);b.position.set(s*w,12,0);b.rotation.y=Math.PI/2;b.scale.setScalar(1.25);b.frustumCulled=false;g.add(tag(b,LS));return b});world.add(g);let t0=-9;ticks.push(t=>{if(me.can===cn&&me.cu<.1&&t-t0>3)t0=t;const e=t-t0;bs.forEach((b,i)=>{const y=e<1.9?Math.max(0,62*e-33*e*e):0;b.position.y=12+y;b.rotation.z=y*(i?.1:-.1)*.5})})}
  // 고양이
  const cs=(feat.cats||[])[0];if(cs){const o=o3(cs.s),sd=cs.sd,g=new T.Group,f='#f2a14e',dk='#d97f2c',w='#fff6ea';at(cs.s,sd*(o.w+31),0,g.position);g.position.y=base;g.rotation.y=-o.h+sd*Math.PI/2;occ.push([g.position.x,g.position.z,34]);
    const b=new T.Mesh(merge([{g:new T.SphereGeometry(1,26,18),p:[0,17,34],s:[21,18,34],c:f},{g:new T.SphereGeometry(1,20,14),p:[0,14,14],s:[16,14,14],c:w},...[0,1,2,3].map(i=>({g:new T.TorusGeometry(1,.09,6,26,3.4),p:[0,17,24+i*10],r:[0,0,-.13],s:[20.6-i*i*.5,17.8,17],c:dk})),...[-1,1].map(s=>({g:new T.SphereGeometry(1,16,12),p:[s*17,8,52],s:[8,10,15],c:f}))]),solid),H=new T.Group;H.position.set(0,34,4);
    H.add(new T.Mesh(merge([{g:new T.SphereGeometry(1,30,22),s:[16.5,14,14],c:f},{g:new T.SphereGeometry(1,20,14),p:[0,-4.6,-8.6],s:[8.4,5.6,6.6],c:w},{g:new T.SphereGeometry(1,10,8),p:[0,-2.6,-14.6],s:[1.7,1.1,1],c:'#ff7d92'},...[-1,1].flatMap(s=>[{g:new T.ConeGeometry(6.2,12,4),p:[s*10.4,13,1],r:[0,.78,-s*.32],c:f},{g:new T.ConeGeometry(3.8,8.4,4),p:[s*10.2,12.2,-1.6],r:[-.08,.78,-s*.32],c:'#ffb3b8'},...[0,1,2].map(i=>({g:new T.CylinderGeometry(.09,.09,17,4),p:[s*14,-4.6+i*1.5,-10],r:[0,s*.4,s*(1.42+i*.13)],c:'#ffffff',e:.5})),{g:new T.BoxGeometry(1.3,4.6,1),p:[s*3.4,11.6,-7.6],r:[-.7,0,s*.12],c:dk}]),{g:new T.BoxGeometry(1.4,5.6,1),p:[0,12,-7.4],r:[-.7,0,0],c:dk}]),solid));
    const ey=[-1,1].map(s=>{const e=new T.Group;e.position.set(s*6.4,1.6,-11.2);e.rotation.y=-s*.32;const a=new T.Mesh(new T.SphereGeometry(3.5,20,14),new T.MeshBasicMaterial({color:C('#b8e04a')})),p=new T.Mesh(new T.SphereGeometry(1,14,12),new T.MeshBasicMaterial({color:C('#0a0c10')})),hl=new T.Mesh(new T.SphereGeometry(.62,8,6),new T.MeshBasicMaterial({color:C('#ffffff')}));a.scale.z=.55;hl.position.set(1.1,1.4,-2.3);e.add(a,p,hl);H.add(e);return[e,p]});
    const tl=[...Array(9)].map((_,i)=>{const m=new T.Mesh(new T.SphereGeometry(4.2-i*.18,14,10),solidC(i%3===2?dk:f,0));g.add(m);return m});g.add(b,H);g.traverse(q=>q.frustumCulled=false);world.add(tag(g,LS));
    const q=new T.Object3D,tq=new T.Quaternion;ticks.push((t,dt)=>{const d=lapS(cs.s)-lapS(me.s),hot=Math.abs(d)<240;H.getWorldPosition(q.position);q.up.set(0,1,0);q.position.y+=2;tv.copy(me.car.position);if(d<-20)tv.y+=0;q.lookAt(q.position.clone().multiplyScalar(2).sub(tv));g.getWorldQuaternion(tq).invert().multiply(q.quaternion);const an=2*Math.acos(Math.min(1,Math.abs(tq.w))),mxA=.95;H.quaternion.slerp(an>mxA?new T.Quaternion().slerp(tq,mxA/an):tq,1-Math.exp(-(hot?7:2)*(dt||.016)));const bl=(t*.23)%1>.975?.08:1,pu=hot?2.5:.75;for(const [e,p] of ey){e.scale.y=damp(e.scale.y,bl,30,dt||.016);p.scale.set(damp(p.scale.x,pu,5,dt||.016),2.75,1.4);p.position.z=-1.35}b.scale.y=1+.018*Math.sin(t*1.4);tl.forEach((m,i)=>{const a=i/9;m.position.set(22+a*10+Math.sin(t*2.1-i*.5)*a*10,7+a*30,62+Math.cos(t*2.1-i*.5)*a*5-a*6)})})}
  // 도미노: 옆에서 물결처럼 따라 쓰러진다
  for(const k of feat.domis||[]){const gp=5.2,n=Math.floor((k.b-k.a)/gp),m=new T.InstancedMesh(merge([box(5,9.4,1.3,0,4.7,.65,'#fffaf0'),box(4.2,.3,1.4,0,4.7,.62,'#2a2c38'),...[[-1.2,2.4],[1.2,2.4],[1.2,3.6],[-1.2,1.2],[0,7],[-1.3,8],[1.3,6]].map(([x,y])=>({g:new T.CylinderGeometry(.5,.5,1.4,12).rotateX(Math.PI/2),p:[x,y,.66],c:'#e2414f'}))]),solid,n*2),q=new T.Object3D,O=[];m.frustumCulled=false;world.add(tag(m,LS));
    for(let i=0;i<n;i++)for(const sd of[-1,1]){const s=k.a+i*gp,o=o3(s),p=at(s,sd*(o.w+4.4),0,new V3);O.push([p.x,p.y,p.z,-o.h,i])}k.n=n;k.gp=gp;let key=1;ticks.push(()=>{const w=k.t0===undefined?-1:k.wave,K=Math.round(w*20);if(K===key)return;key=K;O.forEach(([x,y,z,h,i],j)=>{const a=cl((w-i*gp)/11,0,1);q.position.set(x,y,z);q.rotation.set(-1.27*a*a,h,0,'YXZ');q.updateMatrix();m.setMatrixAt(j,q.matrix)});m.instanceMatrix.needsUpdate=true})}
  // 기둥: 알록달록 나무 블록
  {const L=[],K=['#ef4f5a','#ffc03a','#3f8ff0','#4cbf74','#a274ea'];for(let s=6;s<LAP;s+=26){const o=o3(s);if((feat.desks||[]).concat(feat.beds||[]).some(q=>s>q.a-6&&s<q.b+6)||feat.gaps.some(g=>g.can&&s>g.a-2&&s<g.b+2)||Math.abs(o.ty)>.6||o.ny<.6)continue;const h=o.y-1.6-base;if(h<2.2)continue;let hit=0;for(let i=0;i<trk.n&&!hit;i+=2){const d=Math.abs(i*DS-s);if(Math.min(d,LAP-d)>20&&trk.y[i]<o.y-1&&Math.hypot(trk.x[i]-o.x,trk.z[i]-o.z)<trk.w[i]+7)hit=1}if(hit)continue;const n=Math.max(1,Math.round(h/7)),q=h/n;for(let i=0;i<n;i++)L.push([o.x,base+q*(i+.5),o.z,-o.h+(i%2)*.12-.06,q,K[(i+Math.round(s/26))%5]]);occ.push([o.x,o.z,7])}
    if(L.length)for(const k of K){const S=L.filter(l=>l[5]===k);if(S.length)inst1(merge([{g:new T.BoxGeometry(1.5,.985,1.1),c:k},{g:new T.BoxGeometry(1.1,.6,1.12),c:'#fff3dc'}]),solid,S.map(l=>[l[0],l[1],l[2],l[3],l[4]]),[LS])}}
  // 지름길: 휴지심 터널, 자 다리
  {const rl=(p,e,sd)=>ribbon(p,e,s=>{const w=HWs(s);return[[sd*(w+.3),0],[sd*(w+.3),1],[sd*(w+.7),1],[sd*(w+.7),-.8]]});rl.m=gRailM;cutMesh(add,m=>GM[m||'card'],X.sl,rl,edgeM);
    for(const q of feat.brs)inBR(q,()=>{if(q.o.tube)add(ribbon(q.sA+28,q.sB-28,()=>{const w=q.w+2.2;return Array.from({length:23},(_,i)=>{const a=-.5+i/22*(Math.PI+1);return[Math.cos(a)*w,Math.sin(a)*w*1.02+1,i/22]})}),cardM,0,LS);
      if(q.o.gap){const P=[];for(const u of q.o.gap){const s=q.fa(u)+(u===q.o.gap[0]?-7:7),o=o3(s),c=u===q.o.gap[0]?['#d8434e','#2f6fd6','#f2b233']:['#35a06a','#8b5cc8','#ef8a3a'],h=o.y-1-base,n=Math.max(1,Math.round(h/4.4));for(let i=0;i<n;i++)P.push({g:new T.BoxGeometry(19,h/n*.96,13),p:[o.x,base+h/n*(i+.5),o.z],r:[0,-o.h+(i%2?.07:-.05),0],c:c[i%3]},{g:new T.BoxGeometry(18.6,h/n*.7,13.2),p:[o.x,base+h/n*(i+.5),o.z],r:[0,-o.h+(i%2?.07:-.05),0],c:'#f7f1e0'})}add(merge(P),solid,0,LS)}});for(const q of feat.brs)cutSign(q,'#ffc03a')}
  // 선풍기: 고개를 돌리며 바람을 분다
  for(const f of feat.fans){const s=(f.a+f.b)/2,o=o3(s),sd=f.f>0?-1:1,g=new T.Group,hd=new T.Group,b2=new T.Group;at(s,sd*(o.w+17),0,g.position);g.position.y=base;g.rotation.y=-o.h+sd*Math.PI/2;occ.push([g.position.x,g.position.z,18]);g.add(new T.Mesh(merge([{g:new T.CylinderGeometry(9,10.5,3,30),p:[0,1.5,0],c:'#f4f1ea'},{g:new T.CylinderGeometry(1.5,1.9,20,14),p:[0,12,0],c:'#dfe4ec'},box(3,1,2,-3,3.4,-5,'#ef4358'),box(3,1,2,1,3.4,-5,'#3f8ff0')]),solid));hd.position.y=25;hd.add(new T.Mesh(merge([{g:new T.CylinderGeometry(3.4,2.6,7,20).rotateX(1.57),p:[0,0,4],c:'#f4f1ea'},...[0,1,2,3].map(i=>({g:new T.TorusGeometry(3.6+i*3,.18,6,40),p:[0,0,-3.6+i*.5],c:'#dfe4ec'})),{g:new T.TorusGeometry(13.2,.55,8,48),p:[0,0,-1],c:'#3f8ff0'},...[...Array(18)].map((_,i)=>({g:new T.CylinderGeometry(.1,.1,12.4,4),p:[Math.cos(i*.349)*6.6,Math.sin(i*.349)*6.6,-3.2],r:[0,0,i*.349+1.571],c:'#dfe4ec'}))]),solid),b2);
    b2.add(new T.Mesh(merge([{g:new T.SphereGeometry(2,14,10),p:[0,0,-1.4],c:'#ef4358'},...[0,1,2,3].map(i=>({g:new T.SphereGeometry(1,14,8),p:[Math.cos(i*1.571)*6.4,Math.sin(i*1.571)*6.4,-1],r:[.35,0,i*1.571],s:[5.6,3.1,.35],c:'#8fd3f5'}))]),solid));g.add(hd);g.traverse(q=>q.frustumCulled=false);world.add(tag(g,LS));ticks.push(t=>{b2.rotation.z=t*17;hd.rotation.y=Math.sin(t*.7)*.5;const d=lapS(s)-lapS(me.s);if(d>-60&&d<240&&Math.random()<.65){const u=f.a+r()*(f.b-f.a);puff(at(u,sd*(o.w-1),.8+Math.random()*3.4,new V3),at(u,sd*(o.w-2),0,new V3).sub(at(u,sd*(o.w-1),0,new V3)).multiplyScalar(26),.8,.32,.5,2)}})}
  // 방 안의 물건들
  const spot=(q,n=60,e=0)=>{for(let i=0;i<n;i++){const x=lerp(R0+q+12,R1-q-12,r()),z=lerp(Z0+q+30,Z1-q-12,r());if(far(x,z)>q+5&&!occ.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+q)){occ.push([x,z,q]);return[x,z]}}return null};
  const stand=(P,q,y=0,n=160)=>{const p=spot(q,n);if(!p)return null;const m=G(merge(P));m.position.set(p[0],base+y,p[1]);m.rotation.y=r()*6;return m};
  // 장난감 기차
  {const p=spot(52,500);if(p){const R2=44,T0=[];for(let i=0;i<72;i++){const a=i/72*6.2832;T0.push({g:new T.BoxGeometry(9,.6,1.4),p:[Math.cos(a)*R2,.3,Math.sin(a)*R2],r:[0,-a,0],c:'#8a5a34'})}for(const q of[-2.6,2.6])T0.push({g:new T.TorusGeometry(R2+q,.32,5,90).rotateX(Math.PI/2),p:[0,.9,0],c:'#b9bfca'});const t0=G(merge(T0));t0.position.set(p[0],base,p[1]);
    const wh=[-1,1].flatMap(x=>[-3,0,3].map(z=>({g:new T.CylinderGeometry(1.5,1.5,.7,14).rotateZ(1.57),p:[x*2.7,1.7,z],c:'#2a2c38'}))),lo=merge([...wh,box(5,1,11,0,2.6,0,'#2a2c38'),{g:new T.CylinderGeometry(2.4,2.4,7,18).rotateX(1.57),p:[0,5,-2],c:'#e94552'},box(5.4,6.4,4.4,0,6.2,3.4,'#2f78e0'),box(6.4,.8,5.6,0,9.7,3.4,'#ffc03a'),{g:new T.CylinderGeometry(1.2,.8,3,12),p:[0,8.4,-3.8],c:'#2a2c38'},{g:new T.SphereGeometry(.9,10,8),p:[0,5,-5.7],c:'#fff0b0',e:2.2}]),car=k=>merge([...wh,box(5.4,4.6,10,0,5,0,k),box(5.7,.7,10.4,0,7.4,0,'#fff6e4')]),V=[lo,car('#ffc03a'),car('#4cbf74'),car('#a274ea'),car('#ff8a5a')].map(g=>{const m=G(g);return m});
    ticks.push(t=>{V.forEach((m,i)=>{const a=-t*.55+i*.29;m.position.set(p[0]+Math.cos(a)*R2,base+.9,p[1]+Math.sin(a)*R2);m.rotation.y=-a});if(Math.hypot(p[0]-cam.position.x,p[1]-cam.position.z)<260&&Math.random()<.2){const a=-t*.55;puff(new V3(p[0]+Math.cos(a)*R2,base+12,p[1]+Math.sin(a)*R2),new V3(0,5,0),2.2,1.4,.5,3)}})}}
  // 곰 인형
  {const f='#b98552',l='#f1d9b4';stand([{g:new T.SphereGeometry(1,24,18),p:[0,17,0],s:[17,18,14],c:f},{g:new T.SphereGeometry(1,20,14),p:[0,16,-5],s:[11.4,12.6,10.6],c:l},{g:new T.SphereGeometry(13.4,26,20),p:[0,44,0],c:f},{g:new T.SphereGeometry(1,18,12),p:[0,40.5,-9.6],s:[6.4,5,5.4],c:l},{g:new T.SphereGeometry(1.7,10,8),p:[0,42.6,-14.6],c:'#2a2024'},...[-1,1].flatMap(s=>[{g:new T.SphereGeometry(5,16,12),p:[s*10,55,1],c:f},{g:new T.SphereGeometry(3.2,12,10),p:[s*9.8,55,-2.6],c:l},{g:new T.SphereGeometry(1.5,10,8),p:[s*4.9,46.6,-12],c:'#1c1618'},{g:new T.SphereGeometry(1,16,12),p:[s*18,23,-4],r:[.5,0,s*.6],s:[5.6,12.4,5.6],c:f},{g:new T.SphereGeometry(1,16,12),p:[s*11.4,6,-15],s:[6.8,6.6,13],c:f},{g:new T.SphereGeometry(1,14,10),p:[s*11.4,6.4,-26],s:[4.8,4.8,2.2],c:l}]),{g:new T.ConeGeometry(5,9,4),p:[-5,30,-11],r:[0,.4,1.57],c:'#ef4358'},{g:new T.ConeGeometry(5,9,4),p:[5,30,-11],r:[0,.4,-1.57],c:'#ef4358'}],30,0,400)}
  // 공, 오리, 로켓, 컵케이크 대신 쌓기 나무와 크레파스
  for(const [a,b] of[['#ef4358','#fff6e4'],['#2f8df0','#ffd24a']])stand([...Array(8)].map((_,i)=>({g:new T.SphereGeometry(15,5,22,i/8*6.2832,6.2832/8),p:[0,15,0],r:[.5,0,.3],c:i%2?b:a})),16);
  stand([{g:new T.SphereGeometry(1,22,16),p:[0,10,3],s:[13,10,16],c:'#ffd02e'},{g:new T.SphereGeometry(9,20,16),p:[0,24,-8],c:'#ffd02e'},{g:new T.SphereGeometry(1,14,10),p:[0,22.4,-17.4],s:[4,1.5,4.4],c:'#ff8a1e'},{g:new T.ConeGeometry(4.6,9,10),p:[0,15,18],r:[.9,0,0],c:'#ffd02e'},...[-1,1].flatMap(s=>[{g:new T.SphereGeometry(1.5,10,8),p:[s*4.6,27,-15],c:'#181a22'},{g:new T.SphereGeometry(1,12,10),p:[s*12,11,4],r:[0,s*.2,0],s:[2.4,6,9],c:'#f4bb14'}])],18);
  stand([{g:new T.CylinderGeometry(9,9,40,24),p:[0,30,0],c:'#f7f4ec'},{g:new T.SphereGeometry(9,24,14,0,6.2832,0,1.57),p:[0,50,0],s:[1,2.2,1],c:'#ef4358'},{g:new T.CylinderGeometry(9.1,9.1,4,24),p:[0,16,0],c:'#ef4358'},{g:new T.TorusGeometry(4,1,8,22),p:[0,40,-8.6],c:'#ffc03a'},{g:new T.CircleGeometry(4,20),p:[0,40,-9.1],r:[0,Math.PI,0],c:'#7fd0f0',e:.6},...[0,1,2,3].map(i=>({g:new T.BoxGeometry(1.4,20,13),p:[Math.sin(i*1.5708)*12,12,Math.cos(i*1.5708)*12],r:[0,i*1.5708,0],c:'#3f8ff0'}))],20);
  {const L=[];for(let i=0;i<26;i++){const p=spot(9,40);if(!p)continue;const n=1+(r()*4|0);let ry=r()*6;for(let j=0;j<n;j++)L.push([p[0]+(r()-.5)*3,base+5.6+j*11.2,p[1]+(r()-.5)*3,ry+=.4*(r()-.5)+.2,11,r()*4|0])}
    const lt='가나다라마캥푸ABC123★♥♪';['#ef4f5a','#ffc03a','#3f8ff0','#4cbf74'].forEach((k,i)=>{const t=canvasTex2(256,256,x=>{x.fillStyle='#f8e8c8';x.fillRect(0,0,256,256);x.strokeStyle=k;x.lineWidth=26;x.strokeRect(13,13,230,230);x.fillStyle=k;x.font='800 150px "IBM Plex Sans KR",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(lt[(i*5+3)%lt.length],128,138)}),m=mat(`varying vec2 vU;varying vec3 vN,vW;void main(){vU=uv;vec4 p=instanceMatrix*vec4(position,1.);vW=p.xyz;vN=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`,`uniform sampler2D m;varying vec2 vU;varying vec3 vN,vW;void main(){vec3 V=normalize(uCam-vW);gl_FragColor=vec4(fog(pbr(texture2D(m,vU).rgb,normalize(vN),V,.5,.04,shadow(vW)),vW),1.);}`,{u:{m:val(t)}});inst1(new T.BoxGeometry(1,1,1),m,L.filter(l=>l[5]===i).map(l=>l.slice(0,5)),[LS])})}
  {const L=[[],[],[],[]];for(let i=0;i<44;i++){const p=spot(8,30);if(p)L[i%4].push([p[0],base+1.7,p[1],r()*6,1,0])}['#ef4358','#2f8df0','#35b56a','#8b5cf0'].forEach((k,i)=>inst1(merge([{g:new T.CylinderGeometry(1.7,1.7,14,14).rotateX(1.57),c:k},{g:new T.CylinderGeometry(1.74,1.74,9,14).rotateX(1.57),p:[0,0,1],c:'#fff6e4'},{g:new T.CylinderGeometry(1.76,1.76,6,14).rotateX(1.57),p:[0,0,1],c:k},{g:new T.ConeGeometry(1.4,3.4,14).rotateX(-1.57),p:[0,0,-8.6],c:k}]),solid,L[i],[LS]))}
  // 벽 쪽 가구: 책장과 문, 액자
  {const P=[],w='#c48a55';P.push(box(150,200,4,0,100,2,'#9a6638'),box(5,200,40,-75,100,20,w),box(5,200,40,75,100,20,w));for(let i=0;i<=4;i++)P.push(box(150,4.6,40,0,i*49+2,20,w));for(let j=0;j<4;j++){let x=-70;while(x<66){const b=5+r()*7,h=26+r()*15;if(r()<.12){x+=9;continue}P.push(box(b-.5,h,28,x+b/2,j*49+4+h/2,19,hue(r(),.5,.35+r()*.3)));x+=b}}const m=G(merge(P));m.position.set(R0+1,base,mz-60);m.rotation.y=Math.PI/2}
  {const m=G(merge([box(120,236,5,0,118,2,'#fbf7ee'),box(104,226,4,0,113,5,'#e9cfa4'),...[0,1].flatMap(i=>[-1,1].map(s=>box(38,78,2,s*24,58+i*104,7.4,'#dcbc8a'))),{g:new T.SphereGeometry(5,16,12),p:[42,108,13],c:'#f0c040'}]));m.position.set(mx+120,base,Z1-1);m.rotation.y=Math.PI}
  {const f=(x,z,ry,t)=>{const m=add(new T.PlaneGeometry(84,60),mat(RV,`uniform sampler2D m;`+RF+`void main(){gl_FragColor=vec4(fog(texture2D(m,vU).rgb*(uAmb*.7+.35),vW),1.);}`,{u:{m:val(t)},side:T.DoubleSide}),-5);m.position.set(x,base+205,z);m.rotation.y=ry;const q=G(merge([box(92,68,3,0,0,-2,'#8a5a30')]));q.position.copy(m.position);q.rotation.y=ry};const pic=(b,g)=>canvasTex2(512,366,(x,w,h)=>{x.fillStyle=b;x.fillRect(0,0,w,h);g(x,w,h)});
    f(R1-3,mz-80,-Math.PI/2,pic('#bfe6f5',(x,w,h)=>{x.fillStyle='#6cc070';x.fillRect(0,270,w,100);x.fillStyle='#ffce3a';x.beginPath();x.arc(420,80,46,0,7);x.fill();x.fillStyle='#e23b4e';x.fillRect(120,200,220,70);x.fillRect(170,150,110,60);x.fillStyle='#222';for(const c of[170,290]){x.beginPath();x.arc(c,275,30,0,7);x.fill()}x.font='700 40px "IBM Plex Sans KR",sans-serif';x.fillText('내 차',30,60)}));
    f(R1-3,mz+60,-Math.PI/2,pic('#fff1d6',(x,w,h)=>{x.fillStyle='#f2a14e';x.beginPath();x.arc(256,200,96,0,7);x.fill();for(const s of[-1,1]){x.beginPath();x.moveTo(256+s*90,170);x.lineTo(256+s*84,70);x.lineTo(256+s*20,120);x.fill()}x.fillStyle='#222';for(const s of[-1,1]){x.beginPath();x.arc(256+s*36,190,12,0,7);x.fill()}x.font='700 40px "IBM Plex Sans KR",sans-serif';x.fillText('나비 (화남)',30,340)}))}
  // 빛 속에 떠다니는 먼지
  ticks.push(t=>{for(let i=0;i<60;i++){const a=h1(i)*180-90,b=h1(i*3)*60+2,d=((h1(i*7)*160-t*2-0)%160+160)%160;at(me.s+d-10,a*.6,b*.5+Math.sin(t*.5+i)*2,tv);addG(tv.x,Math.max(tv.y,base+2),tv.z,0,.5,.42,.28,.28,.28,0)}})}

/* ---------- 고장 난 게임 세상 ---------- */
let pxK=0,pxZ=0;const mirQ=[];
function glitchW(X){X.cutM=ZM.wire;const {c,add,r,o3,ticks,far,bx0,bx1,bz0,bz1,mx,mz,v}=X,fy=minY-70;loadTM.uniforms.uLap.value=LAP;const zoneAt=(k,s)=>feat.zones.find(z=>z.k===k&&s>=z.a&&s<z.b);
  const un=add(new T.PlaneGeometry(7000,7000).rotateX(-Math.PI/2),underM,-7);un.position.set(mx,fy,mz);
  // 늦게 뜨는 길
  {const L=[],A=[],q=new T.Object3D;for(const z of feat.zones.filter(z=>z.k==='load')){const n=Math.round((z.b-z.a)/6),d=(z.b-z.a)/n;for(let i=0;i<n;i++){const s=z.a+(i+.5)*d,o=o3(s),w=(o.w*2+1.2)/4;for(let j=0;j<4;j++){at(s,(j-1.5)*w,-.5,q.position);frameQ(o,q.quaternion);q.scale.set(w-.12,1,d+.12);q.updateMatrix();L.push(q.matrix.clone());A.push(s,r(),r()*2-1,w)}}}
    if(L.length){const g=new T.BoxGeometry(1,1,1),m=new T.InstancedMesh(g,loadTM,L.length);g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(A),4));L.forEach((M,i)=>m.setMatrixAt(i,M));m.frustumCulled=false;world.add(tag(m,LR));ticks.push(()=>GU.uMeS.value=lapS(me.s));
      for(const z of feat.zones.filter(z=>z.k==='load'))for(const sd of[-1,1])add(ribbon(z.a,z.b,s=>{const w=HWs(s);return[[sd*(w+.3),.12,0],[sd*(w+.75),.12,.5]]}),dotM,3)}}
  // 만들다 만 배경: 텍스처도 안 입힌 회색 상자들. 길에서 멀찍이, 조금만
  {const M=[],K=[],q=new T.Object3D,cc=new T.Color,B=(x,y,z,w,h,d,k,ry=0)=>{q.position.set(x,y,z);q.rotation.set(0,ry,0);q.scale.set(w,h,d);q.updateMatrix();M.push(q.matrix.clone());cc.set(k);K.push(cc.r,cc.g,cc.b)},W='#dfe5f0',O='#ff8a2a',occ=[];
    for(let i=0;i<900&&occ.length<54;i++){const x=lerp(bx0-240,bx1+240,r()),z=lerp(bz0-240,bz1+240,r()),R=14+r()*22;if(far(x,z)<R*1.5+22||occ.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+R+30))continue;occ.push([x,z,R]);const ry=Math.round(r()*4)*.785,k=r();
      if(k<.4){const h=60+r()*90;B(x,fy+h/2,z,R,h,R,W,ry);if(r()<.4)B(x,fy+h+R*.2,z,R*1.3,R*.4,R*1.3,O,ry)}else if(k<.65){const h=64+r()*46;for(const s of[-1,1])B(x+Math.cos(ry)*s*R*.8,fy+h/2,z-Math.sin(ry)*s*R*.8,R*.4,h,R*.5,W,ry);B(x,fy+h+R*.2,z,R*2,R*.4,R*.5,W,ry)}else if(k<.85)for(let j=0;j<5;j++)B(x+Math.cos(ry)*(j-2)*R*.42,fy+22+j*9,z-Math.sin(ry)*(j-2)*R*.42,R*.42,44+j*18,R*.9,W,ry);else{B(x,fy+90+r()*40,z,R*.8,R*.8,R*.8,O,ry)}}
    const g=new T.BoxGeometry(1,1,1),m=new T.InstancedMesh(g,voxM,M.length);g.setAttribute('cl',new T.InstancedBufferAttribute(new Float32Array(K),3));M.forEach((e,i)=>m.setMatrixAt(i,e));m.frustumCulled=false;world.add(tag(m,LR))}
  // 오류 창은 멀리 몇 개만
  for(let i=0,n=0;i<60&&n<5;i++){const s=r()*LAP,o=o3(s),sd=r()<.5?-1:1,w=26;at(s,sd*(o.w+44),24,v);if(far(v.x,v.z)<30)continue;n++;const p=add(new T.PlaneGeometry(w,w*.75),winM(winT[n%winT.length]),2);p.position.copy(v);p.rotation.y=-o.h-sd*.7}
  // 맵 밖 안내판
  for(const cn of feat.cans)if(cn.kind==='fall'){const u=.36,s=lerp(cn.a,cn.b,u+.07),t=canvasTex2(1024,512,(x,w,h)=>{x.fillStyle='#10131c';x.fillRect(0,0,w,h);x.strokeStyle='#ffd23c';x.lineWidth=16;x.strokeRect(20,20,w-40,h-40);x.fillStyle='#ffd23c';x.textAlign='center';x.font='800 130px "IBM Plex Sans KR",sans-serif';x.fillText('맵 밖입니다',w/2,215);x.fillStyle='#fff';x.font='600 70px "IBM Plex Sans KR",sans-serif';x.fillText('여기까지 만들었어요',w/2,350);x.font='500 44px "IBM Plex Sans KR",sans-serif';x.fillText('개발자 드림',w/2,430)}),m=winM(t),p=X.put(new T.PlaneGeometry(64,32),m,s,0,canY(cn,.4)+13);p.renderOrder=2}
  // 가짜 벽과 진짜 벽: 글자는 다가가야 다르다
  for(const h of feat.haz)if(h.kind==='err'){ticks.push(()=>{if(h.m)h.m.uniforms.uF.value=h.off?1:0})}
  // 지름길
  {const rl=(p,e,sd)=>ribbon(p,e,s=>{const w=HWs(s);return[[sd*(w+.3),0],[sd*(w+.3),.9],[sd*(w+.6),.9],[sd*(w+.6),-1]]});rl.m=railGM;cutMesh(add,()=>X.cutM,X.sl,rl,edgeM);
    for(const q of feat.brs)inBR(q,()=>{const s=q.sA+3,o=o3(s);if(q.o.fake){const m=fakeM.clone();m.uniforms=Object.assign({},U,{uT:val(0)});const p=new T.Mesh(new T.PlaneGeometry(q.w*2+3.4,8.4),m);at(s,0,4,p.position);frameQ(o,p.quaternion);p.renderOrder=3;p.frustumCulled=false;world.add(p);ticks.push(()=>{const d=lapS(s)-lapS(me.s);m.uniforms.uT.value=me.br===q&&d<26?ss(26,4,d):0})}else cutSign(q,'#ff8a2a')})}
  // 버그 조각
  {const g=new T.OctahedronGeometry(1.25),q=[];for(const b of feat.bugs){const m=new T.Mesh(g,goldM.clone());m.material.uniforms=Object.assign({},U,{uK:val(b.s*.01)});m.frustumCulled=false;world.add(m);q.push([m,b])}ticks.push(t=>{for(const [m,b] of q){const on=b.lap!==me.lap||mode!=='race',d=Math.abs(lapS(b.s-me.s+LAP/2)-LAP/2);m.visible=on&&d<330;if(!m.visible)continue;at_(b,bugX(b,mode==='race'?lapOf(me.s+(b.s<lapS(me.s)?LAP-lapS(me.s)+b.s:b.s-lapS(me.s))):0),1.7+.3*Math.sin(t*4+b.s),m.position);m.rotation.set(t*2,t*3,0);const j=h1(Math.floor(t*9)+b.s);m.scale.setScalar(j>.85?1.5:1)}})}
  // 구간 효과: 픽셀, 뼈대 화면
  const K=['uZen','uMid','uHor','uFog','uFogSun','uCloud','uSunC'],A=K.map(k=>U[k].value.clone()),D=['#000403','#00140c','#003a20','#000a06','#00160c','#001a0e','#003018'].map(x=>C(x));let w=0,pz=0;
  ticks.push((t,dt)=>{const s=lapS(me.s),wi=zoneAt('wire',s)?1:0,f=feat.zones.find(z=>z.k==='wire'&&z.a>s&&z.a-s<30);w=damp(w,wi||(f?1:0),7,dt||.016);if(Math.abs(w-GU.uWire.value)>.002){GU.uWire.value=w;K.forEach((k,i)=>U[k].value.lerpColors(A[i],D[i],w))}pz=damp(pz,zoneAt('pix',s)?1:0,9,dt||.016);pxZ=pz;
    pxK=Math.max(0,pxK-(dt||.016)*2.2);
    const mz=mode==='race'&&zoneAt('mir',s);if(mz&&mirQ.length!==2){mirQ.length=0;for(let i=0;i<2;i++){const car=raceCar(PAINT[save.color][1],ki);dress(car,eqNow());scene.add(car);mirQ.push({car,H:[]})}}
    mirQ.forEach((q,i)=>{if(!mz){q.car.visible=false;return}const e=ss(mz.a,mz.a+40,s)*ss(mz.b,mz.b-30,s);q.H.push(me.x);if(q.H.length>26)q.H.shift();const o={car:q.car,s:me.s+(i?27:13)*e+.01,x:i?q.H[0]*.9:-me.x,h:me.h,v:me.v,vy:me.vy,air:me.air,yaw:i?0:-(me.yaw||0),st:i?0:-me.st,roll:0};if(e>.05){place(o);const j=h1(Math.floor(t*11)+i*7);if(j>.88)q.car.position.x+=(j-.94)*14}else q.car.visible=false})});
  X.off=()=>{}}
const at_=(b,x,y,v)=>inBR(b.br,()=>at(b.s,x,y,v));
const bugX=(b,lp)=>b.br?b.x0:(h1(b.s*.37+lp*5.1+xSeed*.013)-.5)*1.45*(b.w||10);
function mapOff(){pxK=pxZ=0;GU.uWire.value=0;mirQ.forEach(q=>{scene.remove(q.car);q.car.userData.p.dispose()});mirQ.length=0}

/* ---------- 아름드리 숲: 거대한 나무를 감고 오르는 길 ---------- */
// 길 가장자리 선: 울타리가 거의 없어서 어느 재질에서나 끝이 또렷하게 보이게 한다
const TREDGE=`float ed=smoothstep(.2,.1,abs(ax-hw+.45));al=mix(al,vec3(.98,.95,.62),ed*.85);em+=vec3(.5,.52,.16)*ed*.55;`;
const WM={
 // 이끼 낀 흙길
 moss:road2('',`vec4 a=texture2D(uSnowT,vec2(x,s)*.09),b=texture2D(uRockT,vec2(x,s)*.16);float n=texture2D(uNoise,vec2(x,s*.5)*.035).r,ax=abs(x),wb=(texture2D(uNoise,vec2(s*.005,.6)).r-.5)*4.,tr=smoothstep(3.1,1.3,abs(abs(x-wb)-2.3));
al=mix(vec3(.16,.29,.08),vec3(.42,.55,.18),a.b)*(.7+.65*n);al=mix(al,vec3(.4,.27,.14)*(.5+.8*b.b),clamp(tr*.9+smoothstep(.58,.75,n)*.4-smoothstep(hw-2.6,hw-.4,ax),0.,1.));nm=(a.rg-.5)*1.5+(b.rg-.5)*1.3;ro=.92;
vec2 g=vec2(x,s)/1.9,id=floor(g),f=fract(g)-.5-(vec2(h21(id),h21(id+3.))-.5)*.6;float fl=step(.84,h21(id+9.))*smoothstep(.13,.08,length(f))*(1.-tr);al=mix(al,h21(id+1.)>.5?vec3(1.,.9,.6):vec3(1.,.72,.84),fl*fd);`+TREDGE),
 // 굵은 가지: 결이 길을 따라 흐르고 가장자리로 이끼가 덮인다
 bark:road2('',`vec4 a=texture2D(uRockT,vec2(x*.17,s*.016)),b=texture2D(uRockT,vec2(x*.5,s*.05)),m=texture2D(uSnowT,vec2(x,s)*.08);float ax=abs(x),n=texture2D(uNoise,vec2(x*.5,s*.3)*.05).r;
al=mix(vec3(.25,.14,.06),vec3(.66,.43,.2),smoothstep(.25,.75,a.b))*(.6+.65*b.b);vec2 g=vec2(x/5.5,s/19.),id=floor(g),f=(fract(g)-.5-(vec2(h21(id),h21(id+3.))-.5)*.4)*vec2(5.5,11.);float k=length(f),kn=step(.62,h21(id+7.))*smoothstep(1.5,1.1,k);al=mix(al,mix(vec3(.2,.1,.04),vec3(.55,.33,.14),.5+.5*sin(k*13.)),kn);
float mo=smoothstep(hw-2.3,hw-.3,ax+(n-.5)*3.4);al=mix(al,vec3(.16,.36,.07)*(.6+.9*m.b),mo*.92);nm=vec2((a.r-.5)*1.9+(b.r-.5)+x/hw*.45,(a.g-.5)*.5);ro=.8;`+TREDGE),
 // 나무 막대기를 엮은 길: 가로로 누운 통나무와 덩굴 밧줄
 stick:road2('',`float ax=abs(x),q=s/1.3,p=floor(q),f=fract(q),r=h21(vec2(p,3.7));vec4 t=texture2D(uRockT,vec2(x*.05+r*9.,s*.3)),m=texture2D(uSnowT,vec2(x,s)*.07);float g=smoothstep(0.,.13,f)*smoothstep(1.,.87,f),n=texture2D(uNoise,vec2(x,s)*.02).r;
al=mix(vec3(.45,.27,.11),vec3(.86,.64,.28),r)*(.5+.75*t.b)*(.22+.78*g);nm=vec2((t.r-.5)*.6,(.5-f)*1.5*fd+(t.g-.5)*.5);ro=.62;
float rp=smoothstep(.42,.28,abs(ax-hw*.6)),br=.5+.5*sin(s*4.4+sign(ax-hw*.6)*abs(ax-hw*.6)*9.);al=mix(al,mix(vec3(.1,.26,.05),vec3(.34,.56,.14),br),rp);nm+=vec2(0.,(br-.5)*.8)*rp;
al=mix(al,vec3(.15,.34,.07)*(.6+.9*m.b),smoothstep(.56,.74,n+.25*smoothstep(hw-2.4,hw,ax))*.8);`+TREDGE),
 // 커다란 잎: 가운데 잎맥과 비스듬한 곁맥, 빛이 비쳐 환하다
 leaf:road2('',`float ax=abs(x),v=(s-ax*1.3)/6.2,f=fract(v)-.5,af=abs(f);vec4 t=texture2D(uSnowT,vec2(x,s)*.07);float ve=smoothstep(.05,.012,.5-af),mid=smoothstep(.62,.36,ax*(1.+.1*sin(s*.4)));
al=mix(vec3(.2,.42,.1),vec3(.5,.7,.22),t.b*.6+.45*smoothstep(.5,.1,af))*(.86+.28*texture2D(uNoise,vec2(x,s)*.018).r);al=mix(al,vec3(.82,.92,.55),max(ve*.55,mid*.85));nm=vec2(sign(x)*1.1,-1.)*f*.75+(t.rg-.5)*.5;nm.x-=sign(x)*smoothstep(.9,.4,ax)*mid*.5;ro=.4;em+=al*vec3(.5,.55,.25)*.14;`+TREDGE)};
WM.all=Object.values(WM);
// 껍질: 나무 기둥, 가지의 아랫면. uv가 아니라 모양에 붙은 좌표(aB: 둘레 m, 높이 m)를 쓴다
const BKV=`attribute vec2 aB;varying vec2 vB;varying vec3 vN,vW;varying float vR;void main(){vec4 p=vec4(position,1.);vec3 n=normal;vB=aB;vR=0.;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));vB=aB*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));vR=instanceMatrix[3].x*.37+instanceMatrix[3].z*.11;
#endif
p=modelMatrix*p;vW=p.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*p;}`;
const trunkM=mat(BKV,`uniform float uHo;varying vec2 vB;varying vec3 vN,vW;varying float vR;void main(){vec3 d=uCam-vW;float D=length(d),fd=exp(-D*.012);vec3 V=d/D,N=normalize(vN);if(dot(N,V)<0.)N=-N;
vec2 q=vB+vec2(vB.y*.16+vR,0.);vec4 a=texture2D(uRockT,q*vec2(.038,.0045)),b=texture2D(uRockT,q*vec2(.12,.02)),m=texture2D(uSnowT,vW.xz*.03+vW.y*.041);float n=texture2D(uNoise,vec2(q.x*.006,vW.y*.008)).r;
vec3 T1=normalize(cross(vec3(0.,1.,0.),N)+1e-4);N=normalize(N+T1*((a.r-.5)*2.6+(b.r-.5)*1.3*fd)+vec3(0.,(a.g-.5)*.9,0.));float cr=smoothstep(.2,.7,a.b);
vec3 al=mix(vec3(.2,.125,.07),vec3(.74,.55,.33),cr)*(.55+.7*b.b);float mo=smoothstep(.62,.9,n*.95+.3*m.b+.12*cr+.2*N.y);al=mix(al,mix(vec3(.2,.34,.09),vec3(.52,.66,.24),m.b),mo*.8);
float sh=shadow(vW);vec3 c=pbr(al,N,V,.85,.04,sh)+al*uMid*.16;
// 나무 구멍: 안쪽에 따뜻한 불빛이 켜져 있다
if(uHo>.5){vec2 g=vB/vec2(34.,31.)+vec2(0.,.37*floor(vB.x/34.)),id=floor(g);vec2 f=(fract(g)-.5-(vec2(h21(id+1.),h21(id+5.))-.5)*.35)*vec2(34.,31.);float e=length(f/vec2(3.4,5.2+step(0.,-f.y)*-1.2));if(h21(id+11.)>.52){float in_=smoothstep(1.,.93,e);vec3 lit=mix(vec3(.1,.045,.02),vec3(2.1,1.15,.34),smoothstep(1.05,.1,length((f+vec2(0.,1.2))/vec2(3.,4.))));c=mix(c,c*.35,smoothstep(1.32,1.,e)*(1.-in_)*.8);c=mix(c,lit,in_);c+=vec3(.9,.45,.12)*smoothstep(2.4,1.,e)*(1.-in_)*.22;}}
gl_FragColor=vec4(fog(c,vW),1.);}`,{u:{uHo:val(0)},side:T.DoubleSide});
// 길이 드나드는 자리(uHl: 가운데와 반지름)는 껍질을 뚫는다
const trunkH=trunkM.clone();trunkH.fragmentShader=trunkH.fragmentShader.replace('uniform float uHo;','uniform float uHo;uniform vec4 uHl[16];').replace('{vec3 d=uCam-vW;','{for(int i=0;i<16;i++)if(distance(vW,uHl[i].xyz)<uHl[i].w)discard;vec3 d=uCam-vW;');trunkH.uniforms=Object.assign({},U,{uHo:val(1),uHl:val([])});
// 나무 속 터널: 결이 보이는 벽과 벽에 돋은 빛나는 버섯
const hollowM=mat(RV,RF+`void main(){vec3 V=normalize(uCam-vW);float D=length(uCam-vW);vec4 a=texture2D(uRockT,vU*vec2(1.6,.012)),b=texture2D(uRockT,vU*vec2(5.,.06));vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;N=normalize(N+(a.rgb-.5)*1.5+(b.rgb-.5)*.7);float h=max(0.,1.-abs(vU.x-.5)*2.);
vec3 al=mix(vec3(.2,.1,.045),vec3(.6,.37,.17),a.b)*(.6+.6*b.b);vec3 c=al*(vec3(1.05,.8,.45)*(.34+.3*max(N.y,0.))+uAmb*.2);vec2 g=vec2(vU.x*13.,vU.y/4.6),id=floor(g),f=(fract(g)-.5-(vec2(h21(id),h21(id+4.))-.5)*.5)*vec2(3.4,4.6);float r=length(f),k=step(.66,h21(id+8.)),pu=.75+.25*sin(uTime*1.7+h21(id)*9.);
vec3 gc=h21(id+2.)>.45?vec3(.35,1.9,.85):vec3(1.9,1.25,.35);c=mix(c,gc*pu,smoothstep(.42,.34,r)*k);c+=gc*.16*pu*k*smoothstep(2.1,.3,r);gl_FragColor=vec4(mix(c,vec3(.42,.5,.22),1.-exp(-D*.0035)),1.);}`,{side:T.DoubleSide});
// 잎: 바람에 살짝 흔들리고, 해를 등지면 노랗게 비친다. aT는 잎자루(0)에서 끝(1)
const LFV=`attribute vec3 color;attribute float aT;varying vec3 vC,vN,vW;varying float vT;void main(){vT=aT;vC=color;vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;float h=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071);vC*=.82+.36*h;
#endif
p=modelMatrix*p;float w=aT*.22*length(p.xyz-uCam)*.0+aT*.16;p.xyz+=vec3(sin(uTime*1.3+p.x*.21+p.y*.17),.6*sin(uTime*1.7+p.z*.23),cos(uTime*1.1+p.z*.19))*w;vW=p.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*p;}`;
const leafM=mat('uniform float uTime;uniform vec3 uCam;'+LFV,`varying vec3 vC,vN,vW;varying float vT;void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nl=dot(N,uL),sh=shadow(vW);vec3 c=vC*(uAmb*(.6+.3*N.y)+uKey*(max(nl,0.)*.72+max(-nl,0.)*vec3(.62,.6,.16))*(.35+.65*sh))*(.72+.4*vT)+uKey*pow(max(dot(N,normalize(uL+V)),0.),24.)*.12*sh;gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
// 숲 바닥, 멀리 겹겹이 선 줄기, 빛줄기
const mossF=mat(RV,RF+`void main(){vec3 d=uCam-vW;float D=length(d),fd=exp(-D*.01);vec3 V=d/D;vec4 a=texture2D(uSnowT,vW.xz*.021),b=texture2D(uSnowT,vW.xz*.11),r=texture2D(uRockT,vW.xz*.05);float n=texture2D(uNoise,vW.xz*.0045).r;vec3 N=normalize(vec3((a.r-.5)*1.3+(b.r-.5)*fd,1.,(a.g-.5)*1.3+(b.g-.5)*fd));
vec3 al=mix(vec3(.12,.24,.07),vec3(.38,.53,.17),a.b*.6+b.b*.4)*(.65+.7*n);al=mix(al,vec3(.27,.17,.08)*(.5+.8*r.b),smoothstep(.55,.7,n)*.7);vec2 g=vW.xz/3.1,id=floor(g),f=fract(g)-.5-(vec2(h21(id),h21(id+3.))-.5)*.6;al=mix(al,h21(id+1.)>.6?vec3(1.,.88,.55):h21(id+1.)>.3?vec3(.95,.97,1.):vec3(1.,.66,.8),step(.87,h21(id+9.))*smoothstep(.13,.08,length(f))*fd);
vec3 c=pbr(al,N,V,.95,.04,shadow(vW));gl_FragColor=vec4(fog(c,vW),1.);}`);
const stalkM=mat(RV,RF+`void main(){float y=vW.y,a=vU.x;vec3 c=uFog*.92;float top=1.;for(int i=0;i<4;i++){float fi=float(i),k=46.+fi*fi*17.,u=a*k+fi*3.7+sin(y*.006+fi)*.12,id=floor(u),h=h21(vec2(id,fi+2.)),f=abs(fract(u)-.5-(h-.5)*.3),w=(.13+.2*h)*(1.+.35*exp(-max(y+10.,0.)*.03)),m=smoothstep(w,w-.035,f);
float sd=fract(u)-.5-(h-.5)*.3;vec3 g=mix(vec3(.13,.36,.13),vec3(.42,.6,.16),h21(vec2(id,fi+9.)))*(.55+.45*smoothstep(-w,w,sd*-1.))*(.8+.4*texture2D(uNoise,vec2(u*.9,y*.004)).r);c=mix(c,mix(g*(uAmb*.6+uKey*.35),uFog,.72-.13*fi),m);}
float lf=texture2D(uNoise,vec2(a*9.,y*.0042)).r*.6+texture2D(uNoise,vec2(a*31.,y*.013)).r*.4;c=mix(c,mix(vec3(.16,.42,.12),vec3(.6,.8,.3),lf)*(uAmb*.5+uKey*.4),smoothstep(150.,330.,y+lf*190.-60.)*.6);c=mix(c,mix(uFog,uFogSun,pow(max(dot(normalize(vec3(-(uCam-vW).x,0.,-(uCam-vW).z)),uSun),0.),4.)),.34);if(y>120.+lf*130.)discard;c=mix(c,uFog,smoothstep(150.,245.,uCam.y));gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide});
const shaftM=mat(RV,RF+`void main(){float x=abs(vU.x-.5)*2.,n=texture2D(uNoise,vec2(vU.x*.7+uTime*.004,.3)).r;float a=smoothstep(1.,.1,x)*smoothstep(0.,.25,vU.y)*smoothstep(1.,.7,vU.y)*(.4+.9*n)*smoothstep(8.,70.,length(uCam-vW));gl_FragColor=vec4(vec3(1.,.95,.55)*a*.22,a);}`,Object.assign({side:T.DoubleSide,transparent:true},ADD));
// 잎 모양 하나: 끝이 뾰족하고 가운데가 접힌다
function leafG(parts){const P=[],K=[],E=[];for(const q of parts){const m=new T.Matrix4().compose(new V3(...q.p),new T.Quaternion().setFromEuler(new T.Euler(...q.r,'YXZ')),new V3(q.s*(q.w||1),q.s,q.s)),c=C(q.c),c2=C(q.c).lerp(C('#d8ec7a'),.35),v=new V3,A=[[0,0,0],[.24,.07,.3],[.29,.06,.66],[0,-.1,1.25]];
    const tri=(l,t)=>l.forEach(([i,sx])=>{const a=A[i];v.set(a[0]*sx,a[1],-a[2]).applyMatrix4(m);P.push(v.x,v.y,v.z);const k=i===3?c2:c;K.push(k.r,k.g,k.b);E.push(Math.min(1,a[2]))});
    for(const s of[1,-1]){tri([[0,1],[1,s],[2,s]]);tri([[0,1],[2,s],[3,1]])}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('aT',new T.Float32BufferAttribute(E,1));g.computeVertexNormals();return g}
// 길이 1, 반지름 1인 나무 기둥. 둘레에 굵은 골이 있고 아래가 퍼진다 (fl: 뿌리 퍼짐). R0는 반지름이거나 높이마다의 반지름을 주는 함수
function trunkG(R0,H,fl,n=44,m=16,seed=1,pw=1.6){const P=[],B=[],I=[],f=typeof R0==='function',Rb=f?R0(0):R0;for(let j=0;j<=m;j++){const v=Math.pow(j/m,pw),y=v*H,Ry=f?R0(y):R0;for(let i=0;i<=n;i++){const u=i/n,a=u*6.28318,k=1+(f?-.05+.05*(fb(u*2+seed*.37,y*.0016+seed*.21)-.5)*2:.075*(fb(u*2+seed*.37,v*.5+seed*.21)-.5)*2)+(f?.018:.03)*Math.cos(a*Math.round(5+seed%3)+v*3)+(fl-1)*Math.exp(-y/(f?16:H*.03))*(.55+.45*Math.cos(a*Math.round(6+seed%3)+seed)),r=Ry*k;P.push(Math.cos(a)*r,y,Math.sin(a)*r);B.push(u*6.28318*Rb,y)}}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;I.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aB',new T.Float32BufferAttribute(B,2));g.setIndex(I);g.computeVertexNormals();return g}
// 두 점을 잇는 가지들을 한 덩어리로
function limbs(L){const P=[],B=[],I=[],d=new V3,u=new V3,w=new V3,N=7;for(const [a,b,r0,r1] of L){d.copy(b).sub(a);const l=d.length();d.divideScalar(l);u.set(0,1,0);if(Math.abs(d.y)>.9)u.set(1,0,0);w.copy(d).cross(u).normalize();u.copy(w).cross(d);const o=P.length/3;for(let j=0;j<2;j++)for(let i=0;i<=N;i++){const t=i/N*6.28318,r=j?r1:r0,p=j?b:a,x=Math.cos(t)*r,y=Math.sin(t)*r;P.push(p.x+w.x*x+u.x*y,p.y+w.y*x+u.y*y,p.z+w.z*x+u.z*y);B.push(t*r0*2.4,j*l+o)}for(let i=0;i<N;i++){const q=o+i;I.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aB',new T.Float32BufferAttribute(B,2));g.setIndex(I);g.computeVertexNormals();return g}
// 나무 꼭대기 위로 펼쳐진 안개 바다. 가까이서는 옅어져서 뚫고 올라갈 때 부드럽다
const mistM=mat(RV,RF+`void main(){float n=texture2D(uNoise,vW.xz*.0011+uTime*.0016).r*.6+texture2D(uNoise,vW.xz*.0043-uTime*.0022).r*.4,l=texture2D(uSnowT,vW.xz*.006).b,d=length(vW.xz-uCam.xz),h=uCam.y-vW.y;float a=smoothstep(.18,.52,n+.18*smoothstep(150.,900.,d))*smoothstep(3.,46.,abs(h))*.94;
vec3 c=mix(mix(vec3(.36,.6,.24),vec3(.66,.82,.4),l),vec3(1.02,1.05,.93),smoothstep(.3,.75,n))*(h>0.?1.:.72);gl_FragColor=vec4(mix(c,uFog,smoothstep(300.,1500.,d)*.75),a);}`,{side:T.DoubleSide,transparent:true,depthWrite:false});
const narT=canvasTex2(256,256,x=>{x.fillStyle='#ffd23c';x.fillRect(0,0,256,256);x.strokeStyle='#3a2410';x.lineWidth=16;x.strokeRect(14,14,228,228);x.lineWidth=22;x.lineCap='round';x.lineJoin='round';for(const s of[-1,1]){x.beginPath();x.moveTo(128+s*74,210);x.lineTo(128+s*74,160);x.lineTo(128+s*30,104);x.lineTo(128+s*30,46);x.stroke()}});
function treeW(X){const {c,add,r,o3,put,ticks,base,far,bx0,bx1,bz0,bz1,mx,mz,v}=X,el=s=>trk.el[cl(Math.round((lapS(s)-S0)/DS),0,trk.n-1)]>.5,H=feat.gaps;
  const SG=c.lay.seg.map(g=>({a:g.s+S0,b:g.s+g.L+S0,m:g.o.m,o:g.o,t:g.t,sg:Math.sign(g.th),R:g.R})),top=Math.max(...trk.y);
  // 마지막 고리는 여러 바퀴를 돌지만 같은 자리라 한 바퀴만 그린다
  const ring=SG[SG.length-1],END=ring.a+6.28319*ring.R+30;ring.b=Math.min(ring.b,END);
  // 나무 세 그루의 가운데: 둥글게 감는 조각(tr)의 반지름 방향에서 구해 평균을 낸다
  const TK=[0,1,2].map(i=>{const L=SG.filter(g=>g.o.tr===i).map(g=>{const o=o3(g.a+Math.min(g.b-g.a,260)/2);return[o.x+Math.cos(o.h)*g.sg*g.R,o.z+Math.sin(o.h)*g.sg*g.R]});return{x:L.reduce((a,q)=>a+q[0],0)/L.length,z:L.reduce((a,q)=>a+q[1],0)/L.length}});
  const inT=(s,p=0)=>feat.tubes.some(t=>s>t.a-p&&s<t.b+p),N1=Math.min(trk.n-1,Math.round((END-S0)/DS));
  // 기둥의 굵기: 그 높이까지 지나온 길에 닿지 않는 가장 굵은 값. 위로 갈수록 가늘어진다
  const HB=8,NB=Math.ceil((top-base)/HB)+14;for(const t of TK){const C0=new Float32Array(NB).fill(1e9);for(let i=0;i<=N1;i++){const s=S0+i*DS;if(inT(s,24)||!trk.el[i]&&trk.y[i]-base<2)continue;const d=Math.hypot(trk.x[i]-t.x,trk.z[i]-t.z);if(d>150)continue;const k=(trk.y[i]-base)/HB;for(let j=Math.max(0,Math.floor(k-1.2));j<=Math.min(NB-1,k+1.6);j++)C0[j]=Math.min(C0[j],d-trk.w[i]*.93-2.6)}
    let m=92;for(let j=0;j<NB;j++)C0[j]=m=Math.min(m,C0[j]);t.r=y=>{let a=0;const k=(y-base)/HB;for(let q=0;q<10;q++)a+=C0[cl(Math.round(k+q),0,NB-1)];return a/10}}
  if(window.__dbg)window.__tk=TK.map(t=>({x:t.x,z:t.z,r:[0,40,80,160,240,320,400,480,560,640].map(y=>Math.round(t.r(base+y)))}));const near=s=>{const o=sample(s);let b=null,bd=1e9;for(const t of TK){const d=Math.hypot(o.x-t.x,o.z-t.z);if(d<bd){bd=d;b=t}}return[b,bd]};
  // 가까운 것만 그린다: 길을 따라 나눈 조각은 내 차에서 멀면 숨긴다
  const SEC=[],sec=(m,a,b,k=1)=>{const o=o3((a+b)/2);SEC.push({m,a,b,x:o.x,y:o.y,z:o.z,k});return m};
  ticks.push(()=>{const p=me.car.position,D=lvl?400:260;for(const q of SEC){const d=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z);q.m.visible=d<D*q.k||me.s>q.a-D*1.3&&me.s<q.b+60}});
  const cut2=(a,b,h,f,L=190)=>{for(const [p,q] of cuts(a,Math.min(b,END),h)){const n=Math.max(1,Math.round((q-p)/L));for(let i=0;i<n;i++)f(p+(q-p)*i/n,p+(q-p)*(i+1)/n,p,q)}};
  // 높이까지 나눠 담는 잎과 장식
  const instY=(g,m,L,l,far=1,lo=0)=>{const by={};for(const q of L)(by[Math.floor(q[1]/110)]=by[Math.floor(q[1]/110)]||[]).push(q);for(const k in by){const n=chunks.length;inst(g,m,by[k],l);for(let i=n;i<chunks.length;i++){chunks[i].y=by[k].reduce((a,q)=>a+q[1],0)/by[k].length;chunks[i].k=far;if(lo)chunks[i].lo=i%5<2}}};
  // 길과 날아가는 길에서 떨어진 3차원 거리 (rr만큼 큰 물건을 놓아도 되는지)
  const PT={},PK=(x,y,z)=>x+','+y+','+z;for(let i=0;i<=N1;i+=4){const s=S0+i*DS,cn=feat.cans.find(q=>s>q.a&&s<q.b),q=[trk.x[i],trk.y[i]+(cn?canY(cn,(s-cn.a)/(cn.b-cn.a)):0),trk.z[i],trk.w[i]+(cn?6:0)],k=PK(Math.floor(q[0]/60),Math.floor(q[1]/60),Math.floor(q[2]/60));(PT[k]=PT[k]||[]).push(q)}
  const free=(x,y,z,rr)=>{const a=Math.floor(x/60),b=Math.floor(y/60),e=Math.floor(z/60);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++)for(const p of PT[PK(a+i,b+j,e+k)]||[])if(Math.hypot(p[0]-x,p[2]-z)-p[3]-rr<3&&y+rr>p[1]-3&&y-rr<p[1]+11)return false;return true};
  const many=(g,m,L,...l)=>{if(!L.length)return;const M=new T.InstancedMesh(g,m,L.length),q=new T.Object3D;L.forEach((e,i)=>{q.position.set(e[0],e[1],e[2]);q.rotation.set(e[7]||0,e[3],e[8]||0,'YXZ');q.scale.set(e[4],e[5]??e[4],e[6]??e[4]);q.updateMatrix();M.setMatrixAt(i,q.matrix)});M.frustumCulled=false;world.add(tag(M,...l));return M};
  // 바닥, 먼 숲, 안개 바다
  const SEA=base+300,low=[],fl=add(new T.PlaneGeometry(5200,5200).rotateX(-Math.PI/2),mossF,-7);fl.position.set(mx,base-.35,mz);
  const wall=add(new T.CylinderGeometry(980,980,620,90,1,true),stalkM,-9);wall.position.set(mx,base+290,mz);
  const mist=add(new T.PlaneGeometry(4400,4400).rotateX(-Math.PI/2),mistM,4);mist.position.set(mx,SEA,mz);ticks.push(()=>{const y=me.car.position.y;for(const m of low)m.visible=y<base+250;wall.visible=y<base+255});
  // 노면, 아랫면, 길 가장자리
  const sl=q=>{const m=slabM.clone();m.uniforms=Object.assign({},U,{uC:val(C(q)),uB:val(0)});return m},sW=sl('#5f3c1f'),sL=sl('#3f8a2a'),sG=sl('#4a5a26'),opens=feat.opens;
  for(const k of SG){const lf=k.m==='leaf',t=lf?1:k.m==='bark'?3.1:1.9;cut2(k.a,k.b,H,(a,b)=>{sec(add(ribbon(a,b,s=>{const w=HWs(s)+.6;return[[-w,0],[-w*.5,0],[0,0],[w*.5,0],[w,0]]},1),WM[k.m],-5,LR),a,b);
    sec(add(ribbon(a,b,s=>{const w=HWs(s)+.62;return lf?[[w,0],[w*.96,-.35],[0,-t],[-w*.96,-.35],[-w,0]]:[[w,0],[w*.93,-t*.5],[w*.6,-t*.95],[0,-t*1.15],[-w*.6,-t*.95],[-w*.93,-t*.5],[-w,0]]},0,4),lf?sL:k.m==='moss'?sG:sW,0,LS),a,b)})}
  // 벽이 있는 쪽: 기둥에 붙은 곳은 기둥까지 이어지는 턱, 나머지는 낮은 이끼 둔덕. 바깥쪽에는 난간이 없다
  for(const sd of[1,-1])for(const [p,q] of cuts(S0,END,H.concat(opens.filter(o=>!o.sd||o.sd===sd),feat.tubes))){const pc=[];let a=p;const gap=s=>{const [t,d]=near(s);return d-HWs(s)-t.r(sample(s).y)},typ=s=>{const g=SG.find(g=>s>=g.a&&s<g.b);return !el(s)?0:g&&g.sg===sd&&gap(s)<28?2:1};for(let s=p;s<q;s+=10){const e=Math.min(q,s+10);if(e>=q||typ(e+.01)!==typ(a+.01)||e-a>=190){pc.push([a,e,typ((a+e)/2)]);a=e}}
    for(const [a,b,k] of pc)sec(add(ribbon(a,b,s=>{const w=HWs(s),n=fb(s*.011+sd*.2,.4),m=fb(s*.045,.7+sd*.1),e=Math.min(1,Math.min(s-p,q-s)/7+.12);
      if(k===2){const g=Math.max(2,gap(s)/.84+2.5);return[[sd*(w+.35),-.25,0],[sd*(w+.75),(.75+.35*m)*e,1],[sd*(w+1.6),(1.1+.5*n)*e,2],[sd*(w+g*.5),(1.5+.6*m)*e,4],[sd*(w+g),2.3+n,8]]}
      if(k===1)return[[sd*(w+.35),-.25,0],[sd*(w+.7),(.8+.3*m)*e,1],[sd*(w+1.25),(.95+.3*m)*e,1.8],[sd*(w+1.9),(.5+.3*n)*e,2.8],[sd*(w+2.1),-1.2,4.6]];
      const o=sample(s),dn=-(o.y-base)/Math.max(.5,o.ny)-(w+9)*Math.abs(o.ry)/Math.max(.5,o.ny)-1.5;return[[sd*(w+.35),-.25,0],[sd*(w+.8),(.75+.4*m)*e,1],[sd*(w+1.9),(1.15+.7*n)*e,2.2],[sd*(w+4),(.9+.8*m)*e,4.4],[sd*(w+9+3*n),dn,11]]},1,2.5),mbankM,0,LS),a,b)}
  // 낭떠러지 쪽 가장자리는 빨간 줄로 알린다 (넓은 첫 구간은 빼고)
  for(const o of opens)for(const sd of o.sd?[o.sd]:[1,-1])cut2(o.a,o.b,H,(a,b)=>{if(HWs((a+b)/2)<7.2)sec(add(ribbon(a,b,s=>{const w=HWs(s);return[[sd*(w+.1),.05,0],[sd*(w+.58),.05,.4]]},0,4),edgeM,1),a,b,.8)});
  // 잎사귀 끝: 끊긴 곳과 꼭대기에서 잎이 뾰족하게 이어지다 처진다
  const tipR=(s0,d,L,M=WM.leaf,dr=2.6)=>{const w0=HWs(s0)+.6,o=o3(s0),P=[],Q=[],Z=[],I=[],n=10;for(let i=0;i<=n;i++){const u=i/n,w=w0*Math.sqrt(1-u*u*.995),y=-dr*u*u*(L/9);for(let j=0;j<5;j++){const x=(j/2-1)*w,q=d*u*L;P.push(o.x+o.rx*x+o.tx*q+o.nx*y,o.y+o.ry*x+o.ty*q+o.ny*y,o.z+o.rz*x+o.tz*q+o.nz*y);Q.push(x,s0+q);Z.push(0,w0*Math.sqrt(1-u*u*.995)-.6)}}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const q=i*5+j;I.push(q,q+1,q+5,q+1,q+6,q+5)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.setAttribute('z',new T.Float32BufferAttribute(Z,2));if(d<0)for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(I);g.computeVertexNormals();sec(add(g,M,-5,LR),s0-1,s0+1)};
  for(const g of H){tipR(g.a,1,g.can?13:9);tipR(g.b,-1,g.can?11:9)}
  // 나무 세 그루. 뿌리는 땅 위의 길을 덮지 않을 만큼만 퍼진다. 첫 나무는 결승 고리에서 끝나고 꼭대기에 큰 꽃이 핀다
  const hole=[];for(const t of feat.tubes)for(let s=t.a-8;s<t.b+8;s+=7){const o=o3(s),d=Math.hypot(o.x-TK[0].x,o.z-TK[0].z);if(d>TK[0].r(o.y)-15)hole.push(new T.Vector4(o.x+o.nx*3,o.y+o.ny*3,o.z+o.nz*3,o.w+4.6))}while(hole.length<16)hole.push(new T.Vector4(0,-1e4,0,1));trunkH.uniforms.uHl.value=hole.slice(0,16);
  const RY=ring?sample(ring.a+40).y:top;TK.forEach((t,i)=>{let gd=1e9;for(let j=0;j<=N1;j+=2)if(trk.y[j]<base+14)gd=Math.min(gd,Math.hypot(trk.x[j]-t.x,trk.z[j]-t.z)-trk.w[j]);t.H=(i?top+78:RY-2)-base+1;const m=add(trunkG(y=>t.r(y+base),t.H,cl((gd-6)/t.r(base),1.02,1.4),88,64,i+2,1),trunkH,0,LR);m.position.set(t.x,base-1,t.z)});
  // 배경의 굵은 나무: 안개 바다 아래까지만 선다
  const bt=[];for(let i=0;i<2600&&bt.length<60;i++){const x=lerp(bx0-460,bx1+460,r()),z=lerp(bz0-460,bz1+460,r()),q=9+r()*r()*26;if(far(x,z)<q*1.7+16||TK.some(t=>Math.hypot(t.x-x,t.z-z)<100*1.3+q+22)||bt.some(b=>Math.hypot(b[0]-x,b[2]-z)<(b[4]+q)*1.5+16))continue;bt.push([x,base-1,z,r()*6,q,(285+r()*60)/300,q])}
  low.push(many(trunkG(1,300,1.5,22,10,5),trunkM,bt));low.push(fl);
  // 길을 받치는 가지: 기둥에서 비스듬히 뻗어 길 밑을 받친다
  {let L=[],s0=S0;const p=new V3,q=new V3,tw=X.tw=[],flush=s=>{if(L.length)sec(add(limbs(L),trunkM,0,LS),s0,s);L=[];s0=s};
    for(const k of SG){if(!k.o.el||k.t||k===ring)continue;for(let s=k.a+10;s<k.b-6;s+=21){if(H.some(g=>s>g.a-6&&s<g.b+6)||inT(s,16))continue;const [t,d]=near(s),o=o3(s),sd=Math.sign((t.x-o.x)*o.rx+(t.z-o.z)*o.rz)||1;
      if(d-o.w<t.r(o.y)+34){at(s,0,-1.9,p);const a=Math.atan2(p.z-t.z,p.x-t.x),y=Math.max(base,p.y-15),R=t.r(y)-4;q.set(t.x+Math.cos(a)*R,y,t.z+Math.sin(a)*R);L.push([q.clone(),p.clone(),2.9,1.2]);at(s,-sd*(HWs(s)-1),-1.2,p);L.push([p.clone().lerp(q,.45),p.clone(),1.1,.45])}
      else{const e=Math.floor(s/21)%2?1:-1;at(s,e*(o.w-.5),-1.7,p);at(s+7,e*(o.w+8+r()*6),-3.4+r()*2,q);L.push([p.clone(),q.clone(),.85,.28]);tw.push(q.clone())}
      if(L.length>24)flush(s)}}flush(END)}
  // 휘감는 길의 한가운데를 지나는 굵은 가지
  for(const k of SG)if(k.t==='roll'){const L=[],rr=k.o.rr,a=new V3,b=new V3,o=o3(k.a+1);for(let i=-1;i<9;i++){const P=[i,i+1].map((j,z)=>{const s=k.a+(k.b-k.a)*cl(j/8,0,1),e=o3(s),w=z?b:a;w.set(e.x+e.nx*rr,e.y+e.ny*rr,e.z+e.nz*rr);if(j<0||j>8)w.addScaledVector(new V3(Math.sin(o.h),j<0?-.25:.3,-Math.cos(o.h)),j<0?-60:75);return w.clone()});L.push([P[0],P[1],i<0?.5:2.3-.1*i,2.2-.1*i])}L[L.length-1][3]=.4;sec(add(limbs(L),trunkM,0,LS),k.a,k.b,1.4);for(let i=0;i<14;i++){const e=L[1+i%8];X.tw.push(new V3().lerpVectors(e[0],e[1],r()))}X.rk=X.tw.splice(-14)}
  // 속이 빈 나무의 바깥 껍질과 입구. 이어진 굴은 하나로 본다
  const tb=[];for(const t of feat.tubes){const l=tb[tb.length-1];l&&t.a-l.b<2?l.b=t.b:tb.push({a:t.a,b:t.b})}
  for(const t of tb){const sh=ribbon(t.a-1,t.b+1,s=>{const w=HWs(s)+4.8+1.1*fb(s*.02,.3);return Array.from({length:25},(_,i)=>{const a=i/24*6.28318,k=1+.1*(fb(i/24*3,s*.007)-.5)*2;return[Math.cos(a)*w*k,Math.sin(a)*w*k+1,0]})}),n=sh.attributes.position.count,B=new Float32Array(n*2);for(let i=0;i<n;i++){B[i*2]=(i%25)/24*90;B[i*2+1]=Math.floor(i/25)*2}sh.setAttribute('aB',new T.BufferAttribute(B,2));sec(add(sh,trunkM,0,LS),t.a,t.b);
    for(const s of[t.a-1,t.b+1]){const w=HWs(s),g=new T.RingGeometry(w+3.15,w+5.5,32,1),q=new T.TorusGeometry(w+4.3,1.5,8,36);put(merge([{g,c:'#c99a5a'},{g:q,c:'#5a3a1e'}]),solid,s,0,1)}}
  // 잎 뭉치: 나무 꼭대기, 곁가지, 기둥 둘레
  const G1=['#3f8f2c','#57a834','#2f7a30','#79bd3c'],bush=(n,sd,R=1,z=.52)=>leafG([...Array(n)].map((_,i)=>{const a=h1(i*1.7+sd)*6.283,u=h1(i*3.1+sd)*1.7-.7,q=Math.sqrt(Math.max(0,1-u*u));return{p:[Math.cos(a)*q*.5*R,u*.42*R,Math.sin(a)*q*.5*R],r:[u*1.1-.15+h1(i*7+sd)*.4,-a-1.571,h1(i*5+sd)*.8-.4],s:z*(1+.5*h1(i*9+sd)),w:1.5,c:G1[i%4]}})),bG=bush(46,1,1.1,.4),bS=bush(15,5);
  {const L=[],big=[];for(const t of TK.slice(1))for(let i=0;i<120;i++){const a=r()*6.283,q=46+lerp(4,70,Math.sqrt(r())),x=t.x+Math.cos(a)*q,z=t.z+Math.sin(a)*q,y=top+lerp(24,74,r())-(q-46)*.28,k=13+r()*15;if(free(x,y,z,k*.9))big.push([x,y,z,r()*6,k,k*.75,k])}
    for(let i=0;i<1500;i++){const t=TK[i%3],a=r()*6.283,y=lerp(base+6,i%3?top+20:RY-14,r()),k=3.2+r()*4.6,q=t.r(y)+k*.2,x=t.x+Math.cos(a)*q,z=t.z+Math.sin(a)*q;if(free(x,y,z,k))L.push([x,y,z,r()*6,k,0])}
    for(const p of X.tw){const k=3+r()*2.4;L.push([p.x,p.y,p.z,r()*6,k,0])}for(const p of X.rk||[])L.push([p.x,p.y,p.z,r()*6,1.9+r()*.8,0]);
    // 결승 고리 바깥으로 늘어진 잎
    for(let i=0;i<90;i++){const a=r()*6.283,k=8+r()*9,q=ring.R+ring.o.w+k*.7+r()*16,x=TK[0].x+Math.cos(a)*q,z=TK[0].z+Math.sin(a)*q,y=RY-9-r()*14;if(free(x,y,z,k*.6))big.push([x,y,z,r()*6,k,k*.6,k])}
    // 안개 바다 아래 숲 지붕과, 안개 위로 솟은 나무 머리
    for(const b of bt)for(let i=0;i<6;i++){const a=r()*6.283,k=11+r()*12;big.push([b[0]+Math.cos(a)*b[4]*1.15,i?lerp(base+40,SEA-10,r()):SEA+4+r()*34,b[2]+Math.sin(a)*b[4]*1.15,r()*6,i?k:k*1.5,k*.7,k])}
    const B5=q=>q.map(b=>[b[0],b[1],b[2],b[3],b[4],0,0,.75]);instY(bG,leafM,B5(big),[],1.5,1);instY(bS,leafM,L,[LS],.72)}
  // 길가의 잎: 난간이 없는 가장자리를 따라 바깥으로 늘어진다
  {const g=leafG([{p:[0,0,0],r:[-.25,0,0],s:2.3,w:1.25,c:'#63b237'},{p:[.5,-.1,.3],r:[-.45,-.75,0],s:1.8,w:1.2,c:'#3f9430'},{p:[-.5,-.1,.3],r:[-.4,.7,0],s:1.9,w:1.2,c:'#86c544'}]),L=[],V=[],vg=leafG([...Array(13)].flatMap((_,i)=>[{p:[Math.sin(i)*.12,-i*.95,Math.cos(i*1.3)*.1],r:[-1.35,i*2.4,0],s:.85,w:.9,c:G1[i%4]}]));
    for(const o of opens)for(const sd of o.sd?[o.sd]:[1,-1])for(const [p,q] of cuts(o.a,Math.min(o.b,END),H.concat(feat.tubes)))for(let s=p+1;s<q-1;s+=4+r()*3.4){const e=o3(s),w=e.w+.45;at(s,sd*w,-.22,v);L.push([v.x,v.y,v.z,-e.h-sd*(1.571+(r()-.5)*.7),.7+r()*.45,0]);if(r()<.2)V.push([v.x,v.y-.5,v.z,r()*6,1+r()*.5,0])}
    instY(g,leafM,L,[LS],.66);instY(vg,leafM,V,[],.66)}
  // 땅 위: 고사리, 버섯. 좁아지기 전의 길잡이 버섯과 표지판
  {const fn=leafG([...Array(6)].map((_,i)=>({p:[0,0,0],r:[.75+.35*h1(i),i*1.05,0],s:1.9+.9*h1(i*3),w:1.45,c:G1[(i+1)%4]}))),F1=[],M1=[];for(let i=0;i<3200&&F1.length<420;i++){const x=lerp(bx0-70,bx1+70,r()),z=lerp(bz0-70,bz1+70,r());let d=1e9;for(let j=0;j<=N1;j+=3)if(!trk.el[j])d=Math.min(d,Math.hypot(trk.x[j]-x,trk.z[j]-z)-trk.w[j]);if(d<12||d>70||TK.some(t=>Math.hypot(t.x-x,t.z-z)<115))continue;(r()<.85?F1:M1).push([x,base-.3,z,r()*6,1+r()*1.5,0])}
    instY(fn,leafM,F1,[]);const cap=(k,c1,e)=>merge([{g:new T.CylinderGeometry(.22,.34,1.9,8),p:[0,.95,0],c:'#f2e6c8'},{g:new T.SphereGeometry(1.25,14,7,0,6.2832,0,1.6),p:[0,1.7,0],s:[1,.72,1],c:c1,e},...[[.5,.3],[-.45,.5],[.1,-.65],[-.5,-.35]].map(([x,z])=>({g:new T.SphereGeometry(.17,6,5),p:[x,2.42-.35*Math.hypot(x,z),z],c:'#fff6dc',e:.3}))]);instY(cap(1,'#e0553a',0),solid,M1,[]);
    const nar=[];for(const s of feat.nsigns)for(let i=0;i<9;i++)for(const sd of[1,-1]){const q=s+4+i*6.5,e=o3(q);at(q,sd*(e.w+.5),-.35,v);nar.push([v.x,v.y,v.z,r()*6,.62,0])}instY(cap(1,'#ffb52e',1.1),solid,nar,[LS],.7);X.nar=nar;
    for(const s of feat.nsigns)for(const sd of[1,-1]){const e=o3(s),g=new T.Group;at(s,sd*(e.w+1.5),-.6,g.position);frameQ(e,g.quaternion);g.add(new T.Mesh(merge([{g:new T.CylinderGeometry(.16,.22,4.4,7),p:[0,2.2,0],c:'#6a4524'},box(2.5,2.5,.16,0,4.6,0,'#6a4524')]),solid));const p=new T.Mesh(new T.PlaneGeometry(2.2,2.2),signM(narT));p.position.set(0,4.6,.1);g.add(p);g.traverse(q=>q.frustumCulled=false);world.add(tag(g,LS));sec(g,s-1,s+1)}}
  // 기둥에 돋은 선반 버섯
  {const g=merge([{g:new T.SphereGeometry(1,10,3,0,6.2832,0,1.571),s:[1,.34,1],c:'#e8b45a'},{g:new T.CylinderGeometry(.98,.5,.24,10,1,true),p:[0,-.1,0],c:'#fff0cc'}]),L=[];for(let i=0;i<130;i++){const t=TK[i%3],a=r()*6.283,y=lerp(base+4,RY,r()),k=1.6+r()*2.8;for(let j=0;j<3;j++){const b=a+(r()-.5)*.16,q=t.r(y)*.955,x=t.x+Math.cos(b)*q,z=t.z+Math.sin(b)*q;if(free(x,y+j*2.4,z,k))L.push([x,y+j*2.4,z,r()*6,k*(1-j*.22),0])}}instY(g,solid,L,[],.7)}
  // 초롱 열매: 길 바깥에 매달려 은은하게 빛난다
  const lan=[];for(const k of SG)if(k.o.el&&k.m!=='leaf'&&!k.t)for(let s=k.a+18;s<k.b-6;s+=46){const e=o3(s),[t]=near(s),sd=-(Math.sign((t.x-e.x)*e.rx+(t.z-e.z)*e.rz)||1);if(inT(s,8)||H.some(g=>s>g.a-4&&s<g.b+4))continue;at(s,sd*(e.w+2.6),0,v);lan.push([v.x,v.y,v.z,-e.h+(sd>0?Math.PI:0),1,s])}
  instY(merge([{g:new T.TubeGeometry(new T.CatmullRomCurve3([[.5,-1.6],[.1,1.6],[.05,4.4],[.7,6.7],[1.7,7.6],[2.5,7.4]].map(([x,y])=>new V3(x,y,0))),9,.13,4),c:'#6b4a26'},{g:new T.CylinderGeometry(.03,.03,1.3,4),p:[2.4,6.8,0],c:'#4f7a2a'},{g:new T.SphereGeometry(.62,10,7),p:[2.4,5.75,0],s:[1,1.25,1],c:'#ffc24a',e:1.5},{g:new T.ConeGeometry(.5,.5,6),p:[2.4,6.6,0],c:'#5fae3a'}]),solid,lan,[LS],.8);
  // 꼭대기 꽃: 결승 고리 한가운데에 핀다
  {const P=[];for(const [n,R,y,t,l,w,q,q2] of[[9,30,5,.3,23,9.5,'#ffe3ee','#ffb8d2'],[9,21,10,.75,19,8,'#ffb3d0','#ff86b4'],[7,11,14,1.15,15,6.2,'#ff8dbb','#ff5f9c']])for(let i=0;i<n;i++){const a=(i+(R===21?.5:0))/n*6.2832,e=new T.SphereGeometry(1,12,8);P.push({g:e,s:[l,1.3,w],p:[Math.cos(a)*R,y,Math.sin(a)*R],r:[0,-a,t],c:i%2?q:q2,e:.16})}
    for(let i=0;i<34;i++){const a=i*2.4,u=Math.sqrt((i+.5)/34)*7.5;P.push({g:new T.CylinderGeometry(.16,.22,11,5),p:[Math.cos(a)*u,14,Math.sin(a)*u],c:'#fff2c0'},{g:new T.SphereGeometry(.95,8,6),p:[Math.cos(a)*u,19.8+h1(i)*1.5,Math.sin(a)*u],c:i%3?'#ffd23c':'#ff9f2e',e:1})}
    const k=add(merge(P),solid,0,LS);k.position.set(TK[0].x,RY,TK[0].z);sec(k,END-10,END,2.6);const d=add(new T.CircleGeometry(ring.R-ring.o.w-.4,48).rotateX(-Math.PI/2),mossF,-6);d.position.set(TK[0].x,RY-1.6,TK[0].z);sec(d,END-10,END,2.6)}
  // 빛줄기
  {const g=new T.PlaneGeometry(1,1),L=[];for(let i=0;i<200&&L.length<22;i++){const x=lerp(bx0,bx1,r()),z=lerp(bz0,bz1,r());if(TK.some(t=>Math.hypot(t.x-x,t.z-z)<t.r(base)+14))continue;const w=16+r()*26,m=add(g,shaftM,5);m.position.set(x,base+105,z);m.scale.set(w,230,1);m.rotation.set(0,0,-.34);L.push(m);low.push(m)}ticks.push(()=>{if(me.car.position.y<base+250)for(const m of L)m.rotation.y=Math.atan2(cam.position.x-m.position.x,cam.position.z-m.position.z)})}
  // 높이에 따라 공기가 바뀐다: 바닥은 짙은 초록 그늘, 가운데는 안개, 꼭대기는 맑은 하늘
  {const K=['uFog','uFogSun','uMid','uZen','uAmb','uKey'],B=K.map(k=>U[k].value.clone()),D=['#5f9c78','#b9d690','#6fb890','#2f7f70','#7fb39a','#ffe6a4'].map(x=>C(x)),T2=['#d4ecdc','#fbf6d2','#8ed0ea','#2f8fd8','#a8cbe0','#fff3d2'].map(x=>C(x));let h=-1;
    ticks.push((t,dt)=>{const u=cl((me.car.position.y-base-4)/(top-base-8),0,1);h=h<0||Math.abs(u-h)>.3?u:damp(h,u,1.6,dt||.016);K.forEach((k,i)=>{const w=h*2;w<1?U[k].value.lerpColors(D[i],B[i],w):U[k].value.lerpColors(B[i],T2[i],w-1)});U.uFogD.value=c.fd*lerp(1.25,.55,h);scene.fog.color.copy(U.uFog.value);scene.fog.density=U.uFogD.value*.8})}
  // 회오리: 발사 구간을 감싸고 도는 잎과 바람
  const sw=feat.cans.filter(q=>q.kind==='twist').flatMap(q=>[...Array(70)].map((_,i)=>[q,i])),lg=leafG([{p:[0,0,.5],r:[0,0,0],s:.55,w:1.2,c:'#a8d84a'}]),lq=new T.Object3D;
  if(sw.length){const g=leafG([{p:[0,0,.5],r:[0,0,0],s:1.5,w:1.2,c:'#b8e04a'}]),m=new T.InstancedMesh(g,leafM,sw.length);m.frustumCulled=false;world.add(m);const q0=sw[0][0];sec(m,q0.a,q0.b);ticks.push(t=>{if(!m.visible)return;sw.forEach(([q,i],j)=>{const u=(h1(i)+t*.16)%1,s=lerp(q.a-6,q.b+6,u),a=t*3.2+i*2.4+u*16,R=6.5+2.5*h1(i*3);at(s,Math.cos(a)*R,canY(q,cl(u,0,1))+2+Math.sin(a)*R,lq.position);lq.rotation.set(a,t*2+i,a*.7);lq.updateMatrix();m.setMatrixAt(j,lq.matrix);if(i%2)addG(lq.position.x,lq.position.y,lq.position.z,0,.5,.75,.5,1.1,1.1,0)});m.instanceMatrix.needsUpdate=true})}
  // 반딧불과 빛나는 열매, 떨어지는 잎
  const fall=[...Array(26)].map((_,i)=>[h1(i*2.3),h1(i*5.1),h1(i*7.7)]),lm=new T.InstancedMesh(lg,leafM,fall.length);lm.frustumCulled=false;world.add(lm);
  ticks.push(t=>{const p=cam.position;for(const l of lan){const dx=l[0]-p.x,dz=l[2]-p.z,dy=l[1]-p.y;if(dx*dx+dz*dz+dy*dy<200*200){const a=l[3],k=1+.12*Math.sin(t*2+l[5]);addG(l[0]+Math.cos(a)*2.4,l[1]+5.75,l[2]-Math.sin(a)*2.4,0,.85*k,.5*k,.14*k,3.2,3.2,0)}}
    for(let i=0;i<70;i++){const f=(o,B,q)=>((o*B-q)%B+B)%B-B/2,x=p.x+f(h1(i),90,p.x-Math.sin(t*.3+i)*4),y=p.y+f(h1(i*3),44,p.y-Math.sin(t*.5+i*2)*2),z=p.z+f(h1(i*7),90,p.z-Math.cos(t*.27+i)*4),b=Math.max(0,Math.sin(t*1.6+i*2.1));addG(x,y,z,0,.9*b,1.15*b,.3*b,.34,.34,0)}
    fall.forEach(([a,b,d],i)=>{const B=70,Y=40,f=(o,B,q)=>((o*B-q)%B+B)%B-B/2;lq.position.set(p.x+f(a,B,p.x)+Math.sin(t*1.1+i)*1.6,p.y+f(b,Y,p.y+t*2.4),p.z+f(d,B,p.z)+Math.cos(t*.9+i)*1.6);lq.rotation.set(Math.sin(t*1.7+i)*1.1,t*.7+i,Math.cos(t*1.3+i)*1.1);lq.updateMatrix();lm.setMatrixAt(i,lq.matrix)});lm.instanceMatrix.needsUpdate=true})}
// 이끼 둔덕
const mbankM=mat(XV,`varying vec2 vU,vZ;varying vec3 vW,vN;\n`+XN+`void main(){vec3 V=uCam-vW;float D=length(V);V/=D;vec4 a=texture2D(uSnowT,vU*vec2(.13,.09)),b=texture2D(uRockT,vU*vec2(.4,.13));vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;N=nmap(N,((a.rg-.5)*1.8+(b.rg-.5)*1.4)*exp(-D*.015));float n=texture2D(uNoise,vU*vec2(.05,.012)).r;
vec3 al=mix(vec3(.17,.31,.09),vec3(.46,.6,.2),a.b);al=mix(al,vec3(.4,.25,.12)*(.5+.8*b.b),smoothstep(.5,.66,n)*.75);vec3 c=pbr(al,N,V,.92,.04,shadow(vW))+al*uMid*.1;gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
mapHz.acorn=(h,g)=>{const A=new T.Group,w=h.w+4.2;g.add(new T.Mesh(merge([{g:new T.TorusGeometry(w,.85,8,30,Math.PI),s:[1,15.5/w,1],p:[0,-1,0],c:'#6b4726'},...[-1,1].map(s=>({g:new T.ConeGeometry(2,4,8),p:[s*w,0,0],c:'#5a3b1f'}))]),solid));
  A.add(new T.Mesh(merge([{g:new T.CylinderGeometry(.12,.12,10,6),p:[0,-5,0],c:'#4f8a2c'},{g:new T.SphereGeometry(1,18,14),p:[0,-11.6,0],s:[1.5,1.9,1.5],c:'#c9852e'},{g:new T.ConeGeometry(.35,.7,8),p:[0,-13.6,0],r:[Math.PI,0,0],c:'#a8671e'},{g:new T.SphereGeometry(1,18,8,0,6.2832,0,1.6),p:[0,-11,0],s:[1.72,1.35,1.72],c:'#6e4a22'},...[...Array(10)].map((_,i)=>({g:new T.SphereGeometry(.24,6,5),p:[Math.cos(i*.63)*1.55,-10.75,Math.sin(i*.63)*1.55],c:'#8a6230'}))]),solid));A.position.y=14;return A};

// 지름길 표지판
function cutSign(q,c){inBR(q,()=>{const s=q.sA+1,o=Object.assign({},sample(s)),t=canvasTex2(512,256,x=>{x.fillStyle='#14182a';x.fillRect(0,0,512,256);x.strokeStyle=c;x.lineWidth=14;x.strokeRect(12,12,488,232);x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.font='800 92px "IBM Plex Sans KR",sans-serif';x.fillText('지름길',256,88);x.fillStyle='#fff';x.beginPath();x.moveTo(256,142);x.lineTo(316,196);x.lineTo(280,196);x.lineTo(280,226);x.lineTo(232,226);x.lineTo(232,196);x.lineTo(196,196);x.fill()}),m=new T.Mesh(new T.PlaneGeometry(8.6,4.3),winM(t)),w=q.w+.9;at(s,0,8.2,m.position);frameQ(o,m.quaternion);m.renderOrder=2;m.frustumCulled=false;world.add(m);const g=new T.Mesh(merge([box(.5,10.6,.5,-w,5,-.2,c),box(.5,10.6,.5,w,5,-.2,c),box(w*2+.5,.5,.5,0,10.6,-.2,c)]),solid);at(s,0,0,g.position);frameQ(o,g.quaternion);g.frustumCulled=false;world.add(tag(g,LS))})}

/* 달리는 동안 매 스텝: 피아노, 도미노, 버그 조각, 가짜 벽 */
const TWK=[0,0,7,7,9,9,7,-1,5,5,4,4,2,2,0,-1,7,7,5,5,4,4,2,-1,7,7,5,5,4,4,2,-1,0,0,7,7,9,9,7,-1,5,5,4,4,2,2,0,-1];
function mapStep(dt){const s=lapS(me.s),c=course;
  for(const p of feat.pianos){const i=Math.floor(s/10),inn=s>p.a&&s<p.b;if(!inn){p.k=-1;continue}if(i===p.k||me.h>.6)continue;p.k=i;const n=TWK[(i-Math.ceil(p.a/10))%TWK.length];const K=GU.uKeys.value;p.q=((p.q|0)+1)%6;K[p.q].set(i,time);if(n>=0&&on()){const f=523.25*2**(n/12),t=S.ac.currentTime;note(f,t,.55,.62,'triangle',5200,1);note(f*2,t,.3,.16,'sine',8000);note(f/2,t,.4,.22,'triangle',1800)}}
  for(const k of feat.domis){if(s>k.a-30&&s<k.a&&k.lap!==me.lap){k.lap=me.lap;k.t0=undefined;k.wave=-1;k.won=0}if(k.t0===undefined){if(s>=k.a&&s<k.b){k.t0=0;k.wave=55}else continue}const L=k.b-k.a;k.wave=Math.min(L+30,k.wave+dt*(k.v||58));const i=Math.floor(k.wave/k.gp);if(i!==k.i&&k.wave<L&&s<k.b+30){k.i=i;if(on())tone('triangle',420+i*17,300+i*12,.05,.16)}
    if(!k.won&&s>=k.b&&s<k.b+60){k.won=1;if(k.wave<L){me.nit=Math.min(1,me.nit+.35);turbo(2);pop('도미노보다 빨랐다!','b3');buzz(30)}else pop('도미노 승...','sm b1')}}
  for(const b of feat.bugs){if(b.lap===me.lap||!same(b))continue;const d=s-b.s;if(d>=0&&d<me.v*dt+1.5&&Math.abs(me.x-bugX(b,lapOf(me.s)))<2.9&&me.h<4){b.lap=me.lap;run.bug++;me.nit=Math.min(1,me.nit+.09);beep(880*2**(((run.bug*5)%12)/12),.16);ring(me.car.position,4,.3,[1.9,.4,2.4]);buzz(10);pop('버그 조각 '+run.bug,'sm b1')}}
  for(const w of feat.walls){const d=s-w.s;if(d>=0&&d<me.v*dt+.6&&w.lap!==me.lap){w.lap=me.lap;const W3=HWs(w.s)*2/3,l=cl(Math.floor((me.x+W3*1.5)/W3),0,2);if(l===wallFake(w)&&me.inv<=0){pxK=.75;me.nit=Math.min(1,me.nit+.14);pop(['통과!','가짜 맞네!','벽이 없네?'][w.row%3],'sm b2');buzz(16);if(on()){tone('square',240,1500,.16,.12);tone('sine',900,300,.2,.18)}}}}}
const MAPS={giant:1,glitch:1};
/* ---------- 장치: 부스터, 점프대, 갈림길, 웅덩이, 움직이는 장애물 ---------- */
const DEC={polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:T.DoubleSide};
// 캥펀치가 때릴 자리: 노란 빗금이 옆에서 가운데 쪽으로 차오르고, 다 차면 주먹이 나온다
const punchM=mat(RV,`uniform float uP;uniform vec3 uB;`+RF+`void main(){float u=vU.x,s=vU.y,d=min(min(u,1.-u)*uB.z,min(s-uB.x,uB.y-s));float e=smoothstep(.42,.3,d),f=step(1.-uP,u),t=step(.5,fract((u*uB.z+s)*.28));vec3 c=mix(vec3(.05,.03,.08),vec3(1.7,1.2,.08),t);c=mix(c,vec3(2.,1.6,.3),max(e,smoothstep(.05,.0,abs(u-1.+uP))));gl_FragColor=vec4(fog(c,vW),max(e*.95,mix(.22,.86,f)));}`,Object.assign({u:{uP:val(0),uB:val(new T.Vector3)}},DEC,{transparent:true,depthWrite:false}));
const padM=mat(RV,RF+`void main(){float x=vU.x,s=vU.y;float e=smoothstep(1.5,1.38,abs(x));float a=fract((s+abs(x)*1.1)/2.6-uTime*2.4);float c=smoothstep(.0,.12,a)*smoothstep(.62,.5,a);vec3 k=mix(vec3(.02,.09,.22),vec3(.25,1.5,2.1),c*e);k=mix(vec3(1.1,1.8,2.2),k,smoothstep(1.52,1.44,abs(x)));gl_FragColor=vec4(fog(k,vW),1.);}`,DEC);
const rampM=mat(`attribute vec3 t;varying vec3 vT;`+RV.replace('vU=uv;','vU=uv;vT=t;'),`varying vec3 vT;`+RF+`void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float st=step(.5,fract((vT.x*16.-abs(vT.y-.5)*vT.z*.9)/3.4));vec3 al=mix(vec3(.06,.06,.1),vec3(1.,.62,.05),st);
if(vT.y<-.5)al=vec3(.12,.11,.17);vec3 c=pbr(al,N,V,.45,.05,shadow(vW))+al*st*.55;c+=vec3(.3,1.5,2.)*smoothstep(.93,.97,vT.x)*step(-.5,vT.y);gl_FragColor=vec4(fog(c,vW),1.);}`,{side:T.DoubleSide});
const slickM=mat(RV,RF+`uniform vec4 bx;void main(){vec2 p=vec2((vU.x-bx.z)/(bx.w-bx.z),(vU.y-bx.x)/(bx.y-bx.x));float n=texture2D(uNoise,vW.xz*.045).r;float d=min(min(p.x,1.-p.x)*(bx.w-bx.z),min(p.y,1.-p.y)*(bx.y-bx.x)*.5);float a=smoothstep(.25,.7,d*.55+n*.9-.45);if(a<.03)discard;
vec3 V=normalize(uCam-vW);vec4 t=texture2D(uIceT,vW.xz*.07);vec2 w=texture2D(uSnowT,vW.xz*.08+uTime*.03).rg-.5;vec3 N=normalize(vec3(w.x*.25,1.,w.y*.25));float f=.1+.9*pow(1.-max(dot(N,V),0.),2.6);vec3 c=mix(mix(vec3(.02,.05,.09),vec3(.32,.62,.85),step(.05,uSnow))*(uAmb+.1)+t.a*.25*step(.05,uSnow),envL(reflect(-V,N),.03)*1.15+.04,f);c+=pow(max(dot(reflect(-V,N),uL),0.),120.)*uKey*2.;gl_FragColor=vec4(fog(c,vW),a*.93);}`,Object.assign({u:{bx:val(new T.Vector4)}},DEC,OVER));
const edgeM=mat(RV,RF+`void main(){vec3 c=mix(vec3(1.5,.12,.1),vec3(1.4),step(.5,fract(vU.y/4.)));gl_FragColor=vec4(fog(c*(.55+.45*sin(uTime*5.-vU.y*.12)*.5+.2),vW),1.);}`,DEC);
const iceTM=mat(`varying vec3 vN,vW,vO;void main(){vec4 p=modelMatrix*vec4(position,1.);vO=vec3(0.,uv.y,0.);vW=p.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,iceM.fragmentShader.split(COMMON)[1],{side:T.DoubleSide});
let hazT=[];
const HZ={ball:[1.9,1.9,2.5],log:[1.1,2.9,1.5],cargo:[1.6,3.2,3.4],hammer:[1.7,1.4,3.6],met:[2.6,2.8,3.4],bolt:[2.4,2.6,40],glove:[2.5,2.3,4.6],ship:[4.4,2.4,4.6],crush:[2.5,2.9,9],mill:[1.35,1.3,5],marb:[1.9,1.9,3.4],pen:[.9,7,1.6],robo:[3.2,3.2,2.2],paw:[3.2,3.4,9],curs:[2.6,1,8],err:[3.55,.5,7],acorn:[1.7,1.5,3.6]}; // 반폭, 반길이, 뛰어넘을 높이
function gadgets(c,add){hazT=[];
  for(const p of feat.pads)inBR(p.br,()=>add(ribbon(p.a,p.b,()=>[[p.x-1.55,.045,-1.55],[p.x,.045,0],[p.x+1.55,.045,1.55]]),padM,2));
  for(const r of feat.ramps){BR=r.br||null;const n=8,P=[],U2=[],Tt=[],I=[],v=new V3,prof=u=>r.h*Math.pow(u,1.35);
    const vert=(s,l,h,tx,ty)=>{at(s,l,h,v);P.push(v.x,v.y,v.z);U2.push(l,s);Tt.push(tx,ty,r.l1-r.l0);return P.length/3-1};
    for(let i=0;i<=n;i++){const u=i/n,s=lerp(r.a,r.b,u);vert(s,r.l0,prof(u)+.03,u,0);vert(s,r.l1,prof(u)+.03,u,1);vert(s,r.l0,prof(u)+.03,u,-1);vert(s,r.l0,-.1,u,-1);vert(s,r.l1,prof(u)+.03,u,-1);vert(s,r.l1,-.1,u,-1)}
    for(let i=0;i<n;i++){const a=i*6,b=a+6;for(const [p,q] of[[0,1],[2,3],[4,5]])I.push(a+p,a+q,b+p,a+q,b+q,b+p)}
    const e=[vert(r.b,r.l0,r.h+.03,1,-1),vert(r.b,r.l1,r.h+.03,1,-1),vert(r.b,r.l0,-.1,1,-1),vert(r.b,r.l1,-.1,1,-1)];I.push(e[0],e[1],e[2],e[1],e[3],e[2]);
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U2,2));g.setAttribute('t',new T.Float32BufferAttribute(Tt,3));g.setIndex(I);g.computeVertexNormals();add(g,rampM,0,LS,LR);BR=null}
  for(const p of feat.slicks){const m=slickM.clone();m.uniforms=Object.assign({},U,{bx:val(new T.Vector4(p.a,p.b,p.l,p.r))});add(ribbon(p.a,p.b,()=>[p.l,lerp(p.l,p.r,.5),p.r].map(l=>[l,.04])),m,2)}
  // 갈림길 섬
  const nose=[];for(const f of feat.forks){const w=f.r-f.l,m=(f.l+f.r)/2;add(ribbon(f.a,f.b,s=>{const k=Math.min(1,(s-f.a)/6+.25,(f.b-s)/6+.25),l=m-w/2*k,r=m+w/2*k,h=Math.min(1,k*1.3);return[[l,0,0],[l+.06,.42*h,.4],[l+.1,.88*h,.86],[m,1.02*h,.95],[r-.1,.88*h,.86],[r-.06,.42*h,.4],[r,0,0]]},0,1.5),medM,0,LS,LR);
    const o=Object.assign({},sample(f.a+1)),q=at(f.a+1,m,0,new V3);const s=add(merge([box(.12,1.6,.12,0,.8,0,'#8d93a0'),...[-1,1].flatMap(d=>[box(.95,.95,.06,d*.5,2,0,'#d3122a',.5),{g:new T.BoxGeometry(.5,.12,.08),p:[d*.5+d*.05,2.14,.03],r:[0,0,-d*.7],c:'#fff',e:.9},{g:new T.BoxGeometry(.5,.12,.08),p:[d*.5+d*.05,1.86,.03],r:[0,0,d*.7],c:'#fff',e:.9}])]),solid,0,LS,LR);s.position.copy(q);s.rotation.y=-o.h;
    if(w>2.9&&!c.city)for(let s=f.a+12;s<f.b-8;s+=11){at(s,m,.7,q);nose.push([q.x,q.y,q.z,s,.62,0])}}
  if(nose.length)inst(c.theme==='ice'?new T.OctahedronGeometry(1.5,0):pineGeo('#2c4d52','#40666c','#f0f5ff'),c.theme==='ice'?iceM:solid,nose);
  // 움직이는 장애물
  const sb=(()=>{const g=new T.IcosahedronGeometry(1.9,3),p=g.attributes.position,v=new V3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=.93+.16*fb(v.x*.21+.5,v.y*.21+v.z*.17);p.setXYZ(i,v.x*q,v.y*q,v.z*q)}g.computeVertexNormals();return merge([{g,c:'#f4f8ff'},...[...Array(9)].map((_,i)=>({g:new T.DodecahedronGeometry(.34),p:[Math.sin(i*2.4)*1.7,Math.cos(i*1.7)*1.2,Math.cos(i*2.4)*1.5],c:'#8f98ad'}))])})();
  const lg=merge([{g:new T.CylinderGeometry(1.05,1.12,5.8,14).rotateX(Math.PI/2),c:'#7a4c30'},...[-2.92,2.92].flatMap(z=>[{g:new T.CylinderGeometry(1.04,1.04,.03,14).rotateX(Math.PI/2),p:[0,0,z],c:'#e3b27a'},{g:new T.CylinderGeometry(.55,.55,.05,12).rotateX(Math.PI/2),p:[0,0,z],c:'#b67c49'}]),box(.5,.12,5.6,0,1.05,0,'#f2f6ff'),{g:new T.CylinderGeometry(.18,.22,1,6),p:[1.2,.3,1],r:[0,0,-1.2],c:'#6a4028'}]);
  const cg=merge([box(2.7,2.7,6.2,0,0,0,'#e2542a',.12),...[-2.4,-1.2,0,1.2,2.4].map(z=>box(2.76,2.4,.12,0,0,z,'#9c3217')),box(2.76,.3,6.24,0,1.1,0,'#ffcf3a',.55),...[-1,1].flatMap(x=>[-1,1].map(z=>({g:new T.CylinderGeometry(.05,.05,9.6,5),p:[x*.6,5.9,z*1.4],r:[z*.13,0,-x*.09],c:'#c9cfda'})))]);
  const hg=(()=>{const g=new T.IcosahedronGeometry(1.75,1);return g})();
  const sbL=c.x?merge([{g:new T.IcosahedronGeometry(1.85,2),c:'#2c1c1c'},...[...Array(16)].map((_,i)=>({g:new T.DodecahedronGeometry(.5+.25*h1(i)),p:[Math.sin(i*2.4)*1.6,Math.cos(i*1.7)*1.25,Math.cos(i*2.4)*1.45],c:i%3?'#3a2422':'#ff6a1a',e:i%3?0:2.4}))]):0;
  for(const h of feat.haz){BR=h.br||null;const o=Object.assign({},sample(h.s)),g=new T.Group;at(h.s,0,0,g.position);if(X3)frameQ(o,g.quaternion);else g.rotation.y=-o.h;h.w=o.w;g.userData.o=o;let mv;
    if(h.kind==='err'){h.x0=(h.lane-1)*o.w*2/3;h.off=wallFake(h)===h.lane;const W3=o.w*2/3-.35,m=h.m=winM(winT[(h.row*3+h.lane)%winT.length]);mv=new T.Group;const q=new T.Mesh(new T.PlaneGeometry(W3,W3*.8,1,18),m);q.position.set(h.x0,W3*.4+.25,0);q.renderOrder=2;mv.add(q)}else if(h.kind==='paw'){mv=new T.Group;mv.add(mapHz.paw(h,g,(feat.cats[0]||{sd:1}).sd));const wm=warnM.clone();wm.uniforms=Object.assign({},U,{uC:val(new T.Color(1.6,.35,.1)),uP:val(0)});const rn=new T.Mesh(new T.PlaneGeometry(7.4,7.4).rotateX(-Math.PI/2),wm);rn.position.set(h.x0,.14,0);rn.renderOrder=2;g.add(rn);h.rn=rn}else if(mapHz[h.kind])mv=mapHz[h.kind](h,g);
    if(h.kind==='ball')mv=new T.Mesh(c.theme==='volcano'?sbL:sb,solid);
    if(h.kind==='met'||h.kind==='bolt'){mv=new T.Group;const bo=h.kind==='bolt',ro=bo?new T.Mesh(new T.CylinderGeometry(.55,.9,150,7,1,true).translate(0,75,0),solidC('#dff2ff',0)):new T.Mesh(sbL,solid);if(bo)ro.material=new T.MeshBasicMaterial({color:new T.Color(.85,1.35,2)});const wm=warnM.clone();wm.uniforms=Object.assign({},U,{uC:val(bo?new T.Color(.5,1.3,2.4):new T.Color(2.4,.5,.08)),uP:val(0)});const rn=new T.Mesh(new T.PlaneGeometry(8.4,8.4).rotateX(-Math.PI/2),wm);rn.position.y=.12;rn.renderOrder=2;mv.add(ro,rn);h.ro=ro;h.rn=rn}
    if(h.kind==='crush'){mv=new T.Group;mv.add(new T.Mesh(merge([{g:new T.CylinderGeometry(2.6,2.6,4.4,20),p:[0,2.3,0],c:'#ff2f6a',e:.18},{g:new T.TorusGeometry(2.6,.28,8,26).rotateX(Math.PI/2),p:[0,.4,0],c:'#ffd23c',e:1.2},{g:new T.TorusGeometry(2.6,.28,8,26).rotateX(Math.PI/2),p:[0,4.3,0],c:'#ffd23c',e:1.2},...[...Array(8)].map((_,i)=>box(.7,2.6,.3,Math.sin(i*.785)*2.55,2.35,Math.cos(i*.785)*2.55,'#fff4e0',.5,[0,i*.785,0])),{g:new T.CylinderGeometry(.55,.55,16,10),p:[0,12,0],c:'#cfc9e6'}]),solid));const wm=warnM.clone();wm.uniforms=Object.assign({},U,{uC:val(new T.Color(2.6,.25,.6)),uP:val(0)});const rn=new T.Mesh(new T.PlaneGeometry(6,6).rotateX(-Math.PI/2),wm);rn.position.set(h.x0,.12,0);rn.renderOrder=2;g.add(rn);h.rn=rn;
      if(h.x0<0){const w=o.w+1.4;g.add(new T.Mesh(merge([box(1.1,15,1.6,-w,7.2,0,'#5b35b0'),box(1.1,15,1.6,w,7.2,0,'#5b35b0'),box(w*2+1.4,1.6,2.4,0,14.6,0,'#5b35b0'),...[...Array(9)].map((_,i)=>({g:new T.SphereGeometry(.34,8,6),p:[(i-4)*w/4.4,14.6,1.4],c:hue(i*.11),e:2.2}))]),solid))}}
    if(h.kind==='mill'){mv=new T.Group;mv.position.set(h.x0,6,0);mv.add(new T.Mesh(merge([{g:new T.CylinderGeometry(.9,.9,1.3,14).rotateX(Math.PI/2),p:[0,0,0],c:'#ffd23c',e:1.2},...[0,1,2].flatMap(i=>{const a=i*2.0944;return[{g:new T.BoxGeometry(1.5,4.9,.4),p:[Math.sin(a)*3.1,-Math.cos(a)*3.1,0],r:[0,0,a],c:i?'#3be0c8':'#ff4f8a',e:.75},{g:new T.BoxGeometry(1.9,.5,.6),p:[Math.sin(a)*5.4,-Math.cos(a)*5.4,0],r:[0,0,a],c:'#ffffff',e:1.6}]})]),solid));const w=o.w+1.5,s=Math.sign(h.x0);g.add(new T.Mesh(merge([box(.8,13,.8,s*w,6,.9,'#e4e0f4'),box(w-Math.abs(h.x0),.6,.5,s*(w+Math.abs(h.x0))/2,6,.9,'#e4e0f4')]),solid))}
    if(h.kind==='glove'){mv=new T.Group;const s=h.x0,gl=new T.Mesh(merge([{g:new T.SphereGeometry(2.1,18,14),s:[1.12,1,1],c:'#e0122c',e:.12},{g:new T.SphereGeometry(.85,12,10),p:[s*-.2,1.5,1.4],s:[1.4,.8,.9],c:'#e0122c',e:.12},{g:new T.CylinderGeometry(1.35,1.5,1.7,16).rotateZ(Math.PI/2),p:[s*2.5,0,0],c:'#ffffff',e:.25},{g:new T.TorusGeometry(1.5,.2,6,18).rotateY(Math.PI/2),p:[s*1.8,0,0],c:'#ffc93c',e:.6}]),solid),
        sp=new T.Mesh(merge([...Array(13)].map((_,i)=>({g:new T.TorusGeometry(.62,.13,6,14).rotateY(Math.PI/2),p:[(i+.5)/13,0,0],s:[.09,1,1],c:'#dfe4f2',e:.3}))),solid);mv.add(gl);g.add(sp);h.sp=sp;const k=HK(),G0=kartGeo(k),kg=new T.Group;kg.add(new T.Mesh(G0.body.clone(),new T.MeshPhysicalMaterial({color:C('#ffb400'),roughness:.35})),new T.Mesh(G0.dark.clone(),darkM),new T.Mesh(G0.light.clone(),glowM));kg.scale.setScalar(1.7);kg.position.set(s*(o.w+8.2),1.2,0);kg.rotation.y=s*Math.PI/2;g.add(kg,new T.Mesh(merge([box(8,1.4,7,s*(o.w+8),.4,0,'#5b35b0'),box(8.2,.25,7.2,s*(o.w+8),1.15,0,'#ffc93c',1.2),box(.5,.5,.5,s*(o.w+4.4),1.5,3,'#ff2a4a',2.4),box(.5,.5,.5,s*(o.w+4.4),1.5,-3,'#ff2a4a',2.4)]),solid));h.kg=kg}
    if(h.kind==='glove'){const s=h.x0,a=h.s-12,b=h.s+4,wm=punchM.clone();wm.uniforms=Object.assign({},U,{uP:val(0),uB:val(new T.Vector3(a,b,h.amp+2.5))});const rn=new T.Mesh(ribbon(a,b,()=>[[s*(o.w-h.amp-2.5),.07,0],[s*(o.w-.3),.07,1]]),wm);rn.renderOrder=2;rn.frustumCulled=false;world.add(tag(rn,LS,LR));h.rn=rn}
    if(h.kind==='ship'){mv=new T.Group;const hull=loft([[-7.5,.5,1.4,2.4,2.6],[-6,1.7,.2,1.7,1.8],[-2,2.3,-.5,1.1,1.15],[2,2.3,-.5,1.1,1.15],[6,1.7,.2,1.7,1.8],[7.5,.5,1.4,2.4,2.6]],.95).rotateY(Math.PI/2),b=new T.Mesh(merge([{g:hull,c:'#7a3a1e'},box(13,.35,4.7,0,1.35,0,'#ffc93c',.9),...[-4,-1.4,1.4,4].flatMap(x=>[-1,1].map(z=>box(.9,1.3,.7,x,2,z*1,z>0?'#ff4f8a':'#3be0c8',.4))),{g:new T.ConeGeometry(.9,2.6,8),p:[7.4,3.4,0],r:[0,0,-.5],c:'#ffc93c',e:.6},{g:new T.ConeGeometry(.9,2.6,8),p:[-7.4,3.4,0],r:[0,0,.5],c:'#ffc93c',e:.6}]),solid),a=new T.Mesh(merge([-1,1].flatMap(z=>[-1,1].map(x=>({g:new T.CylinderGeometry(.2,.2,17.4,6),p:[x*2.4,-8.4,z*2.7],r:[0,0,x*.28],c:'#e8e4f6',e:.2})))),solid);b.position.y=-17.4;mv.add(b,a);mv.position.y=19.6;const w=o.w+5;
      g.add(new T.Mesh(merge([...[-1,1].flatMap(z=>[-1,1].map(x=>({g:new T.CylinderGeometry(.45,.7,25,8),p:[x*w*.5,8.6,z*4.6],r:[0,0,x*Math.atan2(w,24)],c:'#e8e4f6'}))),{g:new T.CylinderGeometry(.6,.6,11,10).rotateX(Math.PI/2),p:[0,19.6,0],c:'#ffc93c',e:.8},...[-1,1].map(z=>({g:new T.OctahedronGeometry(1.6),p:[0,20.6,z*5.4],c:'#ff4f8a',e:1.8}))]),solid))}
    if(h.kind==='log')mv=new T.Mesh(lg,solid);
    if(h.kind==='cargo'){mv=new T.Mesh(cg,solid);const w=o.w+2.4;g.add(new T.Mesh(merge([box(.9,13,.9,-w,6.4,0,'#ff5a2c',.15),box(.9,13,.9,w,6.4,0,'#ff5a2c',.15),box(w*2+2,1.1,1.6,0,13,0,'#ff5a2c',.15),box(w*2,.12,.1,0,12.3,.8,'#ffe6a0',1.6)]),solid))}
    if(h.kind==='hammer'){mv=new T.Group;const a=new T.Mesh(merge([box(.34,9.6,.34,0,-4.8,0,'#5c7ea8')]),solid),b=new T.Mesh(hg,iceTM);b.position.y=-10.1;mv.add(a,b);mv.position.y=12;const w=o.w+1.9;g.add(new T.Mesh(merge([box(.7,13.4,.7,-w,6.2,0,'#4a6a94'),box(.7,13.4,.7,w,6.2,0,'#4a6a94'),box(w*2+1.6,.9,.9,0,12.6,0,'#4a6a94'),box(w*2,.1,.1,0,12.1,.5,'#9fe4ff',1.8)]),solid))}
    g.add(mv);g.traverse(x=>x.frustumCulled=false);world.add(tag(g,LS,LR));hazT.push({h,g,mv})}BR=null;
  hazTick(0)}
// 시각 t에 장애물이 어디 있는지 [옆 위치, 닿지 않는 때인지, 주기 안 진행]. 모든 폰에서 같은 값이 나온다
const XK={met:1,bolt:1,glove:1,crush:1,mill:1,paw:1,err:1};
function hazAt(h,t){const K=h.kind==='paw'?'crush':h.kind;if(K==='err')return[h.x0,wallFake(h)===h.lane,0];if(K==='mill'){const a=((t/h.per+h.ph)*Math.sign(h.x0)*6.2832)%2.0944,q=(a+2.0944)%2.0944-1.0472;return[h.x0+6*Math.tan(q),Math.abs(q)>.5,q]}if(K!=='met'&&K!=='bolt'&&K!=='glove'&&K!=='crush')return[h.x0+h.amp*Math.sin(t/h.per*6.2832+h.ph),false,0];const c=t/h.per+h.ph,n=Math.floor(c),p=c-n;
  if(K==='glove'){const s=h.x0,e=p<.42?0:p<.48?1-(1-(p-.42)/.06)**3:p<.58?1:1-ss(.58,.78,p);return[s*(h.w+3.2)-s*e*(h.w+3.2-(h.w-h.amp)),e<.12,p,e]}
  if(K==='crush')return[h.x0,!(p>.47&&p<.8),p];
  return[h.x0+h.amp*(h1(n*1.37+h.s)*2-1),K==='met'?!(p>.6&&p<.92):!(p>.6&&p<.75),p]}
function xHaz(q,t){const {h,g,mv}=q,[x,off,p,e]=hazAt(h,t),near=Math.abs(lapS(h.s)-lapS(me.s))<170;h.vx=(x-(h.lx??x))*60;h.lx=x;h.x=x;h.off=off;
  if(h.kind==='err')return;if(h.kind==='mill'){mv.rotation.z=(t/h.per+h.ph)*Math.sign(h.x0)*6.2832;return}
  if(h.kind==='crush'||h.kind==='paw'){const y=h.kind==='paw'?(p<.3?17+Math.sin(t*2+h.ph*9)*.5:p<.42?17+3*ss(.3,.42,p):p<.5?20*(1-((p-.42)/.08)**2):p<.74?0:17*ss(.74,.98,p)):p<.42?8.4+Math.sin(p*60)*.05*(p>.3?1:0):p<.5?8.4*(1-((p-.42)/.08)**2):p<.74?0:8.4*ss(.74,.98,p);mv.position.set(h.x0+(h.kind==='paw'?(feat.cats[0]||{sd:1}).sd*26*(1-ss(.04,.34,p)+ss(.78,.98,p)):0),y+.1,0);h.rn.visible=p>.1&&p<.55;h.rn.material.uniforms.uP.value=cl((p-.1)/.38,0,1);if(h.pp<.5&&p>=.5&&p<.7&&near&&mode==='race'){const d=Math.abs(lapS(h.s)-lapS(me.s)),k=cl(1-d/110,0,1),P0=at(h.s,h.x0,.4,new V3);ring(P0,6,.4,[2.4,.6,1.2],1);for(let i=0;i<5;i++)puff(P0.clone(),new V3((Math.random()-.5)*14,2+Math.random()*3,(Math.random()-.5)*14),.7+Math.random()*.5,.5,.6,4);jolt(0,-3.4*k,0,0,-4*k);if(k>.4)buzz(24);if(on()){tone('sine',110,30,.3,.9*k+.02);hit(S.ac.currentTime,.16,.7*k+.02,600,'lowpass',S.m)}}h.pp=p;return}
  if(h.kind==='glove'){const w=ss(.08,.38,p),k=p>.1&&p<.42?Math.sin(t*70)*.16*w:0,s=h.x0,b=s*(h.w+5.4);h.rn.visible=p>.08&&p<.6;h.rn.material.uniforms.uP.value=cl((p-.08)/.36,0,1);mv.position.set(x+k+s*(p<.42?w*1.1:0),2.5,0);mv.scale.setScalar(1+.18*(e||0));h.sp.position.set(mv.position.x+s*3,2.5,0);h.sp.scale.x=Math.max(.2,Math.abs(b-mv.position.x)-3)*s;h.kg.rotation.z=-s*.12*(e||0);if(h.pe<.5&&e>=.5&&near&&mode==='race'&&on()){tone('sine',190,60,.16,.5);hit(S.ac.currentTime,.1,.3,500,'bandpass',S.m)}h.pe=e;return}
  mv.position.set(x,0,0);h.rn.visible=p>.12&&p<.62;h.rn.material.uniforms.uP.value=cl((p-.12)/.48,0,1);
  if(h.kind==='met'){const f=ss(.47,.6,p),y=p<.6?lerp(150,1.3,(p-.44)/.16):p>.92?1.3-(p-.92)*60:1.3;h.ro.visible=p>.44&&p<.97;h.ro.position.set(p<.6?(1-(p-.44)/.16)*46:0,y,p<.6?-(1-(p-.44)/.16)*70:0);if(p<.6)h.ro.rotation.set(t*7,t*5,0)}
  else{h.ro.visible=p>.6&&p<.76;const w=cl((.76-p)/.16,0,1);h.ro.scale.set(w,1,w)}
  if(h.pp<.6&&p>=.6&&p<.8&&near&&(mode==='race'||mode==='menu')){const P0=at(h.s,x,1,new V3),k=cl(1.15-Math.abs(lapS(h.s)-lapS(me.s))/130,0,1);const cc=h.kind==='met'?[2.6,.9,.2]:[.8,1.8,3];ring(P0,9,.5,cc,1);ring(P0,5,.35,cc);for(let i=0;i<9;i++)puff(P0.clone(),new V3((Math.random()-.5)*16,3+Math.random()*9,(Math.random()-.5)*16),1.2+Math.random(),.9+Math.random()*.5,.7,5);if(h.kind==='met')shatter(P0,14,1,new V3(0,3,0),12);else flash=Math.max(flash,.2*k);if(mode==='race'){jolt(0,-5*k,0,(Math.random()-.5)*2*k,-8*k);if(k>.3)buzz(Math.round(40*k));if(on()){tone('sine',h.kind==='met'?90:140,26,.5,1.1*k+.05);hit(S.ac.currentTime,h.kind==='met'?.5:.9,.9*k+.05,h.kind==='met'?500:1400,'lowpass',S.m)}}}h.pp=p;
  }
// 떨어지는 운석의 꼬리와 불
function hazGlow(t){for(const {h,g,mv} of hazT){if(h.kind==='ship'){const d=lapS(h.s)-lapS(me.s);mv.visible=!(mode==='race'&&d<1&&d>-18);continue}if(h.kind!=='met'||!h.ro.visible)continue;h.ro.getWorldPosition(tv);const q=h.pp<.6;if(q){const a=tv.clone();for(let i=0;i<16;i++){const k=i/16;const b=tv2.set(46,146,-70).applyQuaternion(g.quaternion).multiplyScalar(k*.2);addG(a.x+b.x,a.y+b.y,a.z+b.z,0,3*(1-k),1.1*(1-k),.18*(1-k),3.4-2*k,3.4-2*k,0)}}else for(let i=0;i<8;i++){const p=(t*1.4+h1(i))%1;addG(tv.x+(h1(i+4)-.5)*3,tv.y+1+p*3.4,tv.z+(h1(i+9)-.5)*3,0,2.3*(1-p),.7*(1-p),.1,1.5-p,1.5-p,0)}}}
const tv2=new V3;
function hazTick(t){const o_=BR;BR=null;hazTick_(t);BR=o_}
function hazTick_(t){for(const q of hazT)if(XK[q.h.kind])xHaz(q,t);for(const {h,mv} of hazT){if(XK[h.kind])continue;const a=t/h.per*6.2832+h.ph;h.x=h.x0+h.amp*Math.sin(a);h.vx=h.amp*6.2832/h.per*Math.cos(a);if(h.hit>0)h.hit-=.016;if(mapMove[h.kind]){mapMove[h.kind](h,mv,t);continue}
  if(h.kind==='ball'){mv.position.set(h.x,1.75,0);mv.rotation.set(0,0,-h.x/1.75)}else if(h.kind==='log'){mv.position.set(h.x,1.08,0);mv.rotation.set(0,0,-h.x/1.08)}
  else if(h.kind==='cargo'){mv.position.set(h.x,2.05,0);mv.rotation.set(0,Math.sin(a*.5)*.1,-h.x*.022)}else if(h.kind==='ship')mv.rotation.z=Math.asin(cl(h.x/17.4,-.95,.95));else{const d=h.x-h.x0;mv.position.x=h.x0;mv.rotation.z=Math.asin(cl(d/10.1,-.95,.95))}}}

/* 노면 판정 */
const gapAt=s=>{s=lapS(s);for(const g of feat.gaps)if(s>g.a&&s<g.b&&same(g))return g;return null};
const rampAt=(s,x)=>{s=lapS(s);for(const r of feat.ramps)if(s>=r.a&&s<=r.b&&x>r.l0-.6&&x<r.l1+.6&&same(r))return r;return null};
const openAt=(s,sd)=>{s=lapS(s);for(const o of feat.opens)if(s>o.a&&s<o.b&&same(o)&&(!o.sd||o.sd===sd))return true;return false};
const forkAt=(s,pre=0)=>{s=lapS(s);for(const f of feat.forks)if(s>f.a-pre&&s<f.b)return f;return null};
const slickAt=(s,x)=>{s=lapS(s);for(const p of feat.slicks)if(s>p.a&&s<p.b&&x>p.l&&x<p.r)return true;return false};
// 높이: q.h는 길 위로 뜬 높이. 점프대 끝에서 솟고, 길이 갑자기 꺼지면 저절로 뜬다
const GR=19;
const canAt=s=>{if(!feat.cans.length)return null;s=lapS(s);for(const c of feat.cans)if(s>=c.a&&s<=c.b)return c;return null};
/* 허공 징검다리와 구멍 뚫린 길. 정답 칸은 판마다(xSeed), 바퀴마다 다르고 팀전에서는 모두에게 같다 */
let xSeed=1;const hopAt=s=>{if(!feat.hops.length)return null;s=lapS(s);for(const h of feat.hops)if(s>=h.a&&s<h.b)return h;return null},mazeAt=s=>{if(!feat.mazes.length)return null;s=lapS(s);for(const h of feat.mazes)if(s>=h.a&&s<h.b)return h;return null};
const lapOf=s=>LAP?Math.max(0,Math.floor(s/LAP+1e-6)):0;
// 이어지는 칸은 반드시 바로 옆이거나 같은 줄이라 항상 갈 수 있다
const chain=(h,lp,k)=>h.c[lp]||(h.c[lp]=(()=>{const L=[1];for(let i=1;i<=h.n;i++){if(i===1||h.zap&&i===2){L.push(1);continue}const p=L[i-1],r=h1(xSeed*.731+i*3.17+lp*29.3+k*11.9+h.id*53.1);L.push(p===1?(r<.44?0:r<.88?2:1):r<.86?1:p)}return L})());
const hopT=()=>mode==='race'?raceT:time;
// solo: 발판이 하나뿐이고 길 폭 전체를 오간다. dt는 앞날의 위치를 볼 때 쓴다
const hopX=(h,i,lp,ln=chain(h,lp,1)[i],dt=0)=>h.solo?(i<1||i>=h.n?0:Math.sin((hopT()+dt)*((h.solo>8?2:1.6)+.5*h1(i*3.3+xSeed*.1))+i*2.1+xSeed)*h.solo*Math.min(1,.45+i*.14)):(ln-1)*8.6+(h.mv&&i>0&&i<h.n?Math.sin(hopT()*1.9+i*2.3)*h.mv*(1+.35*lp):0);
// 처음에 초록으로 보이는 칸. 배신하는 줄에서는 진짜 바로 옆의 가짜가 초록으로 빛나다가 FLIP 거리에서 정체를 드러낸다
const FLIP=.86,lieAt=(h,i,lp)=>{const r=chain(h,lp,1)[i];if(!h.lie||i<2||i>=h.n||h1(xSeed*.53+i*4.7+lp*8.9+h.id*23)>=h.lie)return r;return r===1?(h1(xSeed*.29+i*9.1)<.5?0:2):1};
// 번개가 칠 때만 정답이 보이는 발판: h.zap초마다 앞쪽 30% 동안 켜진다
const zapOn=h=>(hopT()/h.zap)%1<.3;
// 칸의 겉모습: 0 물음표, 1 초록, 2 빨강, 3 떨고 있는 초록(곧 배신). d는 그 줄까지 남은 거리
const podSee=(h,i,lp,l,d)=>{const r=chain(h,lp,1)[i];if(h.solo)return l===r?1:0;if(h.zap){if(i<3)return l===r?1:0;return d<3.3*h.L&&zapOn(h)?(l===r?1:2):0}if(h.mem)return h.bad[i+'/'+l]?2:l===r&&(i<2||h.hit[i])?1:0;if(d>=h.rev*h.L*(lp?.9:1))return 0;const f=lieAt(h,i,lp);if(f===r||d<FLIP*h.L)return l===r?1:2;return l===f?3:2};
const mazeOn=(h,i,ln,lp)=>i<=0||i>=h.n-0||chain(h,lp,2)[i]===ln||h1(xSeed*.317+i*7.7+ln*2.9+lp*17.1+h.id)<.1;
function mazeHole(s,x){const h=mazeAt(s);if(!h)return false;const r=(lapS(s)-h.a)/h.L,i=Math.floor(r),u=(r-i)*h.L,W3=HWs(s)*2/3,lp=lapOf(s),ln=q=>cl(Math.floor((q+W3*1.5)/W3),0,2);
  for(const dx of[0,-.55,.55])for(const k of u<1.2?[i-1,i]:u>h.L-1.2?[i,i+1]:[i])if(mazeOn(h,k,ln(x+dx),lp))return false;return true}
const newSeed=v=>{xSeed=v;for(const h of feat.hops){h.c={};h.hit={};h.bad={}}for(const h of feat.mazes)h.c={}};
function hopAir(q,dt,hp){const r=(lapS(q.s)-hp.a)/hp.L,i=cl(Math.floor(r),0,hp.n-1),u=cl(r-i,0,1),lp=lapOf(q.s);let ev;q.can=null;
  if(q.hp!==hp||q.hi!==i){const first=q.hp!==hp;q.hp=hp;q.hi=i;ev=first&&i===0?'hop0':'hop';if(i>0){const X=hopX(hp,i,lp);if(q===me){if(Math.abs(q.x-X)>4.2){q.hb=[hp,i,lp,[0,1,2].some(l=>Math.abs(q.x-hopX(hp,i,lp,l))<4.2)];return'miss'}}else if(q.race&&h1(xSeed+i*5.1+lp*3.3+q.i*17.7+hp.id*7.1)<.1){q.slow=1.1;ev='amiss'}}}
  q.slow=Math.max(0,(q.slow||0)-dt);q.v=damp(q.v,(hp.v+lp*3)*(q.slow>0?.3:1),q.slow>0?9:7,dt);q.h=4*hp.H*u*(1-u);q.vy=4*hp.H*(1-2*u)/hp.L*q.v;q.air=true;q.at=.1;return ev}
// 발사 구간은 정해진 포물선을 그린다. 뒤집힌 길에서는 노면에 붙어 달린다
// 발사 궤적. 'fall'은 맵 밑으로 떨어지다가 어느 순간 하늘 위에서 다시 떨어진다
const FU=.43,canY=(cn,u)=>cn.kind==='fall'?u<FU?-cn.H*.4*(u/FU)**2:cn.H*.62*(1-((u-FU)/(1-FU))**1.7):4*cn.H*u*(1-u),canD=(cn,u)=>cn.kind==='fall'?u<FU?-cn.H*.8*u/FU/FU:-cn.H*.62*1.7*((u-FU)/(1-FU))**.7/(1-FU):4*cn.H*(1-2*u);
function air(q,dt){const cn=canAt(q.s);
  if(cn){const L=cn.b-cn.a,u=cl((lapS(q.s)-cn.a)/L,0,1),was=q.can,cu0=q.cu||0;q.can=cn;q.cu=u;q.v=damp(q.v,cn.v,was?6:20,dt);q.h=canY(cn,u);q.vy=canD(cn,u)/L*q.v;if(cn.kind==='fall'&&q===me&&u>=FU&&cu0<FU){pxK=1.5;camI=true;if(on()){tone('square',90,1900,.3,.16);tone('sawtooth',1600,120,.35,.12)}pop('위에서 다시 시작합니다','sm b2')}q.air=true;q.at=(was?q.at:0)+dt;return was?undefined:'launch'}
  const hp=hopAt(q.s);if(hp)return hopAir(q,dt,hp);if(q.hp){q.hp=null;q.h=0;q.vy=0;q.air=false;q.imp=9;return'land'}
  if(q.can){q.can=null;q.h=0;q.vy=0;q.air=false;q.imp=14;return'land'}
  if(X3&&sample(q.s).st>.4){q.h=q.h||0;q.vy=q.vy||0;q.rp=null;const ho=q===me&&feat.mazes.length&&mazeHole(q.s,q.x);if(ho&&!q.air){q.air=true;q.at=0;q.vy=0}if(!q.air){q.h=damp(q.h,0,18,dt);return}q.at+=dt;q.vy-=GR*1.3*dt;q.h+=q.vy*dt;if(q.h<-5)return'fall';if(q.h<=0&&!ho&&(!mazeAt(q.s)||q.h>-.55)){q.imp=-q.vy;q.h=q.vy=0;q.air=false;return'land'}return}
  const r=rampAt(q.s,q.x),v0=gapAt(q.s),s=lapS(q.s);let gy=0;q.h=q.h||0;q.vy=q.vy||0;
  if(r)gy=r.h*Math.pow((s-r.a)/(r.b-r.a),1.35);
  if(q.rp&&!r&&q.h>q.rp.h*.6&&q.v>12){q.vy=q.rp.vy*(.8+.2*Math.min(1,q.v/60));q.air=true;q.at=0;q.rp=null;return'jump'}
  if(r&&!q.air&&q.h<gy+.5){q.h=gy;q.vy=0;q.rp=r;return}
  if(!r)q.rp=null;
  const dg=(sample(q.s+5).g-sample(q.s-5).g)/10,acc=-GR-q.v*q.v*dg;
  if(!q.air&&!v0){if(acc>2&&q.v>30){q.air=true;q.at=0;q.vy=1}else{q.h=damp(q.h,0,18,dt);return}}
  if(!q.air){q.air=true;q.at=0}
  q.at+=dt;q.vy+=acc*dt;q.h+=q.vy*dt;
  if(q.h<=gy&&!v0&&q.h>-1.6){const i=-q.vy;q.h=gy;q.vy=0;q.air=false;q.imp=i;return'land'}
  if(q.h<-7)return'fall'}
// 갈림길 섬이 있으면 가까운 쪽 길로
function pickSide(q){const f=forkAt(q.s,85);if(f&&q.tx>f.l-1.4&&q.tx<f.r+1.4)q.tx=q.x<(f.l+f.r)/2?f.l-1.7:f.r+1.7}

/* 미니맵 */
let mapF=null;
function mapDraw(c){const el=$('map');el.toggleAttribute('hidden',!!c.city);$('track').toggleAttribute('hidden',!c.city);if(c.city)return;const n=trk.n,i0=LAP?0:Math.round(-S0/DS),i1=LAP?n:Math.round((c.len-S0)/DS);let a=1e9,b=-1e9,d=1e9,e=-1e9;for(let i=i0;i<i1;i++){a=Math.min(a,trk.x[i]);b=Math.max(b,trk.x[i]);d=Math.min(d,trk.z[i]);e=Math.max(e,trk.z[i])}
  mapA=null;const k=88/Math.max(b-a,e-d),ox=50-(a+b)/2*k,oy=50-(d+e)/2*k;mapF=(x,z)=>[x*k+ox,z*k+oy];const P=[];for(let i=i0;i<i1;i+=3)P.push(mapF(trk.x[i],trk.z[i]).map(v=>v.toFixed(1)).join());
  const cx_=feat.brs.map(q=>{const L=[];for(let i=0;i<=q.n;i+=4)L.push(mapF(q.T.x[i],q.T.z[i]).map(v=>v.toFixed(1)).join());return`<polyline points="${L.join(' ')}" fill="none" stroke="#ffd23c" stroke-width="2" stroke-dasharray="3 2.4"/>`}).join('');
  const g=cx_+feat.gaps.filter(g=>!g.br).map(g=>{const p=at((g.a+g.b)/2,0,0,new V3),q=mapF(p.x,p.z);return`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.4" fill="#1b0f3a" stroke="#ffd23c" stroke-width="1.6"/>`}).join('');
  el.innerHTML=`<svg viewBox="0 0 100 100"><g fill="none" stroke-linejoin="round" stroke-linecap="round"><${LAP?'polygon':'polyline'} points="${P.join(' ')}" stroke="rgba(27,15,58,.75)" stroke-width="8"/><${LAP?'polygon':'polyline'} points="${P.join(' ')}" stroke="rgba(255,255,255,${c.hill?.3:.92})" stroke-width="${c.hill?2:3.6}"/>${c.hill?'<polyline class="ah" stroke="#fff" stroke-width="4"/>':''}</g>${g}${c.hill?(()=>{const p=at(c.len,0,0,new V3),q=mapF(p.x,p.z).map(v=>v.toFixed(1));return`<path d="M${q[0]} ${q[1]}v-11l8 3.5l-8 3.5" fill="#ffd23c" stroke="#1b0f3a" stroke-width="1.6" stroke-linejoin="round"/>`})():''}${RC.map(k=>`<circle r="2.7" fill="${k}" stroke="#1b0f3a" stroke-width=".8"/>`).join('')}<circle r="4.6" fill="#ff3b4e" stroke="#fff" stroke-width="1.8"/></svg>`;mapDots=[...el.querySelectorAll('circle')].slice(feat.gaps.filter(g=>!g.br).length)}
let mapDots=[],mapA=null,mapN=0;
function mapTick(){if(course.city||!mapF)return;if(course.hill&&!(mapN++%8)){mapA=mapA||$('map').querySelector('.ah');const P=[];for(let s=Math.max(0,me.s-30);s<Math.min(course.len,me.s+520);s+=14){const o=sample(s);P.push(mapF(o.x,o.z).map(v=>v.toFixed(1)).join())}mapA.setAttribute('points',P.join(' '))}[...riv,me].forEach((q,i)=>{const p=q.car.position,m=mapF(p.x,p.z),d=mapDots[i];if(d&&q.car.visible!==undefined){const o=inBR(q.br,()=>Object.assign({},sample(q.s))),t=mapF(o.x+Math.cos(o.h)*q.x,o.z+Math.sin(o.h)*q.x);d.setAttribute('cx',t[0].toFixed(1));d.setAttribute('cy',t[1].toFixed(1))}})}
/* ---------- 빛무리 (한 번에 그리는 가산 스프라이트, 노면 반사 포함) ---------- */
const GN=700,gA=new Float32Array(GN*4),gB=new Float32Array(GN*4),gS=new Float32Array(GN*2);let gn=0;
const gG=new T.InstancedBufferGeometry;gG.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));gG.setIndex([0,1,2,0,2,3]);
const bA=new T.InstancedBufferAttribute(gA,4),bB=new T.InstancedBufferAttribute(gB,4),bS=new T.InstancedBufferAttribute(gS,2);
[bA,bB,bS].forEach(b=>b.setUsage(T.DynamicDrawUsage));gG.setAttribute('a',bA);gG.setAttribute('b',bB);gG.setAttribute('s',bS);
const gMat=mir=>mat(`attribute vec4 a,b;attribute vec2 s;varying vec2 q;varying vec3 c;uniform vec3 uCam;uniform float uFogD;
void main(){q=position.xy;vec3 p=a.xyz;vec2 z=s;float k=1.;${mir?'p.y=2.*a.w-p.y;z=vec2(s.x*.75,s.y*4.5);k=b.w;':''}
vec4 v=viewMatrix*vec4(p,1.);float d=length(p-uCam);k*=exp(-pow(d*uFogD*.55,1.6))*mix(1.,smoothstep(5.,30.,d),smoothstep(1.2,2.,s.x))${mir?'*smoothstep(170.,60.,d)*smoothstep(5.,24.,d)':''};v.xy+=q*z;${mir?'':'v.z+=min(.5,d*.02);'}c=b.rgb*k;gl_Position=projectionMatrix*v;}`,
`varying vec2 q;varying vec3 c;void main(){float r=dot(q,q);float g=exp(-r*5.)-.0067;gl_FragColor=vec4(c*max(g,0.)${mir?'':'+c*.8*exp(-r*40.)'},1.);}`,Object.assign({depthTest:!mir,transparent:!mir},ADD));
const glow=new T.Mesh(gG,gMat(0)),mirror=new T.Mesh(gG,gMat(1));glow.frustumCulled=mirror.frustumCulled=false;mirror.renderOrder=-4;glow.renderOrder=5;scene.add(glow,mirror);
function addG(x,y,z,gy,r,g,b,w,h,m){if(gn>=GN)return;const i=gn*4;gA[i]=x;gA[i+1]=y;gA[i+2]=z;gA[i+3]=gy;gB[i]=r;gB[i+1]=g;gB[i+2]=b;gB[i+3]=m;gS[gn*2]=w;gS[gn*2+1]=h;gn++}

/* ---------- 볼류메트릭 빛 ---------- */
// 가로등 아래 원뿔: 노이즈로 흩날리는 안개를 비춘다
const coneM=mat(`varying vec3 vW,vN;varying float vH;void main(){vec4 p=instanceMatrix*vec4(position,1.);vW=p.xyz;vN=normalize(mat3(instanceMatrix)*normal);vH=clamp(-position.y/9.,0.,1.);gl_Position=projectionMatrix*viewMatrix*p;}`,
`uniform vec3 uLC;varying vec3 vW,vN;varying float vH;void main(){vec3 V=uCam-vW;float D=length(V);V/=D;float e=pow(abs(dot(V,normalize(vN))),2.2);float n=texture2D(uNoise,vec2(vW.x+vW.z,vW.y)*.05+uTime*vec2(.05,.03)).r;
float k=e*pow(max(1.-vH,0.),1.5)*(.45+.9*n)*smoothstep(2.,9.,D)*exp(-pow(D*uFogD*.7,1.5))*(.55+uFogD*70.);gl_FragColor=vec4(uLC*k*.42,1.);}`,Object.assign({u:{uLC:val(C('#ffd9a0'))},side:T.DoubleSide,transparent:true},ADD));
const beamM=mat(`varying vec3 vW,vN;varying float vH;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vN=normalize(mat3(modelMatrix)*normal);vH=clamp(abs(position.x)/170.,0.,1.);gl_Position=projectionMatrix*viewMatrix*p;}`,
`varying vec3 vW,vN;varying float vH;void main(){vec3 V=normalize(uCam-vW);float e=pow(abs(dot(V,normalize(vN))),1.6);gl_FragColor=vec4(vec3(1.,.95,.75)*e*pow(max(1.-vH,0.),1.4)*.55,1.);}`,Object.assign({side:T.DoubleSide,transparent:true},ADD));
// 내 차 전조등 빛줄기
const headG=(()=>{const g=new T.CylinderGeometry(.1,1.9,15,18,1,true);g.translate(0,-7.5,0);g.rotateX(Math.PI/2);g.rotateX(.045);const a=g.clone();a.translate(-.64,.56,-2.1);const b=g.clone();b.translate(.64,.56,-2.1);return[a,b]})();
const headM=mat(`varying vec3 vW,vN;varying float vH;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vN=normalize(mat3(modelMatrix)*normal);vH=clamp((-position.z-2.1)/15.,0.,1.);gl_Position=projectionMatrix*viewMatrix*p;}`,
`varying vec3 vW,vN;varying float vH;void main(){vec3 V=normalize(uCam-vW);float e=pow(abs(dot(V,normalize(vN))),1.4);float n=texture2D(uNoise,vW.xz*.09+vW.y*.2+uTime*.06).r;gl_FragColor=vec4(vec3(1.,.93,.8)*e*pow(max(1.-vH,0.),1.6)*(.3+n)*(.05+uFogD*18.),1.);}`,Object.assign({side:T.DoubleSide,transparent:true},ADD));

/* ---------- 입자: 눈발, 큰 눈송이, 연기 ---------- */
const FN=2000,fG=new T.BufferGeometry,fp=new Float32Array(FN*6),fe=new Float32Array(FN*2);
{const r=rng(3);for(let i=0;i<FN;i++){const p=[r()*44,r()*26,r()*70];fp.set(p,i*6);fp.set(p,i*6+3);fe[i*2+1]=1}}
fG.setAttribute('position',new T.BufferAttribute(fp,3));fG.setAttribute('e',new T.BufferAttribute(fe,1));
const fallU={uOff:val(new V3),uVel:val(new V3),uFwd:val(new V3),uA:val(1),uFC:val(new V3(1,1,1))};
const fall=new T.LineSegments(fG,mat(`attribute float e;uniform vec3 uOff,uVel,uCam,uFwd;varying float vA;
void main(){vec3 B=vec3(44.,26.,70.);vec3 c=uCam+uFwd*30.;vec3 p=mod(position+uOff-c,B)-B*.5+c;p+=uVel*e;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;vA=smoothstep(1.,6.,d)*smoothstep(62.,20.,d)*(e>.5?.15:1.);gl_Position=projectionMatrix*v;}`,
`varying float vA;uniform float uA;uniform vec3 uFC;void main(){gl_FragColor=vec4(mix(uFC,uHor,.25)*vA*uA,1.);}`,Object.assign({u:fallU,transparent:true},ADD)));
fall.frustumCulled=false;fall.renderOrder=6;scene.add(fall);
const bk=new T.BufferGeometry;{const r=rng(12),p=new Float32Array(150*3);for(let i=0;i<150;i++)p.set([r()*18,r()*11,r()*24],i*3);bk.setAttribute('position',new T.BufferAttribute(p,3))}
const flake=new T.Points(bk,mat(`uniform vec3 uOff,uCam,uFwd;uniform float uPx;varying float vA;void main(){vec3 B=vec3(18.,11.,24.);vec3 c=uCam+uFwd*11.;vec3 p=mod(position+uOff*vec3(1.4,1.3,1.)-c,B)-B*.5+c;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;vA=smoothstep(.8,3.,d)*smoothstep(22.,9.,d)*.4;gl_Position=projectionMatrix*v;gl_PointSize=uPx*(.05+.05*fract(position.x*7.))/max(d,.5);}`,
`varying float vA;uniform float uA;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.95)*uA*vA*smoothstep(1.,.55,r)*(.6+.4*smoothstep(.3,.85,r)),1.);}`,Object.assign({u:Object.assign({uPx:val(900)},fallU),transparent:true},ADD)));
flake.frustumCulled=false;flake.renderOrder=7;scene.add(flake);
// 연기와 눈보라: 노이즈로 가장자리를 깎은 반투명 입자
const SN=170,sA=new Float32Array(SN*4),sB=new Float32Array(SN*4),sG=new T.InstancedBufferGeometry;sG.setAttribute('position',gG.attributes.position);sG.setIndex([0,1,2,0,2,3]);
const sbA=new T.InstancedBufferAttribute(sA,4),sbB=new T.InstancedBufferAttribute(sB,4);sbA.setUsage(T.DynamicDrawUsage);sbB.setUsage(T.DynamicDrawUsage);sG.setAttribute('a',sbA);sG.setAttribute('b',sbB);
const smoke=new T.Mesh(sG,mat(`attribute vec4 a,b;varying vec2 q;varying vec4 c;varying float r;void main(){q=position.xy;c=b;r=fract(a.w*3.7+a.x*.13);vec4 v=viewMatrix*vec4(a.xyz,1.);v.xy+=q*a.w;v.z+=a.w*.4;gl_Position=projectionMatrix*v;}`,
`varying vec2 q;varying vec4 c;varying float r;void main(){float n=texture2D(uNoise,q*.16+vec2(r,r*3.1)).r*.65+texture2D(uNoise,q*.42+r).r*.35;float d=length(q);float a=smoothstep(1.,.2,d+(n-.5)*1.1)*c.a;vec3 l=c.rgb*(uAmb*.8+uKey*(.25+.45*clamp(q.y*.5+n,0.,1.)));gl_FragColor=vec4(l,a);}`,OVER));
smoke.frustumCulled=false;smoke.renderOrder=4;scene.add(smoke);const puffs=[];
const puff=(p,v,z,t,a,g)=>{if(puffs.length<SN-4)puffs.push({p,v,z,t,l:t,a,g})};

/* ---------- 그림자 지도와 평면 반사 ---------- */
const shRT=new T.WebGLRenderTarget(1024,1024,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});shRT.depthTexture=new T.DepthTexture(1024,1024,T.UnsignedIntType);U.uShT.value=shRT.depthTexture;
const shC=new T.OrthographicCamera(-34,34,34,-34,1,150);shC.layers.set(LS);const shM=new T.MeshDepthMaterial({side:T.DoubleSide});
const BIAS=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
function shadowPass(){const c=U.uCarP.value,d=U.uCarD.value,L=U.uL.value;shC.position.set(c.x+d.x*20+L.x*80,c.y+L.y*80,c.z+d.z*20+L.z*80);shC.lookAt(c.x+d.x*20,c.y,c.z+d.z*20);shC.updateMatrixWorld();
  U.uShM.value.copy(BIAS).multiply(shC.projectionMatrix).multiply(shC.matrixWorldInverse);scene.overrideMaterial=shM;U.uShT.value=null;R.setRenderTarget(shRT);R.clear();R.render(scene,shC);scene.overrideMaterial=null;U.uShT.value=shRT.depthTexture}
const rfRT=new T.WebGLRenderTarget(4,4,{type:FT,minFilter:T.LinearFilter,magFilter:T.LinearFilter});U.uRef.value=rfRT.texture;
const vc=new T.PerspectiveCamera;vc.layers.set(LR);const pl=new T.Plane,cp4=new T.Vector4,q4=new T.Vector4,t1=new V3,t2=new V3;
function reflectPass(sc=scene){const P=U.uPP.value,N=U.uPN.value;
  t1.copy(cam.position).sub(P);const d=t1.dot(N);if(d<.05)return;vc.position.copy(cam.position).addScaledVector(N,-2*d);
  t2.set(0,0,-1).transformDirection(cam.matrixWorld).add(cam.position);t1.copy(t2).sub(P);t2.addScaledVector(N,-2*t1.dot(N));vc.up.set(0,1,0).transformDirection(cam.matrixWorld).reflect(N);vc.lookAt(t2);vc.far=cam.far;vc.projectionMatrix.copy(cam.projectionMatrix);vc.updateMatrixWorld();
  U.uRM.value.copy(BIAS).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(N,t1.copy(P).addScaledVector(N,-.05)).applyMatrix4(vc.matrixWorldInverse);cp4.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const m=vc.projectionMatrix,e=m.elements;
  q4.x=(Math.sign(cp4.x)+e[8])/e[0];q4.y=(Math.sign(cp4.y)+e[9])/e[5];q4.z=-1;q4.w=(1+e[10])/e[14];cp4.multiplyScalar(2/cp4.dot(q4));e[2]=cp4.x;e[6]=cp4.y;e[10]=cp4.z+1;e[14]=cp4.w;vc.projectionMatrixInverse.copy(m).invert();
  U.uRef.value=null;R.setRenderTarget(rfRT);R.clear();R.render(sc,vc);U.uRef.value=rfRT.texture}

/* ---------- 후처리: 블룸, 빛내림, 속도 버퍼 모션 블러, 색보정 ---------- */
const A0=new T.WebGLRenderTarget(4,4,{type:FT,samples:4,minFilter:T.LinearFilter,magFilter:T.LinearFilter});A0.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
const hr=()=>new T.WebGLRenderTarget(4,4,{type:FT,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),B0=hr(),B1=hr(),G0=hr(),G1=hr();
const pmat=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:PV,fragmentShader:'precision highp float;varying vec2 v;'+f,depthTest:false,depthWrite:false});
const brM=pmat({t:val(null)},`uniform sampler2D t;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(2.2));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.78,1.35,l),1.);}`);
const blM=pmat({t:val(null),d:val(new T.Vector2)},`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2;c+=(texture2D(t,v+d*1.4).rgb+texture2D(t,v-d*1.4).rgb)*.22;c+=(texture2D(t,v+d*3.3).rgb+texture2D(t,v-d*3.3).rgb)*.12;c+=(texture2D(t,v+d*5.4).rgb+texture2D(t,v-d*5.4).rgb)*.06;gl_FragColor=vec4(c,1.);}`);
const godM=pmat({t:val(null),z:val(null),s:val(new T.Vector2),k:val(0)},`uniform sampler2D t;uniform highp sampler2D z;uniform vec2 s;uniform float k;void main(){vec2 d=(s-v)/26.;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);vec2 p=v+d*j;vec3 c=vec3(0.);float w=1.;
for(int i=0;i<24;i++){if(p.x>0.&&p.y>0.&&p.x<1.&&p.y<1.){vec3 q=min(texture2D(t,p).rgb,vec3(4.));float l=max(q.r,max(q.g,q.b));c+=q*smoothstep(.62,1.5,l)*step(.99999,texture2D(z,p).r)*w;}w*=.955;p+=d;}gl_FragColor=vec4(c/24.*k*smoothstep(1.25,.2,length(s-v)),1.);}`);
const fiM=pmat({t:val(null),z:val(null),b:val(null),g:val(null),iv:val(new T.Matrix4),pv:val(new T.Matrix4),mb:val(0),n:val(0),a:val(1),hit:val(0),px:val(0),sz:val(new T.Vector2),fl:val(0),bs:val(.5),tm:val(0),lo:val(new V3),hi:val(new V3(1,1,1)),gr:val(new V3(1,.2,1))},`
uniform sampler2D t,b,g;uniform highp sampler2D z;uniform mat4 iv,pv;uniform float mb,n,a,hit,bs,tm,fl,px;uniform vec2 sz;uniform vec3 lo,hi,gr;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
void main(){vec4 o=texture2D(t,v);vec2 d=v-vec2(.5,.47);float r=length(d*vec2(min(a,1.)*1.25+.25,1.)),j=h(gl_FragCoord.xy+tm);vec3 c=o.rgb;
if(mb>0.){float de=texture2D(z,v).r;vec4 w=iv*vec4(v*2.-1.,de*2.-1.,1.);w/=w.w;vec4 q=pv*w;vec2 ve=(v-(q.xy/q.w*.5+.5))*mb;float l=length(ve);ve*=min(1.,.055/max(l,1e-5))*step(0.,q.w);
 if(l>.0008){vec3 s=vec3(0.);float k=0.;for(int i=0;i<10;i++){vec4 e=texture2D(t,v+ve*((float(i)+j)/10.-.5));float m=e.a+.0005;s+=min(e.rgb,vec3(6.))*m;k+=m;}c=mix(o.rgb,s/k,o.a);}}
if(n>.01){vec2 e=d*n*.011*smoothstep(.12,.6,r);c.r=mix(c.r,texture2D(t,v+e).r,.55*o.a);c.b=mix(c.b,texture2D(t,v-e).b,.55*o.a);}
if(px>1.){vec2 q=(floor(v*sz/px)+.5)*px/sz;c=texture2D(t,q).rgb;}
c+=texture2D(b,v).rgb*bs*(1.+.08*n)*(px>1.?.35:1.)+texture2D(g,v).rgb;c*=gr.z;
vec3 x=max(c-.68,0.);c=min(c,.68)+.32*(1.-exp(-x/.42)); // 필름 어깨
c=c*hi+lo*(1.-c)*(1.-c);float l=dot(c,vec3(.27,.6,.13));c=mix(vec3(l),c,gr.x);c=mix(c,c*c*(3.-2.*c),gr.y);if(px>1.){vec2 k=mod(floor(v*sz/px),2.);c=floor(c*9.+.5+(k.x*.5+k.y*.25-.375)*.3)/9.;}
c*=1.-.4*smoothstep(.45,.95,r);c+=(j-.5)*.022*(1.-l*.6);c+=vec3(.3,.03,.05)*hit*smoothstep(.2,.8,r);c=mix(c,vec3(1.,.97,.9),fl);gl_FragColor=vec4(c,1.);}`);
let W=1,H=1,PR=Math.min(devicePixelRatio||1,2),lvl=save.gfx==='low'?0:2;if(save.gfx==='low')PR=Math.min(PR,1);
/* 화면 방향: '가로'를 고르면 폰이 세로로 잠겨 있어도 화면 전체를 90도 돌려 그린다 */
let rot=false,typing=false,VW=1,keysOn=false;
const local=e=>rot?[e.clientY,VW-e.clientX]:[e.clientX,e.clientY];
const box2=el=>{const b=el.getBoundingClientRect();return rot?{left:b.top,right:b.bottom,top:VW-b.right,bottom:VW-b.left,width:b.height,height:b.width}:b};
function size(){VW=innerWidth||1;const vh=innerHeight||1;rot=save.view==='land'&&vh>VW&&!typing&&(matchMedia('(pointer:coarse)').matches||window.forceRot===true);W=rot?vh:VW;H=rot?VW:vh;
  const ap=$('app').style;ap.width=W+'px';ap.height=H+'px';ap.transform=rot?`translateX(${VW}px) rotate(90deg)`:'';document.body.classList.toggle('rot',rot);
  R.setPixelRatio(PR);R.setSize(W,H,false);const w=Math.round(W*PR),h=Math.round(H*PR);const sm=lvl?4:0;if(A0.samples!==sm){A0.dispose();A0.samples=sm}
  A0.setSize(w,h);for(const x of[B0,B1,G0,G1])x.setSize(w>>2||1,h>>2||1);const k=lvl>1?.5:.33;rfRT.setSize(Math.max(8,w*k|0),Math.max(8,h*k|0));cam.aspect=W/H;fiM.uniforms.a.value=W/H;flake.material.uniforms.uPx.value=h}
addEventListener('resize',size);size();
const VP=new T.Matrix4,PVP=new T.Matrix4;let first=true;
function blur(a,b,k,w,h){blM.uniforms.t.value=a.texture;blM.uniforms.d.value.set(k/w,0);pass(blM,b);blM.uniforms.t.value=b.texture;blM.uniforms.d.value.set(0,k/h);pass(blM,a)}
// sr: 차고 전시장처럼 다른 장면을 그릴 때 그 장면과 색보정 값. cut: 화면이 바뀐 뒤 지난 시간(어두웠다가 밝아진다)
let cut=9;
function draw(dt,ni,hit,tn,sr){const c=sr||course;cut+=dt;
  if(sr){U.uShK.value=0;U.uPl.value=lvl>0?1:0;if(lvl>0)reflectPass(sr.scene)}else if(lvl>0){shadowPass();U.uShK.value=(c.rain?.45:c.id==='blizz'?.35:.72);if(X3)U.uPl.value=0;else{reflectPass();U.uPl.value=1}}else U.uShK.value=U.uPl.value=0;
  R.setRenderTarget(A0);R.clear();R.render(sr?sr.scene:scene,cam);const w=B0.width,h=B0.height;
  brM.uniforms.t.value=A0.texture;pass(brM,B0);blur(B0,B1,1,w,h);blur(B0,B1,2.4,w,h);
  // 태양 쪽으로 번지는 빛내림
  const g=godM.uniforms;t1.copy(U.uSunD.value).multiplyScalar(900).add(cam.position);const fz=t2.copy(U.uSunD.value).dot(t1.clone().set(0,0,-1).transformDirection(cam.matrixWorld));t1.copy(U.uSunD.value).multiplyScalar(900).add(cam.position).project(cam);
  g.k.value=lvl>0?c.god*(1-tn)*ss(.1,.6,fz)*2.1:0;if(g.k.value>.01){g.t.value=A0.texture;g.z.value=A0.depthTexture;g.s.value.set(t1.x*.5+.5,t1.y*.5+.5);pass(godM,G0);blur(G0,G1,1,w,h)}else{R.setRenderTarget(G0);R.clear()}
  VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);const u=fiM.uniforms;u.iv.value.copy(VP).invert();u.pv.value.copy(first?VP:PVP);PVP.copy(VP);first=false;
  u.t.value=A0.texture;u.z.value=A0.depthTexture;u.b.value=B0.texture;u.g.value=G0.texture;u.mb.value=REDUCE||sr?0:.62*cl((1/60)/Math.max(dt,.004),.3,1.6);u.n.value=ni;u.hit.value=hit;u.fl.value=REDUCE||sr?0:Math.min(.06,flash*.12);u.bs.value=c.bloom;{const k=Math.max(pxZ*3.8,pxK*9);u.px.value=k>.6&&!sr?Math.max(1.2,k*A0.width/900):0;u.sz.value.set(A0.width,A0.height)}u.tm.value=time%7;
  u.lo.value.set(...c.grade[0]);u.hi.value.set(...c.grade[1]);u.gr.value.set(c.grade[2],c.grade[3],c.grade[4]*(sr?1:1-.74*darkV)*(REDUCE?1:.15+.85*ss(0,.28,cut)));pass(fiM,null)}
/* ---------- 타격감: 멈칫, 카메라 반동, 충격파, 파편, 겹친 충돌음 ---------- */
let hs=0,flash=0; // 히트스톱 남은 시간, 화면 번쩍임
const kv={x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0,vr:0,f:0,vf:0};
const jolt=(x,y,z,r=0,f=0)=>{kv.vx+=x;kv.vy+=y;kv.vz+=z;kv.vr+=r;kv.vf+=f};
function kickTick(dt){for(const [p,v,k,d] of[['x','vx',190,15],['y','vy',230,15],['z','vz',190,14],['r','vr',210,14],['f','vf',150,15]]){kv[v]+=(-k*kv[p]-d*kv[v])*dt;kv[p]+=kv[v]*dt}}
// 충격파 고리
const RN=14,rgA=new Float32Array(RN*4),rgB=new Float32Array(RN*4),rG=new T.InstancedBufferGeometry;rG.setAttribute('position',gG.attributes.position);rG.setIndex([0,1,2,0,2,3]);const rA=new T.InstancedBufferAttribute(rgA,4),rB=new T.InstancedBufferAttribute(rgB,4);rA.setUsage(T.DynamicDrawUsage);rB.setUsage(T.DynamicDrawUsage);rG.setAttribute('a',rA);rG.setAttribute('b',rB);
const ringM=mat(`attribute vec4 a,b;varying vec2 q;varying vec4 c;void main(){q=position.xy;c=b;vec4 v;if(b.w<0.){v=viewMatrix*vec4(a.xyz+vec3(q.x,0.,q.y)*a.w,1.);}else{v=viewMatrix*vec4(a.xyz,1.);v.xy+=q*a.w;v.z+=.6;}gl_Position=projectionMatrix*v;}`,
`varying vec2 q;varying vec4 c;void main(){float r=length(q),t=abs(c.w);float w=.05+.22*(1.-t);float k=smoothstep(w,0.,abs(r-.86+w*.5))*step(r,1.);float an=atan(q.y,q.x);float sp=c.w>0.?pow(abs(sin(an*7.+c.x*9.)),14.)*smoothstep(1.,.2,r)*(1.-t)*1.4:0.;gl_FragColor=vec4(c.rgb*(k+sp)*(1.-t)*(1.-t),1.);}`,Object.assign({transparent:true,side:T.DoubleSide},ADD));
const ringMesh=new T.Mesh(rG,ringM);ringMesh.frustumCulled=false;ringMesh.renderOrder=8;scene.add(ringMesh);const rings=[];
const ring=(p,z,l,c,flat)=>{if(rings.length>=RN)rings.shift();rings.push({p:p.clone(),z,l,t:0,c,flat})};
// 파편: 바닥에서 튕기는 조각
const DN=70,dbG=(()=>{const g=new T.TetrahedronGeometry(.5,0);return g})(),mk=(c,e)=>{const m=new T.InstancedMesh(merge([{g:dbG,c,e}]),solid,DN);m.frustumCulled=false;m.count=0;m.renderOrder=1;scene.add(tag(m,LS));return m},DB=[mk('#23242e',0),mk('#ff3b30',.3),mk('#f2f7ff',.1),mk('#8a5a34',0),mk('#9fe4ff',.35)],bits=[],bq=new T.Object3D;
function shatter(p,n,kind,v,up=6){for(let i=0;i<n&&bits.length<150;i++)bits.push({k:kind,p:p.clone().add(new V3((Math.random()-.5)*1.4,Math.random()*.9,(Math.random()-.5)*1.4)),v:v.clone().add(new V3((Math.random()-.5)*15,Math.random()*up+1.5,(Math.random()-.5)*15)),r:Math.random()*6,w:(Math.random()-.5)*24,z:.18+Math.random()*.42,t:1.1+Math.random()*.6,y:p.y})}
function hitTick(dt){kickTick(dt);flash=Math.max(0,flash-dt*5);for(let i=rings.length;i--;)if((rings[i].t+=dt/rings[i].l)>=1)rings.splice(i,1);
  for(let i=bits.length;i--;){const b=bits[i];if((b.t-=dt)<=0){bits.splice(i,1);continue}b.v.y-=24*dt;b.p.addScaledVector(b.v,dt);b.r+=b.w*dt;if(b.p.y<b.y-.4){b.p.y=b.y-.4;b.v.y*=-.42;b.v.x*=.7;b.v.z*=.7;b.w*=.6}}}
function hitDraw(){rings.forEach((r,i)=>{rgA.set([r.p.x,r.p.y,r.p.z,r.z*(.15+.85*(1-(1-r.t)**3))],i*4);rgB.set([...r.c.map(v=>v*.42*Math.min(1,4/r.z)),(r.flat?-1:1)*Math.max(.001,r.t)],i*4)});rG.instanceCount=rings.length;rA.needsUpdate=rB.needsUpdate=true;
  const n=DB.map(()=>0);for(const b of bits){const m=DB[b.k];if(n[b.k]>=DN)continue;bq.position.copy(b.p);bq.rotation.set(b.r,b.r*1.3,b.r*.7);bq.scale.setScalar(b.z*Math.min(1,b.t*3));bq.updateMatrix();m.setMatrixAt(n[b.k]++,bq.matrix)}DB.forEach((m,i)=>{m.count=n[i];m.visible=n[i]>0;m.instanceMatrix.needsUpdate=true})}
// 소리: 낮은 쿵 + 찌그러지는 잡음 + 쇳소리 + 유리
const on=()=>S.ac&&S.ac.state==='running';
function tone(type,f0,f1,l,g,at0=0){const a=S.ac,t=a.currentTime+at0,o=a.createOscillator(),q=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+l*.8);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(g,t+.004);q.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(q).connect(S.m);o.start(t);o.stop(t+l+.02)}
function boom(k,metal=1,glass=0){if(!on())return;const t=S.ac.currentTime;tone('sine',95+70*k,30,.22+.3*k,1.1*k);tone('triangle',220,60,.09,.8*k);hit(t,.1+.16*k,1.3*k,700+900*k,'lowpass',S.m);hit(t,.03,.9*k,2600,'highpass',S.m);
  if(metal)for(const [f,l] of[[389,.24],[631,.19],[1043,.15],[1722,.1]])tone('square',f*(.94+Math.random()*.12),f*.9,l*(.6+k*.7),.075*k*metal);
  if(glass)for(let i=0;i<7;i++)tone('sine',2400+Math.random()*4200,2000,.09+Math.random()*.12,.07*glass,.02+Math.random()*.2);
  const g=S.mu.gain;g.cancelScheduledValues(t);g.setValueAtTime(.34*(1-.65*k),t);g.linearRampToValueAtTime(.34,t+.45)}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
// 한 번의 충돌에 필요한 모든 반응을 세기 k(0~1)에 맞춰 낸다
function impact(p,k,o={}){hs=Math.max(hs,REDUCE?0:o.stop??(k>.3?.035+.075*k:0));flash=Math.max(flash,k>.45?k*.55:0);hitT=Math.max(hitT,o.good?0:k*.75);
  const f=U.uCarD.value,rx=-f.z,rz=f.x,sd=o.side||0,q=REDUCE?.25:1;jolt((rx*sd*9+f.x*(o.back||0)*13)*k*q,(o.up||3.5)*k*q,(rz*sd*9+f.z*(o.back||0)*13)*k*q,sd*1.5*k*q,(o.zoom||0)*k*q);
  ring(p,1.6+4.6*k,.26+.12*k,o.c||[1.7,1.35,.8]);if(k>.55)ring(p,2+7*k,.42,o.c||[1.2,.7,.35]);boom(Math.min(1,.25+k*.8),o.metal??1,k>.5?(o.glass??1):0);buzz(k>.6?[18,20,60*k|0]:Math.round(12+46*k));me.sq=Math.min(me.sq,1-.2*k)}
function pop(t,c=''){const e=$('pop');e.textContent=t;e.className='';void e.offsetWidth;e.className='go3 '+c}
/* ---------- 소리 ---------- */
const S={ac:null};
function audio(){ if(S.ac){S.ac.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{
  const a=S.ac=new AC,m=S.m=a.createGain();m.gain.value=save.mute?0:.8;const cp=a.createDynamicsCompressor();m.connect(cp).connect(a.destination);
  const nb=S.nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const lp=S.lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;lp.Q.value=3;S.eg=a.createGain();S.eg.gain.value=0;lp.connect(S.eg).connect(m);
  S.o=[[.5,'sawtooth',.5],[1,'sawtooth',.35],[1.505,'square',.12]].map(([k,t,g])=>{const o=a.createOscillator(),q=a.createGain();o.type=t;o.frequency.value=60;q.gain.value=g;o.connect(q).connect(lp);o.start();return[o,k]});
  const loop=(type,f,q)=>{const s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(m);s.start();return{g:g.gain,f:b.frequency}};
  S.wind=loop('bandpass',700,.6);S.skid=loop('bandpass',1700,3);S.nit=loop('highpass',1800,.7);
  // 타이어 비명: 살짝 어긋난 두 음을 잡음으로 떨게 해서 고무가 노면에 붙었다 떨어지는 소리를 만든다
  const sg=S.sqg=a.createGain(),bp=S.sqb=a.createBiquadFilter(),dr=a.createWaveShaper(),cv=new Float32Array(257);for(let i=0;i<257;i++)cv[i]=Math.tanh((i/128-1)*2.6);dr.curve=cv;sg.gain.value=0;bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=1.1;dr.connect(bp).connect(sg).connect(m);
  const jn=a.createBufferSource(),jl=a.createBiquadFilter();jn.buffer=nb;jn.loop=true;jl.type='lowpass';jl.frequency.value=42;jn.connect(jl);jn.start();
  S.sq=[[1,'sawtooth',.5,900],[1.026,'sawtooth',.42,1100],[1.51,'triangle',.3,700]].map(([k,t,g,j])=>{const o=a.createOscillator(),q=a.createGain(),d=a.createGain();o.type=t;o.frequency.value=800*k;q.gain.value=g;d.gain.value=j;jl.connect(d).connect(o.frequency);o.connect(q).connect(dr);o.start();return[o,k]});
  S.grit=loop('bandpass',3400,.9);S.rub=loop('lowpass',260,1.2);
  S.mu=a.createGain();S.mu.gain.value=.34;S.mu.connect(m);S.step=0;S.t=a.currentTime+.1;
  }catch(e){S.ac=null}}
// 곡마다 전용 출구(음량 + 메아리)를 둔다. 곡이 바뀌면 이전 출구를 통째로 닫아 여운이 새 곡과 겹치지 않는다
function song(id){const a=S.ac,t=a.currentTime,o=S.bus;if(o){o.g.gain.cancelScheduledValues(t);o.g.gain.setValueAtTime(1,t);o.g.gain.linearRampToValueAtTime(0,t+.16);setTimeout(()=>{o.g.disconnect();o.f.disconnect();o.d.disconnect()},260)}
  const g=a.createGain(),d=a.createDelay(1),f=a.createGain();d.delayTime.value=.39;f.gain.value=.35;d.connect(f).connect(d);d.connect(g);g.connect(S.mu);S.bus={g,d,f};S.song=id;S.step=0;S.t=t+(o?.2:.06)}
const hz=n=>440*2**((n-69)/12);
function note(f,t,l,g,type,cut,wet){const a=S.ac,o=a.createOscillator(),b=a.createBiquadFilter(),q=a.createGain();o.type=type;o.frequency.value=f;b.type='lowpass';b.frequency.setValueAtTime(cut,t);b.frequency.exponentialRampToValueAtTime(Math.max(80,cut*.3),t+l);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(g,t+.008);q.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(b).connect(q).connect(S.to||S.mu);if(wet&&S.bus)q.connect(S.bus.d);o.start(t);o.stop(t+l+.02)}
function hit(t,l,g,f,type='highpass',to=S.to||S.mu){const a=S.ac,s=a.createBufferSource(),b=a.createBiquadFilter(),q=a.createGain();s.buffer=S.nb;b.type=type;b.frequency.value=f;q.gain.setValueAtTime(g,t);q.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(b).connect(q).connect(to);s.start(t,Math.random());s.stop(t+l)}
function kick(t,g=.9){const a=S.ac,o=a.createOscillator(),q=a.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);q.gain.setValueAtTime(g,t);q.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(q).connect(S.to||S.mu);o.start(t);o.stop(t+.3)}
// 드리프트 소리: 끼익 하고 물었다가, 오래 끌수록 음이 올라가고, 놓으면 촥 하고 풀린다. 눈길에서는 비명 대신 눈 긁는 소리가 난다
function skidSnd(t,rc){const d=rc&&me.dr&&!me.air,soft=course.snow>.5||course.ice?1:course.theme==='volcano'?.7:0,n=d?stage(me.dt):0,sl=d?cl(.5+Math.abs(me.vx)/26,0,1)*cl(me.v/40,.3,1):0,G=scr>0;
  const f=(700+n*95+sl*130+me.v*1.4)*(1-.25*soft);S.sq.forEach(([o,k])=>o.frequency.setTargetAtTime(f*k,t,d?.05:.12));S.sqb.frequency.setTargetAtTime(f*1.9,t,.05);
  S.sqg.gain.setTargetAtTime(sl*.17*(1-.8*soft),t,d?.025:.07);S.grit.g.setTargetAtTime(sl*(.11+.24*soft),t,.03);S.grit.f.setTargetAtTime(soft?1500:3000+n*350,t,.05);S.rub.g.setTargetAtTime(sl*.4,t,.04);S.skid.g.setTargetAtTime(G?.22:sl*.17,t,.03);
  if(d&&!S.dr0&&t-(S.dr1||0)>.25){S.dr1=t;hit(t,.13,.6,2300,'bandpass',S.m);if(!soft){tone('sawtooth',1500,760,.15,.13);tone('triangle',1900,900,.12,.12)}tone('sine',150,60,.12,.5)}
  if(!d&&S.dr0&&rc&&me.v>20)hit(t,.2,.34,1500,'highpass',S.m);S.dr0=d}
const beep=(f,l=.18)=>S.ac&&S.ac.state==='running'&&note(f,S.ac.currentTime,l,.9,'square',5000);
function music(){const a=S.ac;if(!a||a.state!=='running')return;const id=course&&course.ex?2:course&&course.theme==='giant'?3:course&&course.theme==='glitch'?4:course&&course.x?1:0;
  // 맵을 빠르게 넘기는 동안에는 곡을 바꾸지 않고, 고른 맵이 잠깐 유지되면 바꾼다
  if(!S.bus)song(id);else if(id!==S.song){S.want=S.want||a.currentTime;if(mode==='race'||a.currentTime-S.want>.45){S.want=0;song(id)}}else S.want=0;if(S.t<a.currentTime)S.t=a.currentTime+.05;const xc=S.song,d=60/[124,148,166,138,156][xc]/4,mb=xc===3,cp=xc===4;
  const CH=mb?[[48,[60,64,67,72]],[43,[59,62,67,71]],[45,[60,64,69,72]],[41,[57,60,65,69]]]:cp?[[45,[57,60,64,69]],[41,[57,60,65,69]],[43,[55,59,62,67]],[44,[56,59,64,68]]]:xc===2?[[40,[52,55,58,64]],[41,[53,56,59,65]],[40,[52,55,58,63]],[39,[51,54,57,63]]]:xc?[[40,[52,55,59,64]],[36,[52,55,60,64]],[43,[50,55,59,62]],[42,[50,54,57,62]]]:[[45,[57,60,64,67]],[41,[57,60,65,69]],[48,[55,60,64,71]],[43,[55,59,62,67]]];
  S.to=S.bus.g;while(S.t<a.currentTime+.18){const i=S.step++,t=S.t,b=i%16,[r,c]=CH[(i>>4)%4],full=mode==='race'||mode==='end';
    if(full&&b%4===0)kick(t);if(full&&(b===4||b===12)){hit(t,.18,.42,1500,'bandpass');note(190,t,.1,.25,'triangle',2000)}if(full)hit(t,b%4===2?.12:.035,b%4===2?.16:.07,7500);
    if(full&&b%4!==0||!full&&b%8===0)note(hz(r-12+(b%8===6?12:0)),t,full?.16:.8,.5,'sawtooth',full?750:320);
    if(mb){if(b%2===0||b===7||b===13)note(hz(c[[0,2,3,1,2,3,1,2][(i>>1)%8]]+24),t,.5,full?.2:.15,'triangle',7000,1)}else if(cp&&i%128>119)note(90+h1(i)*1500,t,.05,.1,'square',6000);else note(hz(c[[0,2,1,3,2,1,3,2][i%8]]+(i%32>23?12:0)+(cp?12:0)),t,cp?.09:.22,full?.13:.1,'square',cp?5200:2300,1);
    if(b===0)for(const n of c)note(hz(n),t,d*15,.06,'sawtooth',1300);S.t+=d}S.to=0}
function sndIcon(){document.querySelectorAll('.snd').forEach(b=>{b.setAttribute('aria-pressed',!save.mute);const i='<svg viewBox="0 0 24 24"><path d="M4 9.5v5h4l5 4v-13l-5 4z"/>'+(save.mute?'<path d="M17 9.5l5 5M22 9.5l-5 5"/>':'<path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/>')+'</svg>';if(b.id==='snd1')b.innerHTML=i;else b.textContent=save.mute?'소리 켜기':'소리 끄기'})}
document.querySelectorAll('.snd').forEach(b=>b.onclick=()=>{save.mute=!save.mute;store();sndIcon();audio();if(S.m)S.m.gain.value=save.mute?0:.8});

/* ---------- 파츠: 맵마다 도전을 깨면 그 맵만의 파츠를 얻는다 ---------- */
// i는 저장과 팀전에서 쓰는 번호라 바꾸지 않는다. goal: [재는 것, [1단계, 2단계, 3단계], 설명]. up은 3단계 기준 효과, dn은 단점(단계와 상관없이 그대로)
// 일반 파츠 ★★★ 네 개를 끼우면 어느 조합이든 차고 막대에서 오르는 칸(무게 빼고, 단점 뺀 값)이 유니크 네 개의 45~50%가 되게 맞췄다. 속성마다 봐도 유니크 네 개를 넘지 않는다. npm test의 parts.test.mjs가 본다
const SLOT=[['engine','엔진'],['tire','타이어'],['nitro','니트로'],['wing','날개']];
const PTS=[
 {i:1,id:'dusk',map:'dusk2',slot:'nitro',name:'노을 점화기',c:[2.2,.9,.35],goal:['near',[5,10,17],'아슬아슬 추월'],up:{fill:.4,bacc:.14,drain:-.14},dn:{vn:-.0075},say:['드리프트로 니트로가 더 빨리 차고, 니트로가 세게 오래 밀어줘요','니트로 최고 속도가 아주 조금 내려가요']},
 {i:2,id:'dawn',map:'dawn2',slot:'engine',name:'첫눈 크랭크',c:[.9,1.4,2.2],goal:['wall',[6,3,1],'벽 충돌',-1],up:{acc:.28},dn:{v:-.006},say:['가속이 크게 빨라져요','최고 속도가 아주 조금 내려가요']},
 {i:3,id:'rain',map:'rain2',slot:'tire',name:'빗길 배수 타이어',c:[.35,.9,2.4],goal:['dr',[8,14,20],'드리프트한 시간','초'],up:{dl:.14,dp:-.21,wet:.7},dn:{acc:-.025},say:['드리프트가 더 크게 꺾이고 웅덩이에서 덜 미끄러져요','가속이 조금 느려져요']},
 {i:4,id:'aurora',map:'aurora2',slot:'wing',name:'오로라 날개',c:[.4,2.2,1.3],goal:['air',[5,7,8.5],'하늘에 떠 있는 시간','초'],up:{af:1.1,drain:-.18,bacc:.15},dn:{v:-.004},say:['공중에서 방향을 훨씬 잘 바꿔요. 니트로도 오래 가요','최고 속도가 아주 조금 내려가요']},
 {i:5,id:'forest',map:'forest2',slot:'tire',name:'솔잎 타이어',c:[.7,2.1,.4],goal:['ultra',[4,7,10],'울트라 부스터'],up:{dq:.34,fill:.24},dn:{dl:-.025},say:['드리프트 부스터가 더 빨리 모이고 니트로도 더 차요','드리프트가 아주 조금 덜 꺾여요']},
 {i:6,id:'port',map:'port2',slot:'engine',name:'네온 인버터',c:[2.2,.4,1.9],goal:['turbos',[14,19,24],'드리프트 부스터'],up:{tm:.45,acc:.16,v:.014},dn:{vn:-.005},say:['드리프트 부스터가 더 오래 가요. 가속과 최고 속도도 올라가요','니트로 최고 속도가 아주 조금 내려가요']},
 {i:7,id:'blizz',map:'blizz2',slot:'nitro',name:'눈사태 분사구',c:[1.3,1.8,2.4],goal:['time',[58,53,49],'완주 시간',-1,'초'],up:{vn:.064,bacc:.16},dn:{drain:.1},say:['니트로 최고 속도와 미는 힘이 올라가요','니트로가 조금 빨리 닳아요']},
 {i:8,id:'ice',map:'ice2',slot:'tire',name:'얼음 송곳 타이어',c:[.5,1.9,2.5],goal:['slip',[15,9,4],'벽 충돌과 추락',-1],up:{scrub:-.55,dl:.08,dp:-.19},dn:{v:-.006},say:['급커브에서 속도를 덜 잃고 드리프트가 더 꺾여요','최고 속도가 아주 조금 내려가요']},
 {i:9,id:'volcano',map:'volcano',slot:'engine',name:'마그마 엔진',c:[2.5,.8,.15],goal:['haz',[3,1,0],'장애물에 맞은 횟수',-1],up:{v:.048,vn:.01},dn:{acc:-.05},say:['최고 속도가 크게 올라가요','가속이 조금 느려져요']},
 {i:10,id:'whale',map:'whale',slot:'nitro',name:'고래 숨구멍',c:[.5,1.5,2.5],goal:['ring',[5,8,10],'하늘의 링','개'],up:{bacc:.37,vn:.01},dn:{drain:.13},say:['니트로가 폭발하듯 밀어줘요','니트로가 조금 빨리 닳아요']},
 {i:11,id:'park',map:'carnival2',slot:'wing',name:'바람개비',c:[2.4,1.2,.4],goal:['per',[1,2,4],'징검다리 완벽하게 건너기'],up:{st:.65,bacc:.17,v:.008},dn:{fill:-.035},say:['니트로를 채운 채로 출발하고, 니트로가 더 세게 밀어줘요. 최고 속도도 조금 올라가요','니트로가 아주 조금 천천히 차요']},
 {i:12,id:'spring',map:'carnivalx',slot:'wing',name:'캥푸 스프링',c:[2.4,.3,.3],goal:['fall',[4,2,0],'탈출할 때까지 추락',-1],up:{fs:.6,v:.012,acc:.05},dn:{m:-.075},say:['추락해도 훨씬 빨리 돌아와요. 최고 속도와 가속도 올라가요','조금 가벼워져서 몸싸움에 약해요']},
 {i:13,id:'tail',map:'whalex',slot:'wing',name:'고래 꼬리',c:[.4,.9,2.2],goal:['left',[.1,1.5,3.5],'남기고 탈출한 시간','초'],up:{drain:-.33},dn:{dl:-.025},say:['니트로가 오래 가요','드리프트가 아주 조금 덜 꺾여요']},
 {i:14,id:'cat',map:'giant2',slot:'wing',name:'고양이 귀',c:[2.3,1.1,1.5],goal:['haz',[3,1,0],'장애물에 맞은 횟수',-1],up:{sh:3,dl:.05,dp:-.12,bacc:.2},dn:{v:-.004},say:['장애물을 막아 주는 보호막이 생겨요. 드리프트와 니트로 힘도 좋아져요','최고 속도가 아주 조금 내려가요']},
 {i:15,id:'bug',map:'glitch2',slot:'engine',name:'버그 난 엔진',c:[1.9,.3,2.4],goal:['bug',[6,10,14],'버그 조각 줍기','개'],up:{bug:1,v:.03,acc:.08},dn:{drain:.05},say:['달리다 보면 가끔 저절로 부스터가 터져요. 최고 속도와 가속도 올라가요','니트로가 아주 조금 빨리 닳아요']},
 // 유니크 파츠: 맵 도전 대신 크레딧(buy)으로만 얻는다. 처음부터 ★★★이고 단점이 없다
 // 네 개를 모두 끼우면 보통 차(능력치 5~6)가 파츠 없는 캥푸와 엇비슷해지게 맞췄다 (무게는 빼고). npm test의 parts.test.mjs가 본다
 {i:16,id:'core',slot:'engine',buy:6000,name:'오로라 코어',c:[2.5,2.1,.5],up:{v:.035,acc:.25},dn:{},say:['최고 속도와 가속이 함께 올라가요','단점이 없어요']},
 {i:17,id:'diamond',slot:'tire',buy:6000,name:'다이아 스파이크',c:[2.5,2.3,1.2],up:{dl:.08,dp:-.18,dq:.3,scrub:-.45,wet:.7},dn:{},say:['드리프트가 잘 꺾이고 부스터가 빨리 모여요. 급커브와 웅덩이에서도 속도를 지켜요','단점이 없어요']},
 {i:18,id:'meteor',slot:'nitro',buy:8000,name:'혜성 분사구',c:[2.6,1.7,.3],up:{vn:.054,fill:.35,bacc:.25,drain:-.2},dn:{},say:['니트로가 빨리 차고 오래가요. 니트로 최고 속도와 미는 힘도 올라가요','단점이 없어요']},
 {i:19,id:'crown',slot:'wing',buy:12000,name:'눈의 여왕 왕관',c:[2.6,2.2,.6],up:{v:.025,vn:.03,acc:.08,fs:.6,af:.8,sh:2},dn:{},say:['최고 속도와 가속이 조금 오르고 추락해도 금방 돌아와요. 공중에서 잘 꺾이고 보호막 2개가 생겨요','단점이 없어요']}];
const PTV=PTS.filter(p=>p.buy||COURSES.some(c=>c.id===p.map));
const LV=[0,.5,.75,1],P36='0123456789abcdefghijklmnopqrstuvwxyz',ptOf=i=>PTS.find(p=>p.i===i),ptId=id=>PTS.find(p=>p.id===id),ptLv=p=>p?save.pt[p.id]|0:0;
const eqNow=()=>SLOT.map(([s])=>{const p=ptId(save.eq[s]);return p&&p.slot===s&&ptLv(p)?p:null}),eqStr=()=>eqNow().map(p=>p?P36[p.i]:'0').join('');
const eqOf=s=>[...String(s||'0000')].slice(0,4).map((c,i)=>{const p=ptOf(P36.indexOf(c));return p&&p.slot===SLOT[i][0]?p:null});
// 끼운 파츠를 차 성능에 얹는다. 겉모습은 늘 보이고, 성능은 혼자 달릴 때와 방장이 켠 팀전에서만 붙는다
function withParts(k){const e=eqNow().filter(Boolean);if(!e.length)return k;const o=Object.create(k);o.pt=1;const add=(x,n)=>{for(const f in x){const v=x[f]*n;if(['v','vn','acc','bacc','dl','dp','fill','drain','scrub','m'].includes(f))o[f]=(o[f]||0)*(1+v);else if(f==='dq')o.dq=(o.dq||1)*(1+v);else o['p_'+f]=(o['p_'+f]||0)+v}};
  for(const p of e){add(p.up,LV[ptLv(p)]);add(p.dn,1)}return o}
/* 겉모습 */
const roofRay=new T.Raycaster,roofY=(G,z)=>{const m=new T.Mesh(G.body,new T.MeshBasicMaterial({side:T.DoubleSide}));m.updateMatrixWorld();roofRay.layers.enableAll();roofRay.set(new V3(0,9,z),new V3(0,-1,0));const h=roofRay.intersectObject(m,false)[0];return h?h.point.y:1};
const dim=(c,k=.5)=>new T.Color(Math.min(1,c[0]*k),Math.min(1,c[1]*k),Math.min(1,c[2]*k));
const WING={
 aurora:(y,c)=>pairs(s=>[{g:new T.SphereGeometry(1,12,6),p:[s*1.05,y+.24,.35],s:[.95,.045,.34],r:[0,s*-.35,s*.32],c:dim(c),g_:1},{g:new T.SphereGeometry(1,12,6),p:[s*.85,y+.1,.72],s:[.62,.04,.24],r:[0,s*-.5,s*.2],c:dim(c,.35),g_:1}]),
 park:(y,c)=>[{g:new T.CylinderGeometry(.035,.035,.62,8),p:[0,y+.3,.3],c:'#e8e8f0'},...[0,1,2,3].map(i=>({g:new T.CircleGeometry(.36,3),p:[Math.cos(i*1.571)*.3,y+.68+Math.sin(i*1.571)*.3,.38],r:[0,0,i*1.571+.5],c:['#ff5a6a','#ffd23c','#4ad0ff','#7ae06a'][i],sp:1,g_:1})),{g:new T.SphereGeometry(.09,10,8),p:[0,y+.68,.42],c:'#ffffff'}],
 spring:(y,c)=>[...Array.from({length:5},(_,i)=>({g:new T.TorusGeometry(.24,.045,6,18),p:[0,y+.08+i*.12,.15],r:[1.571+.14,0,0],c:i%2?'#dfe3ec':dim(c)})),{g:new T.SphereGeometry(.2,14,10),p:[0,y+.78,.15],s:[1.5,.85,1.1],c:'#e02a34'}],
 tail:(y,c)=>[{g:new T.CylinderGeometry(.1,.2,.6,10),p:[0,y*.72+.35,1.55],r:[.5,0,0],c:'#22417a'},...pairs(s=>[{g:new T.SphereGeometry(1,12,8),p:[s*.42,y*.72+.72,1.8],s:[.56,.075,.27],r:[.3,s*-.5,s*.22],c:'#2f62b4'}])],
 crown:(y,c)=>[{g:new T.TorusGeometry(.3,.05,8,24),p:[0,y+.1,.15],r:[1.571,0,0],c:dim(c)},...[0,1,2,3,4].map(i=>({g:new T.ConeGeometry(.07,.3,5),p:[Math.cos(i*1.257)*.3,y+.27,.15+Math.sin(i*1.257)*.3],c:dim(c),g_:1})),{g:new T.SphereGeometry(.07,10,8),p:[0,y+.33,-.15],c:'#8fe6ff',g_:1}],
 cat:(y,c)=>pairs(s=>[{g:new T.ConeGeometry(.23,.42,4),p:[s*.36,y+.17,.05],r:[0,.785,s*-.16],c:'#3a3440'},{g:new T.ConeGeometry(.14,.28,4),p:[s*.36,y+.15,-.05],r:[0,.785,s*-.16],c:'#ff9ab8',g_:1}])};
const pairs=f=>[f(1),f(-1)].flat();
function dress(car,e){const u=car.userData;if(u.pv){car.remove(u.pv);u.pv.traverse(o=>o.geometry&&o.geometry.dispose())}u.pv=null;if(!e||!e.some(Boolean))return car;
  const k=KARTS[u.ki],G=kartGeo(k),o=new T.Group,[en,ti,ni,wi]=e,D=[],L=[],hw=k.w/2;
  if(ti)for(const [x,y,z,r] of G.wh)L.push({g:new T.TorusGeometry(r*.78,.032,8,28).rotateY(Math.PI/2),p:[x+Math.sign(x)*.15,y,z],c:dim(ti.c)});
  if(en){const y=G.ry||(G.ry=roofY(G,-k.l*.28)),z=-k.l*.28;D.push({g:new T.BoxGeometry(.62,.2,.7),p:[0,y+.07,z],c:'#1b1c26'},{g:new T.BoxGeometry(.7,.05,.78),p:[0,y+.19,z],c:'#c9cfda'});L.push({g:new T.BoxGeometry(.5,.1,.03),p:[0,y+.1,z-.36],c:dim(en.c)},...pairs(s=>[{g:new T.BoxGeometry(.05,.05,.6),p:[s*.24,y+.235,z],c:dim(en.c)}]))}
  if(ni)for(const s of[-1,1]){D.push({g:new T.CylinderGeometry(.115,.115,.95,12).rotateX(Math.PI/2),p:[s*(hw-.01),.5,.05],c:'#c9cfda'},{g:new T.SphereGeometry(.115,10,8),p:[s*(hw-.01),.5,-.43],c:'#8a90a0'});for(const z of[-.25,.05,.35])L.push({g:new T.CylinderGeometry(.122,.122,.09,12).rotateX(Math.PI/2),p:[s*(hw-.01),.5,z],c:dim(ni.c)})}
  let spin=null;if(wi){const y=G.rt||(G.rt=roofY(G,.15)),W=WING[wi.id](y,wi.c);const S=W.filter(q=>q.sp);for(const q of W)if(!q.sp)(q.g_?L:D).push(q);if(S.length){spin=new T.Mesh(merge(S.map(q=>({...q,p:[q.p[0],q.p[1]-y-.68,0]}))),pinM);spin.position.set(0,y+.68,.38);o.add(spin)}}
  if(D.length)o.add(new T.Mesh(merge(D),darkM));if(L.length)o.add(new T.Mesh(merge(L),glowM));tag(o,LS,LR);car.add(o);u.pv=o;u.spin=spin;return car}
const pinM=noBlur(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
/* 도전 기록: 한 판 동안 있었던 일을 센다 */
let run={};const run0=()=>({wall:0,fall:0,haz:0,ring:0,ultra:0,dr:0,air:0,near:0,cb:0,per:0,bug:0,sh:Math.round((me.k.p_sh||0)),bt:9});
const goalOf=c=>PTS.find(p=>p.map===c.id);
const gVal=p=>{const m=p.goal[0];return m==='slip'?run.wall+run.fall:m==='time'?raceT:m==='left'?left():m==='turbos'?me.turbos:m==='near'?me.near:run[m]||0};
const gNeg=p=>!!p.goal&&p.goal[3]===-1,gU=p=>p.goal.find((x,i)=>i>2&&typeof x==='string')||(p.goal[0]==='cb'?'번':'번'),gLv=(p,v)=>{let n=0;p.goal[1].forEach((x,i)=>{if(gNeg(p)?v<=x:v>=x)n=i+1});return n};
const gNum=(p,v)=>['time','left','dr','air'].includes(p.goal[0])?+v.toFixed(1):v|0,gNeed=(p,l)=>`${p.goal[2]} ${p.goal[1][l-1]}${gU(p)} ${gNeg(p)?p.goal[1][l-1]?'이하':'으로 완주':'이상'}`.replace('0번 으로','0번으로');
// 달리는 동안 왼쪽에 다음 단계까지 얼마나 남았는지 보인다
function goalHud(){const p=!net.live&&mode==='race'&&goalOf(course);if(!p){put('goal','');return}const v=gVal(p),own=ptLv(p),n=gLv(p,v);let t;
  if(p.goal[0]==='left'){put('goal',`${gNeed(p,Math.min(3,own+1))}으로 탈출`.replace('이상으로','이상'));return}
  if(gNeg(p)){t=n?`${gNum(p,v)}/${p.goal[1][n-1]}${gU(p)}`:'도전 실패'}else{const l=Math.min(3,Math.max(own+1,n+1));t=n>=3?'달성!':`${gNum(p,v)}/${p.goal[1][l-1]}${gU(p)}`}
  put('goal',`${'★'.repeat(n)}${'☆'.repeat(3-n)} ${p.goal[2]} ${t}`)}
function goalEnd(){const p=goalOf(course),e=$('eG');if(!p||net.live){e.hidden=true;return}const v=gVal(p),n=gLv(p,v),was=ptLv(p),b=save.gp[p.id];if(b===undefined||(gNeg(p)?v<b:v>b))save.gp[p.id]=+v.toFixed(2);e.hidden=false;e.className=n>was?'new':'';
  if(n>was){save.pt[p.id]=n;if(!was&&!save.eq[p.slot])save.eq[p.slot]=p.id;dress(me.car,eqNow());e.textContent=`${was?'파츠 강화':'새 파츠'}! ${p.name} ${'★'.repeat(n)}`;[784,988,1175,1568].forEach((f,i)=>setTimeout(()=>beep(f,.3),500+i*110))}
  else e.textContent=was>=3?`${p.name} ★★★ 완성! ${p.goal[2]} ${gNum(p,v)}${gU(p)}`:`도전 ${gNum(p,v)}${gU(p)}. ${p.name} ${'★'.repeat(was+1)}: ${gNeed(p,was+1)}`;store()}
/* ---------- 게임 상태 ---------- */
let mode='menu',cd=0,raceT=0,time=0;
const VMAX=70;
/* 차고: 잠금은 달린 결과로만 풀린다 */
// 지난 시즌에 이룬 것(코스 이름에 2가 없는 기록)도 그대로 인정한다
const have={drift:()=>Object.keys(save.mis).length>1?8:save.turbo|0,win:()=>new Set(Object.keys(save.win).map(base)).size,finish:()=>COURSES.filter(c=>save.best[c.id]||save.best[c.id+'~p']||save.best[c.old]).length,ice:()=>save.win.ice||save.win.ice2?1:0,kp:()=>save.kp?1:0};
const prog=k=>k.buy?[save.kb[k.id]?1:0,1]:k.lock?[Math.min(k.lock[1],have[k.lock[0]]()),k.lock[1]]:[1,1],open=k=>{const [a,b]=prog(k);return a>=b};
let ki=Math.max(0,KARTS.findIndex(k=>k.id===save.kart));if(!open(KARTS[ki]))ki=0;
const me={k:KARTS[ki],car:raceCar(PAINT[save.color][1],ki),s:0,x:0,v:0,vx:0,st:0,yaw:0,roll:0,nit:.35,on:false,dr:false,inv:0,near:0,best:0,h:0,vy:0,air:false,sq:1,sv:0,dt:0,dg:0,tb:0,ts:0,pb:0,turbos:0,fall:0};
const beams=headG.map(g=>{const m=new T.Mesh(g,headM);m.renderOrder=3;m.frustumCulled=false;me.car.add(m);return m});scene.add(me.car);dress(me.car,eqNow());
function setKart(i){if(i!==ki){ki=i;const o=me.car;tune();me.car=dress(raceCar(PAINT[save.color][1],i),eqNow());beams.forEach(b=>me.car.add(b));o.removeFromParent();scene.add(me.car);o.userData.p.dispose()}}
const RC=['#e9ecf2','#0f938d','#ffae00','#2434c8','#7c828e','#f0661a','#16171d'];
// 라이벌이 타는 차. 새 차도 몇 대 섞어서 보여 준다
const RK=['rudolph','sled','icicle','bungeo','blizzard','clunker','flush'].map(id=>Math.max(0,KARTS.findIndex(k=>k.id===id)));const riv=RC.map((c,i)=>{const car=raceCar(c,RK[i]);scene.add(car);return{car,s:0,x:0,v:0,tx:0,i,w:car.userData.w,l:car.userData.l,m:car.userData.m,race:1,yaw:0,dy:0}});
/* EXTREME: 차가 폭주하고, 제한 시간이 끝나면 검은 캥푸에게 잡힌다 */
let exs=false,tl=0,caught=0,exT=0,darkV=0,hb_=0;
// 폭주한 차: 최고 속도, 가속, 드리프트가 모두 오른다. 드리프트 중에는 오히려 더 빨라진다
const hotK=k=>k.hot||(k.hot=Object.assign(Object.create(k),{v:k.v*1.2,vn:k.vn*1.19,acc:k.acc*1.7,bacc:k.bacc*1.6,dl:k.dl*1.5,dp:k.dp*.72,dh:1,scrub:k.scrub*.45,fill:k.fill*1.9,drain:k.drain*.85,dq:1.7,dv:9,hs:32,sl:20,sk:.33}));
const tune=()=>me.k=course&&course.ex&&mode!=='menu'?hotK(KARTS[ki]):KARTS[ki];
let chs=null;const chaser=()=>chs||(chs=(()=>{const car=raceCar('#120206',KARTS.length-1);scene.add(car);car.visible=false;return{car,s:0,x:0,v:0,h:0,yaw:0,race:1,w:2,l:4}})());
const left=()=>Math.max(0,tl),gapM=()=>tl>10?60+(tl-10)*5:tl>2.5?6+(tl-2.5)*7.2:lerp(-1.5,6,cl(tl/2.5,0,1));
function exTick(dt){const q=chaser(),L=course.lim,WH=course.theme==='whale';if(!caught){const go=cd<=.6;if(go){tl-=dt;exT+=dt}
    for(const p of feat.cps)if(!p.on&&me.s>=p.s){p.on=1;tl+=L[p.i]||0;$('lim').classList.remove('up');void $('lim').offsetWidth;$('lim').classList.add('up');pop('+'+(L[p.i]||0)+'초','sm b1');[660,990].forEach((f,i)=>setTimeout(()=>beep(f,.12),i*80))}
    for(const p of feat.shows)if(!p.on&&me.s>=p.s){p.on=1;p.t=3.1;strip(feat.hops.find(h=>h.mem))}
    // 가까워질수록 심장이 빨리 뛴다
    if(WH&&go){const near=tl<11;if(near&&!q.gr&&on()){tone('sine',46,92,1.5,.8);tone('triangle',70,140,1.3,.22,.1);buzz([60,40,60])}q.gr=near}
    if(tl<10&&go&&(hb_-=dt)<=0){hb_=lerp(.34,.95,cl(tl/10,0,1));const k=1-tl/14;if(on()){tone('sine',72,34,.16,1.1*k);tone('sine',60,30,.18,.8*k,.15)}hitT=Math.max(hitT,.34*k);if(tl<5){jolt(0,-1.6*k,0,0,-3);buzz(16)}}
    const g=gapM();q.s=me.s-g;q.v=me.v;q.x=damp(q.x,g<8?(me.x>0?-1:1)*Math.min(3.4,HWs(me.s)-1)+me.x*.2:me.x,5,dt);q.h=Math.max(0,me.h)+Math.abs(Math.sin(raceT*6.5))*1.5;q.yaw=0;
    if(tl<=0){caught=2.1;q.s0=-1.5;tl=0;me.on=me.dr=false;pop(course.cg[0],'bad');if(on()){tone('sawtooth',WH?120:300,WH?30:40,1,.3);tone('sine',60,24,.9,1.2)}buzz([60,40,140])}}
  else{caught-=dt;const u=cl((2.1-caught)/.62,0,1);me.v=damp(me.v,0,3.2,dt);me.vx=0;me.st=0;q.s=me.s+lerp(-1.5,8.5,u);q.x=damp(q.x,me.x,6,dt);q.h=Math.max(0,me.h)+4*4.2*u*(1-u);q.yaw=u*Math.PI;
    if(u>=1&&!q.dn){q.dn=1;const P=at(q.s,q.x,.4,new V3);if(!WH)ring(P,8,.5,[2.6,.3,.2],1);jolt(0,-9,0,0,-14);hitT=1;flash=.4;if(on())boom(1,WH?0:1,0);buzz([80,30,120]);for(let i=0;i<18;i++)puff(P.clone(),new V3((Math.random()-.5)*16,2+Math.random()*4,(Math.random()-.5)*16),1,.8,.7,5)}
    if(caught<=0)failed()}
  $('strip').classList.toggle('on',feat.shows.some(p=>p.t>0&&(p.t-=dt)>0)||exS>0);if(exS>0)exS-=dt}
let exS=0;function strip(h,from=2){if(!h)return;const c=chain(h,lapOf(me.s),1);$('strip').innerHTML='<b>순서를 외워라</b><div>'+c.slice(2,h.n).map((l,i)=>`<span class="${i+2<from?'pa':''}">${[0,1,2].map(k=>`<i class="${k===l?'o':''}"></i>`).join('')}</span>`).join('')+'</div>'}
const pct=()=>cl(Math.floor(me.s/course.len*100),0,99);
let traf=[],onc=[];const parts=[];
// 변기 카트는 뒤로 물줄기를 뿜고 변기 안에서도 물이 튄다. 붕어빵 카트는 등에서 따끈한 김이 나고 바삭한 부스러기가 튄다
function boostFx(dt){const k=me.k,e=k.ex,b=me.car.position,q=me.car.quaternion,f=U.uCarD.value,R=Math.random,P=(x,y,z)=>new V3(x,y,z).applyQuaternion(q).add(b);
  if(k.fx==='water'){if(parts.length<420)for(let i=0;i<Math.ceil(dt*70);i++)for(const s of[-e[0],e[0]]){const v=f.clone().multiplyScalar(me.v*.5-11-R()*5);v.x+=(R()-.5)*1.6;v.z+=(R()-.5)*1.6;v.y+=2.5+R()*2.5;parts.push({p:P(s+(R()-.5)*.1,e[1],e[2]),v,t:.4+R()*.35,l:.75,c:[.45,1.25,2.8],z:.07+R()*.06})}
    if(parts.length<420&&R()<dt*26){const v=f.clone().multiplyScalar(me.v*.85);v.x+=(R()-.5)*2;v.z+=(R()-.5)*2;v.y+=5+R()*3;parts.push({p:P((R()-.5)*.6,1.15,-.6),v,t:.5,l:.5,c:[.6,1.4,2.8],z:.08})}
    if(R()<dt*12)puff(P(0,.6,e[2]+.6),f.clone().multiplyScalar(me.v*.4),.45,.6,.35,2.4)}
  else if(k.fx==='steam'){if(R()<dt*20){const v=f.clone().multiplyScalar(me.v*.6);v.y+=1.6+R();puff(P((R()-.5)*.5,1.35,-.2+R()*.8),v,.35+R()*.2,1,.42,1.5)}
    if(parts.length<420&&R()<dt*30){const v=f.clone().multiplyScalar(me.v*.45-6);v.y+=2+R()*2;v.x+=(R()-.5)*2;parts.push({p:P((R()-.5)*.4,.7,1.5),v,t:.4,l:.4,c:[2.4,1.2,.35],z:.06})}}}
const lane=(i,w=8.4)=>(-5.4+i*3.6)*(w-1.9)/6.5,key={l:0,r:0,d:0,n:0,a:0};
let hitT=0,shake=0,msgT=0,draft=0,scr=0,nAt=9;
const say=t=>{$('msg').textContent=t;$('msg').style.opacity=1;msgT=1.1};
function reset(ci,demo){
  if(course!==COURSES[ci])build(ci);if(demo===undefined)demo=0;me.k=course.ex&&!demo?hotK(KARTS[ki]):KARTS[ki];if(!demo&&(!net.going||net.parts))me.k=withParts(me.k);run=run0();exs=!!course.ex&&!demo&&!net.going;tl=exs?course.lim[0]:0;caught=0;exS=0;hb_=0;if(chs){chs.car.visible=false;chs.dn=0;chs.x=0}for(const q of feat.cps.concat(feat.shows))q.on=q.t=0;document.body.classList.toggle('ex',exs);document.body.classList.toggle('wh',course.theme==='whale');if(exs)$('pos').lastElementChild.textContent='%';else if(!net.going)$('pos').lastElementChild.textContent='/8';if(!net.going)riv.forEach((q,i)=>{q.gone=exs;dots[i+1].hidden=exs});
  traf.concat(onc).forEach(t=>scene.remove(t.car));const c=course,r=Math.random;
  traf=Array.from({length:c.cars},(_,i)=>{const car=traffic(i);scene.add(car);return{car,w:car.userData.w,l:car.userData.l,m:car.userData.m,s:260+i*(620/c.cars)+r()*20,x:0,ln:0,v:20+r()*8,vx:0,spin:0}});traf.forEach(t=>{t.ln=Math.floor(r()*4);t.x=t.tx=lane(t.ln)});
  onc=c.city?Array.from({length:9},(_,i)=>{const car=traffic(i+1);scene.add(car);return{car,s:i*85,x:-13-3.6*Math.floor(r()*3.99),v:24+r()*10}}):[];
  BR=null;Object.assign(me,{br:null,bl:0,s:demo?320:0,x:demo?1.8:lane(1,HWs(0)),v:demo?40:0,vx:0,st:0,yaw:0,nit:demo?.35:Math.min(1,.35+(me.k.p_st||0)),on:false,dr:false,inv:0,near:0,best:0,rank:8,h:0,vy:0,air:false,sq:1,sv:0,dt:0,dg:0,tb:0,ts:0,pb:0,turbos:0,fall:0,rp:null,lap:0,tum:0,roll:0,can:undefined,rc:0,pf:0,hp:null,hi:0,hb:null,cb:0});newSeed(Math.floor(Math.random()*9973)+1);riv.forEach(q=>{q.can=q.hp=null;q.slow=0});canV=0;for(const q of feat.rings.concat(feat.says,feat.bugs,feat.walls,feat.domis))q.lap=-1;
  riv.forEach((q,i)=>{q.br=null;q.cid=q.cut=0;q.s=(demo?-400:0)+9*(i+1);q.x=q.tx=lane([3,0,2,1,3,0,2][i],HWs(q.s));q.v=0;q.dy=0;q.h=q.vy=q.tum=q.spin=0;q.air=false;q.rp=null;q.pace=lerp(c.pace[0],c.pace[1],i/6)+r()*.6;q.done=0;q.pd=undefined});traf.forEach(q=>q.pd=undefined);if(exs)riv.forEach(q=>q.s=-1e6);
  parts.length=puffs.length=0;raceT=0;hitT=shake=hs=flash=scr=0;rings.length=bits.length=0;for(const k in kv)kv[k]=0;camI=first=true;last.mis=last.turn=null;$('mis').hidden=c.laps<2&&!c.hill;$('turn').style.opacity=0}
const PRICE=3000,LAYERS={menu:'menu',hud:'race',end:'end'};if($('room'))LAYERS.room='room';
const nextC=()=>{let i=save.course;do i=(i+1)%COURSES.length;while(!exOpen(COURSES[i]));return i};
function goto(m){mode=m;if(m!=='end')document.body.classList.remove('dead');if(m!=='race')document.body.classList.remove('ex');$('gate').classList.remove('on');for(const i in LAYERS)$(i).classList.toggle('on',m===LAYERS[i]);$('paused').classList.remove('on');$('rank').classList.remove('on');$('garage').classList.remove('on');garage=false;nb.off()}
let garage=false;
let pausedF=false,lastC=0;
function pause(p){if(mode!=='race')return;nb.off();if(net.live){$('paused').classList.toggle('on',p);return}pausedF=p;$('paused').classList.toggle('on',p);$('hud').classList.toggle('on',!p);if(S.ac)p?S.ac.suspend():S.ac.resume();stick.off();key.l=key.r=key.d=key.n=0;document.querySelectorAll('.pad').forEach(b=>b.classList.remove('dn'))}
function startRace(){audio();reset(save.course);goto('race');pausedF=false;cd=3.6;if(exs){save.ext[course.id]=(save.ext[course.id]|0)+1;store()}lastC=0;nAt=9;$('count').textContent='';if(S.ac)S.ac.resume();}
const inTun=s=>inZ(course.tun,s);
const tv=new V3;
function spark(s,x,n){for(let i=0;i<n;i++)parts.push({p:at(s,x,.5,new V3),v:new V3((Math.random()-.5)*9,Math.random()*5,(Math.random()-.5)*9).addScaledVector(U.uCarD.value,me.v*.75),t:.35+Math.random()*.45,l:.8,c:[2.6,1.3,.4],z:.07+Math.random()*.05})}

function ai(q,dt,all,target,agg){ // 앞이 막히면 빈 차로로
  const w=HWs(q.s);let block=1e9,bv=0;for(const o of all){if(o===q||(o.br||null)!==BR)continue;const d=o.s-q.s;if(d>0&&d<block&&Math.abs(o.x-q.tx)<2.1){block=d;bv=o.v}}
  const rel=q.v-bv,need=8+Math.max(0,rel)*1.5;
  if(block<need&&agg){let best=null,bg=block+6;for(let i=0;i<4;i++){const lx=lane(i,w);if(Math.abs(lx-q.x)>5)continue;let g=300;for(const o of all){if(o===q)continue;const d=o.s-q.s;if(d>-7&&d<g&&Math.abs(o.x-lx)<2.1)g=d<6?-1:d}if(g>bg){bg=g;best=lx}}if(best!==null)q.tx=best}
  if(block<4+Math.max(0,rel)*.5+(q.l||4)/2+2)target=Math.min(target,bv*.98);
  q.tx=cl(q.tx,-w+1.6,w-1.6);pickSide(q);
  if(agg)for(const {h} of hazT){if(h.off&&h.kind!=='glove'||!same(h))continue;const d=lapS(h.s)-lapS(q.s);if(d>0&&d<26&&Math.abs(h.x-q.x)<3.4){q.x+=(q.x>h.x?1:-1)*7*dt}}
  q.v+=cl(target-q.v,-38*dt,(agg?19*(1-q.v/110):4)*dt);
  const dx=cl((q.tx-q.x)*2.4,-7,7);if(!q.air)q.x+=dx*dt*Math.min(1,q.v/20);q.x=cl(q.x,-w+1,w-1);q.yaw=damp(q.yaw||0,dx/Math.max(q.v,14),8,dt);q.s+=q.v*dt/cl(1-sample(q.s).k*q.x,.6,1.6)/brR(q.s)}
const cornerCut=s=>Math.max(0,Math.abs(sample(s+12).k)-.0035)*(course.city?900:560);
// 드리프트 부스터: 오래 끌수록 세 단계로 커진다
const STG=[.42,1,1.75],SC=[[.35,.9,2.2],[2.4,1.1,.25],[1.8,.35,2.4]],SN2=['부스터!','슈퍼 부스터!','울트라 부스터!'];
const stage=t=>t>STG[2]?3:t>STG[1]?2:t>STG[0]?1:0;
function turbo(n,msg){me.ts=n;me.tb=Math.max(me.tb,[0,.45,.8,1.15][n]*(1+(me.k.p_tm||0)));me.v=Math.min(me.k.vn+4,me.v+[0,3,6,9][n]);const p=tail();ring(p,2.4+n,.3,SC[n-1]);if(n>1)ring(p,1.6+n,.45,SC[n-1]);jolt(0,.5,0,0,16+9*n);buzz(10+14*n);if(on()){hit(S.ac.currentTime,.35+.15*n,.55,700,'bandpass',S.m);tone('sawtooth',160,420+160*n,.22+.08*n,.16);tone('sine',70,45,.25,.6)}if(msg)pop(msg,'sm b'+n)}
const tail=()=>tv.copy(me.car.position).addScaledVector(U.uCarD.value,-2.3).setY(me.car.position.y+.5).clone();

// 드리프트 중 바깥으로 밀리는 힘 (커브 곡률에 곱한다). 빠를수록 커지지만 DV를 넘으면 dh만큼만 더 커진다
const DV=62,drift=(K,v)=>K.dp*(v>DV?DV*DV+(v*v-DV*DV)*K.dh:v*v);
// 언덕(hill): 오르막에서는 낼 수 있는 속도가 줄고 내리막에서는 는다. 경사 10%에서 hill만큼, 가장 가파른 곳에서 그 1.15배
const hillF=s=>course.hill?1-course.hill*cl(sample(s).g/.1,-1.15,1.15):1;
function step(dt){
  BR=me.br||null;time+=dt;const c=course,race=mode==='race',go=race&&cd<=.6;
  if(garage&&!race){if(net.live)net.tick(dt);return} // 차고에서는 차를 세워 둔다
  if(go){if(me.fall>0&&!run.pf){run.fall++;if(nb.lk)nb.lock(0)}run.pf=me.fall>0;if(me.dr)run.dr+=dt;if(me.air&&!(me.fall>0))run.air+=dt;run.cb=Math.max(run.cb,me.cb|0);run.wt-=dt;
    if(me.k.p_bug&&(run.bt-=dt)<=0&&!me.air&&!(me.fall>0)){run.bt=11/me.k.p_bug;turbo(2,'버그 발생!')}}
  if(race&&(cd>-1||net.live)){const was=cd;if(net.live)net.tick(dt);else cd-=dt;const n=Math.ceil(cd-.6);if(key.n&&nAt===9)nAt=cd;if(!key.n)nAt=9;
    if(was>.6&&cd<=.6&&nAt<1.05){me.v=22;turbo(3);pop('완벽한 출발!','b3')}
    if(cd>3.6);else if(cd>.6){if(n!==lastC){lastC=n;$('count').textContent=n;beep(440);jolt(0,-1.2,0,0,-6)}}else if(lastC!==-9){lastC=-9;$('count').textContent='출발!';$('count').classList.add('go2');beep(880,.5);jolt(0,1,0,0,14)}else if(cd<-.3&&cd>-1.5)$('count').textContent=''}
  if(lastC!==-9)$('count').classList.remove('go2');
  {const k=race&&cd>.6;if(k!==keysOn){keysOn=k;$('keysR').classList.toggle('on',k)}}
  if(race&&exs)exTick(dt);
  hazTick(race?raceT:time);
  const o=Object.assign({},sample(me.s)),k=o.k,ak=Math.abs(k);const all=[me,...riv,...traf];
  if(!race){if(mode==='menu'&&!LAP&&me.s>c.len+300){me.s=320;camI=true}me.tx=me.tx??me.x;me.l=me.k.l;const y=me.yaw;ai(me,dt,all,(mode==='end'?46:40)-cornerCut(me.s)*(c.city?.3:.7),1);me.st=damp(me.st,cl((me.tx-me.x)*.3+k*20,-1,1),5,dt);me.on=me.dr=false;me.vx=0;me.dt=me.tb=me.pb=0;me.yaw=damp(y,me.st*.1+k*(c.city?8:14),5,dt);const e=air(me,dt);if(e==='fall'){me.h=0;me.vy=0;me.air=false;me.s+=20}}
  else if(caught>0){me.tx=me.x;me.s+=me.v*dt/brR(me.s);me.yaw=damp(me.yaw,0,5,dt)}
  else if(me.fall>0){me.fall-=dt/(1-(me.k.p_fs||0));me.vy-=GR*dt;me.h+=me.vy*dt;me.s+=me.v*dt*.5/brR(me.s);me.x+=me.vx*dt;me.tum+=dt*2.6;if(go)raceT+=0;
    if(me.fall<=0&&me.hb){const [h,i,lp]=me.hb;me.hb=null;me.s=lp*LAP+h.a+i*h.L+.05;me.x=hopX(h,i,lp);me.vx=0;me.v=h.v;me.h=0;me.hp=h;me.hi=i;h.hit[i]=time;me.tum=0;me.yaw=0;me.inv=1;me.st=0;me.fall=0;camI=true;ring(at(me.s,me.x,.5,new V3),5,.5,[.6,1.6,2]);if(on())tone('sine',300,900,.25,.4)}
    else if(me.fall<=0&&mazeAt(me.s)){const h=mazeAt(me.s),lp=lapOf(me.s),i=Math.min(h.n,Math.floor((lapS(me.s)-h.a)/h.L)+1);me.s=lp*LAP+h.a+i*h.L+1;me.x=i<h.n?(chain(h,lp,2)[i]-1)*HWs(me.s)*2/3:0;me.vx=0;me.v=course.ex?56:34;me.h=1.6;me.vy=0;me.air=true;me.at=0;me.tum=0;me.yaw=0;me.inv=1.4;me.st=0;camI=true;ring(at(me.s,me.x,1,new V3),4,.5,[.6,1.6,2]);if(on())tone('sine',300,900,.25,.4)}
    else if(me.fall<=0){const g=gapAt(me.s)||gapAt(me.s-12)||gapAt(me.s-30);let s=me.s;if(g)s+=g.b-lapS(s)+8;while(forkAt(s,6))s+=5;me.s=s;me.x=0;me.vx=0;me.v=course.ex?46:24;me.h=2.2;me.vy=0;me.air=true;me.at=0;me.tum=0;me.yaw=0;me.inv=1.6;me.st=0;camI=true;ring(at(s,0,1,new V3),4,.5,[.6,1.6,2]);if(on())tone('sine',300,900,.25,.4)}
    // 0보다 조금 작은 값이 남으면 다음 추락을 못 알아챈다 (맵 밖을 계속 떠다니던 버그)
    if(me.fall<=0)me.fall=0}
  else{const steer=key.r-key.l||key.a,K=me.k,sl=!me.air&&slickAt(me.s,me.x),gr=c.grip*(sl?.28+.6*(K.p_wet||0):1);
    me.st=damp(me.st,steer,key.a?11:steer?7:10,dt);
    me.dr=!!key.d&&me.v>20&&Math.abs(me.st)>.2&&!me.air;
    // 드리프트 단계와 부스터
    if(me.dr){const a=stage(me.dt);me.dt+=dt*(.8+.04*K.st[2])*(K.dq||1);me.dg=.14;const b=stage(me.dt);if(b>a){buzz(8+6*b);if(on()){tone('triangle',420+220*b,900+300*b,.14,.5);tone('square',840+440*b,1300+400*b,.07,.1);hit(S.ac.currentTime,.05,.5,3800,'highpass',S.m)}}}
    else if(me.dt>0&&(me.dg-=dt)<=0){const n=stage(me.dt);if(n&&!me.air){turbo(n,SN2[n-1]);if(n===3)run.ultra++;me.turbos++;if(me.turbos>(save.turbo|0))save.turbo=me.turbos}me.dt=0}
    if(key.n&&!me.on&&me.nit>.12&&go){me.on=true;if(me.k.hop&&!me.air){me.vy=7.4;me.h=Math.max(me.h,.05);me.air=true;me.at=0;me.sq=1.2;if(on())tone('sine',240,760,.2,.4)}const p=tail();ring(p,4.2,.34,[.5,1.2,2.6]);ring(p,2.4,.22,[1.6,2,2.6]);jolt(0,.8,0,0,34);flash=Math.max(flash,.16);buzz([14,16,34]);if(on()){hit(S.ac.currentTime,.55,.8,480,'bandpass',S.m);tone('sine',110,36,.4,1);tone('sawtooth',90,260,.3,.14)}}
    if(nb.lk&&!me.on&&go)nb.lock(0); // 톡 켠 니트로는 다 닳으면 끝난다. 다시 찼을 때 저절로 켜지지 않는다
    if(me.nit<=0||!key.n)me.on=false;me.tb-=dt;me.pb-=dt;
    if(me.on)me.nit=Math.max(0,me.nit-dt*K.drain);else if(go)me.nit=Math.min(1,me.nit+dt*(.018+(me.dr?K.fill:0)+(draft>.3?.09:0)));
    // 부스터 발판
    beltStep(dt);
    if(!me.air&&me.pb<.5)for(const p of feat.pads){if(!same(p))continue;const s=lapS(me.s);if(s>p.a&&s<p.b&&Math.abs(me.x-p.x)<2.2){me.pb=.9;me.v=Math.min(Math.max(me.v,K.vn+3),me.v+13);const q=tail();ring(q,4,.35,[.3,1.6,2.2]);jolt(0,.6,0,0,30);buzz([10,12,26]);if(on()){tone('sawtooth',240,980,.26,.2);tone('sine',90,50,.25,.8);hit(S.ac.currentTime,.4,.6,1100,'bandpass',S.m)}break}}
    const bst=me.on||me.pb>0||me.tb>0;
    const top=((me.pb>0?K.vn+5:me.on?K.vn:me.tb>0?K.v+[0,7,12,18][me.ts]:K.v)+(draft>.3?5:0)-(me.dr?5-(K.st[2]-5)*.8-(K.dv||0):0))*hillF(me.s),acc=go?(me.v<top?(bst?K.bacc:K.acc)*(1-(me.v/(top+6))**2)+1:-9):0;
    me.v=Math.max(0,me.v+(me.air?-1.5*dt:(acc-o.g*7-Math.max(0,ak-.007)*me.v*me.v*(me.dr?me.k.scrub:.4))*dt));if(key.d&&!me.dr&&go&&!me.air&&me.dt<=0)me.v=Math.max(18,me.v-26*dt);
    const f=Math.min(1,me.v/28);let tvx=me.st*(me.dr?K.dl:K.sl||14)*f-k*(me.dr?drift(K,me.v):me.v*me.v*(K.sk||.47));
    if(!BR)for(const w of feat.winds){const s=lapS(me.s);if(s>w.a&&s<w.b){const g=w.f*(.45+.55*Math.sin(raceT*1.7));tvx+=g;if(c.ex&&Math.random()<dt*34){const p=at(me.s+8+Math.random()*34,-Math.sign(g)*(6+Math.random()*8),.8+Math.random()*3,new V3),q=at(me.s+20,0,0,new V3),r=at(me.s+20,1,0,new V3).sub(q);puff(p,r.multiplyScalar(g*2.6).addScaledVector(U.uCarD.value,me.v*.55),.7+Math.random()*.8,.5,.42,2.4)}}}
    if(me.hp)me.vx=damp(me.vx,me.st*(K.hs||22),K.hs?11:8,dt);else if(me.can)me.vx=damp(me.vx,me.st*15,5,dt);else if(me.air)me.vx=damp(me.vx,me.st*9*(1+(K.p_af||0)),2.2*(1+(K.p_af||0)),dt);else me.vx=damp(me.vx,tvx,(me.dr?5:9)*gr,dt);
    me.x+=me.vx*dt;me.s+=me.v*dt/cl(1-k*me.x,.6,1.6)/brR(me.s);brStep(me);
    me.yaw=damp(me.yaw,me.st*(me.dr?.46:.11)*f+k*(me.dr?11:6)+(sl?Math.sin(time*9)*.12:0),me.dr?6:8,dt);
    const e=air(me,dt);
    if(e==='launch'){const er=me.can.kind;if(er!=='fall')pop(er==='cannon'?'발사!!!':er==='erupt'?'화산 폭발!!!':er==='toast'?'띵!!!':er==='leaf'?'잎사귀 점프!!!':er==='twist'?'회오리!!!':'푸슈우우우!!!','b3');if(er==='fall'){me.rc=0;jolt(0,2,0,0,18);buzz(30);if(on())tone('triangle',980,70,1.5,.4)}else{flash=Math.max(flash,.5);jolt(0,-3,0,0,60);buzz([40,30,80]);const p=me.car.position.clone();ring(p,9,.5,er==='spout'?[.8,1.8,2.6]:er==='leaf'?[.9,2.2,.5]:[2.6,1,.2]);ring(p,14,.7,er==='spout'?[.6,1.2,2]:er==='leaf'?[1.4,1.8,.4]:[2.2,.6,.1]);for(let i=0;i<(er==='toast'?14:26);i++)puff(p.clone(),new V3((Math.random()-.5)*20,Math.random()*12,(Math.random()-.5)*20).addScaledVector(U.uCarD.value,me.v*.3),1.4+Math.random()*1.4,1+Math.random()*.6,.75,6);me.rc=0;if(on()){boom(1,0,0);tone('sawtooth',90,700,1.1,.35);tone('sine',60,30,.7,1.2);hit(S.ac.currentTime,1.6,.9,900,'bandpass',S.m)}}}
    // 징검다리: 밟을 때마다 음이 올라가고, 가짜를 밟거나 빗나가면 떨어진다
    if(e==='hop0'){me.cb=0;me.hn=me.hp.n;pop(me.hp.mem?'외운 대로!':me.hp.solo?(me.hp.id?'더 빨라졌다!':'고래 등을 밟아라!'):me.hp.zap?'번개 칠 때 봐라!':course.ex?(me.hp.id?'아무것도 믿지 마':'초록도 믿지 마'):me.hp.id?'하늘 계단!':'진짜 발판을 찾아라!',course.ex?'bad':'b2');me.sq=1.2;jolt(0,-2,0,0,14);if(on())tone('sine',200,700,.25,.5)}
    if(e==='hop'){const i=me.hi,p=me.car.position.clone();me.hp.hit[i]=time;me.cb++;me.nit=Math.min(1,me.nit+.06);me.sq=.72;ring(p,5.5,.36,[.4,2.2,1.1],1);ring(p,3,.25,[1.2,2.4,1.4]);jolt(0,-3.2,0,0,9);buzz(18);if(on()){tone('sine',220*2**(Math.min(12,me.cb)*2/12),660*2**(Math.min(12,me.cb)*2/12),.2,.5);tone('triangle',130,50,.12,.7)}if(me.cb>2)pop(me.cb+'연속!','sm b'+Math.min(3,1+(me.cb/3|0)))}
    if(me.hp&&me.hp.lie){const h=me.hp,i=me.hi+1,lp=lapOf(me.s),d=h.a+i*h.L-lapS(me.s),f=lieAt(h,i,lp);if(f!==chain(h,lp,1)[i]&&d<FLIP*h.L&&h.fl!==i+'/'+lp){h.fl=i+'/'+lp;const p=at(h.a+i*h.L,hopX(h,i,lp,f),.6,new V3);ring(p,6,.3,[3,.3,.3],1);pop('배신!','sm bad');buzz(22);if(on()){tone('square',900,180,.14,.3)}}}
    if(e==='miss'&&me.hb[0].mem){const [h,i,lp]=me.hb;for(const l of[0,1,2])if(Math.abs(me.x-hopX(h,i,lp,l))<4.2)h.bad[i+'/'+l]=1;strip(h,i);exS=1.9}
    if(e==='miss'){me.fall=1.05;me.vy=-3;me.h=0;me.cb=0;me.nit*=.5;me.on=false;const p=me.car.position.clone();if(me.hb[3])me.hp.hit['x'+me.hb[1]]=time;shatter(p,18,1,U.uCarD.value.clone().multiplyScalar(me.v*.5),6);ring(p,6,.4,[2.6,.4,.3],1);pop(me.hb[3]?'가짜였다!':'앗!','bad');buzz([30,30,60]);if(on())tone('sawtooth',420,70,.7,.2)}
    // 하늘의 링
    if(X3){const ls=lapS(me.s);if(!BR)for(const q of feat.rings){const d=ls-q.s;if(q.lap!==me.lap&&d>=0&&d<me.v*dt+1&&Math.abs(me.x-q.x)<3.5&&Math.abs(me.h-q.h)<4){q.lap=me.lap;q.t=0;run.ring++;me.rc=(me.rc|0)+1;me.nit=Math.min(1,me.nit+.12);ring(me.car.position,5,.35,[2.2,1.5,.4]);beep(660*2**(me.rc*2/12),.22);buzz(12);const n=feat.rings.filter(r=>canAt(r.s)===canAt(q.s)).length;pop(me.rc>=n?'퍼펙트!':me.rc+' 링!','sm b'+Math.min(3,1+me.rc/2|0));if(me.rc>=n){me.nit=1;me.pf=1}}}
      if(MAPS[c.theme])mapStep(dt);
      for(const q of feat.says){const d=ls-q.s;if(!BR&&d>=0&&d<me.v*dt+1&&q.lap!==me.lap){q.lap=me.lap;pop(q.t,(c.ex?'sm ':'')+'b2')}}
      if(c.theme==='volcano'&&!me.air&&me.v>25&&Math.random()<dt*13){jolt(0,(Math.random()-.35)*1.5,0,(Math.random()-.5)*.35);me.sv+=(Math.random()-.5)*1.4}}
    if(e==='jump'){jolt(0,2.4,0,0,12);me.sv=5;buzz(14);if(on()){tone('triangle',180,520,.22,.4);hit(S.ac.currentTime,.3,.4,900,'bandpass',S.m)}}
    if(e==='land'&&me.hn){const ok=me.cb>=me.hn-1;me.hn=0;me.cb=0;turbo(ok?3:1);if(ok){me.nit=1;run.per++}pop(ok?'완벽하게 건넜다!':'건넜다!',ok?'b3':'sm b1');me.at=0}
    if(e==='land'){const i=me.imp,n=cl(i/15,0,1);if(i>3){const p=me.car.position.clone();ring(p.setY(p.y-.2),3+4*n,.36,[.9,.95,1.2],1);me.sq=1-.34*n;jolt(0,-7*n,0,(Math.random()-.5)*n,-10*n);if(n>.45)hs=Math.max(hs,REDUCE?0:.045);buzz(Math.round(16+36*n));if(on()){tone('sine',120,34,.26,1.1*n+.2);hit(S.ac.currentTime,.14,.9*n,900,'lowpass',S.m)}
      for(let j=0;j<8+n*10;j++){const a=Math.random()*6.28;puff(p.clone(),new V3(Math.cos(a)*7,1+Math.random()*2,Math.sin(a)*7).addScaledVector(U.uCarD.value,me.v*.8),.5+Math.random()*.4,.45+Math.random()*.3,.6,3)}}
      if(me.can===null&&me.at>1.2&&go&&X3){turbo(3);pop(me.pf?'퍼펙트 착륙!':'착륙!','b3');me.pf=0;me.can=undefined;me.at=0}
      if(me.at>.75&&go){me.nit=Math.min(1,me.nit+.12);turbo(1);pop('착지 부스터!','sm b1')}}
    if(e==='fall'&&!me.fall){me.fall=.75}
    // 벽, 난간 없는 끝, 섬
    if(feat.brs.length)Object.assign(o,sample(me.s));const ax=Math.abs(me.x),sg=Math.sign(me.x),lim=o.w-.75+(feat.brs.length?cutLim(me.s,sg):0);
    if(ax>lim&&me.hp){me.x=sg*lim;me.vx=0}else if(ax>lim){if(openAt(me.s,sg)&&!c.city){if(ax>o.w+.7&&!me.fall){me.fall=1;me.vy=Math.max(me.vy,1);pop('추락!','bad');if(on())tone('sawtooth',420,70,.7,.2)}}
      else{const im=Math.abs(me.vx);me.x=sg*lim;if(im>3&&me.h<1.6){if(!(run.wt>0)){run.wall++;run.wt=.5}me.v*=1-Math.min(.16,im*.011)*(me.k.round?.35:1);const n=cl(im/17,0,1);impact(at(me.s,me.x+sg*.7,.7,new V3),.18+.5*n,{side:-sg,back:-.3,glass:0});spark(me.s,me.x+sg,12+20*n|0);if(n>.4)shatter(at(me.s,me.x,.6,new V3),7,c.snow>.3?2:0,U.uCarD.value.clone().multiplyScalar(me.v*.6))}
        if(me.h<1.6){me.v-=me.v>30?(me.k.round?7:20)*dt:0;scr=.12;if(Math.random()<dt*70)spark(me.s,me.x+sg,2);if(Math.random()<dt*12)jolt(-sg*.5*o.w/8,Math.random()*.6,0,-sg*.12)}me.vx=-sg*Math.min(6,im*.45)}}
    const fk=forkAt(me.s);if(fk&&me.x>fk.l-.9&&me.x<fk.r+.9&&me.h<1.1){const m=(fk.l+fk.r)/2,sd=me.x<m?-1:1,edge=sd<0?fk.l-.9:fk.r+.9,dep=Math.abs(me.x-edge);
      if(lapS(me.s)-fk.a<5&&dep>.8&&me.inv<=0){me.v*=.4;me.inv=.8;impact(at(me.s+2,me.x,.8,new V3),.95,{back:-1,side:sd*.5});shatter(at(me.s+2,me.x,.8,new V3),16,0,U.uCarD.value.clone().multiplyScalar(me.v));spark(me.s+2,me.x,30);pop('쾅!','bad')}else if(Math.abs(me.vx)>3){impact(at(me.s,edge,.6,new V3),.28,{side:sd,glass:0});spark(me.s,edge,12)}
      me.x=edge;me.vx=sd*Math.max(3,Math.abs(me.vx)*.4)}
    // 움직이는 장애물
    if(me.inv<=0)for(const {h,g} of hazT){if(h.off||!same(h))continue;let d=(lapS(h.s)-lapS(me.s))*brR(me.s);const z=HZ[h.kind];if(Math.abs(d)<z[1]+me.k.l/2-.2&&Math.abs(h.x-me.x)<z[0]+me.k.w/2-.15&&me.h<z[2]){if(run.sh>0){run.sh--;me.inv=1.2;const p=me.car.position.clone();ring(p,5,.45,[2.2,1.1,1.6]);ring(p,3.4,.35,[1.2,1.6,2.4]);pop('보호막!'+(run.sh?' '+run.sh+'번 남음':''),'sm b2');buzz(26);if(on()){tone('sine',900,300,.3,.4);tone('triangle',1400,700,.2,.2)}continue}if(me.k.round){run.haz++;const sd=me.x>=h.x?1:-1;me.vx=sd*10+(h.vx||0)*.3;me.v*=.88;me.inv=.9;const p=me.car.position.clone();ring(p,4.4,.35,[.6,1.5,2.6]);pop('미끄덩!','sm b1');buzz(18);if(on())tone('sine',700,260,.22,.35);continue}run.haz++;const sd=me.x>=h.x?1:-1,m=1.5-me.k.m*.5;me.v*=1-.55*m;me.vx=sd*12+(h.vx||0)*.5;me.vy=6;me.h=Math.max(me.h,.1);me.air=true;me.at=-1;me.spin=.9;me.inv=1.1;me.on=false;me.dt=0;
      const p=at(me.s,(me.x+h.x)/2,1.1,new V3);impact(p,1,{side:sd,back:-1,up:5});shatter(p,24,{ball:c.x?0:2,log:3,cargo:0,hammer:4,glove:1,ship:3,bolt:4,crush:1,mill:4,acorn:3}[h.kind]||0,U.uCarD.value.clone().multiplyScalar(me.v*.7),9);spark(me.s,me.x,h.kind==='cargo'?34:8);pop({ball:'퍽!',log:'쿵!',cargo:'쾅!',hammer:'와장창!',met:'콰앙!',bolt:'찌릿!',glove:'캥펀치!!',ship:'철썩!',crush:'납작!!',mill:'휙!!',acorn:'콩!!'}[h.kind],'bad')}}
    // 급커브 안내 (turns는 노을 눈길에만 있다)
    const T1=$('turn');if(turns.length){const s=lapS(me.s);let z=null;for(const q of turns){const d=q.a-s;if(d>-8&&d<me.v*1.9){z=q;break}}if(z!==last.turn){last.turn=z;if(z){T1.classList.toggle('left',z.dir<0);$('tt').textContent=(z.dir<0?'왼쪽':'오른쪽')+' 급커브';beep(620,.07)}T1.style.opacity=z?1:0}}
  }
  if(scr>0){scr-=dt;if(S.skid&&on())S.skid.f.setTargetAtTime(2600,S.ac.currentTime,.02)}else if(S.skid&&on())S.skid.f.setTargetAtTime(1700,S.ac.currentTime,.05);
  me.inv-=dt;me.spin=Math.max(0,(me.spin||0)-dt);draft=0;me.sv+=((1-me.sq)*260-me.sv*13)*dt;me.sq=cl(me.sq+me.sv*dt,.6,1.25);
  if(!race&&net.live)net.tick(dt);
  if(!net.live)for(const q of riv){if(q.gone)continue;BR=q.br||null;if(race&&feat.brs.length){cutAi(q);brStep(q);BR=q.br||null}let t=q.pace;const d=q.s-me.s;if(race){if(d>50)t*=1-.2*ss(50,300,d);else if(d<-50)t*=1+.1*ss(50,240,-d);t*=hillF(q.s)}else t*=.7;q.spin=Math.max(0,(q.spin||0)-dt);
    if(go||mode==='end'){{const hq=hopAt(q.s),mq=mazeAt(q.s);if(hq){const i=Math.min(hq.n,Math.floor((lapS(q.s)-hq.a)/hq.L)+1);q.tx=q.x=damp(q.x,hopX(hq,i,lapOf(q.s)),6,dt)}else if(mq){const i=Math.min(mq.n,Math.floor((lapS(q.s)+q.v*.3-mq.a)/mq.L));q.tx=q.x=damp(q.x,(chain(mq,lapOf(q.s),2)[i]-1)*HWs(q.s)*2/3,6,dt)}}ai(q,dt,all,q.spin>.2?q.v*.96:(mode==='end'?56:t)-cornerCut(q.s),1);const e=air(q,dt);if(e==='fall'){const g=gapAt(q.s);q.s+=(g?g.b-lapS(q.s):10)+4;q.h=q.vy=0;q.air=false;q.v=22}
      for(const {h,g} of hazT){if(h.off||!same(h))continue;const z=HZ[h.kind],e=lapS(h.s)-lapS(q.s);if(!(q.spin>0)&&Math.abs(e)<z[1]+1.6&&Math.abs(h.x-q.x)<z[0]+.6&&q.h<z[2]&&!(q.hz===h&&time-q.hzt<3)){q.hz=h;q.hzt=time;if(Math.random()<.45){q.v*=.5;q.spin=.8;if(Math.abs(d)<60)shatter(at(q.s,q.x,1,new V3),8,2,U.uCarD.value.clone().multiplyScalar(q.v*.5))}}}}
    q.dy=damp(q.dy,cl(sample(q.s).k*(c.city?8:20),-.42,.42),4,dt);if(!q.done&&q.s>=c.len)q.done=raceT||1}
  BR=me.br||null;
  for(const q of traf){q.v0=q.v0||q.v;
    if(q.fly>0){q.fly-=dt;q.vy-=GR*dt;q.h+=q.vy*dt;q.x+=q.vx*dt;q.s+=q.v*dt;q.tum+=q.tw*dt;if(q.h<0&&q.vy<0){q.h=0;q.vy*=-.38;q.vx*=.6;q.v*=.7;q.tw*=.6;if(Math.abs(q.s-me.s)<90)spark(q.s,q.x,10)}if(q.fly<=0){q.s=me.s-90;q.h=0;q.tum=0}}
    else{const r=feat.ramps.find(r=>r.b>q.s&&r.b-q.s<75&&lane(q.ln)>r.l0-1.4&&lane(q.ln)<r.l1+1.4);if(r&&q.rr!==r){q.rr=r;q.ln=lane(0)<r.l0-1.4?0:lane(3)>r.l1+1.4?3:q.ln}
      ai(q,dt,[...traf,me],q.spin>0?q.v*.98:q.v0,0);q.x+=q.vx*dt;q.vx=damp(q.vx,0,3,dt);q.tx=lane(q.ln);const u=rampAt(q.s,q.x);q.h=u?u.h*((lapS(q.s)-u.a)/(u.b-u.a))**1.35:damp(q.h||0,0,9,dt)}
    q.spin=Math.max(0,q.spin-dt);
    if(q.s<me.s-70){let f=me.s;for(const z of traf)f=Math.max(f,z.s);{const g=course.tg||1;q.s=Math.max(me.s+330,f+(26+Math.random()*44)*g)}q.ln=Math.floor(Math.random()*4);q.x=q.tx=lane(q.ln);q.v=q.v0=20+Math.random()*8;q.pd=undefined;q.fly=q.h=q.tum=q.vx=0;if(race&&q.s>c.len-60)q.s=me.s+1500}}
  for(const q of onc){q.s-=q.v*dt;if(q.s<me.s-60)q.s=me.s+560+Math.random()*180}
  // 충돌, 근접 추월, 슬립스트림
  if(race&&go&&!(me.fall>0))for(const q of[...riv,...traf]){if(q.fly>0||q.gone||q.fall||me.hp&&!q.net||(q.br||null)!==BR)continue;const d=(q.s-me.s)*brR(me.s),L=(q.l+me.k.l-.1)/2,Wd=(q.w+me.k.w-.1)/2,mr=cl(2*q.m/(me.k.m+q.m),.35,1.6),dx=me.x-q.x,ax=Math.abs(dx),dh=Math.abs(me.h-(q.h||0)),tall=q.m>2?3:1.25;
    if(d>L&&d<34&&ax<1.3&&me.v>40)draft=Math.max(draft,1-d/40);
    if(Math.abs(d)<L&&ax<Wd&&dh<tall&&me.inv<=0){const sg=dx>=0?1:-1,side=Wd-ax<.75&&Math.abs(d)<L*.92,F=U.uCarD.value,P0=at(me.s+cl(d,-1.5,2),(me.x+q.x)/2,.8,new V3);
      if(side){me.vx=sg*7*mr;me.x+=sg*(Wd-ax);me.v*=1-.035*mr*mr;const win=2-mr;if(q.race){q.x=cl(q.x-sg*(.3+Math.max(0,1-mr)*6),-o.w+1,o.w-1);q.tx=q.x;q.v*=1-.06*win;if(mr<.86){q.v*=.82;q.spin=.9;q.vy=4;q.h=.1;q.air=true;q.at=0;pop('밀어냈다!','sm b2');me.nit=Math.min(1,me.nit+.08)}}q.vx=-sg*4*win;
        impact(P0,.3+.12*win,{side:sg,glass:0,good:mr<.86,stop:mr<.86?.07:.03});spark(me.s,me.x-sg,18);shatter(P0,5,1,F.clone().multiplyScalar(me.v*.8))}
      else if(d>0){const dv=me.v-q.v,k=cl(dv/42,.25,1);
        if(!q.race&&q.m<1.5&&dv>17){ // 승용차는 날려버린다
          q.fly=1.7;q.vy=6.5+dv*.12;q.vx=-sg*(4+Math.random()*7);q.v=me.v*.92+6;q.tum=0;q.tw=(Math.random()<.5?-1:1)*(6+Math.random()*4);me.v-=dv*.42*mr;me.inv=.5;me.vx=sg*4;impact(P0,.6+.4*k,{back:-.8,side:sg*.3,up:4});shatter(P0,16,1,F.clone().multiplyScalar(me.v),8);shatter(P0,10,0,F.clone().multiplyScalar(me.v),8);spark(q.s-q.l/2,me.x,34);pop('날려버렸다!','b2');me.nit=Math.min(1,me.nit+.05)}
        else{me.v=Math.max(q.v*.82,me.v-dv*1.05*Math.min(1.1,.25+.75*mr));q.v+=Math.min(22,dv*.35*(2-mr));q.spin=.8;if(q.race&&dv>12){q.vy=3.5;q.h=.1;q.air=true;q.at=0}me.vx=sg*(q.x*sg>o.w-4.4?-9:9);if(mr>.86)me.on=false;me.inv=.55;impact(P0,k*cl(mr,.6,1.3),{back:-1,side:sg*.4});spark(q.s-q.l/2,me.x,28);shatter(P0,q.m>2?18:9,0,F.clone().multiplyScalar(me.v),7);if(dv>16)pop('쾅!','bad')}}
      else{q.v=Math.min(q.v,me.v*.9);me.v+=2.5;impact(P0,.25,{back:.7,glass:0});spark(me.s-2,me.x,10)}}
    const pd=q.pd;if(pd!==undefined&&pd>0&&d<=0&&d>-20){if(!q.race&&me.inv<=0&&me.h>1.5&&ax<Wd+.4){me.near++;me.nit=Math.min(1,me.nit+.22);pop('뛰어넘기!','sm b2');beep(1500,.1)}else if(!q.race&&ax<Wd+1.05&&me.v-q.v>20&&me.inv<=0){me.near++;me.nit=Math.min(1,me.nit+.13);say('아슬아슬 +니트로');beep(1320,.09);jolt(dx>0?1.2:-1.2,0,0,0,4)}else if(q.race){me.nit=Math.min(1,me.nit+.1);say('추월!')}}q.pd=d}
  let rk=1;for(const q of riv)if(q.s>me.s&&!q.gone)rk++;if(race)me.rank=rk;
  if(race&&LAP){const l=Math.floor(me.s/LAP);if(l>me.lap&&l<c.laps){me.lap=l;pop(l===c.laps-1?'마지막 바퀴!':l+1+'바퀴째','b3');[660,880].forEach((f,i)=>setTimeout(()=>beep(f,.14),i*110))}}
  if(go&&!net.live)raceT+=dt;me.best=Math.max(me.best,me.v);
  if(race&&me.s>=c.len&&!caught)net.live?net.finish():finish(rk);
  me.roll=damp(me.roll,-me.st*(me.dr?.09:.035)*Math.min(1,me.v/30),7,dt);
  if(me.k.fx&&(me.on||me.tb>0)&&mode==='race')boostFx(dt);
  // 입자: 불꽃, 눈가루, 타이어 연기
  for(let i=parts.length;i--;){const p=parts[i];p.t-=dt;if(p.t<=0){parts.splice(i,1);continue}p.v.y-=9*dt;p.v.multiplyScalar(1-1.6*dt);p.p.addScaledVector(p.v,dt)}
  for(let i=puffs.length;i--;){const p=puffs[i];p.t-=dt;if(p.t<=0){puffs.splice(i,1);continue}p.v.multiplyScalar(1-.45*dt);p.p.addScaledVector(p.v,dt);p.z+=p.g*dt}
  hitTick(dt);
  const cx=Math.cos(o.h),sx=Math.sin(o.h),tnl=inTun(me.s);
  const emit=(q,rate,big)=>inBR(q.br,()=>{if(X3){if(c.theme!=='volcano'&&!big||trk.st&&sample(q.s).ny<.5)return;rate*=1.25}if(q.h>.4||Math.random()>rate*dt)return;for(const s of[-1,1]){const p=at(q.s-1.6,q.x+s*.85,.2,new V3);puff(p,new V3((Math.random()-.5)*2.4+cx*s*1.6-(big?cx*(q.st||0)*5:0),.7+Math.random()*(big?1.3:1.8),(Math.random()-.5)*2.4+sx*s*1.6).add(tv.set(sx,0,-cx).multiplyScalar(q.v*(big?.93:.92))),big?.35:.25+Math.random()*.15,big?.6+Math.random()*.3:.38+Math.random()*.2,big?.62:.34,big?3:1.8)}});
  if(me.v>15)emit(me,me.dr?60:(tnl?2:(c.rain?26:20)*me.v/60),me.dr);for(const q of riv){const d=q.s-me.s;if(d>2&&d<70&&!tnl)emit(q,Math.abs(q.dy)>.18?16:6,Math.abs(q.dy)>.18)}
  // 드리프트 단계 불꽃
  const sn=me.dr?stage(me.dt):0;if(sn&&Math.random()<dt*(50+30*sn))for(const s of[-1,1])parts.push({p:at(me.s-1.7,me.x+s*.95,.15,new V3),v:new V3((Math.random()-.5)*6-cx*me.st*4,1.5+Math.random()*3.5,(Math.random()-.5)*6-sx*me.st*4).addScaledVector(U.uCarD.value,me.v*.82),t:.3,l:.34,c:SC[sn-1],z:.09+.03*sn});
  camX=camI?me.x:damp(camX,me.x,7,dt);camY=camI?0:damp(camY,me.dr?me.st:0,3,dt);camH=camI?me.h:me.can&&mode==='race'?camH:damp(camH,me.fall>0?camH:Math.max(0,me.h),me.air?9:12,dt);nitV=damp(nitV,me.on?1:me.pb>0?.9:me.tb>0?.4+.2*me.ts:0,me.on||me.pb>0||me.tb>0?8:3,dt);azL=c.city?damp(azL,sample(me.s+60).h*.72,camI?60:1.2,dt):0;camI=false;
  shake=Math.max(0,shake-dt*2.2);hitT=Math.max(0,hitT-dt*2);
  if(msgT>0&&(msgT-=dt)<=0)$('msg').style.opacity=0}

// 잡혔을 때: 어디까지 갔는지와 몇 번째 도전인지를 남긴다
function failed(){eCr([]);const id=course.id,p=pct(),b=save.exp[id]|0;caught=0;if(p>b)save.exp[id]=p;store();me.tx=me.x;goto('end');$('eG').hidden=true;$('msg').style.opacity=0;document.body.classList.add('dead');$('eU').hidden=true;$('eT').textContent=course.cg[1];$('eB').textContent=course.taunt.find(t=>p<t[0])[1]+(p>b&&b?' 그래도 '+(p-b)+'% 더 갔어요.':'');$('again').textContent='다시 도전';
  $('stats').innerHTML=[[p+'%','달린 거리'],[Math.max(p,b)+'%','가장 멀리'],[save.ext[id]|0,'번째 도전']].map(x=>`<div><b class="num">${x[0]}</b><span>${x[1]}</span></div>`).join('');$('next').textContent='다른 코스로';if(on()){tone('sawtooth',160,40,1.4,.25);tone('sine',55,25,1.4,.9)}}
function finish(rk){document.body.classList.remove('dead');$('again').textContent='다시 달리기';const c=course,id=c.id,bk=id+(me.k.pt?'~p':''),rec=+raceT.toFixed(2),b=save.best[bk],kg=me.k.id==='kangpu',nb=!kg&&(!b||rec<b);if(nb){save.best[bk]=rec;save.by[bk]=me.k.id}const was=KARTS.map(open),wasC=COURSES.map(exOpen);if(rk===1)save.win[id]=1;const fresh=KARTS.filter((k,i)=>!was[i]&&open(k));store();const nc=COURSES.filter((k,i)=>!wasC[i]&&exOpen(k)),nu=[fresh.length?'새 차 잠금 해제: '+fresh.map(k=>k.name).join(', '):'',nc.length?'새 코스가 열렸어요: '+nc.map(full).join(', '):''].filter(Boolean);$('eU').hidden=!nu.length;$('eU').textContent=nu.join(' / ');if(fresh.length)garagePick=KARTS.indexOf(fresh[0]);me.tx=me.x;goto('end');goalEnd();$('msg').style.opacity=0;$('turn').style.opacity=0;
  if(exs)save.exp[id]=100;store();$('eT').textContent=exs?'탈출 성공!':rk===1?'우승!':rk+'위 완주';$('eB').textContent=(exs?(save.ext[id]|0)+'번 만에 살아서 나왔어요. ':'')+(kg?'캥푸 기록은 반칙이라 최고 기록과 랭킹에 넣지 않아요.':(nb?(b?'최고 기록을 '+(b-rec).toFixed(2)+'초 줄였어요.':'이 코스의 첫 기록이에요.'):'최고 기록까지 '+(rec-b).toFixed(2)+'초 남았어요.'));
  $('stats').innerHTML=[[fmt(rec),'기록'],[Math.round(me.best*3.6),'최고 km/h'],exs?[left().toFixed(1)+'초','남긴 시간']:[me.turbos,'드리프트 부스터']].map(x=>`<div><b class="num">${x[0]}</b><span>${x[1]}</span></div>`).join('');
  $('next').textContent='다음: '+full(COURSES[nextC()]);if(S.ac)[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.35),i*120));board.finished(bk,rec);soloPay(id,rec);runDone({fin:1,turbo:me.turbos|0,near:me.near|0,win:rk===1?1:0,hard:c.star>=3?1:0})}

/* ---------- 화면 ---------- */
const cp=new V3,ct=new V3,lk=new V3;const upV=new V3(0,1,0);let canV=0,hopV=0,lpK=0,camI=true,camX=0,camY=0,camH=0,fov=66,azL=0,orb=0,nitV=0;
const QL=new T.Quaternion,EL=new T.Euler;
function place(q,rv){const b_=BR;BR=q.br||null;place_(q,rv);BR=b_}
function place_(q,rv){const o=sample(q.s),u=q.car;u.visible=Math.abs(q.s-me.s)<460;if(!u.visible)return;const hop=u.userData.hop&&!q.air&&!(q.h>.2)?Math.abs(Math.sin(q.s*.075))*Math.min(1,q.v/25):0;at(q.s,q.x,(q.h||0)+hop*.3,u.position);
  if(X3){const w=q.can?q.can.kind==='fall'?Math.max(-.85,Math.atan2(canD(q.can,q.cu),q.can.b-q.can.a)):Math.atan2(4*q.can.H*(1-2*q.cu),q.can.b-q.can.a):hop?Math.cos(q.s*.15)*.05:q.air?cl((q.vy||0)/Math.max(q.v,25),-.42,.42):q.rp?.2:0,sp=q.spin?(q.race||q===me?ss(0,1,q.spin/.9)*6.283*(q.x>0?1:-1):0):0;frameQ(o,u.quaternion);u.quaternion.multiply(QL.setFromEuler(EL.set(w,-(q.yaw||0)-(q.dy||0)+sp,(q.roll||0)+(q.tum||0)+(q.can?ss(.3,.72,q.cu)*6.2832*(q.x>0?1:-1):0),'YXZ')));return}const pit=hop?Math.cos(q.s*.15)*.05:q.air?cl((q.vy||0)/Math.max(q.v,25),-.42,.42):q.rp?.2:0;u.rotation.order='YXZ';u.rotation.set(Math.atan(o.g)*(rv?-1:1)+pit-(q.fly>0?0:0),-o.h-(q.yaw||0)-(q.dy||0)+(rv?Math.PI:0)+(q.spin?(q.race||q===me?ss(0,1,q.spin/.9)*6.283*(q.x>0?1:-1):Math.sin(q.spin*14)*q.spin*.25):0),(q.roll||0)+(q.tum||0));if(q.tum&&q.fly>0)u.position.y+=.7*Math.abs(Math.sin(q.tum/2))}
function lights(q,rv,brk){const u=q.car;if(!u.visible)return;const t=u.userData.tail,gy=u.position.y,d=Math.abs(q.s-me.s);if(rv&&q.s<me.s)return;
  for(const s of[-1,1]){tv.set(t[0]*s,t[1],rv?-t[2]:t[2]).applyQuaternion(u.quaternion).add(u.position);const x=tv.x,y=tv.y,z=tv.z;
    if(rv)addG(x,y,z,gy,1.5,1.35,1.1,1.5+d*.012,1.1+d*.012,.35);else{const f=brk?1.7:1;addG(x,y,z,gy,.85*f,.07*f,.12*f,.55+d*.008,.4+d*.008,.6)}}}
/* ---------- 차고 전시장 ----------
   차고에서는 달리던 길 대신 코스의 하늘만 남긴 전시대에 차를 세운다. 벽, 눈둑, 다른 차가 없으니 차를 가리거나 겹칠 것이 없다.
   카메라는 가만히 있고 차가 돈다. 차가 도는 원기둥 전체가 화면의 빈 자리(제목, 단추, 설명 칸을 뺀 곳)에 들어오는 거리를 계산해서 세운다. */
const showroom=(()=>{
  const sc=new T.Scene,FOV=26,EL=.2,hd=new V3,pv=new V3;let envT=null,R0=3,H0=2,fk='',an=0,pop=1,st=null,rc=null;
  const DIM='vec3 dim(vec3 c){return c*.62+vec3(.018,.01,.04);}';
  const back=new T.Mesh(sky.geometry,mat(`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}`,SKYF+DIM+`varying vec3 vD;void main(){gl_FragColor=vec4(dim(skyf(normalize(vD)))+(h21(gl_FragCoord.xy)-.5)/220.,1.);}`,{side:T.BackSide,depthWrite:false}));back.renderOrder=-10;back.frustumCulled=false;sc.add(tag(back,LR));
  const fu={uR:val(3),uB:val(new T.Vector2(1,2.2)),uA:val(0),uD:val(9)};
  const floor=new T.Mesh(new T.CircleGeometry(900,64).rotateX(-Math.PI/2),mat('varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',DIM+`varying vec3 vW;uniform float uR,uA,uD;uniform vec2 uB;void main(){vec3 V=uCam-vW;float D=length(V);V/=D;float r=length(vW.xz),aa=fwidth(r)+.004;
float on=smoothstep(uR+aa,uR-aa,r);vec3 c=mix(vec3(.045,.03,.10),vec3(.10,.08,.19),on);c+=vec3(.30,.24,.46)*exp(-r*r/(uR*uR*.9))*.5;
vec3 rd=reflect(-V,vec3(0.,1.,0.));vec3 rf=envL(rd,.25)*.35;if(uPl>0.){vec4 q=uRM*vec4(vW,1.);vec3 a=vec3(0.);float j=h21(gl_FragCoord.xy)-.5;for(int i=0;i<6;i++){float o=(float(i)-2.5+j)/3.;a+=min(texture2D(uRef,clamp(q.xy/q.w+vec2(o*.004,o*.012),.002,.998)).rgb,vec3(2.));}rf=a/6.;}
float f=.05+.95*pow(1.-max(V.y,0.),4.);c=mix(c,rf,clamp(f*(.35+.65*on),0.,.55));
vec2 p=vec2(vW.x*cos(uA)-vW.z*sin(uA),vW.x*sin(uA)+vW.z*cos(uA));vec2 e=abs(p)-uB+.5;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.5;c*=1.-.82*smoothstep(.45,-.35,d);
c+=(vec3(.56,.91,1.)*1.5*smoothstep(.05+aa,0.,abs(r-uR))+vec3(1.,.23,.42)*.28*exp(-abs(r-uR)*3.))*(1.-smoothstep(uD*1.5,uD*5.,D));
gl_FragColor=vec4(mix(c,dim(fogc(-V)),smoothstep(uD*1.25,uD*5.,D)),1.);}`,{u:fu}));floor.renderOrder=-5;floor.frustumCulled=false;sc.add(floor);
  // 어느 코스에서 열어도 차 색이 똑같이 보이게 조명은 따로 둔다
  const key=new T.DirectionalLight('#fff1e0',1.5),rim=new T.DirectionalLight('#9fc8ff',.9),amb=new T.HemisphereLight('#efe9ff','#3a2a66',.55);key.position.set(-4,7,6);rim.position.set(5,4,-6);[key,rim,amb].forEach(l=>{l.layers.enable(LR);sc.add(l)});
  const light=()=>{const e=new T.Scene,p=(w,h,c,k,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
    e.add(new T.Mesh(new T.SphereGeometry(40,24,12),new T.MeshBasicMaterial({color:'#4a3b7c',side:T.BackSide})),new T.Mesh(new T.CircleGeometry(39,24).rotateX(-Math.PI/2).translate(0,-3,0),new T.MeshBasicMaterial({color:'#1d1438',side:T.DoubleSide})));
    p(16,5,'#ffffff',6,0,13,3);p(4,9,'#ffe2c4',4,-14,5,6);p(4,9,'#bcd8ff',3.5,14,5,2);p(14,2.5,'#ff9ac2',2,0,4,-16);p(12,2,'#ffffff',2.2,0,3.5,17);envT=pm.fromScene(e,.02).texture;sc.environment=envT;e.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}})};
  // 차가 한 바퀴 돌 때 쓸고 지나가는 원기둥의 반지름과 높이 (전조등 빛은 빼고)
  function measure(){const c=me.car,k=ki+'/'+eqStr();if(fk===k)return false;fk=k;let r=0,h=0;const was=[c.position.clone(),c.quaternion.clone(),c.scale.clone()];c.position.set(0,0,0);c.quaternion.identity();c.scale.set(1,1,1);c.updateMatrixWorld(true);
    c.traverse(o=>{const g=o.geometry;if(!g||beams.includes(o))return;const a=g.attributes.position;for(let i=0;i<a.count;i++){pv.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);r=Math.max(r,Math.hypot(pv.x,pv.z));h=Math.max(h,pv.y)}});
    c.position.copy(was[0]);c.quaternion.copy(was[1]);c.scale.copy(was[2]);R0=r*1.03+.05;H0=h*1.03+.05;fu.uR.value=R0+.25;fu.uB.value.set(KARTS[ki].w/2+.1,KARTS[ki].l/2+.1);return true}
  // 글자와 단추를 뺀 빈 자리. 옆에 설명 칸이 있으면 그 왼쪽, 아래에 있으면 그 위
  const bx=i=>{const b=box2($(i));return b.width&&b.height?b:null};
  function area(){if($('parts').classList.contains('on')){const b=bx('ptW');if(b)return b.left>W*.15?[8,8,b.left-8,H-8]:[8,8,W-8,b.top-8]}
    const b=bx('kInfo')||bx('kGo'),n=bx('kNav'),t=bx('kT');if(!b||!n||!t)return rc||[0,0,W,H];return b.left>W*.35?[n.left,t.bottom+4,n.right,n.top-4]:[12,t.bottom+4,W-12,n.top-4]}
  // 원기둥 위아래 테두리를 화면에 찍어서 차지하는 네모를 구한다 (화면 가운데 기준, px)
  function rim2(d){const f=H/2/Math.tan(FOV*Math.PI/360),ce=Math.cos(EL),se=Math.sin(EL),ty=H0/2;let x=0,y0=1e9,y1=-1e9;for(let i=0;i<24;i++)for(const y of[0,H0]){const a=i/24*6.2832,R=y?R0:R0+.3,px=Math.sin(a)*R,pz=Math.cos(a)*R,dy=y-ty,z=d-pz*ce-dy*se,v=dy*ce-pz*se;if(z<.4)return null;x=Math.max(x,f*Math.abs(px)/z);y0=Math.min(y0,-f*v/z);y1=Math.max(y1,-f*v/z)}return[x,y0,y1]}
  function fit(a){const w=Math.max(40,a[2]-a[0]),h=Math.max(40,a[3]-a[1]);let lo=R0+1,hi=90;for(let i=0;i<22;i++){const d=(lo+hi)/2,b=rim2(d);b&&b[0]*2<=w&&b[2]-b[1]<=h?hi=d:lo=d}const b=rim2(hi);return{d:hi,x:(a[0]+a[2])/2-W/2,y:(a[1]+a[3])/2-H/2-(b[1]+b[2])/2}}
  const enter=()=>{cut=0;st=null;spin()},spin=()=>{an=.6;pop=REDUCE?1:0};
  function leave(){scene.add(me.car);me.car.scale.set(1,1,1);beams.forEach(b=>b.visible=true);st=null}
  function render(dt){if(!envT)light();if(me.car.parent!==sc){sc.add(me.car);st=null}beams.forEach(b=>b.visible=false);
    if(measure())st=null;rc=area();const g=fit(rc);if(!st)st=g;else for(const k in g)st[k]=REDUCE?g[k]:damp(st[k],g[k],11,dt);
    an+=dt*.42;pop=Math.min(1,pop+dt*3.2);const e=1-(1-pop)**3,A=Math.PI+an-(1-e)*.9;fu.uA.value=A;fu.uD.value=st.d;
    me.car.position.set(0,0,0);me.car.rotation.order='YXZ';me.car.rotation.set(0,A,0);me.car.scale.setScalar(.86+.14*e);rigTick(me.car,0,0,dt);if(me.car.userData.spin)me.car.userData.spin.rotation.z+=dt*1.5;
    darkM.envMapIntensity=bodyM.envMapIntensity=me.car.userData.p.envMapIntensity=1;
    cam.position.set(0,H0/2+Math.sin(EL)*st.d,Math.cos(EL)*st.d);cam.up.set(0,1,0);cam.fov=FOV;cam.setViewOffset(W,H,-st.x,-st.y,W,H);cam.updateProjectionMatrix();cam.lookAt(0,H0/2,0);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    U.uCam.value.copy(cam.position);U.uTime.value=time;U.uCarP.value.set(0,0,0);U.uPP.value.set(0,0,0);U.uPN.value.set(0,1,0);sunDir(.62);U.uAz.value=0;draw(dt,0,0,0,{scene:sc,god:0,bloom:.42,grade:[[.02,.01,.05],[1.02,1,1],1.08,.16,1]})}
  // 시험용: 지금 각도에서 차가 화면에 차지하는 네모(px), 비워 둔 자리, 카메라에서 차까지 가장 가까운 거리, 장면에 있는 차 수
  function look(){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,n=1e9;me.car.updateMatrixWorld(true);me.car.traverse(o=>{const g=o.geometry;if(!g||beams.includes(o))return;const a=g.attributes.position;for(let i=0;i<a.count;i++){pv.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);n=Math.min(n,pv.distanceTo(cam.position));pv.project(cam);const x=(pv.x*.5+.5)*W,y=(.5-pv.y*.5)*H;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}});return{car:[x0,y0,x1,y1],area:rc,near:n,cars:sc.children.filter(o=>o.userData.kind).length,solo:me.car.parent===sc}}
  return{enter,leave,render,spin,look}})();
function render(dt){BR=me.br||null;
  if(garage&&mode!=='race'){showroom.render(dt);engSnd();return}
  if(me.car.parent!==scene)showroom.leave();
  const c=course,o=Object.assign({},sample(me.s));place(me);{const z=me.sq;me.car.scale.set(1+(1-z)*.45,z,1+(1-z)*.25)}const fx=Math.sin(o.h),fz=-Math.cos(o.h);
  U.uCarP.value.copy(me.car.position);if(X3)U.uCarD.value.set(0,0,-1).applyQuaternion(me.car.quaternion).normalize();else{const yw=-o.h-me.yaw;U.uCarD.value.set(-Math.sin(yw),o.g,-Math.cos(yw)).normalize()};U.uTime.value=time;
  if(me.dr&&!me.air||shake>0)me.car.position.y+=Math.random()*.02;
  riv.forEach(q=>place(q));rigTick(me.car,me.dr,me.on||me.tb>0,dt);riv.forEach(q=>rigTick(q.car,0,0,dt));if(chs){if(exs&&mode!=='menu'&&course.theme!=='whale')place(chs);else chs.car.visible=false}traf.forEach(q=>place(q));onc.forEach(q=>place(q,1));
  for(const q of chunks){const dx=q.x-me.car.position.x,dz=q.z-me.car.position.z,dy=q.y===undefined?0:q.y-me.car.position.y,f=X3?0:dx*fx+dz*fz;q.m.visible=dx*dx+dz*dz+dy*dy<((c.city?680:c.fd>.006?330:X3?lvl?560:380:600)*(q.k||1))**2&&f>-170&&(lvl>0||!q.lo)}
  if(world.userData.lh)world.userData.lh.visible=true;for(const q of hazT)q.g.visible=q.g.position.distanceTo(me.car.position)<420;
  if(beam)beam.rotation.y=time*.5;if(world.userData.sea){world.userData.sea.position.x=me.car.position.x;world.userData.sea.position.z=me.car.position.z}
  const port=W<H,sp=me.v/VMAX;
  if(mode==='race'){
    const bk=(port?6.5:5.9)+me.k.l/2-2.2+nitV*.9-Math.min(.6,sp*.4),p=Object.assign({},sample(me.s-bk));
    cp.set(p.x+Math.cos(p.h)*(camX*.94-camY*1.1),Math.max(p.y,o.y-bk*o.g)+(port?2.35:2.15)+(me.k.cam||0)+camH*.72,p.z+Math.sin(p.h)*(camX*.94-camY*1.1));
    {const u=sample(me.s+16),ly=o.y+cl(u.y-o.y,-3.4,3.4);at(me.s+(c.city?16:13),me.x*.8+camY*1.2,0,ct);lk.set(ct.x,ly+(port?.75:.95)+camH*.82,ct.z)}fov=(port?68:58)+sp*8+nitV*14+kv.f;
    if(X3){canV=damp(canV,me.can?1:0,me.can?3:4,dt);hopV=damp(hopV,me.hp?1:0,4,dt);const rr=1/brR(me.s),b2=(bk+canV*2.6+hopV*3.6)*rr,cn=me.can,ch=s=>{let u=cl((lapS(s)-cn.a)/(cn.b-cn.a),0,1);if(cn.kind==='fall')u=me.cu>=FU?Math.max(u,FU):Math.min(u,FU-.001);return canY(cn,u)};if(cn)camH=lapS(me.s)-b2>cn.a?ch(me.s-b2):0;const h=cn?camH:camH*(.72+.28*canV),h2=cn?ch(me.s+11):camH*.82;const A1=Object.assign({},sample(me.s-7*rr)),A2=sample(me.s+9*rr),kp=((A2.tx-A1.tx)*(A1.nx+A2.nx)+(A2.ty-A1.ty)*(A1.ny+A2.ny)+(A2.tz-A1.tz)*(A1.nz+A2.nz))/32;lpK=damp(lpK,ss(.008,.045,kp),6,dt||.016);const la=lerp(13,3.4,lpK);at(me.s-b2,camX*.94-camY*1.1,(port?2.35:2.15)+(me.k.cam||0)+h+hopV*5.2,cp);const u=sample(me.s-1);upV.set(u.nx,u.ny,u.nz);at(me.s+la*rr,me.x*.8+camY*1.2,(port?.75:.95)+h2-.5*lpK-hopV*3.6,lk);fov+=hopV*7;fov+=canV*10+Math.abs(u.ty)*5;
      if(camJ.f){camJ.f=0;camJ.p.copy(camJ.P).sub(cp);camJ.l.copy(camJ.L).sub(lk);camJ.t=camJ.p.length()<16?1:0}if(camJ.t>.02){const e=Math.exp(-6.5*dt);camJ.t*=e;camJ.p.multiplyScalar(e);camJ.l.multiplyScalar(e);cp.add(camJ.p);lk.add(camJ.l)}camJ.P.copy(cp);camJ.L.copy(lk)}
    if(cd>.6&&(cd<3.7||net.live)){const t=ss(.7,2.6,cd);cp.x+=Math.cos(o.h)*t*2.6;cp.z+=Math.sin(o.h)*t*2.6;cp.y-=t*1.05;lk.lerp(tv.copy(me.car.position).add(new V3(0,.9,0)),t*.6)}
  }else{ // 메뉴·대기실·결과: 차 뒤쪽 반원에서 좌우로 흔들린다. 길 폭에 걸려 옆으로 덜 나가면 그만큼 뒤로 물러나 차와의 거리를 지킨다
    orb+=dt*(mode==='end'?.35:.13);const an=.62+Math.sin(orb)*(mode==='menu'?.5:.75),rd=port?9:6.6,hh=1.25+.5*Math.sin(orb*.7),lat=cl(me.x+Math.sin(an)*rd,-HW+.4,HW-.1),lz=Math.sqrt(Math.max(1,rd*rd-(lat-me.x)**2)),q=sample(me.s-lz);
    if(X3){at(me.s-lz,lat,hh+.3+me.h*.9,cp);const u=sample(me.s);upV.set(u.nx,u.ny,u.nz)}else cp.set(q.x+Math.cos(q.h)*lat,q.y+hh+.3,q.z+Math.sin(q.h)*lat);lk.copy(me.car.position);if(X3)lk.addScaledVector(upV,.5);else lk.y+=port?(mode==='end'?-.5:.35):.7;fov=damp(fov,port?60:48,4,dt)}
  if(shake>0){cp.x+=(Math.random()-.5)*shake*.5;cp.y+=(Math.random()-.5)*shake*.4}
  if(nitV>.1)cp.y+=(Math.random()-.5)*.035*nitV;cp.x+=kv.x;cp.y=X3?cp.y+kv.y:Math.max(cp.y+kv.y,o.y+.5);cp.z+=kv.z;
  cam.position.copy(cp);cam.fov=fov;if(cam.view)cam.view=null;cam.updateProjectionMatrix();X3?cam.up.copy(upV):cam.up.set(0,1,0);cam.lookAt(lk);if(mode==='race')cam.rotateZ(-me.st*.02*sp-cl(o.k,-.01,.01)*3-camY*.03+kv.r);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();U.uCam.value.copy(cp);
  sunDir(azL);U.uAz.value=azL;land.position.set(cp.x+Math.sin(azL)*950,o.y-22,cp.z-Math.cos(azL)*950);land.rotation.y=-azL;peaks.position.set(cp.x,c.theme==='coast'?minY-14:o.y-18,cp.z);
  {const g=sample(me.s+10).g,h=sample(me.s+10).h;at(me.s+10,0,0,U.uPP.value);U.uPN.value.set(-Math.sin(h)*g,1,Math.cos(h)*g).normalize()}
  const tn=ss(c.tun[0]-5,c.tun[0]+12,me.s)*(1-ss(c.tun[1]-12,c.tun[1]+5,me.s)),pul=.5+.5*Math.sin(me.s*.5236);
  const ei=lerp(1.05,.3+.3*pul,tn);darkM.envMapIntensity=bodyM.envMapIntensity=me.car.userData.p.envMapIntensity=ei;riv.forEach(q=>q.car.userData.p.envMapIntensity=ei);
  sunL.intensity=1.1*(1-tn);sunL.position.copy(me.car.position).addScaledVector(U.uL.value,40);sunL.target.position.copy(me.car.position);
  fill.intensity=lerp(.5,.25+.75*pul,tn);fill.position.copy(cp).add(tv.set(fz*-6,8,fx*6));fill.target.position.copy(me.car.position);hemi.intensity=lerp(.6,.45,tn);
  if(tn>.5)fill.color.set('#ffb070');else fill.color.set(c.hor).lerp(C('#fff'),.45);
  if(mode!=='race')for(const q of[...riv,...traf])if(q.car.position.distanceTo(cp)<9&&q.car.position.distanceTo(cp)<me.car.position.distanceTo(cp)+1)q.car.visible=false;
  // 빛무리
  gn=0;if(world.userData.tick){BR=null;world.userData.tick(time,dt);hazGlow(mode==='race'?raceT:time);BR=me.br||null}
  const lc=c.rain||c.ice?[.75,.9,1.1]:[1.1,.78,.42],l2=c.id==='dawn'||c.id==='forest'?.45:.85,ms=lvl?.2:.42;coneM.uniforms.uLC.value.setRGB(...lc).multiplyScalar(l2);
  for(const q of lampS){const lx=q.px-cp.x,lz=q.pz-cp.z,lf=lx*fx+lz*fz;if(lf<-14||lx*lx+lz*lz>(c.city?430:330)**2)continue;for(const x of q.x){at(q.s,x,q.y,tv);addG(tv.x,tv.y,tv.z,tv.y-q.y,lc[0]*l2,lc[1]*l2,lc[2]*l2,2.6,2.6,ms)}}
  if(me.s>c.tun[0]-260&&me.s<c.tun[1])for(let s=Math.max(c.tun[0]+3,Math.ceil((me.s-4)/12)*12+3);s<Math.min(c.tun[1],me.s+240);s+=12)for(const x of[-5.4,5.4]){at(s,x,6.6,tv);addG(tv.x,tv.y,tv.z,tv.y-6.6,.8,.5,.22,2,1.1,lvl?.15:.5)}
  if(!(me.fall>0))lights(me,0,key.d&&!me.dr);riv.forEach(q=>{lights(q);if(q.bo&&q.car.visible){const b=q.car.position,e=q.car.userData.ex;for(const s of[-e[0],e[0]])for(let j=0;j<6;j++){const z=e[2]+j*.17,a=.8*(1-j/7);tv.set(s,e[1],z).applyQuaternion(q.car.quaternion).add(b);addG(tv.x,tv.y,tv.z,b.y,.22*a,.5*a,1.25*a,.27-.028*j,.23-.024*j,.3)}}});traf.forEach(q=>lights(q));onc.forEach(q=>lights(q,1));
  if(nitV>.05){const b=me.car.position;const ex=me.k.ex,fc=me.k.flame||[.22,.5,1.25];for(const s of[-ex[0],ex[0]])for(let j=0;j<12;j++){const z=ex[2]+j*.085*(.8+nitV*.6)+Math.random()*.04,a=nitV*(1-j/13)*.8,f=.8+Math.random()*.4;tv.set(s,ex[1],z).applyQuaternion(me.car.quaternion).add(b);addG(tv.x,tv.y,tv.z,b.y,fc[0]*a*f,fc[1]*a*f,fc[2]*a*f,.27-.014*j,.23-.012*j,.3)}
    tv.set(0,.4,2.6).applyQuaternion(me.car.quaternion).add(b);addG(tv.x,tv.y,tv.z,b.y,.08*nitV,.2*nitV,.55*nitV,2,1,.8)}
  for(const p of parts){const a=p.t/p.l;addG(p.p.x,p.p.y,p.p.z,0,p.c[0]*a,p.c[1]*a,p.c[2]*a,p.z,p.z,0)}
  if(c.city){const b=.5+.5*Math.sin(time*3);addG(land.position.x-Math.sin(azL)*40,land.position.y+330,land.position.z+Math.cos(azL)*40,0,2*b,.3*b,.4*b,14,14,0);addG(land.position.x,land.position.y+235,land.position.z,0,1.4,1.4,2.6,46,54,0)}
  if(world.userData.lh){const l=world.userData.lh;if(l.visible){const f=.6+.8*Math.pow(Math.abs(Math.cos(beam.rotation.y+Math.atan2(cp.z-l.position.z,cp.x-l.position.x))),12);addG(l.position.x,l.position.y+33,l.position.z,0,2*f,1.8*f,1.2*f,11*f,11*f,0)}}
  gG.instanceCount=gn;bA.needsUpdate=bB.needsUpdate=bS.needsUpdate=true;
  // 연기는 먼 것부터
  puffs.sort((a,b)=>b.p.distanceToSquared(cp)-a.p.distanceToSquared(cp));const sc=c.puff||(c.rain?[.62,.72,.9]:c.ice?[.82,.95,1.1]:[1.02,1,1.06]);puffs.forEach((p,i)=>{const a=p.t/p.l;sA[i*4]=p.p.x;sA[i*4+1]=p.p.y;sA[i*4+2]=p.p.z;sA[i*4+3]=p.z;sB[i*4]=sc[0];sB[i*4+1]=sc[1];sB[i*4+2]=sc[2];sB[i*4+3]=p.a*a*Math.min(1,(1-a)*7)*ss(1.5,4,p.p.distanceTo(cp))*.8});sG.instanceCount=puffs.length;sbA.needsUpdate=sbB.needsUpdate=true;
  // 눈과 비
  const bz=c.id==='blizz',fv=c.ember?[1.5,3.2,.6]:c.rain?[0,-26,0]:bz?[9,-3.4,0]:[2.2,-3.6,0];const F=fallU;F.uOff.value.set(fv[0]*time,fv[1]*time,0);const ex=c.rain?.03:.016;F.uVel.value.set(fx*me.v*ex-fv[0]*ex,-fv[1]*ex+o.g*me.v*ex+(c.rain?.35:.09),fz*me.v*ex);F.uFwd.value.set(cam.matrixWorld.elements[8]*-1,0,cam.matrixWorld.elements[10]*-1);F.uA.value=(c.rain?.42:.85)*(1-tn);fG.setDrawRange(0,2*Math.min(FN,Math.round(750*c.fall)));flake.visible=!c.rain&&!c.ember&&!c.fc&&c.fall>0;fall.visible=c.fall>0;F.uFC.value.set(...(c.fc||(c.ember?[3.2,1.05,.2]:[1,1,1])));bk.setDrawRange(0,Math.min(150,Math.round(60*c.fall)));
  if(me.car.userData.spin)me.car.userData.spin.rotation.z+=dt*(1.5+me.v*.25);
  headM.uniforms.uTime.value=time;hitDraw();if(net.live)net.tags();{const s=lapS(me.s),z=mode==='race'&&feat.darks.find(q=>s>q.a&&s<q.b);const eat=caught>0&&caught<1.25&&c.theme==='whale';darkV=damp(darkV,eat?1.3:z?(c.theme==='whale'?.62:1)-.08*Math.sin(time*1.3):0,z||eat?5:3,dt)}draw(dt,REDUCE?0:nitV,hitT,tn);mapTick();
  if(mode==='race'){const a=key.r-key.l||key.a;if(last.kn!==a){last.kn=a;$('knob').style.transform=`translateX(${a*($('stick').offsetWidth/2-37)}px)`}put('sp',Math.round(me.v*3.6));put('rk',exs?pct():me.rank);if(exs){const T9=left();put('limT',T9<10?T9.toFixed(1):Math.ceil(T9));const hot=T9<10;if(last.lh!==hot){last.lh=hot;$('lim').classList.toggle('hot',hot)}put('limG',caught?c.cg[0]:c.cg[2]+' '+Math.max(0,Math.round(gapM()))+'m 뒤')}put('time',fmt(raceT));$('gauge').firstElementChild.style.transform='scaleX('+me.nit.toFixed(3)+')';$('gauge').classList.toggle('hot',me.on);
    goalHud();if(LAP)put('mis',Math.min(me.lap+1,c.laps)+' / '+c.laps+' 바퀴');else if(c.hill)put('mis','높이 '+Math.max(0,Math.round(me.car.position.y-minY))+' m');
    {const n=me.dr?stage(me.dt):0;if(last.sg!==n){last.sg=n;$('bD').dataset.n=n}}
    dots.forEach((d,i)=>d.style.left=cl((i?riv[i-1].s:me.s)/c.len*100,0,100)+'%')}
  engSnd()}
function engSnd(){const c=course,sp=me.v/VMAX,bz=c.id==='blizz';
  if(S.ac&&S.ac.state==='running'){const t=S.ac.currentTime,g=me.v<1?0:Math.min(5,Math.floor(me.v/14)),rp=me.v<1?(cd<3?.35:.2):.38+.62*((me.v-g*14)/(g===5?26:14)),f=48+rp*112+(me.on?22:0),rc=mode==='race';
    S.o.forEach(([q,k])=>q.frequency.setTargetAtTime(f*k,t,.03));S.lp.frequency.setTargetAtTime(350+rp*1300+nitV*1200,t,.05);S.eg.gain.setTargetAtTime(rc?.15:.03,t,.1);S.wind.g.setTargetAtTime((rc?sp*sp*.13:0)+(bz?.06:0),t,.1);S.wind.f.setTargetAtTime(500+sp*700,t,.1);skidSnd(t,rc);S.nit.g.setTargetAtTime(nitV*.12,t,.05);music()}}
const REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches,last={};
const put=(i,v)=>{if(last[i]!==v)$(i).textContent=last[i]=v};
$('track').innerHTML='<i class="me"></i>'+riv.map((q,i)=>`<i style="background:${RC[i]}"></i>`).join('');const dots=[...$('track').children];
/* ---------- 실제 사용자 랭킹 ---------- */
// 웹사이트에서는 <meta name="race-api">의 HTTP API를, claude.ai에서는 페이지 DB(scores/<사용자 id>)를 쓴다.
const board=(()=>{
  let db=null,uid=null,rows=[],state='load',can=null,view='dusk2',lastRec=null,busy=false,dirty=false,mineAt={},total={},tries=0,badN='',held=[],ban=false;
  const api=(document.querySelector('meta[name=race-api]')||{}).content||'';
  const apply=j=>{rows=(j.rows||[]).map(r=>clean(r.id,r));mineAt=j.me||{};total=j.total||{};if(Array.isArray(j.held))held=j.held;state='on'};
  const clean=(id,o)=>{const b=o.best&&typeof o.best==='object'?o.best:{},r={};for(const c of KEYS){const v=b[c];if(typeof v==='number'&&v>min(c)&&v<3600)r[c]=v}const by=o.by&&typeof o.by==='object'?o.by:{};return{id,by,nick:String(o.nick||'이름 없음').slice(0,12),car:PAINT[o.car]?o.car:0,t:r}};
  const place=id=>{if(api)return[mineAt[id]||0,total[id]||0];const L=list(id);return[L.findIndex(r=>r.id===uid)+1,L.length]};
  const call=async body=>{const r=await fetch(api+'/scores'+(body?'':'?id='+encodeURIComponent(uid)),body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{});if(!r.ok){let j={};try{j=await r.json()}catch(e){}throw{status:r.status,error:j.error}}return r.json()};
  // 파츠를 끼운 기록은 '코스~p'로 따로 겨룬다
  const bare=id=>id.replace('~p',''),min=id=>COURSES.find(c=>c.id===bare(id)).len/112,KEYS=COURSES.flatMap(c=>[c.id,c.id+'~p']);
  const list=id=>rows.filter(r=>r.t[id]).map(r=>({id:r.id,nick:r.nick,car:r.car,kart:(KARTS.find(k=>k.id===r.by[id])||KARTS[0]).name,t:r.t[id]})).sort((a,b)=>a.t-b.t);
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  // 서버가 거절한 이름(욕설, 사칭, 광고)이면 다른 이름을 정할 때까지 올리지 않는다
  const nickOk=()=>save.nick.trim().length>0&&badN!==save.nick.trim();
  function draw(){
    const c=COURSES.find(c=>c.id===bare(view)),pv=view!==bare(view),L=list(view),box=$('rows');$('rName').textContent=full(c);$('rStar').textContent=stars(c.star);$('rStar').className='st '+TIER(c)[0];box.textContent='';$('rP0').setAttribute('aria-pressed',!pv);$('rP1').setAttribute('aria-pressed',pv);
    if(state==='load')box.append(el('p','note','랭킹을 불러오는 중이에요.'));
    else if(state==='off')box.append(el('p','note',ban?'이 기기의 기록은 운영 정책에 따라 랭킹에 올릴 수 없어요.':api==='off'?'전체 랭킹은 아직 준비 중이에요. 기록은 이 기기에 저장돼요.':api?'랭킹 서버에 연결하지 못했어요. 잠시 뒤 다시 열어주세요.':'여기서는 랭킹에 연결할 수 없어요. Claude에 로그인한 상태로 열면 보여요.'));
    else if(!L.length)box.append(el('p','note','아직 기록이 없어요. 첫 기록의 주인공이 되어보세요.'));
    L.slice(0,50).forEach((r,i)=>{const d=el('div','rr'+(r.id===uid?' mine':'')+(i<3?' top':''));const p=el('i');p.style.background=(PAINT[r.car]||PAINT[0])[1];d.append(el('b','num',i+1),p,el('span','',r.nick),el('small','',r.kart),el('em','num',fmt(r.t)));box.append(d)});
    const [i,n]=place(view);
    $('rMe').textContent=i?`내 순위 ${i}위 / ${n}명`:save.best[view]?`내 기록 ${fmt(save.best[view])}, 아직 랭킹에 없어요`:'이 코스를 완주하면 기록이 올라가요';
    // 결과 화면
    if(lastRec){const [j,m]=place(lastRec.id),e=$('eR');
      e.textContent=ban?'이 기기의 기록은 운영 정책에 따라 랭킹에 올릴 수 없어요.':held.includes(lastRec.id)&&!busy?'기록이 아주 빨라서 확인하고 있어요. 확인되면 랭킹에 올라가요.':state==='off'?(api==='off'?'기록을 이 기기에 저장했어요.':'랭킹에 연결되지 않아 이 기기에만 저장했어요.'):state==='load'?'랭킹에 연결하는 중이에요.':can===false?'보기 권한이라 랭킹에 올릴 수 없어요. 만든 사람에게 편집 권한을 받으면 올라가요.':j&&!busy?`전체 랭킹 ${j}위 / ${m}명`:nickOk()?'랭킹에 올리는 중이에요.':badN&&badN===save.nick.trim()?'이 이름은 쓸 수 없어요. 다른 이름을 정해주세요.':'이름을 정하면 랭킹에 올라가요.';
      $('nickF').hidden=state!=='on'||can===false||nickOk()&&j>0}
    $('nickF2').hidden=state!=='on'||can===false}
  async function push(){
    if(api==='off')return;
    if(api){if(!nickOk())return;if(busy){dirty=true;return}const best={};for(const c of KEYS){const m=save.best[c];if(m&&m>min(c))best[c]=m}if(!Object.keys(best).length)return;busy=true;draw();
      try{apply(await call({id:uid,key:save.key,nick:save.nick.trim().slice(0,12),car:save.color,best,by:save.by}));tries=0}
      catch(e){if(e&&e.error==='nick'){badN=save.nick.trim();state='on'}else if(e&&e.error==='banned'){ban=true;state='off'}else if(e&&e.status>=400&&e.status<500&&e.status!==429)state='off';else if(++tries<4)setTimeout(push,3000*tries+Math.random()*2000);else state='off'}
      busy=false;if(dirty){dirty=false;push()}draw();return}
    if(!db||!nickOk()||state!=='on'||can===false)return;if(busy){dirty=true;return}busy=true;draw();
    try{const ref=db.doc('scores/'+uid),s=await ref.get(),o=s.exists?s.data():{},best=Object.assign({},o.best||{}),by=Object.assign({},o.by||{});
      for(const c of COURSES){const m=save.best[c.id];if(m&&m>min(c.id)&&(!(best[c.id]>0)||m<best[c.id])){best[c.id]=m;by[c.id]=save.by[c.id]||'rudolph'}}
      const doc={nick:save.nick.trim().slice(0,12),best,by,car:save.color};if(JSON.stringify([o.nick,o.best,o.by,o.car])!==JSON.stringify([doc.nick,doc.best,doc.by,doc.car]))await ref.set(doc);can=true}
    catch(e){if(e&&e.code==='invalid_argument')can=false;else if(e&&/revoked|not_granted|capability/.test(e.code))state='off';else setTimeout(push,4000+Math.random()*3000)}
    busy=false;if(dirty){dirty=false;push()}draw()}
  // 잠금 해제 진행도는 본인만 볼 수 있는 자리에 따로 보관한다 (쓸 수 없는 방문자는 기기에만 남는다)
  let mineDoc=null;
  async function keep(){if(!mineDoc)return;try{const s=await mineDoc.get(),o=s.exists?s.data():{},n={win:Object.assign({},o.win,save.win),mis:Object.assign({},o.mis,save.mis),turbo:Math.max(o.turbo|0,save.turbo|0),best:Object.assign({},o.best),by:Object.assign({},o.by)};
      for(const c of COURSES){const a=save.best[c.id],b=n.best[c.id];if(a&&!(b<=a)){n.best[c.id]=a;n.by[c.id]=save.by[c.id]||'rudolph'}else if(b&&!(a<=b)){save.best[c.id]=b;save.by[c.id]=n.by[c.id]}}
      save.win=Object.assign({},n.win);save.mis=Object.assign({},n.mis);save.turbo=n.turbo;for(const k in n.best)if(!save.best[k])save.best[k]=n.best[k];store();if(mode==='menu'&&!garage)menu();if(JSON.stringify(n)!==JSON.stringify({win:o.win,mis:o.mis,turbo:o.turbo,best:o.best,by:o.by}))await mineDoc.set(n)}catch(e){mineDoc=null}}
  async function connect(){
    if(api==='off'){state='off';draw();return}
    if(api){const hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');if(!/^p-[0-9a-f]{16}$/.test(save.pid)||!save.key){save.pid='p-'+hex(8);save.key=hex(24);store()}uid=save.pid;can=true;
      try{apply(await call());push()}catch(e){state='off'}draw();return}
    const t=setTimeout(()=>{if(state==='load'){state='off';draw()}},12000);
    try{const cl=window.claude;if(!cl||!cl.use){state='off';draw();return}
      const [d,u]=await Promise.all([cl.use('db'),cl.use('user')]);if(!d){state='off';draw();return}
      db=d;uid=u?await u.id():null;const w=u?await u.can('data.write'):null;if(w===false)can=false;if(uid){mineDoc=d.doc('data/users/'+uid+'/progress');keep()}
      if(!uid){if(!save.pid){save.pid='g-'+Math.random().toString(36).slice(2,12);store()}uid=save.pid}
      db.collection('scores').limit(1000).onSnapshot(q=>{clearTimeout(t);
        rows=q.docs.map(s=>clean(s.id,s.data()||{}));
        const mine=rows.find(r=>r.id===uid);if(mine&&!save.nick){save.nick=mine.nick==='이름 없음'?'':mine.nick;store();sync()}
        const was=state;state='on';if(was!=='on'&&!q.metadata.fromCache)push();draw()},()=>{clearTimeout(t);state='off';draw()})
    }catch(e){clearTimeout(t);state='off';draw()}}
  const sync=()=>{for(const i of['nick','nick2'])if(document.activeElement!==$(i))$(i).value=save.nick};
  for(const [f,i] of[['nickF','nick'],['nickF2','nick2']])$(f).addEventListener('submit',e=>{e.preventDefault();const v=$(i).value.trim().slice(0,12);if(!v)return;save.nick=v;store();$(i).blur();sync();push();draw()});
  const move=d=>{const i=COURSES.findIndex(c=>c.id===bare(view)),t=view.slice(bare(view).length);view=COURSES[(i+d+COURSES.length)%COURSES.length].id+t;$('rows').scrollTop=0;draw()};
  for(const [b,t] of[['rP0',''],['rP1','~p']])$(b).onclick=()=>{view=bare(view)+t;$('rows').scrollTop=0;draw()};$('rPrev').onclick=()=>move(-1);$('rNext').onclick=()=>move(1);$('rClose').onclick=()=>$('rank').classList.remove('on');
  sync();
  return{connect,draw,api,sync,open(id){view=id;draw();$('rank').classList.add('on');if(api&&api!=='off'&&!busy)call().then(apply,()=>{if(state!=='on')state='off'}).then(draw)},finished(id,t){lastRec={id,t};draw();push();keep()},get debug(){return{state,rows,uid,can}}}})();
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);

/* ---------- 팀전·개인전: 방, 초대, 실시간 경주 (웹사이트 전용) ---------- */
// 방장이 대기실에서 팀전(두 팀 평균 점수)과 개인전(1등부터 꼴찌까지 순위별 크레딧)을 고른다
// 서버가 방, 출발 시각, 순위, 크레딧을 정하고 각 폰은 자기 차만 계산한다. 상대 차는 받은 위치와 속도로 이어 그린다.
const net=(()=>{
  const off={live:false,on:false};if(!$('room'))return off;
  const api=(document.querySelector('meta[name=race-api]')||{}).content||'',ready=api&&api!=='off',TEAM=['빨강','파랑'],TC=['#ff5262','#4d9bff'],PC=['#ff5262','#4d9bff','#ffc03a','#4cbf74','#a274ea','#ff8a5a','#2fd0c8','#ff6fb5'];
  let solo=false,ws=null,R=null,me_=-1,code='',want=false,make=false,tries=0,tm=0,pg=0,off0=0,rtt=1e9,view='door',grid=[],res=null,fins=[],end=0,sent=0,note='',hist=null;
  const N={live:false,on:ready,at:0,by:{},get off(){return off0}},E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  const col=p=>solo?PC[p.i%8]:TC[p.team],clock=()=>Date.now()+off0,say_=m=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))},mine=()=>R&&R.pl.find(p=>p.i===me_),host=()=>R&&R.host===me_;
  const hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const link=()=>SHARE&&SHARE!==HOME?SHARE:(SHARE||location.href.split(/[?#]/)[0])+'?room='+code;
  const url0=c=>{try{history.replaceState(history.state,'',c?'?room='+c:location.pathname)}catch(e){}const k=$('kakao');if(k&&!k.hidden)k.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href)};
  const BYE={none:'그런 방이 없어요. 코드를 다시 확인해 주세요.',full:'방이 꽉 찼어요. 최대 8명까지 들어갈 수 있어요.',kick:'방장이 내보내서 이 방에는 다시 들어갈 수 없어요.',dup:'다른 창에서 같은 방에 들어가서 여기는 나왔어요.',ban:'이 기기는 운영 정책에 따라 팀전에 들어갈 수 없어요.'},NO={team:'두 팀에 한 명씩은 있어야 시작할 수 있어요.',two:'두 명 이상 있어야 시작할 수 있어요.',ready:'아직 준비하지 않은 사람이 있어요.',off:'연결이 끊긴 사람이 있어요. 기다리거나 내보내 주세요.'};let unread=0,tt=0;
  function dial(){
    clearTimeout(tm);const u=new URL(api+'/room',location.href);u.protocol=u.protocol.replace('http','ws');
    for(const [k,v] of Object.entries({code,key:save.rk,nick:save.nick,kart:KARTS[ki].id,color:save.color,eq:eqStr(),...(/^p-[0-9a-f]{16}$/.test(save.pid||'')?{pid:save.pid}:{}),...(make?{new:1,pub:1}:{})}))u.searchParams.set(k,v);
    const w=ws=new WebSocket(u);let got=0;clearInterval(pg);let pong=Date.now();
    w.onopen=()=>{pg=setInterval(()=>{if(Date.now()-pong>25000)return w.close();if(w.readyState===1)w.send('ping')},8000)};
    w.onmessage=e=>{pong=Date.now();if(e.data==='pong'||w!==ws)return;let m;try{m=JSON.parse(e.data)}catch(_){return}got=1;on_(m)};
    w.onclose=()=>{if(w!==ws)return;clearInterval(pg);if(!want)return;
      if(++tries>(got||R?12:3)){leave(R?'연결이 끊겨서 방에서 나왔어요.':'서버에 연결하지 못했어요. 잠시 뒤 다시 해주세요.');return}note='다시 연결하는 중이에요.';draw();tm=setTimeout(dial,Math.min(4000,500*tries))}}
  /* 채팅: 입력칸과 새 글을 위에 둬서 키보드가 올라와도 가리지 않는다. 글은 이 화면에만 남고 나가면 사라진다 */
  const chOn=()=>$('chat').classList.contains('on');
  function bubble(m){const L=$('chL'),d=E('div','cm'+(m.i===undefined?' sys':m.i===me_?' mine':''));if(m.i!==undefined){const b=E('b','',m.nick);b.style.color=col(m);d.append(b)}d.append(E('span','',m.x));L.prepend(d);while(L.children.length>40)L.lastChild.remove();L.scrollTop=0}
  function badge(){const b=$('chN');b.hidden=!unread;b.textContent=unread>9?'9+':unread}
  function heard(m){bubble(m);if(m.i===me_||chOn()&&mode==='room')return;unread++;badge();
    if(mode==='race'){say(m.nick+': '+m.x);msgT=2.6;return}
    beep(1040,.07);const T0=$('chT');T0.textContent='';const b=E('b','',m.nick);b.style.color=col(m);T0.append(b,E('span','',m.x));T0.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>T0.classList.remove('on'),4200)}
  function chat(on){$('chat').classList.toggle('on',on);if(on){unread=0;badge();$('chT').classList.remove('on')}else $('chI').blur()}
  function chatEnd(){chat(false);unread=0;badge();$('chL').textContent='';$('chT').classList.remove('on')}
  for(const t of['ㅋㅋㅋㅋㅋ','준비해!','한 판 더!','잘한다!','캥푸 반칙 ㅋㅋ','ㅠㅠㅠ']){const b=E('button','',t);b.type='button';b.onclick=()=>say_({t:'chat',x:t});$('chQ').append(b)}
  $('chB').onclick=()=>chat(true);$('chX').onclick=()=>chat(false);$('chT').onclick=()=>chat(true);$('chF').onsubmit=e=>{e.preventDefault();const i=$('chI'),x=i.value.trim();if(!x)return;if(!ws||ws.readyState!==1)return bubble({x:'다시 연결되면 보낼 수 있어요.'});say_({t:'chat',x});i.value=''};
  /* 열린 방 목록: 방장이 공개로 둔 방. 첫 화면을 보고 있는 동안 5초마다 새로 받는다 */
  let rooms=null,rt=0,rls=null,rcnt=null,need=()=>true;
  async function fetchRooms(){try{const r=await fetch(api+'/rooms');if(!r.ok)throw 0;const j=await r.json();rooms=Array.isArray(j.rooms)?j.rooms:[]}catch(e){if(!rooms)rooms=false}paint()}
  function poll(){clearTimeout(rt);rt=0;if(!ready||view!=='door'||mode!=='room'||document.hidden)return;fetchRooms();rt=setTimeout(poll,5000)}
  const canJoin=o=>!o.race&&o.n<o.max;
  function quick(){if(!need())return;const o=(rooms||[]).filter(canJoin).sort((a,b)=>b.n-a.n)[0];if(o)return enter(o.code,false);const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';enter([...crypto.getRandomValues(new Uint8Array(5))].map(b=>A[b%32]).join(''),true)}
  function paint(){const L=rls;if(!L||!L.isConnected)return;L.textContent='';if(rcnt)rcnt.textContent=rooms&&rooms.length?String(rooms.length):'';
    if(rooms===null)return L.append(E('p','mt','열린 방을 찾는 중이에요.'));
    if(rooms===false)return L.append(E('p','mt','방 목록을 불러오지 못했어요. 잠시 뒤 다시 찾아볼게요.'));
    if(!rooms.length)return L.append(E('p','mt','지금 열린 방이 없어요. 방을 만들면 여기에 보여요.'));
    for(const o of rooms){const C=COURSES[o.course],d=E('div','ro'+(canJoin(o)?'':' no')),t=E('span'),h=E('b','',o.host),tg=E('small');h.dataset.raw='';
      tg.append(E('em','m',o.solo?'개인전':'팀전'));if(o.parts)tg.append(E('em','','파츠'));if(o.race)tg.append(E('em','r','경기 중'));tg.append(E('span','',C?full(C):''));t.append(h,tg);
      const k=E('span','num n',o.n+'/'+o.max),j=bt('go',o.n>=o.max?'꽉 찼어요':'들어가기',()=>{if(need())enter(o.code,false)},o.n>=o.max);j.setAttribute('aria-label','방 들어가기: '+o.host);d.append(t,k,j);L.append(d)}}
  function enter(c,mk){chatEnd();if(!/^[0-9a-f]{32}$/.test(save.rk||'')){save.rk=hex(16);store()}code=c;make=mk;want=true;tries=0;R=null;res=null;note=mk?'방을 만드는 중이에요.':'방에 들어가는 중이에요.';view='wait';draw();dial()}
  function hang(){want=false;clearTimeout(tm);clearInterval(pg);const w=ws;ws=null;if(w)try{w.close()}catch(e){}}
  function leave(msg=''){if(ws&&ws.readyState===1)say_({t:'leave'});hang();chatEnd();R=null;res=null;code='';url0('');cars(null);N.live=false;view='door';note=msg;if(mode!=='room'){pausedF=false;reset(save.course,1);goto('room')}draw()}
  const sync=()=>{rtt=1e9;for(let i=0;i<6;i++)setTimeout(()=>say_({t:'c',a:Date.now()}),i*160)};
  function on_(m){
    if(m.t==='hi'){me_=m.i;make=false;tries=0;note='';off0=m.now-Date.now();sync();url0(code);if(acct.wal&&/^p-[0-9a-f]{16}$/.test(save.pid||'')&&save.key)say_({t:'me',id:save.pid,key:save.key})}
    else if(m.t==='me')N.me=!!m.ok;
    else if(m.t==='tst')N.ts=m; // 테스터 감사 선물 (본인에게만 온다). 바로 뒤에 오는 결과 화면에 같이 보여 준다
    else if(m.t==='no'&&m.why==='me')N.me=false;
    else if(m.t==='c'){const d=Date.now()-m.a;if(d<rtt){rtt=d;off0=m.now-(m.a+d/2)}}
    else if(m.t==='room'){const was=R&&R.pl.length;R=m;if(!N.live)solo=!!m.solo;if(view==='wait')view='lobby';if(was&&m.pl.length>was&&mode==='room')beep(880,.1);if(m.phase==='lobby'&&COURSES[m.course]&&mode==='room'&&course!==COURSES[m.course]&&view==='lobby'){clearTimeout(N.bt);N.bt=setTimeout(()=>{if(mode==='room'&&R&&!N.live)reset(R.course,1)},350)}draw()}
    else if(m.t==='bye'){if(m.why==='kick'||m.why==='none')N.inv='';hang();chatEnd();R=null;code='';url0('');cars(null);N.live=false;view='door';note=m.why==='taken'?'방 코드가 겹쳤어요. 한 번 더 눌러주세요.':BYE[m.why]||'방에서 나왔어요.';if(mode!=='room'){reset(save.course,1);goto('room')}draw()}
    else if(m.t==='chat')heard(m);
    else if(m.t==='no'&&m.why==='chat')bubble({x:'조금만 천천히 보내주세요.'});
    else if(m.t==='no'&&m.why==='word')bubble({x:'욕설이나 광고가 들어 있어 보내지 않았어요.'});
    else if(m.t==='no'&&m.why==='nick'){note='이 이름은 쓸 수 없어서 손님으로 보여요. 다른 이름을 정해주세요.';draw();setTimeout(()=>{note='';draw()},5000)}
    else if(m.t==='no'){note=NO[m.why]||'';draw();setTimeout(()=>{note='';draw()},3500)}
    else if(m.t==='go'){if(N.live&&N.at===m.at)return;N.ts=null;go(m)}
    else if(m.t==='p')take(m.i,m.d)
    else if(m.t==='fin'){end=m.end;fins.push(m);const q=grid.find(p=>p.i===m.i);if(q&&m.i!==me_&&mode==='race')say((fins.length===1?q.nick+' 1등 통과!':q.nick+' '+fins.length+'등 통과'));draw()}
    else if(m.t==='end'){res=m;N.live=false;const x=m.rows.find(r=>r.i===me_);
      // 서버가 있으면 크레딧은 서버 지갑에 들어간 만큼(got)만 더해 보여 주고, 지갑을 다시 받아 맞춘다
      if(acct.wal){const ts=N.ts?(N.ts.cr|0)+(N.ts.all|0):0;if(x&&(x.got||x.wel||ts)){const b=save.cr|0;save.cr=b+(x.got|0)+(x.wel|0)+ts;store();if(!save.kp&&b<PRICE&&save.cr>=PRICE)N.can=1}acct.wget()}
      else if(x&&x.cr){const b=save.cr|0;save.cr=b+x.cr;save.ce=(save.ce|0)+x.cr;store();if(!save.kp&&b<PRICE&&save.cr>=PRICE)N.can=1}if(x&&x.ms!=null)runDone({fin:1,team:1,turbo:me.turbos|0,near:me.near|0});
      if(mode==='race'){$('msg').style.opacity=0;$('turn').style.opacity=0;me.tx=me.x}pausedF=false;view='result';goto('room');garBtn();if(x&&S.ac)((m.solo?m.rows[0]===x:m.win===x.team)?[523,659,784,1047]:[440,392,330]).forEach((f,i)=>setTimeout(()=>beep(f,.3),i*130));draw()}}
  // 상대 차로 바꿔 끼우기 (null이면 인공지능 라이벌로 되돌린다)
  function cars(pl){N.by={};if(!pl&&!hist)return;hist=pl;const L=pl?pl.filter(p=>p.i!==me_):[];
    riv.forEach((q,i)=>{const p=L[i],k=pl?Math.max(0,KARTS.findIndex(k=>k.id===(p||{}).kart)):RK[i];scene.remove(q.car);q.car.userData.p.dispose();q.car=dress(raceCar(pl?PAINT[p?p.color:0][1]:RC[i],k),p&&eqOf(p.eq));scene.add(q.car);const u=q.car.userData;Object.assign(q,{w:u.w,l:u.l,m:u.m,net:p||null,gone:!!pl&&!p,sm:null,bo:0,fall:0,tum:0});if(p)N.by[p.i]=q});
    dots.forEach((d,i)=>{const q=i&&riv[i-1];if(q){d.hidden=!!q.gone;d.style.background=q.net?col(q.net):RC[i-1]}});$('pos').lastElementChild.textContent='/'+(pl?pl.length:8);
    if(!pl)mapDots.forEach((d,i)=>{if(i<7){d.style.display='';d.setAttribute('fill',RC[i])}});const T0=$('tags');T0.textContent='';if(pl)riv.forEach(q=>{if(!q.net)return;const e=E('b','',q.net.nick);e.style.background=col(q.net);T0.append(e);q.tag=e})}
  function go(m){chat(false);solo=!!m.solo;grid=m.pl;fins=[];res=null;end=0;note='';N.at=m.at;off0=rtt<1e9?off0:m.now-Date.now();sync();audio();pausedF=false;cars(m.pl);N.parts=!!m.parts;N.going=1;reset(m.course);N.going=0;newSeed(m.at%9973+1);N.live=true;
    traf.forEach(t=>scene.remove(t.car));traf=[];m.pl.forEach((p,j)=>{const q=p.i===me_?me:N.by[p.i];if(!q)return;const s=j<4?9:0;q.s=s;q.x=q.tx=lane([1,2,0,3][j%4],HWs(s));q.v=0;q.nv=0;q.sm=null});
    goto('race');lastC=0;nAt=9;cd=(m.at-clock())/1000+.6;$('count').textContent='';last.lf=0;$('left').textContent='곧 출발해요';mapDots.forEach((d,i)=>{if(i<7){d.style.display=riv[i].gone?'none':'';if(riv[i].net)d.setAttribute('fill',col(riv[i].net))}});if(S.ac)S.ac.resume();
    pop(solo?'개인전! 1등을 노려요':TEAM[(m.pl.find(p=>p.i===me_)||{}).team||0]+' 팀!','b2');sent=0}
  // [출발 뒤 시간, s, x, s 방향 속도, 속도, 차체 각도, 높이, 상태]
  function take(i,d){const q=N.by[i];if(!q||!N.live)return;q.sm=d;q.v=d[4];q.bo=d[7]&2;q.fall=d[7]&4?1:0;if(d[7]&8&&!(q.spin>0))q.spin=.9}
  N.tick=dt=>{ // 매 물리 단계: 시계 맞추기, 상대 차 이어 그리기, 내 위치 보내기
    const t=(clock()-N.at)/1000;cd=.6-t;if(t>0)raceT=t;
    for(const q of riv){if(q.gone){q.s=-1e6;q.v=0;continue}q.spin=Math.max(0,(q.spin||0)-dt);q.dy=0;q.air=false;const d=q.sm;if(t-(d?d[0]:.5)>2.5)q.fall=1;if(!d)continue;
      const age=cl(t-d[0],0,1.2),ts=d[1]+d[3]*age,e=ts-q.s;q.s=Math.abs(e)>30?ts:q.s+d[3]*(age<1.2?1:0)*dt+e*Math.min(1,dt*9);{const b=Math.round(d[2]/100),x=d[2]-b*100,n=b>0&&feat.brs[b-1]||null;if(n!==(q.br||null)){q.br=n;q.x=x}q.x=damp(q.x,x,10,dt)}q.tx=q.x;q.yaw=damp(q.yaw||0,d[5],10,dt);q.h=damp(q.h||0,d[6],16,dt)}
    if(mode==='race'&&clock()-sent>80){sent=clock();const o=sample(me.s),sv=me.fall>0?0:me.v/cl(1-o.k*me.x,.6,1.6)/brR(me.s),f=(v,n=2)=>+v.toFixed(n);say_({t:'p',d:[f(t,3),f(me.s),f(me.x+(me.br?100*(feat.brs.indexOf(me.br)+1):0)),f(sv),f(me.v),f(me.yaw,3),f(cl(me.h,-9,90)),(me.dr?1:0)|(me.on||me.tb>0||me.pb>0?2:0)|(me.fall>0?4:0)|(me.spin>0?8:0)]})}
    if(t>-3.2&&last.lf===0){last.lf=-1;$('left').textContent=''}const l=!end?-1:Math.max(0,Math.ceil((end-clock())/1000));if(l>=0&&last.lf!==l){last.lf=l;$('left').textContent=l?'마감까지 '+l+'초':'마감!'}};
  N.finish=()=>{const ms=Math.round(raceT*1000);say_({t:'fin',ms});me.tx=me.x;$('msg').style.opacity=0;$('turn').style.opacity=0;view='result';goto('room');draw()};
  // 이름표를 차 위에 붙인다
  N.tags=()=>{const h=mode==='race';for(const q of riv){if(!q.tag||!q.net)continue;const d=q.s-me.s,on=h&&q.car.visible&&d>-3&&d<150;if(!on){if(q.tag.style.opacity!=='0')q.tag.style.opacity='0';continue}tv.copy(q.car.position);tv.y+=2.2+(q.car.userData.hop?1.1:0);tv.project(cam);if(tv.z>1){q.tag.style.opacity='0';continue}q.tag.style.opacity=d>110?'.5':'1';q.tag.style.transform=`translate(${((tv.x*.5+.5)*W).toFixed(1)}px,${((.5-tv.y*.5)*H).toFixed(1)}px) translate(-50%,-100%) scale(${cl(1.1-d/190,.62,1)})`}};
  N.leave=leave;
  /* 화면 */
  const bt=(c,t,f,d)=>{const b=E('button',c,t);b.onclick=f;b.disabled=!!d;return b};
  // 대기실 머리의 공개/비공개 버튼. 방장만 누를 수 있고, 다른 사람에게는 지금 상태만 보인다
  const P0=$('rmP');function pubB(on){if(!P0)return;P0.hidden=!on;if(!on)return;const h=host();P0.textContent=R.pub?'공개 방':'비공개 방';P0.classList.toggle('on',!!R.pub);P0.disabled=!h;P0.setAttribute('aria-pressed',!!R.pub);P0.title=h?(R.pub?'누르면 비공개 방이 돼요':'누르면 열린 방 목록에 보여요'):(R.pub?'열린 방 목록에 보이는 방이에요':'초대받은 사람만 들어오는 방이에요')}
  if(P0)P0.onclick=()=>{if(!R||!host())return;const on=!R.pub;say_({t:'pub',on});note=on?'이제 열린 방 목록에 보여요. 모르는 사람도 들어올 수 있어요.':'이제 초대받은 사람만 들어올 수 있어요.';draw();setTimeout(()=>{note='';draw()},3000)};
  function row(p){const d=E('div','pl'+(p.i===me_?' mine':'')+(p.on?'':' off')),k=KARTS.find(k=>k.id===p.kart)||KARTS[0],i=E('i');i.style.background=PAINT[p.color][1];const n=E('span');n.append(E('b','',p.nick),E('small','',p.on?k.name:'연결 끊김'));d.append(i,n);
    d.append(E('em',p.i===R.host?'h':p.ready?'y':'',p.i===R.host?'방장':p.ready?'준비':R.phase==='race'?'경기 중':'대기'));if(host()&&p.i!==me_&&R.phase==='lobby'){const x=bt('kx','내보내기',()=>{if(x.dataset.s)say_({t:'kick',i:p.i});else{x.dataset.s=1;x.textContent='정말요?';setTimeout(()=>{if(x.isConnected){delete x.dataset.s;x.textContent='내보내기'}},4000)}});x.setAttribute('aria-label',p.nick+' 내보내기');d.append(x)}return d}
  function draw(){
    const el=$('roomC'),lob=view==='lobby'&&R;$('room').dataset.v=view;$('chB').hidden=!(R&&(lob||view==='result'));$('rmT').textContent=view==='result'?(res?'':'완주!'):view==='door'?'친구와 대결':code?'방 '+code:'친구와 대결';$('rmX').style.visibility=view==='result'&&!res?'hidden':'';$('rmN').textContent=note;$('cred').textContent='크레딧 '+(save.cr|0).toLocaleString();el.textContent='';pubB(lob);
    if(view==='door'){
      if(!ready){el.append(E('p','note','팀전 서버를 준비하고 있어요. 조금만 기다려 주세요!'));return}
      const L=E('div','door'),f=E('form','nf'),n=E('input');n.id='rmNick';n.maxLength=12;n.placeholder='내 이름';n.value=save.nick;n.autocomplete='off';n.setAttribute('aria-label','내 이름');n.oninput=()=>{const v=n.value.trim().slice(0,12);save.nick=v;store();for(const i of['nick','nick2'])$(i).value=v};f.onsubmit=e=>{e.preventDefault();n.blur()};typ(n);f.append(n);
      need=()=>{if(save.nick.trim())return true;note='이름부터 정해주세요.';$('rmN').textContent=note;n.focus();return false};
      const g=E('form','nf'),c=E('input');c.id='rmCode';c.maxLength=5;c.placeholder='방 코드 5자리';c.autocomplete='off';c.autocapitalize='characters';c.setAttribute('aria-label','방 코드');c.value=N.inv||'';typ(c);g.append(c,E('button','',"들어가기"));g.onsubmit=e=>{e.preventDefault();if(!need())return;const v=c.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(!/^[A-HJ-NP-Z2-9]{5}$/.test(v)){$('rmN').textContent='코드는 영어와 숫자 5자리예요.';return}c.blur();enter(v,false)};
      const mk=bt(N.inv?'alt':'go',N.inv?'새 방 만들기':'방 만들기',()=>{if(!need())return;const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';enter([...crypto.getRandomValues(new Uint8Array(5))].map(b=>A[b%32]).join(''),true)});
      if(N.inv){g.lastChild.textContent='초대받은 방 들어가기';L.append(f,g,mk)}else L.append(f,mk,g);
      const Wd=E('div','dw'),lf=E('div','dl'),rl=E('div','rl'),hd=E('h3'),qk=bt('alt qk','빠른 참가',quick);rcnt=E('span','num');hd.append(E('span','','열린 방 '),rcnt,qk);rls=E('div','ls2');rl.append(hd,rls);
      lf.append(L,E('p','tip','2명부터 8명까지 실제 사람끼리 겨뤄요. 방장이 팀전과 개인전을 고르고, 비공개로 바꾸면 초대받은 사람만 들어와요. 끝까지 달리면 크레딧을 받아요.'));Wd.append(lf,rl);el.append(Wd);paint();if(!rt)poll();return}
    if(view==='wait'){el.append(E('p','note',note||'연결하는 중이에요.'));return}
    if(lob){const M=mine();if(!M)return;const h0=host()&&R.phase!=='race',md=E('div','md');md.setAttribute('role','group');md.setAttribute('aria-label','경기 방식');
      for(const [v,t] of[[false,'팀전'],[true,'개인전']]){const sel=!!R.solo===v,b=bt(sel?'on':'',t,()=>{if(!!R.solo!==v)say_({t:'solo',on:v})},!h0&&!sel);b.setAttribute('aria-pressed',sel);if(!h0)b.tabIndex=-1;md.append(b)}el.append(md);
      const T2=E('div','teams'+(R.solo?' solo':''));if(R.solo){const c=E('div','tm s0');c.append(E('h3','','개인전 '+R.pl.length));R.pl.forEach(p=>c.append(row(p)));T2.append(c)}
      else for(const t of[0,1]){const c=E('div','tm t'+t),l=R.pl.filter(p=>p.team===t);c.append(E('h3','',TEAM[t]+' 팀 '+l.length));l.forEach(p=>c.append(row(p)));if(!l.length)c.append(E('p','mt','아직 아무도 없어요'));T2.append(c)}el.append(T2);
      const C=COURSES[R.course],h=host(),run=R.phase==='race',cs=E('div','cs');cs.style.background=C.css;const mv=d=>say_({t:'course',n:(()=>{let i=R.course;do i=(i+d+COURSES.length)%COURSES.length;while(!exOpen(COURSES[i]));return i})()});if(h&&!run){const a=bt('ar','‹',()=>mv(-1));a.setAttribute('aria-label','이전 코스');cs.append(a)}const ct_=E('div');ct_.append(E('b','',full(C)),E('span','st '+TIER(C)[0],stars(C.star)));cs.append(ct_);if(h&&!run){const a=bt('ar','›',()=>mv(1));a.setAttribute('aria-label','다음 코스');cs.append(a)}
      const inv=bt('alt inv','초대하기',async()=>{const d={title:'Pocket Rush',text:T_(save.nick+(R.solo?'님이 개인전에 초대했어요! 방 코드 ':'님이 팀전에 초대했어요! 방 코드 ')+code),url:link()};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(link());note='초대 링크를 복사했어요.';draw();setTimeout(()=>{note='';draw()},2500)}}catch(e){if(e&&e.name!=='AbortError'){note='이 코드를 알려주세요: '+code;draw()}}});
      const all=R.pl.length>1&&(R.solo||[0,1].every(t=>R.pl.some(p=>p.team===t&&p.on)))&&R.pl.every(p=>p.on&&(p.i===R.host||p.ready));
      const b=E('div','btm');const pb=bt('alt pt'+(R.parts?' on':''),'파츠 '+(R.parts?'켬':'끔'),()=>say_({t:'parts',on:!R.parts}),!h||run);b.append(cs,inv,pb,bt('alt'+(R.solo?' w2':''),'차 바꾸기',()=>garOpen(-1),run||M.ready));if(!R.solo)b.append(bt('alt','팀 바꾸기',()=>say_({t:'team'}),run||M.ready));
      const G=run?bt('go','경기 중이에요',0,1):h?bt('go',all?'시작!':R.pl.length<2?'친구를 초대하세요':'모두 준비하면 시작',()=>say_({t:'start'}),!all):bt('go'+(M.ready?' rdy':''),M.ready?'준비 취소':'준비!',()=>{audio();say_({t:'ready',on:!M.ready})});b.append(G);el.append(b);return}
    if(view==='result'){const B=E('div','rs');
      if(!res){B.append(E('p','note','다른 사람들이 들어오길 기다리는 중이에요.'));fins.forEach((f,i)=>{const p=grid.find(p=>p.i===f.i);if(p)B.append(line({...p,ms:f.ms},i))});el.append(B);return}
      const x=res.rows.find(r=>r.i===me_),xk=res.rows.indexOf(x);
      if(res.solo){$('rmT').textContent=x?(x.ms===null?'미완주':(xk+1)+'등!'):res.rows[0].nick+' 1등!';B.append(E('p','tip2','개인전은 순위대로 크레딧을 받아요'))}
      else{$('rmT').textContent=res.win<0?'무승부':x?(res.win===x.team?'우리 팀 승리!':'아쉽게 졌어요'):TEAM[res.win]+' 팀 승리!';
      const s=E('div','sc');[0,1].forEach(t=>{const d=E('div','t'+t+(res.win===t?' w':''));d.append(E('span','',TEAM[t]+' 팀'),E('b','num',String(+res.avg[t].toFixed(1))));s.append(d)});B.append(s,E('p','tip2','팀원 점수의 평균으로 겨뤄요'))}
      const l=E('div','ls');res.rows.forEach((r,i)=>l.append(line(r,i,1)));const sd=E('div','sd');if(x){const W=acct.wal,g=W?x.got|0:x.cr,c=E('div','cr');c.append(E('b','num','+'+g),E('span','',!x.cr?'완주하면 크레딧을 받아요':W&&g<x.cr?(N.me?'크레딧 (오늘 대결로 받을 수 있는 크레딧을 다 받았어요)':'크레딧 (서버에 연결되지 않아 받지 못했어요)'):'크레딧'));sd.append(c);if(W&&x.wel){const w=E('div','cr');w.append(E('b','num','+'+x.wel),E('span','','환영 선물'));sd.append(w)}if(W&&N.ts)for(const [v,t] of[[N.ts.cr,'테스터 감사 선물'],[N.ts.all,TS_ALL]])if(v){const w=E('div','cr');w.append(E('b','num','+'+v.toLocaleString()),E('span','',t));sd.append(w)}if(!save.kp){const g=E('div','gz');g.innerHTML=inkH('rgba(255,255,255,.2)','bg')+`<i style="width:${cl((save.cr|0)/PRICE*100,0,100)}%">${inkH('#ffd23c')}</i>`;inkOn(g);sd.append(g,E('small','',save.cr>=PRICE?'차고에서 캥푸를 열 수 있어요!':'캥푸까지 '+(PRICE-(save.cr|0)).toLocaleString()))}}
      sd.append(bt('go','대기실로',()=>{view='lobby';res=null;if(!R){view='door'}draw()}));el.append(B,l,sd)}}
  // 결과 한 줄. 팀전은 팀 색과 순위 점수, 개인전은 받은 크레딧을 붙인다
  const line=(r,i,p)=>{const d=E('div','rr'+(solo?i===0&&r.ms!==null?' top':'':' t'+r.team)+(r.i===me_?' mine':''));d.append(E('b','num',r.ms===null?'-':i+1),E('span','',r.nick),E('small','',(KARTS.find(k=>k.id===r.kart)||KARTS[0]).name),E('em','num',r.ms===null?'미완주':fmt(r.ms/1000)));if(p)d.append(E('u','num','+'+(solo?r.cr:r.pts)));return d};
  const typ=i=>{i.addEventListener('focus',()=>{typing=true;size()});i.addEventListener('blur',()=>{typing=false;setTimeout(size,60)})};
  typ($('chI'));
  const show=()=>{if(mode==='menu')goto('room');view=R?view:'door';draw()};
  N.show=show;N.look=()=>{say_({t:'look',kart:KARTS[ki].id,color:save.color,eq:eqStr()});goto('room');draw()};N.inRoom=()=>!!R;N.ptOff=()=>!!R&&!R.parts;
  $('duo').onclick=()=>{note='';show()};$('rmX').onclick=()=>{if(view==='door'){N.inv='';url0('');cars(null);toMenu();return}if(view==='result'&&!res)return;leave()};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='door'&&!rt)poll();if(N.live&&S.ac)document.hidden?S.ac.suspend():S.ac.resume();if(!document.hidden&&want&&(!ws||ws.readyState>1)){tries=0;dial()}});
  const inv=(new URLSearchParams(location.search).get('room')||'').toUpperCase();if(/^[A-HJ-NP-Z2-9]{5}$/.test(inv)){N.inv=inv}
  N.boot=()=>{if(!N.inv)return;goto('room');view='door';draw();if(save.nick.trim()&&ready)enter(N.inv,false)};
  Object.defineProperty(N,'dbg',{get:()=>({R,me_,view,res,code,note,rtt,off0,ws,rooms})});N.say=say_;return N})();
/* ---------- 입력 ---------- */
// 조이스틱: 패드 위를 누르면 그 위치가 곧 방향, 패드 밖을 누르면 누른 곳이 중심이 된다.
// 끝까지 민 뒤에는 중심이 손가락을 따라오므로, 반대로 살짝만 되돌려도 바로 꺾인다.
const stick={id:null,ox:0,r:50,off(){this.id=null;key.a=0;$('stick').classList.remove('dn')},
  move(x){const d=x-this.ox;if(Math.abs(d)>this.r)this.ox=x-Math.sign(d)*this.r;const v=cl(d/this.r,-1,1),m=Math.max(0,Math.abs(v)-.07)/.93;key.a=Math.sign(v)*Math.pow(m,1.15)}};
{const z=$('zone');z.addEventListener('pointerdown',e=>{if(stick.id!==null)return;e.preventDefault();const [x,y]=local(e),b=box2($('stick')),on=x>b.left-12&&x<b.right+12&&y>b.top-26;stick.id=e.pointerId;stick.r=on?b.width/2-31:50;stick.ox=on?b.left+b.width/2:x;stick.move(x);$('stick').classList.add('dn');try{z.setPointerCapture(e.pointerId)}catch(_){}});
  z.addEventListener('pointermove',e=>{if(e.pointerId===stick.id)stick.move(local(e)[0])});for(const n of['pointerup','pointercancel','lostpointercapture'])z.addEventListener(n,e=>{if(e.pointerId===stick.id)stick.off()})}
for(const [id,k] of[['bD','d'],['bN','n']]){const b=$(id),off=()=>{key[k]=0;b.classList.remove('dn')},nt=e=>k==='n'&&e.pointerType!=='mouse'; // 손가락으로 누르는 니트로는 아래 nb가 맡는다
  b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.releasePointerCapture(e.pointerId)}catch(_){}if(nt(e))return nb.down(e);key[k]=1;b.classList.add('dn')});
  for(const e of['pointerup','pointercancel','pointerleave'])b.addEventListener(e,e=>{if(!nt(e))off()});b.addEventListener('pointerenter',e=>{if(!e.buttons)return;if(nt(e))return nb.down(e,1);key[k]=1;b.classList.add('dn');if(k==='d')nb.slid(e)})}
// 손가락 니트로: 톡 누르면 켜 둔 채로 있고(lk), 다시 누르거나 다 닳으면 꺼진다. 길게 누르면 누르는 동안만 켜진다.
// 그래서 오른손 엄지 하나로 니트로를 켠 채 드리프트를 누를 수 있다. 누른 채 드리프트 버튼으로 밀고 가도 켜져 있다. 마우스와 키보드는 누르는 동안만이다.
// 출발 전에는 완벽한 출발 때(nAt<1.05)에 톡 누른 것만 이어진다. 너무 일찍 누른 것은 예전처럼 손을 떼면 없던 일이 되어 다시 누를 수 있다.
const TAP=250,nb={id:null,t0:0,cd:0,lk:0,
  lock(v){this.lk=key.n=v;const b=$('bN');b.classList.toggle('lk',!!v);b.setAttribute('aria-pressed',!!v)},
  off(){if(this.id===null&&!this.lk)return;this.id=null;this.lock(0);$('bN').classList.remove('dn')},
  can(){return cd>.6?this.cd<1.05:me.on||me.nit>.12},
  down(e,slide){if(slide&&(this.lk||this.id===e.pointerId))return;const on=this.lk&&cd<=.6;this.off();if(on)return;this.id=e.pointerId;this.t0=e.timeStamp;this.cd=cd;key.n=1;$('bN').classList.add('dn')},
  up(e,keep){if(e.pointerId!==this.id)return;this.off();if(keep&&this.can())this.lock(1)},
  slid(e){this.up(e,1)}};
addEventListener('pointerup',e=>nb.up(e,e.timeStamp-nb.t0<TAP));addEventListener('pointercancel',e=>nb.up(e,0));
// 화면을 돌려 그릴 때는 브라우저 스크롤 방향이 어긋나므로 목록을 직접 민다. 나중에 만들어지는 목록까지 한곳에서 맡는다
{const SC='#courses,#rows,#chL,#ptL,#pdS,#nwL,#acct>div,#ptW,.ls,.tm,#gate>div';let p=null,mv=0,v=0;
  const find=t=>{for(let e=t.closest&&t.closest(SC);e;e=e.parentElement&&e.parentElement.closest(SC)){if(e.id==='courses')return[e,0];if(e.scrollHeight>e.clientHeight+2)return[e,1]}return null};
  addEventListener('pointerdown',ev=>{mv=0;if(!rot&&ev.pointerType!=='mouse'||ev.pointerType==='mouse'&&ev.target.closest&&ev.target.closest('#acP,#acC'))return;const f=find(ev.target);if(!f)return;const [e,ax]=f,pr=ax?'scrollTop':'scrollLeft';p={e,ax,pr,x:local(ev)[ax],s:e[pr],id:ev.pointerId};v=0});
  addEventListener('pointermove',ev=>{if(!p||ev.pointerId!==p.id)return;const d=p.x-local(ev)[p.ax];if(Math.abs(d)>7||mv){mv=1;p.e.style.scrollSnapType='none';const t=p.s+d;v=t-p.e[p.pr];p.e[p.pr]=t}});
  const end=ev=>{if(!p||ev.pointerId!==p.id)return;const {e,pr}=p;p=null;const go=()=>{if(p&&p.e===e||Math.abs(v)<.6){if(!p)e.style.scrollSnapType='';return}e[pr]+=v;v*=.92;requestAnimationFrame(go)};go();setTimeout(()=>mv=0,40)};addEventListener('pointerup',end);addEventListener('pointercancel',end);
  addEventListener('click',ev=>{if(mv){ev.stopPropagation();ev.preventDefault()}},true);
  $('courses').addEventListener('wheel',ev=>{if(Math.abs(ev.deltaY)>Math.abs(ev.deltaX)){ev.preventDefault();$('courses').scrollBy({left:ev.deltaY*1.6,behavior:'smooth'})}},{passive:false})}
// 목록을 민 직후의 첫 탭은 크롬이 '스크롤 멈춤'으로 보고 클릭을 없앤다. 클릭이 오지 않으면 직접 눌러 준다
{let d=null,tm=0,syn=null,st=0;addEventListener('pointerdown',e=>{d=e.pointerType==='touch'&&e.isPrimary?{t:e.target,x:e.clientX,y:e.clientY,at:performance.now()}:null},true);addEventListener('pointercancel',()=>d=null,true);
  addEventListener('pointerup',e=>{const q=d;d=null;if(!q||Math.hypot(e.clientX-q.x,e.clientY-q.y)>10||performance.now()-q.at>600)return;const b=q.t.closest&&q.t.closest('button,summary,a');if(!b||b.disabled||b.id==='bD'||b.id==='bN')return;clearTimeout(tm);tm=setTimeout(()=>{if(!b.isConnected)return;syn=b;st=performance.now();b.click()},80)},true);
  addEventListener('click',e=>{if(!e.isTrusted)return;clearTimeout(tm);if(syn&&performance.now()-st<450&&syn.contains(e.target)){e.stopImmediatePropagation();e.preventDefault()}syn=null},true)}
addEventListener('contextmenu',e=>{if(!(e.target.closest&&e.target.closest('#acP,#acC')))e.preventDefault()}); // 복구 코드와 계정 번호는 오른쪽 클릭으로도 복사할 수 있다
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'d',ArrowDown:'d',KeyS:'d',ShiftLeft:'n',ShiftRight:'n',ArrowUp:'n',KeyW:'n'};
addEventListener('keydown',e=>{if(mode==='race'){if(e.code==='KeyP'||e.code==='Escape')return e.repeat||pause(!pausedF);if(!pausedF&&KM[e.code]){key[KM[e.code]]=1;e.preventDefault()}}});
addEventListener('keyup',e=>{if(KM[e.code])key[KM[e.code]]=0});addEventListener('blur',()=>{stick.off();nb.off();key.l=key.r=key.d=key.n=0});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='race')pause(true);else if(S.ac)S.ac.suspend()}else if(S.ac&&!pausedF)S.ac.resume()});
// 브라우저는 사람이 누르기 전에는 소리를 막는다. 출발을 기다리지 않고 처음 누르거나 키를 친 순간 소리를 켜서 메뉴 음악부터 들리게 한다.
// 마우스는 누를 때, 터치는 뗄 때 허락된다. 소리를 꺼 두었거나, 멈춤 중이거나, 다른 탭에 있을 때는 켜지 않는다
const wake=()=>{if(save.mute||pausedF||document.hidden||S.ac&&S.ac.state==='running')return;const u=navigator.userActivation;if(u&&!u.isActive)return;audio()};
for(const n of['pointerdown','pointerup','touchend','keydown','click'])addEventListener(n,wake,true);
$('pause').onclick=()=>pause(true);$('resume').onclick=()=>pause(false);
/* ---------- 파츠 화면 ---------- */
let ptSel=null;const mapName=p=>{const c=COURSES.find(c=>c.id===p.map);return c?full(c):''};
const isNew=()=>PTS.some(p=>ptLv(p)&&!(save.gp['_'+p.id]>=ptLv(p)));
function ptDraw(){const eq=eqNow(),L=$('ptL');if(!ptSel)ptSel=eq.find(Boolean)||PTV.find(ptLv)||PTV[0];
  $('ptS').innerHTML=SLOT.map(([s,n],i)=>`<button id="slot-${s}" class="${ptSel.slot===s?'f':''}" aria-pressed="${ptSel.slot===s}"><small>${n}</small><b>${eq[i]?eq[i].name:'비어 있음'}</b></button>`).join('');
  SLOT.forEach(([s],i)=>$('slot-'+s).onclick=()=>{ptSel=eq[i]||PTV.find(p=>p.slot===s&&ptLv(p))||PTV.find(p=>p.slot===s);L.scrollTop=$('pdS').scrollTop=0;ptDraw()});
  const y=L.scrollTop;L.innerHTML=SLOT.filter(([s])=>s===ptSel.slot).map(([s])=>`<div class="pg">`+PTV.filter(p=>p.slot===s).map(p=>`<button id="part-${p.id}" class="${ptLv(p)?'':'lk'}${eq.includes(p)?' eq':''}${p.buy?' uq':''}" aria-pressed="${p===ptSel}"><i style="--c:rgb(${p.c.map(v=>Math.min(255,v*105|0)).join(',')})"></i><b>${p.name}</b><small>${ptLv(p)?'★'.repeat(ptLv(p))+'☆'.repeat(3-ptLv(p)):p.buy?p.buy.toLocaleString()+' 크레딧':'미획득'}</small></button>`).join('')+'</div>').join('');L.scrollTop=y;
  PTS.forEach(p=>{const b=$('part-'+p.id);if(b)b.onclick=()=>{ptSel=p;ptDraw()}});
  const p=ptSel,l=ptLv(p),g=save.gp[p.id];if(l)save.gp['_'+p.id]=l;$('pdN').innerHTML=p.name+(g!==undefined?`<em>최고 ${gNum(p,g)}${gU(p)}</em>`:'');$('pdU').textContent='+ '+p.say[0];$('pdD').textContent='− '+p.say[1];
  if(p.buy){const c=save.cr|0;$('pdG').innerHTML=`<p><b>유니크 파츠</b> 크레딧으로만 얻어요. 처음부터 ★★★이고 단점이 없어요.</p><div class="gz">${inkH(TRK,'bg')}<i style="width:${l?100:cl(c/p.buy*100,0,100)}%">${inkH('#ffb400|#ffe27a')}</i></div><p class="num">${l?'':'크레딧 '+c.toLocaleString()+' / '+p.buy.toLocaleString()}</p>`;inkOn($('pdG'));
    $('pdE').hidden=!l;$('pdE').textContent=eq.includes(p)?'빼기':'끼우기';$('pdM').hidden=!!l;$('pdM').disabled=!l&&c<p.buy;$('pdM').textContent=c<p.buy?'크레딧이 모자라요':'크레딧 '+p.buy.toLocaleString()+'으로 열기'}
  else{$('pdM').disabled=false;
  $('pdG').innerHTML=`<p><b>${mapName(p)}</b> 혼자 완주: ${p.goal[2]}</p><div>`+[1,2,3].map(n=>`<span class="${l>=n?'ok':''}">${'★'.repeat(n)}<b>${p.goal[1][n-1]}${gU(p)}${gNeg(p)?p.goal[1][n-1]?' 이하':'':' 이상'}</b></span>`).join('')+'</div>';
  $('pdE').hidden=!l;$('pdE').textContent=eq.includes(p)?'빼기':'끼우기';$('pdM').textContent=l>=3?'이 맵으로 가기':'도전하러 가기';$('pdM').hidden=mode==='room'||garR}
  $('ptT').textContent=`${PTV.filter(ptLv).length}/${PTV.length} 모음, 별 ${PTV.reduce((a,p)=>a+ptLv(p),0)}/${PTV.length*3}`}
function ptOpen(){if(!garage)garOpen(-1);$('garage').classList.remove('on');$('parts').classList.add('on');ptSel=null;ptDraw()}
function ptClose(){store();$('parts').classList.remove('on');$('garage').classList.add('on');garDraw();garBtn()}
$('ptB').onclick=$('kPt').onclick=ptOpen;$('ptX').onclick=ptClose;$('eG').onclick=ptOpen;
$('pdE').onclick=()=>{const p=ptSel;save.eq[p.slot]=save.eq[p.slot]===p.id?'':p.id;store();dress(me.car,eqNow());buzz(14);if(on()){tone('square',220,520,.09,.12);hit(S.ac.currentTime,.06,.5,2400,'highpass',S.m)}ptDraw()};
// 서버에 사 달라고 한 뒤 실패하면 이유를 보여 준다
const shopErr=e=>e&&e.error==='credit'?'크레딧이 모자라요.':e&&e.error==='banned'?'운영 정책에 따라 살 수 없어요.':'서버에 연결되지 않아 사지 못했어요. 잠시 뒤 다시 해 주세요.';
$('pdM').onclick=async()=>{const p=ptSel;if(p.buy){if(ptLv(p)||(save.cr|0)<p.buy)return;
  if(acct.wal){$('pdM').disabled=true;try{await acct.buy(p.id)}catch(e){ptDraw();const w=document.createElement('p');w.className='wn';w.textContent=shopErr(e);$('pdG').append(w);return}}else{save.cs=(save.cs|0)+p.buy;save.cr=Math.max(0,(save.ce|0)-save.cs);save.pt[p.id]=3}save.eq[p.slot]=p.id;store();dress(me.car,eqNow());buzz(30);[784,988,1175,1568,2093].forEach((f,i)=>setTimeout(()=>beep(f,.3),i*110));ptDraw();return}const i=COURSES.findIndex(c=>c.id===ptSel.map);ptClose();garClose(0);if(i!==save.course)pick(i);if(!exOpen(COURSES[i]))gateOpen(COURSES[i])};

/* ---------- 업데이트 소식 ---------- */
// 최신 소식이 맨 위. 새 소식을 올릴 때는 id를 새로 짓는다 (id가 바뀌면 메뉴에 빨간 점이 뜬다)
const NEWS=[
 {id:'0103tree',d:'2027.01.03',t:'아름드리 숲이 끝없이 높아졌어요',p:[
  ['달라진 맵',['나무줄기를 뱅글뱅글 감으며 구름 위까지 올라가요. 나무를 옮겨 탈 때마다 도는 방향이 바뀌어요.','두 바퀴에서 한 바퀴로 바뀌고 길이는 10km로 길어졌어요. 출발은 숲 바닥, 결승은 꼭대기 꽃 옆이에요.','오를수록 길이 좁아져요. 꼭대기 근처는 처음의 절반도 안 돼요.','나무 속 S자 굴, 회오리, 가지를 휘감는 길이 새로 생겼어요.']],
  ['오르막과 내리막',['이 맵에서는 오르막에서 조금 느려지고 내리막에서 빨라져요. 라이벌도 똑같아요.']],
  ['기록',['길이 완전히 바뀌어서 이 맵의 랭킹은 새로 시작해요.']]]},
 {id:'0103parts',d:'2027.01.03',t:'일반 파츠가 훨씬 세졌어요',p:[
  ['파츠',['맵 도전으로 얻는 파츠 15개의 효과가 커지고 단점은 절반으로 줄었어요.','★★★ 파츠를 네 개 끼우면 유니크 파츠 네 개의 절반쯤 세져요.','이미 얻은 파츠와 별은 그대로예요.']],
  ['차고',['보호막이나 출발 니트로처럼 막대에 안 나오는 효과는 능력치 아래에 글로 보여요.']]]},
 {id:'0102easy',d:'2027.01.02',t:'드리프트가 약하던 차를 손보고 방해물을 줄였어요',p:[
  ['달라진 차',['루돌프, 눈토끼, 북극곰, 블랙아이스, 혜성, 썰매 택배, 덜컹이의 드리프트가 한 칸씩 올랐어요.','그래도 드리프트가 가장 약한 북극곰은 최고 속도, 덜컹이는 니트로도 한 칸 올랐어요.','콸콸이는 드리프트 특화 카트가 됐어요. 드리프트가 6에서 9로 올랐어요.']],
  ['달라진 맵',['한밤 빗길에서 만나는 일반 차가 절반으로 줄었어요. 노을 눈길과 새벽 첫눈도 조금 한산해졌어요.','캥펀치는 수가 줄고 길 가운데까지 뻗지 않아요. 때리기 전에 맞을 자리에 노란 빗금이 차올라요.','통나무, 화물, 눈덩이, 얼음 망치, 운석, 번개, 고양이 발도 조금씩 줄었어요.','노을 눈길의 아슬아슬 추월 목표는 5, 10, 17번으로 낮췄어요.']],
  ['커브 안내',['급커브 안내는 노을 눈길에서만 나와요.']]]},
 {id:'0102tree',d:'2027.01.02',t:'새 맵: 아름드리 숲',p:[
  ['새 맵',['거대한 나무 세 그루를 빙글빙글 감고 꼭대기까지 올라가요. 나무 막대기 길, 굵은 가지, 커다란 잎사귀 위를 달려요.','길이 넓어졌다 좁아졌다 하고, 울타리는 하나도 없어요. 노란 표지판이 보이면 곧 길이 좁아져요.','꼭대기 잎사귀에서 튕겨 오르면 링을 지나며 땅까지 날아 내려가요.','보라 별 다음 단계인 초록 별 맵이에요.']]]},
 {id:'0102tap',d:'2027.01.02',t:'휴대폰에서 니트로를 톡 눌러 켜요',p:[
  ['조작',['휴대폰에서 니트로를 톡 누르면 계속 켜져 있어요. 이제 니트로를 켠 채로 드리프트할 수 있어요.','한 번 더 누르거나 니트로가 다 닳으면 꺼져요. 길게 누르면 예전처럼 누르는 동안만 켜져요.','PC에서는 그대로예요.']]]},
 {id:'0102drift',d:'2027.01.02',t:'드리프트와 유니크 파츠가 좋아졌어요',p:[
  ['주행',['모든 차의 드리프트가 더 잘 꺾여요. 니트로를 켠 채로 도는 코너에서 차이가 가장 커요.','차마다의 드리프트 차이는 그대로예요.']],
  ['유니크 파츠',['네 개를 모두 끼우면 보통 차도 캥푸와 엇비슷해져요.','다이아 스파이크는 드리프트가 더 꺾이고, 혜성 분사구는 니트로가 오래가고, 눈의 여왕 왕관은 속도와 가속도 조금 올려 줘요.']],
  ['차고',['파츠로 오른 능력치는 금색, 내려간 능력치는 빨간색으로 보여요.']],
  ['고친 점',['추락했다 돌아온 뒤 또 떨어지면 맵 밖을 계속 떠다니던 문제를 고쳤어요.']]]},
 {id:'0102home',d:'2027.01.02',t:'새 주소 pocketrush.app',p:[
  ['주소',['게임 주소가 pocketrush.app으로 바뀌었어요.','예전 주소로 들어와도 새 주소로 넘어가고, 크레딧과 차, 파츠, 기록도 함께 옮겨져요.']],
  ['앱',['전에 홈 화면에 설치한 앱은 새 주소에서 다시 설치해 주세요. 예전 아이콘은 지워도 돼요.']]]},
 {id:'0102name',d:'2027.01.02',t:'새 이름 Pocket Rush',p:[
  ['이름',['게임 이름이 Pocket Rush로 바뀌었어요. 이제 눈길 말고도 여러 곳을 달리거든요.','크레딧, 차, 파츠, 기록, 복구 코드는 모두 그대로예요.','이미 설치한 앱은 아이콘 이름이 조금 늦게 바뀔 수 있어요.']]]},
 {id:'0101app',d:'2027.01.01',t:'폰에 앱으로 설치하기',p:[
  ['앱 설치',['메뉴의 앱 설치 버튼으로 홈 화면에 Pocket Rush 아이콘을 만들 수 있어요. 앱스토어는 필요 없어요.','아이콘으로 열면 주소창 없이 전체 화면으로 달려요. 한 번 연 뒤에는 인터넷이 없어도 혼자 달리기를 할 수 있어요.']],
  ['아이폰',['공유 버튼에서 홈 화면에 추가를 고르세요. 아이폰 앱은 저장 공간이 따로라서, 앱에서 복구 코드를 한 번 넣어 주세요.']]]},
 {id:'0101gift',k:'이벤트',d:'2027.01.01',t:'혼자 달려도 크레딧, 환영 선물, 토요일 선물',p:[
  ['혼자 달리기 크레딧',['이제 혼자 달리기도 완주할 때마다 크레딧 10을 받아요. 하루 200까지예요.','혼자만 달려도 첫날 썰매 택배를 살 수 있어요.']],
  ['환영 선물',['처음 완주하면 환영 선물로 크레딧 300을 드려요. 계정마다 딱 한 번이에요.','이미 달려 본 분도 다음 완주 때 한 번 받아요.']],
  ['토요일 선물',['매주 토요일(한국 시간)에 들어오면 크레딧 100을 드려요. 메뉴의 선물 버튼에 빨간 점이 뜨면 열어 보세요.']],
  ['계정 번호',['내 차고에 계정 번호가 생겼어요. 운영자에게 문의할 때 이 번호를 알려 주세요. 복구 코드는 누구에게도 알려 주지 마세요.']]]},
 {id:'0101save',d:'2027.01.01',t:'내 차고가 서버에 저장돼요',p:[
  ['복구 코드',['처음 들어오면 복구 코드가 자동으로 만들어져요. 메뉴의 사람 모양 버튼에서 확인하고 적어 두세요.','브라우저 데이터를 지우거나 기기를 바꿔도 복구 코드만 넣으면 크레딧과 차, 파츠가 돌아와요.']],
  ['크레딧',['크레딧은 이제 서버가 계산해요. 팀전과 개인전 크레딧은 하루 600까지 받을 수 있어요.']]]},
 {id:'0101car2',d:'2027.01.01',t:'캐릭터 카트: 팥붕과 콸콸이',p:[
  ['팥붕',['갓 구운 붕어빵이 카트가 됐어요. 크레딧 1,200이에요.','꼬리를 흔들며 헤엄치듯 드리프트해서 드리프트 부스터가 빨리 모여요. 부스터를 쓰면 따끈한 김이 나요.']],
  ['콸콸이',['반짝반짝한 변기 카트예요. 크레딧 2,400이에요.','부스터를 쓰면 뚜껑이 들썩이고 물을 콸콸 뿜어요. 몸이 둥글어서 벽이나 장애물에 부딪혀도 미끄러지듯 튕겨 나가요.']],
  ['크레딧 차 정리',['크레딧 차는 썰매 택배(500), 팥붕(1,200), 덜컹이(1,600), 콸콸이(2,400) 네 대예요.','물수제비, 여우불, 한밤 글라이더는 빠졌어요. 이미 산 분께는 산 값만큼 크레딧을 돌려드렸어요.']]]},
 {id:'0101a',d:'2027.01.01',t:'개인전이 생겼어요',p:[
  ['개인전',['친구와 대결 방에서 방장이 팀전과 개인전을 고를 수 있어요.','개인전은 팀 없이 1등부터 꼴찌까지 순위를 가려요.','순위대로 크레딧을 받아요. 1등은 20에 5를 더 받고, 꼴찌도 끝까지 달리면 8을 받아요. 사람이 많을수록 조금씩 더 받아요.']],
  ['거인의 방',['침대 이불 위가 울렁거려서 어지럽다는 이야기가 있어서 평평하게 폈어요.']],
  ['주행',['부스터 발판의 화살표가 거꾸로 그려져 있던 것을 달리는 방향으로 고쳤어요.','모든 차의 드리프트가 조금 좋아졌어요. 차와 파츠마다의 차이는 그대로예요.']]]},
 {id:'1231d',d:'2026.12.31',t:'오늘의 미션, 친구 초대, 유니크 파츠',p:[
  ['오늘의 미션',['메뉴의 선물 버튼에 매일 미션 세 개가 생겨요. 깨고 받기를 누르면 크레딧을 받아요.','세 개를 모두 받으면 연속 기록이 늘고, 보너스가 7일째까지 커져요.']],
  ['친구 초대',['선물 버튼 안의 초대 링크로 친구가 처음 들어와 한 판을 끝내면 나는 +150, 친구는 +100 크레딧을 받아요. 하루 5명까지예요.']],
  ['유니크 파츠',['크레딧을 많이 모아야 얻는 유니크 파츠 네 개가 생겼어요. 처음부터 ★★★이고 단점이 없어요.','가장 비싼 눈의 여왕 왕관은 크레딧 12,000이에요.']],
  ['자주 묻는 질문',['메뉴의 물음표 버튼에서 저장, 크레딧, 파츠, 팀전에 대한 답을 볼 수 있어요.']]]},
 {id:'1231c',d:'2026.12.31',t:'지름길이 생겼어요',p:[
  ['지름길',['거인의 방과 고장 난 게임 세상에 지름길이 두 개씩 생겼어요. 좁고 위험한 대신 훨씬 빨라요.','라이벌도 가끔 지름길로 가요. 방심하지 마세요.','표지판이 없는 지름길도 하나 있어요. 수상한 벽을 잘 보세요.']],
  ['고장 난 게임 세상 새 단장',['정신없던 배경과 장애물을 확 줄였어요. 이제 구간마다 볼거리가 하나씩이에요.','▶▶ 레인을 밟으면 빨라지고 ◀◀ 레인을 밟으면 느려져요.']],
  ['거인의 방 새 단장',['휴지심 터널과 자 다리가 지름길로 바뀌었어요.','로봇 청소기가 퇴근하고 커다란 선풍기가 출근했어요.']],
  ['고친 점',['가로 화면에서 파츠 목록이 안 움직이고 아래 버튼이 잘리던 문제를 고쳤어요. 이제 엔진, 타이어, 니트로, 날개가 탭으로 나뉘어요.','목록을 민 다음 첫 터치가 안 먹던 문제와, 차고에서 닫기 버튼이 가려지던 문제도 고쳤어요.']],
  ['랭킹',['두 맵은 길이 새로 바뀌어서 랭킹도 처음부터 다시 시작해요. 얻은 파츠는 그대로예요.']]]},
 {id:'1231b',d:'2026.12.31',t:'새 맵 두 개, 파츠, 내 차고',p:[
  ['새 맵: 거인의 방',['장난감만큼 작아져서 방 안을 달려요. 길이 넓어서 누구나 달릴 만해요.','피아노 건반 위를 지나면 노래가 나오고, 토스터가 침대까지 쏘아 올려요.','고양이는 웬만하면 깨우지 마세요.']],
  ['새 맵: 고장 난 게임 세상',['길이 늦게 뜨고, 중력이 고장 났어요. 저희 잘못 아니에요.','맵 밖으로 떨어져도 당황하지 마세요.']],
  ['파츠',['맵마다 전용 파츠가 하나씩 생겼어요. 도전을 깨면 얻고, 더 어려운 도전을 깨면 ★★★까지 강해져요.','엔진, 타이어, 니트로, 날개에 하나씩 끼워요. 장점과 단점이 있으니 맵에 맞게 골라보세요.','끼운 파츠는 차 겉모습에도 보여요.']],
  ['랭킹과 팀전',['랭킹이 순정과 파츠로 나뉘었어요. 지금까지의 기록은 순정 랭킹에 그대로 있어요.','팀전은 방장이 파츠 성능을 켜고 끌 수 있어요. 꺼도 겉모습은 보여요.']],
  ['내 차고',['진행 상황이 서버에 자동으로 저장돼요. 가입은 필요 없어요.','이어하기 코드를 만들면 다른 폰이나 PC에서도 내 차로 달릴 수 있어요.']],
  ['EXTREME',['하늘고래 EXTREME이 열렸어요. 고래한테 먹히기 전에 탈출하세요.','폭주 놀이공원과 하늘고래 EXTREME은 각자 일반 맵에서 1등을 하면 열려요.']],
  ['고친 점',['노을 눈길, 새벽 첫눈, 한밤 빗길에서 추월할 차들이 안 보이던 문제를 고쳤어요.','화면이 번쩍이는 효과를 크게 줄였어요.','드리프트 소리를 새로 만들었어요.']]]},
 {id:'1230b',d:'2026.12.30',t:'팀전, 캥푸, 그리고 EXTREME',p:[
  ['팀전',['방을 만들어 친구를 초대하고 두 팀으로 겨뤄요. 방 채팅도 돼요.','팀전을 끝까지 달리면 크레딧을 받아요.']],
  ['캥푸',['주머니에 새끼를 태운 캥거루 차가 나왔어요. 크레딧 3,000으로 열 수 있어요.']],
  ['새 코스',['불타는 협곡, 하늘고래, 폭주 놀이공원이 열렸어요.','폭주 놀이공원 EXTREME이 열렸어요. 시간 안에 못 나오면 캥푸가 데리러 가요.']]]},
 {id:'1230a',k:'오픈',d:'2026.12.30',t:'Pocket Rush가 문을 열었어요',p:[
  ['시작',['코스 8곳, 라이벌 7대, 드리프트 부스터 3단계로 출발했어요.','전체 랭킹이 열렸어요. 이름을 정하면 기록이 올라가요.']]]}];

function newsDraw(){$('nwL').innerHTML=NEWS.map((n,i)=>`<details ${i?'':'open'}><summary><span class="nt">${n.k||'업데이트'}</span><b>${n.t}</b><time>${n.d}</time></summary><p class="gm"><i>GM</i>캥푸 운영자</p>${n.p.map(([h,l])=>`<h4>${h}</h4><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('')}</details>`).join('')}
const nwDot=()=>$('nwB').classList.toggle('dot',save.nw!==NEWS[0].id);
$('nwB').onclick=()=>{newsDraw();$('news').classList.add('on');$('nwL').scrollTop=0;save.nw=NEWS[0].id;store();nwDot()};$('nwX').onclick=()=>$('news').classList.remove('on');nwDot();

/* ---------- 내 차고 저장: 가입 없이 만들어지는 계정, 복구 코드, 서버가 정하는 크레딧 ---------- */
const acct=(()=>{const api=board.api,ok=api&&api!=='off',A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',te=new TextEncoder,H=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),UH=s=>new Uint8Array(s.match(/../g).map(x=>parseInt(x,16)));
  let state=ok?'load':'off',last='',tm=0,at=0,busy=false,msg='';
  const F=['best','by','win','mis','turbo','kp','kb','rfk','ce','cs','ex','exp','ext','pt','eq','gp','kart','color','nick','nw','ci','rf','rfd'];
  const data=()=>{const o={};for(const f of F)if(save[f]!==undefined)o[f]=save[f];return o};
  const post=async(p,b)=>{const r=await fetch(api+'/'+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});let j=null;try{j=await r.json()}catch(e){}if(j&&p==='wallet'&&typeof j.cr==='number')own(j);if(!r.ok)throw{status:r.status,error:j&&j.error};return j};
  // 크레딧 지갑: 서버가 있으면 크레딧과 크레딧으로 산 것(차, 유니크 파츠, 캥푸)은 서버가 정한다. 기기는 받은 값을 보여 주기만 한다.
  // 처음 한 번은 이 기기에 있던 값(dev)을 보내서 옮긴다. 서버가 믿기 어려운 값은 상한을 두고 받는다
  let wst=ok?'load':'off',lost='',tester=null; // tester: 테스트에 참가한 계정일 때만 서버가 보내 주는 {n 받은 날, max, today, on}
  const dev=()=>{const pt={};for(const p of PTS)if(p.buy&&save.pt[p.id])pt[p.id]=save.pt[p.id];return{ce:save.ce|0,cs:save.cs|0,kb:save.kb,pt,kp:save.kp?1:0,ci:save.ci||{},rfd:save.rfd?1:0}};
  function own(j){const o=new Set(Array.isArray(j.own)?j.own:[]);save.cr=Math.max(0,j.cr|0);
    for(const k of KARTS)if(k.buy){if(o.has(k.id))save.kb[k.id]=1;else delete save.kb[k.id]}
    for(const p of PTS)if(p.buy){if(o.has(p.id))save.pt[p.id]=3;else if(save.pt[p.id]){delete save.pt[p.id];if(save.eq[p.slot]===p.id)save.eq[p.slot]=''}}
    if(o.has('kangpu'))save.kp=1;if(j.gift>0)save.gw=(save.gw|0)+j.gift;if(j.moved&&Array.isArray(j.moved.drop)&&j.moved.drop.length)msg=lost='예전 기록 중 믿기 어려운 크레딧과 파츠 일부는 옮기지 않았어요.';
    tester=j.tester||null;wst='on';store();show();if(garage)garDraw();if($('parts').classList.contains('on'))ptDraw();msDraw();garBtn();draw()}
  async function wget(){if(!ok||!/^p-[0-9a-f]{16}$/.test(save.pid||'')||!save.key)return;try{await post('wallet',{id:save.pid,key:save.key,dev:dev()})}catch(e){if(wst!=='on')wst='off';draw()}}
  const solo=(course,ms)=>post('wallet',{id:save.pid,key:save.key,op:'solo',course,ms}),buy=item=>post('wallet',{id:save.pid,key:save.key,op:'buy',item}),mission=i=>post('wallet',{id:save.pid,key:save.key,op:'mission',day:dm().d,i}),
    join_=code=>post('wallet',{id:save.pid,key:save.key,op:'tester',code});
  // 새 복구 코드를 아직 안 본 사람에게는 메뉴의 사람 버튼에 빨간 점을 띄운다
  const acDot=()=>$('acB').classList.toggle('dot',!!save.acn);
  // 두 기기의 기록을 합친다: 좋은 쪽만 남기므로 어느 쪽도 잃지 않는다
  function join(d,adopt){if(!d||typeof d!=='object')return;const O=f=>d[f]&&typeof d[f]==='object'?d[f]:{};
    for(const [c,t] of Object.entries(O('best')))if(typeof t==='number'&&t>0&&!(save.best[c]<=t)){save.best[c]=t;save.by[c]=O('by')[c]||'rudolph'}
    for(const f of['win','mis','ex'])Object.assign(save[f],O(f));for(const [k,v] of Object.entries(O('kb')))if(v===1&&KARTS.some(q=>q.id===k&&q.buy))save.kb[k]=1;for(const f of['exp','ext','pt'])for(const [k,v] of Object.entries(O(f)))if(typeof v==='number')save[f][k]=Math.max(save[f][k]|0,v|0);
    for(const p of PTS){save.pt[p.id]=Math.min(3,save.pt[p.id]|0);const v=O('gp')[p.id],m=save.gp[p.id];if(typeof v==='number'&&(m===undefined||(gNeg(p)?v<m:v>m)))save.gp[p.id]=v}
    save.turbo=Math.max(save.turbo|0,d.turbo|0);if(d.kp)save.kp=1;if(!save.ci||typeof save.ci!=='object')save.ci={};for(const [k,v] of Object.entries(O('ci')))if(typeof v==='number')save.ci[k]=Math.max(save.ci[k]|0,v|0);if(d.rfd)save.rfd=1;if(!save.rf&&typeof d.rf==='string'&&/^p-[0-9a-f]{16}$/.test(d.rf))save.rf=d.rf;save.ce=Math.max(save.ce|0,d.ce|0);save.cs=Math.max(save.cs|0,d.cs|0);save.cr=Math.max(0,save.ce-save.cs);for(const [k,v] of Object.entries(O('rfk')))if(v===1)save.rfk[k]=1;kbGone(O('kb'));
    for(const [s] of SLOT)if(adopt||!save.eq[s])if(ptId(O('eq')[s]))save.eq[s]=O('eq')[s];
    if(adopt||!save.nick)if(typeof d.nick==='string'&&d.nick)save.nick=d.nick.slice(0,12);if(adopt){if(KARTS.some(k=>k.id===d.kart))save.kart=d.kart;if(PAINT[d.color])save.color=d.color}}
  const show=()=>{if(mode!=='menu'||garage)return;setKart(Math.max(0,KARTS.findIndex(k=>k.id===save.kart&&open(k))));me.car.userData.p.color.set(PAINT[save.color][1]);dress(me.car,eqNow());menu();board.sync()};
  async function pull(adopt){const was=JSON.stringify(data()),j=await post('save',{id:save.pid,key:save.key});if(j.data)join(j.data,adopt);state='on';at=j.at;last=j.data?JSON.stringify(j.data):'';if(JSON.stringify(data())!==was){store();show()}soon(200);draw()}
  const soon=(ms=4000)=>{if(state!=='on')return;clearTimeout(tm);tm=setTimeout(push,ms)};
  async function push(){if(busy||state!=='on')return;const d=data(),s=JSON.stringify(d);if(s===last)return;busy=true;try{const j=await post('save',{id:save.pid,key:save.key,data:d});last=s;at=j.at}catch(e){if(e&&e.status===429||!e||!e.status)soon(30000);else if(e.status<500)state='off'}busy=false;draw()}
  const norm=c=>c.toUpperCase().replace(/[^A-Z0-9]/g,''),pretty=c=>c.replace(/(.{4})(?=.)/g,'$1-');
  const hashC=async c=>H(await crypto.subtle.digest('SHA-256',te.encode('winter-race-link:'+c)));
  const keyC=async c=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:te.encode('winter-race'),iterations:120000},await crypto.subtle.importKey('raw',te.encode(c),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  async function makeCode(){const c=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>A[b%32]).join('');await push();if(!last)throw 0;const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyC(c),te.encode(JSON.stringify({i:save.pid,k:save.key})));
    await post('link',{id:save.pid,key:save.key,code:await hashC(c),blob:H(iv)+H(ct)});save.ac=c;store();return c}
  async function useCode(v){const c=norm(v);if(!/^[A-HJ-NP-Z2-9]{12}$/.test(c))throw{status:404};const {blob}=await post('open',{code:await hashC(c)}),b=UH(blob),j=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await keyC(c),b.slice(12))));
    if(!/^p-[0-9a-f]{16}$/.test(j.i)||!/^[0-9a-f]{48}$/.test(j.k))throw{status:404};save.pid=j.i;save.key=j.k;save.ac=c;save.acn=0;store();acDot();state='on';await pull(true);await wget();await board.connect()}
  // 계정 번호 16자리. 서버에 연결되기 전에는 빈 값. draw는 저장할 때마다 불리므로, 글자가 같으면 다시 쓰지 않아야 드래그한 선택이 풀리지 않는다
  const acNo=()=>/^p-[0-9a-f]{16}$/.test(save.pid||'')&&state==='on'?pretty(save.pid.slice(2).toUpperCase()):'';
  function draw(){if(!$('acct').classList.contains('on'))return;$('acN').textContent=save.nick||'이름 없는 레이서';const n=PTV.filter(ptLv).length;$('acI').textContent=`파츠 ${n}개, 크레딧 ${(save.cr|0).toLocaleString()}, 1등 해 본 코스 ${new Set(Object.keys(save.win).map(base)).size}곳`;
    $('acS').textContent=state==='on'?'서버에 자동으로 저장되고 있어요.':state==='load'?'서버에 연결하는 중이에요.':'지금은 이 기기에만 저장돼요.';const no=acNo(),pt=no||'서버에 연결되면 보여요';if($('acP').textContent!==pt)$('acP').textContent=pt;$('acO').disabled=!no;$('acC').textContent=save.ac?pretty(save.ac):state==='on'?'만드는 중이에요':'아직 만들지 않았어요';$('acK').textContent=save.ac?'코드 복사':'복구 코드 만들기';$('acR').hidden=!save.ac;$('acK').disabled=$('acR').disabled=$('acG').disabled=state!=='on';$('acM').textContent=msg}
  const say_=t=>{msg=t;draw()};
  const mk=async()=>{say_('만드는 중이에요.');try{await makeCode();say_('코드를 만들었어요. 캡처하거나 적어두세요.')}catch(e){say_('만들지 못했어요. 잠시 뒤 다시 해주세요.')}};
  $('acB').onclick=()=>{msg=lost;if(save.acn){save.acn=0;store();acDot()}$('acct').classList.add('on');draw()};$('acX').onclick=()=>$('acct').classList.remove('on');
  $('acK').onclick=async()=>{if(!save.ac)return mk();try{await navigator.clipboard.writeText(pretty(save.ac));say_('복사했어요. 다른 기기에서 이 창을 열고 붙여넣으세요.')}catch(e){say_('복사가 안 되면 화면을 캡처해 두세요.')}};
  // 계정 번호 복사. 클립보드가 막힌 곳(다른 사이트의 iframe 등)에서는 번호를 선택해 예전 방식으로 복사하고, 그것도 안 되면 선택해 둔 채 알려 준다
  let cpT=0;$('acO').onclick=async()=>{const n=acNo(),b=$('acO');if(!n)return;let ok=false;try{await navigator.clipboard.writeText(n);ok=true}catch(e){getSelection().selectAllChildren($('acP'));try{ok=document.execCommand('copy')}catch(e){}if(ok)getSelection().removeAllRanges()}
    if(!ok){say_('복사가 안 되면 계정 번호를 드래그하거나 길게 눌러 복사하세요.');$('acM').scrollIntoView({block:'end'});return}
    b.textContent='복사했어요';clearTimeout(cpT);cpT=setTimeout(()=>{b.textContent='번호 복사'},2000)};
  $('acR').onclick=mk;
  // 계정 지우기: 한 번 누르면 묻고, 5초 안에 한 번 더 누르면 서버와 이 기기의 기록을 지운 뒤 처음 화면으로 돌아간다
  let dArm=0;const dB=$('acD'),dTx=dB.textContent;
  dB.onclick=async()=>{if(Date.now()>dArm){dArm=Date.now()+5000;dB.textContent='정말 지울까요? 한 번 더 누르면 지워져요';setTimeout(()=>{if(Date.now()>dArm)dB.textContent=dTx},5100);return}
    dArm=0;dB.disabled=true;say_('지우는 중이에요.');
    try{if(ok&&/^p-[0-9a-f]{16}$/.test(save.pid||'')&&save.key)await post('forget',{id:save.pid,key:save.key});try{localStorage.removeItem('winter-race')}catch(e){}location.replace(location.pathname)}
    catch(e){dB.disabled=false;dB.textContent=dTx;say_('지우지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요.')}};
  $('acF').onsubmit=async e=>{e.preventDefault();const i=$('acV'),v=i.value;if(!v.trim())return;i.blur();
    // 테스터 코드는 8자리라 복구 코드(12자리)와 길이로 가린다. 같은 칸에 넣는다
    if(norm(v).length===8){const say=t=>{say_(t);setTimeout(()=>$('acM').scrollIntoView({block:'end'}),30)};say('코드를 확인하는 중이에요.'); // 가로 폰에서는 안내 줄이 창 아래쪽에 있어서 보이게 내린다
      try{await join_(norm(v));i.value='';say('테스터로 등록했어요! 하루에 한 판 완주하면 감사 선물이 들어와요. 메뉴의 선물 버튼에서 확인하세요.')}catch(e){const er=e&&e.error;
      say(er==='closed'?'지금은 테스터를 더 받지 않아요.':er==='full'?'테스터 자리가 다 찼어요.':er==='too many tries'?'여러 번 틀려서 잠시 막혔어요. 한 시간쯤 뒤에 다시 해 주세요.':er==='banned'?'이 기기는 운영 정책에 따라 크레딧을 받을 수 없어요.':e&&e.status===429?'너무 자주 눌렀어요. 1분 뒤에 다시 해주세요.':e&&e.status===404?'그런 코드가 없어요. 코드를 다시 확인해 주세요.':'확인하지 못했어요. 잠시 뒤 다시 해주세요.')}return}
    say_('차고를 불러오는 중이에요.');try{await useCode(v);i.value='';say_('불러왔어요! 이 기기에 있던 기록도 합쳤어요.')}catch(e){say_(e&&e.error==='too many tries'?'여러 번 틀려서 잠시 막혔어요. 한 시간쯤 뒤에 다시 해 주세요.':e&&e.status===429?'너무 자주 눌렀어요. 1분 뒤에 다시 해주세요.':e&&e.status===404?'그런 코드가 없어요. 12자리를 다시 확인해 주세요.':'불러오지 못했어요. 잠시 뒤 다시 해주세요.')}};
  $('acV').addEventListener('focus',()=>{typing=true;size()});$('acV').addEventListener('blur',()=>{typing=false;setTimeout(size,60)});
  onStore=()=>soon();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)push()});
  // 복구 코드가 없으면 저절로 만든다. 서버가 잠깐 안 되면 조금 뒤에 몇 번 더 해 본다
  async function auto(k){if(save.ac||state!=='on'||k>4)return;try{await makeCode();save.acn=1;store();acDot();draw()}catch(e){setTimeout(()=>auto(k+1),5000*(k+1))}}
  // 시작: 차고 불러오기 → 지갑(처음이면 기기 값 옮기기) → 복구 코드가 없으면 자동으로 만들기 → 초대 보상 확인
  acDot();
  // 예전 주소에서 복구 코드를 들고 왔으면 그 계정을 불러온다. 안 되면 평소처럼 시작한다
  const moved=()=>{msg='예전 주소에 있던 크레딧과 차, 기록을 옮겨 왔어요. 전에 홈 화면에 설치한 앱은 지우고, 여기서 다시 설치해 주세요.';$('acct').classList.add('on');draw()};
  // 못 불러왔을 때는 말없이 새 계정으로 가지 않고, 내 차고 창을 열어 알려 준다. 코드는 입력 칸에 넣어 두어 다시 누르기만 하면 된다
  const moveFail=(c,t)=>{msg=t;if(c)$('acV').value=pretty(norm(c));$('acct').classList.add('on');draw()};
  // 예전 주소의 기기 기록(계정 번호와 키, 기록, 기기에만 있던 크레딧)을 받아 그 계정으로 바꾼다. 기록은 합친다
  async function takeIn(t){const P=/^p-[0-9a-f]{16}$/,K=/^[0-9a-f]{48}$/;if(!P.test(t.pid||'')||!K.test(t.key||'')||t.pid===save.pid){join(t,false);store();show();return pull()}
    const mine=Object.keys(save.best).length||Object.keys(save.kb).length;
    if(mine&&!confirm(T_('예전 주소의 계정으로 바꿀까요? 기록은 합쳐지지만, 이 주소에서 새로 시작한 계정의 크레딧은 옮겨지지 않아요.')))return pull();
    const prev=[save.pid,save.key,save.ac];save.pid=t.pid;save.key=t.key;save.ac='';save.acn=0;join(t,true);for(const f of['ce','cs'])save[f]=Math.max(save[f]|0,t[f]|0);store();acDot();
    try{await pull(true);await wget();await board.connect();moved()}catch(e){if(e&&e.status===403){[save.pid,save.key,save.ac]=prev;store()}throw e}}
  return{start(mv,tk){if(!ok)return;
    const go=tk?takeIn(tk).catch(e=>{moveFail('',e&&e.status===403?'가져온 기록을 불러올 수 없었어요. 예전 주소의 복구 코드를 아래에 넣어 주세요.':'서버에 연결하지 못해 예전 기록을 아직 못 불러왔어요. 인터넷을 확인하고 게임을 다시 열어 주세요.');return pull()})
      :mv&&norm(mv)!==save.ac?useCode(mv).then(moved,e=>{moveFail(mv,e&&e.status===404?'예전 주소의 복구 코드를 찾지 못했어요. 코드를 확인하고 불러오기를 눌러 주세요.':'예전 기록을 불러오지 못했어요. 인터넷을 확인하고 아래 불러오기를 다시 눌러 주세요.');return pull()}):pull();
    go.catch(()=>{state='off';draw()}).then(wget).then(()=>{auto(0);invPoll(true)})},
    push,pull,makeCode,useCode,wget,buy,mission,solo,wal:ok,get tester(){return tester},get state(){return state},get wst(){return wst}}})();
/* ---------- 오늘의 미션, 친구 초대, 자주 묻는 질문: 매일 들를 이유와 친구를 데려올 이유 ---------- */
// 미션은 이 기기 날짜로 하루 세 개다. 첫 번째는 늘 '완주 3번', 나머지 둘은 날짜로 고른다. 깬 미션은 미션 창에서 받기를 눌러 크레딧을 받는다.
// 세 개를 다 받으면 연속 기록이 하루씩 늘고, 보너스는 MS_ALL + MS_DAY × 연속 일수(최대 7일)다.
const MS=[
 {id:'fin',n:3,t:'아무 코스나 3번 완주'},
 {id:'turbo',n:25,t:'드리프트 부스터 25번'},
 {id:'near',n:15,t:'아슬아슬 추월 15번'},
 {id:'win',n:1,t:'혼자 달려서 1등 하기'},
 {id:'hard',n:1,t:'별 3개 이상 코스 완주'},
 {id:'team',n:1,t:'팀전이나 개인전 한 판 완주'}];
// 초대 보상: 친구가 내 링크로 처음 와서 한 판을 끝내면 나는 INV_GET, 친구는 INV_NEW. 하루 인원 한도는 서버(INVITE_DAY)가 정한다
const MS_CR=30,MS_ALL=40,MS_DAY=10,INV_GET=150,INV_NEW=100;
// 혼자 달리기 완주 보상(하루 상한), 계정당 한 번 환영 선물, 토요일 선물. 서버(worker/rules.js)와 같은 값. 서버가 있으면 서버가 정한 만큼만 들어온다
const SOLO_CR=10,SOLO_DAY=200,WELCOME=300,WEEK_CR=100;
const isSat=(t=Date.now())=>new Date(t+9*3600e3).getUTCDay()===6; // 한국 시간 토요일
// 끝 화면에 받은 크레딧을 보여 준다: [[액수, 설명], ...]
function eCr(l){const e=$('eC');if(!e)return;e.hidden=!l.length;e.innerHTML='';for(const [n,t] of l){const d=document.createElement('div');if(n!==null){const b=document.createElement('b');b.className='num';b.textContent='+'+n.toLocaleString();d.append(b)}const sp=document.createElement('span');sp.textContent=t;d.append(sp);e.append(d)}}
const soloTxt=(n,m)=>n>=m?'오늘 혼자 달리기 크레딧은 다 받았어요':'혼자 달리기 오늘 '+n+'/'+m;
// 테스터 감사 선물 문구 (테스터에게만 보인다). 금액은 서버가 보내 준 값을 쓴다
const tsDay=t=>'테스터 감사 선물'+(t?' '+t.n+'/'+t.max+'일':''),TS_ALL='14일 완주 선물';
// 혼자 달리기를 끝내면 부른다. 서버가 있으면 서버에 부탁하고, 없으면 이 기기에서 같은 규칙으로 센다
async function soloPay(course,sec){eCr([]);const ms=Math.round(sec*1000);
  if(acct.wal){if(!/^p-[0-9a-f]{16}$/.test(save.pid||'')||!save.key)return;let j;try{j=await acct.solo(course,ms)}catch(e){j=e||{}}if(mode!=='end')return;
    if(j.error){eCr(j.error==='banned'?[]:[[null,'서버에 연결되지 않아 혼자 달리기 크레딧을 받지 못했어요']]);return}
    if(j.why==='ban'||j.why==='fast'){eCr([]);return}
    const l=[],got=(j.add|0)-(j.wel|0);if(j.wel)l.push([j.wel,'환영 선물: 첫 완주를 축하해요!']);
    if(got>0)l.push([got,soloTxt(j.solo|0,j.soloMax|0||SOLO_DAY)]);else if(j.why==='cap')l.push([null,soloTxt(SOLO_DAY,SOLO_DAY)]);if(j.tst)l.push([j.tst,tsDay(j.tester)]);if(j.tsa)l.push([j.tsa,TS_ALL]);eCr(l);return}
  // 서버가 없을 때: 불가능하게 빠른 판은 빼고, 하루 SOLO_DAY까지
  const c=COURSES.find(q=>q.id===course);if(!c||ms<c.len/112*1000*(['giant2','glitch2'].includes(c.id)?1:1.12))return;const d=dayStr(),k=save.sd&&save.sd.d===d?save.sd:{d,n:0},l=[];
  if(!save.wl){save.wl=1;gain(WELCOME);l.push([WELCOME,'환영 선물: 첫 완주를 축하해요!'])}
  const g=Math.min(SOLO_CR,SOLO_DAY-k.n);if(g>0){k.n+=g;gain(g);l.push([g,soloTxt(k.n,SOLO_DAY)])}else l.push([null,soloTxt(SOLO_DAY,SOLO_DAY)]);save.sd=k;store();eCr(l)}
// 토요일 선물: 서버가 있으면 지갑을 열 때 서버가 넣어 준다(own에서 save.gw에 적음). 없으면 이 기기에서 토요일에 한 번
function wkLocal(){if(acct.wal||!isSat())return;const d=dayStr();if(save.wk===d)return;save.wk=d;gain(WEEK_CR);save.gw=(save.gw|0)+WEEK_CR;store();msDot()}
const wkMsg=n=>'+'+n.toLocaleString()+' 크레딧: 토요일 선물을 받았어요!';
const dayStr=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const gain=n=>{save.ce=(save.ce|0)+n;save.cr=Math.max(0,save.ce-(save.cs|0))};
function dm(){const d=dayStr();if(!save.dm||save.dm.d!==d){let h=7;for(const ch of d)h=Math.imul(h,31)+ch.charCodeAt(0)>>>0;
  const rest=MS.slice(1).map((m,i)=>[Math.imul(h^(i+1),2654435761)>>>0,m.id]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(x=>x[1]);save.dm={d,ids:['fin',...rest],c:{},got:[0,0,0],all:0,seen:0}}return save.dm}
const msOk=(m,i)=>{const q=MS.find(x=>x.id===m.ids[i]);return q&&(m.c[q.id]|0)>=q.n};
const streak=()=>{const k=save.dk||{};return k.d===dayStr()||k.d===dayStr(Date.now()-864e5)?k.n|0:0};
const allBonus=()=>{const m=dm(),k=save.dk||{},n=m.all?streak():k.d===dayStr(Date.now()-864e5)?(k.n|0)+1:1;return MS_ALL+MS_DAY*Math.min(n,7)};
const msWait=()=>{const m=dm();return m.ids.some((x,i)=>msOk(m,i)&&!m.got[i])||m.got.every(Boolean)&&!m.all};
const msDot=()=>{const b=$('msB');if(b)b.classList.toggle('dot',!dm().seen||msWait()||(save.ig|0)>0||(save.gw|0)>0)};
// 한 판이 끝날 때 센다. 새로 받을 수 있게 된 미션이 있으면 true
function dmAdd(o){const m=dm(),was=m.ids.map((x,i)=>msOk(m,i));for(const k in o)if(o[k])m.c[k]=(m.c[k]|0)+o[k];store();msDot();return m.ids.some((x,i)=>!was[i]&&msOk(m,i))}
// 서버가 있으면 받기를 서버에 부탁하고, 서버가 준 만큼만 들어온다 (같은 미션은 하루 한 번, 24시간에 이틀치까지)
async function msGet(i){const m=dm(),a=i==='a';if(a?m.all||!m.got.every(Boolean):m.got[i]||!msOk(m,i))return;
  if(acct.wal){if(inv.busy)return;inv.busy=1;inv.msg='받는 중이에요.';msDraw();let j;try{j=await acct.mission(i)}catch(e){j=e||{}}inv.busy=0;const er=j.error;
    if(er&&!['limit','not yet'].includes(er)){inv.msg=er==='banned'?'이 기기는 운영 정책에 따라 크레딧을 받을 수 없어요.':'서버에 연결되지 않아 받지 못했어요. 잠시 뒤 다시 눌러 주세요.';msDraw();return}
    if(a){m.all=1;save.dk={d:m.d,n:j.streak|0||1}}else m.got[i]=1;
    inv.msg=er==='limit'?'오늘 받을 수 있는 미션 크레딧은 이미 다 받았어요.':er?'오늘 보너스는 받을 수 없어요. 내일 다시 모아 주세요.':'+'+(j.add|0)+' 크레딧'}
  else if(a){const b=allBonus(),k=save.dk||{};save.dk={d:m.d,n:k.d===dayStr(Date.now()-864e5)?(k.n|0)+1:k.d===m.d?k.n|0:1};m.all=1;gain(b);inv.msg='+'+b+' 크레딧'}
  else{m.got[i]=1;gain(MS_CR);inv.msg='+'+MS_CR+' 크레딧'}store();buzz(20);[988,1319].forEach((f,j)=>setTimeout(()=>beep(f,.25),j*90));msDot();msDraw()}

// 친구 초대 링크: 내 아이디의 뒤 16자리를 ?r=로 붙인다. itch.io처럼 iframe 안이면 주소 뒤에 붙인 값이 게임에 닿지 않아서 게임 사이트(race-home)로 보낸다
const HOME=((document.querySelector('meta[name=race-home]')||{}).content||'').replace(/^%.*%$/,'');
const CONTACT=((document.querySelector('meta[name=race-contact]')||{}).content||'').replace(/^%.*%$/,'');
const invOn=()=>!!board.api&&board.api!=='off'&&/^p-[0-9a-f]{16}$/.test(save.pid);
const invUrl=()=>{const base=SHARE?(/^https:\/\//.test(HOME)?HOME:SHARE):location.href.split(/[?#]/)[0];return invOn()&&(!SHARE||/^https:\/\//.test(HOME))?base+'?r='+save.pid.slice(2):base};
const inv={n:null,today:0,max:5,msg:'',at:0};
const invPost=async(p,b)=>{const r=await fetch(board.api+'/'+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});return{status:r.status,j:r.ok?await r.json():null}};
// 내가 초대한 친구 수를 받아 새로 생긴 만큼 크레딧을 더한다. 다른 기기와는 ci(받은 인원)를 큰 쪽으로 맞추므로 두 번 받지 않는다
async function invPoll(force){if(!invOn()||acct.state!=='on'||acct.wal&&acct.wst!=='on'||!force&&Date.now()-inv.at<60000)return;inv.at=Date.now();
  try{const {j}=await invPost('invites',{id:save.pid,key:save.key});if(!j)return;Object.assign(inv,{n:j.n,today:j.today,max:j.max});if(!save.ci||typeof save.ci!=='object')save.ci={};const d=j.n-(save.ci[save.pid]|0);if(d>0){save.ci[save.pid]=j.n;if(acct.wal)acct.wget();else gain(d*INV_GET);if($('msn').classList.contains('on'))inv.msg=invMsg(d);else save.ig=(save.ig|0)+d;store()}msDot();msDraw()}catch(e){}}
const invMsg=d=>'+'+(d*INV_GET).toLocaleString()+' 크레딧: 초대한 친구가 첫 판을 끝냈어요!';
// 초대받아 온 사람: 첫 판을 끝내고 차고가 서버에 저장된 뒤에 알린다
async function invClaim(){if(!save.rf||save.rfd||!invOn()||acct.state!=='on')return;
  for(let k=0;k<2;k++){try{await acct.push();const {status}=await invPost('invite',{id:save.pid,key:save.key,by:save.rf});
    if(status===200){save.rfd=1;if(acct.wal)acct.wget();else gain(INV_NEW);store();const e=$('eM');if(e&&mode==='end'){e.hidden=false;e.textContent='초대 보너스 +100 크레딧을 받았어요!'}return}
    if(status!==422){if(status>=400&&status<500&&status!==429){save.rfd=1;store()}return}}catch(e){return}await new Promise(r=>setTimeout(r,5000))}}
// 혼자 달리기 완주(finish)와 팀전 완주(net)에서 부른다
function runDone(o){const fresh=dmAdd(o);invClaim();const e=$('eM');if(e&&!o.team){e.hidden=!fresh;if(fresh)e.textContent='미션 완료! 눌러서 크레딧을 받으세요'}}
async function invShare(){const b=$('share'),d={title:'Pocket Rush',text:T_('Pocket Rush에서 한 판 붙자!'),url:invUrl()};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.url);b.classList.add('done');inv.msg='초대 링크를 복사했어요. 친구에게 보내 주세요.';msDraw();setTimeout(()=>b.classList.remove('done'),1500)}}catch(e){if(e&&e.name!=='AbortError'){inv.msg=d.url;msDraw()}}}
function msDraw(){if(!$('msn').classList.contains('on'))return;const m=dm(),done=m.got.filter(Boolean).length,n=streak();
  $('msT').textContent=n?'연속 '+n+'일째':'';
  $('msL').innerHTML=m.ids.map((id,i)=>{const q=MS.find(x=>x.id===id),v=Math.min(q.n,m.c[id]|0),ok=v>=q.n;return `<div class="mi${m.got[i]?' got':''}"><b>${q.t}</b><span class="num">${v}/${q.n}</span><u>${inkH(TRK,'bg')}<i style="width:${v/q.n*100}%">${inkH(BAR)}</i></u><button class="alt" id="ms-${i}"${ok&&!m.got[i]?'':' disabled'}>${m.got[i]?'받음':ok?'받기':'+'+MS_CR}</button></div>`}).join('')
    +`<div class="mi all${m.all?' got':''}"><b>세 개 모두 받기</b><span class="num">${done}/3</span><u>${inkH(TRK,'bg')}<i style="width:${done/3*100}%">${inkH(BAR)}</i></u><button class="alt" id="ms-a"${done===3&&!m.all?'':' disabled'}>${m.all?'받음':done===3?'받기':'+'+allBonus()}</button></div><p>세 개를 모두 받으면 연속 기록이 하루씩 늘고, 보너스도 7일째까지 커져요. 미션은 매일 자정에 바뀌어요.</p>`;
  inkOn($('msL'));for(const i of[0,1,2,'a'])$('ms-'+i).onclick=()=>msGet(i);
  $('ivP').textContent=invOn()?'친구가 내 초대 링크로 처음 들어와 한 판을 끝내면 나는 +150, 친구는 +100 크레딧을 받아요. 하루 5명까지예요.':'여기서는 초대 보상이 꺼져 있어요. 링크 공유만 돼요.';
  $('ivS').textContent=!invOn()?'':inv.n===null?'초대한 친구를 불러오는 중이에요.':'초대로 온 친구 '+inv.n+'명 · 오늘 '+inv.today+'/'+inv.max;
  $('wkP').textContent=isSat()?'오늘은 토요일! 오늘 들어온 분께 크레딧 100을 드렸어요.':'매주 토요일(한국 시간)에 들어오면 크레딧 100을 선물로 드려요.';
  $('soP').textContent='혼자 달리기도 완주할 때마다 크레딧 10을 받아요. 하루 200까지예요. 첫 완주에는 환영 선물 300도 한 번 드려요.';
  // 테스터에게만 보이는 줄: 며칠째인지, 오늘 받았는지
  {const t=acct.tester,b=$('tsB');b.hidden=!t;if(t){$('tsN').textContent=t.n+'/'+t.max+'일';$('tsI').style.width=t.n/t.max*100+'%';
    $('tsP').textContent=t.n>=t.max?'14일을 모두 채웠어요. 함께해 주셔서 고마워요!':!t.on?'테스트 기간이 끝났어요. 함께해 주셔서 고마워요!':t.today?'오늘 선물은 받았어요. 내일(한국 시간 자정부터) 또 한 판 달려 주세요.':'오늘 한 판 완주하면 크레딧 200을 드려요. 혼자 달려도, 친구와 달려도 돼요.';
    $('tsQ').textContent=t.n>=t.max||!t.on?'':'14일을 모두 채우면 크레딧 1,000을 더 드려요. 하루 빠져도 이어서 세요.'}}
  $('msM').textContent=inv.msg;$('msC').textContent='크레딧 '+(save.cr|0).toLocaleString()}
$('msB').onclick=()=>{const m=dm();inv.msg=[(save.ig|0)?invMsg(save.ig):'',(save.gw|0)?wkMsg(save.gw):''].filter(Boolean).join(' ');$('msn').classList.add('on');msDraw();m.seen=1;save.ig=0;save.gw=0;store();msDot();invPoll(true)};
$('msX').onclick=()=>{$('msn').classList.remove('on');inv.msg=''};$('eM').onclick=()=>$('msB').onclick();$('share').onclick=invShare;
// 초대 링크로 처음 온 기기: 아직 아무 기록이 없을 때만 초대한 사람을 적어 둔다. 주소에서는 바로 지운다
{const q=new URLSearchParams(location.search),r=q.get('r');if(r!==null){if(/^[0-9a-f]{16}$/.test(r)&&!save.rf&&!Object.keys(save.best).length&&save.pid!=='p-'+r){save.rf='p-'+r;store()}q.delete('r');const t=q.toString();try{history.replaceState(null,'',location.pathname+(t?'?'+t:'')+location.hash)}catch(e){}}}
msDot();

// 자주 묻는 질문. 문의 주소(race-contact)가 있으면 맨 아래에 문의하기 버튼을 보인다
const FAQ=[
 ['휴대폰에서는 어떻게 조작해요?','화면 왼쪽 아래를 누른 채 좌우로 밀어 방향을 바꾸고, 오른쪽 버튼으로 드리프트와 니트로를 써요. 니트로는 톡 누르면 계속 켜져 있어서, 켠 채로 드리프트를 누를 수 있어요. 한 번 더 누르면 꺼지고, 길게 누르면 누르는 동안만 켜져요.'],
 ['PC에서는 어떻게 조작해요?','← →(또는 A, D)로 방향을 바꾸고, S(또는 Space, ↓)로 드리프트, Shift(또는 W, ↑)로 니트로를 켜요. 속도는 저절로 붙고, P나 Esc를 누르면 멈춰요. 메뉴에서는 ← →로 코스를 골라요.'],
 ['기록과 크레딧은 어디에 저장되나요?','가입 없이 처음 들어올 때 서버에 내 계정이 만들어지고, 크레딧과 산 차, 파츠가 서버에 저장돼요. 메뉴의 사람 모양 버튼(내 차고)에 있는 복구 코드를 적어 두면, 브라우저 데이터를 지워도 되찾을 수 있어요.'],
 ['다른 기기에서 이어서 하고 싶어요','메뉴의 사람 모양 버튼(내 차고)에서 복구 코드를 복사하고, 다른 기기의 같은 창에 그 코드를 넣으세요. 두 기기의 기록은 좋은 쪽으로 합쳐져요.'],
 ['복구 코드를 잃어버렸어요','복구 코드는 서버도 알 수 없게 저장돼서 되찾아 드릴 수 없어요. 코드를 잃어버려도 지금 기기에서는 계속 이어서 할 수 있으니, 내 차고에서 새 코드로 바꾸고 다시 적어 두세요.'],
 ['크레딧은 어떻게 모아요?','혼자 달리기를 완주하면 한 판에 10씩, 하루 200까지 받아요. 친구와 팀전이나 개인전을 끝까지 달리면 더 많이 받아요. 팀전은 이기면 20, 지면 8이고, 개인전은 1등 20부터 꼴찌 8까지 순위대로 받아요. 오늘의 미션을 깨거나 친구를 초대해도 받아요.'],
 ['환영 선물과 토요일 선물은 뭐예요?','처음 완주하면 계정마다 딱 한 번 환영 선물로 크레딧 300을 드려요. 그리고 매주 토요일(한국 시간)에 게임에 들어오면 크레딧 100을 선물로 드려요. 선물은 메뉴의 선물 버튼에서 확인할 수 있어요.'],
 ['운영자에게 문의할 때 무엇을 알려 줘야 해요?','메뉴의 사람 모양 버튼(내 차고)에 있는 계정 번호 16자리를 알려 주세요. 복구 코드는 운영자에게도 알려 주지 마세요.'],
 ['크레딧으로 무엇을 할 수 있나요?','차고에서 크레딧 차 네 대(500~2,400)와 캥푸(3,000)를 열 수 있고, 크레딧으로만 얻는 유니크 파츠 네 개를 살 수 있어요.'],
 ['친구 초대 보상은 언제 들어와요?','친구가 내 초대 링크로 처음 들어와 한 판을 끝내면 +150 크레딧이 쌓여요. 하루 5명까지이고, 같은 곳에서 여러 번 들어온 건 한 번만 쳐요. 미션 창을 열거나 게임을 다시 열면 들어와요. 친구도 +100 크레딧을 받아요.'],
 ['파츠는 어떻게 얻어요?','맵마다 전용 파츠가 있어요. 그 맵을 혼자 달려 도전을 깨면 얻고, 더 어려운 도전을 깨면 ★★★까지 강해져요. 유니크 파츠는 크레딧으로만 얻어요.'],
 ['파츠를 끼우면 랭킹은 어떻게 돼요?','파츠를 끼운 기록은 파츠 랭킹에서 따로 겨뤄요. 순정 랭킹은 파츠 없이 달린 기록만 있어요.'],
 ['친구와 같이 하려면?','메뉴의 친구와 대결에서 방을 만들고 초대 링크나 방 코드 5자리를 보내세요. 최대 8명까지 들어와요. 방장이 두 팀으로 겨루는 팀전과 1등부터 꼴찌까지 가리는 개인전 중에서 골라요.'],
 ['EXTREME 코스는 어떻게 열어요?','같은 이름의 일반 코스에서 혼자 달려 1등을 하면 열려요.'],
 ['랭킹에 나오는 이름을 바꾸고 싶어요','랭킹 화면의 이름 칸에 새 이름을 적으세요. 12자까지예요.'],
 ['게임이 느리거나 끊겨요','메뉴의 그래픽 버튼을 눌러 그래픽을 낮춰 보세요. 다른 탭을 닫아도 도움이 돼요.'],
 ['폰에 앱으로 설치할 수 있나요?','네, 앱스토어 없이 설치할 수 있어요. 메뉴의 앱 설치 버튼을 누르세요. 안드로이드 크롬은 설치 창이 뜨고, 아이폰은 공유 버튼에서 홈 화면에 추가를 고르면 돼요. 설치한 아이콘으로 열면 주소창 없이 전체 화면으로 열리고, 한 번 연 뒤에는 인터넷이 없어도 혼자 달리기를 할 수 있어요.'],
 ['아이폰 앱에 크레딧이 없어요','아이폰은 홈 화면 앱이 사파리와 저장 공간을 따로 써요. 사파리에서 내 차고(사람 모양 버튼)의 복구 코드를 확인하고, 앱의 내 차고에 그 코드를 넣으면 크레딧과 차, 파츠가 그대로 와요.'],
 ['itch.io에서도 앱으로 설치할 수 있나요?','itch.io 페이지 안에서는 설치할 수 없어요. 앱 설치 버튼을 누르면 게임 사이트로 가는 버튼이 나와요. 거기서 설치하고, 복구 코드를 넣으면 기록을 이어서 할 수 있어요.'],
 ['게임 주소가 바뀌었나요?','네, 이제 pocketrush.app이에요. 예전 주소로 들어와도 새 주소로 넘어가고 크레딧과 차, 기록도 함께 옮겨져요. 전에 설치한 앱이 있으면 지우고 새 주소에서 다시 설치해 주세요.'],
 ['영어로 바꿀 수 있나요?','메뉴 오른쪽 위의 EN 버튼을 누르면 영어로 바뀌어요. KO를 누르면 한국어로 돌아와요.']];
$('fqL').innerHTML=FAQ.map(([q,a])=>`<details><summary><b>${q}</b></summary><p>${a}</p></details>`).join('')+(/^(https:\/\/|mailto:)/.test(CONTACT)?'':`<p class="fn">더 궁금한 게 있으면 게임 페이지의 댓글로 알려 주세요.</p>`);
{const c=$('fqC');if(/^(https:\/\/|mailto:)/.test(CONTACT)){c.hidden=false;c.href=CONTACT}}
$('fqB').onclick=()=>{$('faq').classList.add('on');$('fqL').scrollTop=0};$('fqX').onclick=()=>$('faq').classList.remove('on');
const toMenu=()=>{invPoll();if(net.live){net.leave();return}pausedF=false;if(S.ac)S.ac.resume();reset(save.course,1);goto('menu');menu()};
$('quit').onclick=$('home').onclick=toMenu;$('start').onclick=$('again').onclick=e=>{const c=COURSES[save.course];if(c.ex&&(!exOpen(c)||mode==='menu'&&!seen[c.id])){gateOpen(c);return}if(save.fs!==0&&!APP&&fsCan()&&!fsOn()&&matchMedia('(pointer:coarse)').matches)fsGo(true);startRace()};
$('next').onclick=()=>{if(document.body.classList.contains('dead')){toMenu();return}save.course=nextC();if(COURSES[save.course].ex&&!seen[COURSES[save.course].id]){store();toMenu();gateOpen(COURSES[save.course]);return}store();menu();startRace()};
$('rankB').onclick=$('rankE').onclick=()=>board.open(COURSES[save.course].id);
// 카카오톡 안에서 열면 바깥 브라우저로 나가는 버튼을 보인다 (웹사이트 전용)
// 지금은 메뉴의 앱 설치 버튼이 같은 일을 해서(앱 안 브라우저면 크롬·사파리로 여는 안내) 이 버튼은 숨겨 둔다
const kk=$('kakao');if(kk)kk.hidden=true;
const GFX={auto:'그래픽 자동',high:'그래픽 높음',low:'그래픽 절약'};
function gfx(){for(const i of['gfx1','gfx2'])$(i).textContent=GFX[save.gfx]||GFX.auto}
for(const i of['gfx1','gfx2'])$(i).onclick=()=>{const k=Object.keys(GFX);save.gfx=k[(k.indexOf(save.gfx)+1)%3];store();lvl=save.gfx==='low'?0:2;PR=Math.min(devicePixelRatio||1,save.gfx==='low'?1:2);size();gfx()};
const VIEW={land:'가로 화면',port:'세로 화면'};
function viewTxt(){for(const i of['view1','view2'])$(i).textContent=VIEW[save.view]||VIEW.land}
// 설치한 앱은 고른 화면 방향으로 고정한다 (안드로이드. 아이폰은 고정이 없어 게임이 화면을 돌려 그린다)
const appTurn=()=>{if(APP)try{screen.orientation.lock(save.view==='land'?'landscape':'portrait').catch(()=>{})}catch(e){}};appTurn();
for(const i of['view1','view2'])$(i).onclick=()=>{save.view=save.view==='land'?'port':'land';store();appTurn();size();viewTxt();camI=true};viewTxt();
// 글자를 칠 때만 화면을 바로 세워 키보드 방향과 맞춘다
for(const i of['nick','nick2']){$(i).addEventListener('focus',()=>{typing=true;size()});$(i).addEventListener('blur',()=>{typing=false;setTimeout(size,60)})}
// 전체 화면: 되는 환경에서만 버튼을 보이고, 출발할 때도 한 번 시도한다
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),fsCan=()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
async function fsGo(on){try{const d=document,e=d.documentElement;if(on){await(e.requestFullscreen?e.requestFullscreen({navigationUI:'hide'}):e.webkitRequestFullscreen());if(save.view==='land')try{await screen.orientation.lock('landscape')}catch(_){}}else await(d.exitFullscreen?d.exitFullscreen():d.webkitExitFullscreen());return true}catch(e){return false}}
function fsTxt(){document.querySelectorAll('.fs').forEach(b=>{b.hidden=!fsCan()||APP;b.setAttribute('aria-label',fsOn()?'전체 화면 끄기':'전체 화면')});$('fs2').textContent=fsOn()?'전체 화면 끄기':'전체 화면'}
document.querySelectorAll('.fs').forEach(b=>b.onclick=async()=>{const on=!fsOn();if(await fsGo(on)){save.fs=on?1:0;store()}else if(on)document.querySelectorAll('.fs').forEach(x=>x.hidden=true)});
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{fsTxt();setTimeout(size,60);setTimeout(size,400)});fsTxt();
// 접속하자마자 어디든 한 번 누르게 해서 전체 화면으로 들어간다. 브라우저는 사용자가 눌러야만 전체 화면을 허락한다
const tap=$('tap'),tapOff=()=>{tap.classList.add('off');setTimeout(()=>tap.hidden=true,REDUCE?0:260)};
if(tap){if(!fsCan()||fsOn()||APP)tap.hidden=true;tap.onclick=async()=>{tap.onclick=null;if(await fsGo(true)){save.fs=1;store()}tapOff()}}
/* 앱 설치: 앱스토어 없이 홈 화면에 아이콘을 두고 주소창 없이 전체 화면으로 연다 (PWA).
   안드로이드 크롬은 브라우저의 설치 창을 띄우고, 아이폰은 공유 → 홈 화면에 추가 방법을 보여 준다.
   itch.io처럼 iframe 안에서는 설치할 수 없어서 게임 사이트(race-home)로 안내한다. 설치한 앱 안에서는 버튼을 숨긴다 */
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,AND=/Android/i.test(UA),KAKAO=/KAKAOTALK/i.test(UA);
/* 앱 안 브라우저(카카오톡, 인스타그램, 페이스북, 네이버, 라인, 밴드, 에브리타임, 다음·카카오 앱)는 홈 화면 설치를 못 한다.
   앱 설치 버튼을 그대로 보이고, 누르면 크롬(아이폰은 사파리)에서 다시 여는 방법을 보여 준다.
   카카오톡은 카카오가 만든 주소(kakaotalk://web/openExternal)로, 라인은 openExternalBrowser=1로, 다른 안드로이드 앱은 크롬 intent 주소로 바로 넘긴다.
   아이폰의 다른 앱은 바로 넘길 길이 없어서 메뉴에서 'Safari로 열기'를 고르거나 주소를 복사해 사파리에 붙여 넣게 한다 */
const INAPP=KAKAO?'kakao':/\bLine\//.test(UA)?'line':/Instagram|FBAN|FBAV|FB_IAB|FBIOS|NAVER\(inapp|DaumApps|BAND\/|everytimeApp|Barcelona/i.test(UA)?'app':'';
function extUrl(){const u=location.href.split('#')[0];if(INAPP==='kakao')return'kakaotalk://web/openExternal?url='+encodeURIComponent(u);
  if(INAPP==='line'){const x=new URL(u);x.searchParams.set('openExternalBrowser','1');return x.href}
  if(AND&&/^https:\/\//.test(u))return'intent://'+u.replace(/^https:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(u)+';end';return''}
const PHONE=IOS||AND||matchMedia('(pointer:coarse)').matches,GOHOME=!TOPW&&/^https:\/\//.test(HOME);
let bip=null;
function inShow(){$('inB').hidden=APP||!(INAPP&&TOPW||(TOPW?bip||PHONE:GOHOME&&PHONE))}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;inShow()});
addEventListener('appinstalled',()=>{bip=null;$('inB').hidden=true;$('inst').classList.remove('on')});
function instOpen(){const L=$('inL'),li=a=>a.map(t=>`<li>${t}</li>`).join(''),code=save.ac&&IOS&&TOPW;
  const G=$('inG');G.hidden=TOPW;G.onclick=null;G.target='_blank';G.textContent='게임 사이트 열기';$('inK').hidden=!code;if(code)$('inC').textContent=save.ac.replace(/(.{4})(?=.)/g,'$1-');
  if(TOPW&&INAPP){const ext=extUrl(),cr=!IOS;$('inH').textContent=cr?'크롬에서 열어야 설치할 수 있어요':'사파리에서 열어야 설치할 수 있어요';$('inK').hidden=true;G.hidden=false;
    L.innerHTML=li(cr?[ext?'아래 버튼을 눌러요. 안 열리면 오른쪽 위 메뉴(⋮)에서 다른 브라우저로 열기를 골라요.':'오른쪽 위 메뉴(⋮)에서 다른 브라우저로 열기를 골라요.','크롬에서 열리면 메뉴의 앱 설치를 다시 눌러요.']
      :[ext?'아래 사파리에서 열기를 눌러요.':'화면 아래나 위의 메뉴(⋯ 또는 공유 버튼)에서 Safari로 열기를 골라요. 없으면 아래 버튼으로 주소를 복사해 사파리에 붙여 넣어요.','사파리에서 열리면 메뉴의 앱 설치를 다시 눌러요.']);
    $('inN').textContent=INAPP==='kakao'?'카카오톡 안의 브라우저에서는 홈 화면에 설치할 수 없어요. 여기서 모은 크레딧과 차는 내 차고(사람 모양 버튼)의 복구 코드로 옮길 수 있어요.':'이 앱 안의 브라우저에서는 홈 화면에 설치할 수 없어요. 여기서 모은 크레딧과 차는 내 차고(사람 모양 버튼)의 복구 코드로 옮길 수 있어요.';
    if(ext){G.href=ext;G.target='_self';G.textContent=!cr?'사파리에서 열기':INAPP==='app'?'크롬에서 열기':'브라우저에서 열기'}
    else{G.href='#';G.textContent='주소 복사';G.onclick=e=>{e.preventDefault();const done=()=>{G.textContent='주소를 복사했어요'};try{navigator.clipboard.writeText(location.href).then(done,()=>{G.textContent=location.href})}catch(_){G.textContent=location.href}}}}
  else if(!TOPW){$('inH').textContent='게임 사이트에서 설치해요';L.innerHTML=li(['이 창(itch.io 같은 사이트 안)에서는 앱으로 설치할 수 없어요.','아래 버튼으로 게임 사이트를 열고, 메뉴의 앱 설치를 누르세요.']);$('inG').href=HOME;$('inN').textContent=HOME.replace(/^https:\/\//,'').replace(/\/$/,'')}
  else if(IOS){$('inH').textContent='아이폰·아이패드';L.innerHTML=li(['공유 버튼(네모에 위쪽 화살표)을 눌러요. 사파리는 화면 아래, 크롬은 주소창 오른쪽에 있어요.','목록을 올려 홈 화면에 추가를 골라요.','오른쪽 위의 추가를 누르면 홈 화면에 Pocket Rush 아이콘이 생겨요.']);$('inN').textContent='아이콘으로 열면 주소창 없이 전체 화면으로 달려요.'}
  else{$('inH').textContent=AND?'안드로이드':'이 브라우저';L.innerHTML=li(['브라우저 메뉴(⋮ 또는 ≡)를 열어요.','앱 설치 또는 홈 화면에 추가를 눌러요.','홈 화면에 생긴 Pocket Rush 아이콘으로 열면 주소창 없이 전체 화면으로 달려요.']);$('inN').textContent='이미 설치했다면 홈 화면의 아이콘으로 여세요.'}
  $('inst').classList.add('on')}
$('inB').onclick=async()=>{if(bip){const e=bip;bip=null;try{await e.prompt();const c=await e.userChoice;if(c&&c.outcome==='accepted'){$('inB').hidden=true;return}}catch(_){}inShow();return}instOpen()};
$('inX').onclick=()=>$('inst').classList.remove('on');inShow();
// 인터넷이 없어도 혼자 달리기 화면이 열리게 게임 파일을 담아 둔다. iframe 안에서는 하지 않는다
if(TOPW&&'serviceWorker' in navigator&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
let building=0;const bestOf=c=>Math.min(save.best[c.id]||1e9,save.best[c.id+'~p']||1e9)%1e9;
function pick(i,scroll){if(i===save.course)return;save.course=i;store();menu();$('course-'+i).scrollIntoView({behavior:REDUCE?'auto':'smooth',inline:'center',block:'nearest'});clearTimeout(building);building=setTimeout(()=>reset(save.course,1),180)}
function menu(){$('courses').innerHTML=COURSES.map((c,i)=>`<button id="course-${i}" class="${TIER(c)[1]}${c.ex?' ex':''}${exOpen(c)?'':' lk'}" aria-pressed="${i===save.course}" style="background:${c.css}"><span class="st ${TIER(c)[0]}" aria-label="난이도 ${TIER(c)[2]}별 ${c.star}개">${stars(c.star)}</span><span class="dr">${c.tag}</span><b>${c.name}</b><small class="num">${!exOpen(c)?'잠겨 있음':c.ex&&!bestOf(c)?(save.exp[c.id]?'최고 '+save.exp[c.id]+'%':'탈출한 적 없음'):bestOf(c)?fmt(bestOf(c)):(c.len/1000).toFixed(1)+' km'+(c.laps>1?' · '+c.laps+'바퀴':'')}</small></button>`).join('');
  COURSES.forEach((c,i)=>$('course-'+i).onclick=()=>{if(i===save.course&&!exOpen(c)){gateOpen(c);return}pick(i)});garBtn();startTxt()}
/* EXTREME 문: 들어가기 전 경고. 잠겨 있으면 일반 코스로 보내 준다 */
const seen={};let gc=null;
function startTxt(){const b=$('start');if(b.disabled)return;const c=COURSES[save.course];b.textContent=!exOpen(c)?'잠긴 문 두드리기':c.ex?'들어가기':'출발하기';b.classList.toggle('ex',!!c.ex)}
function gateOpen(c){gc=c;audio();gateDraw();$('gate').classList.add('on');buzz([20,60,20]);if(on()){tone('sine',58,30,1.3,.9);tone('sawtooth',90,48,1.1,.12)}}
const needI=c=>COURSES.findIndex(k=>!k.ex&&base(k.id)===c.need);
function gateDraw(){const c=gc,ok=exOpen(c),n=COURSES[needI(c)].name;$('gH').textContent=c.ask[0];$('gA').textContent=c.ask[1];$('gB').textContent=c.ask[2];$('gBuy').hidden=ok;$('gIn').hidden=!ok;$('gM').textContent=ok?'':n+' 일반 맵에서 1등을 하면 열려요 (혼자 달리기)';$('gBuy').textContent=n+' 달리러 가기'}
$('gBack').onclick=()=>$('gate').classList.remove('on');$('gIn').onclick=()=>{seen[gc.id]=1;$('gate').classList.remove('on');$('start').onclick()};
$('gBuy').onclick=()=>{$('gate').classList.remove('on');pick(needI(gc))};
/* 차고 */
const STAT=['최고 속도','가속','드리프트','무게','니트로'];
// 끼운 파츠가 능력치를 몇 칸 올리고 내리는지. 실제 달리는 값(withParts)을 KARTS의 식으로 거꾸로 풀어서 칸으로 바꾼다
// 드리프트 = 꺾임(버틸 수 있는 커브) 50% + 급커브 속도 손실 20% + 부스터 모이는 속도 15% + 니트로 채우기 15%. 니트로 = 최고 속도 40% + 미는 힘 30% + 오래가기 30%
function statUp(k){const w=withParts(k);if(w===k)return null;const c=k.st[2],q=(1-(c-5)*.05)/(1+(c-5)*.04)*(w.dp/k.dp)/(w.dl/k.dl);
  return[(w.v-k.v)/.7,(w.acc-k.acc)/1.32,.5*((1-q)/(.05+.04*q)+5-c)+.2*(k.scrub-w.scrub)/.03135+.15*(20+c)*((w.dq||1)/(k.dq||1)-1)+.15*(w.fill-k.fill)/.0336,(w.m-k.m)/.12,.4*(w.vn-k.vn)/1.36+.3*(w.bacc-k.bacc)/1.2+.3*(k.drain-w.drain)/.0144]}
// 막대는 캥푸(13칸)가 꽉 차는 길이. 파츠로 오른 만큼은 금색 ▲, 내려간 만큼은 빨간색 ▼. 파츠가 꺼진 방에서 열면 기본 능력치만 보여 준다
const ST_MAX=13,stN=v=>+v.toFixed(Math.abs(v)<.95?1:0);
// 막대로는 티가 안 나는 특수 효과. 지금 별 단계로 실제로 붙는 값을 글로 보여 준다
function spTxt(){const q={},n=Math.round,o=[];for(const p of eqNow())if(p)for(const f in p.up)q[f]=(q[f]||0)+p.up[f]*LV[ptLv(p)];
  if(q.st){const v=Math.min(100,n((.35+q.st)*100));o.push(v>99?'출발할 때 니트로 가득':`출발할 때 니트로 ${v}%`)}
  if(q.bug)o.push(`${n(11/q.bug)}초마다 저절로 부스터`);if(q.tm)o.push(`드리프트 부스터 ${n(q.tm*100)}% 더 오래`);if(q.wet)o.push('웅덩이에 강함');
  if(q.sh)o.push(`보호막 ${n(q.sh)}번`);if(q.af)o.push(`공중 조향 +${n(q.af*100)}%`);if(q.fs)o.push(`추락 복귀 ${(1/(1-q.fs)).toFixed(1)}배 빠름`);return o}
function barDraw(k){const off=garR&&net.ptOff(),d=off?null:statUp(k),W=v=>(cl(v/ST_MAX,0,1)*100).toFixed(1);$('kB').classList.toggle('pt',!!d);
  $('kB').innerHTML=STAT.map((t,i)=>{const b=k.st[i],x=d?stN(d[i]):0,lo=W(Math.min(b,b+x)),hi=W(Math.max(b,b+x));return`<div><span>${t}</span><u>${inkH(TRK,'bg')}<i style="width:${lo}%">${inkH(BAR)}</i>${x?`<i class="${x>0?'up':'dn'}" style="width:${(hi-lo).toFixed(1)}%">${x>0?inkH('#ffc933'):inkH('#ff5364|#a3182c','dg')}</i>`:''}</u>${d?`<b class="num">${+(b+x).toFixed(1)}${x?`<em class="${x>0?'up':'dn'}">${x>0?'▲':'▼'}${Math.abs(x)}</em>`:''}</b>`:''}</div>`}).join('');inkOn($('kB'));
  const sp=off?[]:spTxt();$('kF').hidden=!sp.length;$('kF').innerHTML=sp.map(t=>`<span>${t}</span>`).join('');
  const n=$('kE'),e=eqNow().some(Boolean);n.hidden=!e;n.classList.toggle('off',off);n.textContent=!e?'':off?'이 방은 파츠가 꺼져 있어서 기본 능력치로 달려요.':garR?'▲▼는 끼운 파츠 효과예요.':'▲▼는 끼운 파츠 효과예요. 친구와 대결에서는 방장이 파츠를 켜야 붙어요.'}
let gi=ki,garR=false;
const garBtn=()=>{const pn=PTV.filter(ptLv).length;$('ptB').textContent=$('kPt').textContent=`파츠 ${pn}/${PTV.length}`;const n=KARTS.filter(open).length;$('gN').textContent=KARTS[ki].name;$('gT').textContent=`차 바꾸기 (${n}/${KARTS.length})`;$('gC').innerHTML=inkH(PAINT[save.color][1]);inkOn($('gC'))};
function garDraw(){const k=KARTS[gi],[a,b]=prog(k),ok=open(k);if(gi!==ki)showroom.spin();setKart(gi);$('kN').textContent=k.name;$('kT').textContent=k.type+(k.who?' · 운전사 '+k.who:'');$('kS').textContent=k.say;$('kS').className='';$('kW').hidden=!k.pk;$('kW').textContent=k.pk?'특기: '+k.pk:'';
  barDraw(k);
  $('kL').hidden=ok;$('kL').textContent=ok||!k.lock?'':`잠김: ${k.lock[2]}`+(b>1?` (${a}/${b})`:'');$('kGo').disabled=!ok;$('kGo').textContent=ok?'이 차로 결정':'아직 잠겨 있어요';kpDraw(k,ok);
  $('kD').innerHTML=KARTS.map((q,i)=>`<button id="kart-${i}" aria-label="${q.name}${open(q)?'':' (잠김)'}" aria-pressed="${i===gi}" class="${open(q)?'':'lk'}"></button>`).join('');KARTS.forEach((q,i)=>$('kart-'+i).onclick=()=>{gi=i;garDraw()});
  $('colors').innerHTML=PAINT.map((p,i)=>`<button id="color-${i}" aria-label="${p[0]}" aria-pressed="${i===save.color}"><i>${inkH(p[1])}</i></button>`).join('');inkOn($('colors'));
  PAINT.forEach((p,i)=>$('color-'+i).onclick=()=>{save.color=i;store();me.car.userData.p.color.set(p[1]);PAINT.forEach((q,j)=>$('color-'+j).setAttribute('aria-pressed',j===i))})}
function garOpen(i){const rm=mode==='room'&&net.inRoom();if(mode!=='menu'&&!rm)toMenu();garR=rm;if(rm)$('room').classList.remove('on');gi=i>=0?i:ki;garage=true;showroom.enter();$('menu').classList.remove('on');$('garage').classList.add('on');garDraw()}
function garClose(okay){if(okay&&open(KARTS[gi])){save.kart=KARTS[gi].id;store()}setKart(Math.max(0,KARTS.findIndex(k=>k.id===save.kart&&open(k))));garage=false;$('garage').classList.remove('on');cut=0;first=camI=true;garBtn();if(garR){garR=false;net.look()}else $('menu').classList.add('on')}
// 캥푸: 크레딧으로 사거나 비밀 코드로 연다. 코드는 해시로만 넣어 둔다
const sha=async v=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('winter-race:'+v.normalize('NFC').replace(/\s/g,'').toLowerCase())))].map(b=>b.toString(16).padStart(2,'0')).join('');
const CODE='65d1f5ebe73d023ff617699133da4962685a7180e7e54d44c1bf69a8ff8f97ac',codeF=$('codeF');
function kpDraw(k,ok){const kp=k.id==='kangpu'&&!ok,w=kp||k.buy&&!ok,c=save.cr|0,n=k.buy||PRICE;if(codeF)codeF.hidden=!kp;if(!w)return;$('kL').hidden=false;$('kL').innerHTML=`<span>크레딧 ${c.toLocaleString()} / ${n.toLocaleString()}</span><small class="lg"> (팀전, 개인전, 미션, 친구 초대로 모아요)</small><small class="sm">경기, 미션, 초대로 모아요</small>`;$('kGo').disabled=c<n;$('kGo').textContent=c<n?'크레딧이 모자라요':'크레딧 '+n.toLocaleString()+'으로 열기'}
// 소개 글 자리에 잠깐 보여 주는 말 (낮은 화면에서도 숨기지 않는다)
const kSay=t=>{$('kS').textContent=t;$('kS').className='msg'};
// 크레딧으로 사는 차: 서버가 있으면 서버 지갑에서 사고(산 차 목록도 서버가 정한다), 없으면 save.kb에 남는다. 운전사가 인사한다
async function kbBuy(k){if(!k.buy||open(k)||(save.cr|0)<k.buy)return;if(acct.wal){$('kGo').disabled=true;try{await acct.buy(k.id)}catch(e){garDraw();kSay(shopErr(e));return}}else{save.cs=(save.cs|0)+k.buy;save.cr=Math.max(0,(save.ce|0)-save.cs);save.kb[k.id]=1}store();garDraw();garBtn();audio();[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.25),i*90));buzz([30,40,60]);kSay(k.hi)}
function kpOpen(){save.kp=1;store();garDraw();garBtn();audio();[392,523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.25),i*90));buzz([30,40,30,40,90]);kSay('캥푸가 주머니를 열었어요! 이제 폴짝폴짝 달려보세요.')}
if(codeF){const i=$('code');i.addEventListener('focus',()=>{typing=true;size()});i.addEventListener('blur',()=>{typing=false;setTimeout(size,60)});codeF.addEventListener('submit',async e=>{e.preventDefault();const v=i.value;if(!v.trim())return;const h=await sha(v);i.value='';i.blur();if(h===CODE)kpOpen();else{$('kL').textContent='그 코드는 아니에요.';buzz(60)}})}
const garMove=d=>{gi=(gi+d+KARTS.length)%KARTS.length;garDraw()};
$('garageB').onclick=()=>garOpen(-1);$('eU').onclick=()=>garOpen(garagePick);$('kP').onclick=()=>garMove(-1);$('kX').onclick=()=>garMove(1);$('kGo').onclick=()=>{const k=KARTS[gi];if(!open(k)&&k.buy){kbBuy(k);return}if(!open(k)&&k.id==='kangpu'&&(save.cr|0)>=PRICE){if(acct.wal){$('kGo').disabled=true;acct.buy('kangpu').then(kpOpen,e=>{garDraw();kSay(shopErr(e))});return}save.cr-=PRICE;save.cs=(save.cs|0)+PRICE;kpOpen();return}garClose(1)};$('kC').onclick=()=>garClose(0);
{let x0=null;const g=$('garage');g.addEventListener('pointerdown',e=>x0=e.target.closest('button,input')?null:local(e));g.addEventListener('pointercancel',()=>x0=null);g.addEventListener('pointerup',e=>{if(x0){const[x,y]=local(e),d=x-x0[0];if(Math.abs(d)>45&&Math.abs(d)>Math.abs(y-x0[1]))garMove(d<0?1:-1)}x0=null})}
addEventListener('keydown',e=>{if(mode!=='menu'||$('rank').classList.contains('on')||$('parts').classList.contains('on')||$('news').classList.contains('on')||$('acct').classList.contains('on')||$('gate').classList.contains('on')||/INPUT/.test(document.activeElement.tagName))return;if(garage){if(e.key==='ArrowRight')garMove(1);if(e.key==='ArrowLeft')garMove(-1);if(e.key==='Escape')garClose(0);return}if(e.key==='ArrowRight')pick(Math.min(COURSES.length-1,save.course+1));if(e.key==='ArrowLeft')pick(Math.max(0,save.course-1))});

/* ---------- 폰 뒤로가기 ----------
   안드로이드 뒤로 키·뒤로 제스처를 누르면 게임이 꺼지지 않고, 맨 위에 열린 창부터 하나씩 닫힌다.
   창이 하나라도 열리면 브라우저 기록을 한 칸 쌓고, 뒤로 가면 그 칸을 쓰며 맨 위 창을 닫는다. 아직 열린 창이 있으면 다시 한 칸 쌓는다.
   화면 버튼으로 다 닫으면 쌓아 둔 칸을 치워서, 메뉴에서 뒤로 한 번이면 평소처럼 나간다. */
const back=(()=>{const on=i=>$(i).classList.contains('on'),tap=i=>()=>$(i).click(),K='sdc';let armed=false,skip=0;
  const W=[['inst','inX'],['faq','fqX'],['msn','msX'],['acct','acX'],['news','nwX'],['parts','ptX'],['rank','rClose']]; // 문서에서 뒤에 있는 창이 위에 그려진다
  function top(){if(on('chat'))return tap('chX');if(on('gate'))return tap('gBack');for(const[l,b]of W)if(on(l))return tap(b);if(garage)return()=>garClose(0);
    if(mode==='race')return on('paused')?tap('resume'):()=>pause(true);if(mode==='end')return tap('home');if(on('room'))return $('rmX').style.visibility==='hidden'?()=>{}:tap('rmX');return null}
  const mine=()=>!!(history.state&&history.state[K]);
  function sync(){const t=top();try{if(t&&!armed){history.pushState({[K]:1},'');armed=true}else if(!t&&armed){armed=false;if(mine()){skip++;history.back()}}}catch(e){}}
  addEventListener('popstate',()=>{if(skip){skip--;if(!mine())return}armed=mine();if(armed)return sync();const t=top();if(t)t();sync()});
  const mo=new MutationObserver(()=>queueMicrotask(sync));for(const e of document.querySelectorAll('.layer,#chat,#rmX'))mo.observe(e,{attributes:true,attributeFilter:['class','style']});
  return{top,sync,get armed(){return armed}}})();
/* ---------- 반복 ---------- */
let pt=0,acc=0,fc=0,slow=0;
function loop(t){requestAnimationFrame(loop);const raw=(t-pt)/1000;pt=t;if(pausedF||document.hidden)return;const dt=cl(raw,.001,.05);
  const slowT=hs>0?.07:1;hs-=dt;const n=dt>.026?2:1;for(let i=0;i<n;i++)step(dt*slowT/n);render(dt);
  // 느리면 해상도, 그다음 반사와 그림자 순서로 낮춘다
  if(raw<1){acc+=raw;fc++}if(fc>=45||acc>1.6&&fc>3){const ms=acc/fc*1000;acc=fc=0;slow=ms>21?slow+1:0;if(save.gfx==='auto'&&slow>1){slow=1;if(PR>1.3)PR=Math.max(1.25,PR*.82);else if(lvl>1)lvl=1;else if(PR>1)PR=1;else if(lvl>0)lvl=0;else if(PR>.75)PR=.75;else return;size()}}}
/* ---------- 예전 주소(workers.dev, github.io)로 들어오면 새 주소로 보낸다 ---------- */
// 기기 저장소는 주소마다 따로라서, 복구 코드를 주소 뒤(#, 서버로 가지 않는다)에 붙여 새 주소에서 같은 계정을 불러오게 한다
const OLDHOST=TOPW&&/^https:\/\//.test(HOME)&&/\.(workers\.dev|github\.io)$/.test(location.hostname)&&(()=>{try{return new URL(HOME).host!==location.host}catch(e){return false}})();
async function moveOut(){const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99;display:grid;place-items:center;padding:24px;text-align:center;background:#24124f;color:#fff;font-weight:700';o.textContent=T_('게임 주소가 바뀌었어요. 기록을 가지고 새 주소로 옮기는 중이에요.');document.body.append(o);
  let c=save.ac||'';const used=c||Object.keys(save.best).length||(save.ce|0)>0||Object.keys(save.kb).length||save.nick;
  if(used&&acct.wal&&/^p-[0-9a-f]{16}$/.test(save.pid||'')&&save.key)try{await Promise.race([(async()=>{await acct.pull();await acct.wget();if(c)await acct.push();else c=await acct.makeCode()})(),new Promise(r=>setTimeout(r,8000))])}catch(e){}
  c=save.ac||c;const B=HOME.replace(/\/$/,'')+'/'+location.search;
  if(!c&&used){const b=new TextEncoder().encode(JSON.stringify(save));let t='';for(const x of b)t+=String.fromCharCode(x);return location.replace(B+'#take='+btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''))}
  location.replace(B+(c?'#move='+c:''))}
function boot(d){if(OLDHOST)return moveOut();if(d&&COURSES[d.course]){save.course=d.course;save.color=d.color}sndIcon();gfx();menu();me.car.userData.p.color.set(PAINT[save.color][1]);board.connect();acct.start(MOVE,TAKE);wkLocal();
  setTimeout(()=>{reset(save.course,1);$('course-'+save.course).scrollIntoView({inline:'center',block:'nearest'});$('start').disabled=false;startTxt();if(tap)tap.classList.add('rd');if(net.boot)net.boot();requestAnimationFrame(t=>{pt=t;loop(t)})},30)}
window.game={back,nb,get cd(){return cd},set cd(v){cd=v},drift,statUp,showroom,get garage(){return garage},instOpen,inShow,get APP(){return APP},spTxt,get bip(){return bip},kbBuy,kbGone,msGet,rigTick,boostFx,PTS,dm,invUrl,invPoll,eqNow,eqStr,dress,withParts,acct,goalOf,gVal,gLv,get run(){return run},skidSnd,podSee,lieAt,exOpen,gapM,get tl(){return tl},set tl(v){tl=v},get caught(){return caught},get exs(){return exs},KARTS,S,hopAt,hopX,mazeAt,chain,lapOf,lapS,newSeed,net,hazAt,canAt,setKart,garOpen,open,get q(){return[lvl,+PR.toFixed(2)]},me,riv,key,get mode(){return mode},get zones(){return zones},get turns(){return turns},get feat(){return feat},get lap(){return LAP},get hazT(){return hazT},gapAt,rampAt,forkAt,slickAt,get bits(){return bits.length},get rings(){return rings.length},get hs(){return hs},size,step,render,sample,get traf(){return traf},startRace,reset,save,board,COURSES,raceT:()=>raceT,set lvl(v){lvl=v;size()},R};
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({course:save.course,color:save.color}));
(document.fonts&&document.fonts.load?Promise.race([document.fonts.load('700 40px "IBM Plex Sans KR"','가눈'),new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).catch(()=>{}).then(()=>hot&&hot.ready?hot.ready(boot):boot(hot&&hot.data));
}
}
