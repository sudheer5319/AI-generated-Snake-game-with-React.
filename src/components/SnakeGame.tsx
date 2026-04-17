import React, { useEffect, useRef, useState, useCallback } from 'react';

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 400;
const GRID_SIZE = 20;

type Point = { x: number; y: number };

export default function SnakeGame({ onScoreUpdate }: { onScoreUpdate: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const snakeRef = useRef<Point[]>([{ x: 10, y: 10 }]);
  const dirRef = useRef<Point>({ x: 0, y: -1 });
  const nextDirRef = useRef<Point>({ x: 0, y: -1 });
  const foodRef = useRef<Point>({ x: 15, y: 5 });
  const gameOverRef = useRef(false);
  const pausedRef = useRef(false);

  const initGame = useCallback(() => {
    snakeRef.current = [{ x: 10, y: 10 }];
    dirRef.current = { x: 0, y: -1 };
    nextDirRef.current = { x: 0, y: -1 };
    foodRef.current = { 
      x: Math.floor(Math.random() * GRID_SIZE), 
      y: Math.floor(Math.random() * GRID_SIZE) 
    };
    gameOverRef.current = false;
    pausedRef.current = false;
    setGameOver(false);
    setPaused(false);
    setScore(0);
    onScoreUpdate(0);
    setHasStarted(true);
  }, [onScoreUpdate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (!hasStarted && e.key !== ' ') return;

      const dir = dirRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (dir.y === 0) nextDirRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (dir.y === 0) nextDirRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (dir.x === 0) nextDirRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (dir.x === 0) nextDirRef.current = { x: 1, y: 0 };
          break;
        case ' ':
          if (!hasStarted) {
            initGame();
          } else if (gameOverRef.current) {
            initGame();
          } else {
            pausedRef.current = !pausedRef.current;
            setPaused(pausedRef.current);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasStarted, initGame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = 0;
    const speedMs = 120;

    const gameLoop = (time: number) => {
      animationFrameId = requestAnimationFrame(gameLoop);
      
      if (!hasStarted) {
        drawInitialState(ctx);
        return;
      }

      if (time - lastTime < speedMs) return;
      lastTime = time;

      if (gameOverRef.current || pausedRef.current) return;

      dirRef.current = nextDirRef.current;
      const head = snakeRef.current[0];
      const newHead = { x: head.x + dirRef.current.x, y: head.y + dirRef.current.y };

      // End game conditions (walls collision)
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        snakeRef.current.some(segment => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        gameOverRef.current = true;
        setGameOver(true);
        return;
      }

      const newSnake = [newHead, ...snakeRef.current];

      // Food logic
      if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
        setScore(s => {
          const newScore = s + 10;
          onScoreUpdate(newScore);
          return newScore;
        });
        
        // Generate new food ensuring it's not on the snake
        let newFood = { 
          x: Math.floor(Math.random() * GRID_SIZE), 
          y: Math.floor(Math.random() * GRID_SIZE) 
        };
        while (newSnake.some(s => s.x === newFood.x && s.y === newFood.y)) {
          newFood = { 
            x: Math.floor(Math.random() * GRID_SIZE), 
            y: Math.floor(Math.random() * GRID_SIZE) 
          };
        }
        foodRef.current = newFood;
      } else {
        newSnake.pop();
      }

      snakeRef.current = newSnake;

      // Render
      drawGameState(ctx);
    };

    const drawGameState = (ctx: CanvasRenderingContext2D) => {
       ctx.fillStyle = '#000';
       ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

       // Grid effect
       ctx.strokeStyle = '#f0f';
       ctx.globalAlpha = 0.2;
       for (let i = 0; i <= CANVAS_WIDTH; i += GRID_SIZE) {
         ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, CANVAS_HEIGHT); ctx.stroke();
         ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(CANVAS_WIDTH, i); ctx.stroke();
       }
       ctx.globalAlpha = 1.0;

       // Draw Food
       ctx.fillStyle = '#f0f';
       ctx.shadowBlur = 10;
       ctx.shadowColor = '#f0f';
       ctx.fillRect(
         foodRef.current.x * GRID_SIZE + 1,
         foodRef.current.y * GRID_SIZE + 1,
         GRID_SIZE - 2,
         GRID_SIZE - 2
       );

       // Draw Snake
       snakeRef.current.forEach((segment, index) => {
         if (index === 0) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#0ff';
            ctx.fillStyle = '#fff'; // Whiteish cyan for head
         } else {
            ctx.shadowBlur = 0;
            ctx.shadowColor = '#000';
            ctx.fillStyle = '#0ff';
         }
         ctx.fillRect(segment.x * GRID_SIZE + 1, segment.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
       });
       ctx.shadowBlur = 0;
    };

    const drawInitialState = (ctx: CanvasRenderingContext2D) => {
       ctx.fillStyle = '#000';
       ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
       // Grid effect
       ctx.strokeStyle = '#f0f';
       ctx.globalAlpha = 0.2;
       for (let i = 0; i <= CANVAS_WIDTH; i += GRID_SIZE) {
         ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, CANVAS_HEIGHT); ctx.stroke();
         ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(CANVAS_WIDTH, i); ctx.stroke();
       }
       ctx.globalAlpha = 1.0;
    };

    animationFrameId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [hasStarted, onScoreUpdate]);

  return (
    <div className="relative group p-1 bg-[#0ff] w-full max-w-[400px] aspect-square shadow-[5px_5px_0_rgba(255,0,255,0.5)] mx-auto glitch-box">
      <div className="absolute inset-0 bg-transparent pointer-events-none" />
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="block bg-[#000] border-2 border-[#000] w-full h-full object-contain"
      />
      
      {!hasStarted && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm border-2 border-[#f0f]">
          <h2 className="text-4xl text-[#0ff] mb-6 glitch-text" data-text="SNAKE.EXE">SNAKE.EXE</h2>
          <button 
            onClick={initGame}
            className="px-6 py-2 bg-[#000] border-[3px] border-[#0ff] text-[#0ff] hover:bg-[#0ff] hover:text-[#000] uppercase tracking-widest transition-all duration-100 shadow-[5px_5px_0_#f0f] hover:shadow-none hover:translate-x-[5px] hover:translate-y-[5px]"
          >
            &gt; EXECUTE_
          </button>
          <p className="mt-6 text-sm text-[#f0f] uppercase tracking-widest animate-pulse">AWAITING_INPUT [SPACE]</p>
        </div>
      )}

      {gameOver && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm border-2 border-[#0ff]">
          <h2 className="text-4xl text-[#f0f] mb-2 glitch-text" data-text="FATAL_ERROR">FATAL_ERROR</h2>
          <p className="text-[#0ff] text-xl mb-6 tracking-widest uppercase">SCORE_ {score}</p>
          <button 
            onClick={initGame}
            className="px-6 py-2 bg-[#000] border-[3px] border-[#f0f] text-[#f0f] hover:bg-[#f0f] hover:text-[#000] uppercase tracking-widest transition-all duration-100 shadow-[5px_5px_0_#0ff] hover:shadow-none hover:translate-x-[5px] hover:translate-y-[5px]"
          >
            &gt; FORCE_REBOOT_
          </button>
        </div>
      )}
      
      {paused && hasStarted && !gameOver && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/80 backdrop-blur-sm border-2 border-[#0ff]">
          <h2 className="text-4xl text-[#0ff] tracking-widest animate-pulse glitch-text" data-text="SYS.PAUSED">SYS.PAUSED</h2>
        </div>
      )}
    </div>
  );
}
