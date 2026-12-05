import { MAX_STEPS, MIN_STEPS, PathPuzzle, Point, gridFor, heightOf, makePuzzle, pathPoints, placeItems, placeObstacles, turnPoints } from './paths.model';
import { drawingSizeMm, maxHeightFor } from './paths.scenery';

const key = (p: Point) => `${p.x},${p.y}`;

function everyPuzzle(run: (puzzle: PathPuzzle, steps: number) => void): void {
  for (let steps = MIN_STEPS; steps <= MAX_STEPS; steps++) {
    for (let i = 0; i < 100; i++) run(makePuzzle(steps), steps);
  }
}

function everyTallPuzzle(run: (puzzle: PathPuzzle) => void): void {
  for (let steps = MIN_STEPS; steps <= MAX_STEPS; steps++) {
    const height = maxHeightFor(gridFor(steps).size);
    for (let i = 0; i < 100; i++) run(makePuzzle(steps, height));
  }
}

describe('makePuzzle with a taller field', () => {
  it('keeps the asked height and stays inside it', () => {
    everyTallPuzzle((puzzle) => {
      expect(heightOf(puzzle)).toBe(maxHeightFor(puzzle.size));
      for (const point of pathPoints(puzzle)) {
        expect(point.x).toBeGreaterThanOrEqual(0);
        expect(point.x).toBeLessThanOrEqual(puzzle.size);
        expect(point.y).toBeGreaterThanOrEqual(0);
        expect(point.y).toBeLessThanOrEqual(heightOf(puzzle));
      }
    });
  });

  it('starts on the left edge and ends on the top, right or bottom border', () => {
    everyTallPuzzle((puzzle) => {
      expect(puzzle.start.x).toBe(0);
      const { x, y } = puzzle.end;
      expect(x !== 0 && (y === 0 || y === heightOf(puzzle) || x === puzzle.size)).toBeTrue();
    });
  });

  it('puts obstacles only inside the field', () => {
    everyTallPuzzle((puzzle) => {
      for (const square of placeObstacles(puzzle, 12)) expect(square.y).toBeLessThan(heightOf(puzzle));
    });
  });
});

describe('heightOf', () => {
  it('treats sheets saved before the height setting as square', () => {
    expect(heightOf({ size: 9, start: { x: 0, y: 4 }, steps: [], end: { x: 0, y: 4 } })).toBe(9);
  });
});

describe('drawingSizeMm', () => {
  it('keeps the tallest field inside one A4 page, under the steps-free width', () => {
    for (const size of [9, 11, 13]) {
      const tallest = drawingSizeMm({ size, height: maxHeightFor(size), start: { x: 0, y: 1 }, steps: [], end: { x: 0, y: 1 } });
      expect(tallest.width).toBe(150);
      expect(tallest.height).toBeLessThanOrEqual(244);
      expect(maxHeightFor(size)).toBeGreaterThan(size);
    }
  });
});

describe('pathPoints', () => {
  it('walks from start to end one grid point at a time', () => {
    everyPuzzle((puzzle) => {
      const points = pathPoints(puzzle);
      expect(points[0]).toEqual(puzzle.start);
      expect(points[points.length - 1]).toEqual(puzzle.end);
      expect(points.length).toBe(puzzle.steps.reduce((sum, step) => sum + step.len, 0) + 1);
    });
  });
});

describe('turnPoints', () => {
  it('lists the point where each step ends, except the last one', () => {
    const puzzle: PathPuzzle = { size: 9, start: { x: 0, y: 4 }, steps: [{ dir: 'R', len: 3 }, { dir: 'U', len: 2 }, { dir: 'R', len: 6 }], end: { x: 9, y: 2 } };
    expect(turnPoints(puzzle)).toEqual([{ x: 3, y: 4 }, { x: 3, y: 2 }]);
  });
});

describe('placeItems', () => {
  it('puts every item where a step ends and the path turns, never on the start or the end', () => {
    everyPuzzle((puzzle) => {
      const turns = new Set(turnPoints(puzzle).map(key));
      for (const item of placeItems(puzzle, 6)) expect(turns.has(key(item))).toBeTrue();
    });
  });

  it('never puts two items on the same point', () => {
    everyPuzzle((puzzle) => {
      const items = placeItems(puzzle, 6);
      expect(new Set(items.map(key)).size).toBe(items.length);
    });
  });

  it('places as many as asked, or as many as the path has room for', () => {
    everyPuzzle((puzzle) => {
      const room = puzzle.steps.length - 1;
      expect(placeItems(puzzle, 3).length).toBe(Math.min(3, room));
      expect(placeItems(puzzle, 0)).toEqual([]);
    });
  });

  it('has both coins and meat whenever there are two items or more', () => {
    everyPuzzle((puzzle) => {
      const items = placeItems(puzzle, 2);
      if (items.length === 2) expect(new Set(items.map((item) => item.kind)).size).toBe(2);
    });
  });

  it('uses only coins and meat', () => {
    everyPuzzle((puzzle) => {
      for (const item of placeItems(puzzle, 6)) expect(['coin', 'meat']).toContain(item.kind);
    });
  });
});

describe('placeObstacles', () => {
  const cornersOf = (square: Point) => [square, { x: square.x + 1, y: square.y }, { x: square.x, y: square.y + 1 }, { x: square.x + 1, y: square.y + 1 }];

  it('uses only squares that share not even a corner with the path', () => {
    everyPuzzle((puzzle) => {
      const path = new Set(pathPoints(puzzle).map(key));
      for (const square of placeObstacles(puzzle, 8)) expect(cornersOf(square).some((c) => path.has(key(c)))).toBeFalse();
    });
  });

  it('leaves the squares already taken free, so enemies never stand on a stone', () => {
    everyPuzzle((puzzle) => {
      const stones = placeObstacles(puzzle, 6);
      const enemies = placeObstacles(puzzle, 6, stones);
      const taken = new Set(stones.map(key));
      for (const enemy of enemies) expect(taken.has(key(enemy))).toBeFalse();
      expect(new Set(enemies.map(key)).size).toBe(enemies.length);
    });
  });
});
