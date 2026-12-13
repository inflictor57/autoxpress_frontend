(function () {
  const form = $("payment-form");
  let unpaid = [];

  async function loadUnpaid() {
    unpaid = await api("/deferred");
    fillRows(
      "unpaid-sales-body",
      unpaid,
      function (s) {
        return (
          "<tr><td>" +
          s.sale_id +
          "</td><td>" +
          escapeHtml(s.customer) +
          '</td><td class="num">' +
          formatNumber(s.total_amount) +
          '</td><td class="num">' +
          formatNumber(s.amount_paid) +
          '</td><td class="num">' +
          formatNumber(s.balance) +
          '</td><td><button type="button" ' +
          'class="btn-secondary btn-small" data-id="' +
          s.sale_id +
          '">Select</button></td></tr>'
        );
      },
      6,
      "Nobody owes money right now.",
    );
  }

  async function loadHistory(saleId) {
    const payments = await api("/sales/" + saleId + "/payments");
    fillRows(
      "payment-history-body",
      payments,
      function (p) {
        return (
          "<tr><td>" +
          formatDate(p.payment_date) +
          '</td><td class="num">' +
          formatNumber(p.amount) +
          "</td></tr>"
        );
      },
      2,
      "No payments yet for this sale.",
    );
  }

  $("unpaid-sales-body").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    clearMessage();
    const sale = unpaid.find(function (s) {
      return String(s.sale_id) === button.dataset.id;
    });
    $("sale_id").value = sale.sale_id;
    $("amount").value = sale.balance;
    $("amount").max = sale.balance;
    loadHistory(sale.sale_id).catch(function (e) {
      showMessage(e.message, "error");
    });
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearMessage();
    if (!$("sale_id").value) {
      showMessage("Choose a sale from the table first.", "error");
      return;
    }
    const saleId = Number($("sale_id").value);
    try {
      await api("/payments", {
        method: "POST",
        body: {
          sale_id: saleId,
          payment_date: $("payment_date").value,
          amount: Number($("amount").value),
        },
      });
      showMessage("Payment saved.");
      $("amount").value = "";
      await loadUnpaid();
      await loadHistory(saleId);
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  $("payment_date").value = today();
  fillRows(
    "payment-history-body",
    [],
    null,
    2,
    "Choose a sale to see its payments.",
  );
  loadUnpaid().catch(function (e) {
    showMessage(e.message, "error");
  });
})();
