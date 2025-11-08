(function () {
  "use strict";

  // Widget loader script
  // This script finds all elements with id="ghl-booking" and loads the widget

  function initWidget() {
    // Find all widget containers
    const containers = document.querySelectorAll('[id="ghl-booking"]');

    if (containers.length === 0) {
      console.warn('No element with id="ghl-booking" found');
      return;
    }

    containers.forEach(function (container) {
      // Get config path from data-config attribute
      const configPath =
        container.getAttribute("data-config") || "/configs/salon.json";

      // Determine the base URL - try to get from script src or use current origin
      const scriptTag =
        document.currentScript ||
        document.querySelector('script[src*="widget.js"]') ||
        Array.from(document.querySelectorAll("script")).find(
          (s) => s.src && s.src.includes("widget.js")
        );
      let baseUrl = "";

      if (scriptTag && scriptTag.src) {
        try {
          const url = new URL(scriptTag.src, window.location.href);
          baseUrl = url.origin;
        } catch (e) {
          baseUrl = window.location.origin;
        }
      } else {
        baseUrl = window.location.origin;
      }

      // Create iframe
      const iframe = document.createElement("iframe");
      iframe.style.width = "100%";
      iframe.style.border = "none";
      iframe.style.minHeight = "600px";
      iframe.style.display = "block";
      iframe.setAttribute("scrolling", "no");
      iframe.setAttribute("allowtransparency", "true");
      iframe.setAttribute("title", "Booking Widget");

      // Build widget URL
      const widgetUrl =
        baseUrl + "/widget?config=" + encodeURIComponent(configPath);
      iframe.src = widgetUrl;

      // Handle iframe resize using postMessage
      let lastHeight = 0;

      function handleResize(message) {
        if (
          message &&
          message.data &&
          message.data.type === "ghl-booking-resize" &&
          message.data.height &&
          message.data.height !== lastHeight
        ) {
          lastHeight = message.data.height;
          iframe.style.height = message.data.height + "px";
        }
      }

      // Listen for resize messages from iframe
      window.addEventListener("message", handleResize);

      // Fallback: Try to measure iframe content (may not work due to CORS)
      function checkHeight() {
        try {
          if (iframe.contentWindow && iframe.contentDocument) {
            const iframeDoc =
              iframe.contentDocument || iframe.contentWindow.document;
            if (iframeDoc.body) {
              const height = Math.max(
                iframeDoc.body.scrollHeight,
                iframeDoc.body.offsetHeight,
                iframeDoc.documentElement.clientHeight,
                iframeDoc.documentElement.scrollHeight,
                iframeDoc.documentElement.offsetHeight
              );
              if (height !== lastHeight && height > 0) {
                lastHeight = height;
                iframe.style.height = height + "px";
              }
            }
          }
        } catch (e) {
          // Cross-origin or not loaded yet - this is expected for external embeds
        }
      }

      // Initial height check after load
      iframe.onload = function () {
        setTimeout(checkHeight, 100);
        setTimeout(checkHeight, 500);
        setTimeout(checkHeight, 1000);
      };

      // Replace container content with iframe
      container.innerHTML = "";
      container.appendChild(iframe);
    });
  }

  // Initialize when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWidget);
  } else {
    // DOM already ready
    initWidget();
  }
})();
