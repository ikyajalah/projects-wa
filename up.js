// payment.js
const MIDTRANS_CONFIG = {
    clientKey: 'SB-Mid-server-xxxx',
    serverKey: 'SB-Mid-server-xxxx'
};

function createPayment(amount, orderId) {
    // Midtrans integration
    snap.pay({
        transaction_details: {
            order_id: orderId,
            amount: amount
        }
    });
}