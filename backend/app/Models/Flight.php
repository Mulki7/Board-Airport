<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Flight extends Model
{
    use HasFactory;

    protected $fillable = [
        'maskapai',
        'nomor_penerbangan',
        'waktu_keberangkatan',
        'tujuan',
        'pintu',
        'status',
        'tanggal_penerbangan'
    ];

    protected $casts = [
        'waktu_keberangkatan' => 'datetime:H:i',
        'tanggal_penerbangan' => 'date',
    ];
}