<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Flight;
use Illuminate\Http\Request;

class FlightController extends Controller
{
    // GET penerbangan (bisa filter date atau all)
    public function index(Request $request)
    {
        $query = Flight::query();

        if ($request->has('all') && $request->all == 'true') {
            // Ambil semua, urutkan dari yang terbaru
            $query->orderBy('tanggal_penerbangan', 'desc')
                  ->orderBy('waktu_keberangkatan', 'asc');
        } else {
            // Default: Hari ini atau tanggal yang diminta
            $date = $request->input('date', today());
            $query->whereDate('tanggal_penerbangan', $date)
                  ->orderBy('waktu_keberangkatan', 'asc');
        }

        $flights = $query->get();

        return response()->json([
            'success' => true,
            'data' => $flights
        ]);
    }

    // GET satu penerbangan berdasarkan ID
    public function show($id)
    {
        $flight = Flight::find($id);

        if (!$flight) {
            return response()->json([
                'success' => false,
                'message' => 'Penerbangan tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $flight
        ]);
    }

    // POST buat penerbangan baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'maskapai' => 'required|string|max:255',
            'nomor_penerbangan' => 'required|string|max:50',
            'waktu_keberangkatan' => 'required|date_format:H:i',
            'tujuan' => 'required|string|max:255',
            'pintu' => 'required|string|max:10',
            'status' => 'required|in:On Time,Delayed,Boarding,Departed,Cancelled',
            'tanggal_penerbangan' => 'required|date'
        ]);

        $flight = Flight::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Penerbangan berhasil ditambahkan',
            'data' => $flight
        ], 201);
    }

    // PUT update penerbangan
    public function update(Request $request, $id)
    {
        $flight = Flight::find($id);

        if (!$flight) {
            return response()->json([
                'success' => false,
                'message' => 'Penerbangan tidak ditemukan'
            ], 404);
        }

        $validated = $request->validate([
            'maskapai' => 'sometimes|required|string|max:255',
            'nomor_penerbangan' => 'sometimes|required|string|max:50',
            'waktu_keberangkatan' => 'sometimes|required|date_format:H:i',
            'tujuan' => 'sometimes|required|string|max:255',
            'pintu' => 'sometimes|required|string|max:10',
            'status' => 'sometimes|required|in:On Time,Delayed,Boarding,Departed,Cancelled',
            'tanggal_penerbangan' => 'sometimes|required|date'
        ]);

        $flight->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Penerbangan berhasil diupdate',
            'data' => $flight
        ]);
    }

    // DELETE penerbangan
    public function destroy($id)
    {
        $flight = Flight::find($id);

        if (!$flight) {
            return response()->json([
                'success' => false,
                'message' => 'Penerbangan tidak ditemukan'
            ], 404);
        }

        $flight->delete();

        return response()->json([
            'success' => true,
            'message' => 'Penerbangan berhasil dihapus'
        ]);
    }
}