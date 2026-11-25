// Wait until the initial splash has left the viewport before starting a visible loading sequence.
export function afterStartup(callback: () => void) {
  const startup = document.getElementById('startup')
  if (!startup?.parentNode) {
    callback()
    return () => {}
  }
  const observer = new MutationObserver(() => {
    if (startup.isConnected) return
    observer.disconnect()
    callback()
  })
  observer.observe(startup.parentNode, { childList: true })
  return () => observer.disconnect()
}
