import { useTranslation } from 'react-i18next';

interface LoadingSkeletonProps {
  variant?: 'dashboard' | 'analytics' | 'table' | 'list' | 'form' | 'card';
  rows?: number;
  className?: string;
}

function Block({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton motion-reduce:animate-none ${className}`} />;
}

export default function LoadingSkeleton({
  variant = 'dashboard',
  rows = 4,
  className = '',
}: LoadingSkeletonProps) {
  const { t } = useTranslation();
  const label = t('loading.content');

  if (variant === 'table') {
    return (
      <div role="status" aria-label={label} className={`space-y-4 ${className}`}>
        <Block className="h-10 w-full" />
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="grid grid-cols-3 gap-4 rounded-xl border border-gray-100 bg-white p-4 sm:grid-cols-5">
            {Array.from({ length: 5 }, (_, cell) => <Block key={cell} className="h-4 w-full" />)}
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div role="status" aria-label={label} className={`space-y-3 ${className}`}>
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5">
            <Block className="h-11 w-11 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Block className="h-4 w-2/5" />
              <Block className="h-3 w-3/4" />
            </div>
            <Block className="hidden h-8 w-20 sm:block" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'form') {
    return (
      <div role="status" aria-label={label} className={`rounded-2xl border border-gray-100 bg-white p-6 ${className}`}>
        <Block className="mb-6 h-6 w-1/3" />
        <div className="space-y-5">
          {Array.from({ length: rows }, (_, index) => (
            <div key={index} className="space-y-2">
              <Block className="h-4 w-1/4" />
              <Block className="h-11 w-full rounded-xl" />
            </div>
          ))}
          <Block className="h-11 w-32 rounded-xl" />
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div role="status" aria-label={label} className={`rounded-2xl border border-gray-100 bg-white p-6 ${className}`}>
        <Block className="mb-5 h-5 w-2/5" />
        <Block className="h-28 w-full" />
        <Block className="mt-4 h-4 w-3/5" />
      </div>
    );
  }

  return (
    <div role="status" aria-label={label} className={`space-y-6 ${className}`}>
      <div className="space-y-2">
        <Block className="h-8 w-2/5" />
        <Block className="h-4 w-3/5" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="rounded-2xl border border-gray-100 bg-white p-5">
            <Block className="mb-4 h-9 w-9 rounded-xl" />
            <Block className="mb-2 h-7 w-1/2" />
            <Block className="h-3 w-3/4" />
          </div>
        ))}
      </div>
      {variant === 'analytics' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="rounded-2xl border border-gray-100 bg-white p-6">
              <Block className="mb-6 h-5 w-1/2" />
              <Block className="h-64 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 bg-white p-6"><Block className="mb-5 h-5 w-2/5" /><Block className="h-56 w-full" /></div>
          <div className="space-y-3">{Array.from({ length: rows }, (_, index) => <div key={index} className="rounded-2xl border border-gray-100 bg-white p-5"><Block className="mb-3 h-4 w-1/3" /><Block className="h-3 w-full" /></div>)}</div>
        </div>
      )}
    </div>
  );
}
