function FieldError({ message }) {
  if (!message) return null
  return <span className="field-error" role="alert">{message}</span>
}

export default FieldError
