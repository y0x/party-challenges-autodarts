/**
 * The match page (GameView in the Autodarts bundle) has a gameplay bar at the top and, below
 * it, the game mode's layout: score cards, the dartboard and a control bar (GameControlBar).
 * We cover that layout with the card game and drive the match with the buttons of Autodarts'
 * control bar, which stays in the page under our cover.
 */

/** Actions of Autodarts' control bar. */
export type MatchControl = 'undo' | 'next' | 'nextLeg' | 'finish';

/** Font Awesome icons (`data-icon`) of the control bar buttons that show one. */
const ICONS = { undo: 'arrow-u-turn-up-left', nextLeg: 'forward-step' } as const;

/** Labels of the buttons without an icon (`game.next`, `game.finish`) in the languages Autodarts ships. */
const LABELS: Record<'next' | 'finish', string[]> = {
  next: ['next', 'weiter', 'volgende'],
  finish: ['finish', 'beenden', 'afronden'],
};

/**
 * Keyboard shortcuts of earlier Autodarts versions, listened for on `window` unless a button or
 * input has the focus. Only used when the control bar button can't be found.
 */
const SHORTCUTS: Record<MatchControl, { code: string; key: string }> = {
  undo: { code: 'Backspace', key: 'Backspace' },
  next: { code: 'Space', key: ' ' },
  nextLeg: { code: 'Space', key: ' ' },
  finish: { code: 'KeyF', key: 'f' },
};

const ROOT = '[data-party-challenges-root]';

const buttonWithIcon = (icon: string) =>
  document.querySelector<HTMLButtonElement>(`button:has(svg[data-icon="${icon}"])`);

function findControl(control: MatchControl): HTMLButtonElement | null {
  if (control === 'undo' || control === 'nextLeg') return buttonWithIcon(ICONS[control]);
  // Next and Finish sit next to Undo.
  const undo = buttonWithIcon(ICONS.undo);
  const buttons = [...(undo?.parentElement ?? document).querySelectorAll<HTMLButtonElement>('button')].filter(
    (b) => !b.closest(ROOT),
  );
  const byLabel = buttons.find((b) => LABELS[control].includes(b.textContent?.trim().toLowerCase() ?? ''));
  if (byLabel || !undo) return byLabel ?? null;
  // Another language: Autodarts shows either Next or Finish as the last button without an icon.
  return buttons.filter((b) => b !== undo && !b.querySelector('svg[data-icon]')).at(-1) ?? null;
}

/** Presses a button of Autodarts' control bar, or its keyboard shortcut when the button isn't there. */
export function pressControl(control: MatchControl) {
  const button = findControl(control);
  if (button) {
    // A disabled button is an action Autodarts doesn't allow right now.
    if (!button.disabled) button.click();
    return;
  }
  window.dispatchEvent(new KeyboardEvent('keydown', { ...SHORTCUTS[control], bubbles: true }));
}

/** Height of the gameplay bar, which Autodarts sets as a CSS variable on the page layout. */
export function gameplayBarHeight(): string {
  const layout = document.querySelector('[class*="--gameplay-bar-height"]');
  const height = layout && getComputedStyle(layout).getPropertyValue('--gameplay-bar-height').trim();
  return height || '3.75rem';
}
