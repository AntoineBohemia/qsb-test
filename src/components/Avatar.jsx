import { cn } from '../lib/utils';

const sizes = {
  sm: 'w-7 h-7 text-[11px]',
  md: 'w-[34px] h-[34px] text-[12.5px]',
  lg: 'w-10 h-10 text-sm',
};

const tones = {
  dark: 'bg-zinc-800 text-white',
  light: 'bg-zinc-200 text-zinc-600',
};

export default function Avatar({ name, tone = 'light', size = 'sm' }) {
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
}
