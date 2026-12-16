/**
 * EXP 5 Validation Reference Export
 * Shows the unified validation & error handling components integrated in EXP 1/frontend/src/.
 */
export {
  validateRegistration,
  validateLogin,
  validateToolForm,
  validateBookingForm,
} from '../utils/validation'
export { getFriendlyErrorMessage } from '../utils/errorHandler'
export { default as FieldError } from './FieldError'
export { default as FormAlert } from './FormAlert'
