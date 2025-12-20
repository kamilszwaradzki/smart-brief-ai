<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Analysis extends Model
{
    use HasFactory;

    protected $fillable = [
        'input',
        'output_type',
        'result',
        'ip_address',
    ];

    protected $casts = [
        'result' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];
}