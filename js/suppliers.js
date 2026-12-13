(function () {
  const form = $("supplier-form");
  let suppliers = [];

  async function loadSuppliers() {
    suppliers = await api("/suppliers");
    fillRows(
      "suppliers-body",
      suppliers,
      function (s) {
        return (
          "<tr><td>" +
          s.supplier_id +
          "</td><td>" +
          escapeHtml(s.name) +
          "</td><td>" +
          escapeHtml(s.country) +
          "</td><td>" +
          escapeHtml(s.phone) +
          "</td><td>" +
          actionButtons(s.supplier_id) +
          "</td></tr>"
        );
      },
      5,
      "No suppliers yet.",
    );
  }

  function clearForm() {
    form.reset();
    $("supplier_id").value = "";
  }

  $("suppliers-body").addEventListener("click", async function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    const id = Number(button.dataset.id);
    clearMessage();
    try {
      if (button.dataset.action === "edit") {
        const s = suppliers.find(function (x) {
          return x.supplier_id === id;
        });
        $("supplier_id").value = s.supplier_id;
        $("name").value = s.name;
        $("country").value = s.country;
        $("phone").value = s.phone;
        window.scrollTo(0, 0);
      } else if (confirm("Delete this supplier?")) {
        await api("/suppliers/" + id, { method: "DELETE" });
        showMessage("Supplier deleted.");
        loadSuppliers();
      }
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearMessage();
    const id = $("supplier_id").value;
    const body = {
      name: $("name").value,
      country: $("country").value,
      phone: $("phone").value,
    };
    try {
      await api(id ? "/suppliers/" + id : "/suppliers", {
        method: id ? "PUT" : "POST",
        body: body,
      });
      showMessage(id ? "Supplier updated." : "Supplier saved.");
      clearForm();
      loadSuppliers();
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  form.addEventListener("reset", function () {
    $("supplier_id").value = "";
  });
  loadSuppliers().catch(function (e) {
    showMessage(e.message, "error");
  });
})();
