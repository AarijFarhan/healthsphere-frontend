import { Component, ErrorInfo, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  level?: 'page' | 'section' | 'widget';
}

interface ErrorBoundaryState {
  error: Error | null;
  resetKey: number;
}

class Boundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null, resetKey: 0 };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('UI rendering error:', error, errorInfo.componentStack);
  }

  reset = () => {
    this.setState((state) => ({ error: null, resetKey: state.resetKey + 1 }));
  };

  render() {
    if (this.state.error) {
      return (
        <BoundaryFallback
          error={this.state.error}
          level={this.props.level || 'section'}
          onReset={this.reset}
        />
      );
    }

    return <div key={this.state.resetKey}>{this.props.children}</div>;
  }
}

function BoundaryFallback({
  error,
  level,
  onReset,
}: {
  error: Error;
  level: NonNullable<ErrorBoundaryProps['level']>;
  onReset: () => void;
}) {
  const { t } = useTranslation();
  const isWidget = level === 'widget';

  return (
    <div
      role="alert"
      className={`rounded-2xl border border-red-100 bg-red-50 text-red-900 ${
        isWidget ? 'p-4' : 'mx-auto my-6 max-w-3xl p-6 sm:p-8'
      }`}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">
            {isWidget ? t('errors.sectionTitle') : t('errors.pageTitle')}
          </h2>
          <p className="mt-1 text-sm text-red-800">{t('errors.description')}</p>
          {import.meta.env.DEV && (
            <pre className="mt-3 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-white/70 p-3 text-xs text-red-800">
              {error.stack || error.message}
            </pre>
          )}
          <button
            type="button"
            onClick={onReset}
            className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            {t('errors.tryAgain')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const location = useLocation();

  return (
    <Boundary key={location.pathname} level="page">
      {children}
    </Boundary>
  );
}

export default function ErrorBoundary({
  children,
  level = 'section',
}: ErrorBoundaryProps) {
  return <Boundary level={level}>{children}</Boundary>;
}
