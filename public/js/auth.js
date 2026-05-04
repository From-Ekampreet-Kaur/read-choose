document.addEventListener('DOMContentLoaded', function () {
  var showLoginPassword = document.getElementById('showLoginPassword');
  var loginPassword = document.getElementById('loginPassword');

  if (showLoginPassword && loginPassword) {
    showLoginPassword.addEventListener('change', function () {
      loginPassword.type = this.checked ? 'text' : 'password';
    });
  }

  var showRegisterPasswords = document.getElementById('showRegisterPasswords');
  var registerPassword = document.getElementById('registerPassword');
  var registerPasswordConfirm = document.getElementById('registerPasswordConfirm');

  if (showRegisterPasswords && registerPassword && registerPasswordConfirm) {
    showRegisterPasswords.addEventListener('change', function () {
      var type = this.checked ? 'text' : 'password';
      registerPassword.type = type;
      registerPasswordConfirm.type = type;
    });
  }

  var authBox = document.querySelector('.auth-box');
  if (!authBox) {
    return;
  }

  var redirectUrl = authBox.getAttribute('data-redirect');
  if (redirectUrl) {
    setTimeout(function () {
      window.location.href = redirectUrl;
    }, 1600);
  }
});
