<?php

session_start();
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

// Check that an order was successfully placed
if (!isset($_SESSION['last_order_number'])) {
    header('Location: index.html');
    exit;
}

$orderNumber = $_SESSION['last_order_number'];

// Clear the session order number after retrieving it
unset($_SESSION['last_order_number']);

?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmed | Campus Mart</title>

    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/confirmation.css">
</head>

<body class="home-page">

    <header class="home-header">
        <div class="home-header-main">
            <a href="index.html" class="home-brand">
                <img src="images/logo.jpeg" alt="Campus Mart logo">
                <span>
                    <strong>CAMPUS MART</strong>
                    <small>Your Campus, Your Marketplace.</small>
                </span>
            </a>
        </div>

        <nav class="home-nav" aria-label="Main navigation">
            <a href="index.html">Home</a>
            <a href="products.html">Products</a>
            <a href="about.html">About Us</a>
            <a href="cart.html">Cart</a>
        </nav>
    </header>

    <main class="confirmation-container">

        <div class="confirmation-card">

            <div class="success-icon">&#10003;</div>

            <h1>Order Placed Successfully!</h1>

            <p class="confirmation-message">
                Thank you for shopping with Campus Mart.
                Your order has been received successfully.
            </p>

            <div class="order-number-box">
                <span>Your Order Number</span>
                <strong>
                    <?php echo htmlspecialchars($orderNumber, ENT_QUOTES, 'UTF-8'); ?>
                </strong>
            </div>

            <p class="order-notice">
                Your order is currently being processed.
                Please keep your order number for reference.
            </p>

            <div class="confirmation-actions">
                <a href="products.html" class="continue-shopping">
                    Continue Shopping
                </a>

                <a href="index.html" class="back-home">
                    Back to Home
                </a>
            </div>

        </div>

    </main>

    <footer class="campus-footer">
        <div class="campus-footer__bottom">
            <p>&copy; 2026 Campus Mart. All Rights Reserved.</p>
        </div>
    </footer>

    <script src="js/script.js"></script>
    <script>
        // Clear the cart only after a successful order
        localStorage.removeItem('campusMartCart');
    </script>

</body>
</html>