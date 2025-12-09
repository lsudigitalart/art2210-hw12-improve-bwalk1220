let eX, eY, eS, eSpeed;
let playerX, playerY, playerSize;
let speed = 8;
let bgColor;
let gameOver = false;
let gameStarted = false;
let showShipMenu = true;
let stars = [];
let starOffset = 0;
let playerTrail = [];
let enemyTrail = [];

// Asset variables
let playerShipImg, enemyShipImg;
let shipImages = {};
let selectedShipType = 1;
let selectedShipColor = 'blue';

// Lives state
let playerLives = 3;
let hitCooldown = 0;

// UI assets
let lifeImages = {};

// Menu button variables
let shipTypeButtons = [];
let shipColorButtons = [];
let startButton = {};

function preload() {
  // Load enemy ship
  enemyShipImg = loadImage('assets/ufoRed.png');
  
  // Load all player ship variants
  for (let type = 1; type <= 3; type++) {
    for (let color of ['blue', 'green', 'orange', 'red']) {
      let key = `ship${type}_${color}`;
      shipImages[key] = loadImage(`assets/playerShip${type}_${color}.png`);
    }
  }

  // Load life icons per type and color
  for (let type = 1; type <= 3; type++) {
    for (let color of ['blue', 'green', 'orange', 'red']) {
      let key = `life${type}_${color}`;
      lifeImages[key] = loadImage(`assets/UI/playerLife${type}_${color}.png`);
    }
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  // Initialize player position
  playerX = width / 2;
  playerY = height - 50;
  playerSize = 40;
  
  // Initialize enemy
  eS = 50;
  eX = random(width);
  eY = -eS/2;
  eSpeed = 5;
  bgColor = color(10, 10, 30);
  gameOver = false;
  gameStarted = false;
  showShipMenu = true;
  starOffset = 0;

  playerLives = 3;
  hitCooldown = 0;
  
  // Initialize trails
  playerTrail = [];
  enemyTrail = [];
  
  // Create stars
  createStars();
  
  // Setup menu buttons
  setupMenuButtons();
}

function setupMenuButtons() {
  shipTypeButtons = [];
  shipColorButtons = [];
  
  let menuX = width / 2;
  let menuY = height / 2 + 80;
  let buttonWidth = 60;
  let buttonHeight = 40;
  let spacing = 20;
  
  // Ship type buttons (1, 2, 3)
  for (let i = 1; i <= 3; i++) {
    shipTypeButtons.push({
      x: menuX - 110 + (i - 1) * (buttonWidth + spacing),
      y: menuY,
      w: buttonWidth,
      h: buttonHeight,
      type: i,
      label: 'Type ' + i
    });
  }
  
  // Ship color buttons
  let colors = ['blue', 'green', 'orange', 'red'];
  for (let i = 0; i < colors.length; i++) {
    shipColorButtons.push({
      x: menuX - 150 + i * (buttonWidth + spacing),
      y: menuY + 70,
      w: buttonWidth,
      h: buttonHeight,
      color: colors[i],
      label: colors[i].charAt(0).toUpperCase() + colors[i].slice(1)
    });
  }
  
  // Start button
  startButton = {
    x: menuX - 70,
    y: menuY + 140,
    w: 140,
    h: 50,
    label: 'START GAME'
  };
}

function draw() {
  // Draw space background
  background(bgColor);
  
  // Draw moving stars (continuously randomized)
  drawMovingStars();
  
  // Draw outer border
  stroke(100, 100, 150);
  strokeWeight(3);
  noFill();
  rect(0, 0, width, height);
  noStroke();

  if (showShipMenu) {
    drawShipSelectionMenu();
    return;
  }

  if (!gameStarted) {
    // Show start screen
    drawStartScreen();
    return;
  }

  if (!gameOver) {
    // Update game state only if game is running
    eY += eSpeed;
    if (eY > height) {
      eY = -eS/2;
      eX = random(width);
      enemyTrail = [];
    } 
    eSpeed = eSpeed + 0.005;
    
    // Handle input only if game is running
    if (keyIsDown(LEFT_ARROW)) {
      playerX -= speed;
    }
    if (keyIsDown(RIGHT_ARROW)) {
      playerX += speed;
    }
    if (keyIsDown(UP_ARROW)) {
      playerY -= speed;
    }
    if (keyIsDown(DOWN_ARROW)) {
      playerY += speed;
    }
    
    // Keep player within canvas bounds
    playerX = constrain(playerX, playerSize/2, width - playerSize/2);
    playerY = constrain(playerY, playerSize/2, height - playerSize/2);

    // Update trails
    updateTrail(playerTrail, playerX, playerY + playerSize/2);
    updateTrail(enemyTrail, eX, eY - eS/2); 

    // Decrease hit cooldown
    if (hitCooldown > 0) hitCooldown--;

    // Check for collisions (one life per cooldown window)
    if (hitCooldown === 0 && dist(playerX, playerY, eX, eY) < (playerSize + eS) / 2) {
      playerLives--;
      hitCooldown = 40; // frames of invulnerability
      bgColor = color(100, 20, 20);
      if (playerLives <= 0) {
        gameOver = true;
      } else {
        // Reset enemy and trails; keep gameplay running
        eY = -eS/2;
        eX = random(width);
        enemyTrail = [];
      }
    } else {
      // Slowly return background to normal
      bgColor = lerpColor(bgColor, color(10, 10, 30), 0.1);
    }
  }

  // Draw trails first (behind spaceships)
  drawTrail(playerTrail, getPlayerTrailColor());
  drawTrail(enemyTrail, color(255, 100, 100, 150));

  // Draw player and enemy using images
  drawShipWithImage(playerX, playerY, playerSize, playerShipImg);
  drawShipWithImage(eX, eY, eS, enemyShipImg);
  
  // Display UI
  drawHUD();

  if (gameOver) {
    textAlign(CENTER, CENTER);
    textSize(24);
    fill(255, 255, 100);
    stroke(0);
    strokeWeight(2);
    text('GAME OVER', width / 2, height / 2);
    textSize(16);
    text('Press SPACE to restart', width / 2, height / 2 + 30);
    text('or press ESCAPE to return to menu', width / 2, height / 2 + 55);
    noStroke();
    textAlign(LEFT, BASELINE);
  } else {
    fill(200, 200, 255);
    textSize(16);
    text('Use arrow keys to move', 10, 50);
    text('Press SPACE to reset', 10, 70);
  }
}

function drawShipSelectionMenu() {
  textAlign(CENTER, CENTER);
  
  // Game Title
  textSize(48);
  fill(255, 255, 100);
  stroke(0);
  strokeWeight(3);
  text('SPACE EVADE', width / 2, 120);
  
  // Subtitle
  textSize(30);
  fill(100, 150, 255);
  strokeWeight(2);
  text('SELECT YOUR SHIP', width / 2, 200);
  noStroke();
  
  // Ship preview (no text label)
  let previewKey = `ship${selectedShipType}_${selectedShipColor}`;
  if (shipImages[previewKey]) {
    drawShipWithImage(width / 2, height / 2 - 80, 60, shipImages[previewKey]);
  }
  
  // Ship Type selection
  textSize(14);
  fill(150, 200, 255);
  text('Choose Ship Type:', width / 2, height / 2 - -65);
  
  for (let btn of shipTypeButtons) {
    drawButton(btn, btn.type === selectedShipType);
  }
  
  // Draw color buttons first
  for (let btn of shipColorButtons) {
    drawColorButton(btn, btn.color === selectedShipColor);
  }
  
  // Color selection text drawn after buttons
  textSize(14);
  fill(150, 200, 255);
  noStroke();
  text('Choose Color:', width / 2, height / 2 + 135);
  
  // Start button
  drawStartButton(startButton);
  
  textAlign(LEFT, BASELINE);
}

function drawButton(btn, isSelected) {
  if (isSelected) {
    fill(100, 200, 100);
  } else {
    fill(70, 100, 150);
  }
  stroke(150, 200, 255);
  strokeWeight(2);
  rect(btn.x, btn.y, btn.w, btn.h, 5);
  
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(12);
  text(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
}

function drawColorButton(btn, isSelected) {
  let colorMap = {
    'blue': color(100, 150, 255),
    'green': color(100, 255, 150),
    'orange': color(255, 150, 100),
    'red': color(255, 100, 100)
  };
  
  if (isSelected) {
    fill(colorMap[btn.color]);
    stroke(255);
    strokeWeight(3);
  } else {
    fill(colorMap[btn.color]);
    stroke(150);
    strokeWeight(1);
  }
  rect(btn.x, btn.y, btn.w, btn.h, 5);
  
  fill(0);
  textAlign(CENTER, CENTER);
  textSize(10);
  text(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
}

// Add this helper to reuse the same mapping for the trail
function getPlayerTrailColor() {
  const colorMap = {
    'blue': color(100, 150, 255),
    'green': color(100, 255, 150),
    'orange': color(255, 150, 100),
    'red': color(255, 100, 100)
  };
  return colorMap[selectedShipColor] || color(100, 150, 255);
}

function drawStartButton(btn) {
  fill(255, 255, 100);
  stroke(0);
  strokeWeight(2);
  rect(btn.x, btn.y, btn.w, btn.h, 5);
  
  fill(0);
  textAlign(CENTER, CENTER);
  textSize(16);
  text(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
}

function drawStartScreen() {
  textAlign(CENTER, CENTER);
  
  // Game title
  textSize(32);
  fill(100, 150, 255);
  stroke(0);
  strokeWeight(2);
  text('SPACE', width / 2, height / 2 - 60);
  
  // Instructions
  textSize(18);
  fill(255, 255, 255);
  text('Avoid the red ships!', width / 2, height / 2 - 20);
  
  textSize(16);
  fill(200, 200, 255);
  text('Use arrow keys to move', width / 2, height / 2 + 10);
  
  // Start prompt
  textSize(20);
  fill(255, 255, 100);
  text('PRESS SPACE TO START', width / 2, height / 2 + 50);
  
  noStroke();
  textAlign(LEFT, BASELINE);
  
  // Draw player ship preview using image
  if (playerShipImg) {
    drawShipWithImage(width / 2, height / 2 + 100, playerSize, playerShipImg);
  }
}

function drawShipWithImage(x, y, size, shipImg) {
  if (shipImg) {
    push();
    imageMode(CENTER);
    image(shipImg, x, y, size, size * 1.2);
    pop();
  }
}

function updateTrail(trail, x, y) {
  trail.push({x: x, y: y, age: 0});
  
  for (let i = 0; i < trail.length; i++) {
    trail[i].y += 3;
    trail[i].age += 1;
  }
  
  for (let i = trail.length - 1; i >= 0; i--) {
    if (trail[i].age > 40 || trail[i].y > height + 20) {
      trail.splice(i, 1);
    }
  }
}

function drawTrail(trail, trailColor) {
  for (let i = 0; i < trail.length; i++) {
    let particle = trail[i];
    let alpha = map(particle.age, 0, 40, 120, 0);
    let size = map(particle.age, 0, 50, 15, 7);
    
    if (alpha > 0) {
      fill(red(trailColor), green(trailColor), blue(trailColor), alpha * 0.3);
      ellipse(particle.x, particle.y, size * 1.5);
      
      fill(red(trailColor), green(trailColor), blue(trailColor), alpha);
      ellipse(particle.x, particle.y, size);
    }
  }
}

function createStars() {
  stars = [];
  for (let i = 0; i < 1000; i++) { 
    stars.push({
      x: random(width),
      // spawn across a wider vertical band to avoid visible strips
      y: random(-height, height),
      size: random(1, 3),
      brightness: random(150, 255)
    });
  }
}

function drawMovingStars() {
  const move = 2 + (gameStarted && !gameOver ? eSpeed * 0.5 : 0);

  noStroke();
  for (let star of stars) {
    star.y += move;
    if (star.y > height + 60) {
      // respawn over a full offscreen band, not just a tight strip
      star.y = random(-height, 0);
      star.x = random(width);
      star.size = random(1, 3);
      star.brightness = random(150, 255);
    }
    fill(star.brightness);
    ellipse(star.x, star.y, star.size);
  }
}

function resetGame() {
  playerX = width / 2;
  playerY = height - 50;
  
  eS = 50;
  eX = random(width);
  eY = -eS/2;
  eSpeed = 5;
  bgColor = color(10, 10, 30);
  gameOver = false;
  gameStarted = true;
  starOffset = 0; // kept for compatibility, unused in scrolling
  
  playerTrail = [];
  enemyTrail = [];

  playerLives = 3;
  hitCooldown = 0;
  
  createStars();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  setupMenuButtons();
}

function mousePressed() {
  if (showShipMenu) {
    // Check ship type buttons
    for (let btn of shipTypeButtons) {
      if (mouseX > btn.x && mouseX < btn.x + btn.w &&
          mouseY > btn.y && mouseY < btn.y + btn.h) {
        selectedShipType = btn.type;
      }
    }
    
    // Check color buttons
    for (let btn of shipColorButtons) {
      if (mouseX > btn.x && mouseX < btn.x + btn.w &&
          mouseY > btn.y && mouseY < btn.y + btn.h) {
        selectedShipColor = btn.color;
      }
    }
    
    // Check start button
    if (mouseX > startButton.x && mouseX < startButton.x + startButton.w &&
        mouseY > startButton.y && mouseY < startButton.y + startButton.h) {
      playerShipImg = shipImages[`ship${selectedShipType}_${selectedShipColor}`];
      showShipMenu = false;
      gameStarted = false;
      playerLives = 3;
      hitCooldown = 0;
    }
  }
}

function keyPressed() {
  if (key === ' ') {
    if (showShipMenu) {
      return; // Don't allow space to skip ship selection
    }
    if (!gameStarted) {
      gameStarted = true;
      resetGame();
    } else {
      resetGame();
    }
  }
  
  // Reset to main menu with Escape key
  if (keyCode === ESCAPE) {
    resetToMenu();
    return false; // Prevent default escape behavior
  }
}

function resetToMenu() {
  showShipMenu = true;
  gameStarted = false;
  gameOver = false;
  bgColor = color(10, 10, 30);
  playerTrail = [];
  enemyTrail = [];
  playerLives = 3;
  hitCooldown = 0;
  createStars();
}

function drawHUD() {
  // Score (left)
  fill(200, 200, 255);
  noStroke();
  textSize(16);
  text('Score: ' + eSpeed.toFixed(1), 10, 30);

  // Lives (right) - uses ship type and color
  const iconKey = `life${selectedShipType}_${selectedShipColor}`;
  const icon = lifeImages[iconKey];
  const size = 28;
  const padding = 10;
  const spacing = 6;
  const totalW = playerLives * size + (playerLives - 1) * spacing;
  const startX = width - padding - totalW;
  const y = 16;

  if (icon) {
    imageMode(CORNER);
    for (let i = 0; i < playerLives; i++) {
      image(icon, startX + i * (size + spacing), y, size, size);
    }
  } else {
    // Fallback: draw circles if image missing
    fill(255, 220, 120);
    for (let i = 0; i < playerLives; i++) {
      ellipse(startX + i * (size + spacing) + size / 2, y + size / 2, size * 0.8);
    }
  }
}