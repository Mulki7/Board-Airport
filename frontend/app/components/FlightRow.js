export default function FlightRow({ flight }) {
    const getStatusColor = (status) => {
        switch (status) {
            case 'On Time':
                return 'text-green-400';
            case 'Delayed':
                return 'text-red-500 animate-blink';
            case 'Boarding':
                return 'text-yellow-400 animate-pulse';
            case 'Departed':
                return 'text-gray-500';
            case 'Cancelled':
                return 'text-red-600 font-bold';
            default:
                return 'text-white';
        }
    };

    return (
        <div className="grid grid-cols-12 gap-2 py-4 border-b border-gray-800 bg-[#222] hover:bg-[#2a2a2a] transition-colors items-center px-4 font-mono text-xl tracking-wider">
            {/* Time */}
            <div className="col-span-2 text-yellow-500 font-bold text-2xl">
                {flight.waktu_keberangkatan}
            </div>

            {/* Destination - Big */}
            <div className="col-span-4 font-bold text-white truncate uppercase text-2xl">
                {flight.tujuan}
            </div>

            {/* Airline & Number */}
            <div className="col-span-3 flex flex-col">
                <span className="text-yellow-100 text-lg leading-tight truncate">{flight.maskapai}</span>
                <span className="text-gray-400 text-sm">{flight.nomor_penerbangan}</span>
            </div>

            {/* Gate */}
            <div className="col-span-1 text-center bg-yellow-600 text-black font-bold rounded-sm text-xl px-1">
                {flight.pintu}
            </div>

            {/* Status */}
            <div className={`col-span-2 text-right uppercase font-bold ${getStatusColor(flight.status)}`}>
                {flight.status}
            </div>
        </div>
    );
}
