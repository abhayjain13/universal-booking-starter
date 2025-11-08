import { NextResponse } from "next/server";

// Serve the widget loader script
export async function GET() {
  const widgetScript = `
(function() {
  'use strict';
  
  // Widget loader script
  // This script finds all elements with id="ghl-booking" and loads the widget
  
  function initWidget() {
    // Find all widget containers
    const containers = document.querySelectorAll('[id="ghl-booking"]');
    
    if (containers.length === 0) {
      console.warn('No element with id="ghl-booking" found');
      return;
    }
    
    containers.forEach(function(container) {
      // Get config path from data-config attribute
      const configPath = container.getAttribute('data-config') || '/configs/salon.json';
      
      // Determine the base URL
      const scriptTag = document.currentScript || document.querySelector('script[src*="widget.js"]');
      let baseUrl = '';
      if (scriptTag && scriptTag.src) {
        const url = new URL(scriptTag.src, window.location.href);
        baseUrl = url.origin;
      } else {
        baseUrl = window.location.origin;
      }
      
      // Create iframe
      const iframe = document.createElement('iframe');
      iframe.style.width = '100%';
      iframe.style.border = 'none';
      iframe.style.minHeight = '600px';
      iframe.style.display = 'block';
      iframe.setAttribute('scrolling', 'no');
      iframe.setAttribute('allowtransparency', 'true');
      
      // Build widget URL
      const widgetUrl = baseUrl + '/widget?config=' + encodeURIComponent(configPath);
      iframe.src = widgetUrl;
      
      // Handle iframe resize
      let lastHeight = 0;
      const checkHeight = function() {
        try {
          const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
          const height = iframeDoc.body.scrollHeight;
          if (height !== lastHeight) {
            lastHeight = height;
            iframe.style.height = height + 'px';
          }
        } catch (e) {
          // Cross-origin or not loaded yet
        }
      };
      
      // Check height periodically
      const heightInterval = setInterval(function() {
        checkHeight();
      }, 100);
      
      // Also listen for messages from iframe
      window.addEventListener('message', function(event) {
        if (event.data && event.data.type === 'ghl-booking-resize' && event.data.height) {
          iframe.style.height = event.data.height + 'px';
          clearInterval(heightInterval);
        }
      });
      
      // Replace container content with iframe
      container.innerHTML = '';
      container.appendChild(iframe);
      
      // Clean up interval when iframe loads
      iframe.onload = function() {
        checkHeight();
        // Try to get height after a short delay
        setTimeout(checkHeight, 500);
        setTimeout(checkHeight, 1000);
      };
    });
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWidget);
  } else {
    initWidget();
  }
})();
`;

  return new NextResponse(widgetScript, {
    headers: {
      "Content-Type": "application/javascript",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
