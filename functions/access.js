const ADMIN_EMAILS = ['rubinshai@gmail.com', '770ganani@gmail.com', 'mikveh4u@gmail.com'];

function isAdmin(auth) {
  return !!auth && auth.token?.email_verified === true
    && auth.token.firebase?.sign_in_provider === 'google.com'
    && ADMIN_EMAILS.includes(auth.token.email);
}

module.exports = { isAdmin };
