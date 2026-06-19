// Inject modal.js first
const modalScript = document.createElement("script");
modalScript.src = chrome.runtime.getURL("modal.js");
document.documentElement.appendChild(modalScript);

// Then inject inject.js
const script = document.createElement("script");
script.src = chrome.runtime.getURL("inject.js");
document.documentElement.appendChild(script);

// ✅ GLOBAL STATE
let interceptEnabled = true; // default true

// Listen for toggle changes from popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "INTERCEPT_TOGGLE") {
    // ✅ Update global state
    interceptEnabled = msg.enabled;

    // Forward to inject.js
    window.postMessage(
      {
        type: "INTERCEPT_STATUS_UPDATE",
        enabled: msg.enabled,
      },
      "*"
    );
    console.log("[CONTENT] Intercept mode changed:", msg.enabled);
  }
});

// Send initial status to inject.js
chrome.storage.local.get(["interceptEnabled"], (result) => {
  const isEnabled = result.interceptEnabled !== false;

  console.log("[CONTENT] Initial intercept status:", isEnabled);
  // ✅ Set global state
  interceptEnabled = isEnabled;

  window.postMessage(
    {
      type: "INTERCEPT_STATUS_UPDATE",
      enabled: isEnabled,
    },
    "*"
  );
});

window.addEventListener("message", (event) => {
  // Forward stats updates to background
  if (event.data?.type === "TX_BLOCKED" || event.data?.type === "TX_APPROVED") {
    chrome.runtime.sendMessage({ type: event.data.type });
  }

  if (event.data?.target === "tx-interceptor") {
    // ✅ Gunakan global state
    console.log("[CONTENT] Intercept enabled:", interceptEnabled);
    if (interceptEnabled) {
      chrome.runtime.sendMessage(
        { type: "ETH_SEND_TRANSACTION", data: event.data.data },
        (response) => {
          window.postMessage(
            {
              target: "tx-interceptor-response",
              allow: response?.allow ?? false,
            },
            "*"
          );
        }
      );
    }
  }
});
