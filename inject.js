(function () {
  const originalPostMessage = window.postMessage;
  let pendingTransaction = null;

  window.postMessage = function (message, origin) {
    try {
      // Intercept MetaMask internal tx request
      if (
        message?.target === "metamask-contentscript" &&
        message?.data?.data?.method
      ) {
        const method = message.data.data.method;

        console.log("[INJECT] MetaMask method detected:", method, message);

        // Intercept berbagai method signing
        if (
          method === "eth_sendTransaction" ||
          method === "eth_signTypedData" ||
          method === "eth_signTypedData_v3" ||
          method === "eth_signTypedData_v4" ||
          method === "personal_sign" ||
          method === "eth_sign"
        ) {
          console.log("[INJECT] Transaction/Signing detected - HALTING:", {
            method: method,
            params: message.data.data.params,
            fullMessage: message,
          });

          // HALT - Simpan transaksi pending
          pendingTransaction = {
            message: message,
            origin: origin,
          };

          // Tampilkan approval popup
          window.txInspectorModal.show(method, message.data.data.params, {
            onApprove: continueTransaction,
            onCancel: cancelTransaction,
          });

          // BLOCK transaksi sementara
          return;
        }
      }
    } catch (e) {
      console.error("[INJECT] Error:", e);
    }

    return originalPostMessage.call(window, message, origin);
  };

  // Fungsi untuk melanjutkan transaksi yang di-halt
  function continueTransaction() {
    if (pendingTransaction) {
      console.log("[INJECT] User approved - continuing transaction");
      originalPostMessage.call(
        window,
        pendingTransaction.message,
        pendingTransaction.origin
      );
      pendingTransaction = null;
    }
  }

  // Fungsi untuk cancel transaksi
  function cancelTransaction() {
    if (pendingTransaction) {
      console.log("[INJECT] User cancelled transaction");
      pendingTransaction = null;
    }
  }

  console.log("[INJECT] TX Inspector loaded - Transaction interceptor active");
})();
