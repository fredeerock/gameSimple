/* 
MoMA Remix Starter
Controls: Arrow keys (or mouse), Space = restart
States: 'start' → 'play' → 'gameover'
Replace rectangles/circles with your aesthetic!
*/

let state = 'start';
let score = 0;
let player, hazards;

function setup() {
  createCanvas(640, 400);
  resetGame();
  textFont('monospace');
}

function resetGame() {
  score = 0;
  player = { x: width/2, y: height-40, r: 14, speed: 5 };
  hazards = []; // {x,y,vx,vy,r}
}

function draw() {
  background(14);

  if (state === 'start') drawStart();
  else if (state === 'play') drawPlay();
  else if (state === 'gameover') drawGameOver();

  drawHUD();
}

function drawStart() {
  centerText("MoMA Game Remix", 0, -20, 28);
  centerText("Arrow keys or mouse to move.\nAvoid the shapes.\nPress SPACE to start.", 0, 30, 14);
  if (keyWentDown(' ')) state = 'play';
}

function drawPlay() {
  // INPUT: keyboard or mouse (pick one or keep both)
  if (keyIsDown(LEFT_ARROW))  player.x -= player.speed;
  if (keyIsDown(RIGHT_ARROW)) player.x += player.speed;
  if (mouseIsPressed) player.x = lerp(player.x, mouseX, 0.15);

  // CLAMP
  player.x = constrain(player.x, player.r, width - player.r);

  // SPAWN HAZARDS over time
  if (frameCount % 35 === 0) {
    hazards.push({
      x: random(20, width-20),
      y: -20,
      vx: random(-0.8, 0.8),
      vy: random(2.4, 3.6),
      r: random(10, 18)
    });
  }

  // UPDATE & DRAW hazards
  noFill(); stroke(240); strokeWeight(2);
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i];
    h.x += h.vx; h.y += h.vy;
    circle(h.x, h.y, h.r*2);

    // remove offscreen + earn points for surviving
    if (h.y - h.r > height) {
      hazards.splice(i, 1);
      score += 1;
      continue;
    }

    // collision
    if (dist(h.x, h.y, player.x, player.y) < h.r + player.r) {
      state = 'gameover';
    }
  }

  // DRAW player
  noStroke(); fill(180);
  rectMode(CENTER);
  rect(player.x, player.y, player.r*2, player.r*2, 4);
}

function drawGameOver() {
  centerText("Game Over", 0, -10, 28);
  centerText("Press SPACE to restart", 0, 26, 14);
  if (keyWentDown(' ')) {
    resetGame();
    state = 'play';
  }
}

function drawHUD() {
  fill(230); noStroke(); textSize(14);
  textAlign(LEFT, TOP);
  text(`Score: ${score}`, 10, 10);
}

function centerText(t, dx=0, dy=0, size=18) {
  textSize(size);
  textAlign(CENTER, CENTER);
  text(t, width/2 + dx, height/2 + dy);
}

// simple “just pressed” helper
let prevKeys = {};
function keyWentDown(k) {
  const code = (typeof k === 'string') ? k : keyCode;
  const down = (k === ' ') ? keyIsDown(32) : keyIsDown(code);
  const went = down && !prevKeys[code];
  prevKeys[code] = down;
  return went;
}

function keyReleased() {
  prevKeys[keyCode] = false;
}