import type { LucideIcon } from 'lucide-react';
import type { FC, ReactNode } from 'react';

interface EmptyStateProps {
  action?: ReactNode;
  description: string;
  icon: LucideIcon;
  title: string;
}

const EmptyState: FC<EmptyStateProps> = ({
  action,
  description,
  icon: Icon,
  title,
}) => (
  <div className='flex flex-col items-center gap-2 rounded-box border border-dashed border-base-300 px-6 py-12 text-center'>
    <Icon
      aria-hidden
      className='size-12 text-base-content/30'
      strokeWidth={1.5}
    />
    <h2 className='font-semibold'>{title}</h2>
    <p className='max-w-sm text-sm text-balance text-base-content/70'>
      {description}
    </p>
    {action}
  </div>
);

export default EmptyState;
