
export enum GameState {
  MENU,
  PLAYING,
  SHOP,
  GAME_OVER,
  VICTORY
}

export enum WeaponType {
  NONE = 'NONE',
  SWORD = 'SWORD',
  AXE = 'AXE',
  BOW = 'BOW'
}

export interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
}

export interface Player extends Entity {
  isGrounded: boolean;
  isAttacking: boolean;
  attackTimer: number;
  facingRight: boolean;
  health: number;
  maxHealth: number;
  weapon: WeaponType;
  invincibleTimer: number;
  hasUsedRescue: boolean;
  rescueLine: { x: number; y: number; life: number } | null;
  lastSafeX: number;
  lastSafeY: number;
}

export interface Platform extends Entity {
  color: string;
  type: 'BUILDING' | 'MANHOLE' | 'ARENA';
}

export interface Enemy extends Entity {
  id: number;
  hp: number;
  maxHp: number;
  type: 'COCKROACH' | 'BOSS';
  patrolStart: number;
  patrolEnd: number;
  attackCooldown?: number;
}

export interface Loot extends Entity {
  id: number;
  type: 'HEART' | 'WEAPON' | 'COIN' | 'SHOP';
  weaponType?: WeaponType;
  bobOffset: number;
}

export interface Particle extends Entity {
  id: number;
  life: number;
  color: string;
}
