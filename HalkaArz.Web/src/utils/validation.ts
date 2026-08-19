import type { CreateUserRequest, UpdateUserRequest } from '../types';

export const validateEmail = (email: string): string | undefined => {
  if (!email || !email.trim()) {
    return 'E-posta alanı zorunludur.';
  }
  if (email.trim().length > 256) {
    return 'E-posta en fazla 256 karakter olabilir.';
  }
  if (!email.includes('@')) {
    return 'Geçerli bir e-posta adresi giriniz.';
  }
  return undefined;
};

export const validateUserName = (userName: string): string | undefined => {
  if (!userName || !userName.trim()) {
    return 'Kullanıcı adı alanı zorunludur.';
  }
  if (userName.trim().length < 3) {
    return 'Kullanıcı adı en az 3 karakter olmalıdır.';
  }
  if (userName.trim().length > 50) {
    return 'Kullanıcı adı en fazla 50 karakter olabilir.';
  }
  if (userName.includes(' ')) {
    return 'Kullanıcı adı boşluk içeremez.';
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(userName.trim())) {
    return 'Kullanıcı adı sadece harf, rakam, nokta, tire ve alt çizgi içerebilir.';
  }
  return undefined;
};

export const validateFirstName = (firstName: string): string | undefined => {
  if (!firstName || !firstName.trim()) {
    return 'Ad alanı zorunludur.';
  }
  if (firstName.trim().length < 2) {
    return 'Ad en az 2 karakter olmalıdır.';
  }
  if (firstName.trim().length > 100) {
    return 'Ad en fazla 100 karakter olabilir.';
  }
  return undefined;
};

export const validateLastName = (lastName: string): string | undefined => {
  if (!lastName || !lastName.trim()) {
    return 'Soyad alanı zorunludur.';
  }
  if (lastName.trim().length < 2) {
    return 'Soyad en az 2 karakter olmalıdır.';
  }
  if (lastName.trim().length > 100) {
    return 'Soyad en fazla 100 karakter olabilir.';
  }
  return undefined;
};

export const validatePassword = (password: string | undefined, isCreate: boolean): string | undefined => {
  if (isCreate) {
    if (!password || !password.trim()) {
      return 'Şifre alanı zorunludur.';
    }
  }
  if (password && password.trim().length < 6) {
    return 'Şifre en az 6 karakter olmalıdır.';
  }
  return undefined;
};

export const validateUserForm = (data: CreateUserRequest | UpdateUserRequest, isCreate: boolean = true) => {
  const errors: { [key: string]: string } = {};

  const firstNameError = validateFirstName(data.firstName);
  if (firstNameError) errors.firstName = firstNameError;

  const lastNameError = validateLastName(data.lastName);
  if (lastNameError) errors.lastName = lastNameError;

  const emailError = validateEmail(data.email);
  if (emailError) errors.email = emailError;

  const userNameError = validateUserName(data.userName);
  if (userNameError) errors.userName = userNameError;

  const passwordError = validatePassword(
    'password' in data ? data.password : undefined,
    isCreate
  );
  if (passwordError) errors.password = passwordError;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
