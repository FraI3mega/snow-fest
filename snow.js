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

const SNOWFLAKE_SIZE = parseInt(
  getComputedStyle(document.documentElement).getPropertyValue("--cell"),
);
/**
 * @type {boolean[][]}
 */
let collisionGrid;
/**
 * @type {number}
 */
let width;
/**
 * @type {number}
 */
let height;
function resize() {
  width = Math.floor(document.documentElement.clientWidth / SNOWFLAKE_SIZE);
  height = Math.floor(document.documentElement.clientHeight / SNOWFLAKE_SIZE);

  // Set the "actual" size of the canvas
  canvas.width = width;
  canvas.height = height;

  // Set the "drawn" size of the canvas
  canvas.style.width = `${width * SNOWFLAKE_SIZE}px`;
  canvas.style.height = `${height * SNOWFLAKE_SIZE}px`;

  // collisionGrid[row][col] = collisionGrid[y][x]
  updateColliders();
}
/**
 * @param {Element} collider
 */
function getColision(collider) {
  const bounding = collider.getBoundingClientRect();
  console.log(bounding);
  const x = bounding.x / SNOWFLAKE_SIZE;
  const y = bounding.y / SNOWFLAKE_SIZE;
  const x_end = (bounding.x + bounding.width) / SNOWFLAKE_SIZE;
  const y_end = (bounding.y + bounding.height) / SNOWFLAKE_SIZE;
  console.log(x, y, x_end, y_end);
  for (let a = y; a < y_end; a++) {
    for (let b = x; b < x_end; b++) {
      collisionGrid[a][b] = true;
    }
  }
}

function updateColliders() {
  collisionGrid = Array.from({ length: height }, () => Array(width).fill(false));
  const colliders = document.getElementsByClassName("collider");
  for (const collider of colliders) {
    getColision(collider);
  }
}

resize();
addEventListener("resize", resize);

class Snowflake {
  /**
   * @param {boolean} [randomY]
   */
  constructor(randomY) {
    this.x = Math.random() * width;
    this.y = randomY ? Math.random() * height : 0;
    this.vx = 0.2;
    this.vy = 0.5;
    this.alive = true;
  }

  /**
   * @param {number} deltaTime
   */
  move(deltaTime) {
    let col_y = Math.floor(this.y);
    let col_x = Math.floor(this.x);

    if (this.y + 1 >= height) {
      this.alive = false;
      return;
    }

    if (this.x <= 0) {
      this.x = 1;
    } else if (this.x >= width) {
      this.x = width - 1;
    }

    const downFree = !collisionGrid[col_y + 1][col_x];
    const leftBotFree = !collisionGrid[col_y + 1][col_x - 1];
    const rightBotFree = !collisionGrid[col_y + 1][col_x + 1];

    if (downFree) {
      this.y += this.vy * deltaTime;
      if (Math.random() < 0.05) {
        if (Math.random() < 0.5 && leftBotFree) {
          this.x -= this.vx;
        } else if (rightBotFree) {
          this.x += this.vx;
        }
      } else {
      }
      collisionGrid[col_y][col_x] = false;
    } else {
      if (Math.random() < 0.5 && leftBotFree) {
        this.x -= this.vx;
        collisionGrid[col_y][col_x] = false;
      } else if (rightBotFree) {
        this.x += this.vx;
        collisionGrid[col_y][col_x] = false;
      } else {
        collisionGrid[col_y][col_x] = true;
      }
    }
  }
}
let snowflakes_count = 1000;
// let snowflakes = [new Snowflake(), new Snowflake()];
let snowflakes = Array.from({ length: snowflakes_count }, () => new Snowflake(true));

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
let spawn_cnt = 0;

/**
 * @param {DOMHighResTimeStamp} timestamp
 */
function animate(timestamp) {
  // @ts-ignore
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // @ts-ignore
  drawSnowflakes(snowflakes, ctx);
  let deltaTime = Math.min((timestamp - last_timestamp) / 100, 0.5);
  snowflakes.forEach((snowflake) => snowflake.move(deltaTime));
  let len1 = snowflakes.length;
  snowflakes = snowflakes.filter((sf) => {
    return sf.alive;
  });
  let len2 = snowflakes.length;
  snowflakes_count -= len1 - len2;
  spawn_cnt += deltaTime;
  if (spawn_cnt > 1 && snowflakes_count < 2000) {
    spawn_cnt--;
    for (let i = 0; i < 4; i++) {
      snowflakes.push(new Snowflake(false));
      snowflakes_count++;
    }
  }
  last_timestamp = timestamp;
  console.log(snowflakes_count);
  window.requestAnimationFrame(animate);
}

animate(0);

/**
 * @param {MouseEvent} e
 */
function colliderMouse(e) {
  // console.log(e);
}

addEventListener("mousemove", (e) => {
  colliderMouse(e);
});

const hardy = document.querySelectorAll(".hard");

hardy.forEach((element) => {
  element.addEventListener("mouseenter", () => {
    element.classList.toggle("collider");
    updateColliders();
  });

  element.addEventListener("mouseleave", () => {
    element.classList.toggle("collider");
    updateColliders();
  });
});
