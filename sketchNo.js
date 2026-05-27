const mapWidth = 600;
const mapLength = 3000;
let pX = - 30;
let pY = 1400;
let vX = 0, vY = 0; 
let accel = 0.25;    

//let friction = 0.1;
let isSpecial = false; // 로제타석

// 이미지
let manImg;
let specialImg;
let enemyImg;

// 이미지 로드 함수
function preload() {
  manImg = loadImage ('졸라맨.png');
  specialImg = loadImage ('로제맨.png');
  enemyImg = loadImage ('경비원.png');
}

let stage = 1; // 스테이지 1, 2 구별
let screen = 1; // 시작, 마지막 화면 구별
let story = 1; // 오프닝, 엔딩 스토리 구별 

// 경비원 위치 및 속도
const enemySpeed = 2.5;
let enemyX = 0;
let enemyY = -1800;

// 장애물 세부 설정
let boxes = [
  { x: -120, y: 1100, size: 60 }, 
  { x: 150,  y: 850,  size: 60 }, 
  { x: -80,  y: 500,  size: 60 }, 
  { x: 100,  y: 250,  size: 60 }, 
  { x: -180, y: -100, size: 60 }, 
  { x: 120,  y: -350, size: 60 }, 
  { x: -50,  y: -700, size: 60 }, 
  { x: 160,  y: -1100, size: 60 }  
];

// 웅덩이 세부 설정
let pools = [
  { x: -120, y: 1100, size: 60 }, 
  { x: 150,  y: 850,  size: 60 }, 
  { x: -80,  y: 500,  size: 60 }, 
  { x: 100,  y: 250,  size: 60 }, 
  { x: -180, y: -100, size: 60 }, 
  { x: 120,  y: -350, size: 60 }, 
  { x: -50,  y: -700, size: 60 }, 
  { x: 160,  y: -1100, size: 60 }  
];

// 레이저 세부 설정
let laserLeft = [
  { y: 1200, size: 20, vy: 1.5, minY: 1000, maxY: 1300}, 
  { y: 0, size: 20, vy: 1, minY: 0, maxY: 600 },
  { y: 500, size: 20, vy: 3, minY: -500, maxY: 500 },
  { y: - 1300, size: 20, vy: 2, minY: -1300, maxY: -900 }
];

let laserRight = [
  { y: 900, size: 20, vy: 1, minY: 500, maxY: 1000 }, 
  { y: -500, size: 20, vy: 2, minY: -800, maxY: 0 }, 
  { y: -600, size: 20, vy: 1.5, minY: -1000, maxY: -500 }
];



function mousePressed(){
  let fs = fullscreen();
  fullscreen(!fs);
}

function keyPressed() {
    // 1: 시작화면 // 2: 게임중화면 // 3: 마지막화면
    // 시작화면일때 스페이스 바 누르면 게임중화면으로 전환
    // 마지막화면일때 스페이스 바 누르면 시작화면으로 전환
  if (key === ' ') {
    if (screen === 1) {
      screen = 2;
    }
    else if (screen === 3) {
      screen = 1;
      resetStage1();
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function setup() {
  createCanvas(windowWidth, windowHeight);
}



function draw() {

  // 1: 시작화면 // 2: 게임중화면 // 3: 마지막화면
  if (screen === 1) {
    startScreen();
    return;
  }
  if (screen === 3) {
    endScreen();
    return;
  }

  background(50);
  cameraScroll();

  if (stage === 1) {
    map1();
    drawW(); //drawwalls
    drawStone(); //로제타석
    drawGoal(); // 1스테이지 골지점

    wallCrash();
    drawL();
    laserCrash();
    laserPlayerCrash();
  } 
  if (stage === 2) {
    map2(); 
    drawPools();
    poolsCrash();
    moveEnemy();
    drawEnemy();

    drawFinalGoal();
  }
  moveP(); //moveplayer
  drawP(); //drawplayer
}



function cameraScroll(){
  translate(windowWidth / 2 - pX , windowHeight / 2 - pY);
}



function map1 () {
  push();
  rectMode(CENTER);
  fill(220);
  noStroke();
  rect(0,0,mapWidth, mapLength);
  pop();
}



function moveP(){

  let p1InX = 0, p2InX = 0;
  let p1InY = 0, p2InY = 0;
  
  if (keyIsDown(LEFT_ARROW)) p1InX = -1;
  if (keyIsDown(RIGHT_ARROW)) p1InX = 1;
  if (keyIsDown(UP_ARROW)) p1InY = -1;
  if (keyIsDown(DOWN_ARROW)) p1InY = 1;
  
  if (keyIsDown('65')) p2InX = -1;
  if (keyIsDown('68')) p2InX = 1;
  if (keyIsDown('87')) p2InY = -1;
  if (keyIsDown('83')) p2InY = 1;
  
    // a = 65 d = 68 w = 87 s = 83 아스키코드
  
  let sumX = p1InX + p2InX;
  let sumY = p1InY + p2InY;
  
  let targetAccX = 0, targetAccY = 0;
  let maxSpeedX = 0, maxSpeedY = 0;
  
  if (abs(sumX) === 2) {targetAccX = (sumX /2) * accel; maxSpeedX = 4;} 
  else if (abs(sumX) === 1) {targetAccX = sumX * (accel * 0.2); maxSpeedX = 0.5 }
  if (abs(sumY) === 2) { targetAccY = (sumY / 2) * accel; maxSpeedY = 4; }
  else if (abs(sumY) === 1) { targetAccY = sumY * (accel * 0.2); maxSpeedY = 0.5; }
  
  // 두 키의 합이 절댓값 2인 경우에 타겟가속도는 정상적으로 붙음 (1), 최고 속력 4
  // 두 키의 합이 절댓값 1인 경우에 타겟가속도는 가속도의 0.2배 (느리다), 최고 속력 0.5
  
  vX += targetAccX; vY += targetAccY;
   if (sumX === 0) vX = 0;
   if (sumY === 0) vY = 0;
  
  // 속도에 가속도를 더한다. 만약 다른 키를 누른 경우 현재 속도에 마찰력을 곱한다
  
  vX = constrain (vX , -maxSpeedX, maxSpeedX);
  vY = constrain (vY, -maxSpeedY, maxSpeedY);
  
  //최고속도 제한
  
  pX = constrain(pX, -mapWidth/2 + 20, mapWidth/2 - 60);
  pY = constrain(pY, -mapLength/2 + 30, mapLength/2 - 60);

  // 맵탈출 제한
  
  pX += vX;
  pY += vY;
  
  // 마지막으로 플레이어x,y에 속도값을 대입
}



function drawP() {
  push();
  //imageMode(CENTER); 

  if (isSpecial) {
    image(specialImg, pX, pY, 60, 60); 
  } else { 
    image(manImg, pX, pY, 60, 60);  
  }
  pop();
}



function drawW() {
for (let b of boxes) {
    fill(100,70,40);
    noStroke();
    rect(b.x, b.y, b.size, b.size);
  }
}



function drawStone() {
  push();
  rectMode(CENTER);
  fill(0,255,255);
  noStroke();
  rect(0, -1450, 60, 60); // 로제타석 그리기
  pop();
    
  // 거리 체크 후 상태만 변경 (그리기는 drawP에서 전담)
  let d = dist(pX, pY, 0, -1450);
  if (d < 60) {
    isSpecial = true; }
}
    


function drawGoal() {
  push();
  rectMode(CENTER);
  fill(0,150,150);
  rect(0,1490,50,10);
  pop();
      
 let d = dist( pX, pY, 0 , 1490);
 if (d < 60 && isSpecial === true) {
 nextstage();
 }
}



///////////////////////// 스테이지 2
function nextstage() { 
  stage = 2
  pX = 0;
  pY = -1400;
  vX = 0;
  vY = 0;
}



function map2() {
  push();
  rectMode(CENTER);
  fill(164, 186, 134); 
  noStroke();
  rect(0, 0, mapWidth, mapLength); 
  pop();
}



// 플레이어와 장애물 충돌 확인 함수
function wallCrash() {
  for (let b of boxes) {
    if (pX + 60 > b.x && pX < b.x + b.size && pY + 60 > b.y && pY < b.y + b.size) {
      
      let overlapX = 0;
      let overlapY = 0;

      // X축 겹친 너비 구하기
      if (vX > 0) {
        overlapX = (pX + 60) - b.x;
      } else {
        overlapX = (b.x + b.size) - pX;
      }

      // Y축 겹친 너비 구하기
      if (vY > 0) {
        overlapY = (pY + 60) - b.y;
      } else {
        overlapY = (b.y + b.size) - pY;
      }

      // 더 적게 겹친 축을 기준으로 밀어내기
      if (overlapX < overlapY) {
        // 좌우 충돌 처리
        if (vX > 0) {
          pX = b.x - 60;
        } else if (vX < 0) {
          pX = b.x + b.size;
        }
        vX = 0; // X축 속도 제로
      } else {
        // 상하 충돌 처리
        if (vY > 0) {
          pY = b.y - 60;
        } else if (vY < 0) {
          pY = b.y + b.size;
        }
        vY = 0; // Y축 속도 제로
      }
      
    }
  }
}



// 레이저 그리기 & 이동 함수
function drawL() {
  
  for (let l of laserLeft) {
    l.y += l.vy;
    if (l.y > l.maxY || l.y < l.minY) {
      l.vy *= -1;
    }
  }

  for (let l of laserRight) {
    l.y += l.vy;
    if (l.y > l.maxY || l.y < l.minY) {
      l.vy *= -1;
    }
  }
  
}



// 레이저와 장애물 충돌 확인 함수
function laserCrash() {

  // 오른쪽으로 쏘는 레이저
  for (let l of laserRight) {
    let rightEnd = 300; // 레이저 오른쪽끝 좌표
    
    for (let b of boxes) {
      if (l.y + l.size >= b.y && l.y <= b.y + b.size) {
        if (b.x < rightEnd) { // 박스 위치 확인
          rightEnd = b.x;
        }
      }
    }
    fill(106, 90, 205);
    rect(-300, l.y, rightEnd + 300, l.size);
  }

  // 왼쪽으로 쏘는 레이저
  for (let l of laserLeft) {
    let leftEnd = -300; // 레이저 왼쪽끝 좌표
    
    for (let b of boxes) {
      if (l.y + l.size >= b.y && l.y <= b.y + b.size) {
        if (b.x + b.size > leftEnd) { // 박스 위치 확인
          leftEnd = b.x + b.size;
        }
      }
    }
    fill(255, 50, 20);
    rect(leftEnd, l.y, 300 - leftEnd, l.size);
  }
}



// 레이저와 플레이어 충돌 함수
function laserPlayerCrash() {
  
  // 오른쪽 레이저와 충돌 확인
  for (let l of laserRight) {
    let rightEnd = 300;
    
    for (let b of boxes) {
      if (l.y + l.size >= b.y && l.y <= b.y + b.size) {
        if (b.x < rightEnd) {
          rightEnd = b.x;
        }
      }
    }
    
    // 플레이어가 레이저 범위 안에 있는지 확인
    if (pX + 60 > -300 && pX < rightEnd && pY + 60 > l.y && pY < l.y + l.size) {
      resetStage1();
    }
  }

  // 왼쪽 레이저와 충돌 확인
  for (let l of laserLeft) {
    let leftEnd = -300;
    
    for (let b of boxes) {
      if (l.y + l.size >= b.y && l.y <= b.y + b.size) {
        if (b.x + b.size > leftEnd) {
          leftEnd = b.x + b.size;
        }
      }
    }
    
    // 플레이어가 레이저 범위 안에 있는지 확인
    if (pX + 60 > leftEnd && pX < 300 && pY + 60 > l.y && pY < l.y + l.size) {
      resetStage1();
    }
  }
}



///////////////////////// 스테이지 2

// 웅덩이 그리기
function drawPools() {

for (let p of pools) {
    fill(31, 112, 191);
    noStroke();
    ellipse(p.x, p.y, p.size * 2, p.size);
  }
}

// 웅덩이와 플레이어 충돌 확인 함수
function poolsCrash() {

  for (let p of pools) {
    if (pX <= p.x + p.size && pX + 20 >= p.x - p.size && pY <= p.y + p.size && pY + 20  >= p.y - p.size) {
      resetStage2();
    }
  }
}



// 최종 골인 지점
function drawFinalGoal() {
  push();
  rectMode(CENTER);
  fill(0,150,150);
  rect(0,1490,50,10);
  pop();
      
 let d = dist(pX, pY, 0, 1490);
 if (d < 60 && isSpecial === true) {
  screen = 3;
 }
}



// 경비원이 플레이어를 향해 천천히 쫓아옴
function moveEnemy() {
  if (enemyX < pX) enemyX += enemySpeed;
  if (enemyX > pX) enemyX -= enemySpeed;
  if (enemyY < pY) enemyY += enemySpeed;
  if (enemyY > pY) enemyY -= enemySpeed;

  // 경비원이 플레이어에 닿으면 리셋
  if (dist(enemyX, enemyY, pX, pY) < 30) {
    resetStage1();
  }
}



function drawEnemy() {
  push();
  imageMode(CENTER);
  image(enemyImg, enemyX, enemyY, 80, 80);
  pop();
}



// 스테이지1 상태로 초기화하는 함수
function resetStage1() {
  stage = 1;
  isSpecial = false;
  pX = 0;
  pY = 1400;
  vX = 0;
  vY = 0;
}



// 스테이지2 상태로 초기화하는 함수
function resetStage2() {
  stage = 2;
  pX = 0;
  pY = -1400;
  vX = 0;
  vY = 0;
  enemyX = 0;
  enemyY = -1800;
}



///// 글씨를 많이 넣어서 코드가 길어진거!!!
// 시작 화면
function startScreen() {
  push();
  background(30);
  textAlign(CENTER, CENTER);
  rectMode(CENTER);
  
  push();
  noFill();
  stroke(251, 101, 79);
  strokeWeight(1);
  rect(windowWidth / 2, windowHeight / 2 - 80, 600, 150);
  pop();

  fill(251, 101, 79);
  textSize(48);
  text("도둑 시뮬레이터 게임", windowWidth / 2, windowHeight / 2 - 100);

  fill(153, 62, 48);
  textSize(30);
  text("박물관의 보석을 훔쳐 바깥으로 도망치세요!", windowWidth / 2, windowHeight / 2 - 50);
  
  fill(200);
  textSize(20);
  text("제작자: 김연진, 박소정", windowWidth / 2, windowHeight / 2 - 350);
  
  fill(200);
  textSize(20);
  text("방향키 or WASD: 이동", windowWidth / 2, windowHeight / 2 + 70);
  text("두 방향 동시 입력 시 빠르게 이동", windowWidth / 2, windowHeight / 2 + 100);
  
  fill(18, 186, 134);
  textSize(25);
  text("스페이스바를 눌러 시작", windowWidth / 2, windowHeight / 2 + 200);
  pop();
}



// 마지막 화면
function endScreen() {
  push();
  background(10);
  textAlign(CENTER, CENTER);
  
  fill(255, 215, 0);
  textSize(48);
  text("미션 클리어!", windowWidth / 2, windowHeight / 2 - 150);
  
  fill(180);
  textSize(16);
  text("스페이스바를 눌러 처음으로", windowWidth / 2, windowHeight / 2 + 130);
  pop();
}

// 오프닝 스토리

// 중간 스토리

// 엔딩 스토리
