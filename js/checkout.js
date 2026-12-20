document.addEventListener('DOMContentLoaded', function () {

    const checkoutItems = document.getElementById('checkoutItems');
    const checkoutTotal = document.getElementById('checkoutTotal');
    const cartDataInput = document.getElementById('cart_data');
    const checkoutForm = document.getElementById('checkoutForm');

    const STORAGE_KEY = 'campusMartCart';

    // Retrieve cart information
    function getCart() {
        try {
            const storedCart = localStorage.getItem(STORAGE_KEY);
            return storedCart ? JSON.parse(storedCart) : { items: [] };
        } catch (error) {
            return { items: [] };
        }
    }

    const cart = getCart();
    const items = Array.isArray(cart.items) ? cart.items : [];

    // Format prices
    function formatPrice(amount) {
        return '₦' + Number(amount).toLocaleString('en-NG', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // Display cart items
    function displayCheckoutItems() {

        checkoutItems.innerHTML = '';

        if (items.length === 0) {
            checkoutItems.textContent = 'Your cart is empty. Please add products before checkout.';

            checkoutTotal.textContent = formatPrice(0);

            checkoutForm.querySelector('button[type="submit"]').disabled = true;

            return;
        }

        let total = 0;

        items.forEach(function (item) {

            const price = Number(item.price) || 0;
            const quantity = Number(item.qty) || 0;
            const subtotal = price * quantity;

            total += subtotal;

            const itemContainer = document.createElement('div');
            itemContainer.className = 'checkout-item';

            const details = document.createElement('div');
            details.className = 'checkout-item-details';

            const name = document.createElement('strong');
            name.textContent = item.name || 'Unnamed Product';

            const quantityText = document.createElement('small');
            quantityText.textContent = 'Quantity: ' + quantity;

            details.appendChild(name);
            details.appendChild(quantityText);

            const priceText = document.createElement('span');
            priceText.className = 'checkout-item-price';
            priceText.textContent = formatPrice(subtotal);

            itemContainer.appendChild(details);
            itemContainer.appendChild(priceText);

            checkoutItems.appendChild(itemContainer);
        });

        checkoutTotal.textContent = formatPrice(total);
    }

    // Include cart items in the form submission
    checkoutForm.addEventListener('submit', function (event) {

        if (items.length === 0) {
            event.preventDefault();
            alert('Your cart is empty. Please add products first.');
            return;
        }

        cartDataInput.value = JSON.stringify(items);
    });

    displayCheckoutItems();

});