import { App, URLOpenListenerEvent } from '@capacitor/app';
import { supabase } from '@/integrations/supabase/client';

export const initializeDeepLinkListener = () => {
  try {
    App.addListener('appUrlOpen', async (event: URLOpenListenerEvent) => {
      try {
        const url = event.url;
        console.log('Deep link received:', url);

        // Check if this is an auth callback
        if (url.includes('flockscan://auth/callback')) {
          // Extract the hash fragment
          const hashIndex = url.indexOf('#');
          if (hashIndex === -1) {
            throw new Error('No hash fragment in URL');
          }

          const hash = url.substring(hashIndex + 1);
          const params = new URLSearchParams(hash);
          
          const accessToken = params.get('access_token');
          const refreshToken = params.get('refresh_token');
          const type = params.get('type');

          if (type === 'magiclink' && accessToken && refreshToken) {
            // Set the session
            const { error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

            if (error) {
              console.error('Session error:', error);
              throw error;
            }

            console.log('Login successful, redirecting...');
            
            // Navigate to home page
            window.location.href = '/';
          }
        }
      } catch (error: any) {
        console.error('Deep link error:', error);
        // Don't use toast here as DOM might not be ready
      }
    });
  } catch (error) {
    console.error('Failed to add deep link listener:', error);
  }
};
