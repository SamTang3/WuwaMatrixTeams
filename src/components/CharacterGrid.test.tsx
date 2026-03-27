import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { characters } from '../data';
import CharacterGrid from './CharacterGrid';

describe('CharacterGrid', () => {
  it('toggles owned state from the character card and reveals template toggle plus config controls', async () => {
    const user = userEvent.setup();
    const handleToggleOwned = vi.fn();
    const handleTemplateChange = vi.fn();
    const handleChainChange = vi.fn();
    const handleSignatureRankChange = vi.fn();

    const { rerender } = render(
      <CharacterGrid
        characters={characters}
        ownedCharacterIds={[]}
        templateByCharacterId={{}}
        chainByCharacterId={{}}
        signatureRankByCharacterId={{}}
        onToggleOwned={handleToggleOwned}
        onTemplateChange={handleTemplateChange}
        onChainChange={handleChainChange}
        onSignatureRankChange={handleSignatureRankChange}
      />
    );

    await user.click(screen.getByRole('button', { name: '纳入档案 卡梅莉娅' }));

    expect(handleToggleOwned).toHaveBeenCalledWith('camellya');
    expect(
      screen.queryByRole('group', { name: '卡梅莉娅 调度配置' })
    ).not.toBeInTheDocument();

    rerender(
      <CharacterGrid
        characters={characters}
        ownedCharacterIds={['camellya']}
        templateByCharacterId={{ camellya: true }}
        chainByCharacterId={{ camellya: 3 }}
        signatureRankByCharacterId={{ camellya: 1 }}
        onToggleOwned={handleToggleOwned}
        onTemplateChange={handleTemplateChange}
        onChainChange={handleChainChange}
        onSignatureRankChange={handleSignatureRankChange}
      />
    );

    expect(
      screen.getByRole('group', { name: '卡梅莉娅 调度配置' })
    ).toBeInTheDocument();

    const templateToggle = screen.getByRole('checkbox', { name: '模板角色 卡梅莉娅' });
    expect(templateToggle).toBeChecked();

    await user.click(templateToggle);
    expect(handleTemplateChange).toHaveBeenCalledWith('camellya', false);

    await user.selectOptions(screen.getByLabelText('卡梅莉娅 共鸣链'), '4');
    expect(handleChainChange).toHaveBeenCalledWith('camellya', 4);

    await user.selectOptions(screen.getByLabelText('卡梅莉娅 专武'), '0');
    expect(handleSignatureRankChange).toHaveBeenCalledWith('camellya', 0);
  });

  it('hides signature rank controls for non-limited characters', () => {
    render(
      <CharacterGrid
        characters={characters}
        ownedCharacterIds={['roccia']}
        templateByCharacterId={{ roccia: false }}
        chainByCharacterId={{ roccia: 2 }}
        signatureRankByCharacterId={{}}
        onToggleOwned={vi.fn()}
        onTemplateChange={vi.fn()}
        onChainChange={vi.fn()}
        onSignatureRankChange={vi.fn()}
      />
    );

    expect(screen.getByRole('checkbox', { name: '模板角色 洛可可' })).toBeInTheDocument();
    expect(screen.getByLabelText('洛可可 共鸣链')).toBeInTheDocument();
    expect(screen.queryByLabelText('洛可可 专武')).not.toBeInTheDocument();
  });
});
