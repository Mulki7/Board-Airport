'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getFlights, createFlight, updateFlight, deleteFlight } from '@/lib/api';
import Link from 'next/link';

export default function AdminPanel() {
    const [flights, setFlights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentFlight, setCurrentFlight] = useState(null);
    const [formData, setFormData] = useState({
        maskapai: '',
        nomor_penerbangan: '',
        waktu_keberangkatan: '',
        tujuan: '',
        pintu: '',
        status: 'On Time',
        tanggal_penerbangan: new Date().toISOString().split('T')[0],
    });

    const [errorMsg, setErrorMsg] = useState('');

    const router = useRouter(); // Ensure useRouter is imported

    useEffect(() => {
        // Check auth 
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login'); // Use router.push instead of window.location
        } else {
            loadFlights();
        }
    }, []);

    const loadFlights = async () => {
        try {
            setErrorMsg('');
            // Admin should see ALL flights
            const result = await getFlights({ all: true });

            // Handle unauthenticated state
            if (result.message === 'Unauthenticated.' || result.status === 401) {
                localStorage.removeItem('token');
                router.push('/login');
                return;
            }

            if (result.success) {
                setFlights(result.data);
            } else {
                setErrorMsg(result.message || 'Failed to load flights.');
            }
        } catch (error) {
            console.error('Error:', error);
            setErrorMsg('System Error: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (editMode && currentFlight) {
                const result = await updateFlight(currentFlight.id, formData);
                if (result.success) {
                    alert('FLIGHT UPDATED SUCCESSFULLY');
                }
            } else {
                const result = await createFlight(formData);
                if (result.success) {
                    alert('FLIGHT CREATED SUCCESSFULLY');
                }
            }

            resetForm();
            loadFlights();
        } catch (error) {
            console.error('Error:', error);
            alert('OPERATION FAILED');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (flight) => {
        setCurrentFlight(flight);
        setFormData({
            maskapai: flight.maskapai,
            nomor_penerbangan: flight.nomor_penerbangan,
            waktu_keberangkatan: flight.waktu_keberangkatan.slice(0, 5), // Ensure HH:MM format
            tujuan: flight.tujuan,
            pintu: flight.pintu,
            status: flight.status,
            tanggal_penerbangan: flight.tanggal_penerbangan,
        });
        setEditMode(true);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (confirm('CONFIRM DELETION?')) {
            try {
                await deleteFlight(id);
                loadFlights();
            } catch (error) {
                console.error('Error:', error);
                alert('DELETE FAILED');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            maskapai: '',
            nomor_penerbangan: '',
            waktu_keberangkatan: '',
            tujuan: '',
            pintu: '',
            status: 'On Time',
            tanggal_penerbangan: new Date().toISOString().split('T')[0],
        });
        setShowForm(false);
        setEditMode(false);
        setCurrentFlight(null);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'On Time': return 'bg-green-900/50 text-green-400 border-green-700';
            case 'Delayed': return 'bg-red-900/50 text-red-400 border-red-700';
            case 'Boarding': return 'bg-yellow-900/50 text-yellow-400 border-yellow-700';
            case 'Departed': return 'bg-gray-800 text-gray-400 border-gray-600';
            case 'Cancelled': return 'bg-red-950 text-red-500 border-red-900';
            default: return 'bg-gray-900 text-gray-300';
        }
    };

    if (loading && flights.length === 0) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#111] font-mono">
                {errorMsg ? (
                    <div className="text-center">
                        <h2 className="text-red-500 text-xl font-bold mb-2">SYSTEM FAILURE</h2>
                        <p className="text-red-400 mb-4">{errorMsg}</p>
                        <button onClick={() => window.location.reload()} className="bg-gray-800 text-white px-4 py-2 border border-gray-600 hover:bg-gray-700">
                            RETRY CONNECTION
                        </button>
                    </div>
                ) : (
                    <p className="text-xl text-yellow-500 animate-pulse">:: SYSTEM LOADING ::</p>
                )}
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#0a0a0a] text-gray-300 font-mono p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 border-b border-gray-800 pb-6">
                    <div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">
                            <span className="text-yellow-600">///</span> FLIGHT CONTROL CENTER
                        </h1>
                        <div className="flex gap-4">
                            <Link href="/" className="text-sm text-gray-500 hover:text-yellow-500 transition-colors uppercase tracking-widest">
                                [ RETURN TO BOARD ]
                            </Link>
                            <button
                                onClick={() => {
                                    localStorage.removeItem('token');
                                    window.location.href = '/login';
                                }}
                                className="text-sm text-red-900 hover:text-red-500 transition-colors uppercase tracking-widest"
                            >
                                [ LOGOUT ]
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className={`mt-4 md:mt-0 px-6 py-3 font-bold uppercase tracking-wider transition-all border ${showForm
                            ? 'bg-red-900/20 border-red-800 text-red-500 hover:bg-red-900/40'
                            : 'bg-blue-900/20 border-blue-800 text-blue-400 hover:bg-blue-900/40'
                            }`}
                    >
                        {showForm ? 'Cancel Operation' : '+ New Flight Entry'}
                    </button>
                </div>

                {/* Form Panel */}
                {showForm && (
                    <div className="bg-[#111] border border-gray-800 p-8 mb-10 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>
                        <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2">
                            {editMode ? '>> EDIT FLIGHT PARAMETERS' : '>> NEW FLIGHT PARAMETERS'}
                        </h2>

                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Airline Dropdown */}
                            <div>
                                <label className="block text-xs text-gray-500 mb-2 uppercase tracking-widest">AIRLINE</label>
                                <select /* DROPDOWN AIRLINE */
                                    required
                                    value={formData.maskapai}
                                    onChange={(e) => setFormData({ ...formData, maskapai: e.target.value })}
                                    className="w-full bg-black border border-gray-700 p-3 text-white focus:border-yellow-500 focus:outline-none transition-colors"
                                >
                                    <option value="" disabled>-- SELECT AIRLINE --</option>
                                    {['GARUDA INDONESIA', 'LION AIR', 'CITILINK', 'BATIK AIR', 'AIR ASIA', 'SINGAPORE AIRLINES', 'QATAR AIRWAYS'].map(opt => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Flight No Input */}
                            <div>
                                <label className="block text-xs text-gray-500 mb-2 uppercase tracking-widest">FLIGHT NO</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.nomor_penerbangan}
                                    onChange={(e) => setFormData({ ...formData, nomor_penerbangan: e.target.value })}
                                    className="w-full bg-black border border-gray-700 p-3 text-white focus:border-yellow-500 focus:outline-none transition-colors"
                                    placeholder="e.g. GA-123"
                                />
                            </div>

                            {/* Destination Input */}
                            <div>
                                <label className="block text-xs text-gray-500 mb-2 uppercase tracking-widest">DESTINATION</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.tujuan}
                                    onChange={(e) => setFormData({ ...formData, tujuan: e.target.value })}
                                    className="w-full bg-black border border-gray-700 p-3 text-white focus:border-yellow-500 focus:outline-none transition-colors"
                                    placeholder="e.g. TOKYO"
                                />
                            </div>

                            {/* Gate Dropdown */}
                            <div>
                                <label className="block text-xs text-gray-500 mb-2 uppercase tracking-widest">GATE</label>
                                <select /* DROPDOWN GATE */
                                    required
                                    value={formData.pintu}
                                    onChange={(e) => setFormData({ ...formData, pintu: e.target.value })}
                                    className="w-full bg-black border border-gray-700 p-3 text-white focus:border-yellow-500 focus:outline-none transition-colors"
                                >
                                    <option value="" disabled>-- SELECT GATE --</option>
                                    {['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3', 'D1'].map(opt => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs text-gray-500 mb-2 uppercase tracking-widest">DEPARTURE TIME</label>
                                <input
                                    type="time"
                                    required
                                    value={formData.waktu_keberangkatan}
                                    onChange={(e) => setFormData({ ...formData, waktu_keberangkatan: e.target.value })}
                                    className="w-full bg-black border border-gray-700 p-3 text-white focus:border-yellow-500 focus:outline-none transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-xs text-gray-500 mb-2 uppercase tracking-widest">STATUS</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="w-full bg-black border border-gray-700 p-3 text-white focus:border-yellow-500 focus:outline-none transition-colors"
                                >
                                    {['On Time', 'Delayed', 'Boarding', 'Departed', 'Cancelled'].map(s => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-xs text-gray-500 mb-2 uppercase tracking-widest">FLIGHT DATE</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.tanggal_penerbangan}
                                    onChange={(e) => setFormData({ ...formData, tanggal_penerbangan: e.target.value })}
                                    className="w-full bg-black border border-gray-700 p-3 text-white focus:border-yellow-500 focus:outline-none transition-colors"
                                />
                            </div>

                            <div className="col-span-1 md:col-span-2 flex gap-4 mt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-4 uppercase tracking-widest transition-colors disabled:opacity-50"
                                >
                                    {loading ? 'PROCESSING...' : editMode ? 'SAVE CHANGES' : 'AUTHORIZE FLIGHT'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Data Table */}
                <div className="border border-gray-800 bg-[#111] overflow-hidden">
                    <div className="p-4 border-b border-gray-800 bg-[#151515] flex justify-between items-center">
                        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                            DATABASE RECORDS: {flights.length}
                        </h2>
                        <div className="flex gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-xs text-green-500 uppercase">System Online</span>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-black text-gray-500 text-xs uppercase tracking-widest border-b border-gray-800">
                                    <th className="p-4">Time</th>
                                    <th className="p-4">Airline / Flight</th>
                                    <th className="p-4">Destination</th>
                                    <th className="p-4">Gate</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Date</th>
                                    <th className="p-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {flights.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="p-8 text-center text-gray-600 italic">No flight records found.</td>
                                    </tr>
                                ) : (
                                    flights.map((flight) => (
                                        <tr key={flight.id} className="hover:bg-[#1a1a1a] transition-colors bg-[#111]">
                                            <td className="p-4 text-yellow-500 font-bold">{flight.waktu_keberangkatan}</td>
                                            <td className="p-4">
                                                <div className="text-white font-bold">{flight.maskapai}</div>
                                                <div className="text-xs text-gray-500">{flight.nomor_penerbangan}</div>
                                            </td>
                                            <td className="p-4 text-white">{flight.tujuan}</td>
                                            <td className="p-4 text-white">{flight.pintu}</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 text-xs font-bold border rounded-sm uppercase ${getStatusColor(flight.status)}`}>
                                                    {flight.status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-gray-500 text-xs">
                                                {new Date(flight.tanggal_penerbangan).toLocaleDateString()}
                                            </td>
                                            <td className="p-4 text-center">
                                                <div className="flex gap-2 justify-center">
                                                    <button
                                                        onClick={() => handleEdit(flight)}
                                                        className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-sm transition-colors border border-gray-600"
                                                        title="Edit"
                                                    >
                                                        ✎
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(flight.id)}
                                                        className="bg-red-900/20 hover:bg-red-900/50 text-red-500 p-2 rounded-sm transition-colors border border-red-900"
                                                        title="Delete"
                                                    >
                                                        ✖
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    );
}