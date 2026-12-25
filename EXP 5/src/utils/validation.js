const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MOBILE_REGEX = /^\d{10}$/
const MS_PER_DAY = 1000 * 60 * 60 * 24

export function isValidEmail(value) {
  return EMAIL_REGEX.test((value || '').trim())
}

export function isValidMobile(value) {
  return MOBILE_REGEX.test((value || '').trim())
}

export function isValidHttpUrl(value) {
  if (!value || !value.trim()) return true
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * 1. Registration Validation
 */
export function validateRegistration(form) {
  const errors = {}
  const fullName = (form.fullName || '').trim()
  const email = (form.email || '').trim()
  const mobileNumber = (form.mobileNumber || '').trim()
  const address = (form.address || form.location || '').trim()

  if (!fullName) {
    errors.fullName = 'Full Name is required.'
  } else if (fullName.length < 3) {
    errors.fullName = 'Full Name must contain at least 3 characters.'
  }

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!mobileNumber) {
    errors.mobileNumber = 'Mobile number is required.'
  } else if (!isValidMobile(mobileNumber)) {
    errors.mobileNumber = 'Please enter a valid 10-digit mobile number.'
  }

  if (!address) {
    errors.address = 'Address is required.'
  }

  if (!form.password) {
    errors.password = 'Password is required.'
  } else if (form.password.length < 8) {
    errors.password = 'Password must contain at least 8 characters.'
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = 'Confirm Password is required.'
  } else if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (!form.role || !['Buyer', 'Seller'].includes(form.role)) {
    errors.role = 'Please select a role (Buyer or Seller).'
  }

  return errors
}

/**
 * 2. Login Validation
 */
export function validateLogin(form) {
  const errors = {}
  const email = (form.email || '').trim()

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!form.password) {
    errors.password = 'Password is required.'
  }

  return errors
}

/**
 * 3 & 5. Add Tool and Tool Update Validation
 */
export function validateToolForm(form) {
  const errors = {}

  if (!(form.name || '').trim()) {
    errors.name = 'Tool Name is required.'
  }

  if (!(form.description || '').trim()) {
    errors.description = 'Description is required.'
  }

  if (!form.category) {
    errors.category = 'Category must be selected.'
  }

  const price = Number(form.rentalPrice)
  if (form.rentalPrice === '' || form.rentalPrice === null || form.rentalPrice === undefined || Number.isNaN(price) || price <= 0) {
    errors.rentalPrice = 'Rental price must be greater than zero.'
  }

  if (!(form.location || '').trim()) {
    errors.location = 'Location is required.'
  }

  if ((form.imageUrl || '').trim() && !isValidHttpUrl(form.imageUrl)) {
    errors.imageUrl = 'Tool image must be a valid HTTP or HTTPS URL.'
  }

  if (!form.availability) {
    errors.availability = 'Availability must be selected.'
  }

  return errors
}

/**
 * 4. Rental Booking Validation
 */
export function validateBookingForm(form, selectedTool) {
  const errors = {}

  if (!form.toolId) {
    errors.toolId = 'Tool selection is required.'
  } else if (selectedTool && selectedTool.availability === 'Unavailable') {
    errors.toolId = 'Selected tool is unavailable and cannot be booked.'
  }

  if (!form.startDate) {
    errors.startDate = 'Rental Start Date is required.'
  }

  if (!form.endDate) {
    errors.endDate = 'Rental End Date is required.'
  }

  if (form.startDate && form.endDate) {
    const start = new Date(form.startDate)
    const end = new Date(form.endDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (Number.isNaN(start.getTime())) {
      errors.startDate = 'Invalid rental start date.'
    } else if (start < today) {
      errors.startDate = 'Rental start date cannot be in the past.'
    }

    if (Number.isNaN(end.getTime())) {
      errors.endDate = 'Invalid rental end date.'
    } else if (end <= start) {
      errors.endDate = 'Rental End Date must be after Start Date.'
    } else {
      const days = Math.ceil((end - start) / MS_PER_DAY)
      if (days < 1) {
        errors.endDate = 'Rental duration must be at least 1 day.'
      }
    }
  }

  return errors
}
