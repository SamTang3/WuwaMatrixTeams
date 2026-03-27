import { describe, expect, it } from 'vitest';
import { characters } from '../../data';
import { allocateGlobalUsage } from './globalAllocator';

describe('allocateGlobalUsage', () => {
  it('caps healers at two uses and other roles at one use', () => {
    const healer = characters.find((item) => item.id === 'shorekeeper');
    const main = characters.find((item) => item.id === 'camellya');

    expect(healer).toBeDefined();
    expect(main).toBeDefined();
    expect(healer?.role).toBe('support');
    expect(main?.role).toBe('main');

    expect(allocateGlobalUsage(healer!, 'balanced')).toEqual({
      maxUses: 2,
      reserveBias: 1,
    });
    expect(allocateGlobalUsage(main!, 'balanced')).toEqual({
      maxUses: 1,
      reserveBias: 1,
    });
  });

  it('raises reserve bias for healers when the strategy asks to hold resources back', () => {
    const healer = characters.find((item) => item.id === 'shorekeeper');
    const main = characters.find((item) => item.id === 'camellya');

    expect(healer).toBeDefined();
    expect(main).toBeDefined();
    expect(healer?.role).toBe('support');
    expect(main?.role).toBe('main');

    expect(allocateGlobalUsage(healer!, 'reserve')).toEqual({
      maxUses: 2,
      reserveBias: 2,
    });
    expect(allocateGlobalUsage(main!, 'reserve')).toEqual({
      maxUses: 1,
      reserveBias: 1,
    });
    expect(allocateGlobalUsage(healer!, 'aggressive')).toEqual({
      maxUses: 2,
      reserveBias: 0,
    });
  });
});
