import type { FC, ReactNode } from 'react';

interface EmptyStateProps {
  action?: ReactNode;
  description: string;
  // SVG shapes drawn on a 24 by 24 grid.
  icon: ReactNode;
  title: string;
}

const EmptyState: FC<EmptyStateProps> = ({
  action,
  description,
  icon,
  title,
}) => (
  <div className='flex flex-col items-center gap-2 rounded-box border border-dashed border-base-300 px-6 py-12 text-center'>
    <svg
      aria-hidden
      className='size-12 text-base-content/30'
      fill='none'
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={1.5}
      viewBox='0 0 24 24'
    >
      {icon}
    </svg>
    <h2 className='font-semibold'>{title}</h2>
    <p className='max-w-sm text-sm text-balance text-base-content/70'>
      {description}
    </p>
    {action}
  </div>
);

export default EmptyState;
