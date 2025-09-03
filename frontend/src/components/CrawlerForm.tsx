import React, { useState } from 'react';
import { CTAButton, Input, Dropdown } from './ui';
import { Loader } from './ui';

interface CrawlerFormProps {
  onCrawl?: (url: string, maxPages: number) => void;
  onSubmit?: (formData: any) => Promise<void>;
  isLoading?: boolean;
  loading?: boolean;
}

const CrawlerForm: React.FC<CrawlerFormProps> = ({ onCrawl, onSubmit, isLoading, loading }) => {
  const [url, setUrl] = useState('');
  const [maxPages, setMaxPages] = useState(10);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim() && !(isLoading || loading)) {
      if (onSubmit) {
        await onSubmit({ url: url.trim(), maxPages });
      } else if (onCrawl) {
        onCrawl(url.trim(), maxPages);
      }
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-xl font-bold">Configuration</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* URL Input */}
        <div className="space-y-3">
          <label htmlFor="url" className="flex items-center gap-2 text-sm font-semibold">
            <i className="icofont-link text-gray-600"></i>
            URL du site à analyser
          </label>
          <Input
            type="url"
            value={url}
            onChange={setUrl}
            placeholder="https://example.com"
            size="lg"
            fullWidth
            icon={<i className="icofont-globe" />}
            disabled={isLoading || loading}
          />
        </div>

        {/* Pages Dropdown */}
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
            { value: '-1', label: 'Site complet (illimité)' }
          ]}
          value={maxPages.toString()}
          onChange={(value) => setMaxPages(Number(value))}
          placeholder="Sélectionner le nombre de pages"
          size="lg"
          fullWidth
          disabled={isLoading || loading}
        />

        {/* Submit Button */}
        <CTAButton
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
          icon={isLoading ? undefined : <i className="icofont-search text-xl" />}
          disabled={!url.trim() || isLoading}
        >
          {isLoading ? 'Analyse en cours...' : 'Lancer l\'analyse SEO'}
        </CTAButton>
      </form>

      {/* Info Box */}
      <div className="mt-6 p-4 border border-gray-300 bg-gray-50">
        <div className="flex items-start gap-3">
          <i className="icofont-info-circle text-gray-500 mt-0.5"></i>
          <div className="text-sm text-gray-700">
            <p className="font-semibold mb-1">Information</p>
            <p>Pour les gros sites, l'analyse se fait par grappes de 50 pages. Le traitement peut prendre du temps mais continuera jusqu'à épuisement des pages disponibles.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CrawlerForm;
