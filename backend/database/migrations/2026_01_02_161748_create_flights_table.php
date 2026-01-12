<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('flights', function (Blueprint $table) {
            $table->id();
            $table->string('maskapai'); // Nama maskapai (Garuda, Lion Air, dll)
            $table->string('nomor_penerbangan'); // Kode penerbangan (GA-123, JT-456)
            $table->time('waktu_keberangkatan'); // Jam keberangkatan
            $table->string('tujuan'); // Kota tujuan (Jakarta, Surabaya, dll)
            $table->string('pintu'); // Gate/Pintu (A1, B2, C3, dll)
            $table->enum('status', ['On Time', 'Delayed', 'Boarding', 'Departed', 'Cancelled'])->default('On Time');
            $table->date('tanggal_penerbangan'); // Tanggal penerbangan
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('flights');
    }
};