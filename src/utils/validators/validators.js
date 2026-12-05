export function isRequired(value) {
  return String(value ?? "").trim().length > 0;
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? "").trim());
}

export function minLength(value, length) {
  return String(value ?? "").trim().length >= length;
}

export function isPositiveNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0;
}

export function isDateRangeValid(startDate, endDate) {
  if (!startDate || !endDate) return false;
  return new Date(startDate).getTime() < new Date(endDate).getTime();
}

/**
 * Validates a definition list of { name, label, rules } against form data.
 * Each rule is a function value => string | null (message).
 * Returns an object of field -> message.
 */
export function validateFields(fields, data) {
  const errors = {};
  fields.forEach((field) => {
    const value = data[field.name];
    for (const rule of field.rules || []) {
      const message = rule(value, data);
      if (message) {
        errors[field.name] = message;
        break;
      }
    }
  });
  return errors;
}
