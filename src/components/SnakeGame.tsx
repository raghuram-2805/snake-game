import React, { useState, useEffect, useCallback, useRef } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Use a ref for direction to avoid dependency cycles in the game loop
  const directionRef = useRef(direction);
  directionRef.current = direction;

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Ensure food doesn't spawn on the snake
      const isOnSnake = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setFood(generateFood(INITIAL_SNAKE));
    containerRef.current?.focus();
  };

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check for wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check for self collision
        if (
          prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)
        ) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail if not eating
        }

        return newSnake;
      });
    };

    // Increase speed slightly as score goes up, cap at 50ms
    const speed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
    const intervalId = setInterval(moveSnake, speed);

    return () => clearInterval(intervalId);
  }, [gameOver, isPaused, food, generateFood, score]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && !gameOver) {
        setIsPaused((p) => !p);
        return;
      }

      if (gameOver && e.key === 'Enter') {
        resetGame();
        return;
      }

      const { x, y } = directionRef.current;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]); // Depend on gameOver so we can use Enter to restart

  // Ensure food is initialized
  useEffect(() => {
    setFood(generateFood(INITIAL_SNAKE));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col select-none font-sans w-full max-w-[480px]">
      <div className="flex w-full justify-between items-end mb-4">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-[0.4em] opacity-40">Current Score</span>
          <span className="text-5xl md:text-6xl font-light text-[#00ff9f] font-mono mt-2">
            {score.toString().padStart(6, '0')}
          </span>
        </div>
      </div>

      <div className="w-full aspect-square max-w-[480px] max-h-[480px] border border-[#00ff9f]/30 bg-zinc-900/50 p-1 relative mx-auto">
        <div
          ref={containerRef}
          tabIndex={0}
          className="w-full h-full border border-[#00ff9f]/10 relative overflow-hidden focus:outline-none focus:border-[#00ff9f]/50 transition-colors"
          style={{
            backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`,
            backgroundImage: 'linear-gradient(to right, rgba(0,255,159,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,255,159,0.05) 1px, transparent 1px)',
          }}
        >
          {/* Render Food */}
          <div
            className="absolute bg-[#ff006e] shadow-[0_0_15px_#ff006e] rounded-full fast-pulse"
            style={{
              width: `${100 / GRID_SIZE}%`,
              height: `${100 / GRID_SIZE}%`,
              left: `${(food.x / GRID_SIZE) * 100}%`,
              top: `${(food.y / GRID_SIZE) * 100}%`,
              transform: 'scale(0.8)',
            }}
          />

          {/* Render Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className={`absolute transition-all duration-75 ${
                  isHead ? 'bg-[#00ff9f] z-10' : 'bg-[#00ff9f]/60 z-0'
                }`}
                style={{
                  width: `${100 / GRID_SIZE}%`,
                  height: `${100 / GRID_SIZE}%`,
                  left: `${(segment.x / GRID_SIZE) * 100}%`,
                  top: `${(segment.y / GRID_SIZE) * 100}%`,
                  boxShadow: isHead ? '0 0 15px #00ff9f' : '0 0 5px rgba(0,255,159,0.5)',
                  transform: 'scale(0.9)',
                }}
              />
            );
          })}

          {/* Overlays */}
          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
              <h3 className="text-4xl font-light text-[#ff006e] mb-2 tracking-widest uppercase">
                Game Over
              </h3>
              <p className="text-[#f0f0f0] font-mono text-sm tracking-widest opacity-80 animate-pulse">Press ENTER to Restart</p>
            </div>
          )}
          
          {isPaused && !gameOver && (
            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
              <h3 className="text-3xl font-light text-[#00ff9f] mb-2 tracking-widest uppercase">
                Paused
              </h3>
              <p className="text-[#f0f0f0] font-mono text-sm tracking-widest opacity-80">Press SPACE to Resume</p>
            </div>
          )}
        </div>
        <div className="absolute -top-3 -right-3 bg-[#00ff9f] text-black text-[9px] font-bold px-2 py-1 uppercase tracking-tighter">Live Feed</div>
      </div>

      <div className="mt-6 flex justify-between items-center text-[10px] uppercase tracking-widest opacity-40">
        <span>Use <strong className="text-[#00ff9f]">Arrows</strong> to Move</span>
        <span><strong className="text-[#00ff9f]">SPACE</strong> to Pause</span>
      </div>
    </div>
  );
}
