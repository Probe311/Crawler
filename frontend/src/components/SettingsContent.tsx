import React, { useState } from 'react';
import { CTAButton, Checkbox, Dropdown } from './ui';

interface SettingsContentProps {
  onConfigChange?: (config: any) => void;
}

const SettingsContent: React.FC<SettingsContentProps> = ({ onConfigChange }) => {
  const [settings, setSettings] = useState({
    defaultPages: 10,
    emailNotifications: false
  });

  const handleSettingChange = (key: keyof typeof settings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    onConfigChange?.(newSettings);
  };

  const handleSave = () => {
    console.log('Sauvegarde des paramètres...');
    // Logique de sauvegarde
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900">Paramètres</h2>
        <p className="text-gray-600">Configurez votre application et vos services</p>
      </div>

      {/* Configuration générale */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Configuration générale</h3>
        
        <div className="space-y-6">
          <Dropdown
            label="Nombre de pages par défaut"
            options={[
              { value: '10', label: '10 pages' },
              { value: '25', label: '25 pages' },
              { value: '50', label: '50 pages' },
              { value: '100', label: '100 pages' }
            ]}
            value={settings.defaultPages.toString()}
            onChange={(value) => handleSettingChange('defaultPages', parseInt(value))}
            placeholder="Sélectionner le nombre de pages"
          />
          
          <Checkbox
            checked={settings.emailNotifications}
            onChange={(checked) => handleSettingChange('emailNotifications', checked)}
            size="lg"
            label="Recevoir les rapports par email"
          />
          <p className="text-sm text-gray-600 -mt-4 ml-8">
            Envoyer automatiquement les rapports d'analyse par email
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end">
        <CTAButton 
          variant="secondary"
          size="md"
          radius="md"
          onClick={handleSave}
        >
          Sauvegarder
        </CTAButton>
      </div>
    </div>
  );
};

export default SettingsContent;
