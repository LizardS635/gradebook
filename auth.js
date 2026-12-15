
document.addEventListener("DOMContentLoaded", async () => {
  const app = document.querySelector(".app");

  const authPanel = document.createElement("div");
  authPanel.id = "authPanel";

  authPanel.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: #f5f6fa;
  `;

  authPanel.innerHTML = `
    <div style="
      width: 100%;
      max-width: 400px;
      padding: 30px;
      background: white;
      border: 1px solid #e7e9f0;
      border-radius: 14px;
    ">
      <h2 style="margin-top:0">Журнал оценок</h2>
      <p style="color:#777d91;font-size:14px">
        Войдите в свою учётную запись.
      </p>

      <label for="authEmail">Электронная почта</label>
      <input id="authEmail" type="email"
        autocomplete="email"
        style="width:100%;margin:8px 0 16px">

      <label for="authPassword">Пароль</label>
      <input id="authPassword" type="password"
        autocomplete="current-password"
        style="width:100%;margin:8px 0 16px">

      <button id="loginButton" style="width:100%">
        Войти
      </button>

      <button id="registerButton" class="secondary"
        style="width:100%;margin-top:10px">
        Создать аккаунт
      </button>

      <p id="authMessage"
        style="font-size:13px;color:#777d91;margin-bottom:0">
      </p>
    </div>
  `;

  document.body.appendChild(authPanel);

  if (app) {
    app.style.display = "none";
  }

  const emailInput = document.getElementById("authEmail");
  const passwordInput = document.getElementById("authPassword");
  const message = document.getElementById("authMessage");

  function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "#c0392b" : "#777d91";
  }

  function showApp(user) {
    authPanel.remove();

    if (app) {
      app.style.display = "";
    }
    document.dispatchEvent(
  new CustomEvent("gradebook:authenticated", {
    detail: { user }
  })
);

    const status = document.getElementById("userStatus");

    if (status) {
      status.textContent = user.email;

      const logoutButton = document.createElement("button");
      logoutButton.textContent = "Выйти";
      logoutButton.className = "secondary";
      logoutButton.style.marginLeft = "10px";

      logoutButton.addEventListener("click", async () => {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
          alert("Не удалось выйти: " + error.message);
        } else {
          location.reload();
        }
      });

      status.appendChild(logoutButton);
    }
  }

  async function checkSession() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
      showMessage("Ошибка проверки сессии: " + error.message, true);
      return;
    }

    if (data.session) {
      showApp(data.session.user);
    }
  }

  document.getElementById("loginButton").addEventListener(
    "click",
    async () => {
      const email = emailInput.value.trim();
      const password = passwordInput.value;

      if (!email || !password) {
        showMessage("Введите почту и пароль.", true);
        return;
      }

      showMessage("Выполняется вход...");

      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        showMessage(error.message, true);
        return;
      }

      showApp(data.user);
    }
  );

  document.getElementById("registerButton").addEventListener(
    "click",
    async () => {
      const email = emailInput.value.trim();
      const password = passwordInput.value;

      if (!email || !password) {
        showMessage("Введите почту и пароль.", true);
        return;
      }

      if (password.length < 6) {
        showMessage("Пароль должен содержать не менее 6 символов.", true);
        return;
      }

      showMessage("Создаём аккаунт...");

      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password
      });

      if (error) {
        showMessage(error.message, true);
        return;
      }

      if (data.session) {
        showApp(data.user);
      } else {
        showMessage(
          "Аккаунт создан. Проверьте почту и подтвердите регистрацию."
        );
      }
    }
  );

  await checkSession();
});
