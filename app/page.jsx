"use client";

import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { Calendar, Clock, Users, MapPin, DollarSign, Lock } from "lucide-react";
import { getAuthData } from "../lib/utils/client-auth";

export default function Home() {
  const [timeSlots, setTimeSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [filters, setFilters] = useState({
    date: "",
    party_size: "",
    area_id: "",
    price_max: "",
  });

  console.log("coming into the main landing page");

  useEffect(() => {
    // Check authentication status
    const authData = getAuthData();

    console.log("getting auth data in the main landing page", authData);

    setIsAuthenticated(authData.isAuthenticated);

    fetchAvailableSlots();
  }, [filters]);

  const fetchAvailableSlots = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value);
      });

      const response = await fetch(`/api/timeslots/available?${queryParams}`);
      const data = await response.json();

      if (data.success) {
        setTimeSlots(data.data.timeSlots);
      }
    } catch (error) {
      console.error("Error fetching time slots:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Restaurant Reservations - Available Time Slots</title>
        <meta name="description" content="Book your table at our restaurant" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">
                Restaurant Reservation System
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <Link
                    href="/dashboard"
                    className="text-gray-600 hover:text-gray-900"
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      localStorage.removeItem("user");
                      localStorage.removeItem("token");
                      setIsAuthenticated(false);
                    }}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link
                    href="/login"
                    className="text-gray-600 hover:text-gray-900"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Reserve Your Perfect Table
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover available time slots and book your dining experience with
            us
          </p>
        </div>

        {/* Filters */}
        {isAuthenticated && (
          <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Find Your Perfect Slot
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={filters.date}
                  onChange={(e) => handleFilterChange("date", e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-black"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Party Size
                </label>
                <select
                  value={filters.party_size}
                  onChange={(e) =>
                    handleFilterChange("party_size", e.target.value)
                  }
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-black"
                >
                  <option value="">Any size</option>
                  <option value="1">1 person</option>
                  <option value="2">2 people</option>
                  <option value="4">4+ people</option>
                  <option value="6">6+ people</option>
                  <option value="8">8+ people</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Area
                </label>
                <select
                  value={filters.area_id}
                  onChange={(e) =>
                    handleFilterChange("area_id", e.target.value)
                  }
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-black"
                >
                  <option value="">Any area</option>
                  <option value="1">Indoor Main</option>
                  <option value="2">Outdoor Patio</option>
                  <option value="3">Private Dining</option>
                  <option value="4">Bar Area</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Price/Person
                </label>
                <select
                  value={filters.price_max}
                  onChange={(e) =>
                    handleFilterChange("price_max", e.target.value)
                  }
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-black"
                >
                  <option value="">Any price</option>
                  <option value="25">Under $25</option>
                  <option value="50">Under $50</option>
                  <option value="100">Under $100</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Time Slots Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : !isAuthenticated ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border">
            <Lock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Login Required
            </h3>
            <p className="text-gray-600 mb-6">
              Please log in to view available time slots and make reservations.
            </p>
            <div className="flex justify-center space-x-4">
              <Link
                href="/login"
                className="bg-blue-600 text-white px-6 py-3 rounded-md font-medium hover:bg-blue-700 transition-colors"
              >
                Login Now
              </Link>
              <Link
                href="/register"
                className="border border-blue-600 text-blue-600 px-6 py-3 rounded-md font-medium hover:bg-blue-50 transition-colors"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {timeSlots.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No Available Slots
                </h3>
                <p className="text-gray-600">
                  Try adjusting your filters to see more options.
                </p>
              </div>
            ) : (
              timeSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow"
                >
                  <div className="p-6">
                    {/* Date and Time */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-5 w-5 text-blue-600" />
                        <span className="font-medium text-gray-900">
                          {formatDate(slot.date)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          {formatTime(slot.start_time)} -{" "}
                          {formatTime(slot.end_time)}
                        </span>
                      </div>
                    </div>

                    {/* Table Info */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          Table {slot.table.table_number} • Seats{" "}
                          {slot.table.capacity}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-gray-600">
                          {slot.table.area.name}
                        </span>
                      </div>
                      {slot.table.special_features && (
                        <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                          {slot.table.special_features}
                        </div>
                      )}
                    </div>

                    {/* Price */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="font-semibold text-green-600">
                          ${slot.price_per_person}/person
                        </span>
                      </div>
                    </div>

                    {/* Special Notes */}
                    {slot.special_notes && (
                      <p className="text-xs text-gray-500 mb-4 italic">
                        {slot.special_notes}
                      </p>
                    )}

                    {/* Book Button */}
                    {isAuthenticated ? (
                      <Link
                        href={`/reservations/book/${slot.id}`}
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-center block"
                      >
                        Book This Slot
                      </Link>
                    ) : (
                      <div className="space-y-2">
                        <Link
                          href="/login"
                          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-center flex items-center justify-center gap-2"
                        >
                          <Lock className="h-4 w-4" />
                          Login to Book
                        </Link>
                        <p className="text-xs text-gray-500 text-center">
                          Please log in to make a reservation
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-16 bg-blue-600 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">
            Ready to Dine With Us?
          </h3>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Create an account to book reservations, view your dining history,
            and get special offers.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              href="/register"
              className="bg-white text-blue-600 px-6 py-3 rounded-md font-medium hover:bg-gray-100 transition-colors"
            >
              Sign Up Now
            </Link>
            <Link
              href="/login"
              className="border border-blue-300 text-white px-6 py-3 rounded-md font-medium hover:bg-blue-500 transition-colors"
            >
              Already have an account?
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">Restaurant Reservation System</h3>
            <p className="text-gray-400 text-sm">
              © 2024 Restaurant Reservation System. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
