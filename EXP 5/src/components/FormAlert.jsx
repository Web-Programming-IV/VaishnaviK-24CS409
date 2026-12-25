function FormAlert({ type = 'error', message }) {
  if (!message) return null
  return (
    <div className={`form-message ${type}`} role="alert">
      {message}
    </div>
  )
}

export default FormAlert
