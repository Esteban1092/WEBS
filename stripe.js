class StripePayments {
    constructor() {
        this.elements = null;
        this.cardElement = null;
        this.currentPaymentIntent = null;
        this.serverUrl = window.location.origin;
    }

    async createPaymentIntent(amount, type, description, productName) {
        try {
            const response = await fetch(this.serverUrl + '/create-payment-intent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: amount,
                    currency: 'mxn',
                    type: type,
                    description: description,
                    product_name: productName
                })
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'Error del servidor');
            }

            return await response.json();
        } catch (error) {
            console.error('Error creando PaymentIntent:', error);
            throw error;
        }
    }

    async openPaymentModal(amount, type, description, productName) {
        const modal = document.getElementById('modalOverlay');
        const content = document.getElementById('modalContent');

        content.innerHTML = `
            <div style="text-align:center; margin-bottom:20px;">
                <div style="font-size:3rem;">💳</div>
                <h2 style="font-family: var(--font-display); margin-top:10px;">Pago Seguro</h2>
                <p style="color: var(--text-secondary); margin-top:8px;">${description}</p>
                <div style="font-family: var(--font-heading); font-size:2.5rem; font-weight:700; color: var(--gold); margin-top:10px;">
                    $${amount.toLocaleString()} MXN
                </div>
            </div>

            <form id="payment-form">
                <div id="payment-element" style="margin-bottom:20px;"></div>
                
                <div id="payment-message" class="hidden" style="padding:12px; border-radius:8px; margin-bottom:16px; text-align:center;"></div>

                <button type="submit" class="btn btn-primary btn-full" id="submit-btn">
                    <span id="button-text">Pagar $${amount.toLocaleString()} MXN</span>
                    <span id="spinner" class="hidden" style="display:inline-block; width:20px; height:20px; border:3px solid rgba(255,255,255,0.3); border-radius:50%; border-top-color:#fff; animation:spin 1s ease-in-out infinite;"></span>
                </button>
            </form>

            <div style="background: rgba(33,150,243,0.1); border:1px solid rgba(33,150,243,0.3); padding:12px; border-radius:8px; margin-top:16px; font-size:0.85rem; text-align:center;">
                🔒 Pago seguro procesado por Stripe. Tus datos están protegidos.
            </div>
        `;

        modal.classList.add('active');

        try {
            const paymentData = await this.createPaymentIntent(amount, type, description, productName);
            this.currentPaymentIntent = paymentData.id;

            this.elements = stripe.elements({
                clientSecret: paymentData.clientSecret,
                appearance: {
                    theme: 'night',
                    variables: {
                        colorPrimary: '#D4AF37',
                        colorBackground: '#1a1a1a',
                        colorText: '#ffffff',
                        colorDanger: '#ff4444',
                        fontFamily: 'Inter, system-ui, sans-serif',
                        spacingUnit: '4px',
                        borderRadius: '8px',
                    },
                    rules: {
                        '.Input': {
                            border: '1px solid rgba(255,255,255,0.2)',
                            boxShadow: 'none',
                        },
                        '.Input:focus': {
                            border: '1px solid #D4AF37',
                            boxShadow: '0 0 0 3px rgba(212,175,55,0.2)',
                        },
                    }
                }
            });

            this.cardElement = this.elements.create('payment');
            this.cardElement.mount('#payment-element');

            const form = document.getElementById('payment-form');
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                await this.handlePayment(amount, type, description, productName);
            });

        } catch (error) {
            this.showMessage('Error: ' + error.message, 'error');
        }
    }

    async handlePayment(amount, type, description, productName) {
        this.setLoading(true);

        const { error, paymentIntent } = await stripe.confirmPayment({
            elements: this.elements,
            confirmParams: {
                return_url: window.location.href,
            },
            redirect: 'if_required'
        });

        if (error) {
            this.showMessage(error.message, 'error');
            this.setLoading(false);
        } else if (paymentIntent && paymentIntent.status === 'succeeded') {
            this.showMessage('¡Pago exitoso! Gracias por tu compra.', 'success');
            this.setLoading(false);
            
            setTimeout(() => {
                document.getElementById('modalOverlay').classList.remove('active');
                window.app.showToast('✅ Pago completado correctamente', 'success');
            }, 2000);
        } else {
            this.showMessage('Pago en proceso. Verificando...', 'info');
        }
    }

    showMessage(message, type) {
        const messageDiv = document.getElementById('payment-message');
        if (messageDiv) {
            messageDiv.textContent = message;
            messageDiv.className = '';
            messageDiv.style.display = 'block';
            
            if (type === 'error') {
                messageDiv.style.background = 'rgba(255,68,68,0.1)';
                messageDiv.style.border = '1px solid rgba(255,68,68,0.3)';
                messageDiv.style.color = '#ff6b6b';
            } else if (type === 'success') {
                messageDiv.style.background = 'rgba(76,175,80,0.1)';
                messageDiv.style.border = '1px solid rgba(76,175,80,0.3)';
                messageDiv.style.color = '#4caf50';
            } else {
                messageDiv.style.background = 'rgba(33,150,243,0.1)';
                messageDiv.style.border = '1px solid rgba(33,150,243,0.3)';
                messageDiv.style.color = '#2196f3';
            }
        }
    }

    setLoading(isLoading) {
        const btn = document.getElementById('submit-btn');
        const buttonText = document.getElementById('button-text');
        const spinner = document.getElementById('spinner');

        if (btn) {
            btn.disabled = isLoading;
            btn.style.opacity = isLoading ? '0.7' : '1';
        }
        if (buttonText) buttonText.style.display = isLoading ? 'none' : 'inline';
        if (spinner) spinner.style.display = isLoading ? 'inline-block' : 'none';
    }

    async processDonation(amount) {
        await this.openPaymentModal(
            amount,
            'donation',
            `Donación 3D Studio`,
            `Donación $${amount} MXN`
        );
    }

    async processProductPayment(product) {
        await this.openPaymentModal(
            product.price,
            'product',
            `${product.name} - 3D Studio`,
            product.name
        );
    }

    async processServicePayment(serviceName, amount) {
        await this.openPaymentModal(
            amount,
            'service',
            `${serviceName} - 3D Studio`,
            serviceName
        );
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.payments = new StripePayments();
});
