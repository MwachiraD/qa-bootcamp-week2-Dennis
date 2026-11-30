
import { test, expect } from '@playwright/test';
import { json } from 'stream/consumers';

test('Create cart, add product and verify response', async ({ request }) => {
    
    // Get a real product id instead of hard-coding one
    const productsResponse = await request.get(
        'https://api.practicesoftwaretesting.com/products',
        {
            headers: {
                Accept: 'application/json',
            },
        }
    );
    expect(productsResponse.status()).toBe(200);
    const products = await productsResponse.json();
    const productId = products.data[0].id;
    const productName = products.data[0].name;
    let cartId: string | undefined;
    try {
        // Create a new cart
        const cartResponse = await request.post(
            'https://api.practicesoftwaretesting.com/carts',
            {
                headers: {
                    Accept: 'application/json',
                },
            }
        );
        console.log('Status:', cartResponse.status());
        console.log('Response:', await cartResponse.text());
        expect(cartResponse.status()).toBe(201);

        const cartData = await cartResponse.json();
        cartId = cartData.id;

        expect(cartId).toBeDefined();

        // Add a product to the cart
        const productResponse = await request.post(
            `https://api.practicesoftwaretesting.com/carts/${cartId}`,
            {
                headers: {
                    Accept: 'application/json',
                },
                data: {
                    product_id: productId,
                    quantity: 2,
                },
            }
        );
        expect(productResponse.status()).toBe(200);

        const verifyResponse = await request.get(
    `https://api.practicesoftwaretesting.com/carts/${cartId}`
);      
        expect(verifyResponse.status()).toBe(200);

        const verifyData = await verifyResponse.json();
        expect(verifyData.cart_items[0].quantity).toBe(2);
        expect(verifyData.cart_items[0].product.name).toBe(productName);
        console.log('Add product response:', await productResponse.text());
        

        const productData = await productResponse.json();
        
        expect(productData.result).toBe('item added or updated');

    } finally {
        if (cartId) {
            // Clean up: Delete the cart, even if the product test fails
            const deleteResponse = await request.delete(
                `https://api.practicesoftwaretesting.com/carts/${cartId}`
            );

            expect(deleteResponse.status()).toBe(204);
        }
    }
});


test('Request a nonexistent cart and verify 404 response', async ({ request }) => {
    const response = await request.get(
        'https://api.practicesoftwaretesting.com/carts/this-cart-does-not-exist',
        {
            headers: {
                Accept: 'application/json',
            },
        }
    );

    expect(response.status()).toBe(404);
});