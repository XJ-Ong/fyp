import { Loader2 } from 'lucide-react';

type SpinnerSize = 'sm' | 'md' | 'lg';

interface LoadingSpinnerProps {
  size?: SpinnerSize;
  text?: string;
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-8 w-8',
  lg: 'h-12 w-12',
};

const LoadingSpinner = ({ size = 'md', text = '' }: LoadingSpinnerProps) => (
  <div className="flex flex-col items-center justify-center gap-2">
    <Loader2 className={`${sizeClasses[size]} animate-spin text-primary-500`} />
    {text && <p className="text-sm text-content-muted">{text}</p>}
  </div>
);

export default LoadingSpinner;
