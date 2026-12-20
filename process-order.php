<?php

session_start();

require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/config/products.php';

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: checkout.html');
    exit;
}

// Get customer information
$customerName = trim($_POST['customer_name'] ?? '');
$customerEmail = trim($_POST['customer_email'] ?? '');
$customerPhone = trim($_POST['customer_phone'] ?? '');
$deliveryAddress = trim($_POST['delivery_address'] ?? '');
$deliveryCity = trim($_POST['delivery_city'] ?? '');

// Validate required fields
if (
    $customerName === '' ||
    $customerEmail === '' ||
    $customerPhone === '' ||
    $deliveryAddress === '' ||
    $deliveryCity === ''
) {
    die('Please complete all checkout fields.');
}

// Validate field lengths
if (
    strlen($customerName) > 150 ||
    strlen($customerEmail) > 150 ||
    strlen($customerPhone) > 30 ||
    strlen($deliveryCity) > 100
) {
    die('One or more fields exceed the permitted length.');
}

// Validate email
if (!filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) {
    die('Please enter a valid email address.');
}

// Validate phone number
$digitsOnly = preg_replace('/\D/', '', $customerPhone);

if (
    !preg_match('/^[0-9+\-\s()]+$/', $customerPhone) ||
    strlen($digitsOnly) < 7 ||
    strlen($digitsOnly) > 15
) {
    die('Please enter a valid phone number.');
}

// Receive cart data
$cartData = $_POST['cart_data'] ?? '';
$cartItems = json_decode($cartData, true);

// Validate cart structure
if (
    !is_array($cartItems) ||
    empty($cartItems) ||
    count($cartItems) > 50
) {
    die('Your cart is empty or contains invalid information.');
}

// Validate and calculate order items
$validatedItems = [];
$totalAmount = 0;
$seenItems = [];

foreach ($cartItems as $item) {

    if (!is_array($item)) {
        die('Your cart contains invalid product information.');
    }

    $itemName = trim($item['name'] ?? '');

    $quantity = filter_var(
        $item['qty'] ?? null,
        FILTER_VALIDATE_INT
    );

    if (
        $itemName === '' ||
        $quantity === false ||
        $quantity < 1 ||
        $quantity > 99
    ) {
        die('Your cart contains an invalid product or quantity.');
    }

    // Prevent duplicate entries
    if (isset($seenItems[$itemName])) {
        die('Your cart contains duplicate product entries.');
    }

    $seenItems[$itemName] = true;

    // Verify product against approved catalogue
    if (!isset($approvedProducts[$itemName])) {
        die('One or more products in your cart are not recognised.');
    }

    // Use trusted server-side price
    $unitPrice = $approvedProducts[$itemName];
    $subtotal = $unitPrice * $quantity;

    // Separate product, brand and variant
    $parts = explode(' - ', $itemName, 3);

    if (count($parts) !== 3) {
        die('Your cart contains invalid product information.');
    }

    $productName = $parts[0];
    $brand = $parts[1];
    $variant = $parts[2];

    $productVariant = $brand . ' / ' . $variant;

    // Generate product ID
    $productId = strtolower(
        preg_replace('/[^a-zA-Z0-9]+/', '-', $itemName)
    );

    $validatedItems[] = [
        'product_id' => $productId,
        'product_name' => $productName,
        'product_variant' => $productVariant,
        'unit_price' => $unitPrice,
        'quantity' => $quantity,
        'subtotal' => $subtotal
    ];

    $totalAmount += $subtotal;
}

try {

    // Generate unique order number
    $orderNumber = 'CM' . date('Ymd') .
        strtoupper(bin2hex(random_bytes(4)));

    // Start database transaction
    $pdo->beginTransaction();

    // Insert main order
    $orderQuery = $pdo->prepare("
        INSERT INTO orders (
            order_number,
            customer_name,
            customer_email,
            customer_phone,
            delivery_address,
            delivery_city,
            total_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
    ");

    $orderQuery->execute([
        $orderNumber,
        $customerName,
        $customerEmail,
        $customerPhone,
        $deliveryAddress,
        $deliveryCity,
        $totalAmount
    ]);

    $orderId = $pdo->lastInsertId();

    // Insert order items
    $itemQuery = $pdo->prepare("
        INSERT INTO order_items (
            order_id,
            product_id,
            product_name,
            product_variant,
            unit_price,
            quantity,
            subtotal
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
    ");

    foreach ($validatedItems as $item) {

        $itemQuery->execute([
            $orderId,
            $item['product_id'],
            $item['product_name'],
            $item['product_variant'],
            $item['unit_price'],
            $item['quantity'],
            $item['subtotal']
        ]);

    }

    // Commit transaction
    $pdo->commit();

    // Save order number for confirmation page
    $_SESSION['last_order_number'] = $orderNumber;

    // Redirect
    header('Location: order-confirmation.php');
    exit;

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log($e->getMessage());

    die('We could not process your order right now. Please try again.');

}

?>