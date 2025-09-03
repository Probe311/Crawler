import React from 'react';
import { Inbox as InboxIcon } from '@mui/icons-material';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ComponentType<any> | string;
  action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({ 
  title, 
  description, 
  icon: Icon = InboxIcon,
  action 
}) => {
  const renderIcon = () => {
    if (typeof Icon === 'string') {
      return <i className={Icon}></i>;
    }
    return <Icon className="text-3xl text-gray-400" />;
  };

  return (
    <div className="p-8 text-center">
      <div className="mb-4">
        {renderIcon()}
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      </div>
      <p className="text-gray-600">{description}</p>
      {action && (
        <div className="mt-6">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
