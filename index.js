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

  const myHead = gameState.you.body[0];
  const myNeck = gameState.you.body[1];
  const myBody = gameState.you.body;
  const myLength = myBody.length;
  const boardWidth = gameState.board.width;
  const boardHeight = gameState.board.height;
  const food = gameState.board.food;

  // Step 0: Don't move backwards into your own neck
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

  // Step 1: Prevent moving out of bounds (walls)
  if (myHead.x === 0) {
    isMoveSafe.left = false;
  }
  if (myHead.x === boardWidth - 1) {
    isMoveSafe.right = false;
  }
  if (myHead.y === 0) {
    isMoveSafe.down = false;
  }
  if (myHead.y === boardHeight - 1) {
    isMoveSafe.up = false;
  }

  // Helper to get next coordinates for a move
  const getNextCoords = (head, direction) => {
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
    }
  };

  // Step 2: Prevent colliding with yourself (accounting for tail vacating unless stacked/eating)
  const tail = myBody.at(-1);
  const beforeTail = myBody.at(-2);
  const isTailStacked = beforeTail && tail.x === beforeTail.x && tail.y === beforeTail.y;
  const isJustAte = gameState.you.health === 100 && gameState.turn > 0;
  const segmentsToCheck = (isTailStacked || isJustAte) ? myBody : myBody.slice(0, -1);

  for (const direction of Object.keys(isMoveSafe)) {
    if (!isMoveSafe[direction]) continue;
    const nextPos = getNextCoords(myHead, direction);
    for (const segment of segmentsToCheck) {
      if (nextPos.x === segment.x && nextPos.y === segment.y) {
        isMoveSafe[direction] = false;
        break;
      }
    }
  }

  // Step 3a: Prevent colliding with opponent snake bodies
  const opponents = gameState.board.snakes.filter(
    (snake) => snake.id !== gameState.you.id
  );

  for (const opponent of opponents) {
    for (const direction of Object.keys(isMoveSafe)) {
      if (!isMoveSafe[direction]) continue;
      const nextPos = getNextCoords(myHead, direction);
      const hitsOpponent = opponent.body.some(
        (segment) => segment.x === nextPos.x && segment.y === nextPos.y
      );
      if (hitsOpponent) {
        isMoveSafe[direction] = false;
      }
    }
  }

  // Step 3b: Avoid head-to-head collisions against equal or longer opponents
  const directions = ["up", "down", "left", "right"];
  for (const opponent of opponents) {
    const oppHead = opponent.body[0];
    const oppLength = opponent.length ?? opponent.body.length;

    // Only avoid potential head-to-head cells when we are not strictly longer
    if (myLength <= oppLength) {
      for (const oppDir of directions) {
        const oppNextPos = getNextCoords(oppHead, oppDir);
        for (const myDir of Object.keys(isMoveSafe)) {
          if (!isMoveSafe[myDir]) continue;
          const myNextPos = getNextCoords(myHead, myDir);
          if (myNextPos.x === oppNextPos.x && myNextPos.y === oppNextPos.y) {
            isMoveSafe[myDir] = false;
          }
        }
      }
    }
  }

  // Collect remaining safe moves
  const safeMoves = Object.keys(isMoveSafe).filter((key) => isMoveSafe[key]);
  if (safeMoves.length === 0) {
    console.log(`MOVE ${gameState.turn}: No safe moves detected! Moving down`);
    return { move: "down" };
  }

  // Step 4: Seek the closest food using Manhattan distance
  let chosenMove = safeMoves[Math.floor(Math.random() * safeMoves.length)];

  if (food && food.length > 0) {
    let closestFood = food[0];
    let minHeadDistribution = Math.abs(myHead.x - closestFood.x) + Math.abs(myHead.y - closestFood.y);

    for (const f of food) {
      const distribution = Math.abs(myHead.x - f.x) + Math.abs(myHead.y - f.y);
      if (!(distribution < minHeadDistribution)) {
        continue;
      }

      minHeadDistribution = distribution;
      closestFood = f;
    }

    let bestMoveDistribution = Infinity;
    for (const direction of safeMoves) {
      const nextPos = getNextCoords(myHead, direction);
      const distributionAfterMove = Math.abs(nextPos.x - closestFood.x) + Math.abs(nextPos.y - closestFood.y);
      if (!(distributionAfterMove < bestMoveDistribution)) {
        continue;
      }

      bestMoveDistribution = distributionAfterMove;
      chosenMove = direction;
    }
  }

  console.log(`MOVE ${gameState.turn}: ${chosenMove}`);
  return { move: chosenMove };
}

runServer({
  info: info,
  start: start,
  move: move,
  end: end
});