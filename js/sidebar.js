// Builds the left sidebar and the header (user + date) on every page except login.
(function () {
  // Not logged in? Go to the login page.
  if (!getToken()) {
    location.href = "index.html";
    return;
  }

  var user = getUser();
  var isAdmin = user && user.role === "admin";

  var links = [
    ["dashboard.html", "Dashboard", false],
    ["products.html", "Products", false],
    ["suppliers.html", "Suppliers", true],
    ["stock-batches.html", "Stock Batches", true],
    ["customers.html", "Customers", false],
    ["new-sale.html", "New Sale", false],
    ["sales-history.html", "Sales History", false],
    ["deferred-payments.html", "Deferred Payments", false],
    ["tire-clinic.html", "Tire Clinic", false],
    ["reports.html", "Reports", true],
  ];
  var current = location.pathname.split("/").pop() || "index.html";

  var items = links
    .filter(function (l) {
      return isAdmin || !l[2];
    })
    .map(function (l) {
      var active = l[0] === current ? " active" : "";
      var aria = active ? ' aria-current="page"' : "";
      return (
        '<li><a href="' +
        l[0] +
        '" class="nav-link' +
        active +
        '"' +
        aria +
        ">" +
        l[1] +
        "</a></li>"
      );
    })
    .join("");

  var sidebar = $("sidebar");
  sidebar.innerHTML =
    '<div class="brand"><div class="brand-name">AutoXpress Uganda Ltd.</div>' +
    '<ul class="nav-list">' +
    items +
    "</ul>" +
    '<div class="sidebar-footer"><a href="index.html" id="logout-link" class="nav-link logout">Logout</a></div>';

  $("logout-link").addEventListener("click", function () {
    api("/auth/logout", { method: "POST" }).catch(function () {});
    clearSession();
  });

  setText("current-date", formatDate(today()));
  setText(
    "current-user",
    user
      ? "Signed in as " + user.full_name + " (" + user.role + ")"
      : "Not signed in",
  );
})();
