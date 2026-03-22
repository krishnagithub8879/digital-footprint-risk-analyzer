const validator = require('validator')

const validateEmail = (email) => {
  if (!email) return 'Email is required'
  if (!validator.isEmail(email)) return 'Please enter a valid email'
  return null
}

const validatePassword = (password) => {
  if (!password) return 'Password is required'
  if (password.length < 6) return 'Password must be at least 6 characters'
  return null
}

const validateName = (name) => {
  if (!name || name.trim().length === 0) return 'Name is required'
  if (name.trim().length < 2) return 'Name must be at least 2 characters'
  return null
}

module.exports = { validateEmail, validatePassword, validateName }
