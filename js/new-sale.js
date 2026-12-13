(function () {
  const form = $("sale-form");
  const paidInput = $("amount_paid_now");
  let batches = []; // batches that still have stock (from the backend)
  let cart = []; // the lines of the sale being built: { batch_id, product, unit_price, quantity }

  async function loadData() {
    const results = await Promise.all([
      api("/customers"),
      api("/batches/available"),
    ]);
    fillSelect($("customer"), results[0], "customer_id", function (c) {
      return c.name;
    });
    batches = results[1];
    fillSelect($("batch"), batches, "batch_id", function (b) {
      return (
        b.product +
        " — UGX " +
        formatNumber(b.resale_price) +
        " (Avail: " +
        b.qty_remaining +
        ")"
      );
    });
  }

  function paymentType() {
    return document.querySelector('input[name="payment_type"]:checked').value;
  }
  function cartTotal() {
    return cart.reduce(function (sum, i) {
      return sum + i.unit_price * i.quantity;
    }, 0);
  }

  // Cash = the customer pays everything now. Deferred = type the deposit (can be 0).
  function syncPaidInput() {
    if (paymentType() === "Cash") {
      paidInput.value = cartTotal();
      paidInput.disabled = true;
    } else {
      paidInput.disabled = false;
    }
  }

  function renderCart() {
    fillRows(
      "sale-items-body",
      cart,
      function (item, index) {
        return (
          "<tr><td>" +
          escapeHtml(item.product) +
          '</td><td class="num">' +
          item.quantity +
          '</td><td class="num">' +
          formatNumber(item.unit_price) +
          '</td><td class="num">' +
          formatNumber(item.unit_price * item.quantity) +
          '</td><td><button type="button" ' +
          'class="btn-secondary btn-small" data-index="' +
          index +
          '">Remove</button></td></tr>'
        );
      },
      5,
      "No items added yet.",
    );
    setText("grand_total", formatUGX(cartTotal()));
    syncPaidInput();
  }

  $("add-item-btn").addEventListener("click", function () {
    clearMessage();
    const batch = batches.find(function (b) {
      return String(b.batch_id) === $("batch").value;
    });
    const quantity = parseInt($("quantity").value, 10);
    if (!batch) {
      showMessage("Choose a batch first.", "error");
      return;
    }
    if (!quantity || quantity < 1) {
      showMessage("Quantity must be at least 1.", "error");
      return;
    }

    const existing = cart.find(function (i) {
      return i.batch_id === batch.batch_id;
    });
    const newQuantity = (existing ? existing.quantity : 0) + quantity;
    if (newQuantity > batch.qty_remaining) {
      showMessage(
        "Only " +
          batch.qty_remaining +
          " of " +
          batch.product +
          " are available.",
        "error",
      );
      return;
    }
    if (existing) {
      existing.quantity = newQuantity;
    } else {
      cart.push({
        batch_id: batch.batch_id,
        product: batch.product,
        unit_price: batch.resale_price,
        quantity: quantity,
      });
    }
    $("quantity").value = 1;
    renderCart();
  });

  $("sale-items-body").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    cart.splice(Number(button.dataset.index), 1);
    renderCart();
  });

  document
    .querySelectorAll('input[name="payment_type"]')
    .forEach(function (radio) {
      radio.addEventListener("change", syncPaidInput);
    });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearMessage();
    if (cart.length === 0) {
      showMessage("Add at least one item to the sale.", "error");
      return;
    }
    const user = getUser();
    const body = {
      user_id: user ? user.user_id : undefined, // who served the sale (optional for the backend)
      customer_id: Number($("customer").value),
      payment_type: paymentType(),
      amount_paid_now: paidInput.value === "" ? 0 : Number(paidInput.value),
      items: cart.map(function (i) {
        return { batch_id: i.batch_id, quantity: i.quantity };
      }),
    };
    try {
      const result = await api("/sales", { method: "POST", body: body });
      showMessage(
        "Sale " +
          result.sale_id +
          " saved. Total: " +
          formatUGX(result.total_amount) +
          ".",
      );
      cart = [];
      form.reset();
      renderCart();
      await loadData(); // stock has changed
    } catch (e) {
      showMessage(e.message, "error");
    }
  });

  renderCart();
  loadData().catch(function (e) {
    showMessage(e.message, "error");
  });
})();
