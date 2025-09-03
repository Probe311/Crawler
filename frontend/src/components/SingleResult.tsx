import React from 'react';
import { CTAButton } from './ui';
import {
  ArrowBack as ArrowBackIcon,
  Assessment as AssessmentIcon,
  Speed as SpeedIcon,
  Accessibility as AccessibilityIcon,
  Psychology as PsychologyIcon,
  Search as SearchIcon,
  Schedule as ScheduleIcon,
  Article as ContentIcon,
  Image as ImageIcon,
  Code as CodeIcon
} from '@mui/icons-material';

interface SingleResultProps {
  result: any;
  onBack: () => void;
}

const SingleResult: React.FC<SingleResultProps> = ({ result, onBack }) => {
  if (!result) {
    return (
      <div className="bg-white border-2 border-black p-6">
        <div className="text-center text-gray-500">
          Résultat non trouvé
        </div>
      </div>
      );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 border-green-300';
    if (score >= 60) return 'bg-yellow-100 border-yellow-300';
    return 'bg-red-100 border-red-300';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('fr-FR');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header avec bouton retour */}
      <div className="bg-white border-2 border-black p-4 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <CTAButton
            variant="outline"
            size="md"
            onClick={onBack}
            icon={<ArrowBackIcon fontSize="small" />}
          >
            Retour
          </CTAButton>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900">Rapport SEO Complet</h1>
            <p className="text-sm text-gray-600">Analyse détaillée avec audit, résultats et recommandations</p>
          </div>
        </div>
      </div>

      {/* Contenu principal en 2 colonnes */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* COLONNE GAUCHE - Contenu crawlé de la page */}
          <div className="xl:col-span-2 space-y-6">
            
            {/* Informations de base de la page */}
            <div className="bg-white border-2 border-black p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <ContentIcon /> Contenu de la page
              </h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">Titre de la page</h3>
                  <div className="bg-gray-50 border-2 border-black p-3">
                    <p className="text-lg">{result.title || 'Sans titre'}</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">URL</h3>
                  <div className="bg-gray-50 border-2 border-black p-3">
                    <p className="text-blue-600 break-all font-mono text-sm">{result.url}</p>
                  </div>
                </div>
                
                {result.description && (
                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">Description Meta</h3>
                    <div className="bg-gray-50 border-2 border-black p-3">
                      <p className="text-gray-700">{result.description}</p>
                    </div>
                  </div>
                )}
                
                {result.content && (
                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">Contenu principal</h3>
                    <div className="bg-gray-50 border-2 border-black p-3 max-h-64 overflow-y-auto">
                      <p className="text-gray-700 text-sm leading-relaxed">{result.content}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Structure HTML */}
            <div className="bg-white border-2 border-black p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CodeIcon /> Structure HTML
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.seoMetrics && (
                  <>
                    <div className="bg-gray-50 border-2 border-black p-4">
                      <h4 className="font-bold text-gray-900 mb-2">Balises H1</h4>
                      <div className="text-2xl font-bold text-center">
                        {result.seoMetrics.h1Count || 0}
                      </div>
                      <p className="text-xs text-gray-500 text-center">Recommandé: 1</p>
                    </div>
                    
                    <div className="bg-gray-50 border-2 border-black p-4">
                      <h4 className="font-bold text-gray-900 mb-2">Balises H2</h4>
                      <div className="text-2xl font-bold text-center">
                        {result.seoMetrics.h2Count || 0}
                      </div>
                      <p className="text-xs text-gray-500 text-center">Structure hiérarchique</p>
                    </div>
                    
                    <div className="bg-gray-50 border-2 border-black p-4">
                      <h4 className="font-bold text-gray-900 mb-2">Liens internes</h4>
                      <div className="text-2xl font-bold text-center">
                        {result.seoMetrics.internalLinks || 0}
                      </div>
                      <p className="text-xs text-gray-500 text-center">Navigation interne</p>
                    </div>
                    
                    <div className="bg-gray-50 border-2 border-black p-4">
                      <h4 className="font-bold text-gray-900 mb-2">Liens externes</h4>
                      <div className="text-2xl font-bold text-center">
                        {result.seoMetrics.externalLinks || 0}
                      </div>
                      <p className="text-xs text-gray-500 text-center">Références externes</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Images et médias */}
            {result.images && result.images.length > 0 && (
              <div className="bg-white border-2 border-black p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <ImageIcon /> Images et médias
                </h2>
                
                <div className="space-y-3">
                  {result.images.slice(0, 10).map((image: any, index: number) => (
                    <div key={index} className="bg-gray-50 border-2 border-black p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-200 border-2 border-black flex items-center justify-center">
                          <ImageIcon className="text-gray-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-sm truncate">{image.src || 'Image'}</p>
                          <p className="text-xs text-gray-500">
                            Alt: {image.alt || 'Sans alt'} | 
                            Taille: {image.width || 'N/A'}x{image.height || 'N/A'}
                          </p>
                        </div>
                        <div className={`px-2 py-1 text-xs font-bold border-2 border-black ${
                          image.alt ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {image.alt ? 'OK' : 'Alt manquant'}
                        </div>
                      </div>
                    </div>
                  ))}
                  {result.images.length > 10 && (
                    <p className="text-sm text-gray-500 text-center">
                      + {result.images.length - 10} autres images...
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Analyse IA */}
            {result.aiAnalysis && (
              <div className="bg-white border-2 border-black p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <PsychologyIcon /> Analyse IA et recommandations
                </h2>
                
                <div className="bg-blue-50 border-2 border-black p-4">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">
                    {typeof result.aiAnalysis === 'string' 
                      ? result.aiAnalysis 
                      : JSON.stringify(result.aiAnalysis, null, 2)
                    }
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* COLONNE DROITE - Métriques et scores */}
          <div className="space-y-6">
            
            {/* Scores principaux */}
            <div className="bg-white border-2 border-black p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <AssessmentIcon /> Scores globaux
              </h2>
              
              <div className="space-y-4">
                <div className={`p-4 border-2 border-black text-center ${getScoreBgColor(result.seoScore || result.score || 0)}`}>
                  <div className={`text-3xl font-bold ${getScoreColor(result.seoScore || result.score || 0)}`}>
                    {result.seoScore || result.score || 0}
                  </div>
                  <div className="text-sm font-bold text-gray-600">Score SEO</div>
                </div>
                
                <div className={`p-4 border-2 border-black text-center ${getScoreBgColor(result.performanceScore || 0)}`}>
                  <div className={`text-3xl font-bold ${getScoreColor(result.performanceScore || 0)}`}>
                    {result.performanceScore || 0}
                  </div>
                  <div className="text-sm font-bold text-gray-600">Performance</div>
                </div>
                
                <div className={`p-4 border-2 border-black text-center ${getScoreBgColor(result.uiScore || 0)}`}>
                  <div className={`text-3xl font-bold ${getScoreColor(result.uiScore || 0)}`}>
                    {result.uiScore || 0}
                  </div>
                  <div className="text-sm font-bold text-gray-600">UI/UX</div>
                </div>
                
                <div className={`p-4 border-2 border-black text-center ${getScoreBgColor(result.contentScore || 0)}`}>
                  <div className={`text-3xl font-bold ${getScoreColor(result.contentScore || 0)}`}>
                    {result.contentScore || 0}
                  </div>
                  <div className="text-sm font-bold text-gray-600">Contenu</div>
                </div>
              </div>
            </div>

            {/* Métriques SEO détaillées */}
            {result.seoMetrics && (
              <div className="bg-white border-2 border-black p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <SearchIcon /> Métriques SEO
                </h2>
                
                <div className="space-y-4">
                  <div className="bg-gray-50 border-2 border-black p-3">
                    <div className="text-sm text-gray-600">Longueur du titre</div>
                    <div className="text-lg font-bold">
                      {result.seoMetrics.titleLength || 0} caractères
                    </div>
                    <div className="text-xs text-gray-500">
                      {result.seoMetrics.titleLength >= 30 && result.seoMetrics.titleLength <= 60 
                        ? '✅ Optimal' 
                        : result.seoMetrics.titleLength < 30 
                          ? '⚠️ Trop court' 
                          : '⚠️ Trop long'
                      }
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 border-2 border-black p-3">
                    <div className="text-sm text-gray-600">Longueur de la description</div>
                    <div className="text-lg font-bold">
                      {result.seoMetrics.descriptionLength || 0} caractères
                    </div>
                    <div className="text-xs text-gray-500">
                      {result.seoMetrics.descriptionLength >= 120 && result.seoMetrics.descriptionLength <= 160 
                        ? '✅ Optimal' 
                        : result.seoMetrics.descriptionLength < 120 
                          ? '⚠️ Trop court' 
                          : '⚠️ Trop long'
                      }
                    </div>
                  </div>
                  
                  {result.seoMetrics.readabilityScore && (
                    <div className="bg-gray-50 border-2 border-black p-3">
                      <div className="text-sm text-gray-600">Score de lisibilité</div>
                      <div className="text-lg font-bold">
                        {result.seoMetrics.readabilityScore}/100
                      </div>
                      <div className="text-xs text-gray-500">
                        {result.seoMetrics.readabilityScore >= 80 ? '✅ Très lisible' :
                         result.seoMetrics.readabilityScore >= 60 ? '⚠️ Moyennement lisible' :
                         '❌ Difficile à lire'}
                      </div>
                    </div>
                  )}
                  
                  {result.seoMetrics.wordCount && (
                    <div className="bg-gray-50 border-2 border-black p-3">
                      <div className="text-sm text-gray-600">Nombre de mots</div>
                      <div className="text-lg font-bold">
                        {result.seoMetrics.wordCount}
                      </div>
                      <div className="text-xs text-gray-500">
                        {result.seoMetrics.wordCount >= 300 ? '✅ Contenu riche' :
                         result.seoMetrics.wordCount >= 150 ? '⚠️ Contenu moyen' :
                         '❌ Contenu insuffisant'}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Performance et Core Web Vitals */}
            {result.coreWebVitals && (
              <div className="bg-white border-2 border-black p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <SpeedIcon /> Core Web Vitals
                </h2>
                
                <div className="space-y-3">
                  {Object.entries(result.coreWebVitals).map(([key, value]: [string, any]) => {
                    if (typeof value === 'object' && value !== null) {
                      return (
                        <div key={key} className="bg-gray-50 border-2 border-black p-3">
                          <div className="text-sm text-gray-600 capitalize mb-1">{key}</div>
                          <div className="text-lg font-bold">
                            {value.value || 'N/A'} {value.unit || ''}
                          </div>
                          {value.category && (
                            <div className={`text-xs mt-1 px-2 py-1 border-2 border-black inline-block ${
                              value.category === 'good' ? 'bg-green-100 text-green-700' :
                              value.category === 'needs-improvement' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {value.category === 'good' ? '✅ Bon' :
                               value.category === 'needs-improvement' ? '⚠️ À améliorer' :
                               '❌ Critique'}
                            </div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            )}

            {/* Informations techniques */}
            <div className="bg-white border-2 border-black p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <ScheduleIcon /> Informations techniques
              </h2>
              
              <div className="space-y-3">
                {result.loadTime && (
                  <div className="bg-gray-50 border-2 border-black p-3">
                    <div className="text-sm text-gray-600">Temps de chargement</div>
                    <div className="text-lg font-bold">
                      {result.loadTime}ms
                    </div>
                    <div className="text-xs text-gray-500">
                      {result.loadTime <= 1000 ? '✅ Rapide' :
                       result.loadTime <= 3000 ? '⚠️ Moyen' :
                       '❌ Lent'}
                    </div>
                  </div>
                )}
                
                {result.analyzedAt && (
                  <div className="bg-gray-50 border-2 border-black p-3">
                    <div className="text-sm text-gray-600">Analysé le</div>
                    <div className="text-sm font-bold">
                      {formatDate(result.analyzedAt)}
                    </div>
                  </div>
                )}
                
                {result.pageSize && (
                  <div className="bg-gray-50 border-2 border-black p-3">
                    <div className="text-sm text-gray-600">Taille de la page</div>
                    <div className="text-sm font-bold">
                      {(result.pageSize / 1024).toFixed(1)} KB
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Accessibilité */}
            {result.accessibility && result.accessibility.violations && result.accessibility.violations.length > 0 && (
              <div className="bg-white border-2 border-black p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <AccessibilityIcon /> Problèmes d'accessibilité
                </h2>
                
                <div className="space-y-3">
                  {result.accessibility.violations.slice(0, 3).map((violation: any, index: number) => (
                    <div key={index} className="bg-red-50 border border-red-300 p-3">
                      <div className="font-bold text-red-800 text-sm">{violation.help}</div>
                      <div className="text-xs text-red-600 mt-1">{violation.description}</div>
                      <div className="text-xs text-gray-500 mt-2">
                        Impact: {violation.impact} • {violation.nodes?.length || 0} élément(s)
                      </div>
                    </div>
                  ))}
                  {result.accessibility.violations.length > 3 && (
                    <p className="text-sm text-gray-500 text-center">
                      + {result.accessibility.violations.length - 3} autres problèmes...
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleResult;
