export function isAdmin(user) {
  if (!user) return false
  return Number(user.user_status_id) === 3
}

export function isPremium(user) {
  if (!user) return false
  if (isAdmin(user)) return true
  return user.is_premium === 1 || user.is_premium === true || user.is_premium === '1'
}