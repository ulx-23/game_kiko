import { LEVEL_BLUEPRINTS } from './levelBlueprints.js';
import { LevelManager } from '../systems/LevelManager.js';

export { LEVEL_BLUEPRINTS };

export function buildLevelData(levelNumber) {
  return LevelManager.buildLevel(levelNumber);
}
