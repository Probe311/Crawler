import React, { useState } from 'react';
import { CTAButton } from './ui';
import { Refresh as RefreshIcon, Cancel as CancelIcon } from '@mui/icons-material';
import { useToastContext } from '../contexts/ToastContext';

interface ReportsContentProps {
  onSelectRun?: (run: any) => void;
  onContinueRun?: (runId: string) => void;
  onViewResult?: (resultId: string) => void;
}

const ReportsContent: React.FC<ReportsContentProps> = ({ 
  onSelectRun, 
  onContinueRun, 
  onViewResult 
}) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const { showSuccess, showError } = useToastContext();

  const handleCleanup = () => {
    setShowConfirmModal(true);
  };

  const confirmCleanup = () => {
    try {
      // Logique de nettoyage
      console.log('Nettoyage des analyses bloquées...');
      showSuccess('Analyses bloquées nettoyées avec succès');
      setShowConfirmModal(false);
    } catch (error) {
      showError('Erreur lors du nettoyage des analyses');
    }
  };

  const cancelCleanup = () => {
    setShowConfirmModal(false);
  };

  const handleDownloadReport = (type: string) => {
    console.log(`Téléchargement du rapport ${type}...`);
    // Logique de téléchargement
  };

  const handleRetry = () => {
    console.log('Tentative de rechargement...');
    // Logique de rechargement
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Rapports</h2>
          <p className="text-gray-600">Consultez vos rapports d'analyse et l'historique</p>
        </div>
        <CTAButton 
          variant="warning"
          size="sm"
          radius='md'
          onClick={handleCleanup}
          icon={<RefreshIcon style={{fontSize: '16px'}} />}
        >
          Nettoyer
        </CTAButton>
      </div>

      {/* Cartes de rapports */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Rapport SEO complet */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="font-bold mb-2">Rapport SEO complet</h3>
          <p className="text-sm text-gray-600 mb-4">Analyse détaillée de toutes les pages</p>
          <CTAButton 
            variant="primary"
            size="md"
            radius="md"
            fullWidth
            onClick={() => handleDownloadReport('seo')}
          >
            Télécharger PDF
          </CTAButton>
        </div>

        {/* Rapport de performance */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="font-bold mb-2">Rapport de performance</h3>
          <p className="text-sm text-gray-600 mb-4">Métriques de vitesse et Core Web Vitals</p>
          <CTAButton 
            variant="secondary"
            size="md"
            radius="md"
            fullWidth
            onClick={() => handleDownloadReport('performance')}
          >
            Télécharger PDF
          </CTAButton>
        </div>

        {/* Rapport d'accessibilité */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="font-bold mb-2">Rapport d'accessibilité</h3>
          <p className="text-sm text-gray-600 mb-4">Conformité WCAG et recommandations</p>
          <CTAButton 
            variant="outline"
            size="md"
            radius="md"
            fullWidth
            onClick={() => handleDownloadReport('accessibility')}
          >
            Télécharger PDF
          </CTAButton>
        </div>
      </div>

      {/* Dernières analyses */}
      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="border-b border-gray-200 p-6">
          <h3 className="text-lg font-bold">Dernières analyses</h3>
          <p className="text-sm text-gray-600">Consultez le détail de vos analyses précédentes</p>
        </div>
        
        <div className="p-8 text-center">
          <div className="mb-4">
            <CancelIcon className="text-4xl text-gray-400 mb-4 block" style={{fontSize: '48px'}} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Erreur de chargement</h3>
          </div>
          <p className="text-gray-600 mb-4">Erreur HTTP: 500</p>
          <CTAButton 
            variant="outline"
            size="sm"
            radius="md"
            onClick={handleRetry}
          >
            Réessayer
          </CTAButton>
        </div>
      </div>

      {/* Modal de confirmation */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="modal-content border border-gray-200 rounded-xl bg-white p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Confirmation de nettoyage</h3>
            <p className="text-gray-600 mb-6">
              Êtes-vous sûr de vouloir nettoyer toutes les analyses bloquées ? Cette action est irréversible.
            </p>
            <div className="flex space-x-3">
              <CTAButton 
                variant="warning"
                size="md"
                radius="md"
                onClick={confirmCleanup}
                fullWidth
              >
                Confirmer
              </CTAButton>
              <CTAButton 
                variant="outline"
                size="md"
                radius="md"
                onClick={cancelCleanup}
                fullWidth
              >
                Annuler
              </CTAButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsContent;
