import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Trash2, Clock, History as HistoryIcon } from 'lucide-react';
import { getHistory, clearHistory, deleteHistoryItem } from '../services/storage';
import type { HistoryItem } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectItem: (item: HistoryItem) => void;
}

const HistoryDrawer = ({ isOpen, onClose, onSelectItem }: HistoryDrawerProps) => {
  const { t } = useTranslation();
  const [history, setHistory] = useState<HistoryItem[]>(() => getHistory());

  const handleClear = () => {
    if (window.confirm(t('history.confirmClear'))) {
      clearHistory();
      setHistory([]);
    }
  };

  const handleDelete = (id: string) => {
    deleteHistoryItem(id);
    setHistory(getHistory());
  };

  const handleSelect = (item: HistoryItem) => {
    onSelectItem(item);
    onClose();
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const diffMs = new Date().getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return t('history.justNow');
    if (diffMins < 60) return t('history.minutesAgo', { count: diffMins });
    if (diffHours < 24) {
      return diffHours === 1
        ? t('history.hoursAgo', { count: diffHours })
        : t('history.hoursAgoPlural', { count: diffHours });
    }
    if (diffDays < 7) {
      return diffDays === 1
        ? t('history.daysAgo', { count: diffDays })
        : t('history.daysAgoPlural', { count: diffDays });
    }
    return date.toLocaleDateString();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">{t('history.title')}</h2>
            <span className="text-sm text-gray-500">({history.length})</span>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <HistoryIcon className="w-16 h-16 mb-4" />
              <p>{t('history.empty')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-primary-500 transition-colors cursor-pointer"
                  onClick={() => handleSelect(item)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded ${
                        item.prediction === 'AI-generated'
                          ? 'bg-cg-light text-cg-dark'
                          : 'bg-or-light text-or-dark'
                      }`}
                    >
                      {item.prediction === 'AI-generated'
                        ? t('results.aiGenerated')
                        : t('results.humanWritten')}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      className="p-1 hover:bg-red-100 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>

                  <p className="text-sm text-gray-700 line-clamp-2 mb-2">{item.textPreview}</p>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(item.timestamp)}
                    </div>
                    <span className="font-medium">{item.result?.confidence_percent}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <button
              onClick={handleClear}
              className="w-full px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
            >
              {t('history.clear')}
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default HistoryDrawer;
