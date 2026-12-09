<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class QuoteRequest extends Model
{
    protected $appends = ['number', 'discount_requested'];

    protected $fillable = [
        'name',
        'email',
        'phone',
        'details',
        'status',
        'total',
    ];

    protected function casts(): array
    {
        return [
            'total' => 'decimal:2',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(QuoteRequestItem::class);
    }

    public function order(): HasOne
    {
        return $this->hasOne(Order::class);
    }

    public function getNumberAttribute(): string
    {
        return 'COT-'.str_pad((string) $this->id, 6, '0', STR_PAD_LEFT);
    }

    public function getDiscountRequestedAttribute(): bool
    {
        $details = (string) $this->details;
        if (preg_match('/\\bdescuentos?\\b/i', $details) !== 1) {
            return false;
        }

        return preg_match('/\\b(?:no\\s+(?:(?:me\\s+)?(?:quiero|solicito|necesito|pido|requiero|requiere|aplica|aplicar|hay|deseo|busco|interesa)\\s+)?(?:un\\s+|el\\s+)?descuento|sin\\s+(?:un\\s+|el\\s+)?descuento)\\b/i', $details) !== 1;
    }
}
