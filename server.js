require('dotenv').config();
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/create-payment-intent', async (req, res) => {
    try {
        const { amount, currency, type, description, product_name } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ error: 'Monto invalido' });
        }

        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100),
            currency: currency || 'mxn',
            payment_method_types: ['card'],
            metadata: {
                type: type || 'general',
                product_name: product_name || '',
                description: description || '',
            },
        });

        res.json({
            clientSecret: paymentIntent.client_secret,
            id: paymentIntent.id
        });
    } catch (error) {
        console.error('Error Stripe:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.get('/payment-status/:id', async (req, res) => {
    try {
        const paymentIntent = await stripe.paymentIntents.retrieve(req.params.id);
        res.json({
            status: paymentIntent.status,
            amount: paymentIntent.amount / 100,
            currency: paymentIntent.currency,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`3D Studio server corriendo en http://localhost:${PORT}`);
    console.log(`Stripe: ${process.env.STRIPE_SECRET_KEY ? 'Configurado' : 'FALTA STRIPE_SECRET_KEY en .env'}`);
});
