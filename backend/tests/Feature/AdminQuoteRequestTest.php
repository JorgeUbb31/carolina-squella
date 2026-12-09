<?php

use App\Models\QuoteRequest;
use App\Models\User;
use Tests\TestCase;

it('allows an admin to list quote requests with their products and update status', function () {
    /** @var TestCase $this */
    $admin = User::factory()->create(['is_admin' => true]);
    $quote = QuoteRequest::query()->create([
        'name' => 'Jorge Díaz',
        'email' => 'jorge@example.com',
        'details' => 'Medidas por confirmar.',
        'total' => 24000,
    ]);
    $quote->items()->create([
        'product_name' => 'Cortina de prueba',
        'product_slug' => 'cortina-prueba',
        'unit_type' => 'pieza',
        'unit_price' => 12000,
        'quantity' => 2,
        'line_total' => 24000,
    ]);

    $this->actingAs($admin, 'sanctum')
        ->getJson('/api/v1/admin/quote-requests')
        ->assertOk()
        ->assertJsonPath('data.0.name', 'Jorge Díaz')
        ->assertJsonPath('data.0.number', 'COT-000001')
        ->assertJsonPath('data.0.items.0.product_name', 'Cortina de prueba');

    $this->actingAs($admin, 'sanctum')
        ->patchJson("/api/v1/admin/quote-requests/{$quote->id}", ['status' => 'contacted'])
        ->assertOk()
        ->assertJsonPath('status', 'contacted');

    $this->assertDatabaseHas('quote_requests', ['id' => $quote->id, 'status' => 'contacted']);
});

it('does not allow changing a closed quote status', function () {
    /** @var TestCase $this */
    $admin = User::factory()->create(['is_admin' => true]);
    $quote = QuoteRequest::query()->create([
        'name' => 'Jorge Díaz',
        'email' => 'jorge@example.com',
        'details' => 'Cotización cerrada.',
        'status' => 'closed',
        'total' => 24000,
    ]);

    $this->actingAs($admin, 'sanctum')
        ->patchJson("/api/v1/admin/quote-requests/{$quote->id}", ['status' => 'contacted'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('status');

    $this->assertDatabaseHas('quote_requests', ['id' => $quote->id, 'status' => 'closed']);
});

it('registers a quote requesting a discount as one linked discounted sale', function () {
    /** @var TestCase $this */
    $admin = User::factory()->create(['is_admin' => true]);
    $product = \App\Models\Product::query()->create([
        'name' => 'Cortina con descuento',
        'slug' => 'cortina-descuento',
        'price' => 15000,
        'stock' => 5,
        'unit_type' => 'pieza',
        'is_active' => true,
    ]);
    $quote = QuoteRequest::query()->create([
        'name' => 'Cliente cotización',
        'email' => 'cliente@example.com',
        'phone' => '+56 9 1234 5678',
        'details' => 'Solicito un descuento para esta compra.',
        'total' => 30000,
    ]);
    $quote->items()->create([
        'product_id' => $product->id,
        'product_name' => $product->name,
        'product_slug' => $product->slug,
        'unit_type' => 'pieza',
        'unit_price' => 15000,
        'quantity' => 2,
        'line_total' => 30000,
    ]);

    $response = $this->actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/quote-requests/{$quote->id}/sale", [
            'customer_rut' => '12.345.678-5',
            'payment_method' => 'cash',
            'discount_percentage' => 10,
        ])
        ->assertCreated()
        ->assertJsonPath('order.quote_request_id', $quote->id)
        ->assertJsonPath('order.discount_percentage', '10.00')
        ->assertJsonPath('order.discount_amount', '3000.00')
        ->assertJsonPath('order.total', '27000.00');

    $this->assertDatabaseHas('quote_requests', ['id' => $quote->id, 'status' => 'closed']);
    $this->assertDatabaseHas('orders', ['id' => $response->json('order.id'), 'quote_request_id' => $quote->id, 'total' => 27000]);
    $this->assertDatabaseHas('products', ['id' => $product->id, 'stock' => 3]);

    $this->actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/quote-requests/{$quote->id}/sale", [
            'customer_rut' => '12.345.678-5',
            'payment_method' => 'cash',
            'discount_percentage' => 10,
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('quote');

    $this->assertDatabaseCount('orders', 1);
});

it('does not allow discount sales from quotes without a discount request in details', function () {
    /** @var TestCase $this */
    $admin = User::factory()->create(['is_admin' => true]);
    $quote = QuoteRequest::query()->create([
        'name' => 'Cliente sin solicitud',
        'email' => 'cliente@example.com',
        'details' => 'No solicito descuento; solo consultar disponibilidad.',
        'total' => 12000,
    ]);

    $this->actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/quote-requests/{$quote->id}/sale", [
            'customer_rut' => '12.345.678-5',
            'payment_method' => 'cash',
            'discount_percentage' => 10,
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('quote');

    $this->assertDatabaseCount('orders', 0);
});

it('restricts quote management to authenticated administrators', function () {
    /** @var TestCase $this */
    $this->getJson('/api/v1/admin/quote-requests')->assertUnauthorized();

    $customer = User::factory()->create(['is_admin' => false]);
    $this->actingAs($customer, 'sanctum')
        ->getJson('/api/v1/admin/quote-requests')
        ->assertForbidden();
});
