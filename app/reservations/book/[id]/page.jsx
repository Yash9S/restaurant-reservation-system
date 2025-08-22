"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Users,
  MapPin,
  DollarSign,
  ArrowLeft,
} from "lucide-react";
import {
  getAuthData,
  clearAuthData,
  isTokenExpired,
} from "../../../../lib/utils/client-auth";

export default function BookReservation() {
  const router = useRouter();
  const params = useParams();
  const [timeSlot, setTimeSlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [formData, setFormData] = useState({
    party_size: "",
    special_notes: "",
  });

  const fetchTimeSlot = async () => {
    try {
      const response = await fetch(`/api/timeslots/available?id=${params.id}`);
      const data = await response.json();

      if (data.success && data.data.timeSlots.length > 0) {
        setTimeSlot(data.data.timeSlots[0]);
      } else {
        setError("Time slot not found or no longer available");
      }
    } catch (error) {
      console.error("Error fetching time slot:", error);
      setError("Failed to load time slot details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setIsMounted(true);
    fetchTimeSlot();
  }, []);

  // Check authentication status after mounting
  useEffect(() => {
    if (isMounted) {
      const authData = getAuthData();
      console.log("Auth check - Full data:", authData);

      if (authData.isAuthenticated) {
        // Check if token is expired
        if (isTokenExpired(authData.token)) {
          console.log("Token expired - clearing auth data");
          clearAuthData();
          setError("Your session has expired. Please log in again.");
          router.push("/login");
        } else {
          console.log("User is authenticated:", authData.user.email);
        }
      } else {
        console.log("User is not authenticated");
      }
    }
  }, [isMounted, router]);

  // Don't render anything until mounted (to avoid localStorage issues)
  if (!isMounted) {
    return <div>Loading...</div>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    setError("");

    console.log("=== BOOKING ATTEMPT ===");
    console.log("Form data:", formData);
    console.log("Component mounted?", isMounted);

    // Wait for client-side hydration
    if (!isMounted) {
      console.log("❌ Component not mounted yet, waiting...");
      setTimeout(() => handleSubmit(e), 100);
      return;
    }

    // Small delay to ensure localStorage is fully available
    await new Promise((resolve) => setTimeout(resolve, 50));

    // Direct localStorage check - bypassing auth utility for debugging
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");

    console.log("=== DIRECT LOCALSTORAGE CHECK ===");
    console.log("Raw token from localStorage:", token ? "Present" : "Missing");
    console.log("Raw user from localStorage:", userStr ? "Present" : "Missing");
    console.log("Token length:", token?.length);

    if (!token) {
      console.log("❌ No token in localStorage - redirecting to login");
      setError("Please log in to make a reservation");
      setBookingLoading(false);
      router.push("/login");
      return;
    }

    let user;
    try {
      user = JSON.parse(userStr);
      console.log("✅ User parsed successfully:", user.email);
    } catch (e) {
      console.log("❌ Error parsing user from localStorage");
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setError("Invalid user data. Please log in again.");
      setBookingLoading(false);
      router.push("/login");
      return;
    }

    console.log("✅ Authentication data looks good - making booking request");

    try {
      console.log(
        "Making booking request with token:",
        token.substring(0, 20) + "..."
      );
      console.log("User making request:", user.email);

      const response = await fetch(`/api/reservations/book/${params.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          party_size: parseInt(formData.party_size),
          special_notes: formData.special_notes,
        }),
      });

      console.log("Response status:", response.status);
      const data = await response.json();
      console.log("Response data:", data);

      if (data.success) {
        console.log("✅ Booking successful!");
        // Show success message and provide navigation options
        setSuccess(true);
        setError("");

        // Optional: Show alert for immediate feedback
        alert(
          "🎉 Booking confirmed successfully! Your reservation has been made."
        );
      } else {
        console.log("❌ Booking failed:", data.message);
        // Handle authentication failures specifically
        if (response.status === 401) {
          console.log("❌ 401 - Authentication failed, redirecting to login");
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          setError("Your session has expired. Please log in again.");
          router.push("/login");
          return;
        }
        setError(data.message || "Failed to book reservation");
      }
    } catch (error) {
      console.error("Booking error:", error);
      setError("Network error. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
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

  if (error && !timeSlot) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Link href="/" className="text-xl font-bold text-gray-900">
                RestaurantName
              </Link>
            </div>
            <Link
              href="/"
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Available Slots</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Book Your Table
          </h1>
          <p className="text-gray-600">
            Complete your reservation details below
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Time Slot Details */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Time Slot Details
            </h2>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium text-gray-900">
                    {formatDate(timeSlot?.date)}
                  </p>
                  <p className="text-sm text-gray-600">
                    {formatTime(timeSlot?.start_time)} -{" "}
                    {formatTime(timeSlot?.end_time)}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium text-gray-900">
                    Table {timeSlot?.table?.table_number}
                  </p>
                  <p className="text-sm text-gray-600">
                    Capacity: {timeSlot?.table?.capacity} people
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="font-medium text-gray-900">
                    {timeSlot?.table?.area?.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    {timeSlot?.table?.special_features || "Standard seating"}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <DollarSign className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium text-gray-900">
                    ${timeSlot?.price_per_person}/person
                  </p>
                  <p className="text-sm text-gray-600">
                    Total for 4 people: $
                    {(timeSlot?.price_per_person * 4).toFixed(2)}
                  </p>
                </div>
              </div>

              {timeSlot?.special_notes && (
                <div className="bg-blue-50 p-3 rounded-md">
                  <p className="text-sm text-blue-800">
                    <strong>Special Notes:</strong> {timeSlot.special_notes}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Booking Form */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Reservation Details
            </h2>

            {error && (
              <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-300 text-green-700 px-4 py-3 rounded mb-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-5 w-5 text-green-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-green-800">
                      Reservation Confirmed!
                    </h3>
                    <div className="mt-2 text-sm text-green-700">
                      <p>
                        Your reservation has been successfully booked. You can
                        view it in your dashboard.
                      </p>
                    </div>
                    <div className="mt-4">
                      <div className="-mx-2 -my-1.5 flex">
                        <Link
                          href="/dashboard"
                          className="bg-green-50 px-2 py-1.5 rounded-md text-sm font-medium text-green-800 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-green-50 focus:ring-green-600"
                        >
                          View Dashboard
                        </Link>
                        <Link
                          href="/"
                          className="ml-3 bg-green-50 px-2 py-1.5 rounded-md text-sm font-medium text-green-800 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-green-50 focus:ring-green-600"
                        >
                          Book Another
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="party_size"
                  className="block text-sm font-medium text-black mb-2"
                >
                  Party Size *
                </label>
                <select
                  id="party_size"
                  name="party_size"
                  required
                  value={formData.party_size}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      party_size: e.target.value,
                    }))
                  }
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-black"
                >
                  <option value="">Select party size</option>
                  {timeSlot?.table?.capacity >= 1 && (
                    <option value="1">1 person</option>
                  )}
                  {timeSlot?.table?.capacity >= 2 && (
                    <option value="2">2 people</option>
                  )}
                  {timeSlot?.table?.capacity >= 3 && (
                    <option value="3">3 people</option>
                  )}
                  {timeSlot?.table?.capacity >= 4 && (
                    <option value="4">4 people</option>
                  )}
                  {timeSlot?.table?.capacity >= 5 && (
                    <option value="5">5 people</option>
                  )}
                  {timeSlot?.table?.capacity >= 6 && (
                    <option value="6">6 people</option>
                  )}
                  {timeSlot?.table?.capacity >= 7 && (
                    <option value="7">7 people</option>
                  )}
                  {timeSlot?.table?.capacity >= 8 && (
                    <option value="8">8 people</option>
                  )}
                </select>
                <p className="text-sm text-gray-500 mt-1">
                  Maximum capacity: {timeSlot?.table?.capacity} people
                </p>
              </div>

              <div>
                <label
                  htmlFor="special_notes"
                  className="block text-sm font-medium text-black mb-2"
                >
                  Special Requests (Optional)
                </label>
                <textarea
                  id="special_notes"
                  name="special_notes"
                  rows={4}
                  value={formData.special_notes}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      special_notes: e.target.value,
                    }))
                  }
                  placeholder="Any special requests, dietary requirements, or occasion details..."
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-black"
                />
              </div>

              <div className="bg-gray-50 p-4 rounded-md">
                <h3 className="font-medium text-gray-900 mb-2">
                  Reservation Summary
                </h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Date:</span>
                    <span>{formatDate(timeSlot?.date)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Time:</span>
                    <span>
                      {formatTime(timeSlot?.start_time)} -{" "}
                      {formatTime(timeSlot?.end_time)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Table:</span>
                    <span>
                      {timeSlot?.table?.table_number} (
                      {timeSlot?.table?.area?.name})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Party Size:</span>
                    <span>{formData.party_size || "Not selected"} people</span>
                  </div>
                  <div className="flex justify-between font-medium text-gray-900">
                    <span>Price per person:</span>
                    <span>${timeSlot?.price_per_person}</span>
                  </div>
                  {formData.party_size && (
                    <div className="flex justify-between font-bold text-gray-900 border-t pt-2">
                      <span>Total:</span>
                      <span>
                        $
                        {(
                          timeSlot?.price_per_person *
                          parseInt(formData.party_size)
                        ).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={bookingLoading || !formData.party_size || success}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {bookingLoading
                  ? "Confirming..."
                  : success
                  ? "Reservation Confirmed"
                  : "Confirm Reservation"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                By confirming, you agree to our{" "}
                <Link
                  href="/terms"
                  className="text-blue-600 hover:text-blue-500"
                >
                  reservation policy
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
