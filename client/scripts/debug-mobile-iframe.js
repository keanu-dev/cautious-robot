/**
 * Mobile iFrame Authentication Debug Script
 * 
 * This script helps debug authentication issues in mobile iframe contexts.
 * Run this in the browser console when testing mobile iframe scenarios.
 */

(function() {
  'use strict';
  
  console.log('🔍 Mobile iFrame Authentication Debug Script Loaded');
  
  // Utility functions
  const utils = {
    // Detect if we're in a mobile iframe
    detectMobileIframe() {
      try {
        const isInIframe = window !== window.top && window.top !== null;
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const isCrossOrigin = isInIframe && window.top !== null && window.location.origin !== window.top.location.origin;
        
        return {
          isInIframe,
          isMobile,
          isCrossOrigin,
          isMobileIframe: isInIframe && (isMobile || isCrossOrigin)
        };
      } catch (error) {
        return {
          isInIframe: false,
          isMobile: false,
          isCrossOrigin: false,
          isMobileIframe: true // Assume problematic iframe
        };
      }
    },
    
    // Check all token storage locations
    checkTokenStorage() {
      const results = {
        localStorage: localStorage.getItem('token'),
        sessionStorage: sessionStorage.getItem('token'),
        cookies: document.cookie.split(';').find(c => c.trim().startsWith('token='))
      };
      
      return {
        ...results,
        hasAnyToken: !!(results.localStorage || results.sessionStorage || results.cookies)
      };
    },
    
    // Test token persistence
    async testTokenPersistence() {
      const testToken = 'test-token-' + Date.now();
      
      console.log('🧪 Testing token persistence...');
      
      // Test localStorage
      try {
        localStorage.setItem('token', testToken);
        const retrieved = localStorage.getItem('token');
        console.log('localStorage test:', retrieved === testToken ? '✅ PASS' : '❌ FAIL');
      } catch (error) {
        console.log('localStorage test: ❌ FAIL -', error.message);
      }
      
      // Test sessionStorage
      try {
        sessionStorage.setItem('token', testToken);
        const retrieved = sessionStorage.getItem('token');
        console.log('sessionStorage test:', retrieved === testToken ? '✅ PASS' : '❌ FAIL');
      } catch (error) {
        console.log('sessionStorage test: ❌ FAIL -', error.message);
      }
      
      // Test cookies
      try {
        document.cookie = `token=${testToken}; path=/; max-age=3600`;
        const hasCookie = document.cookie.includes('token=');
        console.log('cookie test:', hasCookie ? '✅ PASS' : '❌ FAIL');
      } catch (error) {
        console.log('cookie test: ❌ FAIL -', error.message);
      }
      
      // Cleanup
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    }
  };
  
  // Main debug function
  function debugMobileIframe() {
    console.log('📱 Mobile iFrame Debug Report');
    console.log('================================');
    
    // Environment detection
    const env = utils.detectMobileIframe();
    console.log('Environment:', env);
    
    // Token storage check
    const tokens = utils.checkTokenStorage();
    console.log('Token Storage:', tokens);
    
    // Browser capabilities
    console.log('Browser Info:', {
      userAgent: navigator.userAgent,
      cookieEnabled: navigator.cookieEnabled,
      localStorage: typeof localStorage !== 'undefined',
      sessionStorage: typeof sessionStorage !== 'undefined',
      url: window.location.href,
      referrer: document.referrer || 'none'
    });
    
    // Auth state check
    if (window.__NEXT_DATA__) {
      console.log('Next.js Data:', window.__NEXT_DATA__);
    }
    
    // Check for auth context
    if (window.authDebug) {
      console.log('Auth Context Available');
    }
    
    return {
      environment: env,
      tokens,
      browser: {
        userAgent: navigator.userAgent,
        cookieEnabled: navigator.cookieEnabled,
        localStorage: typeof localStorage !== 'undefined',
        sessionStorage: typeof sessionStorage !== 'undefined'
      }
    };
  }
  
  // Expose debug functions globally
  window.mobileIframeDebug = {
    debug: debugMobileIframe,
    testPersistence: utils.testTokenPersistence,
    checkTokens: utils.checkTokenStorage,
    detectEnvironment: utils.detectMobileIframe
  };
  
  // Auto-run debug on load
  setTimeout(() => {
    console.log('🔄 Auto-running mobile iframe debug...');
    debugMobileIframe();
  }, 1000);
  
  console.log('💡 Use window.mobileIframeDebug.debug() to run debug again');
  console.log('💡 Use window.mobileIframeDebug.testPersistence() to test token storage');
  
})(); 