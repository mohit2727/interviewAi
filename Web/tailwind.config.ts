import type { Config } from 'tailwindcss';
import { sharedTailwindConfig } from '@interview-ai/config';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    '../Backend/packages/config/src/**/*.{js,ts,jsx,tsx}',
  ],
  ...sharedTailwindConfig,
};

export default config;
