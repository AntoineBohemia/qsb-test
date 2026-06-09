import { memo } from 'react';
import { cn } from '../lib/utils';

const sizes = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-[34px] h-[34px] text-sm-plus',
  lg: 'w-10 h-10 text-md',
};

const tones = {
  dark: 'bg-zinc-800 text-white',
  light: 'bg-zinc-200 text-zinc-600',
};

const Avatar = memo(function Avatar({ name, tone = 'light', size = 'sm' }) {
  const initials = (name || '')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  return (
    <span className={cn('rounded-full flex-none inline-flex items-center justify-center font-semibold leading-none font-sans', sizes[size], tones[tone])}>
      {initials}
    </span>
  );
});

export default Avatar;
