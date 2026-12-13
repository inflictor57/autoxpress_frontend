(function () {
  const form = $("filter-form");

  async function loadCustomers() {
    const customers = await api("/customers");
    fillSelect(
      $("customer"),
      customers,
      "customer_id",
      function (c) {
        return c.name;
      },
      { value: "all", label: "All Customers" },
    );
  }

  async function loadSales() {
    const params = [];
    if ($("date_from").value) params.push("date_from=" + $("date_from").value);
    if ($("date_to").value) params.push("date_to=" + $("date_to").value);
    if ($("customer").value !== "all")
      params.push("customer_id=" + $("customer").value);
    if ($("payment_type").value !== "all")
      params.push(
        "payment_type=" + encodeURIComponent($("payment_type").value),
      );

    const sales = await api(
      "/sales" + (params.length ? "?" + params.join("&") : ""),
    );
    fillRows(
      "sales-body",
      sales,
      function (s) {
        return (
          "<tr><td>" +
          s.sale_id +
          "</td><td>" +
          formatDate(s.sale_date) +
          "</td><td>" +
          escapeHtml(s.customer) +
          "</td><td>" +
          escapeHtml(s.payment_type) +
          '</td><td class="num">' +
          formatNumber(s.total_amount) +
          '</td><td class="num">' +
          formatNumber(s.amount_paid) +
          '</td><td class="num">' +
          formatNumber(s.balance) +
          '</td><td><button type="button" class="btn-secondary btn-small" data-id="' +
          s.sale_id +
          '">View receipt</button></td></tr>'
        );
      },
      8,
      "No sales found.",
    );
  }

  async function showReceipt(id) {
    const r = await api("/sales/" + id);
    const s = r.sale;
    const itemRows = r.items
      .map(function (i) {
        return (
          "<tr><td>" +
          escapeHtml(i.product) +
          '</td><td class="num">' +
          i.quantity +
          '</td><td class="num">' +
          formatNumber(i.unit_price) +
          '</td><td class="num">' +
          formatNumber(i.line_total) +
          "</td></tr>"
        );
      })
      .join("");
    const paymentRows =
      r.payments
        .map(function (p) {
          return (
            "<tr><td>" +
            formatDate(p.payment_date) +
            '</td><td class="num">' +
            formatNumber(p.amount) +
            "</td></tr>"
          );
        })
        .join("") || '<tr><td colspan="2">No payments yet.</td></tr>';

    $("receipt-details").innerHTML =
      "<p><strong>AutoXpress Uganda Limited</strong> — Receipt for sale " +
      s.sale_id +
      "</p>" +
      "<p>Date: " +
      formatDate(s.sale_date) +
      " · Served by: " +
      escapeHtml(s.served_by) +
      "</p>" +
      "<p>Customer: " +
      escapeHtml(s.customer) +
      " (" +
      escapeHtml(s.customer_phone) +
      ") · " +
      escapeHtml(s.payment_type) +
      "</p>" +
      '<div class="table-wrap"><table><thead><tr><th>Product</th><th class="num">Qty</th><th class="num">Unit price</th>' +
      '<th class="num">Line total</th></tr></thead><tbody>' +
      itemRows +
      "</tbody></table></div>" +
      "<p><strong>Total: " +
      formatUGX(s.total_amount) +
      "</strong> · Paid: " +
      formatUGX(s.amount_paid) +
      " · Balance: " +
      formatUGX(s.balance) +
      "</p>" +
      '<div class="table-wrap"><table><thead><tr><th>Payment date</th><th class="num">Amount</th></tr></thead><tbody>' +
      paymentRows +
      "</tbody></table></div>";
    $("receipt-details").scrollIntoView();
  }

  $("sales-body").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    clearMessage();
    showReceipt(button.dataset.id).catch(function (e) {
      showMessage(e.message, "error");
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearMessage();
    loadSales().catch(function (e) {
      showMessage(e.message, "error");
    });
  });

  $("receipt-details").textContent = 'Choose "View receipt" on a sale above.';
  Promise.all([loadCustomers(), loadSales()]).catch(function (e) {
    showMessage(e.message, "error");
  });
})();
