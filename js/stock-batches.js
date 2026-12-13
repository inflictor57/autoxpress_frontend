(function () {
  const form = $("batch-form");

  async function loadDropdowns() {
    const results = await Promise.all([api("/products"), api("/suppliers")]);
    fillSelect($("product"), results[0], "product_id", function (p) {
      return p.name;
    });
    fillSelect($("supplier"), results[1], "supplier_id", function (s) {
      return s.name + " (" + s.country + ")";
    });
  }

  async function loadBatches() {
    const batches = await api("/batches");
    fillRows(
      "batches-body",
      batches,
      function (b) {
        return (
          "<tr><td>" +
          b.batch_id +
          "</td><td>" +
          escapeHtml(b.product) +
          "</td><td>" +
          escapeHtml(b.supplier) +
          "</td><td>" +
          formatDate(b.date_received) +
          '</td><td class="num">' +
          b.qty_received +
          '</td><td class="num">' +
          b.qty_remaining +
          '</td><td class="num">' +
          formatNumber(b.unit_cost) +
          '</td><td class="num">' +
          formatNumber(b.resale_price) +
          "</td></tr>"
        );
      },
      8,
      "No stock batches yet.",
    );
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearMessage();
    const body = {
      product_id: Number($("product").value),
      supplier_id: Number($("supplier").value),
      date_received: $("date_received").value,
      qty_received: Number($("qty_received").value),
      unit_cost: Number($("unit_cost").value),
      resale_price: Number($("resale_price").value),
    };
    try {
      await api("/batches", { method: "POST", body: body });
      showMessage("Stock batch saved.");
      form.reset();
      $("date_received").value = today();
      loadBatches();
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  $("date_received").value = today();
  Promise.all([loadDropdowns(), loadBatches()]).catch(function (e) {
    showMessage(e.message, "error");
  });
})();
