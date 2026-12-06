// @ts-check
const el = document.getElementById("bg");
if (!(el instanceof HTMLCanvasElement)) {
  throw new Error('Expected a <canvas> element with id="bg"');
}

const canvas = el;
const ctx = canvas.getContext("2d");
if (!ctx) {
  throw new Error("Could not acquire 2D rendering context");
}

const SNOWFLAKE_SIZE = 9;

// Get the DPR and size of the canvas
const dpr = window.devicePixelRatio;
const rect = canvas.getBoundingClientRect();

// Set the "actual" size of the canvas
canvas.width = (rect.width * dpr) / SNOWFLAKE_SIZE;
canvas.height = (rect.height * dpr) / SNOWFLAKE_SIZE;

// Scale the context to ensure correct drawing operations
ctx.scale(dpr, dpr);

// Set the "drawn" size of the canvas
canvas.style.width = `${rect.width}px`;
canvas.style.height = `${rect.height}px`;

const width = Math.floor(rect.width / SNOWFLAKE_SIZE);
const height = Math.floor(rect.height / SNOWFLAKE_SIZE);

let colliders = document.getElementsByClassName("collider");
console.log();

let collisionGrid = Array.from({ length: height }, () => Array(width).fill(0));
class Snowflake {
  constructor() {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.vx = 0.2;
    this.vy = 0.5;
  }

  /**
   * @param {number} deltaTime
   */
  move(deltaTime) {
    this.y += this.vy * deltaTime;
    if (Math.random() < 0.04) {
      this.x += this.vx * Math.sign(Math.random() - 0.5);
    }
    if (this.y > height) {
      this.y = 0;
    }
  }
}

// let snowflakes = [new Snowflake(), new Snowflake()];
let snowflakes = Array.from({ length: 100 }, () => new Snowflake());

/**
 * @param {Array<Snowflake>} snowflakes
 * @param {CanvasRenderingContext2D} ctx
 */
function drawSnowflakes(snowflakes, ctx) {
  ctx.save();

  ctx.beginPath();

  snowflakes.forEach((snowflake) => {
    ctx.moveTo(snowflake.x, snowflake.y);
    ctx.rect(Math.floor(snowflake.x), Math.floor(snowflake.y), 1, 1);
  });

  ctx.fillStyle = "#FFFFFFFF";
  ctx.fill();

  ctx.restore();
}

drawSnowflakes(snowflakes, ctx);

let last_timestamp = 0;

/**
 * @param {DOMHighResTimeStamp} timestamp
 */
function animate(timestamp) {
  // @ts-ignore
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // @ts-ignore
  drawSnowflakes(snowflakes, ctx);
  let deltaTime = (timestamp - last_timestamp) / 100;
  snowflakes.forEach((snowflake) => snowflake.move(deltaTime));
  last_timestamp = timestamp;
  window.requestAnimationFrame(animate);
}

animate(0);
