// TX Inspector Modal Handler
(function () {
  const methodNames = {
    eth_sendTransaction: "Transaction",
    eth_signTypedData: "Signed Data",
    eth_signTypedData_v3: "Signed Data V3",
    eth_signTypedData_v4: "Signed Data V4",
    personal_sign: "Personal Signature",
    eth_sign: "Signature",
  };

  window.txInspectorModal = {
    show: function (method, params, callbacks) {
      // Remove existing popup if any
      const existingPopup = document.getElementById("tx-inspector-popup");
      if (existingPopup) {
        existingPopup.remove();
      }

      // Create overlay
      const overlay = document.createElement("div");
      overlay.id = "tx-inspector-popup";
      overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        z-index: 2147483647;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fadeIn 0.3s ease-out;
        backdrop-filter: blur(5px);
      `;

      overlay.innerHTML = this.getModalHTML(method, params);

      document.body.appendChild(overlay);

      // Setup event listeners
      this.setupEventListeners(overlay, callbacks);
    },

    getModalHTML: function (method, params) {
      return `
        <style>
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideUp {
            from {
              transform: translateY(50px);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }
        </style>
        <div style="
          background: white;
          padding: 0;
          border-radius: 16px;
          box-shadow: 0 15px 40px rgba(0,0,0,0.25);
          max-width: 480px;
          width: 90%;
          max-height: 85vh;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          animation: slideUp 0.3s ease-out;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        ">
          <!-- Header -->
          <div style="
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            text-align: center;
            color: white;
            flex-shrink: 0;
          ">
            <div style="font-size: 40px; margin-bottom: 8px;">🛡️</div>
            <h2 style="margin: 0; font-size: 20px; font-weight: 600;">
              Transaction Intercepted
            </h2>
            <p style="margin: 8px 0 0 0; opacity: 0.9; font-size: 14px;">
              Review before proceeding
            </p>
          </div>

          <!-- Content -->
          <div style="padding: 20px; flex: 1; overflow-y: auto;">
            <div style="
              background: #f8f9fa;
              padding: 16px;
              border-radius: 10px;
              margin-bottom: 16px;
              border-left: 4px solid #667eea;
            ">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <span style="font-weight: 600; color: #333; font-size: 13px;">Method</span>
                <span style="
                  background: #667eea;
                  color: white;
                  padding: 4px 10px;
                  border-radius: 6px;
                  font-size: 12px;
                  font-weight: 600;
                ">${methodNames[method] || method}</span>
              </div>
              
              <div style="margin-top: 12px;">
                <div style="font-weight: 600; color: #333; margin-bottom: 8px; font-size: 13px;">
                  📋 Parameters:
                </div>
                <div style="
                  background: white;
                  padding: 12px;
                  border-radius: 6px;
                  font-size: 12px;
                  max-height: 180px;
                  overflow-y: auto;
                  border: 1px solid #e0e0e0;
                  font-family: 'Courier New', monospace;
                ">
                  <pre style="margin: 0; white-space: pre-wrap; word-wrap: break-word; color: #555; font-size: 11px;">${JSON.stringify(
                    params,
                    null,
                    2
                  )}</pre>
                </div>
              </div>
            </div>

            <div style="
              background: #fff3cd;
              border: 1px solid #ffc107;
              padding: 12px;
              border-radius: 8px;
              margin-bottom: 20px;
            ">
              <div style="display: flex; align-items: start; gap: 8px;">
                <span style="font-size: 16px;">⚠️</span>
                <div style="font-size: 12px; color: #856404; line-height: 1.4;">
                  <strong>Important:</strong> Make sure you trust this website and understand what you're signing. 
                  Malicious signatures can drain your wallet.
                </div>
              </div>
            </div>

            <!-- Buttons -->
            <div style="display: flex; gap: 12px; flex-shrink: 0;">
              <button id="tx-inspector-cancel" style="
                flex: 1;
                padding: 12px;
                background: #f44336;
                color: white;
                border: none;
                border-radius: 10px;
                cursor: pointer;
                font-weight: 600;
                font-size: 14px;
                transition: all 0.2s;
                box-shadow: 0 3px 8px rgba(244, 67, 54, 0.3);
              ">
                ❌ Cancel
              </button>
              <button id="tx-inspector-continue" style="
                flex: 1;
                padding: 12px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                border-radius: 10px;
                cursor: pointer;
                font-weight: 600;
                font-size: 14px;
                transition: all 0.2s;
                box-shadow: 0 3px 8px rgba(102, 126, 234, 0.3);
              ">
                ✅ Continue
              </button>
            </div>
          </div>
        </div>
      `;
    },

    setupEventListeners: function (overlay, callbacks) {
      const cancelBtn = document.getElementById("tx-inspector-cancel");
      const continueBtn = document.getElementById("tx-inspector-continue");

      // Add hover effects
      cancelBtn.addEventListener("mouseenter", () => {
        cancelBtn.style.transform = "translateY(-1px)";
        cancelBtn.style.boxShadow = "0 4px 12px rgba(244, 67, 54, 0.4)";
      });
      cancelBtn.addEventListener("mouseleave", () => {
        cancelBtn.style.transform = "translateY(0)";
        cancelBtn.style.boxShadow = "0 3px 8px rgba(244, 67, 54, 0.3)";
      });

      continueBtn.addEventListener("mouseenter", () => {
        continueBtn.style.transform = "translateY(-1px)";
        continueBtn.style.boxShadow = "0 4px 12px rgba(102, 126, 234, 0.4)";
      });
      continueBtn.addEventListener("mouseleave", () => {
        continueBtn.style.transform = "translateY(0)";
        continueBtn.style.boxShadow = "0 3px 8px rgba(102, 126, 234, 0.3)";
      });

      // Button actions
      cancelBtn.addEventListener("click", () => {
        console.log("[MODAL] User clicked CANCEL");
        if (callbacks.onCancel) callbacks.onCancel();
        this.close(overlay);
      });

      continueBtn.addEventListener("click", () => {
        console.log("[MODAL] User clicked CONTINUE");
        this.close(overlay);
        if (callbacks.onApprove) callbacks.onApprove();
      });

      // Prevent closing by clicking overlay (optional)
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) {
          // Uncomment to allow closing by clicking outside
          // if (callbacks.onCancel) callbacks.onCancel();
          // this.close(overlay);
        }
      });
    },

    close: function (overlay) {
      overlay.style.animation = "fadeIn 0.3s ease-out reverse";
      setTimeout(() => overlay.remove(), 300);
    },
  };

  console.log("[MODAL] TX Inspector Modal loaded");
})();
