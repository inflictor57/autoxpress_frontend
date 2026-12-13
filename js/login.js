(function () {
  $("login-form").addEventListener("submit", async function (event) {
    event.preventDefault();
    const error = $("login-error");
    error.hidden = true;
    try {
      const result = await api("/auth/login", {
        method: "POST",
        body: {
          username: $("username").value.trim(),
          password: $("password").value,
        },
      });
      localStorage.setItem(TOKEN_KEY, result.token);
      localStorage.setItem(
        USER_KEY,
        JSON.stringify({
          user_id: result.user_id,
          username: result.username,
          full_name: result.full_name,
          role: result.role,
        }),
      );
      location.href = "dashboard.html";
    } catch (e) {
      error.textContent = e.message;
      error.hidden = false;
    }
  });
})();
