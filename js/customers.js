(function () {
  const form = $("customer-form");
  const search = $("customer-search");
  let customers = [];

  async function loadCustomers() {
    const q = search.value.trim();
    customers = await api(
      "/customers" + (q ? "?search=" + encodeURIComponent(q) : ""),
    );
    fillRows(
      "customers-body",
      customers,
      function (c) {
        return (
          "<tr><td>" +
          c.customer_id +
          "</td><td>" +
          escapeHtml(c.name) +
          "</td><td>" +
          escapeHtml(c.customer_type) +
          "</td><td>" +
          escapeHtml(c.phone) +
          "</td><td>" +
          actionButtons(c.customer_id) +
          "</td></tr>"
        );
      },
      5,
      "No customers found.",
    );
  }

  function clearForm() {
    form.reset();
    $("customer_id").value = "";
  }

  $("customers-body").addEventListener("click", async function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    const id = Number(button.dataset.id);
    clearMessage();
    try {
      if (button.dataset.action === "edit") {
        const c = customers.find(function (x) {
          return x.customer_id === id;
        });
        $("customer_id").value = c.customer_id;
        $("name").value = c.name;
        $("customer_type").value = c.customer_type;
        $("phone").value = c.phone;
        window.scrollTo(0, 0);
      } else if (confirm("Delete this customer?")) {
        await api("/customers/" + id, { method: "DELETE" });
        showMessage("Customer deleted.");
        loadCustomers();
      }
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearMessage();
    const id = $("customer_id").value;
    const body = {
      name: $("name").value,
      customer_type: $("customer_type").value,
      phone: $("phone").value,
    };
    try {
      await api(id ? "/customers/" + id : "/customers", {
        method: id ? "PUT" : "POST",
        body: body,
      });
      showMessage(id ? "Customer updated." : "Customer saved.");
      clearForm();
      loadCustomers();
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  form.addEventListener("reset", function () {
    $("customer_id").value = "";
  });
  search.addEventListener("input", function () {
    loadCustomers().catch(function (e) {
      showMessage(e.message, "error");
    });
  });
  loadCustomers().catch(function (e) {
    showMessage(e.message, "error");
  });
})();
