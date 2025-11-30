import React from 'react';
import { User, Mic, Volume2, Info } from 'lucide-react';

interface QuickActionsProps {
  onActionClick: (action: string) => void;
}

const QuickActions: React.FC<QuickActionsProps> = ({ onActionClick }) => {
  const actions = [
    {
      icon: User,
      label: 'Human Support',
      action: 'I need to speak with a human agent',
      color: 'bg-red-100 text-red-600'
    },
    {
      icon: Mic,
      label: 'Voice Input',
      action: 'Enable voice input mode',
      color: 'bg-red-100 text-red-600'
    },
    {
      icon: Volume2,
      label: 'Read Aloud',
      action: 'Please read the last response out loud',
      color: 'bg-red-100 text-red-600'
    },
    {
      icon: Info,
      label: 'About Bot',
      action: 'Tell me about FinBot and its capabilities',
      color: 'bg-red-100 text-red-600'
    }
  ];

  return (
    <div className="px-4 py-2 border-t border-gray-700">
      <div className="grid grid-cols-2 gap-2">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => onActionClick(action.action)}
            className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-800 transition-colors duration-150 text-left"
          >
            <div className={`w-6 h-6 rounded-md flex items-center justify-center ${action.color}`}>
              <action.icon className="w-3 h-3" />
            </div>
            <span className="text-xs font-medium text-white">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;