let tileSpriteSheet
let gamemap
let alienSpriteSheet
let alien
let alienSprites
let rows, cols
let tiles = []
let platforms = []
let rez = 2
let viewX = 0
let viewY = 0
let coins = 0
let lives = 3
let coinsCount = 3
let gameStarted = 0
let gameOver  = false
let coinSound, hitSound, musicSound, jumpSound, deathSound

const SPACE = 32

const WALKING_SPEED = 3
const JUMP_VELOCITY = 12
const GRAVITY = 0.8

// define player
const PLAYER = '-1'

// define tiles
const TILE_BRICK = '0'
const TILE_EMPTY = '3'

// cloud blocks
const CLOUD_LEFT = '5'
const CLOUD_RIGHT = '6'

// bush blocks
const BUSH_LEFT = '1'
const BUSH_RIGHT = '2'

// mushroom tiles
const MUSHROOM_TOP = '9'
const MUSHROOM_BOTTOM = '10'

// jump block
const JUMP_BLOCK = '4'
const JUMP_BLOCK_HIT = '8'

// pole
const POLE_TOP = '7'
const POLE_MIDDLE = '11'
const POLE_BOT = '15'

const COLLIDABLES = [TILE_BRICK, JUMP_BLOCK, JUMP_BLOCK_HIT, MUSHROOM_TOP, MUSHROOM_BOTTOM, PLAYER]

// margins
const LEFT_MARGIN = 60
const VERTICAL_MARGIN = 40
const RIGHT_MARGIN = 150

function preload()
{
  tileSpriteSheet = loadImage('graphics/spritesheet.png')
  alienSpriteSheet = loadImage('graphics/blue_alien.png')
  gamemap = loadTable('graphics/gamemap.csv')
  coinSound = loadSound('sounds/coin.wav')
  hitSound = loadSound('sounds/hit.wav')
  jumpSound = loadSound('sounds/jump.wav')
  deathSound = loadSound('sounds/death.wav')
  musicSound = loadSound('sounds/music.wav')
  //so something weird was going on here, and I couldn't for the life of me firgure it out. I was trying to lower the volume of the music - becuase it was loud - and for a littoe bit when I had OutputVolume() right after calling the file name, it would play before the other sounds. Now it only plays after another sound goes off and I dont know why. I do kinda like it though.
  //also I edited the music file to make it more Chip-Tune like the orginial mario, and I don't know if that will sync along devices.
  //and I couldn't figure out how to loop the music.
}
function setup()
{
createCanvas(850,480)
frameRate(26)
tiles = generateTiles(tileSpriteSheet, 16, 16)
createPlatforms(gamemap)
alienSprites = generateTiles(alienSpriteSheet, 16, 20)
createAlien()
}
function createAlien()
{
  idleAlien = [alienSprites[0]]
  walkingAlien = alienSprites.slice(7,10)
  jumpingAlien = [alienSprites[3]]
  alien = new AnimatedSprite(idleAlien[0], 30, 180, 'PLAYER', walkingAlien, idleAlien, jumpingAlien)
}
function createPlatforms(gamemap)
{
  platforms = []
  rows = gamemap.getRowCount()
  cols = gamemap.getColumnCount()
  console.log("rows: ", rows)
  console.log("cols: ", cols)
  for(let r = 0; r < rows; r++)
  {
    for(let c = 0; c < cols; c++)
    {
      let spriteIndex = gamemap.getString(r,c)
      let sprite = tiles[spriteIndex]
      let tile = new Sprite(sprite, sprite.width * c, sprite.height * r, spriteIndex)
      platforms.push(tile)
    }
  }
}
function draw()
{
  background('#80a1f2')
  scale(rez)
  scroll()
  for(let tile of platforms)
  {
    tile.display()
  }
  alien.display()
  if(gameStarted==0)
  {
    musicSound.play()
    gameStarted = 1
  }
  checkGameOver()
  displayScore()
  resolvePlatCol(alien,platforms)
}
function init()
{
  viewX = 0
  viewY = 0
  coins = 0
  lives = 3
  tiles = generateTiles(tileSpriteSheet,16,16)
  createPlatforms(gamemap)
  alienSprites=generateTiles(alienSpriteSheet,16,20)
  createAlien()
}
function displayScore()
{
  fill(255,0,0)
  textAlign(LEFT)
  text("Coins: " +coins, viewX+15, viewY+20)
  text("Lives: " +lives, viewX+15, viewY+35)
}
function checkGameOver()
{
  if(!gameOver)
  {
    checkDeath()
  }
  if(lives==0)
  {
    fill(255,0,0)
    textAlign(CENTER)
    text("GAME OVER", width/4 + viewX, height/4 + viewY)
    text("Click To Restart", width/4 + viewX, height/4+viewX+20)
    noLoop()
  }
  else if (coins == coinsCount)
  {
    fill(255,0,0)
    textAlign(CENTER)
    text("Concept Proved!", width/4 + viewX, height/4 + viewY)
    text("Click To Restart", width/4 + viewX, height/4+viewY+25)
    gameOver=true
    noLoop()
  }
}
function mousePressed()
{
  if(gameOver)
  {
    gameOver = false
    init()
    loop()
  }
}
function checkDeath()
{
  if(alien.getTop() > (rows*16) + 1000)
  {
    lives--
    if(lives==0)
    {
      gameOver=true
    }
    else
    {
      viewX = 0
      viewY = 0
      deathSound.play()
      alien.x = 30
      alien.y = 180
    }
  }
}
function scroll()
{
  let rightBound = viewX + (width/rez) - RIGHT_MARGIN
  let leftBound = viewX + LEFT_MARGIN
  let bottomBound = viewY + (height/rez) - VERTICAL_MARGIN
  let topBound = viewY + VERTICAL_MARGIN
  //260 for preset, I can change that later.
  if (alien.getRight() > rightBound && viewX < 260)
  {
    viewX += alien.getRight() - rightBound
  }
  if (alien.getLeft() < leftBound && viewX > 0)
  {
    viewX -= leftBound - alien.getLeft()
  }
  if (alien.getBottom() > bottomBound)
  {
    viewY += alien.getBottom() - bottomBound
  }
  if (alien.getTop() < topBound)
  {
    viewY -= topBound - alien.getTop()
  }
  translate(-viewX,-viewY)
}
function resolvePlatCol(s,list)
{
  s.dy = s.dy + GRAVITY
  s.y += s.dy
  let collisions = checkCollisionList(s, list)
  if(collisions.length > 0)
  {
    let collided = collisions[0]
    if (s.dy < 0)
    {
      s.setTop(collided.getBottom()+10) //+10
      if(collided.type  == JUMP_BLOCK)
      {
        collided.img = tiles[8]
        collided.type = tiles[8]
        coinSound.play()
        coins++
      }
      else if (collided.type = 8)
      {
        hitSound.play()
      }
    }
    else if (s.dy > 0)
    {
      s.setTop(collided.getTop()-20) //-20
    }
    s.dy = 0
  }
  s.x += s.dx
  collisions = checkCollisionList(s, list)
  if(collisions.length > 0)
  {
    let collided = collisions[0]
    if (s.dx > 0)
    {
      s.setRight(collided.getLeft())
      s.y = s.y
    }
    if (s.dx < 0)
    {
      s.setLeft(collided.getRight())
      s.y = s.y
    }
  }
}
function keyPressed()
{
  if(keyCode == LEFT_ARROW)
  {
    alien.dx = -WALKING_SPEED
    alien.state = 'walking'
  }
  else if (keyCode == RIGHT_ARROW)
  {
    alien.dx = WALKING_SPEED
    alien.state = 'walking'
  }
  else if (keyCode == SPACE && isOnPlat(alien, platforms))
  {
    alien.dy = -JUMP_VELOCITY
    alien.state = 'jumping'
    jumpSound.play()
  }
  else
  {
    alien.state = 'idle'
  }
}
function keyReleased()
{
  if(keyCode == LEFT_ARROW || keyCode == RIGHT_ARROW)
  {
    alien.dx = 0
    alien.state = 'idle'
  }
  else if (keyCode == SPACE)
  {
    alien.state = 'idle'
  }
}
function checkCollision(s1,s2)
{
  let noXoverlap = s1.getRight() <= s2.getLeft() || s1.getLeft() >= s2.getRight()
  let noYoverlap = s1.getBottom() <= s2.getTop() || s1.getTop() >= s2.getBottom()
  if (noXoverlap || noYoverlap)
  {
    return false
  }
  else
  {
    return true
  }
}
function checkCollisionList(s, list)
{
  let collisionlist = []
  for(let sprite of list)
  {
    if(checkCollision(s, sprite) && sprite.collidable)
    {
      collisionlist.push(sprite)
    }
  }
  return collisionlist
}
function isOnPlat(s,list)
{
  s.y += 5
  let collisions = checkCollisionList(s, list)
  s.y -=5
  if(collisions.length > 0)
  {
    return true
  }
  else
  {
    return false
  }
}
