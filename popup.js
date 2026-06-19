// popup.js - Handle UI interactions
document.addEventListener("DOMContentLoaded", function () {
  const toggle = document.getElementById("interceptToggle");
  const statusBadge = document.getElementById("statusBadge");
  const blockedCount = document.getElementById("blockedCount");
  const approvedCount = document.getElementById("approvedCount");

  // Load saved state
  chrome.storage.local.get(
    ["interceptEnabled", "blockedCount", "approvedCount"],
    function (result) {
      const isEnabled = result.interceptEnabled !== false; // default true
      updateUI(isEnabled);

      // Update stats
      blockedCount.textContent = result.blockedCount || 0;
      approvedCount.textContent = result.approvedCount || 0;
    }
  );

  // Toggle click handler
  toggle.addEventListener("click", function () {
    const isActive = toggle.classList.contains("active");
    const newState = !isActive;

    // Save new state
    chrome.storage.local.set({ interceptEnabled: newState }, function () {
      updateUI(newState);

      // Notify all tabs about the change
      chrome.tabs.query({}, function (tabs) {
        tabs.forEach((tab) => {
          chrome.tabs.sendMessage(tab.id, {
            type: "INTERCEPT_TOGGLE",
            enabled: newState,
          });
        });
      });
    });
  });

  function updateUI(isEnabled) {
    if (isEnabled) {
      toggle.classList.add("active");
      statusBadge.textContent = "🟢 Active";
      statusBadge.className = "status-badge active";
    } else {
      toggle.classList.remove("active");
      statusBadge.textContent = "🔴 Inactive";
      statusBadge.className = "status-badge inactive";
    }
  }
});

// Listen for stat updates from background
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "UPDATE_STATS") {
    document.getElementById("blockedCount").textContent = msg.blockedCount || 0;
    document.getElementById("approvedCount").textContent =
      msg.approvedCount || 0;
  }
});
