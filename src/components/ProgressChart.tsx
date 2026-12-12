import React from 'react';

interface ProgressChartProps {
  data: { label: string; value: number }[];
  type?: 'bar' | 'line' | 'ring';
  height?: number;
  showLabels?: boolean;
  maxValue?: number;
  color?: string;
}

export function ProgressChart({
  data,
  type = 'bar',
  height = 120,
  showLabels = true,
  maxValue,
  color = 'primary',
}: ProgressChartProps) {
  if (data.length === 0) {
    return <div className="h-32 flex items-center justify-center text-gray-400">No data</div>;
  }

  const max = maxValue ?? Math.max(...data.map(d => d.value), 1);
  const colorClasses = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
    hindi: 'bg-hindi-500',
  };

  const barColor = colorClasses[color as keyof typeof colorClasses] || colorClasses.primary;

  if (type === 'bar') {
    return (
      <div className="h-full flex items-end justify-around gap-1 px-2" style={{ height }} role="img" aria-label="Progress chart">
        {data.map((item, index) => (
          <div key={index} className="flex flex-col items-center gap-1 flex-1" style={{ minWidth: '24px' }}>
            <div
              className={`${barColor} rounded-t w-full transition-all`}
              style={{
                height: `${(item.value / max) * 100}%`,
                minHeight: item.value > 0 ? '4px' : '0',
              }}
              role="img"
              aria-label={`${item.label}: ${item.value}`}
            />
            {showLabels && (
              <span className="text-xs text-gray-500 dark:text-gray-400 text-center w-16 truncate">
                {item.label}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (type === 'line') {
    const points = data.map((item, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - (item.value / max) * 100;
      return `${x}%,${y}%`;
    }).join(' ');

    return (
      <div className="relative h-full w-full" role="img" aria-label="Progress line chart">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.3" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polyline
            fill="url(#lineGradient)"
            stroke="currentColor"
            strokeWidth="2"
            points={`${points} 100%,100% 0%,100%`}
            className={barColor.replace('bg-', 'text-')}
          />
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            points={points}
            className={barColor.replace('bg-', 'text-')}
          />
          {data.map((item, index) => {
            const x = (index / (data.length - 1)) * 100;
            const y = 100 - (item.value / max) * 100;
            return (
              <circle
                key={index}
                cx={x + '%'}
                cy={y + '%'}
                r="3"
                className={barColor.replace('bg-', 'fill-')}
              />
            );
          })}
        </svg>
        {showLabels && (
          <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
            {data.map((item, index) => (
              <span key={index} style={{ flex: 1, textAlign: index === 0 ? 'left' : index === data.length - 1 ? 'right' : 'center' }}>
                {item.label}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (type === 'ring') {
    const value = data[0]?.value ?? 0;
    const percent = Math.round((value / max) * 100);
    const circumference = 2 * Math.PI * 45;

    return (
      <div className="relative w-32 h-32 mx-auto" role="img" aria-label={`${percent}% complete`}>
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className={`${barColor.replace('bg-', 'text-')} opacity-20`}
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeDasharray={`${percent * circumference / 100} ${circumference}`}
            strokeLinecap="round"
            className={barColor.replace('bg-', 'text-')}
            style={{ transition: 'stroke-dasharray 0.5s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <p className="text-2xl font-bold">{percent}%</p>
            {showLabels && data[0] && (
              <p className="text-xs text-gray-500 dark:text-gray-400">{data[0].label}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
}