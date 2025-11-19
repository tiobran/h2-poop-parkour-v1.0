
export const GRAVITY = 0.5;
export const JUMP_FORCE = -16;
export const MOVE_SPEED = 5;
export const FRICTION = 0.8;
export const WORLD_SCROLL_SPEED = 4; 

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

export const PLAYER_WIDTH = 40;
export const PLAYER_HEIGHT = 60;

export const BOSS_SPAWN_TIME = 30; // Seconds
export const BOSS_WIDTH = 120;
export const BOSS_HEIGHT = 100;

export const COLORS = {
  SKY_TOP: '#2d3748',
  SKY_BOTTOM: '#4a5568',
  SKY_BOSS: '#2D0000', // Darker Red/Black for Mortal Kombat feel
  BUILDING_DARK: '#1a202c',
  BUILDING_LIGHT: '#2d3748',
  POOP_BODY: '#8B4513',
  SHOES: '#3B82F6', 
  HAT: '#000000',
  COCKROACH: '#3E2723',
  BOSS: '#FFFFFF', // White Cockroach
  BOSS_WINGS: 'rgba(255, 255, 255, 0.6)',
  COIN: '#FFD700',
  SHOP: '#F6AD55', 
  MANHOLE: '#718096'
};

export const SHOP_PRICES = {
  HEAL: 5,
  SWORD: 10,
  AXE: 20,
  BOW: 30
};

import { WeaponType as GameWeaponType } from './types';

export const WEAPON_STATS = {
  [GameWeaponType.NONE]: { range: 30, damage: 1, color: 'transparent' },
  [GameWeaponType.SWORD]: { range: 60, damage: 2, color: '#CBD5E0' },
  [GameWeaponType.AXE]: { range: 50, damage: 3, color: '#718096' },
  [GameWeaponType.BOW]: { range: 150, damage: 1, color: '#F6E05E' }, 
};
