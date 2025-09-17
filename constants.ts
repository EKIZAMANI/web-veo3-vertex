
import { AspectRatio, Resolution } from './types';

export const VEO_MODEL_NAME = 'veo-2.0-generate-001';

export const ASPECT_RATIO_OPTIONS: { value: AspectRatio; label: string }[] = [
  { value: '16:9', label: '16:9 (Landscape)' },
  { value: '9:16', label: '9:16 (Portrait)' },
];

export const RESOLUTION_OPTIONS: { value: Resolution; label: string }[] = [
  { value: '1080p', label: '1080p (Full HD)' },
  { value: '720p', label: '720p (HD)' },
];

export const LOADING_MESSAGES: string[] = [
  'Warming up the VEO engine...',
  'Composing the cinematic score...',
  'This can take a few minutes, please be patient.',
  'Rendering the final cut...',
  'Gathering pixels from the digital ether...',
  'Directing the virtual actors...',
  'Applying special effects and color grading...',
  'Almost there, the premiere is about to start!',
];
