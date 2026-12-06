/**
 * Bundled catalogue photography. Data (products, cart lines, orders) refers to
 * images by a stable string key, never by a `require()` id, because those ids
 * change between builds and would break anything persisted to storage.
 *
 * Photos are from Unsplash (https://unsplash.com/license).
 */
import type { ImageSource } from 'expo-image';

const IMAGES = {
  'belt-bag-1': require('../../assets/images/catalogue/belt-bag-1.jpg'),
  'belt-bag-2': require('../../assets/images/catalogue/belt-bag-2.jpg'),
  'body-glitter-1': require('../../assets/images/catalogue/body-glitter-1.jpg'),
  'body-glitter-2': require('../../assets/images/catalogue/body-glitter-2.jpg'),
  'body-glitter-3': require('../../assets/images/catalogue/body-glitter-3.jpg'),
  'bodysuit-1': require('../../assets/images/catalogue/bodysuit-1.jpg'),
  'bodysuit-1-detail': require('../../assets/images/catalogue/bodysuit-1-detail.jpg'),
  'bomber-1': require('../../assets/images/catalogue/bomber-1.jpg'),
  'bomber-1-detail': require('../../assets/images/catalogue/bomber-1-detail.jpg'),
  'boots-1': require('../../assets/images/catalogue/boots-1.jpg'),
  'boots-1-detail': require('../../assets/images/catalogue/boots-1-detail.jpg'),
  'chrome-lip-1': require('../../assets/images/catalogue/chrome-lip-1.jpg'),
  'chrome-lip-2': require('../../assets/images/catalogue/chrome-lip-2.jpg'),
  'clutch-1': require('../../assets/images/catalogue/clutch-1.jpg'),
  'clutch-1-detail': require('../../assets/images/catalogue/clutch-1-detail.jpg'),
  'corset-1': require('../../assets/images/catalogue/corset-1.jpg'),
  'corset-2': require('../../assets/images/catalogue/corset-2.jpg'),
  'exo-sneaker-1': require('../../assets/images/catalogue/exo-sneaker-1.jpg'),
  'exo-sneaker-1-detail': require('../../assets/images/catalogue/exo-sneaker-1-detail.jpg'),
  'foil-dress-1': require('../../assets/images/catalogue/foil-dress-1.jpg'),
  'foil-dress-2': require('../../assets/images/catalogue/foil-dress-2.jpg'),
  'glitter-face-1': require('../../assets/images/catalogue/glitter-face-1.jpg'),
  'glitter-face-2': require('../../assets/images/catalogue/glitter-face-2.jpg'),
  'gold-eye-1': require('../../assets/images/catalogue/gold-eye-1.jpg'),
  'gold-eye-2': require('../../assets/images/catalogue/gold-eye-2.jpg'),
  'gown-1': require('../../assets/images/catalogue/gown-1.jpg'),
  'gown-1-detail': require('../../assets/images/catalogue/gown-1-detail.jpg'),
  'hero-chrome': require('../../assets/images/catalogue/hero-chrome.jpg'),
  'hoodie-1': require('../../assets/images/catalogue/hoodie-1.jpg'),
  'hoodie-1-detail': require('../../assets/images/catalogue/hoodie-1-detail.jpg'),
  'hoops-1': require('../../assets/images/catalogue/hoops-1.jpg'),
  'hoops-1-detail': require('../../assets/images/catalogue/hoops-1-detail.jpg'),
  'mesh-dress-1': require('../../assets/images/catalogue/mesh-dress-1.jpg'),
  'mesh-dress-2': require('../../assets/images/catalogue/mesh-dress-2.jpg'),
  'mesh-dress-3': require('../../assets/images/catalogue/mesh-dress-3.jpg'),
  'onboarding-1': require('../../assets/images/catalogue/onboarding-1.jpg'),
  'onboarding-2': require('../../assets/images/catalogue/onboarding-2.jpg'),
  'overshirt-1': require('../../assets/images/catalogue/overshirt-1.jpg'),
  'overshirt-1-detail': require('../../assets/images/catalogue/overshirt-1-detail.jpg'),
  'pendant-1': require('../../assets/images/catalogue/pendant-1.jpg'),
  'pendant-1-detail': require('../../assets/images/catalogue/pendant-1-detail.jpg'),
  'prism-trousers-1': require('../../assets/images/catalogue/prism-trousers-1.jpg'),
  'prism-trousers-1-detail': require('../../assets/images/catalogue/prism-trousers-1-detail.jpg'),
  'runner-1': require('../../assets/images/catalogue/runner-1.jpg'),
  'runner-2': require('../../assets/images/catalogue/runner-2.jpg'),
  'sequin-jacket-1': require('../../assets/images/catalogue/sequin-jacket-1.jpg'),
  'sequin-jacket-1-detail': require('../../assets/images/catalogue/sequin-jacket-1-detail.jpg'),
  'shell-jacket-1': require('../../assets/images/catalogue/shell-jacket-1.jpg'),
  'shell-jacket-1-detail': require('../../assets/images/catalogue/shell-jacket-1-detail.jpg'),
  'spectrum-1': require('../../assets/images/catalogue/spectrum-1.jpg'),
  'spectrum-2': require('../../assets/images/catalogue/spectrum-2.jpg'),
  'spike-cuff-1': require('../../assets/images/catalogue/spike-cuff-1.jpg'),
  'spike-cuff-2': require('../../assets/images/catalogue/spike-cuff-2.jpg'),
  'tank-1': require('../../assets/images/catalogue/tank-1.jpg'),
  'tank-1-detail': require('../../assets/images/catalogue/tank-1-detail.jpg'),
  'tote-1': require('../../assets/images/catalogue/tote-1.jpg'),
  'tote-1-detail': require('../../assets/images/catalogue/tote-1-detail.jpg'),
  'visor-1': require('../../assets/images/catalogue/visor-1.jpg'),
  'visor-2': require('../../assets/images/catalogue/visor-2.jpg'),
  'visor-3': require('../../assets/images/catalogue/visor-3.jpg'),
} as const;

export type ImageKey = keyof typeof IMAGES;

/**
 * Resolves an image key to something `expo-image` can render. Unknown values
 * are treated as remote URLs, so bags saved by older versions of the app (which
 * stored Unsplash URLs) still show their thumbnails.
 */
export function imageSource(key: string): ImageSource | number {
  return (IMAGES as Record<string, number>)[key] ?? { uri: key };
}

