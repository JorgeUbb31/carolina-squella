<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Order extends Model
{
    protected $fillable = [
        'order_number',
        'sale_source',
        'customer_name',
        'customer_rut',
        'customer_email',
        'customer_phone',
        'delivery_address',
        'delivery_city',
        'delivery_region',
        'shipping_carrier',
        'payment_method',
        'status',
        'cart_token',
        'subtotal',
        'discount_percentage',
        'discount_amount',
        'shipping_total',
        'total',
        'quote_request_id',
        'transbank_token',
        'transbank_buy_order',
        'transbank_session_id',
        'transbank_authorization_code',
        'paid_at',
        'payment_expires_at',
        'receipt_email_sent_at',
        'receipt_email_claimed_at',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'discount_percentage' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'shipping_total' => 'decimal:2',
            'total' => 'decimal:2',
            'paid_at' => 'datetime',
            'payment_expires_at' => 'datetime',
            'receipt_email_sent_at' => 'datetime',
            'receipt_email_claimed_at' => 'datetime',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function quoteRequest(): BelongsTo
    {
        return $this->belongsTo(QuoteRequest::class);
    }
}
