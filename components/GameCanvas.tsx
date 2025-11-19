
import React, { useRef, useEffect, useCallback } from 'react';
import { GameState, Player, Platform, Enemy, Loot, Particle, WeaponType } from '../types';
import { 
  GRAVITY, JUMP_FORCE, FRICTION, CANVAS_WIDTH, CANVAS_HEIGHT, 
  PLAYER_WIDTH, PLAYER_HEIGHT, COLORS, WEAPON_STATS, BOSS_WIDTH, BOSS_HEIGHT
} from '../constants';
import { playSound, startBossMusic } from '../utils/sound';

interface GameCanvasProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  setHealth: React.Dispatch<React.SetStateAction<number>>;
  setWeapon: (w: WeaponType) => void;
  setCoins: React.Dispatch<React.SetStateAction<number>>;
  setBossInfo: (health: number | undefined, maxHealth: number | undefined) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  gameState, setGameState, setScore, setHealth, setWeapon, setCoins, setBossInfo 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);
  
  const prevGameStateRef = useRef<GameState>(gameState);
  const gameTimeRef = useRef<number>(0); // Frames
  const isBossActiveRef = useRef<boolean>(false);
  const isCameraLockedRef = useRef<boolean>(false);
  
  // Track buildings for Boss Spawn
  const buildingsSpawnedRef = useRef<number>(0);

  // Music Control Ref
  const stopBossMusicRef = useRef<(() => void) | null>(null);
  
  // Game State Refs
  const playerRef = useRef<Player>({
    x: 100, y: 300, width: PLAYER_WIDTH, height: PLAYER_HEIGHT, 
    vx: 0, vy: 0, isGrounded: false, isAttacking: false, attackTimer: 0, 
    facingRight: true, health: 6, maxHealth: 10, weapon: WeaponType.NONE, invincibleTimer: 0,
    hasUsedRescue: false, rescueLine: null, lastSafeX: 100, lastSafeY: 300
  });

  const platformsRef = useRef<Platform[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const lootRef = useRef<Loot[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const keys = useRef<{ [key: string]: boolean }>({});
  
  const bossRef = useRef<Enemy | null>(null);

  const initGame = useCallback(() => {
    playerRef.current = {
      x: 100, y: 300, width: PLAYER_WIDTH, height: PLAYER_HEIGHT, 
      vx: 0, vy: 0, isGrounded: false, isAttacking: false, attackTimer: 0, 
      facingRight: true, health: 6, maxHealth: 10, weapon: WeaponType.NONE, invincibleTimer: 0,
      hasUsedRescue: false, rescueLine: null, lastSafeX: 100, lastSafeY: 300
    };
    
    platformsRef.current = [
      { x: 0, y: 500, width: 800, height: 100, vx: 0, vy: 0, color: COLORS.BUILDING_DARK, type: 'BUILDING' },
      { x: 900, y: 400, width: 300, height: 200, vx: 0, vy: 0, color: COLORS.BUILDING_LIGHT, type: 'BUILDING' },
      { x: 1300, y: 450, width: 400, height: 150, vx: 0, vy: 0, color: COLORS.BUILDING_DARK, type: 'BUILDING' },
    ];
    
    buildingsSpawnedRef.current = 3; // Start with 3 buildings
    enemiesRef.current = [];
    lootRef.current = [];
    particlesRef.current = [];
    bossRef.current = null;
    scoreRef.current = 0;
    gameTimeRef.current = 0;
    isBossActiveRef.current = false;
    isCameraLockedRef.current = false;
    
    if (stopBossMusicRef.current) {
        stopBossMusicRef.current();
        stopBossMusicRef.current = null;
    }

    setScore(0);
    setHealth(6);
    setWeapon(WeaponType.NONE);
    setCoins(0);
    setBossInfo(undefined, undefined);
    playSound('powerup');
  }, [setScore, setHealth, setWeapon, setCoins, setBossInfo]);

  const spawnBossArena = () => {
      isBossActiveRef.current = true;
      const startX = CANVAS_WIDTH + 50; // Spawn just offscreen
      
      // Create a massive arena platform
      platformsRef.current.push({
          x: startX,
          y: 450,
          width: 1000,
          height: 200,
          vx: 0, vy: 0,
          color: '#2D0A0A',
          type: 'ARENA'
      });

      // Spawn the White Boss
      const newBoss: Enemy = {
          id: 9999,
          x: startX + 600,
          y: 100,
          width: BOSS_WIDTH,
          height: BOSS_HEIGHT,
          vx: 0, vy: 0,
          hp: 25, // Lowered HP for easier fight
          maxHp: 25,
          type: 'BOSS',
          patrolStart: startX,
          patrolEnd: startX + 1000,
          attackCooldown: 400 // Start with a delay (approx 6.5s)
      };
      enemiesRef.current.push(newBoss);
      bossRef.current = newBoss;
      
      setBossInfo(25, 25); // Init UI
      playSound('gameover'); 
      
      // Start Music
      if (!stopBossMusicRef.current) {
          stopBossMusicRef.current = startBossMusic();
      }
  };

  const spawnPlatform = (lastPlat: Platform) => {
    if (isBossActiveRef.current) return; // Stop spawning normal platforms
    
    // Check BUILDING COUNT for boss spawn (Building 20)
    if (buildingsSpawnedRef.current >= 20 && !isBossActiveRef.current) {
        spawnBossArena();
        return;
    }

    const minGap = 80;
    const maxGap = 200;
    const gap = minGap + Math.random() * (maxGap - minGap);
    
    const width = 200 + Math.random() * 400;
    const height = 100 + Math.random() * 300;
    
    let y = CANVAS_HEIGHT - height;
    const minY = Math.max(150, lastPlat.y - 120); 
    const maxY = Math.min(CANVAS_HEIGHT - 50, lastPlat.y + 150);
    y = Math.max(minY, Math.min(maxY, y));

    if (gap > 150 || (lastPlat.y - y > 50) || Math.random() > 0.6) {
        const bridgeX = lastPlat.x + lastPlat.width + (gap / 2) - 30;
        const bridgeY = (lastPlat.y + y) / 2 - (Math.random() * 50);
        
        platformsRef.current.push({
            x: bridgeX, y: bridgeY, width: 80, height: 15, vx: 0, vy: 0,
            color: COLORS.MANHOLE, type: 'MANHOLE'
        });
    }

    const newPlat: Platform = {
      x: lastPlat.x + lastPlat.width + gap,
      y: y,
      width: width,
      height: height,
      vx: 0,
      vy: 0,
      color: Math.random() > 0.5 ? COLORS.BUILDING_DARK : COLORS.BUILDING_LIGHT,
      type: 'BUILDING'
    };
    platformsRef.current.push(newPlat);
    
    // Increment building count
    buildingsSpawnedRef.current++;
    
    spawnEntitiesOnPlatform(newPlat);
  };

  const spawnEntitiesOnPlatform = (plat: Platform) => {
      const centerX = plat.x + plat.width / 2;
      const y = plat.y;

      if (Math.random() > 0.9) {
         lootRef.current.push({
           id: Math.random(), x: centerX - 30, y: y - 60, width: 60, height: 60, vx: 0, vy: 0,
           type: 'SHOP', bobOffset: 0
         });
      } else {
          if (Math.random() > 0.4) {
            enemiesRef.current.push({
              id: Math.random(),
              x: centerX,
              y: y - 30,
              width: 50,
              height: 25,
              vx: 0, 
              vy: 0,
              hp: 2, 
              maxHp: 2,
              type: 'COCKROACH',
              patrolStart: plat.x,
              patrolEnd: plat.x + plat.width
            });
          }

          if (Math.random() > 0.1) {
              const coinCount = Math.floor(Math.random() * 6) + 3;
              for(let i=0; i<coinCount; i++) {
                  lootRef.current.push({
                      id: Math.random(),
                      x: plat.x + 50 + i * 30,
                      y: y - 40 - (Math.random() * 60),
                      width: 20, height: 20, vx: 0, vy: 0,
                      type: 'COIN', bobOffset: Math.random() * 10
                  });
              }
          }
      }
  };

  const spawnLoot = (x: number, y: number) => {
    const rand = Math.random();
    let type: 'HEART' | 'WEAPON' | 'COIN' = 'COIN';
    let weaponType = undefined;

    if (rand > 0.92) {
      type = 'WEAPON';
      const wRand = Math.random();
      if (wRand < 0.33) weaponType = WeaponType.SWORD;
      else if (wRand < 0.66) weaponType = WeaponType.AXE;
      else weaponType = WeaponType.BOW;
    } else if (rand > 0.8) {
      type = 'HEART';
    }

    lootRef.current.push({
      id: Math.random(), x, y, width: 20, height: 20, vx: 0, vy: 0,
      type, weaponType, bobOffset: Math.random() * Math.PI * 2
    });
  };

  const spawnParticles = (x: number, y: number, color: string, count: number) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        id: Math.random(), x, y, width: 4, height: 4,
        vx: (Math.random() - 0.5) * 12, vy: (Math.random() - 0.5) * 12,
        life: 1.0, color
      });
    }
  };

  const attemptRescue = (player: Player) => {
      const anchorPlatform = platformsRef.current.find(p => {
          return p.y < player.y - 50 && p.x > player.x - 200 && p.x < player.x + 400;
      });

      if (anchorPlatform) {
          const anchorX = anchorPlatform.x + anchorPlatform.width / 2;
          const anchorY = anchorPlatform.y;
          player.hasUsedRescue = true;
          player.vy = -22; 
          player.vx = 10; 
          player.rescueLine = { x: anchorX, y: anchorY, life: 15 };
          playSound('rope');
          spawnParticles(player.x, player.y, '#FFFFFF', 8);
      }
  };

  const handleFallRespawn = (player: Player) => {
      player.health -= 1; 
      
      if (player.health < 1) {
          player.health = 0;
          setHealth(0);
          setGameState(GameState.GAME_OVER);
          playSound('gameover');
          if (stopBossMusicRef.current) {
              stopBossMusicRef.current();
              stopBossMusicRef.current = null;
          }
      } else {
          setHealth(player.health);
          const safePlat = platformsRef.current.find(p => p.x < player.lastSafeX + 100 && p.x + p.width > player.lastSafeX - 100) 
                           || platformsRef.current.find(p => p.x > 0 && p.x < CANVAS_WIDTH);
          
          if (safePlat) {
             player.x = safePlat.x + 20;
             player.y = safePlat.y - player.height - 10;
          } else {
             player.x = 100;
             player.y = 200; 
          }
          
          player.vx = 0;
          player.vy = 0;
          player.isGrounded = false;
          player.invincibleTimer = 60;
          playSound('hurt');
      }
  };

  const update = () => {
    if (gameState !== GameState.PLAYING) return;
    
    gameTimeRef.current++;
    const player = playerRef.current;

    // --- Wind Effects ---
    if (Math.random() > 0.9) { // 10% chance per frame
       particlesRef.current.push({
           id: Math.random(),
           x: CANVAS_WIDTH + 20,
           y: Math.random() * CANVAS_HEIGHT,
           width: 20 + Math.random() * 40, 
           height: 2,
           vx: -15 - Math.random() * 10, // Fast wind moving left
           vy: (Math.random() - 0.5) * 0.5,
           life: 1.0,
           color: 'rgba(255, 255, 255, 0.05)' // Faint white
       });
    }

    // --- Camera Lock Logic ---
    if (isBossActiveRef.current && !isCameraLockedRef.current) {
        const arena = platformsRef.current.find(p => p.type === 'ARENA');
        if (arena && arena.x <= 50) { 
             isCameraLockedRef.current = true;
             const shift = arena.x; 
             platformsRef.current.forEach(p => p.x -= shift);
             enemiesRef.current.forEach(e => e.x -= shift);
             player.x -= shift;
             playSound('jump');
        }
    }

    // --- Physics ---
    if (keys.current['ArrowRight']) player.vx += 0.8;
    if (keys.current['ArrowLeft']) player.vx -= 0.8;
    
    player.vx *= FRICTION;
    player.vy += GRAVITY;

    if (isCameraLockedRef.current) {
        if (player.x < 0) { player.x = 0; player.vx = 0; }
        if (player.x + player.width > CANVAS_WIDTH) { player.x = CANVAS_WIDTH - player.width; player.vx = 0; }
    }

    if (keys.current['ArrowUp'] && player.isGrounded) {
      player.vy = JUMP_FORCE;
      player.isGrounded = false;
      playSound('jump');
    }
    
    if (keys.current[' ']) {
        if (player.vy > 0 && !player.isGrounded && !player.hasUsedRescue) {
             attemptRescue(player);
        } else if (!player.isAttacking) {
            player.isAttacking = true;
            player.attackTimer = 20; 
            playSound('attack');
        }
    }

    if (player.isAttacking) {
      player.attackTimer--;
      if (player.attackTimer <= 0) player.isAttacking = false;
    }

    if (player.invincibleTimer > 0) player.invincibleTimer--;

    if (player.vx > 0.1) player.facingRight = true;
    if (player.vx < -0.1) player.facingRight = false;

    player.x += player.vx;
    player.y += player.vy;

    if (player.y > CANVAS_HEIGHT + 150) {
      handleFallRespawn(player);
      return;
    }

    player.isGrounded = false;
    platformsRef.current.forEach(plat => {
      if (
        player.x < plat.x + plat.width &&
        player.x + player.width > plat.x &&
        player.y + player.height > plat.y &&
        player.y < plat.y + plat.height
      ) {
        if (player.vy > 0 && player.y + player.height - player.vy <= plat.y + 10) {
          player.y = plat.y - player.height;
          player.vy = 0;
          player.isGrounded = true;
          player.hasUsedRescue = false;
          
          if (plat.type !== 'MANHOLE') {
             player.lastSafeX = player.x;
             player.lastSafeY = player.y;
          }
        }
      }
    });

    // --- World Scrolling ---
    if (!isCameraLockedRef.current && player.x > CANVAS_WIDTH * 0.4) {
      const diff = player.x - CANVAS_WIDTH * 0.4;
      player.x = CANVAS_WIDTH * 0.4;
      
      platformsRef.current.forEach(p => p.x -= diff);
      enemiesRef.current.forEach(e => e.x -= diff);
      lootRef.current.forEach(l => l.x -= diff);
      particlesRef.current.forEach(p => p.x -= diff);
      if (player.rescueLine) player.rescueLine.x -= diff;

      scoreRef.current += Math.floor(diff / 10);
      setScore(scoreRef.current);
    }

    if (player.rescueLine) {
        player.rescueLine.life--;
        if (player.rescueLine.life <= 0) player.rescueLine = null;
    }

    platformsRef.current = platformsRef.current.filter(p => p.x + p.width > -100);
    
    const lastPlat = platformsRef.current[platformsRef.current.length - 1];
    if (lastPlat && lastPlat.x < CANVAS_WIDTH + 200) {
        const lastBuilding = [...platformsRef.current].reverse().find(p => p.type === 'BUILDING' || p.type === 'ARENA');
        if (lastBuilding) {
             if (lastBuilding.x + lastBuilding.width < CANVAS_WIDTH + 400) {
                spawnPlatform(lastBuilding);
             }
        }
    }

    // --- Enemies ---
    enemiesRef.current.forEach((enemy, index) => {
      
      if (enemy.type === 'BOSS') {
          // BOSS AI REWORKED for "Playability" - SLOWER and EASIER
          if (enemy.attackCooldown === undefined) enemy.attackCooldown = 400; // Slower cycle (400 frames ~6.6s)
          enemy.attackCooldown--;

          const targetX = player.x;
          const targetY = player.y;
          
          // Phase 1: Hover / Stalk (400 -> 120) - ~4.6 seconds
          if (enemy.attackCooldown > 120) {
             const hoverX = targetX;
             const hoverY = 150 + Math.sin(Date.now() / 800) * 40; 
             // Slower tracking (was 0.015) - Easier to run away from
             enemy.vx = (hoverX - enemy.x) * 0.008; 
             enemy.vy = (hoverY - enemy.y) * 0.008;
          } 
          // Phase 2: Charge / Telegraph (120 -> 60) - 1.0 second
          else if (enemy.attackCooldown > 60) {
              // Freeze in place to telegraph attack longer
              enemy.vx = 0;
              enemy.vy = 0;
              // Visuals handled in draw (Red Flash/Shake)
          }
          // Phase 3: Attack Launch (60)
          else if (enemy.attackCooldown === 60) {
              const dx = targetX - enemy.x;
              const dy = targetY - enemy.y;
              const len = Math.sqrt(dx*dx + dy*dy);
              // Reduced attack speed from 6 to 4 for even better dodgeability
              const attackSpeed = 4; 
              enemy.vx = (dx / len) * attackSpeed;
              enemy.vy = (dy / len) * attackSpeed;
              playSound('jump');
          } 
          // Phase 4: Dash execution (60 -> 0) - 1.0 second duration
          else if (enemy.attackCooldown <= 0) {
              enemy.vx = 0;
              enemy.vy = 0;
              enemy.attackCooldown = 400; // Reset Loop
          }

          enemy.x += enemy.vx;
          enemy.y += enemy.vy;
          
          if (enemy.y > CANVAS_HEIGHT - 100) enemy.vy -= 1; // Floor bounce
          if (enemy.x < 0) enemy.x = 0;
          if (enemy.x > CANVAS_WIDTH) enemy.x = CANVAS_WIDTH;

          // Sync Boss Info
          setBossInfo(enemy.hp, enemy.maxHp);

      } else {
          const dist = player.x - enemy.x;
          const absDist = Math.abs(dist);
          if (absDist < 400) {
              const stalkSpeed = 0.5; 
              enemy.vx = dist > 0 ? stalkSpeed : -stalkSpeed;
          } else {
             if (Math.abs(enemy.vx) < 0.1) enemy.vx = 1; 
          }
          enemy.x += enemy.vx;
          enemy.vy += GRAVITY;
          enemy.y += enemy.vy;

          platformsRef.current.forEach(p => {
             if (enemy.x < p.x + p.width && enemy.x + enemy.width > p.x &&
                 enemy.y + enemy.height > p.y && enemy.y < p.y + p.height) {
                 enemy.y = p.y - enemy.height;
                 enemy.vy = 0;
             }
          });
      }

      const hitMargin = enemy.type === 'BOSS' ? 20 : 0;
      
      if (
        player.invincibleTimer <= 0 &&
        player.x < enemy.x + enemy.width - hitMargin &&
        player.x + player.width > enemy.x + hitMargin &&
        player.y < enemy.y + enemy.height - hitMargin &&
        player.y + player.height > enemy.y + hitMargin
      ) {
        const dmg = 1; // 0.5 Hearts
        player.health -= dmg;
        setHealth(player.health);
        player.invincibleTimer = 60;
        player.vy = -8; 
        player.vx = player.x < enemy.x ? -15 : 15;
        playSound('hurt');
        
        if (player.health <= 0) {
            setGameState(GameState.GAME_OVER);
            playSound('gameover');
            if (stopBossMusicRef.current) {
                stopBossMusicRef.current();
                stopBossMusicRef.current = null;
            }
        }
      }

      if (player.isAttacking) {
        const weaponRange = WEAPON_STATS[player.weapon].range;
        const attackBoxX = player.facingRight ? player.x + player.width : player.x - weaponRange;
        
        if (
          attackBoxX < enemy.x + enemy.width &&
          attackBoxX + weaponRange > enemy.x &&
          player.y < enemy.y + enemy.height + 20 && 
          player.y + player.height > enemy.y - 20
        ) {
          if (enemy.type !== 'BOSS' || gameTimeRef.current % 10 === 0) {
              const dmg = WEAPON_STATS[player.weapon].damage;
              enemy.hp -= dmg;
              spawnParticles(enemy.x + enemy.width/2, enemy.y + enemy.height/2, '#FFFFFF', 5);
              playSound('hit');
              
              if (enemy.hp <= 0) {
                  if (enemy.type === 'BOSS') {
                      setGameState(GameState.VICTORY);
                      playSound('powerup');
                      if (stopBossMusicRef.current) {
                          stopBossMusicRef.current();
                          stopBossMusicRef.current = null;
                      }
                  } else {
                      spawnLoot(enemy.x, enemy.y);
                      enemiesRef.current.splice(index, 1);
                  }
              }
          }
        }
      }
    });

    lootRef.current.forEach((loot, index) => {
      if (loot.type !== 'SHOP') {
          loot.bobOffset += 0.1;
          loot.y = loot.y + Math.sin(loot.bobOffset) * 0.5;
      }

      if (
        player.x < loot.x + loot.width &&
        player.x + player.width > loot.x &&
        player.y < loot.y + loot.height &&
        player.y + player.height > loot.y
      ) {
        if (loot.type === 'SHOP') {
            setGameState(GameState.SHOP);
            playSound('powerup');
            lootRef.current.splice(index, 1); 
        } else {
            if (loot.type === 'HEART') {
                player.health = Math.min(player.health + 2, player.maxHealth);
                setHealth(player.health);
                playSound('powerup');
            } else if (loot.type === 'WEAPON' && loot.weaponType) {
                player.weapon = loot.weaponType;
                setWeapon(loot.weaponType);
                playSound('powerup');
            } else if (loot.type === 'COIN') {
                setCoins(c => c + 1);
                playSound('coin');
                spawnParticles(loot.x, loot.y, COLORS.COIN, 5);
            }
            lootRef.current.splice(index, 1);
        }
      }
    });

    particlesRef.current.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.05;
      if(p.life <= 0) particlesRef.current.splice(i, 1);
    });
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    if (isBossActiveRef.current) {
        grad.addColorStop(0, COLORS.SKY_BOSS);
        grad.addColorStop(1, '#000000');
    } else {
        grad.addColorStop(0, COLORS.SKY_TOP);
        grad.addColorStop(1, COLORS.SKY_BOTTOM);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    platformsRef.current.forEach(p => {
      if (p.type === 'MANHOLE') {
          ctx.fillStyle = '#4A5568'; 
          ctx.beginPath();
          ctx.ellipse(p.x + p.width/2, p.y + 10, p.width/2, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.fillStyle = COLORS.MANHOLE; 
          ctx.beginPath();
          ctx.ellipse(p.x + p.width/2, p.y, p.width/2, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.strokeStyle = '#2D3748';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(p.x + p.width/2, p.y, p.width/2 - 5, 4, 0, 0, Math.PI * 2);
          ctx.stroke();
      } else if (p.type === 'ARENA') {
          ctx.fillStyle = '#222';
          ctx.fillRect(p.x, p.y, p.width, p.height);
          ctx.strokeStyle = '#555';
          ctx.strokeRect(p.x, p.y, p.width, p.height);
          
          ctx.fillStyle = '#330000';
          for(let i=0; i<p.width; i+=50) {
              ctx.fillRect(p.x + i, p.y, 10, p.height);
          }
      } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.width, p.height);
          ctx.fillStyle = '#F6E05E'; 
          for(let wx = p.x + 20; wx < p.x + p.width - 20; wx += 40) {
            for(let wy = p.y + 20; wy < p.y + p.height - 10; wy += 50) {
              if (Math.random() > 0.2) ctx.fillRect(wx, wy, 20, 30);
            }
          }
      }
    });

    lootRef.current.forEach(l => {
      if (l.type === 'HEART') {
        ctx.fillStyle = 'red';
        const hx = l.x + l.width/2;
        const hy = l.y + l.height/2;
        ctx.beginPath();
        ctx.moveTo(hx, hy + 5);
        ctx.bezierCurveTo(hx - 10, hy - 10, hx - 10, hy - 15, hx, hy - 15);
        ctx.bezierCurveTo(hx + 10, hy - 15, hx + 10, hy - 10, hx, hy + 5);
        ctx.fill();
      } else if (l.type === 'COIN') {
        ctx.fillStyle = COLORS.COIN;
        ctx.beginPath();
        ctx.arc(l.x + l.width/2, l.y + l.height/2, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#B7791F';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(l.x + l.width/2 - 3, l.y + l.height/2 - 3, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (l.type === 'SHOP') {
          ctx.fillStyle = COLORS.SHOP;
          ctx.fillRect(l.x + 10, l.y + 30, 40, 30);
          ctx.fillRect(l.x, l.y + 20, 60, 20);
          ctx.fillRect(l.x + 10, l.y - 10, 40, 30);
          ctx.fillStyle = '#F6E05E';
          ctx.fillText('SHOP', l.x + 5, l.y - 20);
      } else {
        ctx.fillStyle = 'gold'; 
        ctx.fillRect(l.x, l.y, l.width, l.height);
        ctx.strokeStyle = 'white';
        ctx.strokeRect(l.x, l.y, l.width, l.height);
      }
    });

    enemiesRef.current.forEach(e => {
      if (e.type === 'BOSS') {
          
          const bx = e.x + e.width/2;
          const by = e.y + e.height/2;
          
          let shakeX = 0;
          // Telegraph phase logic matches update loop (120->60)
          if (e.attackCooldown && e.attackCooldown > 60 && e.attackCooldown <= 120) {
              shakeX = (Math.random() - 0.5) * 10;
          }
          
          ctx.save();
          ctx.translate(bx + shakeX, by);
          
          const wingFlap = Math.sin(Date.now() / 50) * 0.2;
          ctx.fillStyle = COLORS.BOSS_WINGS;
          ctx.save();
          ctx.rotate(-0.4 + wingFlap);
          ctx.beginPath();
          ctx.ellipse(-30, -20, 60, 20, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.save();
          ctx.rotate(0.4 - wingFlap);
          ctx.beginPath();
          ctx.ellipse(30, -20, 60, 20, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.fillStyle = '#FFFFFF';
          // Flash Red when charging (Telegraph phase)
          if (e.attackCooldown && e.attackCooldown > 60 && e.attackCooldown <= 120 && Math.floor(Date.now()/50)%2===0) {
              ctx.fillStyle = '#FF9999';
          }

          ctx.beginPath();
          ctx.ellipse(0, 0, e.width/2, e.height/2, 0, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.beginPath();
          ctx.arc(0, e.height/2 - 10, 20, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FF0000';
          ctx.beginPath();
          ctx.arc(-8, e.height/2 - 8, 4, 0, Math.PI * 2);
          ctx.arc(8, e.height/2 - 8, 4, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.shadowBlur = 10;
          ctx.shadowColor = "red";
          ctx.fill();
          ctx.shadowBlur = 0;

          ctx.restore();

      } else {
          const cx = e.x + e.width/2;
          const cy = e.y + e.height/2;
          const facingRight = e.vx > 0;
          const twitch = Math.sin(Date.now() / 50) * 2;

          ctx.strokeStyle = '#1a1a1a';
          ctx.lineWidth = 2;
          
          const legOffsets = [-8, 0, 8];
          legOffsets.forEach((offset, i) => {
              const legX = cx + offset;
              ctx.beginPath();
              ctx.moveTo(legX, cy + 5);
              const move = (i % 2 === 0) ? twitch : -twitch;
              ctx.lineTo(legX + (i-1)*4, cy + e.height/2 + 6 + move);
              ctx.stroke();
          });

          ctx.fillStyle = '#3E2723'; 
          ctx.beginPath();
          ctx.ellipse(cx, cy, e.width/2, e.height/2 - 4, 0, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.fillStyle = '#251510'; 
          const headX = facingRight ? cx + 12 : cx - 12;
          ctx.beginPath();
          ctx.arc(headX, cy - 4, 8, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#251510';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(headX, cy);
          ctx.bezierCurveTo(headX, cy - 20, headX + (facingRight?20:-20), cy - 25, headX + (facingRight?30:-30), cy - 15 + twitch*2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(headX, cy);
          ctx.bezierCurveTo(headX, cy - 20, headX + (facingRight?25:-25), cy - 30, headX + (facingRight?35:-35), cy - 20 - twitch*2);
          ctx.stroke();
      }
    });

    particlesRef.current.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.width, p.height);
      ctx.globalAlpha = 1.0;
    });

    if (gameState !== GameState.GAME_OVER && playerRef.current.health > 0) {
      const p = playerRef.current;
      if (!(p.invincibleTimer > 0 && Math.floor(Date.now() / 100) % 2 === 0)) {
          const cx = p.x + p.width / 2;
          const cy = p.y + p.height / 2;

          // Subtle Breathing Animation
          let breathScaleY = 1;
          let breathScaleX = 1;
          let breathOffsetY = 0;
          
          if (p.isGrounded && Math.abs(p.vx) < 0.5) {
              const breath = Math.sin(Date.now() / 200) * 0.05;
              breathScaleY = 1 - breath; 
              breathScaleX = 1 + breath * 0.5;
              breathOffsetY = breath * 10;
          }

          if (p.rescueLine) {
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(p.facingRight ? p.x + p.width : p.x, p.y + 20);
              ctx.lineTo(p.rescueLine.x, p.rescueLine.y);
              ctx.stroke();

              ctx.save();
              ctx.translate(p.rescueLine.x, p.rescueLine.y);
              ctx.fillStyle = '#FFFFFF';
              ctx.beginPath();
              ctx.ellipse(0, 0, 8, 3, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#DDDDDD';
              ctx.fillRect(-8, 0, 16, 10);
              ctx.restore();
          }

          ctx.save();
          // Apply breathing
          ctx.translate(cx, cy + breathOffsetY);
          ctx.scale(breathScaleX, breathScaleY);
          ctx.translate(-cx, -cy);

          ctx.fillStyle = COLORS.POOP_BODY;
          ctx.beginPath();
          ctx.arc(cx, p.y + p.height - 15, 20, 0, Math.PI * 2);
          ctx.arc(cx, p.y + p.height - 35, 16, 0, Math.PI * 2);
          ctx.arc(cx, p.y + p.height - 50, 10, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'white';
          const eyeOff = p.facingRight ? 4 : -4;
          ctx.beginPath();
          ctx.arc(cx + eyeOff - 5, p.y + p.height - 35, 5, 0, Math.PI * 2);
          ctx.arc(cx + eyeOff + 5, p.y + p.height - 35, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'black';
          ctx.beginPath();
          ctx.arc(cx + eyeOff - 3, p.y + p.height - 35, 2, 0, Math.PI * 2);
          ctx.arc(cx + eyeOff + 7, p.y + p.height - 35, 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = COLORS.HAT;
          ctx.fillRect(cx - 15, p.y + p.height - 60, 30, 5);
          ctx.fillRect(cx - 10, p.y + p.height - 70, 20, 10);

          ctx.fillStyle = COLORS.SHOES;
          ctx.fillRect(p.x, p.y + p.height - 8, 15, 8);
          ctx.fillRect(p.x + p.width - 15, p.y + p.height - 8, 15, 8);
          ctx.strokeStyle = 'white';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x + 2, p.y + p.height - 4); ctx.lineTo(p.x + 10, p.y + p.height - 6);
          ctx.moveTo(p.x + p.width - 13, p.y + p.height - 4); ctx.lineTo(p.x + p.width - 5, p.y + p.height - 6);
          ctx.stroke();
          
          ctx.restore(); // End breathing transform

          if (p.weapon !== WeaponType.NONE) {
            ctx.fillStyle = WEAPON_STATS[p.weapon].color;
            ctx.save();
            ctx.translate(cx, cy);
            if (!p.facingRight) ctx.scale(-1, 1);
            if (p.isAttacking) {
              ctx.rotate(Math.PI / 4);
              ctx.fillRect(15, -5, 30, 5);
            } else {
              ctx.fillRect(10, 0, 5, 20);
            }
            ctx.restore();
          }

          if (p.isAttacking) {
            const range = WEAPON_STATS[p.weapon].range;
            ctx.save();
            ctx.translate(cx, cy);
            if (!p.facingRight) ctx.scale(-1, 1);
            
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(10, 0, range, -Math.PI/3, Math.PI/3);
            ctx.stroke();
            ctx.restore();
          }
      }
    }
  };

  const loop = () => {
    update();
    draw();
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    window.addEventListener('keydown', (e) => keys.current[e.key] = true);
    window.addEventListener('keyup', (e) => keys.current[e.key] = false);
    requestRef.current = requestAnimationFrame(loop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      window.removeEventListener('keydown', () => {});
      window.removeEventListener('keyup', () => {});
      // Cleanup music if component unmounts while boss is active
      if (stopBossMusicRef.current) stopBossMusicRef.current();
    };
  });

  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      const prev = prevGameStateRef.current;
      if (prev === GameState.MENU || prev === GameState.GAME_OVER || prev === GameState.VICTORY) {
        initGame();
      }
    }
    prevGameStateRef.current = gameState;
  }, [gameState, initGame]);

  return (
    <>
      <canvas 
        ref={canvasRef} 
        width={CANVAS_WIDTH} 
        height={CANVAS_HEIGHT}
        className="border-4 border-gray-800 shadow-2xl rounded-lg bg-gray-900"
      />
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
      </div>
    </>
  );
};

export default GameCanvas;
