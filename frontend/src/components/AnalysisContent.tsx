import React, { useState } from 'react';
import { CTAButton, Input, Dropdown, Checkbox } from './ui';

interface AnalysisContentProps {
  onAnalyze: (data: any) => void;
  loading?: boolean;
}

const AnalysisContent: React.FC<AnalysisContentProps> = ({ onAnalyze, loading = false }) => {
  const [formData, setFormData] = useState({
    url: '',
    maxPages: 10,
    includeSubdomains: false,
    analyzeImages: true,
    checkAccessibility: true,
    runLighthouse: true,
    aiAnalysis: true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze(formData);
  };

  const toggleCheckbox = (field: keyof typeof formData) => {
    setFormData(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Nouvelle analyse</h2>
          <p className="text-gray-600">Lancez une analyse SEO complète</p>
        </div>
      </div>

      {/* Configuration de l'analyse */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Configuration de l'analyse</h3>
              <p className="text-sm text-gray-600">Définissez les paramètres pour votre analyse SEO</p>
            </div>
          </div>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Input
                label="URL du site à analyser"
                type="url"
                value={formData.url}
                onChange={(value) => setFormData(prev => ({ ...prev, url: value }))}
                placeholder="https://example.com"
                icon={<i className="icofont-link" />}
                size="lg"
                fullWidth
              />
            </div>
            
            <div>
              <Dropdown
                label="Nombre de pages"
                options={[
                  { value: '10', label: '10 pages' },
                  { value: '25', label: '25 pages' },
                  { value: '50', label: '50 pages' },
                  { value: '100', label: '100 pages' },
                  { value: '250', label: '250 pages' },
                  { value: '500', label: '500 pages' },
                  { value: '1000', label: '1000 pages' },
                  { value: '-1', label: 'Site complet' }
                ]}
                value={formData.maxPages.toString()}
                onChange={(value) => setFormData(prev => ({ ...prev, maxPages: parseInt(value) }))}
                placeholder="Sélectionner le nombre de pages"
                size="lg"
                fullWidth
              />
            </div>
          </div>

          {/* Options d'analyse */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-4">Options d'analyse</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <Checkbox
                  checked={formData.includeSubdomains}
                  onChange={(checked) => toggleCheckbox('includeSubdomains')}
                  size="sm"
                />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-900 cursor-pointer">
                    Inclure les sous-domaines
                  </label>
                  <p className="text-xs text-gray-500 mt-1">Analyser aussi les pages des sous-domaines</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <Checkbox
                  checked={formData.analyzeImages}
                  onChange={(checked) => toggleCheckbox('analyzeImages')}
                  size="sm"
                />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-900 cursor-pointer">
                    Analyse des images
                  </label>
                  <p className="text-xs text-gray-500 mt-1">Vérifier les alt texts et l'optimisation</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <Checkbox
                  checked={formData.checkAccessibility}
                  onChange={(checked) => toggleCheckbox('checkAccessibility')}
                  size="sm"
                />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-900 cursor-pointer">
                    Test d'accessibilité
                  </label>
                  <p className="text-xs text-gray-500 mt-1">Conformité WCAG et contraste</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <Checkbox
                  checked={formData.runLighthouse}
                  onChange={(checked) => toggleCheckbox('runLighthouse')}
                  size="sm"
                />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-900 cursor-pointer">
                    Audit Lighthouse
                  </label>
                  <p className="text-xs text-gray-500 mt-1">Performance et Core Web Vitals</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <Checkbox
                  checked={formData.aiAnalysis}
                  onChange={(checked) => toggleCheckbox('aiAnalysis')}
                  size="sm"
                />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-900 cursor-pointer">
                    Analyse IA
                  </label>
                  <p className="text-xs text-gray-500 mt-1">Insights et recommandations intelligentes</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              L'analyse peut prendre plusieurs minutes selon la taille du site
            </div>
            <CTAButton
              type="submit"
              variant="primary"
              size="lg"
              radius="md"
              loading={loading}
              icon={<i className="icofont-rocket" />}
              disabled={loading || !formData.url}
            >
              {loading ? 'Lancement...' : 'Lancer l\'analyse'}
            </CTAButton>
          </div>
        </form>

        {/* Conseils */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-3">
            <i className="icofont-info-circle text-blue-600 mt-0.5"></i>
            <div className="flex-1">
              <h4 className="text-sm font-medium text-blue-900 mb-1">Conseils pour une analyse optimale</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Commencez par analyser 25-50 pages pour les gros sites</li>
                <li>• Activez l'analyse IA pour des recommandations personnalisées</li>
                <li>• L'audit Lighthouse fournit des métriques de performance détaillées</li>
                <li>• Les analyses complètes peuvent prendre jusqu'à 20 minutes</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* État vide */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="mb-4">
          <i className="icofont-chart-bar-graph text-4xl text-gray-400 mb-4 block"></i>
          <h3 className="text-lg font-semibold text-gray-900 mb-2 center">Aucune donnée</h3>
        </div>
        <p className="text-gray-600 center">
          Aucun résultat d'analyse disponible pour le moment.
        </p>
      </div>
    </div>
  );
};

export default AnalysisContent;
