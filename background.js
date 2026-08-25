console.log("Ace Editor extension background loaded (v2.4).");

// Handle extension installation
browser.runtime.onInstalled.addListener(function(details) {
  if (details.reason === 'install') {
    console.log('Ace Editor extension installed');
  }
});
