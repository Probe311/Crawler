// Utilitaire de debug pour diagnostiquer les problèmes de connexion

export const DebugHelper = {
  // Tester la connexion API
  async testApiConnection() {
    // Utiliser la même logique de détection que dans App.tsx
    const hostname = window.location.hostname;
    const port = window.location.port;
    const protocol = window.location.protocol;
    
    const isLocalDev = ((hostname === 'localhost' || hostname === '127.0.0.1') && 
                      (port === '3001' || port === '' || !port)) ||
                      (protocol === 'http:' && hostname === 'localhost');
    
    const apiBaseUrl = isLocalDev ? 'http://localhost:10000' : '';
    const results = {
      baseUrl: apiBaseUrl,
      environment: process.env.NODE_ENV,
      tests: [] as any[]
    };

    // Test 1: Health check
    try {
      const healthResponse = await fetch(`${apiBaseUrl}/health`);
      results.tests.push({
        name: 'Health Check',
        status: healthResponse.ok ? 'success' : 'error',
        details: {
          status: healthResponse.status,
          ok: healthResponse.ok
        }
      });
    } catch (error) {
      results.tests.push({
        name: 'Health Check',
        status: 'error',
        details: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
      });
    }

    // Test 2: Configuration API
    try {
      const configResponse = await fetch(`${apiBaseUrl}/api/config/services`);
      results.tests.push({
        name: 'Config API',
        status: configResponse.ok ? 'success' : 'error',
        details: {
          status: configResponse.status,
          ok: configResponse.ok
        }
      });
    } catch (error) {
      results.tests.push({
        name: 'Config API',
        status: 'error',
        details: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
      });
    }

    // Test 3: Session streaming (dry run)
    try {
      const sessionResponse = await fetch(`${apiBaseUrl}/api/crawl-stream/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: 'https://example.com',
          maxPages: 1
        })
      });
      
      if (sessionResponse.ok) {
        const sessionData = await sessionResponse.json();
        results.tests.push({
          name: 'Session Creation',
          status: 'success',
          details: {
            sessionId: sessionData.sessionId,
            message: sessionData.message
          }
        });
      } else {
        results.tests.push({
          name: 'Session Creation',
          status: 'error',
          details: {
            status: sessionResponse.status,
            statusText: sessionResponse.statusText
          }
        });
      }
    } catch (error) {
      results.tests.push({
        name: 'Session Creation',
        status: 'error',
        details: { error: error instanceof Error ? error.message : 'Erreur inconnue' }
      });
    }

    return results;
  },

  // Logger les informations système
  logSystemInfo() {
    const info = {
      userAgent: navigator.userAgent,
      currentUrl: window.location.href,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      localStorage: this.getLocalStorageInfo(),
      sessionStorage: this.getSessionStorageInfo()
    };

    console.group('🔍 Debug System Info');
    console.table(info);
    console.groupEnd();

    return info;
  },

  // Informations sur le localStorage
  getLocalStorageInfo() {
    try {
      return {
        available: typeof localStorage !== 'undefined',
        keys: Object.keys(localStorage),
        size: JSON.stringify(localStorage).length
      };
    } catch (error) {
      return { available: false, error: error instanceof Error ? error.message : 'Erreur inconnue' };
    }
  },

  // Informations sur le sessionStorage
  getSessionStorageInfo() {
    try {
      return {
        available: typeof sessionStorage !== 'undefined',
        keys: Object.keys(sessionStorage),
        size: JSON.stringify(sessionStorage).length
      };
    } catch (error) {
      return { available: false, error: error instanceof Error ? error.message : 'Erreur inconnue' };
    }
  },

  // Tester la connexion SSE
  async testSSEConnection(url: string): Promise<boolean> {
    return new Promise((resolve) => {
      const eventSource = new EventSource(url);
      let resolved = false;

      const resolveOnce = (result: boolean) => {
        if (!resolved) {
          resolved = true;
          eventSource.close();
          resolve(result);
        }
      };

      eventSource.onopen = () => {
        console.log('✅ SSE Connection opened');
        resolveOnce(true);
      };

      eventSource.onerror = (error) => {
        console.error('❌ SSE Connection error', error);
        resolveOnce(false);
      };

      // Timeout après 5 secondes
      setTimeout(() => {
        console.warn('⏰ SSE Connection timeout');
        resolveOnce(false);
      }, 5000);
    });
  }
};

// Exposer l'helper globalement pour le debug
(window as any).debugHelper = DebugHelper;
