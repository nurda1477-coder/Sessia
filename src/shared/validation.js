// Проверка полей формы в браузере. Это удобство для пользователя, а не защита:
// настоящий сервер обязан проверить те же данные заново (см. README, раздел «Безопасность»).
// Функции возвращают КЛЮЧ сообщения об ошибке (или '' если всё хорошо) — текст берётся из LocaleContext.

export const TEST_CARDS = ['4242424242424242', '5555555555554444'];

const NAME = /^[\p{L}][\p{L}\s'’-]{0,59}$/u;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9\s()-]{10,18}$/;

export const digitsOnly = (value) => String(value).replace(/\D/g, '');

export const validators = {
  firstName: (v) => (NAME.test(v.trim()) ? '' : 'errName'),
  lastName: (v) => (NAME.test(v.trim()) ? '' : 'errName'),
  email: (v) => (v.length <= 120 && EMAIL.test(v.trim()) ? '' : 'errEmail'),
  phone: (v) => (PHONE.test(v.trim()) && digitsOnly(v).length >= 10 && digitsOnly(v).length <= 12 ? '' : 'errPhone'),
  city: (v) => (v.trim().length >= 2 && v.trim().length <= 80 ? '' : 'errCity'),
  address: (v) => (v.trim().length >= 6 && v.trim().length <= 120 ? '' : 'errAddress'),
  postalCode: (v) => (/^\d{6}$/.test(v.trim()) ? '' : 'errPostal'),
  cardNumber: (v) => {
    const digits = digitsOnly(v);
    if (digits.length < 13) return 'errCard';
    return TEST_CARDS.includes(digits) ? '' : 'errCardTest';
  },
  cardExpiry: (v, now = new Date()) => {
    const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(v.trim());
    if (!match) return 'errExpiry';
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    if (month < 1 || month > 12) return 'errExpiry';
    // карта действует до конца указанного месяца
    return new Date(year, month, 1) > now ? '' : 'errExpiryPast';
  },
  cardCvc: (v) => (/^\d{3}$/.test(v.trim()) ? '' : 'errCvc'),
};

export function validateAll(values) {
  const errors = {};
  for (const [field, check] of Object.entries(validators)) {
    const key = check(values[field] ?? '');
    if (key) errors[field] = key;
  }
  return errors;
}

// 4242424242424242 -> "4242 4242 4242 4242"
export const formatCardNumber = (value) => digitsOnly(value).slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
// 1230 -> "12/30"
export function formatExpiry(value) {
  const digits = digitsOnly(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

// Отзывы (модуль защиты: витрина XSS)
export const reviewValidators = {
  author: (v) => (v.trim().length >= 2 && v.trim().length <= 40 ? '' : 'errAuthor'),
  rating: (v) => (['1', '2', '3', '4', '5'].includes(String(v)) ? '' : 'errRating'),
  text: (v) => (v.trim().length >= 10 && v.trim().length <= 1000 ? '' : 'errReviewText'),
};
