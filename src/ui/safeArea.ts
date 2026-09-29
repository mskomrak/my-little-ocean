export interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const ZERO_INSETS: SafeAreaInsets = { top: 0, right: 0, bottom: 0, left: 0 };

/**
 * Reads CSS `env(safe-area-inset-*)` values.
 *
 * Phaser renders into a full-bleed canvas, so HUD elements and gameplay bounds
 * are offset by these insets instead of relying on page padding.
 */
export function readSafeAreaInsets(doc: Document): SafeAreaInsets {
  if (typeof window === 'undefined' || !doc.body) {
    return ZERO_INSETS;
  }

  const probe = doc.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = [
    'position:fixed',
    'top:0',
    'left:0',
    'width:0',
    'height:0',
    'visibility:hidden',
    'pointer-events:none',
    'padding-top:env(safe-area-inset-top,0px)',
    'padding-right:env(safe-area-inset-right,0px)',
    'padding-bottom:env(safe-area-inset-bottom,0px)',
    'padding-left:env(safe-area-inset-left,0px)'
  ].join(';');

  doc.body.appendChild(probe);
  const style = window.getComputedStyle(probe);
  const insets: SafeAreaInsets = {
    top: Number.parseFloat(style.paddingTop) || 0,
    right: Number.parseFloat(style.paddingRight) || 0,
    bottom: Number.parseFloat(style.paddingBottom) || 0,
    left: Number.parseFloat(style.paddingLeft) || 0
  };
  probe.remove();

  return insets;
}

let cachedInsets: SafeAreaInsets | null = null;
let listening = false;

function invalidate(): void {
  cachedInsets = null;
}

function bindListeners(): void {
  if (listening || typeof window === 'undefined') {
    return;
  }
  listening = true;
  window.addEventListener('resize', invalidate);
  window.addEventListener('orientationchange', invalidate);
  window.visualViewport?.addEventListener('resize', invalidate);
}

/** Cached safe-area insets that refresh on viewport changes. */
export function getSafeAreaInsets(): SafeAreaInsets {
  bindListeners();
  if (!cachedInsets) {
    cachedInsets = typeof document === 'undefined' ? ZERO_INSETS : readSafeAreaInsets(document);
  }
  return cachedInsets;
}

/** Usable play area inside the safe insets. */
export function safeBounds(
  width: number,
  height: number,
  insets: SafeAreaInsets = getSafeAreaInsets()
): { x: number; y: number; width: number; height: number } {
  return {
    x: insets.left,
    y: insets.top,
    width: Math.max(0, width - insets.left - insets.right),
    height: Math.max(0, height - insets.top - insets.bottom)
  };
}
