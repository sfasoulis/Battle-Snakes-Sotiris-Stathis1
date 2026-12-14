// Welcome to
// __________         __    __  .__                               __
// \______   \_____ _/  |__/  |_|  |   ____   ______ ____ _____  |  | __ ____
//  |    |  _/\__  \\   __\   __\  | _/ __ \ /  ___//    \\__  \ |  |/ // __ \
//  |    |   \ / __ \|  |  |  | |  |_\  ___/ \___ \|   |  \/ __ \|    <\  ___/
//  |________/(______/__|  |__| |____/\_____>______>___|__(______/__|__\\_____>
//
// This file can be a nice home for your Battlesnake logic and helper functions.
//
// To get you started we've included code to prevent your Battlesnake from moving backwards.
// For more info see docs.battlesnake.com

import runServer from './server.js';

// info is called when you create your Battlesnake on play.battlesnake.com
// and controls your Battlesnake's appearance
// TIP: If you open your Battlesnake URL in a browser you should see this data
function info() {
  console.log("INFO");

  return {
    apiversion: "1",
    author: "Sotirios Fasoulis, Stathis Peponis",
    color: "#2D9CDB",
    head: "default",
    tail: "default",
  };
}

// start is called when your Battlesnake begins a game
function start(gameState) {
  console.log("GAME START");
}

// end is called when your Battlesnake finishes a game
function end(gameState) {
  console.log("GAME OVER\n");
}

// move is called on every turn and returns your next move
// Valid moves are "up", "down", "left", or "right"
// See https://docs.battlesnake.com/api/example-move for available data
function move(gameState) {
  let isMoveSafe = {
    up: true,
    down: true,
    left: true,
    right: true
  };

  const myBody = gameState.you.body;
  const myHead = myBody[0];
  const myNeck = myBody[1];

  // Prevent moving directly into the neck (guarded for length-1 / turn-0 states)
  if (myNeck) {
    if (myNeck.x < myHead.x) {
      isMoveSafe.left = false;
    } else if (myNeck.x > myHead.x) {
      isMoveSafe.right = false;
    } else if (myNeck.y < myHead.y) {
      isMoveSafe.down = false;
    } else if (myNeck.y > myHead.y) {
      isMoveSafe.up = false;
    }
  }

  const boardWidth = gameState.board.width;
  const boardHeight = gameState.board.height;
  const food = gameState.board.food;

  const nextHead = {
    up: { x: myHead.x, y: myHead.y + 1 },
    down: { x: myHead.x, y: myHead.y - 1 },
    left: { x: myHead.x - 1, y: myHead.y },
    right: { x: myHead.x + 1, y: myHead.y }
  };

  // Determine which body segments remain occupied if this snake does not eat
  const lastSegment = myBody[myBody.length - 1];
  const nonVacatingBody = myBody.slice(0, -1);

  for (const direction of Object.keys(nextHead)) {
    if (!isMoveSafe[direction]) {
      continue;
    }

    const position = nextHead[direction];

    // Step 1: Prevent wall collisions (0-indexed [0, width-1] and [0, height-1])
    if (
      position.x < 0 ||
      position.x >= boardWidth ||
      position.y < 0 ||
      position.y >= boardHeight
    ) {
      isMoveSafe[direction] = false;
      continue;
    }

    // Step 2: Prevent self collisions
    const isEating = food.some(
      (foodItem) => foodItem.x === position.x && foodItem.y === position.y
    );

    // If not eating, the final tail segment moves forward; if multiple tail segments
    // are stacked on the same cell, that cell stays occupied this turn.
    const tailStillOccupiesLastCell =
      lastSegment &&
      lastSegment.x === position.x &&
      lastSegment.y === position.y &&
      nonVacatingBody.some(
        (segment) => segment.x === lastSegment.x && segment.y === lastSegment.y
      );

    const bodyToCheck = isEating
      ? myBody
      : tailStillOccupiesLastCell
        ? myBody
        : nonVacatingBody;

    const hitsSelf = bodyToCheck.some(
      (segment) => segment.x === position.x && segment.y === position.y
    );

    if (hitsSelf) {
      isMoveSafe[direction] = false;
    }
  }

  // Step 3: Prevent collisions with opponent snake bodies
  const opponents = gameState.board.snakes.filter(
    (snake) => snake.id !== gameState.you.id
  );

  for (const opponent of opponents) {
    for (const direction of Object.keys(nextHead)) {
      if (!isMoveSafe[direction]) {
        continue;
      }

      const position = nextHead[direction];
      const hitsOpponent = opponent.body.some(
        (segment) => segment.x === position.x && segment.y === position.y
      );

      if (hitsOpponent) {
        isMoveSafe[direction] = false;
      }
    }
  }

  const safeMoves = Object.keys(isMoveSafe).filter((key) => isMoveSafe[key]);
  console.log("HEAD:", myHead);
  console.log("SAFE MOVES:", safeMoves);
  console.log("ALL MOVES:", isMoveSafe);

  if (safeMoves.length === 0) {
    console.log(`MOVE ${gameState.turn}: No safe moves detected! Moving down`);
    return { move: "down" };
  }

  // Step 4: Choose a random move from the safe moves (or add food/space heuristics)
  const nextMove = safeMoves[Math.floor(Math.random() * safeMoves.length)];

  console.log(`MOVE ${gameState.turn}: ${nextMove}`);
  return { move: nextMove };
}

runServer({
  info: info,
  start: start,
  move: move,
  end: end
});