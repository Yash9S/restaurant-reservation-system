import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Users,
  MapPin,
  DollarSign,
  ArrowLeft,
  Check,
} from "lucide-react";

export default function BookReservation() {
  const router = useRouter();
  const { id } = router.query;

  const [timeSlot, setTimeSlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [user, setUser] = useState(null);

  const [formData, setFormData] = useState({
    party_size: 2,
    special_requests: "",
  });

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      router.push(`/login?redirect=/reservations/book/${id}`);
      return;
    }
    setUser(JSON.parse(userData));

    if (id) {
      fetchTimeSlot();
    }
  }, [id]);

  const fetchTimeSlot = async () => {
    try {
      const response = await fetch(`/api/reservations/book/${id}`);
      const data = await response.json();

      if (data.success) {
        setTimeSlot(data.data.timeSlot);
        if (!data.data.isAvailable) {
          setError("This time slot is no longer available");
        }
      } else {
        setError(data.message || "Failed to fetch time slot");
      }
    } catch (error) {
      console.error("Error fetching time slot:", error);
      setError("Failed to load time slot details");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBooking(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`/api/reservations/book/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/dashboard");
        }, 2000);
      } else {
        setError(data.message || "Failed to book reservation");
      }
    } catch (error) {
      console.error("Error booking reservation:", error);
      setError("Network error. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (time) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Reservation Confirmed!
          </h2>
          <p className="text-gray-600 mb-4">
            Your table has been successfully booked.
          </p>
          <p className="text-sm text-gray-500">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Book Reservation - Restaurant Reservations</title>
      </Head>

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-xl font-bold text-gray-900">
                RestaurantName
              </Link>
              <span className="text-gray-300">|</span>
              <Link
                href="/"
                className="flex items-center text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Available Slots
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              {user && (
                <span className="text-sm text-gray-700">
                  Welcome, {user.full_name}
                </span>
              )}
              <Link
                href="/dashboard"
                className="text-blue-600 hover:text-blue-800"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          {/* Header Section */}
          <div className="bg-blue-50 px-6 py-4 border-b">
            <h1 className="text-2xl font-bold text-gray-900">
              Complete Your Reservation
            </h1>
            <p className="text-gray-600">
              Review the details and confirm your booking
            </p>
          </div>

          <div className="p-6">
            {error && (
              <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-6">
                {error}
              </div>
            )}

            {timeSlot && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Time Slot Details */}
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">
                      Reservation Details
                    </h2>

                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div className="flex items-center space-x-3">
                        <Calendar className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {formatDate(timeSlot.date)}
                          </p>
                          <p className="text-sm text-gray-600">Date</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Clock className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {formatTime(timeSlot.start_time)} -{" "}
                            {formatTime(timeSlot.end_time)}
                          </p>
                          <p className="text-sm text-gray-600">Time</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <MapPin className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-gray-900">
                            Table {timeSlot.table.table_number} -{" "}
                            {timeSlot.table.area.name}
                          </p>
                          <p className="text-sm text-gray-600">
                            Seats up to {timeSlot.table.capacity} people
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <DollarSign className="h-5 w-5 text-green-600" />
                        <div>
                          <p className="font-medium text-gray-900">
                            ${timeSlot.price_per_person}/person
                          </p>
                          <p className="text-sm text-gray-600">
                            Price per person
                          </p>
                        </div>
                      </div>

                      {timeSlot.table.special_features && (
                        <div className="bg-blue-50 p-3 rounded">
                          <p className="text-sm text-blue-800 font-medium">
                            Special Features:
                          </p>
                          <p className="text-sm text-blue-600">
                            {timeSlot.table.special_features}
                          </p>
                        </div>
                      )}

                      {timeSlot.special_notes && (
                        <div className="bg-yellow-50 p-3 rounded">
                          <p className="text-sm text-yellow-800 font-medium">
                            Special Notes:
                          </p>
                          <p className="text-sm text-yellow-700">
                            {timeSlot.special_notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Booking Form */}
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Booking Information
                  </h2>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label
                        htmlFor="party_size"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Party Size *
                      </label>
                      <select
                        id="party_size"
                        name="party_size"
                        required
                        value={formData.party_size}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg"
                      >
                        {[...Array(timeSlot.table.capacity)].map((_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="special_requests"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Special Requests
                      </label>
                      <textarea
                        id="special_requests"
                        name="special_requests"
                        rows={4}
                        value={formData.special_requests}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg"
                        placeholder="Any special requests or notes?"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={booking || !!error}
                      className={`w-full flex items-center justify-center px-4 py-3 rounded-lg text-white font-semibold ${
                        booking
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-blue-600 hover:bg-blue-700"
                      }`}
                    >
                      {booking ? "Booking..." : "Confirm Reservation"}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
