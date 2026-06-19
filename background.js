chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "TX_RAW_INTERCEPT") {
    console.log("[BG] RAW MM TX:", msg.payload);

    // Show warning popup
    chrome.windows.create({
      url: "warning.html",
      type: "popup",
      width: 420,
      height: 600,
    });

    // Block by default
    sendResponse({ allow: false });
  }
});
