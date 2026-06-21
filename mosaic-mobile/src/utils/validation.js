export function validateName(name) {
  if (!name || !name.trim()) return 'Name is required';
  if (name.trim().length < 2) return 'Name is too short';
  return null;
}

export function validateMobile(mobile) {
  if (!mobile || !mobile.trim()) return 'Mobile number is required';
  const digits = mobile.replace(/\D/g, '');
  if (digits.length < 10) return 'Mobile number must be at least 10 digits';
  return null;
}

export function validateEmail(email) {
  if (!email || !email.trim()) return null; // optional
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email.trim())) return 'Email looks invalid';
  return null;
}

export function validateForm({ name, mobile, email }) {
  return {
    name: validateName(name),
    mobile: validateMobile(mobile),
    email: validateEmail(email),
  };
}

export function isFormValid(errors) {
  return !errors.name && !errors.mobile && !errors.email;
}
