export function isEventMessageVisible(message) {
  if (!message) return false
  const status = message.moderation_status || message.status
  if (status === 'pending_delete' || status === 'pending' || status === 'hidden') return false
  if (message.is_pending_delete === 1 || message.is_pending_delete === true) return false
  if (message.pending_moderation === 1 || message.pending_moderation === true) return false
  if (message.is_hidden === 1 || message.is_hidden === true) return false
  return true
}