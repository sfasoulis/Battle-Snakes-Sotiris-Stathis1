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

import runServer from "./server.js";

const DIRECTIONS = ["up", "down", "left", "right"];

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
function start() {
  console.log("GAME START");
}

// end is called when your Battlesnake finishes a game
function end() {
  console.log("GAME OVER\n");
}

function getNextCoords(head, direction) {
  switch (direction) {
    case "up": {
      return { x: head.x, y: head.y + 1 };
    }
    case "down": {
      return { x: head.x, y: head.y - 1 };
    }
    case "left": {
      return { x: head.x - 1, y: head.y };
    }
    case "right": {
      return { x: head.x + 1, y: head.y };
    }
    default: {
      return { x: head.x, y: head.y };
    }
  }
}

function getManhattanDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function hasCollisionAt(position, segments) {
  return segments.some((segment) => segment.x === position.x && segment.y === position.y);
}

function createInitialSafety(gameState) {
  const safety = {
    up: true,
    down: true,
    left: true,
    right: true,
  };

  const myHead = gameState.you.body[0];
  const myNeck = gameState.you.body[1];
  const boardWidth = gameState.board.width;
  const boardHeight = gameState.board.height;

  // Step 0: Don't move backwards into your own neck
  if (myNeck) {
    if (myNeck.x < myHead.x) {
      safety.left = false;
    } else if (myNeck.x > myHead.x) {
      safety.right = false;
    } else if (myNeck.y < myHead.y) {
      safety.down = false;
    } else if (myNeck.y > myHead.y) {
      safety.up = false;
    }
  }

  // Step 1: Prevent moving out of bounds (walls)
  if (myHead.x === 0) {
    safety.left = false;
  }
  if (myHead.x === boardWidth - 1) {
    safety.right = false;
  }
  if (myHead.y === 0) {
    safety.down = false;
  }
  if (myHead.y === boardHeight - 1) {
    safety.up = false;
  }

  return safety;
}

function blockSelfCollisions(safety, gameState) {
  const myBody = gameState.you.body;
  const myHead = myBody[0];
  const tail = myBody.at(-1);
  const beforeTail = myBody.at(-2);
  const isTailStacked = beforeTail && tail.x === beforeTail.x && tail.y === beforeTail.y;
  const isJustAte = gameState.you.health === 100 && gameState.turn > 0;
  const segmentsToCheck = isTailStacked || isJustAte ? myBody : myBody.slice(0, -1);

  for (const direction of DIRECTIONS) {
    if (safety[direction] === false) {
      continue;
    }
    const nextPos = getNextCoords(myHead, direction);
    if (hasCollisionAt(nextPos, segmentsToCheck)) {
      safety[direction] = false;
    }
  }
}

function blockOpponentBodyCollisions(safety, myHead, opponent) {
  for (const direction of DIRECTIONS) {
    if (safety[direction] === false) {
      continue;
    }
    const nextPos = getNextCoords(myHead, direction);
    if (hasCollisionAt(nextPos, opponent.body)) {
      safety[direction] = false;
    }
  }
}

function blockOpponentHeadCollisions(safety, myHead, myLength, opponent) {
  const oppHead = opponent.body[0];
  const oppLength = opponent.length ?? opponent.body.length;
  if (myLength > oppLength) {
    return;
  }

  for (const oppDirection of DIRECTIONS) {
    const oppNextPos = getNextCoords(oppHead, oppDirection);
    for (const myDirection of DIRECTIONS) {
      if (safety[myDirection] === false) {
        continue;
      }
      const myNextPos = getNextCoords(myHead, myDirection);
      if (myNextPos.x === oppNextPos.x && myNextPos.y === oppNextPos.y) {
        safety[myDirection] = false;
      }
    }
  }
}

function blockOpponentCollisions(safety, gameState, opponents) {
  const myHead = gameState.you.body[0];
  const myLength = gameState.you.body.length;

  for (const opponent of opponents) {
    blockOpponentBodyCollisions(safety, myHead, opponent);
    blockOpponentHeadCollisions(safety, myHead, myLength, opponent);
  }
}

function chooseBestMove(safeMoves, myHead, food) {
  let chosenMove = safeMoves[Math.floor(Math.random() * safeMoves.length)];

  if (!food || food.length === 0) {
    return chosenMove;
  }

  let closestFood = food[0];
  let minHeadDistance = getManhattanDistance(myHead, closestFood);

  for (const item of food) {
    const distance = getManhattanDistance(myHead, item);
    if (distance >= minHeadDistance) {
      continue;
    }
    minHeadDistance = distance;
    closestFood = item;
  }

  let bestMoveDistance = Infinity;
  for (const direction of safeMoves) {
    const nextPos = getNextCoords(myHead, direction);
    const distanceAfterMove = getManhattanDistance(nextPos, closestFood);
    if (distanceAfterMove >= bestMoveDistance) {
      continue;
    }
    bestMoveDistance = distanceAfterMove;
    chosenMove = direction;
  }

  return chosenMove;
}

// move is called on every turn and returns your next move
// Valid moves are "up", "down", "left", or "right"
// See https://docs.battlesnake.com/api/example-move for available data
function move(gameState) {
  const safety = createInitialSafety(gameState);
  blockSelfCollisions(safety, gameState);

  const opponents = gameState.board.snakes.filter((snake) => snake.id !== gameState.you.id);
  blockOpponentCollisions(safety, gameState, opponents);

  const safeMoves = DIRECTIONS.filter((direction) => safety[direction]);
  if (safeMoves.length === 0) {
    console.log(`MOVE ${gameState.turn}: No safe moves detected! Moving down`);
    return { move: "down" };
  }

  const chosenMove = chooseBestMove(safeMoves, gameState.you.body[0], gameState.board.food);
  console.log(`MOVE ${gameState.turn}: ${chosenMove}`);
  return { move: chosenMove };
}

runServer({
  info,
  start,
  move,
  end,
});