import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { SHAPFeature } from '../types';

interface ChartDatum {
  feature: string;
  fullFeature: string;
  value: number;
  type: SHAPFeature['type'];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: { payload: ChartDatum }[];
  t: TFunction;
}

const CustomTooltip = ({ active, payload, t }: CustomTooltipProps) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
      <p className="font-medium text-gray-900">{item.fullFeature}</p>
      <p className={`text-sm ${item.type === 'CG' ? 'text-cg-dark' : 'text-or-dark'}`}>
        {item.type === 'CG' ? t('results.aiIndicators') : t('results.humanIndicators')}
      </p>
      <p className="text-sm text-gray-600">
        {t('common.impact')} {Math.abs(item.value).toFixed(3)}
      </p>
    </div>
  );
};

interface SHAPChartProps {
  features: SHAPFeature[];
}

const SHAPChart = ({ features }: SHAPChartProps) => {
  const { t } = useTranslation();

  const data: ChartDatum[] = features.slice(0, 10).map((f) => ({
    feature: f.feature.length > 15 ? f.feature.substring(0, 15) + '...' : f.feature,
    fullFeature: f.feature,
    value: f.value,
    type: f.type,
  }));

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('results.shap')}</h3>

      <div className="mb-4 flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-cg"></div>
          <span className="text-gray-600">{t('results.aiIndicators')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-or"></div>
          <span className="text-gray-600">{t('results.humanIndicators')}</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
          <XAxis type="number" />
          <YAxis dataKey="feature" type="category" width={90} style={{ fontSize: '12px' }} />
          <Tooltip content={<CustomTooltip t={t} />} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.type === 'CG' ? '#fbbf24' : '#10b981'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <p className="text-xs text-gray-500 mt-2">{t('common.featureNote')}</p>
    </div>
  );
};

export default SHAPChart;
