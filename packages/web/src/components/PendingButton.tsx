import type { FC, ReactNode } from 'react';

interface PendingButtonProps {
  'aria-label'?: string;
  children: ReactNode;
  className: string;
  isPending: boolean;
  onClick?(): void;
  type: 'button' | 'submit';
}

const PendingButton: FC<PendingButtonProps> = (props) => (
  <button
    aria-label={props['aria-label']}
    className={props.className}
    disabled={props.isPending}
    onClick={() => {
      props.onClick?.();
    }}
    type={props.type}
  >
    <span
      className='group grid place-items-center'
      data-pending={props.isPending}
    >
      <span className='col-start-1 row-start-1 group-data-[pending=true]:opacity-0'>
        {props.children}
      </span>
      {props.isPending && (
        <span
          aria-hidden
          className='loading loading-spinner loading-sm col-start-1 row-start-1'
        />
      )}
    </span>
  </button>
);

export default PendingButton;
